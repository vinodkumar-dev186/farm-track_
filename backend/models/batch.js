const mongoose = require('mongoose');

const batchSchema = new mongoose.Schema({
  batchId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  product: {
    type: String,
    required: true,
    trim: true
  },
  quantity: {
    type: Number,
    required: true
  },
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  harvestDate: {
    type: Date,
    required: true
  },
  currentStatus: {
    type: String,
    required: true,
    enum: ['CREATED', 'WITH_BUYER', 'IN_TRANSIT', 'AT_RETAILER', 'COMPLETED'],
    default: 'CREATED'
  },
  qrUrl: {
    type: String,
    default: ''
  },
  blockchainHash: {
    type: String,
    default: ''
  },
  blockchainTxHash: {
    type: String,
    default: ''
  },
  verificationStatus: {
    type: String,
    enum: ['Verified', 'Not Verified', 'Pending', 'Unavailable'],
    default: 'Unavailable'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Batch', batchSchema);
