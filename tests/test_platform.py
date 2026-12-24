"""Tests. Developer: Abdalmahmoud Adil Alnoor Suliman."""
import json, sys, threading, unittest, urllib.request, urllib.error
from datetime import date, timedelta
from http.server import ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from realestate.service import Platform
from realestate.seed import seed
from realestate.calculator import mortgage, rent_affordability, rental_yield
from realestate.server import make_handler

TOMORROW = (date.today() + timedelta(days=1)).isoformat()
DAY_AFTER = (date.today() + timedelta(days=2)).isoformat()

class PlatformTests(unittest.TestCase):
    def setUp(self):
        self.p = Platform(":memory:")
        seed(self.p)
        self.buyer = self.p.login("buyer@demo.sa", "demo1234")
        self.agent = self.p.login("agent@demo.sa", "demo1234")
        self.admin = self.p.login("admin@demo.sa", "demo1234")
        self.buyer_user = self.p.user_for_token(self.buyer["token"])
        self.agent_user = self.p.user_for_token(self.agent["token"])
        self.admin_user = self.p.user_for_token(self.admin["token"])

    def test_seed_creates_demo_accounts_and_listings(self):
        self.assertEqual(len(self.p.search(limit=100)), 17)
        self.assertEqual(self.buyer["user"]["role"], "buyer")
        self.assertEqual(self.agent["user"]["role"], "agent")
        self.assertEqual(self.admin["user"]["role"], "admin")

    def test_seed_is_idempotent(self):
        self.assertFalse(seed(self.p)["seeded"])
        self.assertEqual(len(self.p.search(limit=100)), 17)

    def test_register_and_login(self):
        created = self.p.register("Test User", "test@example.com", "secret1", "buyer")
        self.assertEqual(created["email"], "test@example.com")
        self.assertIn("token", self.p.login("test@example.com", "secret1"))

    def test_register_rejects_duplicate_email(self):
        with self.assertRaises(ValueError):
            self.p.register("Copy", "buyer@demo.sa", "secret1")

    def test_register_rejects_short_password(self):
        with self.assertRaises(ValueError):
            self.p.register("Short", "short@example.com", "123")

    def test_login_rejects_wrong_password(self):
        with self.assertRaises(ValueError):
            self.p.login("buyer@demo.sa", "wrong-password")

    def test_password_is_not_stored_in_plain_text(self):
        row = self.p.row("SELECT password_hash FROM users WHERE email='buyer@demo.sa'")
        self.assertNotIn("demo1234", row["password_hash"])
        self.assertTrue(row["password_hash"].startswith("pbkdf2$"))

    def test_logout_invalidates_session(self):
        token = self.p.login("buyer@demo.sa", "demo1234")["token"]
        self.p.logout(token)
        self.assertIsNone(self.p.user_for_token(token))

    def test_search_by_city(self):
        results = self.p.search(city="Jeddah")
        self.assertTrue(results)
        self.assertTrue(all(r["city"] == "Jeddah" for r in results))

    def test_search_by_keyword_and_district(self):
        self.assertTrue(self.p.search(q="Olaya"))
        self.assertTrue(all(r["district"] == "Al Olaya" for r in self.p.search(district="Al Olaya")))

    def test_search_filters_type_listing_price_rooms_area(self):
        villas = self.p.search(type="villa", listing="sale", max_price=4000000, min_rooms=6, min_area=350)
        self.assertTrue(villas)
        self.assertTrue(all(r["type"] == "villa" and r["price"] <= 4000000 for r in villas))

    def test_search_sorting_by_price(self):
        prices = [r["price"] for r in self.p.search(sort="price_asc")]
        self.assertEqual(prices, sorted(prices))

    def test_property_detail_has_agent_and_price_per_sqm(self):
        prop = self.p.get_property(1, self.buyer_user, count_view=True)
        self.assertEqual(prop["agent"]["name"], "Khalid Agent")
        self.assertAlmostEqual(prop["price_per_sqm"], round(1450000 / 168, 2))
        self.assertEqual(prop["views"], 1)

    def test_pending_listing_hidden_from_public(self):
        with self.assertRaises(PermissionError):
            self.p.get_property(18, self.buyer_user)
        self.assertEqual(self.p.get_property(18, self.admin_user)["status"], "pending")

    def test_agent_creates_pending_listing_and_admin_approves(self):
        created = self.p.create_property(self.agent_user["id"], {
            "title": "New Demo Apartment in Al Malqa", "type": "apartment", "listing": "sale",
            "city": "Riyadh", "district": "Al Malqa", "price": 900000, "area": 130,
            "rooms": 3, "bathrooms": 2})
        self.assertEqual(created["status"], "pending")
        approved = self.p.moderate(self.admin_user, created["id"], "approve")
        self.assertEqual(approved["status"], "approved")
        self.assertTrue(any(n["title"] == "Listing approved"
                            for n in self.p.notifications(self.agent_user)))

    def test_buyer_cannot_create_listing_or_moderate(self):
        with self.assertRaises(PermissionError):
            self.p.create_property(self.buyer_user["id"], {
                "title": "Buyer Listing Attempt", "type": "apartment", "listing": "sale",
                "city": "Riyadh", "district": "Al Malqa", "price": 1, "area": 1})
        with self.assertRaises(PermissionError):
            self.p.moderate(self.buyer_user, 18, "approve")

    def test_favorites_toggle(self):
        self.assertTrue(self.p.toggle_favorite(self.buyer_user, 1)["is_favorite"])
        self.assertEqual(len(self.p.favorites(self.buyer_user)), 1)
        self.assertFalse(self.p.toggle_favorite(self.buyer_user, 1)["is_favorite"])
        self.assertEqual(len(self.p.favorites(self.buyer_user)), 0)

    def test_compare_reports_best_value_and_largest(self):
        result = self.p.compare([1, 2, 13], self.buyer_user)
        self.assertEqual(len(result["properties"]), 3)
        self.assertEqual(result["largest_id"], 2)
        self.assertIn(result["best_value_id"], (1, 2, 13))

    def test_compare_requires_two_properties(self):
        with self.assertRaises(ValueError):
            self.p.compare([1])

    def test_available_slots_all_open_initially(self):
        slots = self.p.available_slots(1, TOMORROW)["slots"]
        self.assertEqual(len(slots), 8)
        self.assertTrue(all(s["available"] for s in slots))

    def test_book_visit_and_slot_conflict_prevention(self):
        visit = self.p.book_visit(self.buyer_user, 1, TOMORROW, "10:30", "Please bring the floor plan")
        self.assertEqual(visit["status"], "pending")
        with self.assertRaises(ValueError):
            self.p.book_visit(self.buyer_user, 1, TOMORROW, "10:30")
        slots = {s["time"]: s["available"] for s in self.p.available_slots(1, TOMORROW)["slots"]}
        self.assertFalse(slots["10:30"])

    def test_agent_slot_conflict_across_properties(self):
        self.p.book_visit(self.buyer_user, 1, TOMORROW, "12:00")
        with self.assertRaises(ValueError):
            self.p.book_visit(self.buyer_user, 2, TOMORROW, "12:00")

    def test_visit_in_past_rejected(self):
        yesterday = (date.today() - timedelta(days=1)).isoformat()
        with self.assertRaises(ValueError):
            self.p.book_visit(self.buyer_user, 1, yesterday, "10:30")

    def test_agent_confirms_and_completes_visit(self):
        visit = self.p.book_visit(self.buyer_user, 1, DAY_AFTER, "09:00")
        self.assertEqual(self.p.update_visit(self.agent_user, visit["id"], "confirmed")["status"], "confirmed")
        self.assertEqual(self.p.update_visit(self.agent_user, visit["id"], "completed")["status"], "completed")

    def test_buyer_can_cancel_but_not_confirm(self):
        visit = self.p.book_visit(self.buyer_user, 1, DAY_AFTER, "14:00")
        with self.assertRaises(PermissionError):
            self.p.update_visit(self.buyer_user, visit["id"], "confirmed")
        self.assertEqual(self.p.update_visit(self.buyer_user, visit["id"], "cancelled")["status"], "cancelled")
        slots = {s["time"]: s["available"] for s in self.p.available_slots(1, DAY_AFTER)["slots"]}
        self.assertTrue(slots["14:00"])

    def test_inquiry_thread_and_reply(self):
        thread = self.p.create_inquiry(self.buyer_user, 1, "Visit question", "Is parking included?")
        self.assertEqual(len(thread["messages"]), 1)
        replied = self.p.reply_inquiry(self.agent_user, thread["id"], "Yes, one covered space is included.")
        self.assertEqual(len(replied["messages"]), 2)
        self.assertEqual(replied["messages"][1]["sender_name"], "Khalid Agent")

    def test_inquiry_privacy(self):
        thread = self.p.create_inquiry(self.buyer_user, 1, "Private", "Hello")
        outsider = self.p.register("Outsider", "outsider@example.com", "secret1")
        outsider_user = self.p.row("SELECT * FROM users WHERE id=?", (outsider["id"],))
        with self.assertRaises(PermissionError):
            self.p.inquiry_thread(outsider_user, thread["id"])

    def test_review_and_duplicate_prevention(self):
        review = self.p.add_review(self.buyer_user, 1, 5, "Bright and quiet")
        self.assertEqual(review["rating"], 5)
        with self.assertRaises(ValueError):
            self.p.add_review(self.buyer_user, 1, 4, "Second review")
        self.assertEqual(self.p.get_property(1)["average_rating"], 5)

    def test_notifications_created_for_visit(self):
        self.p.book_visit(self.buyer_user, 1, TOMORROW, "17:00")
        self.assertTrue(any("visit" in n["title"].lower()
                            for n in self.p.notifications(self.agent_user)))
        self.p.mark_notifications_read(self.agent_user)
        self.assertTrue(all(n["is_read"] for n in self.p.notifications(self.agent_user)))

    def test_analytics_by_district_city_and_type(self):
        data = self.p.analytics()
        self.assertEqual(data["totals"]["listings"], 17)
        self.assertTrue(data["by_district"])
        self.assertTrue(data["by_city"])
        self.assertTrue(data["by_type"])
        self.assertIn("fictional", data["note"])

    def test_dashboards_by_role(self):
        self.assertEqual(self.p.dashboard(self.buyer_user)["role"], "buyer")
        agent_dash = self.p.dashboard(self.agent_user)
        self.assertEqual(agent_dash["role"], "agent")
        self.assertGreater(agent_dash["stats"]["listings"], 5)
        admin_dash = self.p.dashboard(self.admin_user)
        self.assertEqual(len(admin_dash["pending"]), 1)
        self.assertEqual(len(admin_dash["users"]), 4)

    def test_facets(self):
        facets = self.p.facets()
        self.assertIn("Riyadh", facets["cities"])
        self.assertIn("villa", facets["types"])
        self.assertEqual(len(facets["slots"]), 8)

    def test_mortgage_calculator(self):
        result = mortgage(1450000, 290000, 4.5, 25)
        self.assertEqual(result["principal"], 1160000)
        self.assertGreater(result["monthly_payment"], 6000)
        self.assertLess(result["monthly_payment"], 7000)
        self.assertEqual(result["currency"], "SAR")

    def test_mortgage_zero_rate_and_validation(self):
        self.assertEqual(mortgage(120000, 0, 0, 10)["monthly_payment"], 1000)
        with self.assertRaises(ValueError):
            mortgage(100000, 100000, 4.5, 25)

    def test_rent_affordability(self):
        result = rent_affordability(15000, 4500)
        self.assertEqual(result["rent_ratio_percent"], 30.0)
        self.assertEqual(result["verdict"], "comfortable")
        self.assertEqual(rent_affordability(10000, 6000)["verdict"], "high")

    def test_rental_yield(self):
        result = rental_yield(1000000, 80000, 10000)
        self.assertEqual(result["gross_yield_percent"], 8.0)
        self.assertEqual(result["net_yield_percent"], 7.0)
        self.assertEqual(result["payback_years"], 12.5)

class HttpApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.platform = Platform(":memory:")
        seed(cls.platform)
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), make_handler(cls.platform))
        cls.port = cls.server.server_address[1]
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()

    def call(self, path, method="GET", body=None, token=""):
        req = urllib.request.Request(
            f"http://127.0.0.1:{self.port}{path}", method=method,
            data=json.dumps(body).encode() if body is not None else None,
            headers={"Content-Type": "application/json",
                     **({"Authorization": "Bearer " + token} if token else {})})
        try:
            with urllib.request.urlopen(req, timeout=5) as res:
                return res.status, json.loads(res.read())
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read())

    def test_health_and_public_search(self):
        status, data = self.call("/api/health")
        self.assertEqual(status, 200)
        self.assertIn("Abdalmahmoud", data["developer"])
        status, data = self.call("/api/properties?city=Riyadh&listing=sale")
        self.assertEqual(status, 200)
        self.assertTrue(data["properties"])

    def test_login_book_visit_flow_over_http(self):
        status, login = self.call("/api/auth/login", "POST",
                                  {"email": "buyer@demo.sa", "password": "demo1234"})
        self.assertEqual(status, 200)
        status, data = self.call("/api/properties/1/visits", "POST",
                                 {"date": TOMORROW, "slot": "18:30"}, login["token"])
        self.assertEqual(status, 200)
        self.assertEqual(data["visit"]["status"], "pending")
        status, data = self.call("/api/visits", token=login["token"])
        self.assertEqual(len(data["visits"]), 1)

    def test_unauthorized_and_bad_login_errors(self):
        status, _ = self.call("/api/dashboard")
        self.assertEqual(status, 403)
        status, _ = self.call("/api/auth/login", "POST",
                              {"email": "buyer@demo.sa", "password": "nope-nope"})
        self.assertEqual(status, 400)

    def test_calculator_and_analytics_endpoints(self):
        status, data = self.call("/api/calculator/mortgage", "POST",
                                 {"price": 1000000, "downPayment": 200000, "annualRate": 4.5, "years": 25})
        self.assertEqual(status, 200)
        self.assertGreater(data["monthly_payment"], 0)
        status, data = self.call("/api/analytics")
        self.assertEqual(status, 200)
        self.assertTrue(data["by_district"])

    def test_static_web_app_is_served(self):
        with urllib.request.urlopen(f"http://127.0.0.1:{self.port}/", timeout=5) as res:
            html = res.read().decode()
        self.assertIn("Dar Visit", html)
        self.assertIn("Abdalmahmoud Adil Alnoor Suliman", html)

if __name__ == "__main__":
    unittest.main()
