# Dar Visit: Real Estate and Property Visit Booking Platform

A premium Saudi focused real estate platform for discovering apartments, villas, duplexes, penthouses, studios and offices, comparing homes side by side, estimating mortgage and rent costs, analysing district prices, messaging agents, and booking property visits with real time slot conflict prevention.

**Developer:** Abdalmahmoud Adil Alnoor Suliman
**المطور:** عبدالمحمود عادل النور سليمان

## Highlights

- Arabic RTL and English interface with a one tap language toggle and a dark theme in the live demo
- Saudi coverage across Riyadh, Jeddah, Al Khobar, Dammam, Makkah and Madinah with district level browsing
- Honest fictional demo listings, clearly labelled as demo, priced in SAR
- Property gallery with three generated SVG scenes per home: exterior, interior and floor plan
- No external images, no CDN and no map tiles, so the demo works fully offline
- Three account roles: buyer or tenant, agent, and admin
- Visit booking over a 14 day calendar with 8 daily time slots and automatic conflict blocking per property and per agent
- Favorites, comparison of up to four properties, reviews, inquiry threads with replies, and notifications
- Mortgage, rent affordability and rental yield calculators with visual results
- Price analytics by district and city with animated charts
- Agent dashboard with listing submission and visit management
- Admin moderation queue for approving or rejecting new listings
- Python standard library backend with SQLite, salted PBKDF2 password hashing and expiring session tokens
- REST API plus a premium API driven web app, and a self contained localStorage live demo

## Quick start: backend and web app

No third party packages are needed. Python 3.10 or newer is enough.

```bash
cd real-estate-visit-platform
python3 app.py serve --port 8000
```

Then open http://127.0.0.1:8000 in your browser. The first run seeds the fictional demo accounts and listings into a local SQLite database file.

Other commands:

```bash
python3 app.py seed
python3 app.py analytics
python3 app.py calculator 1450000 --down 290000 --rate 4.5 --years 25
```

## Quick start: live demo

Open `live-demo/index.html` in any modern browser, or serve the folder with any static host. The live demo is fully self contained, stores its state in localStorage, and includes one click demo accounts for buyer, agent and admin. See `live-demo/README.md` for details.

## Demo accounts

All demo accounts use the password `demo1234`.

| Role | Email | What to try |
| --- | --- | --- |
| Buyer / Tenant | buyer@demo.sa | Search, favorite, compare, book a visit, message an agent, review |
| Agent | agent@demo.sa | Confirm visits, reply to inquiries, submit a new listing |
| Agent | agent2@demo.sa | Jeddah and western region listings |
| Admin | admin@demo.sa | Approve the pending demo listing, view platform stats and users |

## Feature tour

### Discovery
Search by keyword with filters for city, district, property type, sale or rent, minimum rooms, minimum area and maximum price, plus sorting by featured, price, area and rating. Every card shows price, price per square metre, rooms, bathrooms, area, views and rating.

### Property detail
A modal gallery switches between exterior, interior and floor plan SVG scenes. The detail view includes features, furnishing, floor, agent card, reviews, an estimated monthly mortgage payment for sale listings, the visit booking calendar, and an inquiry form.

### Visit booking
Buyers pick a day from the next 14 days and one of 8 slots: 09:00, 10:30, 12:00, 14:00, 15:30, 17:00, 18:30 and 20:00. A slot is blocked when the same property or the same agent already has a pending or confirmed visit at that time. Agents confirm and complete visits, buyers can cancel, and both sides receive notifications.

### Comparison
Add up to four properties and compare price, city, district, type, area, rooms, bathrooms, price per square metre, rating and features. The best value per square metre and the largest area are highlighted.

### Calculators
The mortgage calculator takes price, down payment, annual rate and term, and returns the monthly payment, loan amount, total interest and total paid. The rent calculator shows the rent share of income with a donut chart and a recommended maximum rent at 30 percent of income. The yield calculator returns gross yield, net yield and payback period.

### Analytics
District charts rank average price per square metre, city charts show listing counts, and an insight line names the priciest district and the city with the widest choice. All figures are computed from the fictional demo listings in SAR.

### Dashboards
Buyers see visits, favorites and inquiries. Agents additionally manage their listings and submit new ones for moderation. Admins see platform totals, the moderation queue and all users.

## REST API

