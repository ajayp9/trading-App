const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  symbol: {
    type: String,
    required: true,
    unique: true
  },
  category: {
    type: String,
    enum: ['stock', 'mutual_fund', 'etf'],
    required: true
  },
  pricePerUnit: {
    type: Number,
    required: true
  },
  peRatio: {
    type: Number
  },
  description: {
    type: String
  },
  historicalData: [{
    date: Date,
    price: Number
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Product', productSchema);