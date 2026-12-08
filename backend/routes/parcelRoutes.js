const router = require('express').Router();
const c = require('../controllers/parcelController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

router.use(authGuard); // every parcel route is protected

router.post('/', authorize('customer'), validateParcel, c.createParcel);
router.get('/my', authorize('customer'), c.myParcels);
router.get('/', authorize('agent', 'admin'), c.allParcels);
router.patch('/:id/cancel', authorize('customer'), c.cancelParcel);
router.patch('/:id/status', authorize('agent', 'admin'), c.advanceStatus);

module.exports = router;
