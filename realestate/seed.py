"""Honest fictional demo seed data. Developer: Abdalmahmoud Adil Alnoor Suliman.
Every listing is invented for demonstration and labelled demo in the interface."""
import json

DEMO_USERS = [
    ("Sara Buyer", "buyer@demo.sa", "demo1234", "buyer", "Riyadh", ""),
    ("Khalid Agent", "agent@demo.sa", "demo1234", "agent", "Riyadh", "Dar Demo Realty"),
    ("Noura Agent", "agent2@demo.sa", "demo1234", "agent", "Jeddah", "Sahel Demo Properties"),
    ("Platform Admin", "admin@demo.sa", "demo1234", "admin", "Riyadh", ""),
]

# title, title_ar, type, listing, city, district, price, area, rooms, baths, floor, furnishing, features, hue, agent index
PROPERTIES = [
 ("Sunlit Corner Apartment near King Fahd Road", "شقة زاوية مشمسة قرب طريق الملك فهد", "apartment", "sale", "Riyadh", "Al Olaya", 1450000, 168, 4, 3, 7, "semi furnished", ["balcony", "gym", "covered parking", "smart lock"], 162, 1),
 ("Modern Family Villa with Private Garden", "فيلا عائلية حديثة مع حديقة خاصة", "villa", "sale", "Riyadh", "Al Narjis", 3200000, 420, 7, 5, 0, "unfurnished", ["private garden", "majlis", "driver room", "solar ready"], 28, 1),
 ("Furnished Studio for Young Professionals", "استوديو مفروش للمهنيين الشباب", "studio", "rent", "Riyadh", "Al Malaz", 2800, 52, 1, 1, 3, "furnished", ["furnished", "gym", "laundry", "fast internet"], 205, 1),
 ("Penthouse with Skyline Terrace", "بنتهاوس مع تراس يطل على المدينة", "penthouse", "sale", "Riyadh", "Hittin", 4900000, 360, 5, 4, 18, "furnished", ["terrace", "private lift", "pool", "concierge"], 265, 1),
 ("Bright Duplex in a Quiet Compound", "دوبلكس مشرق في مجمع هادئ", "duplex", "rent", "Riyadh", "Al Yasmin", 9500, 260, 5, 4, 0, "semi furnished", ["compound", "pool", "playground", "security"], 140, 1),
 ("Grade A Office Floor with Meeting Rooms", "طابق مكتبي فاخر مع غرف اجتماعات", "office", "rent", "Riyadh", "King Abdullah Financial District", 42000, 540, 8, 4, 12, "furnished", ["meeting rooms", "reception", "parking", "fiber internet"], 220, 1),
 ("Sea View Apartment on the Corniche", "شقة بإطلالة بحرية على الكورنيش", "apartment", "sale", "Jeddah", "Ash Shati", 2100000, 215, 4, 3, 11, "semi furnished", ["sea view", "balcony", "pool", "gym"], 190, 2),
 ("Cozy Two Room Apartment near Universities", "شقة مريحة قرب الجامعات", "apartment", "rent", "Jeddah", "Al Salamah", 3200, 95, 2, 2, 2, "furnished", ["furnished", "near services", "parking"], 95, 2),
 ("Contemporary Villa with Pool", "فيلا عصرية مع مسبح", "villa", "sale", "Jeddah", "Obhur Al Janoubia", 5600000, 610, 8, 7, 0, "unfurnished", ["pool", "garden", "guest house", "sea breeze"], 175, 2),
 ("Retail Ready Office Suite", "جناح مكتبي جاهز للأعمال", "office", "rent", "Jeddah", "Al Rawdah", 8500, 140, 3, 2, 4, "semi furnished", ["reception", "parking", "signage"], 35, 2),
 ("Waterfront Apartment in Al Khobar", "شقة على الواجهة البحرية في الخبر", "apartment", "sale", "Al Khobar", "Al Corniche", 1280000, 155, 3, 3, 6, "semi furnished", ["sea view", "gym", "covered parking"], 200, 1),
 ("Family Villa near Schools", "فيلا عائلية قرب المدارس", "villa", "rent", "Al Khobar", "Al Aqrabiyah", 11000, 380, 6, 5, 0, "unfurnished", ["garden", "majlis", "near schools"], 120, 1),
 ("Smart Apartment for First Home Buyers", "شقة ذكية للمشترين لأول مرة", "apartment", "sale", "Dammam", "Al Faisaliyah", 720000, 128, 3, 2, 5, "unfurnished", ["smart home", "gym", "parking"], 150, 1),
 ("Spacious Apartment near the Prophet Mosque Area", "شقة واسعة قرب منطقة المسجد النبوي", "apartment", "rent", "Madinah", "Al Awali", 4500, 150, 4, 3, 4, "furnished", ["furnished", "lift", "parking"], 45, 2),
 ("Hill View Villa in Makkah", "فيلا بإطلالة جبلية في مكة", "villa", "sale", "Makkah", "Al Awali", 2750000, 390, 7, 6, 0, "unfurnished", ["hill view", "majlis", "garden"], 18, 2),
 ("Executive Office in Business District", "مكتب تنفيذي في حي الأعمال", "office", "sale", "Riyadh", "Al Olaya", 3900000, 320, 6, 3, 9, "furnished", ["boardroom", "reception", "parking"], 240, 1),
 ("Garden Duplex for Growing Families", "دوبلكس بحديقة للعائلات", "duplex", "sale", "Riyadh", "Al Aqiq", 2350000, 300, 5, 4, 0, "semi furnished", ["garden", "terrace", "storage"], 110, 1),
 ("Pending Review Apartment Listing", "شقة قيد المراجعة", "apartment", "sale", "Riyadh", "Al Malqa", 980000, 140, 3, 2, 4, "unfurnished", ["balcony", "gym"], 320, 1),
]

