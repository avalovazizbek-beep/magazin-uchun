require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const path = require('path');
const db = require('./config/database');

const app = express();

app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'] }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/products', require('./routes/products'));
app.use('/api/sales', require('./routes/sales'));
app.use('/api/stats', require('./routes/stats'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

// Frontend static files
const publicDir = path.join(__dirname, '../public');
app.use(express.static(publicDir));
app.get('*', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Server xatosi', error: err.message });
});

// Har soatda litsenziya muddatini tekshirish
cron.schedule('0 * * * *', async () => {
  try {
    const [result] = await db.execute(`
      UPDATE store_owners
      SET status = 'expired'
      WHERE license_expires_at < NOW()
        AND status = 'active'
        AND license_expires_at IS NOT NULL
    `);
    if (result.affectedRows > 0) {
      console.log(`[CRON] ${result.affectedRows} ta litsenziya muddati tugadi.`);
    }
    // Litsenziya kalitlari ham yangilansin
    await db.execute(`
      UPDATE license_keys
      SET status = 'expired'
      WHERE expires_at < NOW() AND status = 'active'
    `);
  } catch (err) {
    console.error('[CRON] Xato:', err.message);
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server http://localhost:${PORT} da ishlamoqda`);
});
