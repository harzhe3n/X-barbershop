-- XBARBER SHOP - Database Schema

-- Admin table
CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Customers table
CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    phone TEXT,
    notes TEXT,
    image_data TEXT,
    total_visits INTEGER DEFAULT 0,
    total_spent REAL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Barbers and customer assignments
CREATE TABLE IF NOT EXISTS barbers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customer_barbers (
    customer_id INTEGER NOT NULL,
    barber_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (customer_id, barber_id),
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (barber_id) REFERENCES barbers(id)
);

-- Services table
CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    duration INTEGER NOT NULL, -- in minutes
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Product categories
CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    image_path TEXT,
    description TEXT,
    sku TEXT UNIQUE,
    category_id INTEGER REFERENCES categories(id),
    image_data TEXT,
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Appointments table
CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    date DATE NOT NULL,
    time TIME NOT NULL,
    service_id INTEGER NOT NULL,
    additional_services TEXT, -- JSON array of service IDs
    notes TEXT,
    status TEXT DEFAULT 'scheduled', -- scheduled, waiting, in-service, completed, cancelled
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (service_id) REFERENCES services(id)
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    date DATE NOT NULL,
    time TIME NOT NULL,
    total REAL NOT NULL,
    discount REAL DEFAULT 0,
    status TEXT DEFAULT 'completed', -- completed, cancelled
    payment_method TEXT, -- cash, card, other
    barber_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (barber_id) REFERENCES barbers(id)
);

-- Order items table (for both services and products)
CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    item_type TEXT NOT NULL, -- 'service' or 'product'
    item_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    price REAL NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id)
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    method TEXT NOT NULL, -- cash, card, other
    received_amount REAL,
    change_amount REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id)
);

-- Settings table
CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shop_name TEXT DEFAULT 'XOSHAWIS STUDIO',
    phone TEXT,
    address TEXT,
    currency TEXT DEFAULT 'IQD',
    logo_path TEXT,
    backup_last_date DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- One-time app data migrations
CREATE TABLE IF NOT EXISTS app_migrations (
    name TEXT PRIMARY KEY,
    applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Sign-in accounts for barbers, created by the admin.
-- password_hash format: sha256i$<iterations>$<salt>$<hex> (see src/js/auth.js)
CREATE TABLE IF NOT EXISTS barber_accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    barber_id INTEGER NOT NULL UNIQUE,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- App options as key/value pairs (history password, working hours, time between clients, online booking)
CREATE TABLE IF NOT EXISTS app_options (
    key TEXT PRIMARY KEY,
    value TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Appointments received from the booking website (xoshawi.com).
-- status is the latest status in the cashier: received, in-service, completed, cancelled.
-- reported_status is the last status sent back to the website.
CREATE TABLE IF NOT EXISTS online_bookings (
    booking_id TEXT PRIMARY KEY,
    order_id INTEGER,
    barber_id INTEGER,
    customer_name TEXT,
    phone TEXT,
    date DATE,
    time TIME,
    status TEXT NOT NULL DEFAULT 'received',
    reported_status TEXT,
    received_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_online_bookings_order ON online_bookings(order_id);

-- Products sold at the product cashier, without a customer.
CREATE TABLE IF NOT EXISTS product_sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date DATE NOT NULL,
    time TIME,
    total REAL NOT NULL DEFAULT 0,
    payment_method TEXT, -- cash, card
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS product_sale_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sale_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    price REAL NOT NULL,
    FOREIGN KEY (sale_id) REFERENCES product_sales(id)
);
CREATE INDEX IF NOT EXISTS idx_product_sales_date ON product_sales(date);
CREATE INDEX IF NOT EXISTS idx_product_sale_items_sale ON product_sale_items(sale_id);

-- What the shop paid (electricity, rent, ...). The owner types the name; owner only.
CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    date DATE NOT NULL,
    time TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);

-- Barber photos: a large copy for the booking website and a small one for the cashier.
CREATE TABLE IF NOT EXISTS barber_photos (
    barber_id INTEGER PRIMARY KEY,
    image_data TEXT,
    thumb_data TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- WhatsApp reminders sent by the server, 20 minutes before a waiting client's time (see server.js).
-- status: sending, sent, no-whatsapp (the number has no WhatsApp), bad-number.
-- Staff accounts that are not a barber: the cashier (front desk). Made by the owner in Settings.
CREATE TABLE IF NOT EXISTS staff_accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    role TEXT NOT NULL DEFAULT 'cashier',
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Each website booking: the internet address it came from, and the secret (hashed) that lets
-- the same phone cancel it.
CREATE TABLE IF NOT EXISTS booking_access (
    booking_id TEXT PRIMARY KEY,
    order_id INTEGER,
    ip TEXT,
    token_hash TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Phone numbers and internet addresses the owner blocked from booking online (spam).
CREATE TABLE IF NOT EXISTS booking_blocks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kind TEXT NOT NULL, -- phone, ip
    value TEXT NOT NULL,
    name TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (kind, value)
);

-- Each phone (browser) that booked on the website: the number it booked with and when. A
-- different number from the same phone has to wait 24 hours after its last booking.
CREATE TABLE IF NOT EXISTS booking_devices (
    device TEXT PRIMARY KEY,
    phone TEXT NOT NULL,
    name TEXT,
    booked_at INTEGER NOT NULL
);

-- Clients a barber was already told about on Telegram (each once).
CREATE TABLE IF NOT EXISTS telegram_notified (
    order_id INTEGER PRIMARY KEY,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Telegram messages to barbers about their website bookings: the bot's token (owner only)
-- and each barber's chat id.
CREATE TABLE IF NOT EXISTS telegram_bot (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    token TEXT,
    bot_name TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS telegram_chats (
    barber_id INTEGER PRIMARY KEY,
    chat_id TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Clients who came in without a booking, added with the "Walk-in client" button in the cashier.
CREATE TABLE IF NOT EXISTS walk_ins (
    order_id INTEGER PRIMARY KEY,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS whatsapp_reminders (
    order_id INTEGER NOT NULL,
    date DATE NOT NULL,
    time TEXT NOT NULL,
    name TEXT,
    phone TEXT,
    status TEXT NOT NULL DEFAULT 'sending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    sent_at DATETIME,
    PRIMARY KEY (order_id, date, time)
);

-- Default owner sign-in: admin / admin123. The password can be changed in Settings;
-- it is then saved here as sha256i$<iterations>$<salt>$<hex> (see src/js/auth.js).
INSERT OR IGNORE INTO admins (username, password_hash) VALUES ('admin', '$2b$10$example_hash_for_demo');