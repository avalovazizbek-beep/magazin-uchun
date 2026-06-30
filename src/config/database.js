const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'skaner_db',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
});

pool.getConnection()
  .then(conn => {
    console.log('MySQL bazaga muvaffaqiyatli ulandi');
    conn.release();
  })
  .catch(err => {
    console.error('MySQL ulanish xatosi:', err.message);
    process.exit(1);
  });

module.exports = pool;
