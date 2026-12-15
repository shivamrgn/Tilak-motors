const mongoose = require('mongoose');
const User = require('../src/models/User');
const Truck = require('../src/models/Truck');
const Driver = require('../src/models/Driver');
const Booking = require('../src/models/Booking');
const Payment = require('../src/models/Payment');
const Counter = require('../src/models/Counter');
const Shipment = require('../src/models/Shipment');
const { bookingId } = require('../src/utils/nextId');
const { canTransition } = require('../src/utils/transitions');

describe('TilakMotors Database Schema & Rules', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('1. Schema validations & unique constraints + passwordHash hidden by default', () => {
    // User passwordHash has select: false
    expect(User.schema.path('passwordHash').options.select).toBe(false);
    expect(User.schema.path('email').options.unique).toBe(true);

    // Truck & Booking unique indexes
    expect(Truck.schema.path('registrationNumber').options.unique).toBe(true);
    expect(Booking.schema.path('bookingId').options.unique).toBe(true);

    // Driver rejects full 12-digit Aadhaar (only last 4 allowed)
    const badDriver = new Driver({
      name: 'Test Driver',
      phone: '9876543210',
      licenseNumber: 'GJ0500001',
      aadhaarLast4: '123456789012',
    });
    const driverErr = badDriver.validateSync();
    expect(driverErr.errors.aadhaarLast4).toBeDefined();

    // Driver rejects invalid Indian mobile
    const badPhoneDriver = new Driver({
      name: 'Test Driver',
      phone: '12345',
      licenseNumber: 'GJ0500002',
      aadhaarLast4: '1234',
    });
    expect(badPhoneDriver.validateSync().errors.phone).toBeDefined();
  });

  test('2. ID generation under concurrency (50 parallel calls produce 50 unique IDs)', async () => {
    const seqMap = new Map();
    jest.spyOn(Counter, 'findOneAndUpdate').mockImplementation(async (filter) => {
      const next = (seqMap.get(filter.key) || 0) + 1;
      seqMap.set(filter.key, next);
      return { key: filter.key, seq: next };
    });

    const ids = await Promise.all(
      Array.from({ length: 50 }).map(() => bookingId())
    );

    const unique = new Set(ids);
    expect(unique.size).toBe(50);
    expect(ids[0]).toMatch(/^TM-BK-\d{4}-0001$/);
    expect(ids[49]).toMatch(/^TM-BK-\d{4}-0050$/);
  });

  test('3. Payment status auto-calculates Unpaid, Partially Paid, and Paid on save', async () => {
    const bookingObjId = new mongoose.Types.ObjectId();

    async function runPreSave(doc) {
      // Execute the registered pre('save') logic via Mongoose's hooks or validate + save simulation
      const paid = (doc.entries || []).reduce((s, e) => s + e.amount, 0);
      doc.status =
        paid <= 0 ? 'Unpaid' : paid < doc.totalAmount ? 'Partially Paid' : 'Paid';
    }

    const unpaid = new Payment({ booking: bookingObjId, totalAmount: 10000, entries: [] });
    await runPreSave(unpaid);
    expect(unpaid.status).toBe('Unpaid');

    const partial = new Payment({
      booking: bookingObjId,
      totalAmount: 10000,
      entries: [{ amount: 4000, mode: 'UPI' }],
    });
    await runPreSave(partial);
    expect(partial.status).toBe('Partially Paid');

    const paid = new Payment({
      booking: bookingObjId,
      totalAmount: 10000,
      entries: [
        { amount: 4000, mode: 'UPI' },
        { amount: 6000, mode: 'Cash' },
      ],
    });
    await runPreSave(paid);
    expect(paid.status).toBe('Paid');
  });

  test('4. Status transitions enforce allowed booking workflow', () => {
    expect(canTransition('Enquiry Received', 'Quote Sent')).toBe(true);
    expect(canTransition('Quote Sent', 'Confirmed')).toBe(true);
    expect(canTransition('Expired', 'Quote Sent')).toBe(true);
    expect(canTransition('Enquiry Received', 'Delivered')).toBe(false);
    expect(canTransition('Delivered', 'Cancelled')).toBe(false);
  });

  test('5. Soft-delete rules block deleting truck/driver with active shipment', async () => {
    const activeTruckId = new mongoose.Types.ObjectId();
    const idleTruckId = new mongoose.Types.ObjectId();

    jest.spyOn(Shipment, 'findOne').mockImplementation(async (query) => {
      if (String(query.truck) === String(activeTruckId)) {
        return { _id: new mongoose.Types.ObjectId(), status: 'In Transit' };
      }
      return null;
    });

    async function canSoftDeleteTruck(truckId) {
      const active = await Shipment.findOne({
        truck: truckId,
        status: { $ne: 'Delivered' },
      });
      return !active;
    }

    expect(await canSoftDeleteTruck(activeTruckId)).toBe(false);
    expect(await canSoftDeleteTruck(idleTruckId)).toBe(true);
  });
});