Base URL when running locally: http://127.0.0.1:8000

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/health | Service status and developer credit |
| POST | /api/auth/register | Register a buyer or agent account |
| POST | /api/auth/login | Log in and receive a session token |
| POST | /api/auth/logout | Invalidate the current session |
| GET | /api/me | Current user profile |
| GET | /api/properties | Search with q, city, district, type, listing, minPrice, maxPrice, minRooms, minArea, maxArea and sort |
| POST | /api/properties | Agent submits a listing for moderation |
| GET | /api/properties/{id} | Property detail, counts a view |
| POST | /api/properties/{id}/favorite | Toggle a favorite |
| GET | /api/properties/{id}/slots?date=YYYY-MM-DD | Available visit slots for a date |
| POST | /api/properties/{id}/visits | Book a visit with date, slot and notes |
| POST | /api/properties/{id}/inquiries | Start an inquiry thread |
| GET | /api/properties/{id}/reviews | List reviews |
| POST | /api/properties/{id}/reviews | Add a review |
| POST | /api/properties/{id}/moderate | Admin approve, reject or archive |
| GET | /api/favorites | Current user favorites |
| GET | /api/compare?ids=1,2,13 | Compare two to four properties |
| GET | /api/visits | Visits for the current role |
| PATCH | /api/visits/{id} | Confirm, complete or cancel a visit |
| GET | /api/inquiries | Inquiry threads for the current user |
| GET | /api/inquiries/{id} | One thread with messages |
| POST | /api/inquiries/{id}/reply | Reply in a thread |
| GET | /api/dashboard | Role dashboard payload |
| GET | /api/analytics | District, city and type analytics |
| GET | /api/facets | Cities, districts, types and slots |
| GET | /api/notifications | Notifications for the current user |
| POST | /api/notifications/read | Mark notifications as read |
| POST | /api/calculator/mortgage | Mortgage estimate |
| POST | /api/calculator/rent | Rent affordability |
| POST | /api/calculator/yield | Rental yield |

Authenticated requests send the token as a Bearer authorization header. Errors return JSON with an error message and a suitable HTTP status code.

Example:

```bash
curl -s http://127.0.0.1:8000/api/properties?city=Riyadh\&listing=sale
curl -s -X POST http://127.0.0.1:8000/api/calculator/mortgage \
  -H "Content-Type: application/json" \
  -d '{"price":1450000,"downPayment":290000,"annualRate":4.5,"years":25}'
```

## Project structure

```text
real-estate-visit-platform/
  app.py                  Command line entry point: serve, seed, analytics, calculator
  realestate/
    auth.py               PBKDF2 hashing and session tokens
    calculator.py         Mortgage, rent and yield math
    db.py                 SQLite schema
    seed.py               Fictional demo accounts and 18 listings
    service.py            Business logic for every feature
    server.py             REST API and static file server
  web/                    Premium API driven web app
  live-demo/              Self contained localStorage demo
  tests/                  Python test suite and live demo checks
  assets/                 Premium preview and features images
  scripts/                Asset generation script
```

## Tests

```bash
python3 -m unittest discover -s tests -v
node tests/live-demo.test.js
```

The Python suite covers authentication, search filters, moderation, favorites, comparison, visit booking conflicts, inquiries, reviews, notifications, analytics, dashboards, calculators and the HTTP API end to end. The Node checks verify the live demo credit, offline self containment, Arabic RTL wiring, demo accounts, feature presence and calculator math.

## Data honesty

Every property, price, agent and review in this project is fictional demo data created for product demonstration. Prices are shown in SAR and listings are labelled as demo in the interface. Nothing here is a real offer, valuation or financial advice. Calculator results are estimates only.

## Security notes

Passwords are hashed with salted PBKDF2. Session tokens are stored hashed in SQLite and expire after seven days. Role checks guard listing creation, moderation, visit updates and private inquiry threads. The demo password is public by design and must never be reused in production.

## Regenerating the images

```bash
python3 scripts/make-assets.py
```

This rebuilds `assets/premium-preview.png` and `assets/premium-features.png` with Pillow, including the developer credit in English and Arabic.

## License

MIT. See `LICENSE`.

Developer: Abdalmahmoud Adil Alnoor Suliman · المطور: عبدالمحمود عادل النور سليمان

## Portfolio

Project page: [Dar Visit Real Estate Platform by Abdalmahmoud Adil Alnoor Suliman](https://abdalmahmoud-adil.pages.dev/en/projects/real-estate-visit-platform/) · [Arabic project page](https://abdalmahmoud-adil.pages.dev/ar/projects/real-estate-visit-platform/) · [Portfolio](https://abdalmahmoud-adil.pages.dev/en/)