CITY_COORDS = {"Riyadh": (24.7136, 46.6753), "Jeddah": (21.4858, 39.1925),
               "Al Khobar": (26.2172, 50.1971), "Dammam": (26.4207, 50.0888),
               "Madinah": (24.5247, 39.5692), "Makkah": (21.3891, 39.8579)}

def seed(platform):
    if platform.conn.execute("SELECT COUNT(*) c FROM users").fetchone()["c"]:
        return {"seeded": False}
    ids = []
    for name, email, password, role, city, agency in DEMO_USERS:
        ids.append(platform.register(name, email, password, role, city=city, agency=agency)["id"])
    for i, p in enumerate(PROPERTIES):
        title, title_ar, typ, listing, city, district, price, area, rooms, baths, floor, furnishing, features, hue, agent_idx = p
        lat, lng = CITY_COORDS[city]
        platform.create_property(ids[agent_idx], {
            "title": title, "title_ar": title_ar, "type": typ, "listing": listing,
            "city": city, "district": district, "price": price, "area": area,
            "rooms": rooms, "bathrooms": baths, "floor": floor, "furnishing": furnishing,
            "features": features, "hue": hue, "lat": lat + i * 0.004, "lng": lng + i * 0.004,
            "description": "Fictional demo listing created for product demonstration. Visit booking, comparison and calculator flows work end to end with this property.",
            "description_ar": "إعلان تجريبي خيالي لأغراض عرض المنتج. حجز الزيارة والمقارنة والحاسبة تعمل بالكامل مع هذا العقار.",
            "featured": 1 if i % 4 == 0 else 0,
        }, auto_approve=(i != len(PROPERTIES) - 1))
    platform.notify(ids[0], "Welcome to the demo", "Your fictional demo account is ready. Book a property visit to see notifications here.")
    return {"seeded": True, "users": len(ids), "properties": len(PROPERTIES)}
