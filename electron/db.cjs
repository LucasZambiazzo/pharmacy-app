const Database = require('better-sqlite3');
const path = require('path');
const { app } = require('electron');

const dbPath = process.env.NODE_ENV === 'development'
    ? './pharmacy.db'
    : path.join(app.getPath('userData'), 'pharmacy.db');

const db = new Database(dbPath, { verbose: console.log });
db.pragma('journal_mode = WAL');

function initDB() {
    const tables = [
        `CREATE TABLE IF NOT EXISTS suppliers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      contact TEXT,
      phone TEXT,
      email TEXT,
      address TEXT
    )`,
        `CREATE TABLE IF NOT EXISTS insurance_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      discount_rate REAL DEFAULT 0
    )`,
        `CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      barcode TEXT UNIQUE,
      price REAL NOT NULL,
      stock INTEGER DEFAULT 0,
      min_stock INTEGER DEFAULT 5,
      supplier_id INTEGER,
      droga_base TEXT,
      description TEXT,
      FOREIGN KEY(supplier_id) REFERENCES suppliers(id)
    )`,
        `CREATE TABLE IF NOT EXISTS batches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      lot_number TEXT,
      expiry_date TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY(product_id) REFERENCES products(id)
    )`,
        `CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      dni TEXT UNIQUE,
      phone TEXT,
      email TEXT,
      address TEXT,
      insurance_plan_id INTEGER,
      insurance_number TEXT,
      FOREIGN KEY(insurance_plan_id) REFERENCES insurance_plans(id)
    )`,
        `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'seller' -- 'admin', 'seller'
    )`,
        `CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT DEFAULT CURRENT_TIMESTAMP,
      total REAL NOT NULL,
      payment_method TEXT, -- 'cash', 'card', 'insurance'
      customer_id INTEGER,
      user_id INTEGER,
      voucher_type TEXT DEFAULT 'B',
      point_of_sale INTEGER DEFAULT 1,
      voucher_number INTEGER,
      voucher_cae TEXT,
      voucher_cae_expiry TEXT,
      FOREIGN KEY(customer_id) REFERENCES customers(id),
      FOREIGN KEY(user_id) REFERENCES users(id)
    )`,
        `CREATE TABLE IF NOT EXISTS sale_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      subtotal REAL NOT NULL,
      FOREIGN KEY(sale_id) REFERENCES sales(id),
      FOREIGN KEY(product_id) REFERENCES products(id)
    )`,
        `CREATE TABLE IF NOT EXISTS cash_registers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      open_time TEXT DEFAULT CURRENT_TIMESTAMP,
      close_time TEXT,
      start_amount REAL DEFAULT 0,
      end_amount REAL,
      user_id INTEGER,
      status TEXT DEFAULT 'open', -- 'open', 'closed'
      FOREIGN KEY(user_id) REFERENCES users(id)
    )`,
        `CREATE TABLE IF NOT EXISTS product_coverage (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      insurance_plan_id INTEGER NOT NULL,
      coverage_percent REAL DEFAULT 0,
      requires_prescription INTEGER DEFAULT 1,
      FOREIGN KEY(product_id) REFERENCES products(id),
      FOREIGN KEY(insurance_plan_id) REFERENCES insurance_plans(id)
    )`,
        `CREATE TABLE IF NOT EXISTS electronic_prescriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      prescription_number TEXT UNIQUE NOT NULL,
      patient_dni TEXT,
      patient_name TEXT,
      insurance_plan_id INTEGER,
      doctor_name TEXT,
      doctor_license TEXT,
      status TEXT DEFAULT 'pending', -- 'pending', 'dispensed', 'cancelled'
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(insurance_plan_id) REFERENCES insurance_plans(id)
    )`,
        `CREATE TABLE IF NOT EXISTS insurance_settlements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      insurance_plan_id INTEGER NOT NULL,
      batch_number TEXT UNIQUE NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      total_prescriptions INTEGER DEFAULT 0,
      total_amount REAL DEFAULT 0,
      status TEXT DEFAULT 'open', -- 'open', 'closed', 'submitted'
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(insurance_plan_id) REFERENCES insurance_plans(id)
    )`
    ];

    db.transaction(() => {
        for (const sql of tables) {
            db.exec(sql);
        }
    })();

    // Migration for sales voucher metadata
    try {
        db.prepare("ALTER TABLE sales ADD COLUMN voucher_type TEXT DEFAULT 'B'").run();
    } catch (e) {
        // column already exists
    }
    try {
        db.prepare('ALTER TABLE sales ADD COLUMN point_of_sale INTEGER DEFAULT 1').run();
    } catch (e) {
        // column already exists
    }
    try {
        db.prepare('ALTER TABLE sales ADD COLUMN voucher_number INTEGER').run();
    } catch (e) {
        // column already exists
    }
    try {
        db.prepare('ALTER TABLE sales ADD COLUMN voucher_cae TEXT').run();
    } catch (e) {
        // column already exists
    }
    try {
        db.prepare('ALTER TABLE sales ADD COLUMN voucher_cae_expiry TEXT').run();
    } catch (e) {
        // column already exists
    }
    try {
        db.prepare('ALTER TABLE sales ADD COLUMN discount_type TEXT').run();
    } catch (e) {
        // column already exists
    }
    try {
        db.prepare('ALTER TABLE sales ADD COLUMN discount_value REAL DEFAULT 0').run();
    } catch (e) {
        // column already exists
    }
    try {
        db.prepare('ALTER TABLE sales ADD COLUMN discount_reason TEXT').run();
    } catch (e) {
        // column already exists
    }

    console.log('Database initialized successfully');
}

module.exports = {
    db,
    initDB
};
