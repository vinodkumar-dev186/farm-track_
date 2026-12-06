const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const QRCode = require('qrcode');
const User = require('./models/user');
const Batch = require('./models/batch');
const SupplyChainEvent = require('./models/event');
const Alert = require('./models/alert');
const blockchainService = require('./services/blockchainService');

// Helper to compute deterministic hash of a batch
function computeBatchHash(batch) {
  const dataStr = `${batch.batchId}:${batch.product}:${batch.quantity}:${batch.farmerId.toString()}:${new Date(batch.harvestDate).toISOString()}`;
  return crypto.createHash('sha256').update(dataStr).digest('hex');
}

// ----------------------------------------------------
// AUTHENTICATION & USERS
// ----------------------------------------------------

// Demo Login: Select predefined user and create session
router.post('/auth/demo-login', async (req, res) => {
  const { name, role } = req.body;
  if (!name || !role) {
    return res.status(400).json({ error: 'Name and Role are required' });
  }

  try {
    let user = await User.findOne({ name, role });
    if (!user) {
      // Create user if not exists (dynamic setup for new demo users)
      user = new User({
        name,
        role,
        organization: role === 'Farmer' ? `${name}'s Farm` : `${name} Logistics`,
        location: 'Kurnool',
        contact: '+91 98765 43210'
      });
      await user.save();
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all demo users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({});
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single user by ID
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update Farmer profile
router.post('/farmers/profile', async (req, res) => {
  const { userId, farmName, location, contact, certification, certificateId } = req.body;
  try {
    const user = await User.findByIdAndUpdate(
      userId,
      { organization: farmName, location, contact, certification, certificateId },
      { new: true }
    );
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ----------------------------------------------------
// BATCHES & LIFECYCLE
// ----------------------------------------------------

// Create a new Batch (Farmer Flow)
router.post('/batches', async (req, res) => {
  const { batchId, product, quantity, farmerId, harvestDate } = req.body;

  if (!batchId || !product || !quantity || !farmerId || !harvestDate) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    // Check if ID exists
    const existing = await Batch.findOne({ batchId });
    if (existing) {
      return res.status(400).json({ error: `Batch ID ${batchId} already exists.` });
    }

    const farmer = await User.findById(farmerId);
    if (!farmer || farmer.role !== 'Farmer') {
      return res.status(400).json({ error: 'Invalid farmer identity.' });
    }

    // Generate QR URL pointing to consumer trace page
    const protocol = req.protocol;
    const host = req.get('host');
    const qrTargetUrl = `https://farm-track-eight.vercel.app/trace/${batchId}`;
    const qrUrl = await QRCode.toDataURL(qrTargetUrl);

    // Create the batch in MongoDB
    const batch = new Batch({
      batchId,
      product,
      quantity,
      farmerId,
      harvestDate: new Date(harvestDate),
      currentStatus: 'CREATED',
      qrUrl,
      verificationStatus: 'Pending'
    });

    // Compute canonical hash
    const dataHash = computeBatchHash(batch);
    batch.blockchainHash = dataHash;

    // Anchor on Blockchain
    try {
      const bcResult = await blockchainService.anchorBatchHash(batchId, dataHash);
      batch.blockchainTxHash = bcResult.txHash;
      batch.verificationStatus = bcResult.status; // 'Verified'
    } catch (bcError) {
      console.error("Blockchain anchoring failed:", bcError.message);
      // Fallback: Continue creation, record alert, set status to Unavailable
      batch.verificationStatus = 'Unavailable';

      const bcAlert = new Alert({
        batchId,
        type: 'BLOCKCHAIN_ERROR',
        severity: 'warning',
        message: `Blockchain anchoring failed for batch ${batchId}. Using local database fallback.`
      });
      await bcAlert.save();
    }

    await batch.save();

    // Create initial HARVEST event
    const harvestEvent = new SupplyChainEvent({
      batchId,
      eventType: 'HARVEST',
      actorId: farmer._id,
      actorName: farmer.name,
      actorRole: 'Farmer',
      quantity,
      location: farmer.location || 'Kurnool',
      notes: `Batch harvested at ${farmer.organization || 'Kiran\'s Farm'}`
    });
    await harvestEvent.save();

    // Create Awaiting Confirmation Alert for the Buyer
    const confirmationAlert = new Alert({
      batchId,
      type: 'AWAITING_CONFIRMATION',
      severity: 'normal',
      message: `Action Required: Buyer receipt confirmation pending for Batch ${batchId}`
    });
    await confirmationAlert.save();

    res.status(201).json(batch);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all batches
router.get('/batches', async (req, res) => {
  try {
    const batches = await Batch.find({}).populate('farmerId').sort({ createdAt: -1 });
    res.json(batches);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Trace specific batch (Consumer flow & Details)
router.get('/trace/:batchId', async (req, res) => {
  const { batchId } = req.params;
  try {
    const batch = await Batch.findOne({ batchId }).populate('farmerId');
    if (!batch) {
      return res.status(404).json({ error: `Batch ID ${batchId} not found.` });
    }

    // Retrieve historical events
    const events = await SupplyChainEvent.find({ batchId }).sort({ timestamp: 1 });
    // Retrieve alerts
    const alerts = await Alert.find({ batchId, status: 'OPEN' });

    // Perform Blockchain Integrity check on-the-fly
    let blockchainVerified = false;
    let computedHash = computeBatchHash(batch);

    let verifyResult = { status: batch.verificationStatus };
    if (batch.blockchainHash) {
      verifyResult = await blockchainService.verifyBatchHash(batchId, computedHash);
      if (batch.verificationStatus !== verifyResult.status) {
        batch.verificationStatus = verifyResult.status;
        await batch.save();
      }
    }

    res.json({
      batch,
      events,
      alerts,
      blockchainVerification: {
        status: verifyResult.status,
        expectedHash: computedHash,
        actualHash: verifyResult.blockchainHash || batch.blockchainHash,
        txHash: batch.blockchainTxHash
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Fetch batches related to a specific farmer
router.get('/farmers/:id/batches', async (req, res) => {
  try {
    const batches = await Batch.find({ farmerId: req.params.id }).sort({ createdAt: -1 });
    res.json(batches);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ----------------------------------------------------
// EVENTS & HANDOVERS
// ----------------------------------------------------

// Confirm Receipt (Buyer / Retailer) or pickup/delivery (Transporter)
router.post('/batches/:batchId/confirm-receipt', async (req, res) => {
  const { batchId } = req.params;
  const { actorId, eventType, quantityReceived, location, notes, vehicleNumber, from, to } = req.body;

  try {
    const batch = await Batch.findOne({ batchId });
    if (!batch) return res.status(404).json({ error: 'Batch not found' });

    const actor = await User.findById(actorId);
    if (!actor) return res.status(400).json({ error: 'Actor not found' });

    // Deduce quantity discrepancy
    const expectedQty = batch.quantity;
    const diff = expectedQty - quantityReceived;

    // Build event
    const newEvent = new SupplyChainEvent({
      batchId,
      eventType,
      actorId,
      actorName: actor.name,
      actorRole: actor.role,
      quantity: quantityReceived,
      location: location || actor.location,
      notes,
      vehicleNumber,
      from,
      to
    });
    await newEvent.save();

    // Update status
    if (eventType === 'BUYER_RECEIPT') {
      batch.currentStatus = 'WITH_BUYER';
      // Resolve "Awaiting Confirmation" from Creation
      await Alert.updateMany({ batchId, type: 'AWAITING_CONFIRMATION' }, { status: 'RESOLVED' });

      // Trigger new Transporter notification
      const alert = new Alert({
        batchId,
        type: 'AWAITING_CONFIRMATION',
        severity: 'normal',
        message: `Action Required: Transporter pickup pending for Batch ${batchId}`
      });
      await alert.save();
    } else if (eventType === 'TRANSIT_PICKUP') {
      batch.currentStatus = 'IN_TRANSIT';
      await Alert.updateMany({ batchId, type: 'AWAITING_CONFIRMATION' }, { status: 'RESOLVED' });
    } else if (eventType === 'TRANSIT_DELIVERY') {
      // Stays IN_TRANSIT, but logs transit completion
      const alert = new Alert({
        batchId,
        type: 'AWAITING_CONFIRMATION',
        severity: 'normal',
        message: `Action Required: Retailer receipt pending for Batch ${batchId}`
      });
      await alert.save();
    } else if (eventType === 'RETAILER_RECEIPT') {
      batch.currentStatus = 'AT_RETAILER';
      await Alert.updateMany({ batchId, type: 'AWAITING_CONFIRMATION' }, { status: 'RESOLVED' });
    }

    // Quantity mismatch handler
    if (diff !== 0) {
      // Create alert
      const qMismatch = new Alert({
        batchId,
        type: 'QUANTITY_MISMATCH',
        severity: Math.abs(diff) > (expectedQty * 0.05) ? 'critical' : 'warning',
        message: `Quantity mismatch detected at ${eventType}. Expected: ${expectedQty}kg, Received: ${quantityReceived}kg. Diff: ${diff}kg.`
      });
      await qMismatch.save();
    }

    // Save batch update
    await batch.save();
    res.json({ batch, event: newEvent });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Report Discrepancy (manual/custom issues)
router.post('/batches/:batchId/discrepancy', async (req, res) => {
  const { batchId } = req.params;
  const { actorId, expectedQuantity, receivedQuantity, description } = req.body;

  try {
    const batch = await Batch.findOne({ batchId });
    if (!batch) return res.status(404).json({ error: 'Batch not found' });

    const actor = await User.findById(actorId);
    if (!actor) return res.status(400).json({ error: 'Actor not found' });

    const difference = expectedQuantity - receivedQuantity;

    // Create Correction event
    const correctionEvent = new SupplyChainEvent({
      batchId,
      eventType: 'CORRECTION',
      actorId,
      actorName: actor.name,
      actorRole: actor.role,
      quantity: receivedQuantity,
      location: actor.location,
      notes: `Discrepancy reported: ${description}`
    });
    await correctionEvent.save();

    // Create Alert
    const discAlert = new Alert({
      batchId,
      type: 'QUANTITY_MISMATCH',
      severity: 'critical',
      message: `Discrepancy: ${description} (Expected: ${expectedQuantity}kg, Received: ${receivedQuantity}kg)`
    });
    await discAlert.save();

    res.json({ batch, event: correctionEvent });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin Mark Completed
router.post('/batches/:batchId/complete', async (req, res) => {
  const { batchId } = req.params;
  try {
    const batch = await Batch.findOneAndUpdate({ batchId }, { currentStatus: 'COMPLETED' }, { new: true });
    res.json(batch);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin Suspend/Flag Batch
router.post('/batches/:batchId/flag', async (req, res) => {
  const { batchId } = req.params;
  const { notes } = req.body;
  try {
    // Flag by adding a critical Alert
    const flagAlert = new Alert({
      batchId,
      type: 'QUANTITY_MISMATCH',
      severity: 'critical',
      message: `Batch Suspended by Admin: ${notes}`
    });
    await flagAlert.save();
    res.json({ success: true, message: 'Batch flagged and suspended.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ----------------------------------------------------
// ALERTS & ANALYTICS
// ----------------------------------------------------

// Get all active alerts
router.get('/alerts', async (req, res) => {
  try {
    const alerts = await Alert.find({ status: 'OPEN' }).sort({ createdAt: -1 });
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get overall analytics
router.get('/analytics/overview', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalBatches = await Batch.countDocuments();
    const activeBatches = await Batch.countDocuments({ currentStatus: { $ne: 'COMPLETED' } });
    const completedBatches = await Batch.countDocuments({ currentStatus: 'COMPLETED' });
    const openAlerts = await Alert.countDocuments({ status: 'OPEN' });
    const blockchainVerified = await Batch.countDocuments({ verificationStatus: 'Verified' });

    // Aggregate total quantity tracked (sum from creation events)
    const harvestEvents = await SupplyChainEvent.find({ eventType: 'HARVEST' });
    const totalQuantity = harvestEvents.reduce((acc, curr) => acc + curr.quantity, 0);

    // Group batches by status
    const statusCounts = await Batch.aggregate([
      { $group: { _id: '$currentStatus', count: { $sum: 1 } } }
    ]);

    // Format for charting
    const statusChart = statusCounts.map(item => ({
      status: item._id,
      count: item.count
    }));

    // Supply-chain events over time (last 7 days)
    const recentActivity = await SupplyChainEvent.find({})
      .sort({ timestamp: -1 })
      .limit(10);

    res.json({
      summary: {
        totalUsers,
        totalBatches,
        activeBatches,
        completedBatches,
        openAlerts,
        blockchainVerified,
        totalQuantity
      },
      statusChart,
      recentActivity
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
