const router = require('express').Router();
const ctrl = require('../controllers/authController');
const { authMiddleware } = require('../middleware/auth');

router.post('/admin/login', ctrl.adminLogin);
router.post('/owner/login', ctrl.ownerPasswordLogin);
router.post('/owner/pin-login', ctrl.ownerPinLogin);
router.post('/owner/verify-pin', authMiddleware, ctrl.verifyPin);
router.post('/owner/setup-pin', authMiddleware, ctrl.setupPin);
router.post('/owner/activate-key', authMiddleware, ctrl.activateLicenseKey);
router.get('/me', authMiddleware, ctrl.getMe);

module.exports = router;
