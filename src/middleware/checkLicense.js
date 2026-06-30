const db = require('../config/database');

async function checkLicense(req, res, next) {
  try {
    const ownerId = req.user.id;
    const [rows] = await db.execute(
      'SELECT status, license_expires_at FROM store_owners WHERE id = ?',
      [ownerId]
    );

    if (!rows.length) {
      return res.status(404).json({ message: 'Foydalanuvchi topilmadi' });
    }

    const owner = rows[0];

    if (!owner.license_expires_at) {
      return res.status(403).json({
        message: 'Litsenziya faollashtrilmagan',
        code: 'NO_LICENSE',
      });
    }

    if (new Date(owner.license_expires_at) < new Date()) {
      if (owner.status !== 'expired') {
        await db.execute(
          "UPDATE store_owners SET status = 'expired' WHERE id = ?",
          [ownerId]
        );
      }
      return res.status(403).json({
        message: 'Litsenziya muddati tugagan. Administrator bilan bog\'laning.',
        code: 'LICENSE_EXPIRED',
        expires_at: owner.license_expires_at,
      });
    }

    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { checkLicense };
