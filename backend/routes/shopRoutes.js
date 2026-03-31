
const express = require('express');
const router = express.Router();
const { getShops, createShop, getNearestShops } = require('../controllers/shopController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').get(getShops).post(protect, admin, createShop);
router.route('/nearest').get(getNearestShops);

module.exports = router;
