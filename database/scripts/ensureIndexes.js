require('dotenv').config();
const { connectDB, disconnectDB } = require('../src/config/db');
const User = require('../src/models/User');
const Truck = require('../src/models/Truck');
const Driver = require('../src/models/Driver');
const Booking = require('../src/models/Booking');
const Quote = require('../src/models/Quote');
const Shipment = require('../src/models/Shipment');
const Payment = require('../src/models/Payment');
const RateCard = require('../src/models/RateCard');
const Notification = require('../src/models/Notification');
const AuditLog = require('../src/models/AuditLog');
const ContactMessage = require('../src/models/ContactMessage');
const Counter = require('../src/models/Counter');
const Customer = require('../src/models/Customer');

async function ensureIndexes() {
  await connectDB();
  const models = [
    User,
    Truck,
    Driver,
    Booking,
    Quote,
    Shipment,
    Payment,
    RateCard,
    Notification,
    AuditLog,
    ContactMessage,
    Counter,
    Customer,
  ];

  for (const model of models) {
    await model.syncIndexes();
    console.log(`Synced indexes for ${model.modelName}`);
  }

  await disconnectDB();
}

ensureIndexes().catch((err) => {
  console.error('Index sync failed:', err);
  process.exit(1);
});
