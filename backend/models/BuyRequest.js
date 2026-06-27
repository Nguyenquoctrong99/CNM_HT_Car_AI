const mongoose = require('mongoose');

const buyRequestSchema = new mongoose.Schema({
  carId: {
    type: String,
    required: true
  },
  carTitle: {
    type: String,
    required: true
  },
  carPrice: {
    type: String,
    required: true
  },
  customerId: {
    type: String,
    required: true
  },
  customerName: {
    type: String,
    required: true
  },
  customerPhone: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'contacted', 'resolved'],
    default: 'pending'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('BuyRequest', buyRequestSchema);
