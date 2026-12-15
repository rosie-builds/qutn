import initSqlJs, { type Database } from 'sql.js'
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url'
import { CATEGORIES, PRODUCTS, PROMOS } from './seed'

const DB_KEY = 'qutn-sqlite-v1'

export type Category = { id: number; slug: string; name_ar: string; name_en: string; blurb_ar: string; blurb_en: string; count: number }

export type Product = {
  id: number; slug: string; category_id: number; cat_slug: string
  name_ar: string; name_en: string; tagline_ar: string; tagline_en: string
  desc_ar: string; desc_en: string; price: number; compare_at: number | null
  stock: number; image: string; badge_ar: string | null; badge_en: string | null
  sizes_ar: string; sizes_en: string; colors_ar: string; colors_en: string
  material_ar: string; material_en: string; rating: number; reviews: number
  featured: number; created_at: string
}

export type CartLine = { id: number; product_id: number; size: string; color: string; qty: number } & Product
export type Order = {
  id: number; code: string; created_at: string; status: string; subtotal: number
  shipping: number; discount: number; total: number; payment: string
  name: string; phone: string; email: string; city: string; address: string; notes: string; promo: string | null
}
export type OrderLine = { id: number; order_id: number; product_id: number; name_ar: string; name_en: string; price: number; qty: number; size: string; color: string; image: string }
export type Profile = { id: number; name: string; phone: string; email: string; city: string; address: string }

const SCHEMA = `
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT UNIQUE NOT NULL,
  name_ar TEXT NOT NULL, name_en TEXT NOT NULL, blurb_ar TEXT NOT NULL, blurb_en TEXT NOT NULL, sort INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT UNIQUE NOT NULL, category_id INTEGER NOT NULL REFERENCES categories(id),
  name_ar TEXT NOT NULL, name_en TEXT NOT NULL, tagline_ar TEXT NOT NULL, tagline_en TEXT NOT NULL,
  desc_ar TEXT NOT NULL, desc_en TEXT NOT NULL, price INTEGER NOT NULL, compare_at INTEGER,
  stock INTEGER NOT NULL, image TEXT NOT NULL, badge_ar TEXT, badge_en TEXT,
  sizes_ar TEXT NOT NULL, sizes_en TEXT NOT NULL, colors_ar TEXT NOT NULL, colors_en TEXT NOT NULL,
  material_ar TEXT NOT NULL, material_en TEXT NOT NULL, rating REAL NOT NULL, reviews INTEGER NOT NULL,
  featured INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS cart_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT, product_id INTEGER NOT NULL REFERENCES products(id),
  size TEXT NOT NULL, color TEXT NOT NULL, qty INTEGER NOT NULL, added_at TEXT NOT NULL,
  UNIQUE (product_id, size, color)
);
CREATE TABLE IF NOT EXISTS favourites (product_id INTEGER PRIMARY KEY REFERENCES products(id), added_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT UNIQUE NOT NULL, created_at TEXT NOT NULL, status TEXT NOT NULL,
  subtotal INTEGER NOT NULL, shipping INTEGER NOT NULL, discount INTEGER NOT NULL, total INTEGER NOT NULL,
  payment TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL,
  city TEXT NOT NULL, address TEXT NOT NULL, notes TEXT NOT NULL DEFAULT '', promo TEXT
);
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER NOT NULL REFERENCES orders(id),
  product_id INTEGER NOT NULL, name_ar TEXT NOT NULL, name_en TEXT NOT NULL, price INTEGER NOT NULL,
  qty INTEGER NOT NULL, size TEXT NOT NULL, color TEXT NOT NULL, image TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS profile (id INTEGER PRIMARY KEY CHECK (id = 1), name TEXT, phone TEXT, email TEXT, city TEXT, address TEXT);
CREATE TABLE IF NOT EXISTS promos (code TEXT PRIMARY KEY, percent INTEGER NOT NULL, label_ar TEXT NOT NULL, label_en TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS idx_products_cat ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
`

