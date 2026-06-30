const db = require('../config/database');

async function getOverview(req, res, next) {
  try {
    const ownerId = req.user.id;

    const [[today]] = await db.execute(`
      SELECT
        COUNT(*) as sales_count,
        COALESCE(SUM(total_amount), 0) as revenue,
        COALESCE(SUM(total_amount - total_cost), 0) as profit,
        COALESCE(SUM(total_cost), 0) as total_cost
      FROM sales
      WHERE store_owner_id=? AND DATE(created_at)=CURDATE()
    `, [ownerId]);

    const [[allTime]] = await db.execute(`
      SELECT
        COUNT(*) as total_sales,
        COALESCE(SUM(total_amount), 0) as total_revenue,
        COALESCE(SUM(total_amount - total_cost), 0) as total_profit
      FROM sales WHERE store_owner_id=?
    `, [ownerId]);

    const [[products]] = await db.execute(`
      SELECT
        COUNT(*) as total_products,
        COALESCE(SUM(quantity * cost_price), 0) as warehouse_value,
        COALESCE(SUM(quantity), 0) as total_qty
      FROM products WHERE store_owner_id=?
    `, [ownerId]);

    const [[monthly]] = await db.execute(`
      SELECT
        COALESCE(SUM(total_amount), 0) as revenue,
        COALESCE(SUM(total_amount - total_cost), 0) as profit
      FROM sales
      WHERE store_owner_id=? AND YEAR(created_at)=YEAR(CURDATE()) AND MONTH(created_at)=MONTH(CURDATE())
    `, [ownerId]);

    res.json({
      today: {
        sales_count: today.sales_count,
        revenue: parseFloat(today.revenue),
        profit: parseFloat(today.profit),
        cost: parseFloat(today.total_cost),
      },
      monthly: {
        revenue: parseFloat(monthly.revenue),
        profit: parseFloat(monthly.profit),
      },
      all_time: {
        total_sales: allTime.total_sales,
        revenue: parseFloat(allTime.total_revenue),
        profit: parseFloat(allTime.total_profit),
      },
      warehouse: {
        total_products: products.total_products,
        warehouse_value: parseFloat(products.warehouse_value),
        total_qty: parseFloat(products.total_qty),
      },
    });
  } catch (err) { next(err); }
}

async function getDailyStats(req, res, next) {
  try {
    const ownerId = req.user.id;
    const days = parseInt(req.query.days) || 30;

    const [rows] = await db.execute(`
      SELECT
        DATE(created_at) as date,
        COUNT(*) as sales_count,
        COALESCE(SUM(total_amount), 0) as revenue,
        COALESCE(SUM(total_amount - total_cost), 0) as profit,
        COALESCE(SUM(total_cost), 0) as cost
      FROM sales
      WHERE store_owner_id=? AND created_at >= DATE_SUB(CURDATE(), INTERVAL ${days} DAY)
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `, [ownerId]);

    res.json(rows.map(r => ({
      date: r.date,
      sales_count: r.sales_count,
      revenue: parseFloat(r.revenue),
      profit: parseFloat(r.profit),
      cost: parseFloat(r.cost),
    })));
  } catch (err) { next(err); }
}

async function getTopProducts(req, res, next) {
  try {
    const ownerId = req.user.id;
    const days = parseInt(req.query.days) || 30;
    const limit = parseInt(req.query.limit) || 10;

    const [rows] = await db.execute(`
      SELECT
        si.product_name,
        si.barcode,
        SUM(si.quantity) as total_qty,
        SUM(si.subtotal) as total_revenue,
        SUM(si.subtotal - si.cost_price * si.quantity) as total_profit,
        COUNT(DISTINCT si.sale_id) as sale_count
      FROM sale_items si
      JOIN sales s ON si.sale_id = s.id
      WHERE s.store_owner_id=? AND s.created_at >= DATE_SUB(NOW(), INTERVAL ${days} DAY)
      GROUP BY si.product_id, si.product_name, si.barcode
      ORDER BY total_revenue DESC
      LIMIT ${limit}
    `, [ownerId]);

    res.json(rows.map(r => ({
      ...r,
      total_qty: parseFloat(r.total_qty),
      total_revenue: parseFloat(r.total_revenue),
      total_profit: parseFloat(r.total_profit),
    })));
  } catch (err) { next(err); }
}

async function getInventoryReport(req, res, next) {
  try {
    const ownerId = req.user.id;

    const [rows] = await db.execute(`
      SELECT
        id, name, barcode, category, unit_type,
        price, cost_price, quantity,
        (price - cost_price) as margin,
        quantity * cost_price as stock_value,
        quantity * price as potential_revenue
      FROM products
      WHERE store_owner_id=?
      ORDER BY quantity ASC
    `, [ownerId]);

    const [[totals]] = await db.execute(`
      SELECT
        COUNT(*) as total_products,
        COALESCE(SUM(quantity * cost_price), 0) as total_stock_value,
        COALESCE(SUM(quantity * price), 0) as total_potential_revenue,
        COUNT(CASE WHEN quantity <= 0 THEN 1 END) as out_of_stock,
        COUNT(CASE WHEN quantity > 0 AND quantity <= 5 THEN 1 END) as low_stock
      FROM products WHERE store_owner_id=?
    `, [ownerId]);

    res.json({
      products: rows.map(r => ({
        ...r,
        margin: parseFloat(r.margin),
        stock_value: parseFloat(r.stock_value),
        potential_revenue: parseFloat(r.potential_revenue),
        price: parseFloat(r.price),
        cost_price: parseFloat(r.cost_price),
        quantity: parseFloat(r.quantity),
      })),
      summary: {
        total_products: totals.total_products,
        total_stock_value: parseFloat(totals.total_stock_value),
        total_potential_revenue: parseFloat(totals.total_potential_revenue),
        out_of_stock: totals.out_of_stock,
        low_stock: totals.low_stock,
      },
    });
  } catch (err) { next(err); }
}

module.exports = { getOverview, getDailyStats, getTopProducts, getInventoryReport };
