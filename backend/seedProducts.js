// backend/seedProducts.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');
const User = require('./models/User');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const products = [
    {
        name: 'Modern 3-Seater Sofa',
        image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=1770&q=80',
        description: 'A comfortable modern 3-seater sofa with premium fabric upholstery, perfect for any living room. Features deep cushions and solid wood frame.',
        brand: 'IKEA',
        category: 'Sofa',
        price: 899.99,
        countInStock: 12,
        rating: 4.5,
        numReviews: 24,
    },
    {
        name: 'Luxury Leather Recliner',
        image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        description: 'Premium leather recliner chair with power lift mechanism. Perfect for reading, watching TV, or relaxing. Available in brown and black.',
        brand: 'La-Z-Boy',
        category: 'Chair',
        price: 1299.99,
        countInStock: 8,
        rating: 4.8,
        numReviews: 15,
    },
    {
        name: 'Solid Oak Dining Table',
        image: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?ixlib=rb-4.0.3&auto=format&fit=crop&w=1932&q=80',
        description: 'Handcrafted solid oak dining table that comfortably seats 6-8 people. Features beautiful natural wood grain and extends to 10 seats.',
        brand: 'Ashley',
        category: 'Table',
        price: 1249.99,
        countInStock: 5,
        rating: 4.6,
        numReviews: 18,
    },
    {
        name: 'Ergonomic Office Chair',
        image: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        description: 'High-back ergonomic office chair with adjustable lumbar support, headrest, and armrests. Perfect for long work sessions.',
        brand: 'Herman Miller',
        category: 'Chair',
        price: 799.99,
        countInStock: 15,
        rating: 4.9,
        numReviews: 32,
    },
    {
        name: 'Queen Size Platform Bed Frame',
        image: 'https://images.unsplash.com/photo-1505693416388-b034631ac0f3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1770&q=80',
        description: 'Modern minimalist platform bed frame with durable metal structure. No box spring needed. Available in black, white, and gray.',
        brand: 'Zinus',
        category: 'Bed',
        price: 349.99,
        countInStock: 20,
        rating: 4.3,
        numReviews: 45,
    },
    {
        name: '6-Drawer Wooden Wardrobe',
        image: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        description: 'Spacious 6-drawer wooden wardrobe with vintage finish. Perfect for bedroom storage. Made from solid wood with smooth-gliding drawers.',
        brand: 'AntiqueCorp',
        category: 'Storage',
        price: 899.99,
        countInStock: 7,
        rating: 4.7,
        numReviews: 21,
    },
    {
        name: 'Coffee Table with Storage',
        image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        description: 'Modern coffee table with hidden storage compartment. Features lift-top design and spacious drawer. Perfect for living room.',
        brand: 'IKEA',
        category: 'Table',
        price: 299.99,
        countInStock: 18,
        rating: 4.4,
        numReviews: 28,
    },
    {
        name: 'Dining Chair Set (4 Chairs)',
        image: 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        description: 'Set of 4 elegant dining chairs with comfortable padded seats. Upholstered in premium fabric. Solid wood construction.',
        brand: 'Ashley',
        category: 'Chair',
        price: 449.99,
        countInStock: 10,
        rating: 4.5,
        numReviews: 19,
    },
    {
        name: 'King Size Bed Frame',
        image: 'https://images.unsplash.com/photo-1631889993951-f6f7a4c4c8e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        description: 'Luxurious king size bed frame with upholstered headboard. Features modern design and premium materials. Available in multiple colors.',
        brand: 'Zinus',
        category: 'Bed',
        price: 599.99,
        countInStock: 6,
        rating: 4.6,
        numReviews: 16,
    },
    {
        name: 'Bookshelf with 5 Shelves',
        image: 'https://images.unsplash.com/photo-1594620302200-9a762244a2cd?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        description: 'Tall 5-shelf bookshelf perfect for storing books, decor, and more. Made from engineered wood with adjustable shelves.',
        brand: 'IKEA',
        category: 'Storage',
        price: 199.99,
        countInStock: 25,
        rating: 4.2,
        numReviews: 38,
    },
    {
        name: 'Sectional Sofa Set',
        image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=1770&q=80',
        description: 'Large L-shaped sectional sofa with chaise lounge. Perfect for large living rooms. Features premium fabric and deep cushions.',
        brand: 'La-Z-Boy',
        category: 'Sofa',
        price: 1899.99,
        countInStock: 4,
        rating: 4.8,
        numReviews: 12,
    },
    {
        name: 'Console Table',
        image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        description: 'Elegant console table perfect for entryway or behind sofa. Features drawer storage and open shelf. Modern design.',
        brand: 'Ashley',
        category: 'Table',
        price: 399.99,
        countInStock: 9,
        rating: 4.3,
        numReviews: 14,
    }
];

const importData = async () => {
    try {
        await Product.deleteMany();
        // Fetch a user to assign as admin owner of products
        const adminUser = await User.findOne({ isAdmin: true });

        if (!adminUser) {
            console.error('No admin user found. Please register an admin first.');
            process.exit(1);
        }

        const sampleProducts = products.map((product) => {
            return { ...product, user: adminUser._id };
        });

        await Product.insertMany(sampleProducts);

        console.log('Data Imported!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

importData();
