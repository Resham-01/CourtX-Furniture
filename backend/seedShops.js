// seedShops.js
// Purpose: Seed database with some CourtX Furniture shop locations

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Shop = require('./models/Shop');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const shops = [
    {
        name: 'CourtX Furniture Durbarmarg',
        address: 'Durbarmarg, Kathmandu 44600',
        latitude: 27.7145,
        longitude: 85.3168
    },
    {
        name: 'CourtX Furniture Baneshwor',
        address: 'New Baneshwor, Kathmandu 44600',
        latitude: 27.6936,
        longitude: 85.3364
    },
    {
        name: 'CourtX Furniture Patan',
        address: 'Patan Dhoka, Lalitpur 44700',
        latitude: 27.6732,
        longitude: 85.3252
    },
    {
        name: 'CourtX Furniture Bhaktapur',
        address: 'Suryabinayak, Bhaktapur 44800',
        latitude: 27.6710,
        longitude: 85.4298
    }
];

const importData = async () => {
    try {
        await Shop.deleteMany();
        await Shop.insertMany(shops);
        console.log('Shops Imported!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

const destroyData = async () => {
    try {
        await Shop.deleteMany();
        console.log('Data Destroyed!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

if (process.argv[2] === '-d') {
    destroyData();
} else {
    importData();
}
