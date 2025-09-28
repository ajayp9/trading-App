const express = require('express');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const Product = require('../models/Product');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Buy product
router.post('/buy', authenticateToken, async (req, res) => {
  try {
    const { productId, units } = req.body;

    // Get product
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Calculate total amount
    const totalAmount = units * product.pricePerUnit;

    // Check if user has sufficient balance
    if (req.user.walletBalance < totalAmount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    // Create transaction
    const transaction = new Transaction({
      user: req.user._id,
      product: productId,
      units,
      pricePerUnit: product.pricePerUnit,
      totalAmount,
      type: 'BUY'
    });

    // Update user wallet balance
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { walletBalance: -totalAmount }
    });

    await transaction.save();

    // Populate transaction details
    await transaction.populate('product');

    res.json({
      message: 'Purchase successful',
      transaction,
      newBalance: req.user.walletBalance - totalAmount
    });
  } catch (error) {
    console.error('Buy transaction error:', error);
    res.status(500).json({ message: 'Server error during transaction' });
  }
});

// Get user transactions
router.get('/my-transactions', authenticateToken, async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id })
      .populate('product')
      .sort({ createdAt: -1 });

    res.json(transactions);
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;