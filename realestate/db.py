"""SQLite schema. Developer: Abdalmahmoud Adil Alnoor Suliman."""
import sqlite3

SCHEMA = """
CREATE TABLE IF NOT EXISTS users(
 id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
 password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('buyer','agent','admin')),
 phone TEXT DEFAULT '', city TEXT DEFAULT 'Riyadh', agency TEXT DEFAULT '',
 rating REAL DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sessions(
 token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id),
 expires_at TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS properties(
 id INTEGER PRIMARY KEY, title TEXT NOT NULL, title_ar TEXT DEFAULT '',
 type TEXT NOT NULL, listing TEXT NOT NULL CHECK(listing IN ('sale','rent')),
 city TEXT NOT NULL, district TEXT NOT NULL, price REAL NOT NULL, area REAL NOT NULL,
 rooms INTEGER NOT NULL, bathrooms INTEGER NOT NULL, floor INTEGER DEFAULT 0,
 furnishing TEXT DEFAULT 'unfurnished', features TEXT DEFAULT '[]',
 description TEXT DEFAULT '', description_ar TEXT DEFAULT '',
 agent_id INTEGER NOT NULL REFERENCES users(id),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','archived')),
 featured INTEGER DEFAULT 0, views INTEGER DEFAULT 0, hue INTEGER DEFAULT 160,
 lat REAL DEFAULT 0, lng REAL DEFAULT 0, is_demo INTEGER DEFAULT 1,
 created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS favorites(
 user_id INTEGER NOT NULL, property_id INTEGER NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(user_id, property_id));
CREATE TABLE IF NOT EXISTS visits(
 id INTEGER PRIMARY KEY, property_id INTEGER NOT NULL REFERENCES properties(id),
 buyer_id INTEGER NOT NULL REFERENCES users(id), agent_id INTEGER NOT NULL REFERENCES users(id),
 visit_date TEXT NOT NULL, slot TEXT NOT NULL, notes TEXT DEFAULT '',
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','confirmed','completed','cancelled')),
 created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE UNIQUE INDEX IF NOT EXISTS idx_visit_agent_slot ON visits(agent_id, visit_date, slot)
 WHERE status IN ('pending','confirmed');
CREATE UNIQUE INDEX IF NOT EXISTS idx_visit_property_slot ON visits(property_id, visit_date, slot)
 WHERE status IN ('pending','confirmed');
CREATE TABLE IF NOT EXISTS inquiries(
 id INTEGER PRIMARY KEY, property_id INTEGER NOT NULL, buyer_id INTEGER NOT NULL,
 agent_id INTEGER NOT NULL, subject TEXT NOT NULL, status TEXT DEFAULT 'open',
 created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS messages(
 id INTEGER PRIMARY KEY, inquiry_id INTEGER NOT NULL REFERENCES inquiries(id),
 sender_id INTEGER NOT NULL, body TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS reviews(
 id INTEGER PRIMARY KEY, property_id INTEGER NOT NULL, user_id INTEGER NOT NULL,
 rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5), comment TEXT DEFAULT '',
 created_at TEXT DEFAULT CURRENT_TIMESTAMP, UNIQUE(property_id, user_id));
CREATE TABLE IF NOT EXISTS notifications(
 id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, title TEXT NOT NULL, body TEXT DEFAULT '',
 is_read INTEGER DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_prop_search ON properties(status, city, district, type, listing, price);
"""

def connect(path):
    conn = sqlite3.connect(path, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys=ON")
    conn.executescript(SCHEMA)
    return conn
