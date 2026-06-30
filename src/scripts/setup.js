// npm run setup - Admin yaratish va bazani sozlash
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');

async function setup() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  console.log('MySQL ga ulandi...');

  const sql = fs.readFileSync(path.join(__dirname, '../../database.sql'), 'utf8');
  await conn.query(sql);
  console.log('Jadvallar yaratildi.');

  await conn.query('USE skaner_db');

  const [existing] = await conn.execute('SELECT id FROM admins WHERE username = ?', ['admin']);
  if (!existing.length) {
    const hash = await bcrypt.hash('admin123', 10);
    await conn.execute('INSERT INTO admins (username, password_hash) VALUES (?, ?)', ['admin', hash]);
    console.log('Admin yaratildi: username=admin, password=admin123');
    console.log('MUHIM: Birinchi kirishda parolni o\'zgartiring!');
  } else {
    console.log('Admin allaqachon mavjud.');
  }

  await conn.end();
  console.log('Setup muvaffaqiyatli yakunlandi!');
}

setup().catch(err => {
  console.error('Setup xatosi:', err.message);
  process.exit(1);
});
