
-- This makes sure that foreign_key constraints are observed and that errors will be thrown for violations
PRAGMA foreign_keys=ON;

BEGIN TRANSACTION;

-- Create your tables with SQL commands here (watch out for slight syntactical differences with SQLite vs MySQL)
-- start of my code
-- Organisers table
CREATE TABLE IF NOT EXISTS organisers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL
);

-- Events table
CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    capacity INTEGER,
    event_date TEXT,
    status TEXT,
    organiser_id INTEGER,
    last_modified TEXT DEFAULT (datetime('now')),
    created_at TEXT DEFAULT (datetime('now')),
    full_price_quantity INTEGER DEFAULT 0,
    full_price_amount REAL DEFAULT 0.0,
    concession_quantity INTEGER DEFAULT 0,
    concession_amount REAL DEFAULT 0.0,
    FOREIGN KEY (organiser_id) REFERENCES organisers(id)
);

-- Registrations table
CREATE TABLE IF NOT EXISTS registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    FOREIGN KEY (event_id) REFERENCES events(id)
);

-- Organiser settings table
CREATE TABLE IF NOT EXISTS organiser_settings (
    organiser_id INTEGER PRIMARY KEY,
    studio_name TEXT NOT NULL,
    organiser_name TEXT NOT NULL,
    FOREIGN KEY (organiser_id) REFERENCES organisers(id)
);          
-- end of my code
COMMIT;