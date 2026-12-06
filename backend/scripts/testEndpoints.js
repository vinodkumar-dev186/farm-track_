const mongoose = require('mongoose');
const crypto = require('crypto');
const User = require('../models/user');
const Batch = require('../models/batch');
const SupplyChainEvent = require('../models/event');
const Alert = require('../models/alert');
const { anchorBatchHash, verifyBatchHash } = require('../services/blockchainService');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/farmtrace';

function computeBatchHash(batch) {
  const dataStr = `${batch.batchId}:${batch.product}:${batch.quantity}:${batch.farmerId.toString()}:${new Date(batch.harvestDate).toISOString()}`;
  return crypto.createHash('sha256').update(dataStr).digest('hex');
}

async function runTests() {
  console.log("=========================================");
  console.log("RUNNING AUTOMATED SYSTEM VERIFICATION TEST");
  console.log("=========================================");

  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("Connected.");

    // 1. Fetch preloaded users
    console.log("\n1. Verifying preloaded users...");
    const users = await User.find({});
    console.log(`Found ${users.length} users in database.`);
    const kiran = users.find(u => u.name === 'Kiran');
    if (!kiran) {
      throw new Error("Farmer Kiran not found. Please run seed script first: npm run seed");
    }
    console.log(`Farmer Kiran loaded. Farm Name: ${kiran.organization}`);

    // 2. Test Blockchain Anchoring Simulation
    console.log("\n2. Testing Blockchain Anchoring Service (Simulation)...");
    const testBatchId = 'TEST-999';
    const testHash = '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef';
    
    console.log("Calling anchorBatchHash...");
    const anchorResult = await anchorBatchHash(testBatchId, testHash);
    console.log("Anchoring Result:", anchorResult);
    if (!anchorResult.txHash || anchorResult.status !== 'Verified') {
      throw new Error("Blockchain anchoring failed to return txHash or Verified status.");
    }

    console.log("Calling verifyBatchHash with matching hash...");
    const verifyResult = await verifyBatchHash(testBatchId, testHash);
    console.log("Verification Result:", verifyResult);
    if (!verifyResult.verified || verifyResult.status !== 'Verified') {
      throw new Error("Blockchain verification failed for valid matching hash.");
    }

    console.log("Calling verifyBatchHash with mismatching hash...");
    const verifyMismatch = await verifyBatchHash(testBatchId, '0x0000000000000000000000000000000000000000000000000000000000000000');
    console.log("Mismatch Verification Result:", verifyMismatch);
    if (verifyMismatch.verified || verifyMismatch.status !== 'Not Verified') {
      throw new Error("Blockchain verification succeeded or returned incorrect status on mismatching hash.");
    }

    // 3. Test Batch Schema and Canonical Hashing
    console.log("\n3. Testing Batch Schema and Canonical Hashing...");
    // Let's create a temporary batch
    const tempBatchId = 'TMP-001';
    await Batch.deleteOne({ batchId: tempBatchId });
    await SupplyChainEvent.deleteMany({ batchId: tempBatchId });
    await Alert.deleteMany({ batchId: tempBatchId });

    const newBatch = new Batch({
      batchId: tempBatchId,
      product: 'Mango',
      quantity: 150,
      farmerId: kiran._id,
      harvestDate: new Date('2026-08-30T09:00:00Z'),
      currentStatus: 'CREATED',
      blockchainTxHash: anchorResult.txHash,
      verificationStatus: 'Verified'
    });
    
    const computedHash = computeBatchHash(newBatch);
    newBatch.blockchainHash = computedHash;
    await newBatch.save();
    console.log(`Batch ${tempBatchId} saved. Computed Canonical Hash: ${computedHash}`);

    // Verify it on-the-fly
    const verifySaved = await verifyBatchHash(tempBatchId, computedHash);
    console.log("Saved Batch Verification status:", verifySaved);

    // Clean up temporary batch
    await Batch.deleteOne({ batchId: tempBatchId });
    console.log("Temporary batch cleaned up.");

    console.log("\n=========================================");
    console.log("SUCCESS: ALL SYSTEM VERIFICATION TESTS PASSED!");
    console.log("=========================================");
    mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error("\n=========================================");
    console.error("FAILURE: VERIFICATION TESTS FAILED!");
    console.error("Error Detail:", error.message);
    console.error("=========================================");
    mongoose.connection.close();
    process.exit(1);
  }
}

runTests();
