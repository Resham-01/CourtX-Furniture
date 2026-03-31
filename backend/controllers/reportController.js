
const Order = require('../models/Order');

// Get monthly sales report
const getSalesReport = async (req, res) => {
    const { startDate, endDate } = req.query;
    
    const matchConditions = { isPaid: true };
    
    if (startDate || endDate) {
        matchConditions.paidAt = {};
        if (startDate) {
            matchConditions.paidAt.$gte = new Date(startDate);
        }
        if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            matchConditions.paidAt.$lte = end;
        }
    }

    // Aggregation pipeline to group orders by month/year
    const orders = await Order.aggregate([
        {
            $match: matchConditions
        },
        {
            $group: {
                _id: {
                    year: { $year: "$paidAt" },
                    month: { $month: "$paidAt" }
                },
                totalSales: { $sum: "$totalPrice" },
                count: { $sum: 1 }
            }
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    res.json(orders);
};

// Get individual sales report with date filtering
const getCustomSalesReport = async (req, res) => {
    const { startDate, endDate } = req.query;
    
    const matchConditions = { isPaid: true };
    
    if (startDate || endDate) {
        matchConditions.paidAt = {};
        if (startDate) {
            matchConditions.paidAt.$gte = new Date(startDate);
        }
        if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            matchConditions.paidAt.$lte = end;
        }
    }

    const orders = await Order.find(matchConditions).populate('user', 'name').sort({ paidAt: -1 });

    res.json(orders);
};

module.exports = { getSalesReport, getCustomSalesReport };
