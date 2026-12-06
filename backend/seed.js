const mongoose = require('mongoose');
const crypto = require('crypto');
const QRCode = require('qrcode');
const User = require('./models/user');
const Batch = require('./models/batch');
const SupplyChainEvent = require('./models/event');
const Alert = require('./models/alert');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/farmtrace';

// Helper to compute hash
function computeBatchHash(batch) {
  const dataStr = `${batch.batchId}:${batch.product}:${batch.quantity}:${batch.farmerId.toString()}:${new Date(batch.harvestDate).toISOString()}`;
  return crypto.createHash('sha256').update(dataStr).digest('hex');
}

async function seed() {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(MONGODB_URI);

    console.log('Clearing old database records...');
    await User.deleteMany({});
    await Batch.deleteMany({});
    await SupplyChainEvent.deleteMany({});
    await Alert.deleteMany({});

    console.log('Creating demo users...');
    const farmer = await User.create({
      name: 'Kiran',
      role: 'Farmer',
      organization: 'Kiran\'s Organic Farms',
      location: 'Kurnool, Andhra Pradesh',
      contact: '+91 94401 23456',
      certification: 'GlobalGAP Certified',
      certificateId: 'GGAP-9821-FT'
    });

    const buyer = await User.create({
      name: 'Pranay',
      role: 'Buyer',
      organization: 'Pranay Agro Aggregators Ltd',
      location: 'Kurnool Town, Andhra Pradesh',
      contact: '+91 98850 67890'
    });

    const transporter = await User.create({
      name: 'Lokesh',
      role: 'Transporter',
      organization: 'Lokesh Logistics & Cold Chain',
      location: 'Hyderabad, Telangana',
      contact: '+91 80081 23456'
    });

    const retailer = await User.create({
      name: 'Vinod',
      role: 'Retailer',
      organization: 'Vinod Fresh Retail Market',
      location: 'Kondapur, Hyderabad',
      contact: '+91 99088 12345'
    });

    const admin = await User.create({
      name: 'FarmTrace Admin',
      role: 'Admin',
      organization: 'FarmTrace HQ',
      location: 'Bengaluru, Karnataka',
      contact: '+91 80222 11111'
    });

    console.log('Preloading Batch 1: TOM-001 (Completed Journey with 20kg quantity discrepancy)...');
    
    // QR url mock
    const qrUrl1 = await QRCode.toDataURL(`http://localhost:5173/trace/TOM-001`);
    
    const batch1 = new Batch({
      batchId: 'TOM-001',
      product: 'Tomato',
      quantity: 500,
      farmerId: farmer._id,
      harvestDate: new Date('2026-08-25T08:00:00.000Z'),
      currentStatus: 'AT_RETAILER',
      qrUrl: qrUrl1,
      blockchainTxHash: '0x3a9e4d0f77bfbc1f4db3ea0765d779fdfa6f44d18fa8f8a1d7fefc6c64bc25e1',
      verificationStatus: 'Verified'
    });
    batch1.blockchainHash = computeBatchHash(batch1);
    await batch1.save();

    // Event 1: Harvest
    await SupplyChainEvent.create({
      batchId: 'TOM-001',
      eventType: 'HARVEST',
      actorId: farmer._id,
      actorName: farmer.name,
      actorRole: 'Farmer',
      quantity: 500,
      location: 'Kurnool, Andhra Pradesh',
      timestamp: new Date('2026-08-25T09:00:00Z'),
      notes: 'Harvested premium ripe tomatoes under cool morning temperatures.'
    });

    // Event 2: Buyer Receipt
    await SupplyChainEvent.create({
      batchId: 'TOM-001',
      eventType: 'BUYER_RECEIPT',
      actorId: buyer._id,
      actorName: buyer.name,
      actorRole: 'Buyer',
      quantity: 500,
      location: 'Kurnool Town, Andhra Pradesh',
      timestamp: new Date('2026-08-25T14:30:00Z'),
      notes: 'Received batch in crate boxes. Quality grade A.'
    });

    // Event 3: Transporter Pickup
    await SupplyChainEvent.create({
      batchId: 'TOM-001',
      eventType: 'TRANSIT_PICKUP',
      actorId: transporter._id,
      actorName: transporter.name,
      actorRole: 'Transporter',
      quantity: 500,
      location: 'Kurnool Town, Andhra Pradesh',
      vehicleNumber: 'AP 01 AB 1234',
      from: 'Kurnool',
      to: 'Hyderabad',
      timestamp: new Date('2026-08-26T06:00:00Z'),
      notes: 'Loaded into refrigerated container AP 01 AB 1234.'
    });

    // Event 4: Transporter Delivery
    await SupplyChainEvent.create({
      batchId: 'TOM-001',
      eventType: 'TRANSIT_DELIVERY',
      actorId: transporter._id,
      actorName: transporter.name,
      actorRole: 'Transporter',
      quantity: 500,
      location: 'Kondapur, Hyderabad',
      vehicleNumber: 'AP 01 AB 1234',
      from: 'Kurnool',
      to: 'Hyderabad',
      timestamp: new Date('2026-08-26T12:00:00Z'),
      notes: 'Delivered container to Vinod Fresh Market warehouse.'
    });

    // Event 5: Retailer Receipt (Discrepancy!)
    await SupplyChainEvent.create({
      batchId: 'TOM-001',
      eventType: 'RETAILER_RECEIPT',
      actorId: retailer._id,
      actorName: retailer.name,
      actorRole: 'Retailer',
      quantity: 480,
      location: 'Kondapur, Hyderabad',
      timestamp: new Date('2026-08-26T14:00:00Z'),
      notes: 'Received crates. 20kg weight loss recorded due to sorting damaged items.'
    });

    // Alert for Batch 1 Discrepancy
    await Alert.create({
      batchId: 'TOM-001',
      type: 'QUANTITY_MISMATCH',
      severity: 'warning',
      message: 'Quantity discrepancy detected at Retailer stage. Expected: 500kg, Received: 480kg. Difference: 20kg.'
    });


    console.log('Preloading Batch 2: MNG-002 (In Transit, pending delivery)...');
    const qrUrl2 = await QRCode.toDataURL(`http://localhost:5173/trace/MNG-002`);
    
    const batch2 = new Batch({
      batchId: 'MNG-002',
      product: 'Mango',
      quantity: 300,
      farmerId: farmer._id,
      harvestDate: new Date('2026-08-27T08:00:00.000Z'),
      currentStatus: 'IN_TRANSIT',
      qrUrl: qrUrl2,
      blockchainTxHash: '0x8b812efd812fe7489abde91652431bcdef7a6d81b8fa8a1d7fefc6c64bc25ee9',
      verificationStatus: 'Verified'
    });
    batch2.blockchainHash = computeBatchHash(batch2);
    await batch2.save();

    await SupplyChainEvent.create({
      batchId: 'MNG-002',
      eventType: 'HARVEST',
      actorId: farmer._id,
      actorName: farmer.name,
      actorRole: 'Farmer',
      quantity: 300,
      location: 'Kurnool, Andhra Pradesh',
      timestamp: new Date('2026-08-27T09:00:00Z'),
      notes: 'Harvested Banganapalli Mangoes.'
    });

    await SupplyChainEvent.create({
      batchId: 'MNG-002',
      eventType: 'BUYER_RECEIPT',
      actorId: buyer._id,
      actorName: buyer.name,
      actorRole: 'Buyer',
      quantity: 300,
      location: 'Kurnool Town, Andhra Pradesh',
      timestamp: new Date('2026-08-27T17:00:00Z'),
      notes: 'Received mango boxes. Inspected and approved.'
    });

    await SupplyChainEvent.create({
      batchId: 'MNG-002',
      eventType: 'TRANSIT_PICKUP',
      actorId: transporter._id,
      actorName: transporter.name,
      actorRole: 'Transporter',
      quantity: 300,
      location: 'Kurnool Town, Andhra Pradesh',
      vehicleNumber: 'TS 09 XY 5678',
      from: 'Kurnool',
      to: 'Secunderabad',
      timestamp: new Date('2026-08-28T09:30:00Z'),
      notes: 'Dispatched via TS 09 XY 5678.'
    });

    // Alert for Batch 2: Awaiting retailer receipt
    await Alert.create({
      batchId: 'MNG-002',
      type: 'AWAITING_CONFIRMATION',
      severity: 'normal',
      message: 'Action Required: Retailer receipt pending for Batch MNG-002'
    });


    console.log('Preloading Batch 3: RIC-003 (Created, awaiting buyer)...');
    const qrUrl3 = await QRCode.toDataURL(`http://localhost:5173/trace/RIC-003`);
    
    const batch3 = new Batch({
      batchId: 'RIC-003',
      product: 'Rice',
      quantity: 1000,
      farmerId: farmer._id,
      harvestDate: new Date('2026-08-29T10:00:00.000Z'),
      currentStatus: 'CREATED',
      qrUrl: qrUrl3,
      blockchainTxHash: '0xbf9c1081a2936279fdfa6f44d18fa8f8a1d7fefc6c64bc25e1abde91652431bc',
      verificationStatus: 'Verified'
    });
    batch3.blockchainHash = computeBatchHash(batch3);
    await batch3.save();

    await SupplyChainEvent.create({
      batchId: 'RIC-003',
      eventType: 'HARVEST',
      actorId: farmer._id,
      actorName: farmer.name,
      actorRole: 'Farmer',
      quantity: 1000,
      location: 'Kurnool, Andhra Pradesh',
      timestamp: new Date('2026-08-29T11:00:00Z'),
      notes: 'Harvested Sona Masuri Paddy rice.'
    });

    // Alert for Batch 3: Awaiting buyer confirmation
    await Alert.create({
      batchId: 'RIC-003',
      type: 'AWAITING_CONFIRMATION',
      severity: 'normal',
      message: 'Action Required: Buyer receipt confirmation pending for Batch RIC-003'
    });

    console.log('Database successfully seeded with demo data.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
}

seed();
