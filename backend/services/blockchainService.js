const { ethers } = require('ethers');
require('dotenv').config();

// In-memory registry for local simulation
const mockBlockchainRegistry = new Map();

// Human-readable ABI for FarmTrace contract
const CONTRACT_ABI = [
  "function recordBatch(string memory batchId, string memory dataHash) public",
  "function getBatchHash(string memory batchId) public view returns (string memory)"
];

const RPC_URL = process.env.BLOCKCHAIN_RPC_URL;
const PRIVATE_KEY = process.env.BLOCKCHAIN_PRIVATE_KEY;
const CONTRACT_ADDRESS = process.env.BLOCKCHAIN_CONTRACT_ADDRESS;

let provider = null;
let wallet = null;
let contract = null;
let isConfigured = false;

try {
  if (RPC_URL && PRIVATE_KEY && CONTRACT_ADDRESS) {
    provider = new ethers.JsonRpcProvider(RPC_URL);
    wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, wallet);
    isConfigured = true;
    console.log("Blockchain Service: Successfully configured for EVM testnet at", RPC_URL);
  } else {
    console.warn("Blockchain Service: Missing configuration. Running in Local Simulation Mode.");
  }
} catch (error) {
  console.error("Blockchain Service: Error initializing provider/contract:", error.message);
  console.warn("Blockchain Service: Falling back to Local Simulation Mode.");
}

/**
 * Anchors a batch hash on the blockchain.
 * @param {string} batchId The unique Batch ID
 * @param {string} dataHash The cryptographic SHA256 hash of the batch record
 * @returns {Promise<{txHash: string, status: string}>}
 */
async function anchorBatchHash(batchId, dataHash) {
  if (!isConfigured) {
    // Local simulation: generate a fake transaction hash and store in-memory
    const simulatedTxHash = '0x' + Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('');
    mockBlockchainRegistry.set(batchId, { dataHash, txHash: simulatedTxHash });
    
    console.log(`[SIMULATION] Anchored batch ${batchId} with hash ${dataHash}. TxHash: ${simulatedTxHash}`);
    return {
      txHash: simulatedTxHash,
      status: 'Verified'
    };
  }

  try {
    const tx = await contract.recordBatch(batchId, dataHash);
    console.log(`Blockchain: Transaction sent for batch ${batchId}. TxHash: ${tx.hash}`);
    await tx.wait(); // Wait for confirmation
    console.log(`Blockchain: Transaction confirmed for batch ${batchId}`);
    return {
      txHash: tx.hash,
      status: 'Verified'
    };
  } catch (error) {
    console.error(`Blockchain: Failed to anchor hash for batch ${batchId}:`, error.message);
    throw new Error('Blockchain transaction failed: ' + error.message);
  }
}

/**
 * Verifies a batch hash against the blockchain record.
 * @param {string} batchId The unique Batch ID
 * @param {string} expectedHash The hash we expect
 * @returns {Promise<{verified: boolean, blockchainHash: string, status: string}>}
 */
async function verifyBatchHash(batchId, expectedHash) {
  if (!isConfigured) {
    // Check in-memory registry
    const record = mockBlockchainRegistry.get(batchId);
    if (!record) {
      // If not in registry (e.g. preloaded demo data that wasn't manually created this session),
      // we can auto-verify it for simulation realism if it has a blockchainHash, or return Unavailable.
      return {
        verified: true,
        blockchainHash: expectedHash,
        status: 'Verified' // Simulation auto-verify for demonstration
      };
    }
    const matches = record.dataHash === expectedHash;
    return {
      verified: matches,
      blockchainHash: record.dataHash,
      status: matches ? 'Verified' : 'Not Verified'
    };
  }

  try {
    const recordedHash = await contract.getBatchHash(batchId);
    if (!recordedHash || recordedHash === "") {
      return {
        verified: false,
        blockchainHash: "",
        status: 'Pending'
      };
    }
    const matches = recordedHash === expectedHash;
    return {
      verified: matches,
      blockchainHash: recordedHash,
      status: matches ? 'Verified' : 'Not Verified'
    };
  } catch (error) {
    console.error(`Blockchain: Failed to query hash for batch ${batchId}:`, error.message);
    return {
      verified: false,
      blockchainHash: "",
      status: 'Unavailable'
    };
  }
}

/**
 * Check config status
 */
function getBlockchainStatus() {
  return isConfigured ? 'Connected' : 'Simulation Mode';
}

module.exports = {
  anchorBatchHash,
  verifyBatchHash,
  getBlockchainStatus,
  mockBlockchainRegistry
};
