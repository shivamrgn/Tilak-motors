import { jest } from '@jest/globals';
import bcrypt from 'bcryptjs';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-admin-secret';
process.env.JWT_REFRESH_SECRET = 'test-admin-refresh-secret';

const ownerPasswordHash = await bcrypt.hash('ChangeMe@123', 10);
const staffPasswordHash = await bcrypt.hash('Staff@1234', 10);

const users = [
  {
    _id: 'usr-owner',
    name: 'Tilak Owner',
    email: 'admin@tilakmotors.example',
    passwordHash: ownerPasswordHash,
    role: 'admin',
    isActive: true,
    mustChangePassword: true,
    failedAttempts: 0,
    lockUntil: null,
    async save() {
      return this;
    },
    toSafeJSON() {
      const { passwordHash: _p, ...rest } = this;
      return rest;
    },
  },
  {
    _id: 'usr-staff',
    name: 'Staff User',
    email: 'staff@tilakmotors.example',
    passwordHash: staffPasswordHash,
    role: 'staff',
    isActive: true,
    mustChangePassword: false,
    failedAttempts: 0,
    lockUntil: null,
    async save() {
      return this;
    },
    toSafeJSON() {
      const { passwordHash: _p, ...rest } = this;
      return rest;
    },
  },
];

const trucks = [
  {
    _id: 'trk-avail',
    registrationNumber: 'GJ 05 TM 1001',
    type: 'LCV',
    status: 'Available',
    isDeleted: false,
    documents: {},
    async save() {
      return this;
    },
  },
  {
    _id: 'trk-busy',
    registrationNumber: 'GJ 05 TM 1002',
    type: 'LCV',
    status: 'On Trip',
    isDeleted: false,
    documents: {},
    async save() {
      return this;
    },
  },
];

const drivers = [
  {
    _id: 'drv-avail',
    name: 'Suresh Kumar',
    phone: '9000000001',
    status: 'Available',
    isDeleted: false,
    assignedTruck: null,
    async save() {
      return this;
    },
  },
  {
    _id: 'drv-busy',
    name: 'Mahesh Yadav',
    phone: '9000000002',
    status: 'On Trip',
    isDeleted: false,
    assignedTruck: 'trk-busy',
    async save() {
      return this;
    },
  },
];

const bookings = [
  {
    _id: 'bk-1',
    bookingId: 'TM-BK-2026-0001',
    customer: { name: 'Ramesh', mobile: '9876500001', email: 'r@example.com' },
    pickup: { city: 'Ahmedabad' },
    delivery: { city: 'Pune' },
    status: 'Confirmed',
    statusHistory: [],
    createdAt: new Date(),
    async save() {
      return this;
    },
  },
];

const shipments = [];

await jest.unstable_mockModule('../src/models/User.js', () => ({
  User: {
    findOne: async (q) =>
      users.find(
        (u) =>
          (q.email && u.email === q.email) ||
          (q.resetPasswordToken && u.resetPasswordToken === q.resetPasswordToken)
      ) || null,
    findById: async (id) => users.find((u) => u._id === id) || null,
    find: () => ({ select: () => ({ sort: async () => users.map((u) => u.toSafeJSON()) }) }),
  },
}));

await jest.unstable_mockModule('../src/models/Truck.js', () => ({
  Truck: {
    findOne: async (q) =>
      trucks.find((t) => t._id === q._id && t.isDeleted === false) || null,
    find: async () => trucks,
    countDocuments: async (q) =>
      trucks.filter((t) => (q.status ? t.status === q.status : true)).length,
    findByIdAndUpdate: async (id, upd) => {
      const t = trucks.find((x) => x._id === id);
      if (t) Object.assign(t, upd);
      return t || null;
    },
  },
}));

await jest.unstable_mockModule('../src/models/Driver.js', () => ({
  Driver: {
    findOne: async (q) =>
      drivers.find((d) => d._id === q._id && d.isDeleted === false) || null,
    findByIdAndUpdate: async (id, upd) => {
      const d = drivers.find((x) => x._id === id);
      if (d) Object.assign(d, upd);
      return d || null;
    },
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
    findById: async (id) => bookings.find((b) => b._id === id) || null,
    find: () => ({ sort: () => ({ limit: async () => bookings }) }),
    countDocuments: async () => bookings.length,
    aggregate: async () => [],
  },
}));

await jest.unstable_mockModule('../src/models/Shipment.js', () => ({
  SHIPMENT_STATUSES: [
    'Booking Confirmed',
    'Truck Assigned',
    'Goods Picked Up',
    'In Transit',
    'Delivered',
  ],
  Shipment: {
    create: async (data) => {
      const doc = {
        _id: `shp-${shipments.length + 1}`,
        ...data,
        async save() {
          return this;
        },
      };
      shipments.push(doc);
      return doc;
    },
    findById: async (id) => shipments.find((s) => s._id === id) || null,
    countDocuments: async () => shipments.length,
  },
}));

await jest.unstable_mockModule('../src/models/Quote.js', () => ({
  Quote: {
    find: () => ({ populate: () => ({ limit: async () => [] }) }),
  },
}));

await jest.unstable_mockModule('../src/models/Payment.js', () => ({
  Payment: {
    aggregate: async () => [{ _id: new Date().toISOString().slice(0, 7), revenue: 28500, billed: 28500 }],
  },
}));

await jest.unstable_mockModule('../src/models/RateCard.js', () => ({
  RateCard: {
    find: () => ({ sort: async () => [] }),
  },
}));

await jest.unstable_mockModule('../src/models/AuditLog.js', () => ({
  AuditLog: { create: async () => ({}) },
}));

