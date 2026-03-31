
const Review = require('../models/Review');
const Product = require('../models/Product');

// Create new review

const createProductReview = async (req, res) => {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);

    if (product) {
        const alreadyReviewed = await Review.findOne({
            user: req.user._id,
            product: product._id
        });

        if (alreadyReviewed) {
            res.status(400).json({ message: 'Product already reviewed' });
            return;
        }

        const review = new Review({
            name: req.user.name,
            rating: Number(rating),
            comment,
            user: req.user._id,
            product: product._id
        });

        await review.save();

        // Update product rating
        const reviews = await Review.find({ product: product._id });
        product.numReviews = reviews.length;
        product.rating =
            reviews.reduce((acc, item) => item.rating + acc, 0) /
            reviews.length;

        await product.save();
        res.status(201).json({ message: 'Review added' });
    } else {
        res.status(404).json({ message: 'Product not found' });
    }
};

// Get reviews for a product

const getProductReviews = async (req, res) => {
    const reviews = await Review.find({ product: req.params.id });
    res.json(reviews);
};

module.exports = { createProductReview, getProductReviews };
