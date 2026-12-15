import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Truck } from '../models/Truck.js';
import { Driver } from '../models/Driver.js';
import { Booking } from '../models/Booking.js';
import { Quote } from '../models/Quote.js';
import { Shipment } from '../models/Shipment.js';
import { Payment } from '../models/Payment.js';
import { RateCard } from '../models/RateCard.js';
import { Customer } from '../models/Customer.js';
import { Counter } from '../models/Counter.js';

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
    Customer.deleteMany({}),
    Counter.deleteMany({}),
  ]);

  // 1. Users (1 Owner, 1 Staff)
  const [ownerHash, staffHash] = await Promise.all([
    bcrypt.hash('ChangeMe@123', 12),
    bcrypt.hash('Staff@1234', 12),
  ]);

  await User.insertMany([
    {
      name: 'Tilak Sharma (Owner)',
      email: 'admin@tilakmotors.example',
      passwordHash: ownerHash,
      role: 'admin',
      isActive: true,
      mustChangePassword: true,
    },
    {
      name: 'Suresh Verma (Staff)',
      email: 'staff@tilakmotors.example',
      passwordHash: staffHash,
      role: 'staff',
      isActive: true,
      mustChangePassword: false,
    },
  ]);

  // 2. Trucks (12)
  const truckTypes = [
    { type: 'Mini Truck (Tata Ace)', cap: 0.75, dim: { lengthFt: 7, widthFt: 4.5, heightFt: 4.5 }, own: 'Owned' },
    { type: 'Pickup (Mahindra Bolero)', cap: 1.5, dim: { lengthFt: 8, widthFt: 5, heightFt: 5 }, own: 'Owned' },
    { type: 'LCV (Eicher 14ft)', cap: 4, dim: { lengthFt: 14, widthFt: 6, heightFt: 6 }, own: 'Attached' },
    { type: 'Open Body Truck 17ft', cap: 7, dim: { lengthFt: 17, widthFt: 7, heightFt: 6 }, own: 'Owned' },
    { type: 'Container 20ft', cap: 10, dim: { lengthFt: 20, widthFt: 7.5, heightFt: 8 }, own: 'Attached' },
    { type: 'Trailer 32ft', cap: 18, dim: { lengthFt: 32, widthFt: 8, heightFt: 8 }, own: 'Attached' },
  ];

  const trucks = await Truck.insertMany(
    Array.from({ length: 12 }).map((_, i) => {
      const tpl = truckTypes[i % truckTypes.length];
      return {
        registrationNumber: `GJ 05 TM ${1001 + i}`,
        type: tpl.type,
        makeModel: `Model ${2020 + (i % 5)}`,
        capacityTons: tpl.cap,
        dimensions: tpl.dim,
        ownership: tpl.own,
        ownerName: tpl.own === 'Attached' ? `Partner ${i + 1}` : '',
        ownerPhone: tpl.own === 'Attached' ? `98111000${10 + i}` : '',
        status: i === 2 || i === 5 ? 'On Trip' : i === 10 ? 'Maintenance' : 'Available',
        showOnWebsite: i < 10,
        documents: {
          insurance: { expiryDate: daysFromNow(i === 0 ? 15 : i === 1 ? -5 : 180) },
          permit: { expiryDate: daysFromNow(i === 3 ? 20 : 240) },
          fitness: { expiryDate: daysFromNow(300) },
          puc: { expiryDate: daysFromNow(90) },
        },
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

  // 4. Rate Cards (5)
  await RateCard.insertMany([
    { truckType: 'Mini Truck', baseRatePerKm: 14, minCharge: 1200, loadingCharge: 300, waitingChargePerHour: 150, gstPercent: 5 },
    { truckType: 'LCV', baseRatePerKm: 22, minCharge: 3500, loadingCharge: 800, waitingChargePerHour: 250, gstPercent: 5, routeRates: [{ fromCity: 'Ahmedabad', toCity: 'Pune', fixedPrice: 24000 }] },
    { truckType: 'Open Body 17ft', baseRatePerKm: 30, minCharge: 6000, loadingCharge: 1200, waitingChargePerHour: 350, gstPercent: 5 },
    { truckType: 'Container 20ft', baseRatePerKm: 38, minCharge: 9000, loadingCharge: 1500, waitingChargePerHour: 450, gstPercent: 5 },
    { truckType: 'Trailer 32ft', baseRatePerKm: 55, minCharge: 15000, loadingCharge: 2500, waitingChargePerHour: 600, gstPercent: 5 },
  ]);

  // 5. Bookings (20 across varied statuses)
  const statusList = [
    'Truck Assigned',
    'Enquiry Received',
    'Quote Sent',
    'Confirmed',
    'Picked Up',
    'In Transit',
    'Delivered',
    'Cancelled',
  ];
  const cities = [
    ['Ahmedabad', 'Gujarat', '380001', 'Pune', 'Maharashtra', '411001'],
    ['Surat', 'Gujarat', '395002', 'Mumbai', 'Maharashtra', '400001'],
    ['Delhi', 'Delhi', '110020', 'Jaipur', 'Rajasthan', '302013'],
    ['Bengaluru', 'Karnataka', '560058', 'Chennai', 'Tamil Nadu', '600058'],
    ['Indore', 'Madhya Pradesh', '452010', 'Hyderabad', 'Telangana', '500055'],
  ];

  const bookingsToInsert = Array.from({ length: 20 }).map((_, i) => {
    const st = statusList[i % statusList.length];
    const route = cities[i % cities.length];
    const num = String(i + 1).padStart(4, '0');
    const mobile = `98765000${String(i + 1).padStart(2, '0')}`;
    const hasTracking = ['Truck Assigned', 'Picked Up', 'In Transit', 'Delivered'].includes(st);

    return {
      bookingId: `TM-BK-2026-${num}`,
      customer: {
        name: i === 0 ? 'Ramesh Patel' : `Customer ${i + 1}`,
        mobile,
        email: `customer${i + 1}@example.com`,
        type: i % 2 === 0 ? 'Individual' : 'Business',
        companyName: i % 2 === 1 ? `Enterprise ${i + 1} Pvt Ltd` : '',
      },
      pickup: {
        state: route[1],
        city: route[0],
        address: `${10 + i}, Industrial Estate Road`,
        pincode: route[2],
        contactName: `Contact ${i + 1}`,
        contactMobile: mobile,
      },
      delivery: {
        state: route[4],
        city: route[3],
        address: `${40 + i}, Logistics Park`,
        pincode: route[5],
        contactName: `Receiver ${i + 1}`,
        contactMobile: mobile,
      },
      schedule: {
        pickupDate: daysFromNow((i % 7) + 1),
        timeSlot: 'Morning',
        deliveryPreference: i % 3 === 0 ? 'Urgent' : 'Standard',
      },
      goods: {
        name: i === 0 ? 'Household furniture' : `Commercial Cargo #${i + 1}`,
        category: i === 0 ? 'Furniture' : 'FMCG/Retail',
        weight: 1.2 + i * 0.5,
        unit: 'ton',
        packages: 15 + i,
        loadType: i % 4 === 0 ? 'PTL' : 'FTL',
      },
      truckPreference: { type: 'LCV' },
      status: st,
      trackingId: hasTracking ? `TRK2026${String(i + 1).padStart(3, '0')}` : null,
      statusHistory: [{ status: st, note: 'Seeded entry', by: 'seed', at: daysFromNow(-(i % 10)) }],
      createdAt: daysFromNow(-(i % 15)),
    };
  });

  const insertedBookings = await Booking.insertMany(bookingsToInsert);

  // Customers
  await Customer.insertMany(
    insertedBookings.map((b) => ({
      name: b.customer.name,
      mobile: b.customer.mobile,
      email: b.customer.email,
      type: b.customer.type,
      companyName: b.customer.companyName,
      tags: b.customer.type === 'Business' ? ['Corporate'] : ['Regular'],
    }))
  );

  // Quote for first booking
  const q1 = await Quote.create({
    quoteId: 'TM-QT-2026-0001',
    booking: insertedBookings[0]._id,
    amount: 28500,
    breakdown: [
      { label: 'Base Freight', amount: 24000 },
      { label: 'Loading', amount: 1500 },
      { label: 'Toll', amount: 1800 },
      { label: 'GST', amount: 1200 },
    ],
    validUntil: daysFromNow(3),
    note: 'Includes tarpaulin cover',
    status: 'Accepted',
  });
  await Booking.findByIdAndUpdate(insertedBookings[0]._id, { quote: q1._id });

  // 6. Shipments (6)
  const trackedBookings = insertedBookings.filter((b) => b.trackingId).slice(0, 6);
  await Shipment.insertMany(
    trackedBookings.map((b, idx) => ({
      trackingId: b.trackingId,
      booking: b._id,
      truck: trucks[idx % trucks.length]._id,
      driver: drivers[idx % drivers.length]._id,
      status: idx === 0 ? 'In Transit' : idx === 5 ? 'Delivered' : 'Truck Assigned',
      history: [
        { status: 'Booking Confirmed', note: 'Confirmed', at: daysFromNow(-3) },
        { status: 'Truck Assigned', note: 'Truck & driver assigned', at: daysFromNow(-2) },
      ],
    }))
  );

  // 7. Sample Payments (3)
  await Payment.insertMany([
    {
      booking: insertedBookings[0]._id,
      bookingIdStr: insertedBookings[0].bookingId,
      customerName: insertedBookings[0].customer.name,
      totalAmount: 28500,
      advanceReceived: 10000,
      paymentMode: 'UPI',
      referenceNumber: 'UPI44229911',
    },
    {
      booking: insertedBookings[1]._id,
      bookingIdStr: insertedBookings[1].bookingId,
      customerName: insertedBookings[1].customer.name,
      totalAmount: 9800,
      advanceReceived: 9800,
      paymentMode: 'Cash',
      referenceNumber: 'CASH-002',
    },
    {
      booking: insertedBookings[2]._id,
      bookingIdStr: insertedBookings[2].bookingId,
      customerName: insertedBookings[2].customer.name,
      totalAmount: 42000,
      advanceReceived: 0,
      paymentMode: '-',
    },
  ]);

  const year = now.getFullYear();
  await Counter.insertMany([
    { _id: `booking-${year}`, seq: 20 },
    { _id: `quote-${year}`, seq: 1 },
    { _id: `tracking-${year}`, seq: 20 },
  ]);

  console.log('Seeded Admin Dashboard data: 2 users, 12 trucks, 8 drivers, 20 bookings, 6 shipments, 3 payments, 5 rate cards.');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
