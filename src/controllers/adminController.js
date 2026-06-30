const bcrypt = require('bcrypt');
const db = require('../config/database');

function generateKey() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `${seg()}-${seg()}-${seg()}-${seg()}`;
}

async function getStoreOwners(req, res, next) {
  try {
    const [owners] = await db.execute(`
      SELECT id, username, store_name, phone, status,
             license_key, license_expires_at, license_activated_at,
             license_duration_days, is_first_login, notified_expiry, created_at
      FROM store_owners ORDER BY created_at DESC
    `);

    const now = new Date();
    for (const o of owners) {
      if (o.license_expires_at && new Date(o.license_expires_at) < now && o.status === 'active') {
        await db.execute("UPDATE store_owners SET status='expired' WHERE id=?", [o.id]);
        o.status = 'expired';
      }
    }

    res.json(owners);
  } catch (err) { next(err); }
}

async function createStoreOwner(req, res, next) {
  try {
    const { username, password, store_name, phone, duration_days } = req.body;

    if (!username || !password || !store_name || !duration_days)
      return res.status(400).json({ message: "Barcha maydonlar to'ldirilsin" });

    const [ex] = await db.execute('SELECT id FROM store_owners WHERE username=?', [username]);
    if (ex.length) return res.status(400).json({ message: 'Bu foydalanuvchi nomi mavjud' });

    const passwordHash = await bcrypt.hash(password, 10);
    const licenseKey = generateKey();

    const [result] = await db.execute(
      'INSERT INTO store_owners (username, password_hash, store_name, phone, license_key, license_duration_days) VALUES (?,?,?,?,?,?)',
      [username, passwordHash, store_name, phone || null, licenseKey, parseInt(duration_days)]
    );

    await db.execute(
      'INSERT INTO license_keys (key_code, store_owner_id, duration_days) VALUES (?,?,?)',
      [licenseKey, result.insertId, parseInt(duration_days)]
    );

    res.status(201).json({
      message: "Magazin egasi qo'shildi",
      id: result.insertId,
      license_key: licenseKey,
      duration_days: parseInt(duration_days),
    });
  } catch (err) { next(err); }
}

async function updateStoreOwner(req, res, next) {
  try {
    const { id } = req.params;
    const { store_name, phone, password } = req.body;

    const [ex] = await db.execute('SELECT id FROM store_owners WHERE id=?', [id]);
    if (!ex.length) return res.status(404).json({ message: 'Topilmadi' });

    const fields = ['store_name=?', 'phone=?'];
    const params = [store_name, phone || null];

    if (password) {
      fields.push('password_hash=?');
      params.push(await bcrypt.hash(password, 10));
    }

    params.push(id);
    await db.execute(`UPDATE store_owners SET ${fields.join(', ')} WHERE id=?`, params);
    res.json({ message: 'Yangilandi' });
  } catch (err) { next(err); }
}

async function deleteStoreOwner(req, res, next) {
  try {
    const { id } = req.params;
    await db.execute('DELETE FROM store_owners WHERE id=?', [id]);
    res.json({ message: "O'chirildi" });
  } catch (err) { next(err); }
}

// Yangi litsenziya kaliti yaratish (muddat yangilash)
async function regenerateKey(req, res, next) {
  try {
    const { id } = req.params;
    const { duration_days } = req.body;

    const [owners] = await db.execute('SELECT * FROM store_owners WHERE id=?', [id]);
    if (!owners.length) return res.status(404).json({ message: 'Topilmadi' });

    const days = parseInt(duration_days) || owners[0].license_duration_days;
    const licenseKey = generateKey();

    await db.execute(
      "UPDATE license_keys SET status='revoked' WHERE store_owner_id=? AND status IN ('unused','active')",
      [id]
    );

    await db.execute(
      'INSERT INTO license_keys (key_code, store_owner_id, duration_days) VALUES (?,?,?)',
      [licenseKey, id, days]
    );

    await db.execute(
      `UPDATE store_owners SET
         license_key=?, license_duration_days=?,
         license_expires_at=NULL, license_activated_at=NULL,
         status='active', notified_expiry=FALSE
       WHERE id=?`,
      [licenseKey, days, id]
    );

    res.json({ message: 'Yangi kalit yaratildi', license_key: licenseKey, duration_days: days });
  } catch (err) { next(err); }
}

// Barcha litsenziya kalitlari tarixi
async function getLicenseKeys(req, res, next) {
  try {
    const [keys] = await db.execute(`
      SELECT lk.*, so.username, so.store_name
      FROM license_keys lk
      LEFT JOIN store_owners so ON lk.store_owner_id = so.id
      ORDER BY lk.generated_at DESC
    `);
    res.json(keys);
  } catch (err) { next(err); }
}

// Admin parolini o'zgartirish
async function changeAdminPassword(req, res, next) {
  try {
    const { current_password, new_password } = req.body;
    const adminId = req.user.id;

    const [rows] = await db.execute('SELECT * FROM admins WHERE id=?', [adminId]);
    const ok = await bcrypt.compare(current_password, rows[0].password_hash);
    if (!ok) return res.status(401).json({ message: "Joriy parol noto'g'ri" });

    const hash = await bcrypt.hash(new_password, 10);
    await db.execute('UPDATE admins SET password_hash=? WHERE id=?', [hash, adminId]);
    res.json({ message: "Parol o'zgartildi" });
  } catch (err) { next(err); }
}

module.exports = {
  getStoreOwners, createStoreOwner, updateStoreOwner,
  deleteStoreOwner, regenerateKey, getLicenseKeys, changeAdminPassword,
};
