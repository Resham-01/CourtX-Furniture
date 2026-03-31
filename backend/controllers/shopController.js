
const Shop = require('../models/Shop');

// Get all shops
const getShops = async (req, res) => {
    const shops = await Shop.find({});
    res.json(shops);
};

// Create a shop (for seeding/admin)

const createShop = async (req, res) => {
    const { name, address, latitude, longitude } = req.body;
    const shop = new Shop({ name, address, latitude, longitude });
    const createdShop = await shop.save();
    res.status(201).json(createdShop);
};

// Get nearest shops based on coordinates
const getNearestShops = async (req, res) => {
    const { lat, lng } = req.query;
    
    if (!lat || !lng) {
        return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const shops = await Shop.find({});
    const userLat = parseFloat(lat);
    const userLng = parseFloat(lng);
    
    // Calculate distance for each shop
    const shopsWithDistance = shops.map(shop => {
        const R = 6371; // km
        const dLat = (shop.latitude - userLat) * Math.PI / 180;
        const dLon = (shop.longitude - userLng) * Math.PI / 180;
        const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(userLat * Math.PI / 180) * Math.cos(shop.latitude * Math.PI / 180) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c;
        
        return {
            ...shop.toObject(),
            distance: parseFloat(distance.toFixed(1))
        };
    });

    shopsWithDistance.sort((a, b) => a.distance - b.distance);
    res.json(shopsWithDistance);
};

module.exports = { getShops, createShop, getNearestShops };
