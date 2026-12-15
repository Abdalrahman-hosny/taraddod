import fs from "node:fs";
import path from "node:path";
import { seedDatabase } from "./seed";

/**
 * Storage driver.
 *
 * Development and any host with a real disk: the local SQLite file (better-sqlite3).
 * Production on a serverless host: a remote libSQL/Turso database, because the
 * serverless filesystem does not keep the file between invocations. The SQL dialect
 * is the same, so the schema, the seed and every query stay as written.
 */
const REMOTE_URL = process.env.LIBSQL_URL ?? process.env.TURSO_DATABASE_URL ?? "";
const AUTH_TOKEN = process.env.LIBSQL_AUTH_TOKEN ?? process.env.TURSO_AUTH_TOKEN;
export const isRemoteDb = REMOTE_URL.length > 0;

const dataDir = process.env.DATA_DIR ?? path.join(process.cwd(), "data");
const dbFile = process.env.DB_FILE ?? path.join(dataDir, "taraddod.db");

type SqliteDb = import("better-sqlite3").Database;
type AnyRow = Record<string, unknown>;

/**
 * libSQL's remote protocol takes positional arguments only, and it adds a
 * `_metadata` key to every returned row. This adapter keeps the better-sqlite3
 * call style the app already uses: `@name` placeholders bound from an object,
 * and rows without the extra key.
 */
function adaptRemote(database: SqliteDb): SqliteDb {
  const prepare = database.prepare.bind(database) as (sql: string) => {
    run: (...args: unknown[]) => unknown;
    get: (...args: unknown[]) => AnyRow | undefined;
    all: (...args: unknown[]) => AnyRow[];
  };

  const strip = <T>(row: T): T => {
    if (row && typeof row === "object") delete (row as AnyRow)._metadata;
    return row;
  };

  (database as unknown as { prepare: unknown }).prepare = (sql: string) => {
    const names: string[] = [];
    const positional = sql.replace(/@([A-Za-z_][A-Za-z0-9_]*)/g, (_match, name: string) => {
      names.push(name);
      return "?";
    });
    const statement = prepare(positional);
    if (names.length === 0) {
      return {
        run: (...args: unknown[]) => statement.run(...args),
        get: (...args: unknown[]) => strip(statement.get(...args)),
        all: (...args: unknown[]) => (statement.all(...args) ?? []).map(strip),
      };
    }
    const bind = (args: unknown[]) => {
      const first = args[0];
      if (args.length === 1 && first && typeof first === "object" && !Array.isArray(first)) {
        const values = first as AnyRow;
        return names.map((name) => values[name]);
      }
      return args;
    };
    return {
      run: (...args: unknown[]) => statement.run(...bind(args)),
      get: (...args: unknown[]) => strip(statement.get(...bind(args))),
      all: (...args: unknown[]) => (statement.all(...bind(args)) ?? []).map(strip),
    };
  };
  return database;
}

declare global {
  // eslint-disable-next-line no-var
  var __taraddodDb: SqliteDb | undefined;
}

function open(): SqliteDb {
  if (isRemoteDb) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Libsql = require("libsql") as new (url: string, opts?: { authToken?: string }) => SqliteDb;
    const remote = adaptRemote(new Libsql(REMOTE_URL, { authToken: AUTH_TOKEN }));
    remote.pragma("foreign_keys = ON");
    migrate(remote);
    seedDatabase(remote);
    return remote;
  }
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const BetterSqlite3 = require("better-sqlite3") as new (file: string) => SqliteDb;
  fs.mkdirSync(path.dirname(dbFile), { recursive: true });
  const database = new BetterSqlite3(dbFile);
  database.pragma("journal_mode = WAL");
  database.pragma("foreign_keys = ON");
  database.pragma("busy_timeout = 5000");
  migrate(database);
  seedDatabase(database);
  return database;
}

function migrate(database: SqliteDb) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer','admin')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      slug TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL DEFAULT '',
      sort INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      latin TEXT NOT NULL DEFAULT '',
      brand TEXT NOT NULL,
      category TEXT NOT NULL REFERENCES categories(slug),
      tagline TEXT NOT NULL,
      description TEXT NOT NULL,
      specs TEXT NOT NULL DEFAULT '[]',
      art TEXT NOT NULL,
      photo TEXT NOT NULL DEFAULT '',
      accent TEXT NOT NULL DEFAULT '#d8ff3e',
      price INTEGER NOT NULL,
      compare_price INTEGER,
      badge TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS variants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      sku TEXT NOT NULL UNIQUE,
      label TEXT NOT NULL,
      swatch TEXT,
      price_delta INTEGER NOT NULL DEFAULT 0,
      stock INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      body TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (product_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS carts (
      id TEXT PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      coupon TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cart_id TEXT NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
      variant_id INTEGER NOT NULL REFERENCES variants(id) ON DELETE CASCADE,
      qty INTEGER NOT NULL CHECK (qty > 0),
      UNIQUE (cart_id, variant_id)
    );

    CREATE TABLE IF NOT EXISTS coupons (
      code TEXT PRIMARY KEY,
      kind TEXT NOT NULL CHECK (kind IN ('percent','fixed')),
      value INTEGER NOT NULL,
      min_subtotal INTEGER NOT NULL DEFAULT 0,
      max_uses INTEGER,
      used_count INTEGER NOT NULL DEFAULT 0,
      expires_at TEXT,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      number TEXT NOT NULL UNIQUE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      governorate TEXT NOT NULL,
      city TEXT NOT NULL,
      address TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      shipping_method TEXT NOT NULL,
      shipping_fee INTEGER NOT NULL,
      subtotal INTEGER NOT NULL,
      discount INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL,
      coupon_code TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      payment_ref TEXT,
      card_last4 TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      variant_id INTEGER,
      product_slug TEXT NOT NULL,
      product_name TEXT NOT NULL,
      variant_label TEXT NOT NULL,
      sku TEXT NOT NULL,
      unit_price INTEGER NOT NULL,
      qty INTEGER NOT NULL,
      line_total INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      status TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS wishlist (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, product_id)
    );

    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
    CREATE INDEX IF NOT EXISTS idx_cart_items_cart ON cart_items(cart_id);
    CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
    CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
  `);
}

/** Keeps databases created before a column existed usable without a manual reset. */
function addMissingColumns(database: SqliteDb) {
  const columns = database.prepare("PRAGMA table_info(products)").all() as { name: string }[];
  if (!columns.some((column) => column.name === "photo")) {
    database.exec("ALTER TABLE products ADD COLUMN photo TEXT NOT NULL DEFAULT ''");
  }
}

export const db: SqliteDb = globalThis.__taraddodDb ?? open();
if (process.env.NODE_ENV !== "production") globalThis.__taraddodDb = db;
