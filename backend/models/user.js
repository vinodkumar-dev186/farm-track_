const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    required: true,
    enum: ['Farmer', 'Buyer', 'Transporter', 'Retailer', 'Admin']
  },
  organization: {
    type: String,
    default: ''
  },
  location: {
    type: String,
    default: ''
  },
  contact: {
    type: String,
    default: ''
  },
  certification: {
    type: String,
    default: ''
  },
  certificateId: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema);
