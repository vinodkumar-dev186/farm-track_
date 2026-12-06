const mongoose = require('mongoose');

const supplyChainEventSchema = new mongoose.Schema({
  batchId: {
    type: String,
    required: true,
    index: true
  },
  eventType: {
    type: String,
    required: true,
    enum: ['HARVEST', 'BUYER_RECEIPT', 'TRANSIT_PICKUP', 'TRANSIT_DELIVERY', 'RETAILER_RECEIPT', 'CORRECTION']
  },
  actorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  actorName: {
    type: String,
    required: true
  },
  actorRole: {
    type: String,
    required: true,
    enum: ['Farmer', 'Buyer', 'Transporter', 'Retailer', 'Admin']
  },
  quantity: {
    type: Number,
    required: true
  },
  location: {
    type: String,
    default: ''
  },
  vehicleNumber: {
    type: String,
    default: ''
  },
  from: {
    type: String,
    default: ''
  },
  to: {
    type: String,
    default: ''
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    default: ''
  }
});

module.exports = mongoose.model('SupplyChainEvent', supplyChainEventSchema);
