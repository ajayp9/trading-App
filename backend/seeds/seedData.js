const mongoose = require('mongoose');
const Product = require('../models/Product');
const User = require('../models/User');
require('dotenv').config();

const seedProducts = [
  {
    name: 'Reliance Industries',
    symbol: 'RELIANCE',
    category: 'stock',
    pricePerUnit: 2450.75,
    peRatio: 27.5,
    description: 'Leading Indian conglomerate'
  },
  {
    name: 'TCS',
    symbol: 'TCS',
    category: 'stock',
    pricePerUnit: 3450.25,
    peRatio: 30.2,
    description: 'IT services and consulting'
  },
  {
    name: 'HDFC Mutual Fund',
    symbol: 'HDFCMF',
    category: 'mutual_fund',
    pricePerUnit: 150.00,
    peRatio: 15.8,
    description: 'Equity growth fund'
  },
  {
    name: 'Infosys',
    symbol: 'INFY',
    category: 'stock',
    pricePerUnit: 1650.50,
    peRatio: 25.1,
    description: 'Global technology services'
  },
  {
    name: 'SBI Equity Fund',
    symbol: 'SBIEF',
    category: 'mutual_fund',
    pricePerUnit: 280.75,
    peRatio: 18.3,
    description: 'Blue chip equity fund'
  }
];

const seedAdminUser = {
  name: 'Admin User',
  email: 'admin@tradingapp.com',
  password: 'admin123',
  panNumber: 'ABCDE1234F',
  role: 'admin'
};

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Product.deleteMany({});
    await User.deleteMany({ email: seedAdminUser.email });

    // Seed products
    await Product.insertMany(seedProducts);
    console.log('Products seeded successfully');

    // Seed admin user
    const adminUser = new User(seedAdminUser);
    await adminUser.save();
    console.log('Admin user seeded successfully');

    console.log('Database seeding completed');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();