const express = require('express');
const Transaction = require('../models/Transaction');
const Watchlist = require('../models/Watchlist');
const Product = require('../models/Product');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get user portfolio
router.get('/', authenticateToken, async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id })
      .populate('product');

    // Calculate portfolio summary
    const holdings = {};
    let totalInvested = 0;
    let currentValue = 0;

    transactions.forEach(transaction => {
      const productId = transaction.product._id.toString();
      
      if (!holdings[productId]) {
        holdings[productId] = {
          product: transaction.product,
          units: 0,
          avgPrice: 0,
          invested: 0
        };
      }

      if (transaction.type === 'BUY') {
        holdings[productId].units += transaction.units;
        holdings[productId].invested += transaction.totalAmount;
        holdings[productId].avgPrice = holdings[productId].invested / holdings[productId].units;
        totalInvested += transaction.totalAmount;
      }
    });

    // Calculate current value
    Object.values(holdings).forEach(holding => {
      holding.currentValue = holding.units * holding.product.pricePerUnit;
      holding.profitLoss = holding.currentValue - holding.invested;
      currentValue += holding.currentValue;
    });

    res.json({
      holdings: Object.values(holdings),
      summary: {
        totalInvested,
        currentValue,
        totalProfitLoss: currentValue - totalInvested
      }
    });
  } catch (error) {
    console.error('Get portfolio error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Watchlist routes
router.get('/watchlist', authenticateToken, async (req, res) => {
  try {
    const watchlist = await Watchlist.find({ user: req.user._id })
      .populate('product');
    res.json(watchlist.map(item => item.product));
  } catch (error) {
    console.error('Get watchlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/watchlist/:productId', authenticateToken, async (req, res) => {
  try {
    const watchlistItem = new Watchlist({
      user: req.user._id,
      product: req.params.productId
    });

    await watchlistItem.save();
    await watchlistItem.populate('product');
    res.json(watchlistItem.product);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Product already in watchlist' });
    }
    console.error('Add to watchlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/watchlist/:productId', authenticateToken, async (req, res) => {
  try {
    await Watchlist.findOneAndDelete({
      user: req.user._id,
      product: req.params.productId
    });
    res.json({ message: 'Removed from watchlist' });
  } catch (error) {
    console.error('Remove from watchlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;