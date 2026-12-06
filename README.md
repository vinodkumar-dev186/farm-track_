🌱 FarmTrace

From Farm to Market. Verified at Every Step.

FarmTrace is a blockchain-backed agricultural supply-chain traceability platform that enables transparent tracking of agricultural products from farm to market.

Each product batch receives a unique Batch ID and QR code, while supply-chain events are recorded throughout the journey. Detailed records are maintained in MongoDB, and important batch information is anchored on a blockchain testnet to provide tamper-evident verification.

---

🚨 Problem

Agricultural products pass through multiple participants before reaching consumers:

Farmer → Buyer → Transporter → Retailer → Consumer

During this journey, information about the product's origin, quantity, ownership handovers, transportation, and destination can become fragmented or difficult to verify.

This creates:

- Limited supply-chain transparency
- Difficulty proving product origin
- Lack of visibility between supply-chain participants
- Quantity discrepancies
- Difficulty tracking product movement
- Reduced consumer trust

---

💡 Our Solution

FarmTrace creates a digital identity for every agricultural batch.

When a farmer creates a batch:

1. A unique Batch ID is generated.
2. A unique QR code is created.
3. The batch is recorded in the platform.
4. Supply-chain participants confirm each handover.
5. Quantity and movement are tracked at every stage.
6. Important batch information is hashed and anchored on blockchain.
7. Consumers can scan the QR code or enter the Batch ID.
8. The complete product journey is displayed through a visual timeline.

Core Flow

🌾 Farmer
    ↓
📦 Create Batch
    ↓
🔳 Generate QR
    ↓
🔐 Blockchain Proof
    ↓
🤝 Buyer Confirmation
    ↓
🚚 Transportation
    ↓
🏪 Retailer Confirmation
    ↓
👤 Consumer
    ↓
📱 Scan QR
    ↓
🔍 Verify Product Journey

---

✨ Key Features

🔳 QR-Based Traceability

Every batch receives a unique QR code linked to its public traceability page.

Consumers can:

- Scan the QR code
- Enter the Batch ID manually
- View the complete supply-chain journey

---

🔐 Blockchain-Backed Verification

FarmTrace uses blockchain as a proof layer.

Detailed supply-chain information is stored in MongoDB, while important batch information is hashed and recorded on a blockchain testnet.

This provides:

- Tamper-evident records
- Blockchain verification
- Transaction transparency
- Public transaction reference

«Blockchain verifies the integrity of recorded digital information. It does not physically verify the quality or authenticity of the agricultural product itself.»

---

📦 Batch Traceability

Each batch has its own:

- Batch ID
- Product
- Quantity
- Farmer
- Harvest date
- Current status
- Supply-chain events
- QR code
- Blockchain proof

---

🔗 Chain of Custody

Every important handover is recorded.

Farmer
  ↓
Buyer
  ↓
Transporter
  ↓
Retailer
  ↓
Consumer

Participants must confirm relevant handovers instead of the system automatically assuming that a transfer occurred.

---

📊 Quantity Tracking

FarmTrace tracks quantity across supply-chain stages.

Example:

Farmer       → 500 kg
Buyer        → 500 kg
Transport    → 500 kg
Retailer     → 480 kg

If the received quantity differs from the expected quantity, the system generates a discrepancy alert.

---

⚠️ Supply Chain Intelligence

FarmTrace provides basic intelligence through:

- Batch status
- Quantity movement
- Active shipments
- Completed batches
- Pending confirmations
- Delayed shipments
- Quantity discrepancies
- Supply-chain alerts
- Overall activity analytics

---

👥 User Roles

FarmTrace supports the following roles:

Role| Responsibility
🌾 Farmer| Create and manage agricultural batches
🤝 Buyer/Aggregator| Receive and confirm batches
🚚 Transporter| Manage transportation and delivery
🏪 Retailer/Market| Receive batches and manage inventory
👤 Consumer| Scan QR and view product journey
🛡️ Admin| Monitor users, batches, alerts, analytics and verification

A single organization can perform multiple supply-chain roles when required.

---

🌾 Supported Products

The platform supports multiple agricultural products, including:

- 🍅 Tomato
- 🥭 Mango
- 🌾 Rice
- 🥔 Potato
- 🌶️ Chilli
- 🧅 Onion

The system is designed so additional products can be added easily.

---

🧑‍💻 Technology Stack

Frontend

- React
- JavaScript
- Vite
- Tailwind CSS
- Lucide React

Backend

- Node.js
- Express.js

Database

- MongoDB
- Mongoose

Blockchain

- Solidity
- EVM-compatible testnet
- ethers.js

QR

- QR code generation
- Browser-based QR scanning

---

🏗️ Architecture

                    ┌─────────────────────┐
                    │     FarmTrace       │
                    │      Frontend       │
                    │ React + Tailwind    │
                    └──────────┬──────────┘
                               │
                               ↓
                    ┌─────────────────────┐
                    │     Express API     │
                    │      Node.js        │
                    └──────────┬──────────┘
                               │
                    ┌──────────┴──────────┐
                    ↓                     ↓
          ┌─────────────────┐   ┌──────────────────┐
          │    MongoDB      │   │    Blockchain    │
          │                 │   │                  │
          │ Detailed Data   │   │ Hash / Proof     │
          │ Batch Records   │   │ Transaction      │
          │ Events          │   │ Verification     │
          └─────────────────┘   └──────────────────┘
                    │
                    ↓
          ┌─────────────────────┐
          │ Consumer Trace Page │
          │ QR / Batch ID       │
          └─────────────────────┘

