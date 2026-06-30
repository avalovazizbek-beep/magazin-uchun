const db = require('../config/database');

async function createSale(req, res, next) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const ownerId = req.user.id;
    const { items, payment_method, discount } = req.body;

    if (!items || !items.length)
      return res.status(400).json({ message: "Sotilgan mahsulotlar ro'yxati bo'sh" });

    let total_amount = 0;
    let total_cost = 0;

    for (const item of items) {
      total_amount += parseFloat(item.subtotal) || 0;
      total_cost += (parseFloat(item.cost_price) || 0) * (parseFloat(item.quantity) || 1);
    }

    const disc = parseFloat(discount) || 0;
    total_amount = Math.max(0, total_amount - disc);

    const [saleRes] = await conn.execute(
      'INSERT INTO sales (store_owner_id, total_amount, total_cost, discount, payment_method) VALUES (?,?,?,?,?)',
      [ownerId, total_amount, total_cost, disc, payment_method || 'cash']
    );
    const saleId = saleRes.insertId;

    for (const item of items) {
      await conn.execute(
        `INSERT INTO sale_items
           (sale_id, product_id, product_name, barcode, quantity, unit_price, cost_price, unit_type, subtotal)
         VALUES (?,?,?,?,?,?,?,?,?)`,
        [
          saleId,
          item.product_id || null,
          item.product_name,
          item.barcode || null,
          parseFloat(item.quantity),
          parseFloat(item.unit_price),
          parseFloat(item.cost_price) || 0,
          item.unit_type || 'piece',
          parseFloat(item.subtotal),
        ]
      );

      if (item.product_id) {
        await conn.execute(
          'UPDATE products SET quantity = quantity - ? WHERE id=? AND store_owner_id=?',
          [parseFloat(item.quantity), item.product_id, ownerId]
        );
      }
    }

    await conn.commit();

    const [sales] = await conn.execute('SELECT * FROM sales WHERE id=?', [saleId]);
    const [saleItems] = await conn.execute('SELECT * FROM sale_items WHERE sale_id=?', [saleId]);
    const [owners] = await conn.execute('SELECT store_name FROM store_owners WHERE id=?', [ownerId]);

    res.status(201).json({
      sale: { ...sales[0], items: saleItems },
      store_name: owners[0].store_name,
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

async function getSales(req, res, next) {
  try {
    const ownerId = req.user.id;
    const { date_from, date_to, limit = 50, offset = 0 } = req.query;

    let sql = 'SELECT * FROM sales WHERE store_owner_id=?';
    const params = [ownerId];

    if (date_from) { sql += ' AND DATE(created_at) >= ?'; params.push(date_from); }
    if (date_to) { sql += ' AND DATE(created_at) <= ?'; params.push(date_to); }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [sales] = await db.execute(sql, params);
    res.json(sales);
  } catch (err) { next(err); }
}

async function getSaleById(req, res, next) {
  try {
    const ownerId = req.user.id;
    const { id } = req.params;

    const [sales] = await db.execute(
      'SELECT * FROM sales WHERE id=? AND store_owner_id=?',
      [id, ownerId]
    );
    if (!sales.length) return res.status(404).json({ message: 'Sotuv topilmadi' });

    const [items] = await db.execute('SELECT * FROM sale_items WHERE sale_id=?', [id]);
    const [owners] = await db.execute('SELECT store_name FROM store_owners WHERE id=?', [ownerId]);

    res.json({ sale: { ...sales[0], items }, store_name: owners[0].store_name });
  } catch (err) { next(err); }
}

module.exports = { createSale, getSales, getSaleById };
