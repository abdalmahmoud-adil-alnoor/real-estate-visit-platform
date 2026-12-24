"""REST API and static server, Python standard library only.
Developer: Abdalmahmoud Adil Alnoor Suliman / عبدالمحمود عادل النور سليمان."""
import json, mimetypes, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from .service import Platform
from .seed import seed
from .calculator import mortgage, rent_affordability, rental_yield

WEB = Path(__file__).resolve().parent.parent / "web"

def make_handler(platform):
    lock = threading.Lock()
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *args): pass
        def send_json(self, data, status=200):
            body = json.dumps(data, ensure_ascii=False).encode()
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS")
            self.end_headers(); self.wfile.write(body)
        def do_OPTIONS(self): self.send_json({})
        def body(self):
            length = int(self.headers.get("Content-Length") or 0)
            if not length: return {}
            try: return json.loads(self.rfile.read(length) or b"{}")
            except json.JSONDecodeError: raise ValueError("Invalid JSON body")
        def user(self):
            auth = self.headers.get("Authorization", "")
            return platform.user_for_token(auth[7:] if auth.startswith("Bearer ") else "")
        def handle_api(self, method):
            parsed = urlparse(self.path)
            path = parsed.path.rstrip("/") or "/"
            q = {k: v[0] for k, v in parse_qs(parsed.query).items()}
            parts = [p for p in path.split("/") if p]
            user = self.user()
            data = self.body() if method in ("POST", "PATCH") else {}
            # auth
            if path == "/api/health": return {"status": "ok", "developer": "Abdalmahmoud Adil Alnoor Suliman"}
            if path == "/api/auth/register" and method == "POST":
                created = platform.register(data.get("name"), data.get("email"), data.get("password"),
                    data.get("role", "buyer"), data.get("phone", ""), data.get("city", "Riyadh"), data.get("agency", ""))
                return {"user": created, **platform.login(data.get("email"), data.get("password"))}
            if path == "/api/auth/login" and method == "POST":
                return platform.login(data.get("email"), data.get("password"))
            if path == "/api/auth/logout" and method == "POST":
                return platform.logout((self.headers.get("Authorization", "")[7:]))
            if path == "/api/me":
                platform.require(user); return {"user": platform.public_user(user)}
            # discovery
            if path == "/api/properties" and method == "GET":
                def num(k): return float(q[k]) if q.get(k) else None
                return {"properties": platform.search(
                    q=q.get("q", ""), city=q.get("city", ""), district=q.get("district", ""),
                    type=q.get("type", ""), listing=q.get("listing", ""),
                    min_price=num("minPrice"), max_price=num("maxPrice"),
                    min_rooms=num("minRooms"), min_area=num("minArea"), max_area=num("maxArea"),
                    sort=q.get("sort", "featured"), user=user)}
            if path == "/api/properties" and method == "POST":
                platform.require(user, "agent", "admin")
                return {"property": platform.create_property(user["id"], data)}
            if path == "/api/facets": return platform.facets()
            if path == "/api/analytics": return platform.analytics()
            if path == "/api/compare":
                ids = [x for x in q.get("ids", "").split(",") if x]
                return platform.compare(ids, user)
            if path == "/api/calculator/mortgage" and method == "POST":
                return mortgage(data.get("price"), data.get("downPayment", 0),
                                data.get("annualRate", 4.5), data.get("years", 25))
            if path == "/api/calculator/rent" and method == "POST":
                return rent_affordability(data.get("monthlyIncome"), data.get("monthlyRent"))
            if path == "/api/calculator/yield" and method == "POST":
                return rental_yield(data.get("price"), data.get("annualRent"), data.get("annualCosts", 0))
            # property detail and children
            if len(parts) >= 3 and parts[:2] == ["api", "properties"]:
                pid = int(parts[2])
                if len(parts) == 3: return {"property": platform.get_property(pid, user, count_view=True)}
                action = parts[3]
                if action == "favorite" and method == "POST": return platform.toggle_favorite(user, pid)
                if action == "slots": return platform.available_slots(pid, q.get("date", ""))
                if action == "visits" and method == "POST":
                    return {"visit": platform.book_visit(user, pid, data.get("date"), data.get("slot"), data.get("notes", ""))}
                if action == "inquiries" and method == "POST":
                    return {"inquiry": platform.create_inquiry(user, pid, data.get("subject"), data.get("body"))}
                if action == "reviews" and method == "GET": return {"reviews": platform.reviews(pid)}
                if action == "reviews" and method == "POST":
                    return {"review": platform.add_review(user, pid, data.get("rating"), data.get("comment", ""))}
                if action == "moderate" and method == "POST":
                    return {"property": platform.moderate(user, pid, data.get("action"))}
            if path == "/api/favorites": return {"properties": platform.favorites(user)}
            if path == "/api/visits": return {"visits": platform.visits_for(user)}
            if len(parts) == 3 and parts[:2] == ["api", "visits"] and method == "PATCH":
                return {"visit": platform.update_visit(user, int(parts[2]), data.get("status"))}
            if path == "/api/inquiries": return {"inquiries": platform.inquiries_for(user)}
            if len(parts) >= 3 and parts[:2] == ["api", "inquiries"]:
                iid = int(parts[2])
                if len(parts) == 3: return {"inquiry": platform.inquiry_thread(user, iid)}
                if parts[3] == "reply" and method == "POST":
                    return {"inquiry": platform.reply_inquiry(user, iid, data.get("body"))}
            if path == "/api/dashboard": return platform.dashboard(user)
            if path == "/api/notifications" and method == "GET":
                return {"notifications": platform.notifications(user)}
            if path == "/api/notifications/read" and method == "POST":
                return platform.mark_notifications_read(user)
            raise ValueError("Route not found")
        def dispatch(self, method):
            try:
                if self.path.startswith("/api/"):
                    with lock:
                        self.send_json(self.handle_api(method))
                elif method == "GET":
                    self.serve_static()
                else:
                    self.send_json({"error": "Method not allowed"}, 405)
            except PermissionError as e:
                self.send_json({"error": str(e)}, 403)
            except (ValueError, TypeError, KeyError) as e:
                status = 404 if "not found" in str(e).lower() else 400
                self.send_json({"error": str(e)}, status)
            except Exception as e:
                self.send_json({"error": f"Server error: {e}"}, 500)
        def serve_static(self):
            rel = urlparse(self.path).path.lstrip("/") or "index.html"
            target = (WEB / rel).resolve()
            if WEB.resolve() not in target.parents and target != WEB.resolve():
                return self.send_json({"error": "Not found"}, 404)
            if not target.is_file(): target = WEB / "index.html"
            body = target.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", mimetypes.guess_type(target.name)[0] or "text/html")
            self.end_headers(); self.wfile.write(body)
        def do_GET(self): self.dispatch("GET")
        def do_POST(self): self.dispatch("POST")
        def do_PATCH(self): self.dispatch("PATCH")
        def do_DELETE(self): self.dispatch("DELETE")
    return Handler

def serve(db_path="realestate.db", host="127.0.0.1", port=8000):
    platform = Platform(db_path)
    seed(platform)
    server = ThreadingHTTPServer((host, port), make_handler(platform))
    print(f"Real Estate and Property Visit Booking Platform at http://{host}:{port}")
    print("Developer: Abdalmahmoud Adil Alnoor Suliman")
    server.serve_forever()
