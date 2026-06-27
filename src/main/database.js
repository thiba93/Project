const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const {
  buildTicketNumber,
  computeCartTotals,
  localDateString,
  normalizeBarcode,
  parseQuantity,
  sanitizeProductPayload
} = require('../shared/business');

function localDateTimeString(date = new Date()) {
  const yyyyMmDd = localDateString(date);
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${yyyyMmDd}T${hh}:${mm}:${ss}`;
}

class DatabaseService {
  constructor() {
    this.SQL = null;
    this.db = null;
    this.dbPath = null;
    this.app = null;
  }

  async init(app) {
    this.app = app;
    const wasmPath = path.join(app.getAppPath(), 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');
    this.SQL = await initSqlJs({
      wasmBinary: fs.readFileSync(wasmPath)
    });

    this.dbPath = path.join(app.getPath('userData'), 'quartier-caisse.sqlite');
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });

    if (fs.existsSync(this.dbPath)) {
      this.db = new this.SQL.Database(fs.readFileSync(this.dbPath));
    } else {
      this.db = new this.SQL.Database();
    }

    this.db.run('PRAGMA foreign_keys = ON');
    this.migrate();
    this.seedIfEmpty();
    this.save();
  }

  migrate() {
    const version = this.queryValue('PRAGMA user_version') || 0;

    if (version < 1) {
      this.db.run(`
        CREATE TABLE IF NOT EXISTS products (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          barcode TEXT UNIQUE,
          name TEXT NOT NULL,
          brand TEXT,
          category TEXT,
          price_cents INTEGER NOT NULL CHECK(price_cents >= 0),
          tax_rate REAL NOT NULL DEFAULT 5.5,
          stock_quantity REAL,
          image_url TEXT,
          source TEXT NOT NULL DEFAULT 'local',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS sales (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          ticket_number TEXT NOT NULL UNIQUE,
          sold_at TEXT NOT NULL,
          subtotal_cents INTEGER NOT NULL,
          tax_cents INTEGER NOT NULL,
          total_cents INTEGER NOT NULL,
          payment_method TEXT NOT NULL,
          note TEXT
        );

        CREATE TABLE IF NOT EXISTS sale_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          sale_id INTEGER NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
          product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
          product_name TEXT NOT NULL,
          product_barcode TEXT,
          quantity REAL NOT NULL,
          unit_price_cents INTEGER NOT NULL,
          tax_rate REAL NOT NULL,
          line_total_cents INTEGER NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
        CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);
        CREATE INDEX IF NOT EXISTS idx_sales_sold_at ON sales(sold_at);
        CREATE INDEX IF NOT EXISTS idx_sale_items_sale_id ON sale_items(sale_id);

        PRAGMA user_version = 1;
      `);
    }
  }

  seedIfEmpty() {
    const count = this.queryValue('SELECT COUNT(*) FROM products');
    if (count > 0) return;

    const samples = [
      { barcode: '3017620422003', name: 'Pate a tartiner noisettes', brand: 'Ferrero', category: 'Epicerie sucree', priceCents: 429, taxRate: 5.5, stockQuantity: 18 },
      { barcode: '3274080005003', name: 'Eau minerale 1.5L', brand: 'Cristaline', category: 'Boissons', priceCents: 65, taxRate: 5.5, stockQuantity: 96 },
      { barcode: '3228857000166', name: 'Pain de mie complet', brand: 'Harrys', category: 'Boulangerie', priceCents: 219, taxRate: 5.5, stockQuantity: 24 },
      { barcode: null, name: 'Tomates vrac 1kg', brand: 'Local', category: 'Fruits et legumes', priceCents: 360, taxRate: 5.5, stockQuantity: null }
    ];

    samples.forEach((sample) => this.insertProduct(sample, false));
  }

  save() {
    if (!this.db || !this.dbPath) return;
    fs.writeFileSync(this.dbPath, Buffer.from(this.db.export()));
  }

  query(sql, params = []) {
    const stmt = this.db.prepare(sql);
    const rows = [];
    try {
      stmt.bind(params);
      while (stmt.step()) {
        rows.push(stmt.getAsObject());
      }
    } finally {
      stmt.free();
    }
    return rows;
  }

  queryValue(sql, params = []) {
    const result = this.query(sql, params);
    if (!result[0]) return null;
    return Object.values(result[0])[0];
  }

  execute(sql, params = []) {
    const stmt = this.db.prepare(sql);
    try {
      stmt.run(params);
    } finally {
      stmt.free();
    }
  }

  transaction(callback) {
    this.db.run('BEGIN TRANSACTION');
    try {
      const value = callback();
      this.db.run('COMMIT');
      this.save();
      return value;
    } catch (error) {
      this.db.run('ROLLBACK');
      throw error;
    }
  }

  mapProduct(row) {
    if (!row) return null;
    return {
      id: Number(row.id),
      barcode: row.barcode || '',
      name: row.name,
      brand: row.brand || '',
      category: row.category || '',
      priceCents: Number(row.price_cents),
      taxRate: Number(row.tax_rate),
      stockQuantity: row.stock_quantity === null || row.stock_quantity === undefined ? null : Number(row.stock_quantity),
      imageUrl: row.image_url || '',
      source: row.source || 'local',
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  mapSale(row) {
    if (!row) return null;
    return {
      id: Number(row.id),
      ticketNumber: row.ticket_number,
      soldAt: row.sold_at,
      subtotalCents: Number(row.subtotal_cents),
      taxCents: Number(row.tax_cents),
      totalCents: Number(row.total_cents),
      paymentMethod: row.payment_method,
      note: row.note || '',
      itemCount: Number(row.item_count || 0)
    };
  }

  mapSaleItem(row) {
    return {
      id: Number(row.id),
      saleId: Number(row.sale_id),
      productId: row.product_id === null || row.product_id === undefined ? null : Number(row.product_id),
      productName: row.product_name,
      productBarcode: row.product_barcode || '',
      quantity: Number(row.quantity),
      unitPriceCents: Number(row.unit_price_cents),
      taxRate: Number(row.tax_rate),
      lineTotalCents: Number(row.line_total_cents)
    };
  }

  insertProduct(payload, shouldSave = true) {
    const data = sanitizeProductPayload(payload);
    const now = localDateTimeString();

    this.execute(
      `INSERT INTO products
        (barcode, name, brand, category, price_cents, tax_rate, stock_quantity, image_url, source, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.barcode,
        data.name,
        data.brand,
        data.category,
        data.priceCents,
        data.taxRate,
        data.stockQuantity,
        data.imageUrl,
        data.source,
        now,
        now
      ]
    );

    if (shouldSave) this.save();
    return this.getProduct(Number(this.queryValue('SELECT last_insert_rowid()')));
  }

  listProducts({ search = '' } = {}) {
    const term = String(search || '').trim();
    const params = [];
    let where = '';

    if (term) {
      where = `WHERE name LIKE ? OR barcode LIKE ? OR brand LIKE ? OR category LIKE ?`;
      const like = `%${term}%`;
      params.push(like, like, like, like);
    }

    return this.query(`SELECT * FROM products ${where} ORDER BY name COLLATE NOCASE ASC`, params)
      .map((row) => this.mapProduct(row));
  }

  getProduct(id) {
    return this.mapProduct(this.query('SELECT * FROM products WHERE id = ?', [Number(id)])[0]);
  }

  getProductByBarcode(barcode) {
    const normalized = normalizeBarcode(barcode);
    if (!normalized) return null;
    return this.mapProduct(this.query('SELECT * FROM products WHERE barcode = ?', [normalized])[0]);
  }

  createProduct(payload) {
    return this.insertProduct(payload, true);
  }

  updateProduct(id, payload) {
    const current = this.getProduct(id);
    if (!current) throw new Error('Produit introuvable');

    const data = sanitizeProductPayload(payload);
    const now = localDateTimeString();

    this.execute(
      `UPDATE products
       SET barcode = ?, name = ?, brand = ?, category = ?, price_cents = ?, tax_rate = ?,
           stock_quantity = ?, image_url = ?, source = ?, updated_at = ?
       WHERE id = ?`,
      [
        data.barcode,
        data.name,
        data.brand,
        data.category,
        data.priceCents,
        data.taxRate,
        data.stockQuantity,
        data.imageUrl,
        data.source,
        now,
        Number(id)
      ]
    );

    this.save();
    return this.getProduct(id);
  }

  deleteProduct(id) {
    const current = this.getProduct(id);
    if (!current) throw new Error('Produit introuvable');
    this.execute('DELETE FROM products WHERE id = ?', [Number(id)]);
    this.save();
    return { ok: true };
  }

  createSale(payload = {}) {
    const requestedItems = Array.isArray(payload.items) ? payload.items : [];
    if (requestedItems.length === 0) throw new Error('Le panier est vide');

    const paymentMethod = ['cash', 'card', 'other'].includes(payload.paymentMethod)
      ? payload.paymentMethod
      : 'cash';

    return this.transaction(() => {
      const now = new Date();
      const soldAt = localDateTimeString(now);
      const saleDate = localDateString(now);
      const sequence = Number(this.queryValue('SELECT COUNT(*) FROM sales WHERE substr(sold_at, 1, 10) = ?', [saleDate])) + 1;
      const ticketNumber = buildTicketNumber(now, sequence);

      const items = requestedItems.map((item) => {
        const product = this.getProduct(item.productId);
        if (!product) throw new Error('Produit introuvable dans le panier');

        const quantity = parseQuantity(item.quantity);
        if (product.stockQuantity !== null && product.stockQuantity < quantity) {
          throw new Error(`Stock insuffisant pour ${product.name}`);
        }

        return {
          product,
          quantity,
          unitPriceCents: product.priceCents,
          taxRate: product.taxRate,
          lineTotalCents: Math.round(product.priceCents * quantity)
        };
      });

      const totals = computeCartTotals(items);

      this.execute(
        `INSERT INTO sales
          (ticket_number, sold_at, subtotal_cents, tax_cents, total_cents, payment_method, note)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          ticketNumber,
          soldAt,
          totals.subtotalCents,
          totals.taxCents,
          totals.totalCents,
          paymentMethod,
          String(payload.note || '').trim()
        ]
      );

      const saleId = Number(this.queryValue('SELECT last_insert_rowid()'));

      items.forEach((item) => {
        this.execute(
          `INSERT INTO sale_items
            (sale_id, product_id, product_name, product_barcode, quantity, unit_price_cents, tax_rate, line_total_cents)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            saleId,
            item.product.id,
            item.product.name,
            item.product.barcode || null,
            item.quantity,
            item.unitPriceCents,
            item.taxRate,
            item.lineTotalCents
          ]
        );

        if (item.product.stockQuantity !== null) {
          this.execute(
            `UPDATE products
             SET stock_quantity = stock_quantity - ?, updated_at = ?
             WHERE id = ?`,
            [item.quantity, soldAt, item.product.id]
          );
        }
      });

      return this.getSale(saleId);
    });
  }

  listSales({ date = '', search = '' } = {}) {
    const clauses = [];
    const params = [];

    if (date) {
      clauses.push('substr(s.sold_at, 1, 10) = ?');
      params.push(date);
    }

    if (search) {
      clauses.push('(s.ticket_number LIKE ? OR s.payment_method LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

    return this.query(
      `SELECT s.*, COUNT(i.id) AS item_count
       FROM sales s
       LEFT JOIN sale_items i ON i.sale_id = s.id
       ${where}
       GROUP BY s.id
       ORDER BY s.sold_at DESC
       LIMIT 300`,
      params
    ).map((row) => this.mapSale(row));
  }

  getSale(id) {
    const sale = this.mapSale(this.query(
      `SELECT s.*, COUNT(i.id) AS item_count
       FROM sales s
       LEFT JOIN sale_items i ON i.sale_id = s.id
       WHERE s.id = ?
       GROUP BY s.id`,
      [Number(id)]
    )[0]);

    if (!sale) return null;

    sale.items = this.query('SELECT * FROM sale_items WHERE sale_id = ? ORDER BY id ASC', [Number(id)])
      .map((row) => this.mapSaleItem(row));

    return sale;
  }

  getDashboardStats() {
    const today = localDateString();
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = localDateString(yesterdayDate);

    const todayRow = this.query(
      `SELECT COUNT(*) AS sale_count, COALESCE(SUM(total_cents), 0) AS revenue
       FROM sales
       WHERE substr(sold_at, 1, 10) = ?`,
      [today]
    )[0] || { sale_count: 0, revenue: 0 };

    const yesterdayRow = this.query(
      `SELECT COUNT(*) AS sale_count, COALESCE(SUM(total_cents), 0) AS revenue
       FROM sales
       WHERE substr(sold_at, 1, 10) = ?`,
      [yesterday]
    )[0] || { sale_count: 0, revenue: 0 };

    const topProducts = this.query(
      `SELECT product_name AS name,
              COALESCE(product_barcode, '') AS barcode,
              SUM(quantity) AS quantity,
              SUM(line_total_cents) AS total_cents
       FROM sale_items
       GROUP BY product_name, product_barcode
       ORDER BY total_cents DESC
       LIMIT 6`
    ).map((row) => ({
      name: row.name,
      barcode: row.barcode,
      quantity: Number(row.quantity),
      totalCents: Number(row.total_cents)
    }));

    const lowStock = this.query(
      `SELECT * FROM products
       WHERE stock_quantity IS NOT NULL AND stock_quantity <= 5
       ORDER BY stock_quantity ASC, name ASC
       LIMIT 8`
    ).map((row) => this.mapProduct(row));

    const todayRevenue = Number(todayRow.revenue || 0);
    const todaySaleCount = Number(todayRow.sale_count || 0);
    const yesterdayRevenue = Number(yesterdayRow.revenue || 0);

    return {
      today,
      todayRevenueCents: todayRevenue,
      todaySaleCount,
      averageBasketCents: todaySaleCount ? Math.round(todayRevenue / todaySaleCount) : 0,
      yesterdayRevenueCents: yesterdayRevenue,
      revenueDeltaCents: todayRevenue - yesterdayRevenue,
      productCount: Number(this.queryValue('SELECT COUNT(*) FROM products') || 0),
      topProducts,
      lowStock
    };
  }

  backupTo(targetPath) {
    this.save();
    fs.copyFileSync(this.dbPath, targetPath);
    return { ok: true, path: targetPath };
  }

  restoreFrom(sourcePath) {
    const bytes = fs.readFileSync(sourcePath);
    const candidate = new this.SQL.Database(bytes);
    candidate.exec('SELECT name FROM sqlite_master LIMIT 1');
    this.db.close();
    this.db = candidate;
    this.db.run('PRAGMA foreign_keys = ON');
    this.save();
    return { ok: true };
  }
}

module.exports = new DatabaseService();