---

🔄 Product Lifecycle

A batch follows this lifecycle:

CREATED
   ↓
WITH BUYER
   ↓
IN TRANSIT
   ↓
AT RETAILER
   ↓
COMPLETED

The system does not automatically move a batch to the next stage.

The responsible participant must confirm the handover.

---

🔐 Blockchain Verification Flow

Batch + Journey Data
        ↓
Canonical Data
        ↓
Cryptographic Hash
        ↓
Smart Contract
        ↓
Blockchain Testnet
        ↓
Transaction Hash
        ↓
Stored with Batch
        ↓
Consumer Verification

During verification, FarmTrace recreates the relevant data hash and compares it with the blockchain record.

Possible states:

- ✅ Verified
- ⏳ Pending
- ⚠️ Not Verified
- ℹ️ Unavailable

---

📱 Consumer Experience

Consumers do not need to create an account.

They can:

Option 1

Scan the QR code.

Option 2

Enter the Batch ID manually.

The traceability page displays:

- Product
- Batch ID
- Current status
- Farm information
- Buyer
- Transportation
- Retailer
- Quantity at each stage
- Timestamps
- Locations
- Certification information
- Alerts/discrepancies
- Blockchain verification

The journey is presented using a visual timeline.

---

🧪 Demo Scenario

The primary demonstration uses a tomato batch.

Participants

Farmer: Kiran
Buyer: Pranay
Transporter: Lokesh
Retailer: Vinod

Example

Kiran's Farm
      ↓
Tomato Batch TOM-001
      ↓
500 kg
      ↓
Pranay Agro
      ↓
Lokesh Logistics
      ↓
Vinod Fresh Market
      ↓
Consumer scans QR

The consumer can then view the complete recorded journey and blockchain verification.

---

⚙️ Local Setup

Prerequisites

Install:

- Node.js
- npm
- MongoDB
- Git

For blockchain functionality, configure a supported EVM testnet and wallet for development.

---

1. Clone the Repository

git clone <YOUR_GITHUB_REPOSITORY_URL>

cd FarmTrace

---

2. Install Frontend Dependencies

cd frontend
npm install

---

3. Install Backend Dependencies

Open another terminal:

cd backend
npm install

---

4. Configure Environment Variables

Create ".env" files according to the ".env.example" files.

Example backend variables:

MONGODB_URI=
BLOCKCHAIN_RPC_URL=
PRIVATE_KEY=
CONTRACT_ADDRESS=
CHAIN_ID=

Never commit your real ".env" file or private keys to GitHub.

---

5. Start MongoDB

Make sure MongoDB is running locally or provide a valid MongoDB connection string.

---

6. Start Backend

cd backend
npm run dev

---

7. Start Frontend

Open another terminal:

cd frontend
npm run dev

Open the local URL displayed by Vite.

---

👤 Demo Users

The hackathon MVP uses predefined demo users.

User| Role
Kiran| Farmer
Pranay| Buyer
Lokesh| Transporter
Vinod| Retailer
FarmTrace Admin| Admin

Consumers can access product traceability without authentication.

---

🔒 Security Notes

The project follows basic security practices:

- Private keys are stored through environment variables.
- Secrets are not stored in frontend code.
- ".env" files are excluded from Git.
- API inputs are validated.
- Role-based access is implemented.
- Historical supply-chain events are preserved.
- Blockchain credentials are never exposed to consumers.

---

🚀 Future Enhancements

FarmTrace can be extended with:

- IoT temperature and humidity sensors
- GPS-based transportation tracking
- Government/certification database integration
- Digital certificate verification
- Multilingual farmer interface
- Batch splitting and transformation
- AI-powered supply-chain risk detection
- Predictive delay detection
- Advanced demand forecasting
- Integration with retailers and marketplaces
- Mobile application
- Production blockchain deployment

---

🎯 Hackathon MVP Focus

The core MVP focuses on one reliable end-to-end journey:

Farmer
  ↓
Create Batch
  ↓
Generate QR
  ↓
Blockchain Proof
  ↓
Buyer Confirmation
  ↓
Transport Update
  ↓
Retailer Confirmation
  ↓
Consumer QR Scan
  ↓
Complete Traceability
  ↓
Blockchain Verification

The objective is to demonstrate how digital traceability can improve transparency and trust across the agricultural supply chain.

---

📌 Project Status

Hackathon MVP

FarmTrace is currently developed as a working prototype demonstrating QR-based agricultural traceability, chain-of-custody tracking, supply-chain intelligence, and blockchain-backed record verification.

---

👨‍💻 Team

FarmTrace Team

Built for the Blockchain & Supply Chain Intelligence hackathon theme.

---

⭐ If you find this project useful

Consider giving the repository a ⭐ on GitHub.

FarmTrace
From Farm to Market. Verified at Every Step.