await jest.unstable_mockModule('../src/models/Counter.js', () => ({
  Counter: {},
  getNextSequence: async () => 1,
  generateBookingId: async () => 'TM-BK-2026-0099',
  generateQuoteId: async () => 'TM-QT-2026-0099',
  generateTrackingId: async () => 'TRK2026099',
}));

const { createApp } = await import('../src/app.js');
const app = createApp();

describe('TilakMotors Admin Dashboard API', () => {
  let ownerToken = '';
  let staffToken = '';

  test('1. Auth: login, refresh cookie, and lockout after 5 failed attempts', async () => {
    const ownerRes = await request(app)
      .post('/api/admin/auth/login')
      .send({ email: 'admin@tilakmotors.example', password: 'ChangeMe@123' });

    expect(ownerRes.status).toBe(200);
    expect(ownerRes.body.data.accessToken).toBeTruthy();
    expect(ownerRes.body.data.user.passwordHash).toBeUndefined();
    expect(ownerRes.body.data.user.mustChangePassword).toBe(true);
    ownerToken = ownerRes.body.data.accessToken;

    const cookies = ownerRes.headers['set-cookie'];
    expect(cookies).toBeDefined();

    // Refresh token flow
    const refreshRes = await request(app)
      .post('/api/admin/auth/refresh')
      .set('Cookie', cookies);
    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.data.accessToken).toBeTruthy();

    // Staff login
    const staffRes = await request(app)
      .post('/api/admin/auth/login')
      .send({ email: 'staff@tilakmotors.example', password: 'Staff@1234' });
    expect(staffRes.status).toBe(200);
    staffToken = staffRes.body.data.accessToken;

    // 5 failed attempts lock staff account
    for (let i = 0; i < 5; i += 1) {
      await request(app)
        .post('/api/admin/auth/login')
        .send({ email: 'staff@tilakmotors.example', password: 'WrongPassword' });
    }
    const lockedRes = await request(app)
      .post('/api/admin/auth/login')
      .send({ email: 'staff@tilakmotors.example', password: 'Staff@1234' });
    expect(lockedRes.status).toBe(423);
  });

  test('2. Role guards: Staff gets 403 on Pricing, Reports, Settings, and Delete Truck', async () => {
    const endpoints = [
      ['get', '/api/admin/pricing'],
      ['get', '/api/admin/reports/summary'],
      ['get', '/api/admin/settings'],
      ['get', '/api/admin/users'],
      ['delete', '/api/admin/trucks/trk-avail'],
    ];

    for (const [method, url] of endpoints) {
      const res = await request(app)
        [method](url)
        .set('Authorization', `Bearer ${staffToken}`);
      expect(res.status).toBe(403);
    }

    const ownerPricing = await request(app)
      .get('/api/admin/pricing')
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(ownerPricing.status).toBe(200);
  });

  test('3. Dashboard stats hides revenue from Staff and returns it for Owner', async () => {
    const staffDash = await request(app)
      .get('/api/admin/dashboard/stats')
      .set('Authorization', `Bearer ${staffToken}`);
    expect(staffDash.status).toBe(200);
    expect(staffDash.body.data.kpis.revenueThisMonth).toBeNull();

    const ownerDash = await request(app)
      .get('/api/admin/dashboard/stats')
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(ownerDash.status).toBe(200);
    expect(typeof ownerDash.body.data.kpis.revenueThisMonth).toBe('number');
  });

  test('4. Double-assignment prevention blocks On Trip truck or driver', async () => {
    const busyTruckRes = await request(app)
      .patch('/api/admin/bookings/bk-1/assign')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ truckId: 'trk-busy', driverId: 'drv-avail' });
    expect(busyTruckRes.status).toBe(400);

    const busyDriverRes = await request(app)
      .patch('/api/admin/bookings/bk-1/assign')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ truckId: 'trk-avail', driverId: 'drv-busy' });
    expect(busyDriverRes.status).toBe(400);

    // Valid assignment succeeds and creates shipment
    const okRes = await request(app)
      .patch('/api/admin/bookings/bk-1/assign')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ truckId: 'trk-avail', driverId: 'drv-avail' });
    expect(okRes.status).toBe(200);
    expect(okRes.body.data.trackingId).toBe('TRK2026099');
    expect(trucks[0].status).toBe('On Trip');
    expect(drivers[0].status).toBe('On Trip');
  });

  test('5. Shipment status transitions enforce sequence, receiverName on Delivered, and release Truck/Driver', async () => {
    const shpId = shipments[0]._id;

    // Invalid jump: Truck Assigned -> Delivered
    const badJump = await request(app)
      .patch(`/api/admin/shipments/${shpId}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ status: 'Delivered', receiverName: 'Ramesh' });
    expect(badJump.status).toBe(400);

    // Valid sequence: Truck Assigned -> Goods Picked Up -> In Transit -> Delivered
    const s1 = await request(app)
      .patch(`/api/admin/shipments/${shpId}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ status: 'Goods Picked Up', location: 'Ahmedabad' });
    expect(s1.status).toBe(200);

    const s2 = await request(app)
      .patch(`/api/admin/shipments/${shpId}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ status: 'In Transit', location: 'Surat NH48' });
    expect(s2.status).toBe(200);

    // Delivered without receiverName fails
    const missingReceiver = await request(app)
      .patch(`/api/admin/shipments/${shpId}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ status: 'Delivered' });
    expect(missingReceiver.status).toBe(400);

    const s3 = await request(app)
      .patch(`/api/admin/shipments/${shpId}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ status: 'Delivered', receiverName: 'Suresh Kale', location: 'Pune' });
    expect(s3.status).toBe(200);
    expect(trucks[0].status).toBe('Available');
    expect(drivers[0].status).toBe('Available');
  });
});
