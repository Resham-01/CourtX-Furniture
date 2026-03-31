

const Product = require('../models/Product');

//  Fetch all products

const getProducts = async (req, res) => {
    const keyword = req.query.keyword
        ? {
            name: {
                $regex: req.query.keyword,
                $options: 'i',
            },
        }
        : {};

    const products = await Product.find({ ...keyword });
    res.json(products);
};

// Fetch single product

const getProductById = async (req, res) => {
    const product = await Product.findById(req.params.id);

    if (product) {
        res.json(product);
    } else {
        res.status(404).json({ message: 'Product not found' });
    }
};

//  Delete a product

const deleteProduct = async (req, res) => {
    const product = await Product.findById(req.params.id);

    if (product) {
        await product.deleteOne();
        res.json({ message: 'Product removed' });
    } else {
        res.status(404).json({ message: 'Product not found' });
    }
};

//  Create a product

const createProduct = async (req, res) => {
    const imagePath = req.file ? `/uploads/${req.file.filename}` : '/images/sample.jpg';
    
    const product = new Product({
        name: req.body.name || 'Sample name',
        price: req.body.price || 0,
        user: req.user._id,
        image: imagePath,
        brand: req.body.brand || 'Sample brand',
        category: req.body.category || 'Sofa',
        countInStock: req.body.countInStock || 0,
        numReviews: 0,
        description: req.body.description || 'Sample description',
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
};

//  Update a product

const updateProduct = async (req, res) => {
    const {
        name,
        price,
        description,
        image,
        brand,
        category,
        countInStock,
    } = req.body;

    const product = await Product.findById(req.params.id);

    if (product) {
        product.name = name;
        product.price = price;
        product.description = description;
        // Only update image if new file uploaded or new URL provided
        if (req.file) {
            product.image = `/uploads/${req.file.filename}`;
        } else if (image) {
            product.image = image;
        }
        product.brand = brand;
        product.category = category;
        product.countInStock = countInStock;

        const updatedProduct = await product.save();
        res.json(updatedProduct);
    } else {
        res.status(404).json({ message: 'Product not found' });
    }
};

module.exports = {
    getProducts,
    getProductById,
    deleteProduct,
    createProduct,
    updateProduct,
};
