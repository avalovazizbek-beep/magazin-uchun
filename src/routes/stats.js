const router = require('express').Router();
const ctrl = require('../controllers/statsController');
const { authMiddleware, ownerOnly } = require('../middleware/auth');
const { checkLicense } = require('../middleware/checkLicense');

router.use(authMiddleware, ownerOnly, checkLicense);

router.get('/overview', ctrl.getOverview);
router.get('/daily', ctrl.getDailyStats);
router.get('/top-products', ctrl.getTopProducts);
router.get('/inventory', ctrl.getInventoryReport);

module.exports = router;
