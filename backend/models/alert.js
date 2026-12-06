const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  batchId: {
    type: String,
    required: true,
    index: true
  },
  type: {
    type: String,
    required: true,
    enum: ['QUANTITY_MISMATCH', 'DELAYED_SHIPMENT', 'AWAITING_CONFIRMATION', 'BLOCKCHAIN_ERROR']
  },
  severity: {
    type: String,
    required: true,
    enum: ['normal', 'warning', 'critical'],
    default: 'normal'
  },
  message: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['OPEN', 'RESOLVED'],
    default: 'OPEN'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Alert', alertSchema);
