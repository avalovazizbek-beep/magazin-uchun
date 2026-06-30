const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

const sign = (payload, expiresIn) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });

async function adminLogin(req, res, next) {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ message: 'Login va parol kiritilsin' });

    const [rows] = await db.execute('SELECT * FROM admins WHERE username = ?', [username]);
    if (!rows.length)
      return res.status(401).json({ message: "Noto'g'ri login yoki parol" });

    const ok = await bcrypt.compare(password, rows[0].password_hash);
    if (!ok) return res.status(401).json({ message: "Noto'g'ri login yoki parol" });

    const token = sign({ id: rows[0].id, username, role: 'admin' }, '24h');
    res.json({ token, role: 'admin', username });
  } catch (err) { next(err); }
}

async function ownerPasswordLogin(req, res, next) {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ message: 'Login va parol kiritilsin' });

    const [rows] = await db.execute(
      'SELECT * FROM store_owners WHERE username = ?', [username]
    );
    if (!rows.length)
      return res.status(401).json({ message: "Noto'g'ri login yoki parol" });

    const owner = rows[0];
    const ok = await bcrypt.compare(password, owner.password_hash);
    if (!ok) return res.status(401).json({ message: "Noto'g'ri login yoki parol" });

    // Litsenziya yo'q
    if (!owner.license_expires_at) {
      const token = sign({ id: owner.id, username, role: 'owner', needsLicense: true }, '2h');
      return res.json({ token, needsLicense: true, store_name: owner.store_name });
    }

    // Litsenziya tugagan
    if (new Date(owner.license_expires_at) < new Date()) {
      await db.execute("UPDATE store_owners SET status='expired' WHERE id=?", [owner.id]);
      return res.status(403).json({
        message: "Litsenziya muddati tugagan. Administrator bilan bog'laning.",
        code: 'LICENSE_EXPIRED',
        expires_at: owner.license_expires_at,
      });
    }

    // Web platformada PIN talab qilinmaydi — parol yetarli
    if (req.body.platform === 'web') {
      const token = sign({ id: owner.id, username, role: 'owner' }, process.env.JWT_EXPIRES_IN || '7d');
      return res.json({ token, role: 'owner', username, store_name: owner.store_name, expires_at: owner.license_expires_at });
    }

    // Birinchi kirish - PIN o'rnatish kerak
    if (owner.is_first_login) {
      const token = sign({ id: owner.id, username, role: 'owner', needsPin: true }, '1h');
      return res.json({ token, needsPin: true, store_name: owner.store_name });
    }

    // Oddiy kirish - PIN tasdiqlansin
    const token = sign({ id: owner.id, username, role: 'owner', pendingPin: true }, '30m');
    res.json({ token, requiresPin: true, store_name: owner.store_name });
  } catch (err) { next(err); }
}

// Mobil: faqat PIN bilan kirish (username + pin)
async function ownerPinLogin(req, res, next) {
  try {
    const { username, pin } = req.body;
    if (!username || !pin)
      return res.status(400).json({ message: "Foydalanuvchi nomi va PIN kiritilsin" });

    const [rows] = await db.execute(
      'SELECT * FROM store_owners WHERE username = ?', [username]
    );
    if (!rows.length)
      return res.status(401).json({ message: 'Foydalanuvchi topilmadi' });

    const owner = rows[0];
    if (!owner.pin_hash)
      return res.status(400).json({ message: "PIN o'rnatilmagan. Avval parol bilan kiring." });

    if (!owner.license_expires_at || new Date(owner.license_expires_at) < new Date()) {
      await db.execute("UPDATE store_owners SET status='expired' WHERE id=?", [owner.id]);
      return res.status(403).json({ message: 'Litsenziya muddati tugagan.', code: 'LICENSE_EXPIRED' });
    }

    const ok = await bcrypt.compare(String(pin), owner.pin_hash);
    if (!ok) return res.status(401).json({ message: "Noto'g'ri PIN" });

    const token = sign({ id: owner.id, username, role: 'owner' }, process.env.JWT_EXPIRES_IN || '7d');
    res.json({
      token, role: 'owner', username,
      store_name: owner.store_name,
      expires_at: owner.license_expires_at,
    });
  } catch (err) { next(err); }
}