function idbOpen(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('qutn-store', 1)
    req.onupgradeneeded = () => { req.result.createObjectStore('sqlite') }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function idbGet(): Promise<Uint8Array | null> {
  const db = await idbOpen()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('sqlite', 'readonly').objectStore('sqlite').get(DB_KEY)
    tx.onsuccess = () => resolve(tx.result ? new Uint8Array(tx.result as ArrayBuffer) : null)
    tx.onerror = () => reject(tx.error)
  })
}

async function idbSet(bytes: Uint8Array): Promise<void> {
  const db = await idbOpen()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('sqlite', 'readwrite')
    tx.objectStore('sqlite').put(bytes.buffer, DB_KEY)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export class Store {
  db: Database
  private saveTimer: number | null = null
  private dirty = false
  constructor(db: Database) { this.db = db }

  all<T = any>(sql: string, params: any[] = []): T[] {
    const stmt = this.db.prepare(sql)
    try {
      stmt.bind(params)
      const rows: T[] = []
      while (stmt.step()) rows.push(stmt.getAsObject() as T)
      return rows
    } finally { stmt.free() }
  }

  one<T = any>(sql: string, params: any[] = []): T | null {
    const rows = this.all<T>(sql, params)
    return rows.length ? rows[0] : null
  }

  run(sql: string, params: any[] = []): void {
    this.db.run(sql, params)
    this.scheduleSave()
  }

  scheduleSave(): void {
    this.dirty = true
    if (this.saveTimer !== null) return
    this.saveTimer = window.setTimeout(() => { this.saveTimer = null; void this.saveNow() }, 150)
  }

  async saveNow(): Promise<void> {
    if (!this.dirty) return
    this.dirty = false
    await idbSet(this.db.export())
  }

  /** Wipe every local table and re-seed the catalogue. Used by the demo reset button. */
  async reset(): Promise<void> {
    for (const t of ['cart_items', 'favourites', 'order_items', 'orders', 'products', 'categories', 'promos', 'profile', 'meta']) {
      this.db.run(`DELETE FROM ${t}`)
    }
    seed(this.db)
    await this.saveNow()
  }
}

function seed(db: Database) {
  const catIds: Record<string, number> = {}
  for (const c of CATEGORIES) {
    db.run('INSERT INTO categories (slug, name_ar, name_en, blurb_ar, blurb_en, sort) VALUES (?,?,?,?,?,?)',
      [c.slug, c.name_ar, c.name_en, c.blurb_ar, c.blurb_en, c.sort])
    catIds[c.slug] = (db.exec('SELECT last_insert_rowid() AS id')[0].values[0][0] as number)
  }
  let i = 0
  for (const p of PRODUCTS) {
    const created = new Date(Date.now() - (PRODUCTS.length - i) * 36e5 * 12).toISOString()
    db.run(`INSERT INTO products (slug, category_id, name_ar, name_en, tagline_ar, tagline_en, desc_ar, desc_en,
      price, compare_at, stock, image, badge_ar, badge_en, sizes_ar, sizes_en, colors_ar, colors_en,
      material_ar, material_en, rating, reviews, featured, created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [p.slug, catIds[p.cat], p.name_ar, p.name_en, p.tagline_ar, p.tagline_en, p.desc_ar, p.desc_en,
        p.price, p.compare_at, p.stock, p.image, p.badge_ar, p.badge_en, p.sizes_ar, p.sizes_en,
        p.colors_ar, p.colors_en, p.material_ar, p.material_en, p.rating, p.reviews, p.featured, created])
    i++
  }
  for (const pr of PROMOS) {
    db.run('INSERT INTO promos (code, percent, label_ar, label_en) VALUES (?,?,?,?)', [pr.code, pr.percent, pr.label_ar, pr.label_en])
  }
  db.run('INSERT INTO profile (id, name, phone, email, city, address) VALUES (1, ?, ?, ?, ?, ?)', ['', '', '', 'القاهرة', ''])
  db.run('INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)', ['seed_version', '1'])
}

export async function openStore(): Promise<Store> {
  const SQL = await initSqlJs({ locateFile: () => wasmUrl })
  const saved = await idbGet()
  let db: Database
  if (saved) {
    db = new SQL.Database(saved)
  } else {
    db = new SQL.Database()
    db.run(SCHEMA)
    seed(db)
  }
  const store = new Store(db)
  if (!saved) await store.saveNow()
  return store
}

/* ---------- queries ---------- */

const PRODUCT_COLS = `p.*, c.slug AS cat_slug`

export function listCategories(s: Store): Category[] {
  return s.all<Category>(`SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS count
    FROM categories c ORDER BY c.sort`)
}

export type ProductQuery = { cat?: string; q?: string; sort?: string; featured?: boolean; notFeatured?: boolean; limit?: number }

export function listProducts(s: Store, opts: ProductQuery = {}): Product[] {
  const where: string[] = []
  const params: any[] = []
  if (opts.cat && opts.cat !== 'all') { where.push('c.slug = ?'); params.push(opts.cat) }
  if (opts.q) {
    where.push('(p.name_ar LIKE ? OR p.name_en LIKE ? OR p.tagline_ar LIKE ? OR p.tagline_en LIKE ? OR p.material_ar LIKE ? OR p.material_en LIKE ? OR c.name_ar LIKE ? OR c.name_en LIKE ?)')
    const like = `%${opts.q}%`
    params.push(like, like, like, like, like, like, like, like)
  }
  if (opts.featured) where.push('p.featured = 1')
  if (opts.notFeatured) where.push('p.featured = 0')
  const order = opts.sort === 'price-asc' ? 'p.price ASC'
    : opts.sort === 'price-desc' ? 'p.price DESC'
    : opts.sort === 'rating' ? 'p.rating DESC'
    : 'p.featured DESC, p.created_at DESC'
  const sql = `SELECT ${PRODUCT_COLS} FROM products p JOIN categories c ON c.id = p.category_id
    ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${order} ${opts.limit ? 'LIMIT ' + opts.limit : ''}`
  return s.all<Product>(sql, params)
}

export function getProduct(s: Store, slug: string): Product | null {
  return s.one<Product>(`SELECT ${PRODUCT_COLS} FROM products p JOIN categories c ON c.id = p.category_id WHERE p.slug = ?`, [slug])
}

export function relatedProducts(s: Store, p: Product, limit = 3): Product[] {
  return s.all<Product>(`SELECT ${PRODUCT_COLS} FROM products p JOIN categories c ON c.id = p.category_id
    WHERE p.category_id = ? AND p.id != ? ORDER BY p.featured DESC, p.rating DESC LIMIT ${limit}`, [p.category_id, p.id])
}

export function listCart(s: Store): CartLine[] {
  return s.all<CartLine>(`SELECT ci.id, ci.product_id, ci.size, ci.color, ci.qty, ${PRODUCT_COLS}
    FROM cart_items ci JOIN products p ON p.id = ci.product_id JOIN categories c ON c.id = p.category_id
    ORDER BY ci.added_at`)
}

export function addToCart(s: Store, productId: number, size: string, color: string, qty = 1): void {
  const existing = s.one<{ id: number; qty: number }>('SELECT id, qty FROM cart_items WHERE product_id = ? AND size = ? AND color = ?', [productId, size, color])
  if (existing) {
    s.run('UPDATE cart_items SET qty = ? WHERE id = ?', [Math.min(existing.qty + qty, 10), existing.id])
  } else {
    s.run('INSERT INTO cart_items (product_id, size, color, qty, added_at) VALUES (?,?,?,?,?)', [productId, size, color, qty, new Date().toISOString()])
  }
}

export function setCartQty(s: Store, id: number, qty: number): void {
  if (qty <= 0) s.run('DELETE FROM cart_items WHERE id = ?', [id])
  else s.run('UPDATE cart_items SET qty = ? WHERE id = ?', [Math.min(qty, 10), id])
}

export function removeCartLine(s: Store, id: number): void { s.run('DELETE FROM cart_items WHERE id = ?', [id]) }
export function clearCart(s: Store): void { s.run('DELETE FROM cart_items') }

export function listFavourites(s: Store): Product[] {
  return s.all<Product>(`SELECT ${PRODUCT_COLS} FROM favourites f JOIN products p ON p.id = f.product_id
    JOIN categories c ON c.id = p.category_id ORDER BY f.added_at DESC`)
}
export function favouriteIds(s: Store): number[] { return s.all<{ product_id: number }>('SELECT product_id FROM favourites').map(r => r.product_id) }
export function toggleFavourite(s: Store, productId: number): boolean {
  const has = s.one('SELECT 1 AS x FROM favourites WHERE product_id = ?', [productId])
  if (has) { s.run('DELETE FROM favourites WHERE product_id = ?', [productId]); return false }
  s.run('INSERT INTO favourites (product_id, added_at) VALUES (?,?)', [productId, new Date().toISOString()])
  return true
}

export function getProfile(s: Store): Profile {
  return s.one<Profile>('SELECT * FROM profile WHERE id = 1') ?? { id: 1, name: '', phone: '', email: '', city: 'القاهرة', address: '' }
}
export function saveProfile(s: Store, p: Omit<Profile, 'id'>): void {
  s.run('UPDATE profile SET name = ?, phone = ?, email = ?, city = ?, address = ? WHERE id = 1', [p.name, p.phone, p.email, p.city, p.address])
}

export function checkPromo(s: Store, code: string): { code: string; percent: number } | null {
  return s.one<{ code: string; percent: number }>('SELECT code, percent FROM promos WHERE UPPER(code) = UPPER(?)', [code.trim()])
}

export type NewOrder = {
  name: string; phone: string; email: string; city: string; address: string; notes: string
  payment: string; promo: string | null; subtotal: number; shipping: number; discount: number; total: number
}

export function createOrder(s: Store, o: NewOrder): Order {
  const lines = listCart(s)
  const code = 'QT-' + String(Math.floor(100000 + Math.random() * 899999))
  const created = new Date().toISOString()
  s.run(`INSERT INTO orders (code, created_at, status, subtotal, shipping, discount, total, payment, name, phone, email, city, address, notes, promo)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [code, created, 'قيد التجهيز', o.subtotal, o.shipping, o.discount, o.total, o.payment, o.name, o.phone, o.email, o.city, o.address, o.notes, o.promo])
  const orderId = s.one<{ id: number }>('SELECT id FROM orders WHERE code = ?', [code])!.id
  for (const l of lines) {
    s.run('INSERT INTO order_items (order_id, product_id, name_ar, name_en, price, qty, size, color, image) VALUES (?,?,?,?,?,?,?,?,?)',
      [orderId, l.product_id, l.name_ar, l.name_en, l.price, l.qty, l.size, l.color, l.image])
  }
  clearCart(s)
  void s.saveNow()
  return s.one<Order>('SELECT * FROM orders WHERE id = ?', [orderId])!
}

export function listOrders(s: Store): (Order & { items: number })[] {
  return s.all<Order & { items: number }>(`SELECT o.*, (SELECT SUM(qty) FROM order_items oi WHERE oi.order_id = o.id) AS items
    FROM orders o ORDER BY o.created_at DESC`)
}
export function getOrder(s: Store, code: string): Order | null {
  return s.one<Order>('SELECT * FROM orders WHERE code = ?', [code])
}
export function orderLines(s: Store, orderId: number): OrderLine[] {
  return s.all<OrderLine>('SELECT * FROM order_items WHERE order_id = ?', [orderId])
}
export function countOrders(s: Store): number {
  return s.one<{ n: number }>('SELECT COUNT(*) AS n FROM orders')!.n
}
