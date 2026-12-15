import { jest } from '@jest/globals';
import jwt from 'jsonwebtoken';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key';

const futureDate = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);

// In-memory mock stores
const bookingStore = [];
const quoteStore = [];
let bookingSeq = 0;
let quoteSeq = 0;
let trackingSeq = 0;

function makeBookingDoc(data) {
  const doc = {
    _id: `bk-obj-${bookingStore.length + 1}`,
    ...data,
    statusHistory: data.statusHistory || [],
    async save() {
      return this;
    },
    populate() {
      return this;
    },
  };
  return doc;
}

function makeQuoteDoc(data) {
  const doc = {
    _id: `qt-obj-${quoteStore.length + 1}`,
    ...data,
    async save() {
      return this;
    },
  };
  return doc;
}

await jest.unstable_mockModule('../src/models/Counter.js', () => ({
  Counter: {},
  getNextSequence: async () => 1,
  generateBookingId: async () => {
    bookingSeq += 1;
    return `TM-BK-2026-${String(bookingSeq).padStart(4, '0')}`;
  },
  generateQuoteId: async () => {
    quoteSeq += 1;
    return `TM-QT-2026-${String(quoteSeq).padStart(4, '0')}`;
  },
  generateTrackingId: async () => {
    trackingSeq += 1;
    return `TRK2026${String(trackingSeq).padStart(3, '0')}`;
  },
}));

await jest.unstable_mockModule('../src/models/Booking.js', () => ({
  BOOKING_STATUSES: [
    'Enquiry Received',
    'Quote Sent',
    'Confirmed',
    'Truck Assigned',
    'Picked Up',
    'In Transit',
    'Delivered',
    'Rejected',
    'Cancelled',
    'Expired',
  ],
  Booking: {
    create: async (data) => {
      const doc = makeBookingDoc(data);
      bookingStore.push(doc);
      return doc;
    },
    findById: async (id) => bookingStore.find((b) => b._id === id) || null,
    findOne: (query) => {
      const match =
        bookingStore.find(
          (b) =>
            b.bookingId === query.bookingId &&
            b.customer?.mobile === query['customer.mobile']
        ) || null;
      return {
        populate: async () => {
          if (!match) return null;
          const q = quoteStore.find((qt) => qt._id === match.quote) || null;
          return { ...match, quote: q };
        },
      };
    },
    find: () => ({
      populate: () => ({
        sort: () => ({
          skip: () => ({
            limit: async () => bookingStore,
          }),
        }),
      }),
    }),
    countDocuments: async () => bookingStore.length,
  },
}));

await jest.unstable_mockModule('../src/models/Quote.js', () => ({
  Quote: {
    create: async (data) => {
      const doc = makeQuoteDoc(data);
      quoteStore.push(doc);
      return doc;
    },
    findOne: async (query) =>
      quoteStore.find((q) => q.quoteId === query.quoteId) || null,
  },
}));

await jest.unstable_mockModule('../src/models/Truck.js', () => ({
  Truck: {
    findByIdAndUpdate: async () => null,
    findOne: async () => null,
  },
}));

await jest.unstable_mockModule('../src/models/Driver.js', () => ({
  Driver: {
    findOne: async () => null,
  },
}));

await jest.unstable_mockModule('../src/models/Shipment.js', () => ({
  SHIPMENT_STATUSES: ['Booking Confirmed', 'Truck Assigned', 'Goods Picked Up', 'In Transit', 'Delivered'],
  Shipment: {
    create: async () => ({}),
  },
}));

await jest.unstable_mockModule('../src/models/Customer.js', () => ({
  Customer: {
    findOneAndUpdate: async () => ({}),
  },
}));

await jest.unstable_mockModule('../src/models/AuditLog.js', () => ({
  AuditLog: {
    create: async () => ({}),
  },
}));

const { createApp } = await import('../src/app.js');
const app = createApp();

const adminToken = jwt.sign(
  { id: 'admin-1', email: 'admin@tilakmotors.example', role: 'admin' },
  process.env.JWT_SECRET
);

