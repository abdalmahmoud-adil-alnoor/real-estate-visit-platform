"""Business logic. Developer: Abdalmahmoud Adil Alnoor Suliman."""
import json, re
from datetime import date, datetime, timedelta, timezone
from .auth import hash_password, verify_password, new_token, token_hash
from .db import connect

ROLES = {"buyer", "agent", "admin"}
TYPES = {"apartment", "villa", "office", "duplex", "penthouse", "studio"}
SLOTS = ["09:00", "10:30", "12:00", "14:00", "15:30", "17:00", "18:30", "20:00"]
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

class Platform:
    def __init__(self, db_path="realestate.db"):
        self.conn = connect(db_path)

    # helpers
    def row(self, sql, args=()):
        r = self.conn.execute(sql, args).fetchone()
        return dict(r) if r else None
    def rows(self, sql, args=()):
        return [dict(r) for r in self.conn.execute(sql, args).fetchall()]
    def notify(self, user_id, title, body=""):
        self.conn.execute("INSERT INTO notifications(user_id,title,body) VALUES(?,?,?)", (user_id, title, body))
        self.conn.commit()
    @staticmethod
    def public_user(u):
        if not u: return None
        return {k: u[k] for k in ("id", "name", "email", "role", "phone", "city", "agency", "rating", "created_at") if k in u}
    def require(self, user, *roles):
        if not user: raise PermissionError("Login required")
        if roles and user["role"] not in roles: raise PermissionError("This action is not allowed for your role")

    # auth
    def register(self, name, email, password, role="buyer", phone="", city="Riyadh", agency=""):
        email = (email or "").strip().lower()
        if not name or not EMAIL_RE.match(email): raise ValueError("A valid name and email are required")
        if len(password or "") < 6: raise ValueError("Password must be at least 6 characters")
        if role not in ROLES: raise ValueError("Unknown role")
        if self.row("SELECT id FROM users WHERE email=?", (email,)): raise ValueError("Email already registered")
        cur = self.conn.execute(
            "INSERT INTO users(name,email,password_hash,role,phone,city,agency) VALUES(?,?,?,?,?,?,?)",
            (name.strip(), email, hash_password(password), role, phone, city, agency))
        self.conn.commit()
        return self.public_user(self.row("SELECT * FROM users WHERE id=?", (cur.lastrowid,)))

    def login(self, email, password):
        u = self.row("SELECT * FROM users WHERE email=?", ((email or "").strip().lower(),))
        if not u or not verify_password(password or "", u["password_hash"]):
            raise ValueError("Invalid email or password")
        token = new_token()
        expires = (datetime.now(timezone.utc) + timedelta(days=7)).isoformat()
        self.conn.execute("INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)",
                          (token_hash(token), u["id"], expires))
        self.conn.commit()
        return {"token": token, "user": self.public_user(u)}

    def user_for_token(self, token):
        if not token: return None
        u = self.row("""SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id
                        WHERE s.token_hash=? AND s.expires_at>?""",
                     (token_hash(token), datetime.now(timezone.utc).isoformat()))
        return u

    def logout(self, token):
        self.conn.execute("DELETE FROM sessions WHERE token_hash=?", (token_hash(token or ""),))
        self.conn.commit(); return {"logged_out": True}

    # properties
    def decorate(self, p, user=None):
        if not p: return None
        p = dict(p)
        try: p["features"] = json.loads(p.get("features") or "[]")
        except json.JSONDecodeError: p["features"] = []
        p["price_per_sqm"] = round(p["price"] / p["area"], 2) if p["area"] else 0
        agent = self.row("SELECT id,name,agency,city,rating FROM users WHERE id=?", (p["agent_id"],))
        p["agent"] = agent
        agg = self.row("SELECT COUNT(*) c, COALESCE(AVG(rating),0) a FROM reviews WHERE property_id=?", (p["id"],))
        p["review_count"], p["average_rating"] = agg["c"], round(agg["a"], 2)
        p["is_favorite"] = bool(user and self.row(
            "SELECT 1 x FROM favorites WHERE user_id=? AND property_id=?", (user["id"], p["id"])))
        return p

    def search(self, q="", city="", district="", type="", listing="", min_price=None,
               max_price=None, min_rooms=None, min_area=None, max_area=None,
               sort="featured", user=None, limit=60):
        sql = "SELECT * FROM properties WHERE status='approved'"
        args = []
        if q:
            sql += " AND (title LIKE ? OR title_ar LIKE ? OR district LIKE ? OR city LIKE ? OR description LIKE ?)"
            args += [f"%{q}%"] * 5
        for col, val in (("city", city), ("district", district), ("type", type), ("listing", listing)):
            if val: sql += f" AND {col}=?"; args.append(val)
        if min_price is not None: sql += " AND price>=?"; args.append(float(min_price))
        if max_price is not None: sql += " AND price<=?"; args.append(float(max_price))
        if min_rooms is not None: sql += " AND rooms>=?"; args.append(int(min_rooms))
        if min_area is not None: sql += " AND area>=?"; args.append(float(min_area))
        if max_area is not None: sql += " AND area<=?"; args.append(float(max_area))
        order = {"price_asc": "price ASC", "price_desc": "price DESC", "area_desc": "area DESC",
                 "newest": "id DESC", "featured": "featured DESC, views DESC, id DESC"}.get(sort, "featured DESC, id DESC")
        sql += f" ORDER BY {order} LIMIT ?"; args.append(int(limit))
        return [self.decorate(p, user) for p in self.rows(sql, args)]

    def get_property(self, pid, user=None, count_view=False):
        p = self.row("SELECT * FROM properties WHERE id=?", (pid,))
        if not p: raise ValueError("Property not found")
        if p["status"] != "approved" and not (user and (user["role"] == "admin" or user["id"] == p["agent_id"])):
            raise PermissionError("This listing is not public yet")
        if count_view:
            self.conn.execute("UPDATE properties SET views=views+1 WHERE id=?", (pid,)); self.conn.commit()
            p["views"] += 1
        return self.decorate(p, user)

    def create_property(self, agent_id, data, auto_approve=False):
        agent = self.row("SELECT * FROM users WHERE id=?", (agent_id,))
        self.require(agent, "agent", "admin")
        title = (data.get("title") or "").strip()
        if len(title) < 5: raise ValueError("Title is too short")
        if data.get("type") not in TYPES: raise ValueError("Unknown property type")
        if data.get("listing") not in ("sale", "rent"): raise ValueError("Listing must be sale or rent")
        if float(data.get("price") or 0) <= 0 or float(data.get("area") or 0) <= 0:
            raise ValueError("Price and area must be positive")
        status = "approved" if auto_approve else "pending"
        cur = self.conn.execute("""INSERT INTO properties(title,title_ar,type,listing,city,district,price,area,
            rooms,bathrooms,floor,furnishing,features,description,description_ar,agent_id,status,featured,hue,lat,lng)
            VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""", (
            title, data.get("title_ar", ""), data["type"], data["listing"],
            data.get("city", "Riyadh"), data.get("district", ""), float(data["price"]), float(data["area"]),
            int(data.get("rooms", 1)), int(data.get("bathrooms", 1)), int(data.get("floor", 0)),
            data.get("furnishing", "unfurnished"), json.dumps(data.get("features", [])),
            data.get("description", ""), data.get("description_ar", ""), agent_id, status,
            int(data.get("featured", 0)), int(data.get("hue", 160)),
            float(data.get("lat", 0)), float(data.get("lng", 0))))
        self.conn.commit()
        if status == "pending":
            for a in self.rows("SELECT id FROM users WHERE role='admin'"):
                self.notify(a["id"], "Listing awaiting moderation", title)
        return self.get_property(cur.lastrowid, agent)

    def moderate(self, admin, pid, action):
        self.require(admin, "admin")
        status = {"approve": "approved", "reject": "rejected", "archive": "archived"}.get(action)
        if not status: raise ValueError("Unknown moderation action")
        p = self.row("SELECT * FROM properties WHERE id=?", (pid,))
        if not p: raise ValueError("Property not found")
        self.conn.execute("UPDATE properties SET status=? WHERE id=?", (status, pid)); self.conn.commit()
        self.notify(p["agent_id"], f"Listing {status}", p["title"])
        return self.get_property(pid, admin)

    def toggle_favorite(self, user, pid):
        self.require(user)
        self.get_property(pid, user)
        exists = self.row("SELECT 1 x FROM favorites WHERE user_id=? AND property_id=?", (user["id"], pid))
        if exists:
            self.conn.execute("DELETE FROM favorites WHERE user_id=? AND property_id=?", (user["id"], pid))
            fav = False
        else:
            self.conn.execute("INSERT INTO favorites(user_id,property_id) VALUES(?,?)", (user["id"], pid))
            fav = True
        self.conn.commit(); return {"property_id": pid, "is_favorite": fav}

    def favorites(self, user):
        self.require(user)
        return [self.decorate(p, user) for p in self.rows(
            """SELECT p.* FROM favorites f JOIN properties p ON p.id=f.property_id
               WHERE f.user_id=? ORDER BY f.created_at DESC""", (user["id"],))]

    def compare(self, ids, user=None):
        ids = [int(i) for i in ids][:4]
        if len(ids) < 2: raise ValueError("Choose at least two properties to compare")
        items = [self.get_property(i, user) for i in ids]
        best_price = min(items, key=lambda p: p["price_per_sqm"])["id"]
        largest = max(items, key=lambda p: p["area"])["id"]
        return {"properties": items, "best_value_id": best_price, "largest_id": largest}

    # visits
    def available_slots(self, pid, visit_date):
        p = self.get_property(pid)
        try: d = date.fromisoformat(visit_date)
        except ValueError: raise ValueError("Date must use YYYY-MM-DD format")
        if d < date.today(): raise ValueError("Visit date cannot be in the past")
        taken = {r["slot"] for r in self.rows(
            """SELECT slot FROM visits WHERE visit_date=? AND status IN ('pending','confirmed')
               AND (property_id=? OR agent_id=?)""", (visit_date, pid, p["agent_id"]))}
        return {"date": visit_date, "slots": [{"time": s, "available": s not in taken} for s in SLOTS]}

    def book_visit(self, user, pid, visit_date, slot, notes=""):
        self.require(user, "buyer", "admin")
        p = self.get_property(pid, user)
        if slot not in SLOTS: raise ValueError("Unknown time slot")
        slots = self.available_slots(pid, visit_date)["slots"]
        if not next(s for s in slots if s["time"] == slot)["available"]:
            raise ValueError("That time slot is already booked")
        cur = self.conn.execute(
            "INSERT INTO visits(property_id,buyer_id,agent_id,visit_date,slot,notes) VALUES(?,?,?,?,?,?)",
            (pid, user["id"], p["agent_id"], visit_date, slot, notes))
        self.conn.commit()
        self.notify(p["agent_id"], "New visit request", f"{p['title']} on {visit_date} at {slot}")
        self.notify(user["id"], "Visit requested", f"{p['title']} on {visit_date} at {slot}")
        return self.row("SELECT * FROM visits WHERE id=?", (cur.lastrowid,))

    def visits_for(self, user):
        self.require(user)
        col = {"buyer": "buyer_id", "agent": "agent_id"}.get(user["role"])
        where = "" if user["role"] == "admin" else f"WHERE v.{col}=?"
        args = () if user["role"] == "admin" else (user["id"],)
        return self.rows(f"""SELECT v.*, p.title, p.city, p.district, b.name buyer_name, a.name agent_name
            FROM visits v JOIN properties p ON p.id=v.property_id
            JOIN users b ON b.id=v.buyer_id JOIN users a ON a.id=v.agent_id {where}
            ORDER BY v.visit_date, v.slot""", args)

    def update_visit(self, user, vid, status):
        self.require(user)
        if status not in ("confirmed", "completed", "cancelled"): raise ValueError("Unknown visit status")
        v = self.row("SELECT * FROM visits WHERE id=?", (vid,))
        if not v: raise ValueError("Visit not found")
        if user["role"] == "buyer" and status != "cancelled": raise PermissionError("Buyers can only cancel visits")
        if user["id"] not in (v["buyer_id"], v["agent_id"]) and user["role"] != "admin":
            raise PermissionError("Not your visit")
        self.conn.execute("UPDATE visits SET status=? WHERE id=?", (status, vid)); self.conn.commit()
        other = v["agent_id"] if user["id"] == v["buyer_id"] else v["buyer_id"]
        self.notify(other, f"Visit {status}", f"Visit on {v['visit_date']} at {v['slot']}")
        return self.row("SELECT * FROM visits WHERE id=?", (vid,))

    # inquiries and reviews
    def create_inquiry(self, user, pid, subject, body):
        self.require(user)
        p = self.get_property(pid, user)
        if not (subject or "").strip() or not (body or "").strip(): raise ValueError("Subject and message are required")
        cur = self.conn.execute("INSERT INTO inquiries(property_id,buyer_id,agent_id,subject) VALUES(?,?,?,?)",
                                (pid, user["id"], p["agent_id"], subject.strip()))
        self.conn.execute("INSERT INTO messages(inquiry_id,sender_id,body) VALUES(?,?,?)",
                          (cur.lastrowid, user["id"], body.strip()))
        self.conn.commit()
        self.notify(p["agent_id"], "New inquiry", subject.strip())
        return self.inquiry_thread(user, cur.lastrowid)

    def inquiry_thread(self, user, iid):
        self.require(user)
        q = self.row("""SELECT i.*, p.title FROM inquiries i JOIN properties p ON p.id=i.property_id WHERE i.id=?""", (iid,))
        if not q: raise ValueError("Inquiry not found")
        if user["id"] not in (q["buyer_id"], q["agent_id"]) and user["role"] != "admin":
            raise PermissionError("Not your inquiry")
        q["messages"] = self.rows("""SELECT m.*, u.name sender_name, u.role sender_role FROM messages m
            JOIN users u ON u.id=m.sender_id WHERE m.inquiry_id=? ORDER BY m.id""", (iid,))
        return q

    def inquiries_for(self, user):
        self.require(user)
        if user["role"] == "admin":
            return self.rows("SELECT i.*, p.title FROM inquiries i JOIN properties p ON p.id=i.property_id ORDER BY i.id DESC")
        return self.rows("""SELECT i.*, p.title FROM inquiries i JOIN properties p ON p.id=i.property_id
            WHERE i.buyer_id=? OR i.agent_id=? ORDER BY i.id DESC""", (user["id"], user["id"]))

    def reply_inquiry(self, user, iid, body):
        thread = self.inquiry_thread(user, iid)
        if not (body or "").strip(): raise ValueError("Message is required")
        self.conn.execute("INSERT INTO messages(inquiry_id,sender_id,body) VALUES(?,?,?)", (iid, user["id"], body.strip()))
        self.conn.commit()
        other = thread["agent_id"] if user["id"] == thread["buyer_id"] else thread["buyer_id"]
        self.notify(other, "New message", thread["subject"])
        return self.inquiry_thread(user, iid)

    def add_review(self, user, pid, rating, comment=""):
        self.require(user)
        self.get_property(pid, user)
        if not 1 <= int(rating) <= 5: raise ValueError("Rating must be between 1 and 5")
        try:
            cur = self.conn.execute("INSERT INTO reviews(property_id,user_id,rating,comment) VALUES(?,?,?,?)",
                                    (pid, user["id"], int(rating), comment))
            self.conn.commit()
        except Exception:
            raise ValueError("You already reviewed this property")
        return self.row("SELECT * FROM reviews WHERE id=?", (cur.lastrowid,))

    def reviews(self, pid):
        return self.rows("""SELECT r.*, u.name reviewer_name FROM reviews r JOIN users u ON u.id=r.user_id
            WHERE r.property_id=? ORDER BY r.id DESC""", (pid,))

    # analytics, dashboards, notifications
    def analytics(self):
        by_district = self.rows("""SELECT city, district, COUNT(*) listings,
            ROUND(AVG(price),0) avg_price, ROUND(AVG(price/area),0) avg_price_per_sqm,
            ROUND(AVG(area),0) avg_area FROM properties WHERE status='approved'
            GROUP BY city, district ORDER BY avg_price_per_sqm DESC""")
        by_city = self.rows("""SELECT city, COUNT(*) listings, ROUND(AVG(price),0) avg_price,
            ROUND(AVG(price/area),0) avg_price_per_sqm FROM properties WHERE status='approved'
            GROUP BY city ORDER BY listings DESC""")
        by_type = self.rows("""SELECT type, listing, COUNT(*) listings, ROUND(AVG(price),0) avg_price
            FROM properties WHERE status='approved' GROUP BY type, listing ORDER BY listings DESC""")
        totals = self.row("""SELECT COUNT(*) listings, COALESCE(ROUND(AVG(price),0),0) avg_price,
            COALESCE(SUM(views),0) views FROM properties WHERE status='approved'""")
        totals.update({"visits": self.row("SELECT COUNT(*) c FROM visits")["c"],
                       "agents": self.row("SELECT COUNT(*) c FROM users WHERE role='agent'")["c"],
                       "cities": len(by_city)})
        return {"totals": totals, "by_district": by_district, "by_city": by_city, "by_type": by_type,
                "note": "Demo analytics computed from fictional listings in SAR."}

    def dashboard(self, user):
        self.require(user)
        if user["role"] == "agent":
            return {"role": "agent",
                    "listings": [self.decorate(p, user) for p in self.rows(
                        "SELECT * FROM properties WHERE agent_id=? ORDER BY id DESC", (user["id"],))],
                    "visits": self.visits_for(user), "inquiries": self.inquiries_for(user),
                    "stats": self.row("""SELECT COUNT(*) listings, COALESCE(SUM(views),0) views,
                        SUM(status='approved') approved, SUM(status='pending') pending
                        FROM properties WHERE agent_id=?""", (user["id"],))}
        if user["role"] == "admin":
            return {"role": "admin", "analytics": self.analytics(),
                    "pending": [self.decorate(p, user) for p in self.rows(
                        "SELECT * FROM properties WHERE status='pending' ORDER BY id DESC")],
                    "users": [self.public_user(u) for u in self.rows("SELECT * FROM users ORDER BY id")],
                    "visits": self.visits_for(user)}
        return {"role": "buyer", "favorites": self.favorites(user),
                "visits": self.visits_for(user), "inquiries": self.inquiries_for(user)}

    def notifications(self, user):
        self.require(user)
        return self.rows("SELECT * FROM notifications WHERE user_id=? ORDER BY id DESC LIMIT 50", (user["id"],))

    def mark_notifications_read(self, user):
        self.require(user)
        self.conn.execute("UPDATE notifications SET is_read=1 WHERE user_id=?", (user["id"],)); self.conn.commit()
        return {"read": True}

    def facets(self):
        return {"cities": [r["city"] for r in self.rows(
                    "SELECT DISTINCT city FROM properties WHERE status='approved' ORDER BY city")],
                "districts": self.rows("""SELECT DISTINCT city, district FROM properties
                    WHERE status='approved' ORDER BY city, district"""),
                "types": sorted(TYPES), "slots": SLOTS}
