const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const apiRoutes = require('./routes');
const { getBlockchainStatus } = require('./services/blockchainService');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/farmtrace';

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', apiRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'UP',
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    blockchain: getBlockchainStatus(),
    timestamp: new Date()
  });
});

// Start DB and Express Server
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('MongoDB: Successfully connected to database');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Health endpoint: http://localhost:${PORT}/health`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    console.log('Ensure MongoDB is running locally or specify MONGODB_URI in a .env file.');
    process.exit(1);
  });
