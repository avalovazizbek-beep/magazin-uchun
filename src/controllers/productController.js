const db = require('../config/database');

async function getProducts(req, res, next) {
  try {
    const ownerId = req.user.id;
    const { q, barcode, category, low_stock } = req.query;

    let sql = 'SELECT * FROM products WHERE store_owner_id = ?';
    const params = [ownerId];

    if (barcode) {
      sql += ' AND barcode = ?';
      params.push(barcode.trim());
    } else if (q) {
      sql += ' AND (name LIKE ? OR barcode LIKE ?)';
      params.push(`%${q}%`, `%${q}%`);
    }

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }

    if (low_stock === '1') {
      sql += ' AND quantity <= 5';
    }

    sql += ' ORDER BY name ASC';

    const [products] = await db.execute(sql, params);
    res.json(products);
  } catch (err) { next(err); }
}

async function getProductByBarcode(req, res, next) {
  try {
    const ownerId = req.user.id;
    const { barcode } = req.params;

    const [rows] = await db.execute(
      'SELECT * FROM products WHERE barcode = ? AND store_owner_id = ?',
      [barcode, ownerId]
    );

    if (!rows.length) return res.status(404).json({ message: 'Mahsulot topilmadi', barcode });
    res.json(rows[0]);
  } catch (err) { next(err); }
}

async function createProduct(req, res, next) {
  try {
    const ownerId = req.user.id;
    const { name, barcode, price, cost_price, quantity, unit_type, category } = req.body;

    if (!name) return res.status(400).json({ message: 'Nomi kiritilsin' });

    if (barcode) {
      const [ex] = await db.execute(
        'SELECT id FROM products WHERE barcode=? AND store_owner_id=?',
        [barcode, ownerId]
      );
      if (ex.length) return res.status(400).json({ message: 'Bu shtrix-kod allaqachon mavjud' });
    }

    const [result] = await db.execute(
      `INSERT INTO products (store_owner_id, name, barcode, price, cost_price, quantity, unit_type, category)
       VALUES (?,?,?,?,?,?,?,?)`,
      [
        ownerId, name.trim(),
        barcode ? barcode.trim() : null,
        parseFloat(price) || 0,
        parseFloat(cost_price) || 0,
        parseFloat(quantity) || 0,
        unit_type || 'piece',
        category || null,
      ]
    );

    const [rows] = await db.execute('SELECT * FROM products WHERE id=?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) { next(err); }
}

async function updateProduct(req, res, next) {
  try {
    const ownerId = req.user.id;
    const { id } = req.params;
    const { name, barcode, price, cost_price, quantity, unit_type, category } = req.body;

    const [ex] = await db.execute(
      'SELECT id FROM products WHERE id=? AND store_owner_id=?',
      [id, ownerId]
    );
    if (!ex.length) return res.status(404).json({ message: 'Topilmadi' });

    await db.execute(
      `UPDATE products SET name=?, barcode=?, price=?, cost_price=?, quantity=?, unit_type=?, category=?
       WHERE id=? AND store_owner_id=?`,
      [
        name, barcode || null,
        parseFloat(price) || 0,
        parseFloat(cost_price) || 0,
        parseFloat(quantity) || 0,
        unit_type || 'piece',
        category || null,
        id, ownerId,
      ]
    );

    const [rows] = await db.execute('SELECT * FROM products WHERE id=?', [id]);
    res.json(rows[0]);
  } catch (err) { next(err); }
}

async function deleteProduct(req, res, next) {
  try {
    const ownerId = req.user.id;
    const { id } = req.params;
    await db.execute('DELETE FROM products WHERE id=? AND store_owner_id=?', [id, ownerId]);
    res.json({ message: "Mahsulot o'chirildi" });
  } catch (err) { next(err); }
}

async function getCategories(req, res, next) {
  try {
    const [rows] = await db.execute(
      'SELECT DISTINCT category FROM products WHERE store_owner_id=? AND category IS NOT NULL ORDER BY category',
      [req.user.id]
    );
    res.json(rows.map(r => r.category));
  } catch (err) { next(err); }
}

module.exports = {
  getProducts, getProductByBarcode,
  createProduct, updateProduct, deleteProduct, getCategories,
};
