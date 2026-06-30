const router = require('express').Router();
const ctrl = require('../controllers/adminController');
const { authMiddleware, adminOnly } = require('../middleware/auth');

router.use(authMiddleware, adminOnly);

router.get('/owners', ctrl.getStoreOwners);
router.post('/owners', ctrl.createStoreOwner);
router.put('/owners/:id', ctrl.updateStoreOwner);
router.delete('/owners/:id', ctrl.deleteStoreOwner);
router.post('/owners/:id/regenerate-key', ctrl.regenerateKey);
router.get('/license-keys', ctrl.getLicenseKeys);
router.put('/change-password', ctrl.changeAdminPassword);

module.exports = router;