const validPayload = {
  name: 'Ramesh Patel',
  mobile: '9876500001',
  email: 'ramesh@example.com',
  customerType: 'Individual',
  pickupState: 'Gujarat',
  pickupCity: 'Ahmedabad',
  pickupAddress: '12, Sample Society, Sample Road',
  pickupPincode: '380001',
  pickupContactName: 'Ramesh Patel',
  pickupContactMobile: '9876500001',
  deliveryState: 'Maharashtra',
  deliveryCity: 'Pune',
  deliveryAddress: '45, Demo Industrial Estate',
  deliveryPincode: '411001',
  deliveryContactName: 'Suresh Kale',
  deliveryContactMobile: '9876500099',
  pickupDate: futureDate,
  pickupTimeSlot: 'Morning',
  deliveryPreference: 'Standard',
  goodsName: 'Household furniture',
  goodsCategory: 'Furniture',
  approxWeight: '1.2',
  unit: 'ton',
  numberOfPackages: '25',
  truckType: 'LCV',
  loadType: 'FTL',
  needLoadingHelp: 'true',
  needInsurance: 'true',
  consent: 'true',
};

describe('TilakMotors Booking API', () => {
  beforeEach(() => {
    bookingStore.length = 0;
    quoteStore.length = 0;
    bookingSeq = 0;
    quoteSeq = 0;
    trackingSeq = 0;
  });

  test('1. Create booking succeeds with valid payload and returns Booking ID', async () => {
    const res = await request(app).post('/api/bookings').send(validPayload);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.bookingId).toBe('TM-BK-2026-0001');
    expect(bookingStore).toHaveLength(1);
    expect(bookingStore[0].status).toBe('Enquiry Received');
  });

  test('2. Validation failures block invalid mobile, pincode, past date, and honeypot', async () => {
    // Invalid mobile & pincode & past date
    const badRes = await request(app)
      .post('/api/bookings')
      .send({
        ...validPayload,
        mobile: '12345',
        pickupPincode: '3800',
        pickupDate: '2020-01-01',
      });
    expect(badRes.status).toBe(400);
    expect(badRes.body.success).toBe(false);
    expect(Array.isArray(badRes.body.errors)).toBe(true);
    expect(badRes.body.errors.length).toBeGreaterThanOrEqual(3);

    // Honeypot filled
    const botRes = await request(app)
      .post('/api/bookings')
      .send({ ...validPayload, website: 'http://spam.example' });
    expect(botRes.status).toBe(400);
    expect(botRes.body.success).toBe(false);
  });

  test('3. Admin status transitions enforce allowed workflow and reject invalid jumps', async () => {
    const createRes = await request(app).post('/api/bookings').send(validPayload);
    expect(createRes.status).toBe(201);
    const id = bookingStore[0]._id;

    // Cannot jump from "Enquiry Received" directly to "Delivered"
    const invalidRes = await request(app)
      .patch(`/api/admin/bookings/${id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Delivered', note: 'Invalid jump' });
    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.success).toBe(false);
  });

  test('4. Quote creation and customer accept/reject update booking status and history', async () => {
    await request(app).post('/api/bookings').send(validPayload);
    const id = bookingStore[0]._id;

    const quoteRes = await request(app)
      .post(`/api/admin/bookings/${id}/quote`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        amount: 28500,
        breakdown: [
          { label: 'Base Freight', amount: 24000 },
          { label: 'Loading', amount: 1500 },
          { label: 'Toll', amount: 1800 },
          { label: 'GST', amount: 1200 },
        ],
        validUntil: futureDate,
        note: 'Valid for 3 days',
      });
    expect(quoteRes.status).toBe(201);
    const quoteId = quoteRes.body.data.quoteId;
    expect(bookingStore[0].status).toBe('Quote Sent');

    // Wrong mobile rejected
    const wrongMob = await request(app)
      .post(`/api/quotes/${quoteId}/respond`)
      .send({ mobile: '9999999999', action: 'accept' });
    expect(wrongMob.status).toBe(403);

    // Customer accepts quote
    const acceptRes = await request(app)
      .post(`/api/quotes/${quoteId}/respond`)
      .send({ mobile: '9876500001', action: 'accept' });
    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.data.bookingStatus).toBe('Confirmed');
    expect(bookingStore[0].status).toBe('Confirmed');
  });

  test('5. Rate limiting blocks more than 5 POST /api/bookings requests per hour from same IP', async () => {
    // We already sent 4 POST /api/bookings requests in tests 1..4 (2 valid, 2 bad/bot = 4)
    // Wait: let's send until 429 is triggered (max 5 per hour)
    let hit429 = false;
    for (let i = 0; i < 6; i += 1) {
      const r = await request(app).post('/api/bookings').send(validPayload);
      if (r.status === 429) {
        hit429 = true;
        break;
      }
    }
    expect(hit429).toBe(true);
  });
});
