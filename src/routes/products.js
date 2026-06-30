const router = require('express').Router();
const ctrl = require('../controllers/productController');
const { authMiddleware, ownerOnly } = require('../middleware/auth');
const { checkLicense } = require('../middleware/checkLicense');

router.use(authMiddleware, ownerOnly, checkLicense);

router.get('/', ctrl.getProducts);
router.get('/categories', ctrl.getCategories);
router.get('/barcode/:barcode', ctrl.getProductByBarcode);
router.post('/', ctrl.createProduct);
router.put('/:id', ctrl.updateProduct);
router.delete('/:id', ctrl.deleteProduct);

module.exports = router;
