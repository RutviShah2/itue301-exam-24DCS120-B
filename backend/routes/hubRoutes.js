const router = require('express').Router();
const { listHubs, toggleHub } = require('../controllers/hubController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

router.get('/', listHubs);
router.patch('/:id', authGuard, authorize('agent', 'admin'), toggleHub);

module.exports = router;
