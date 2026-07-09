const fs = require('fs')
const path = require('path')
const initSqlJs = require('sql.js')

const DB_FILE = path.join(__dirname, '..', 'data.db')

let SQL = null
let db = null

async function init() {
  if (db) return db
  SQL = await initSqlJs()
  if (fs.existsSync(DB_FILE)) {
    const buf = fs.readFileSync(DB_FILE)
    db = new SQL.Database(buf)
  } else {
    db = new SQL.Database()
  }
  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      code   TEXT PRIMARY KEY,
      name   TEXT NOT NULL,
      path   TEXT NOT NULL,
      sort   INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS sub_categories (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      parent_code   TEXT NOT NULL,
      code          TEXT NOT NULL,
      name          TEXT NOT NULL,
      sort          INTEGER NOT NULL DEFAULT 0,
      UNIQUE(parent_code, code)
    );

    CREATE TABLE IF NOT EXISTS products (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      category_code  TEXT NOT NULL,
      sub_code       TEXT,
      title          TEXT NOT NULL,
      cover          TEXT NOT NULL,
      price          REAL NOT NULL,
      original_price REAL,
      tag            TEXT,
      sales          INTEGER NOT NULL DEFAULT 0,
      summary        TEXT,
      pinyin         TEXT,
      status         INTEGER NOT NULL DEFAULT 1,
      created_at     INTEGER NOT NULL DEFAULT (strftime('%s','now') * 1000)
    );

    CREATE TABLE IF NOT EXISTS carts (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id  TEXT NOT NULL UNIQUE,
      created_at  INTEGER NOT NULL DEFAULT (strftime('%s','now') * 1000)
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      cart_id     INTEGER NOT NULL,
      product_id  INTEGER NOT NULL,
      quantity    INTEGER NOT NULL DEFAULT 1,
      created_at  INTEGER NOT NULL DEFAULT (strftime('%s','now') * 1000),
      UNIQUE(cart_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id  TEXT NOT NULL,
      total       REAL NOT NULL,
      status      TEXT NOT NULL DEFAULT 'pending',
      address     TEXT,
      created_at  INTEGER NOT NULL DEFAULT (strftime('%s','now') * 1000)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id    INTEGER NOT NULL,
      product_id  INTEGER NOT NULL,
      title       TEXT NOT NULL,
      cover       TEXT NOT NULL,
      price       REAL NOT NULL,
      quantity    INTEGER NOT NULL,
      subtotal    REAL NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_code);
    CREATE INDEX IF NOT EXISTS idx_products_sub     ON products(sub_code);
    CREATE INDEX IF NOT EXISTS idx_carts_session    ON carts(session_id);
    CREATE INDEX IF NOT EXISTS idx_cart_items_cart  ON cart_items(cart_id);
    CREATE INDEX IF NOT EXISTS idx_orders_session   ON orders(session_id);
    CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
  `)

  // 老库兼容: 已有 data.db 缺 pinyin 列时补上
  const cols = all("PRAGMA table_info(products)").map(c => c.name)
  if (!cols.includes('pinyin')) {
    run('ALTER TABLE products ADD COLUMN pinyin TEXT')
  }
  return db
}

function persist() {
  if (!db) return
  const data = db.export()
  fs.writeFileSync(DB_FILE, Buffer.from(data))
}

function all(sql, params = []) {
  const stmt = db.prepare(sql)
  stmt.bind(params)
  const rows = []
  while (stmt.step()) rows.push(stmt.getAsObject())
  stmt.free()
  return rows
}

function get(sql, params = []) {
  const rows = all(sql, params)
  return rows[0] || null
}

function run(sql, params = []) {
  const stmt = db.prepare(sql)
  stmt.bind(params)
  stmt.step()
  stmt.free()
  persist()
  return { changes: db.getRowsModified() }
}

module.exports = { init, all, get, run, persist }
