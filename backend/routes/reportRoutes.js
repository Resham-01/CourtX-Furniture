
const express = require('express');
const router = express.Router();
const { getSalesReport, getCustomSalesReport } = require('../controllers/reportController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/sales').get(protect, admin, getSalesReport);
router.route('/custom-sales').get(protect, admin, getCustomSalesReport);

module.exports = router;
