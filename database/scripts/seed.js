require('dotenv').config();
const bcrypt = require('bcryptjs');
const { connectDB, disconnectDB } = require('../src/config/db');
const User = require('../src/models/User');
const Truck = require('../src/models/Truck');
const Driver = require('../src/models/Driver');
const Booking = require('../src/models/Booking');
const Quote = require('../src/models/Quote');
const Shipment = require('../src/models/Shipment');
const Payment = require('../src/models/Payment');
const RateCard = require('../src/models/RateCard');
const Counter = require('../src/models/Counter');

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to run seed script when NODE_ENV=production!');
  process.exit(1);
}

const now = new Date();
const daysFromNow = (d) => new Date(now.getTime() + d * 86400000);

async function seed() {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Truck.deleteMany({}),
    Driver.deleteMany({}),
    Booking.deleteMany({}),
    Quote.deleteMany({}),
    Shipment.deleteMany({}),
    Payment.deleteMany({}),
    RateCard.deleteMany({}),
    Counter.deleteMany({}),
  ]);

  // 1. Users (2)
  const [adminHash, staffHash] = await Promise.all([
    bcrypt.hash('ChangeMe@123', 12),
    bcrypt.hash('Staff@1234', 12),
  ]);
  const [adminUser] = await User.insertMany([
    {
      name: 'Tilak Sharma',
      email: 'admin@tilakmotors.example',
      passwordHash: adminHash,
      role: 'admin',
      mustChangePassword: true,
    },
    {
      name: 'Suresh Verma',
      email: 'staff@tilakmotors.example',
      passwordHash: staffHash,
      role: 'staff',
      mustChangePassword: false,
    },
  ]);

  // 2. Trucks (12)
  const truckTemplates = [
    { type: 'Mini Truck', cap: 0.75, dim: { lengthFt: 7, widthFt: 4.5, heightFt: 4.5 }, own: 'Owned' },
    { type: 'Pickup', cap: 1.5, dim: { lengthFt: 8, widthFt: 5, heightFt: 5 }, own: 'Owned' },
    { type: 'LCV', cap: 4, dim: { lengthFt: 14, widthFt: 6, heightFt: 6 }, own: 'Attached' },
    { type: 'Open Body', cap: 7, dim: { lengthFt: 17, widthFt: 7, heightFt: 6 }, own: 'Owned' },
    { type: 'Container', cap: 10, dim: { lengthFt: 20, widthFt: 7.5, heightFt: 8 }, own: 'Attached' },
    { type: 'Trailer', cap: 18, dim: { lengthFt: 32, widthFt: 8, heightFt: 8 }, own: 'Attached' },
  ];

  const trucks = await Truck.insertMany(
    Array.from({ length: 12 }).map((_, i) => {
      const tpl = truckTemplates[i % truckTemplates.length];
      return {
        registrationNumber: `XX 00 AB ${1001 + i}`,
        type: tpl.type,
        makeModel: `Fleet Model ${2020 + (i % 5)}`,
        capacityTons: tpl.cap,
        dimensions: tpl.dim,
        ownership: tpl.own,
        owner: tpl.own === 'Attached' ? { name: `Partner ${i + 1}`, phone: `98111000${10 + i}` } : undefined,
        status: i === 2 || i === 5 ? 'Unavailable' : 'Available',
        documents: [
          { type: 'Insurance', expiryDate: daysFromNow(i === 0 ? 15 : 180) },
          { type: 'Permit', expiryDate: daysFromNow(220) },
        ],
        showOnWebsite: i < 10,
      };
    })
  );

  // 3. Drivers (8)
  const drivers = await Driver.insertMany([
    { name: 'Suresh Kumar', phone: '9000000001', licenseNumber: 'GJ0520180001', licenseType: 'HMV', licenseExpiry: daysFromNow(365), aadhaarLast4: '4321', status: 'Available' },
    { name: 'Mahesh Yadav', phone: '9000000002', licenseNumber: 'GJ0520170002', licenseType: 'HMV', licenseExpiry: daysFromNow(18), aadhaarLast4: '8765', status: 'On Trip', assignedTruck: trucks[2]._id },
    { name: 'Imran Khan', phone: '9000000003', licenseNumber: 'MH1220190003', licenseType: 'LMV-Transport', licenseExpiry: daysFromNow(400), aadhaarLast4: '1122', status: 'Available' },
    { name: 'Rajendra Singh', phone: '9000000004', licenseNumber: 'RJ1420160004', licenseType: 'HMV', licenseExpiry: daysFromNow(-10), aadhaarLast4: '3344', status: 'Off Duty' },
    { name: 'Raju Chauhan', phone: '9000000005', licenseNumber: 'GJ0120200005', licenseType: 'HMV', licenseExpiry: daysFromNow(500), aadhaarLast4: '5566', status: 'Available' },
    { name: 'Deepak Mishra', phone: '9000000006', licenseNumber: 'UP3220180006', licenseType: 'HMV', licenseExpiry: daysFromNow(250), aadhaarLast4: '7788', status: 'On Trip', assignedTruck: trucks[5]._id },
    { name: 'Manoj Tiwari', phone: '9000000007', licenseNumber: 'MP0920210007', licenseType: 'LMV-Transport', licenseExpiry: daysFromNow(600), aadhaarLast4: '9900', status: 'Available' },
    { name: 'Arjun Rathore', phone: '9000000008', licenseNumber: 'DL0120190008', licenseType: 'HMV', licenseExpiry: daysFromNow(320), aadhaarLast4: '2468', status: 'Available' },
  ]);

  // 4. RateCards (5)
  await RateCard.insertMany([
    { truckType: 'Mini Truck', ratePerKm: 14, minCharge: 1200, loadingCharge: 300, waitingPerHour: 150, gstPercent: 5 },
    { truckType: 'LCV', ratePerKm: 22, minCharge: 3500, loadingCharge: 800, waitingPerHour: 250, gstPercent: 5, routeRates: [{ fromCity: 'Ahmedabad', toCity: 'Pune', fixedPrice: 24000 }] },
    { truckType: 'Open Body', ratePerKm: 30, minCharge: 6000, loadingCharge: 1200, waitingPerHour: 350, gstPercent: 5 },
    { truckType: 'Container', ratePerKm: 38, minCharge: 9000, loadingCharge: 1500, waitingPerHour: 450, gstPercent: 5 },
    { truckType: 'Trailer', ratePerKm: 55, minCharge: 15000, loadingCharge: 2500, waitingPerHour: 600, gstPercent: 5 },
  ]);

  // 5. Bookings (20, covering all 10 statuses)
  const statuses = [
    'In Transit',
    'Enquiry Received',
    'Quote Sent',
    'Confirmed',
    'Truck Assigned',
    'Picked Up',
    'Delivered',
    'Rejected',
    'Cancelled',
    'Expired',
  ];

  const bookings = await Booking.insertMany(
    Array.from({ length: 20 }).map((_, i) => {
      const st = statuses[i % statuses.length];
      const mobile = `98765000${String(i + 1).padStart(2, '0')}`;
      const isTracked = ['Truck Assigned', 'Picked Up', 'In Transit', 'Delivered'].includes(st);
      return {
        bookingId: `TM-BK-2026-${String(i + 1).padStart(4, '0')}`,
        customer: {
          name: i === 0 ? 'Ramesh Patel' : `Customer ${i + 1}`,
          mobile,
          email: `customer${i + 1}@example.com`,
          type: i % 2 === 0 ? 'Individual' : 'Business',
          companyName: i % 2 === 1 ? `Company ${i + 1}` : undefined,
        },
        pickup: {
          state: 'Gujarat',
          city: 'Ahmedabad',
          address: `${12 + i}, Sample Society, Sample Road`,
          pincode: '380001',
          contactName: `Pickup ${i + 1}`,
          contactMobile: mobile,
        },
        delivery: {
          state: 'Maharashtra',
          city: 'Pune',
          address: `${45 + i}, Demo Industrial Estate`,
          pincode: '411001',
          contactName: `Delivery ${i + 1}`,
          contactMobile: mobile,
        },
        schedule: { pickupDate: daysFromNow((i % 5) + 1), timeSlot: 'Morning' },
        goods: {
          name: i === 0 ? 'Household furniture' : `Commercial Goods ${i + 1}`,
          category: i === 0 ? 'Furniture' : 'FMCG/Retail',
          weight: 1.2 + i * 0.3,
          unit: 'ton',
          packages: 25,
          loadType: 'FTL',
        },
        truckPreference: { type: 'LCV' },
        status: st,
        trackingId: isTracked ? `TRK2026${String(i + 1).padStart(3, '0')}` : undefined,
        consentGiven: true,
      };
    })
  );

  // 6. Quotes (10)
  const quoteStatuses = ['Accepted', 'Sent', 'Rejected', 'Expired'];
  await Quote.insertMany(
    Array.from({ length: 10 }).map((_, i) => ({
      quoteId: `TM-QT-2026-${String(i + 1).padStart(4, '0')}`,
      booking: bookings[i]._id,
      amount: 25000 + i * 1500,
      breakdown: [{ label: 'Base Freight', amount: 25000 + i * 1500 }],
      gstPercent: 5,
      validUntil: daysFromNow(i % 4 === 3 ? -1 : 3),
      status: quoteStatuses[i % quoteStatuses.length],
      createdBy: adminUser._id,
    }))
  );

  // 7. Shipments (6, TRK2026001 In Transit first)
  const tracked = bookings.filter((b) => b.trackingId).slice(0, 6);
  await Shipment.insertMany(
    tracked.map((b, i) => ({
      trackingId: b.trackingId,
      booking: b._id,
      truck: trucks[i % trucks.length]._id,
      driver: drivers[i % drivers.length]._id,
      status: i === 0 ? 'In Transit' : 'Truck Assigned',
      history: [
        { status: 'Booking Confirmed', note: 'Confirmed', by: adminUser._id },
        { status: i === 0 ? 'In Transit' : 'Truck Assigned', note: 'Dispatched', by: adminUser._id },
      ],
    }))
  );

  // 8. Payments (5)
  await Payment.insertMany([
    { booking: bookings[0]._id, totalAmount: 28500, entries: [{ amount: 10000, mode: 'UPI', reference: 'UPI001' }] },
    { booking: bookings[1]._id, totalAmount: 9800, entries: [{ amount: 9800, mode: 'Cash', reference: 'CASH02' }] },
    { booking: bookings[2]._id, totalAmount: 42000, entries: [] },
    { booking: bookings[3]._id, totalAmount: 18500, entries: [{ amount: 5000, mode: 'Bank Transfer', reference: 'NEFT04' }] },
    { booking: bookings[4]._id, totalAmount: 15000, entries: [{ amount: 15000, mode: 'Cheque', reference: 'CHQ05' }] },
  ]);

  const yr = now.getFullYear();
  await Counter.insertMany([
    { key: `booking-${yr}`, seq: 20 },
    { key: `quote-${yr}`, seq: 10 },
    { key: `tracking-${yr}`, seq: 20 },
  ]);

  console.log('Database seeded successfully (2 users, 12 trucks, 8 drivers, 5 ratecards, 20 bookings, 10 quotes, 6 shipments, 5 payments).');
  await disconnectDB();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
