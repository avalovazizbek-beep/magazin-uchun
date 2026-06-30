const router = require('express').Router();
const ctrl = require('../controllers/saleController');
const { authMiddleware, ownerOnly } = require('../middleware/auth');
const { checkLicense } = require('../middleware/checkLicense');

router.use(authMiddleware, ownerOnly, checkLicense);

router.post('/', ctrl.createSale);
router.get('/', ctrl.getSales);
router.get('/:id', ctrl.getSaleById);

module.exports = router;