// Parol bilan kirganidan keyin PIN tasdiqlash
async function verifyPin(req, res, next) {
  try {
    const { pin } = req.body;
    const ownerId = req.user.id;

    const [rows] = await db.execute('SELECT * FROM store_owners WHERE id = ?', [ownerId]);
    if (!rows.length) return res.status(404).json({ message: 'Topilmadi' });

    const owner = rows[0];
    const ok = await bcrypt.compare(String(pin), owner.pin_hash);
    if (!ok) return res.status(401).json({ message: "Noto'g'ri PIN" });

    const token = sign({ id: owner.id, username: owner.username, role: 'owner' }, process.env.JWT_EXPIRES_IN || '7d');
    res.json({ token, role: 'owner', username: owner.username, store_name: owner.store_name, expires_at: owner.license_expires_at });
  } catch (err) { next(err); }
}

// Birinchi kirishda PIN o'rnatish
async function setupPin(req, res, next) {
  try {
    const { pin } = req.body;
    if (!/^\d{4}$/.test(String(pin)))
      return res.status(400).json({ message: "PIN 4 ta raqamdan iborat bo'lishi kerak" });

    const ownerId = req.user.id;
    const pinHash = await bcrypt.hash(String(pin), 10);
    await db.execute(
      'UPDATE store_owners SET pin_hash = ?, is_first_login = FALSE WHERE id = ?',
      [pinHash, ownerId]
    );

    const [rows] = await db.execute('SELECT * FROM store_owners WHERE id = ?', [ownerId]);
    const owner = rows[0];
    const token = sign({ id: owner.id, username: owner.username, role: 'owner' }, process.env.JWT_EXPIRES_IN || '7d');
    res.json({ token, role: 'owner', username: owner.username, store_name: owner.store_name, expires_at: owner.license_expires_at });
  } catch (err) { next(err); }
}

// Litsenziya kalitini faollashtirish
async function activateLicenseKey(req, res, next) {
  try {
    const { key } = req.body;
    const ownerId = req.user.id;

    if (!key) return res.status(400).json({ message: 'Kalit kiritilsin' });

    const [keys] = await db.execute(
      "SELECT * FROM license_keys WHERE key_code = ? AND status = 'unused'",
      [key.toUpperCase().trim()]
    );

    if (!keys.length)
      return res.status(400).json({ message: "Noto'g'ri yoki ishlatilgan kalit" });

    const lk = keys[0];

    // Kalit boshqa egaga tegishli bo'lsa
    if (lk.store_owner_id && lk.store_owner_id !== ownerId)
      return res.status(403).json({ message: "Bu kalit siz uchun mo'ljallanmagan" });

    const now = new Date();
    const expiresAt = new Date(now.getTime() + lk.duration_days * 86400 * 1000);

    await db.execute(
      "UPDATE license_keys SET status='active', activated_at=?, expires_at=?, store_owner_id=? WHERE id=?",
      [now, expiresAt, ownerId, lk.id]
    );

    await db.execute(
      `UPDATE store_owners SET
        license_key=?, license_expires_at=?, license_activated_at=?,
        license_duration_days=?, status='active', notified_expiry=FALSE
       WHERE id=?`,
      [key.toUpperCase().trim(), expiresAt, now, lk.duration_days, ownerId]
    );

    const [rows] = await db.execute('SELECT * FROM store_owners WHERE id = ?', [ownerId]);
    const owner = rows[0];

    let token = null;
    if (owner.is_first_login) {
      token = sign({ id: owner.id, username: owner.username, role: 'owner', needsPin: true }, '1h');
      return res.json({ token, needsPin: true, expires_at: expiresAt, duration_days: lk.duration_days });
    }

    token = sign({ id: owner.id, username: owner.username, role: 'owner', pendingPin: true }, '30m');
    res.json({
      message: 'Litsenziya muvaffaqiyatli faollashtirildi',
      token, requiresPin: true,
      expires_at: expiresAt,
      duration_days: lk.duration_days,
    });
  } catch (err) { next(err); }
}

// Joriy foydalanuvchi ma'lumotlari
async function getMe(req, res, next) {
  try {
    const id = req.user.id;
    const role = req.user.role;

    if (role === 'admin') {
      const [rows] = await db.execute('SELECT id, username, created_at FROM admins WHERE id=?', [id]);
      return res.json({ ...rows[0], role: 'admin' });
    }

    const [rows] = await db.execute(
      'SELECT id, username, store_name, phone, status, license_expires_at, license_activated_at, is_first_login FROM store_owners WHERE id=?',
      [id]
    );
    res.json({ ...rows[0], role: 'owner' });
  } catch (err) { next(err); }
}

module.exports = {
  adminLogin, ownerPasswordLogin, ownerPinLogin,
  verifyPin, setupPin, activateLicenseKey, getMe,
};
