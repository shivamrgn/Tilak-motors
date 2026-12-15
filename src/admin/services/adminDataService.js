import { adminAxios, withAdminFallback } from './adminApi';
import { mockAdminState } from '../mocks/adminMockData';

export const ALLOWED_BOOKING_TRANSITIONS = {
  'Enquiry Received': ['Quote Sent', 'Rejected', 'Cancelled'],
  'Quote Sent': ['Confirmed', 'Rejected', 'Cancelled', 'Expired'],
  Confirmed: ['Truck Assigned', 'Cancelled'],
  'Truck Assigned': ['Picked Up', 'Cancelled'],
  'Picked Up': ['In Transit'],
  'In Transit': ['Delivered'],
  Delivered: [],
  Rejected: [],
  Cancelled: [],
  Expired: [],
};

// DASHBOARD
export function fetchDashboardStats(isOwner) {
  return withAdminFallback(
    async () => (await adminAxios.get('/admin/dashboard/stats')).data.data,
    async () => {
      const bks = mockAdminState.bookings;
      const now = new Date();
      const in24h = new Date(now.getTime() + 24 * 3600000);
      const in30d = new Date(now.getTime() + 30 * 86400000);
      const statusCounts = {};
      bks.forEach((b) => {
        statusCounts[b.status] = (statusCounts[b.status] || 0) + 1;
      });
      const expiringDocs = [];
      mockAdminState.trucks.forEach((t) => {
        Object.entries(t.documents || {}).forEach(([docType, meta]) => {
          if (meta?.expiryDate && new Date(meta.expiryDate) <= in30d) {
            expiringDocs.push({
              truckId: t._id,
              registrationNumber: t.registrationNumber,
              docType: docType.toUpperCase(),
              expiryDate: meta.expiryDate,
              expired: new Date(meta.expiryDate) < now,
            });
          }
        });
      });

      return {
        kpis: {
          newToday: bks.filter((b) => b.status === 'Enquiry Received').length,
          pendingQuotes: bks.filter((b) => b.status === 'Enquiry Received').length,
          activeShipments: mockAdminState.shipments.filter((s) => s.status !== 'Delivered').length,
          deliveredMonth: bks.filter((b) => b.status === 'Delivered').length,
          revenueThisMonth: isOwner
            ? mockAdminState.payments.reduce((acc, p) => acc + (p.advanceReceived || 0), 0)
            : null,
          trucksAvailable: mockAdminState.trucks.filter((t) => t.status === 'Available').length,
          trucksOnTrip: mockAdminState.trucks.filter((t) => t.status === 'On Trip').length,
        },
        charts: {
          bookingsPerDay: [
            { date: 'Day 1', bookings: 2 },
            { date: 'Day 5', bookings: 4 },
            { date: 'Day 10', bookings: 3 },
            { date: 'Day 15', bookings: 6 },
            { date: 'Day 20', bookings: 5 },
            { date: 'Day 25', bookings: 7 },
            { date: 'Day 30', bookings: 4 },
          ],
          revenuePerMonth: isOwner
            ? [
                { month: 'Jul', revenue: 145000 },
                { month: 'Aug', revenue: 182000 },
                { month: 'Sep', revenue: 168000 },
                { month: 'Oct', revenue: 215000 },
                { month: 'Nov', revenue: 240000 },
                { month: 'Dec', revenue: 198000 },
              ]
            : [],
          bookingsByStatus: Object.entries(statusCounts).map(([status, count]) => ({
            status,
            count,
          })),
          topRoutes: [
            { route: 'Ahmedabad → Pune', count: 8 },
            { route: 'Surat → Kolkata', count: 6 },
            { route: 'New Delhi → Mumbai', count: 5 },
            { route: 'Jaipur → Hyderabad', count: 4 },
            { route: 'Bengaluru → Chennai', count: 3 },
          ],
        },
        lists: {
          latestEnquiries: bks.filter((b) => b.status === 'Enquiry Received').slice(0, 5),
          expiringQuotes: mockAdminState.quotes.filter(
            (q) => q.status === 'Sent' && new Date(q.validUntil) <= in24h
          ),
          expiringDocs,
        },
      };
    }
  );
}

// BOOKINGS
export function fetchAdminBookings(params = {}) {
  return withAdminFallback(
    async () => (await adminAxios.get('/admin/bookings', { params })).data,
    async () => {
      let list = [...mockAdminState.bookings];
      if (params.status) list = list.filter((b) => b.status === params.status);
      if (params.search) {
        const q = params.search.toLowerCase();
        list = list.filter(
          (b) =>
            b.bookingId.toLowerCase().includes(q) ||
            b.customer.name.toLowerCase().includes(q) ||
            b.customer.mobile.includes(q) ||
            b.pickup.city.toLowerCase().includes(q) ||
            b.delivery.city.toLowerCase().includes(q)
        );
      }
      return {
        success: true,
        data: list,
        pagination: { page: 1, limit: 20, total: list.length },
      };
    }
  );
}

export function fetchAdminBookingById(id) {
  return withAdminFallback(
    async () => (await adminAxios.get(`/admin/bookings/${id}`)).data.data,
    async () => mockAdminState.bookings.find((b) => b._id === id) || null
  );
}

export function updateBookingStatusApi(id, payload) {
  return withAdminFallback(
    async () => (await adminAxios.patch(`/admin/bookings/${id}/status`, payload)).data.data,
    async () => {
      const b = mockAdminState.bookings.find((x) => x._id === id);
      if (!b) throw new Error('Booking not found');
      const allowed = ALLOWED_BOOKING_TRANSITIONS[b.status] || [];
      if (!allowed.includes(payload.status)) {
        throw new Error(`Transition ${b.status} -> ${payload.status} not allowed`);
      }
      b.status = payload.status;
      b.statusHistory.push({
        status: payload.status,
        note: payload.note || '',
        by: 'admin',
        at: new Date().toISOString(),
      });
      return b;
    }
  );
}

export function addBookingNoteApi(id, note) {
  return withAdminFallback(
    async () => (await adminAxios.post(`/admin/bookings/${id}/notes`, { note })).data.data,
    async () => {
      const b = mockAdminState.bookings.find((x) => x._id === id);
      if (!b) throw new Error('Booking not found');
      b.internalNotes = b.internalNotes || [];
      b.internalNotes.push({ note, by: 'admin', at: new Date().toISOString() });
      return b.internalNotes;
    }
  );
}

export function createBookingQuoteApi(id, payload) {
  return withAdminFallback(
    async () => (await adminAxios.post(`/admin/bookings/${id}/quote`, payload)).data.data,
    async () => {
      const b = mockAdminState.bookings.find((x) => x._id === id);
      if (!b) throw new Error('Booking not found');
      const quote = {
        _id: `qt-${Date.now()}`,
        quoteId: `TM-QT-2026-000${mockAdminState.quotes.length + 1}`,
        booking: b,
        ...payload,
        status: 'Sent',
        sentAt: new Date().toISOString(),
      };
      mockAdminState.quotes.unshift(quote);
      b.status = 'Quote Sent';
      b.quote = quote;
      b.statusHistory.push({
        status: 'Quote Sent',
        note: `Quote ${quote.quoteId} sent for ₹${quote.amount}`,
        by: 'admin',
        at: new Date().toISOString(),
      });
      return quote;
    }
  );
}

export function assignTruckDriverApi(id, payload) {
  return withAdminFallback(
    async () => (await adminAxios.patch(`/admin/bookings/${id}/assign`, payload)).data.data,
    async () => {
      const b = mockAdminState.bookings.find((x) => x._id === id);
      const t = mockAdminState.trucks.find((x) => x._id === payload.truckId);
      const d = mockAdminState.drivers.find((x) => x._id === payload.driverId);
      if (!b || !t || !d) throw new Error('Invalid booking, truck, or driver');
      if (t.status === 'On Trip') throw new Error(`Truck ${t.registrationNumber} is already On Trip`);
      if (d.status === 'On Trip') throw new Error(`Driver ${d.name} is already On Trip`);

      const trackingId = `TRK20260${mockAdminState.shipments.length + 10}`;
      t.status = 'On Trip';
      d.status = 'On Trip';
      b.status = 'Truck Assigned';
      b.trackingId = trackingId;
      mockAdminState.shipments.unshift({
        _id: `shp-${Date.now()}`,
        trackingId,
        booking: b,
        truck: t,
        driver: d,
        status: 'Truck Assigned',
        history: [{ status: 'Truck Assigned', note: `Assigned ${t.registrationNumber}`, at: new Date().toISOString() }],
      });
      return b;
    }
  );
}

// QUOTES
export function fetchQuotes() {
  return withAdminFallback(
    async () => (await adminAxios.get('/admin/quotes')).data.data,
    async () => [...mockAdminState.quotes]
  );
}

// TRUCKS
export function fetchAdminTrucks() {
  return withAdminFallback(
    async () => (await adminAxios.get('/admin/trucks')).data.data,
    async () => [...mockAdminState.trucks]
  );
}

export function saveTruckApi(truck) {
  return withAdminFallback(
    async () =>
      truck._id
        ? (await adminAxios.patch(`/admin/trucks/${truck._id}`, truck)).data.data
        : (await adminAxios.post('/admin/trucks', truck)).data.data,
    async () => {
      if (truck._id) {
        const idx = mockAdminState.trucks.findIndex((t) => t._id === truck._id);
        if (idx >= 0) mockAdminState.trucks[idx] = { ...mockAdminState.trucks[idx], ...truck };
        return mockAdminState.trucks[idx];
      }
      const created = { ...truck, _id: `trk-${Date.now()}` };
      mockAdminState.trucks.unshift(created);
      return created;
    }
  );
}

export function deleteTruckApi(id) {
  return withAdminFallback(
    async () => (await adminAxios.delete(`/admin/trucks/${id}`)).data,
    async () => {
      const t = mockAdminState.trucks.find((x) => x._id === id);
      if (t?.status === 'On Trip') throw new Error('Cannot delete a truck On Trip');
      mockAdminState.trucks = mockAdminState.trucks.filter((x) => x._id !== id);
      return { success: true };
    }
  );
}

// DRIVERS
export function fetchAdminDrivers() {
  return withAdminFallback(
    async () => (await adminAxios.get('/admin/drivers')).data.data,
    async () => [...mockAdminState.drivers]
  );
}

export function saveDriverApi(driver) {
  return withAdminFallback(
    async () =>
      driver._id
        ? (await adminAxios.patch(`/admin/drivers/${driver._id}`, driver)).data.data
        : (await adminAxios.post('/admin/drivers', driver)).data.data,
    async () => {
      if (driver._id) {
        const idx = mockAdminState.drivers.findIndex((d) => d._id === driver._id);
        if (idx >= 0) mockAdminState.drivers[idx] = { ...mockAdminState.drivers[idx], ...driver };
        return mockAdminState.drivers[idx];
      }
      const created = { ...driver, _id: `drv-${Date.now()}` };
      mockAdminState.drivers.unshift(created);
      return created;
    }
  );
}

export function deleteDriverApi(id) {
  return withAdminFallback(
    async () => (await adminAxios.delete(`/admin/drivers/${id}`)).data,
    async () => {
      const d = mockAdminState.drivers.find((x) => x._id === id);
      if (d?.status === 'On Trip') throw new Error('Cannot delete a driver On Trip');
      mockAdminState.drivers = mockAdminState.drivers.filter((x) => x._id !== id);
      return { success: true };
    }
  );
}

// SHIPMENTS
export function fetchShipments() {
  return withAdminFallback(
    async () => (await adminAxios.get('/admin/shipments')).data.data,
    async () => [...mockAdminState.shipments]
  );
}

export function updateShipmentStatusApi(id, payload) {
  return withAdminFallback(
    async () => (await adminAxios.patch(`/admin/shipments/${id}/status`, payload)).data.data,
    async () => {
      const s = mockAdminState.shipments.find((x) => x._id === id);
      if (!s) throw new Error('Shipment not found');
      if (payload.status === 'Delivered' && !payload.receiverName?.trim()) {
        throw new Error('Receiver name is required for Delivered');
      }
      s.status = payload.status;
      s.history.push({ ...payload, at: new Date().toISOString() });
      if (payload.status === 'Delivered') {
        const t = mockAdminState.trucks.find((x) => x._id === s.truck?._id);
        const d = mockAdminState.drivers.find((x) => x._id === s.driver?._id);
        if (t) t.status = 'Available';
        if (d) d.status = 'Available';
      }
      return s;
    }
  );
}

// CUSTOMERS
export function fetchCustomers() {
  return withAdminFallback(
    async () => (await adminAxios.get('/admin/customers')).data.data,
    async () => [...mockAdminState.customers]
  );
}

export function saveCustomerApi(customer) {
  return withAdminFallback(
    async () =>
      customer._id
        ? (await adminAxios.patch(`/admin/customers/${customer._id}`, customer)).data.data
        : (await adminAxios.post('/admin/customers', customer)).data.data,
    async () => {
      if (customer._id) {
        const idx = mockAdminState.customers.findIndex((c) => c._id === customer._id);
        if (idx >= 0) mockAdminState.customers[idx] = { ...mockAdminState.customers[idx], ...customer };
        return mockAdminState.customers[idx];
      }
      const created = { ...customer, _id: `cust-${Date.now()}`, totalBookings: 0 };
      mockAdminState.customers.unshift(created);
      return created;
    }
  );
}

// PRICING
export function fetchRateCards() {
  return withAdminFallback(
    async () => (await adminAxios.get('/admin/pricing')).data.data,
    async () => [...mockAdminState.rateCards]
  );
}

export function saveRateCardApi(card) {
  return withAdminFallback(
    async () => (await adminAxios.post('/admin/pricing', card)).data.data,
    async () => {
      const idx = mockAdminState.rateCards.findIndex((c) => c.truckType === card.truckType);
      if (idx >= 0) {
        mockAdminState.rateCards[idx] = { ...mockAdminState.rateCards[idx], ...card };
        return mockAdminState.rateCards[idx];
      }
      const created = { ...card, _id: `rc-${Date.now()}` };
      mockAdminState.rateCards.push(created);
      return created;
    }
  );
}

// PAYMENTS
export function fetchPayments() {
  return withAdminFallback(
    async () => (await adminAxios.get('/admin/payments')).data.data,
    async () => [...mockAdminState.payments]
  );
}

export function savePaymentApi(payment) {
  return withAdminFallback(
    async () =>
      payment._id
        ? (await adminAxios.patch(`/admin/payments/${payment._id}`, payment)).data.data
        : (await adminAxios.post('/admin/payments', payment)).data.data,
    async () => {
      const total = Number(payment.totalAmount) || 0;
      const adv = Number(payment.advanceReceived) || 0;
      const balance = Math.max(0, total - adv);
      const status = adv <= 0 ? 'Unpaid' : adv >= total ? 'Paid' : 'Partially Paid';
      const item = { ...payment, balance, status };
      if (payment._id) {
        const idx = mockAdminState.payments.findIndex((p) => p._id === payment._id);
        if (idx >= 0) mockAdminState.payments[idx] = item;
        return item;
      }
      const created = { ...item, _id: `pay-${Date.now()}`, paymentDate: new Date().toISOString() };
      mockAdminState.payments.unshift(created);
      return created;
    }
  );
}

// REPORTS
export function fetchReportsSummary(params = {}) {
  return withAdminFallback(
    async () => (await adminAxios.get('/admin/reports/summary', { params })).data.data,
    async () => ({
      bookingsByStatus: [
        { status: 'Delivered', count: 8 },
        { status: 'In Transit', count: 4 },
        { status: 'Enquiry Received', count: 5 },
        { status: 'Cancelled', count: 2 },
      ],
      topRoutes: [
        { route: 'Ahmedabad → Pune', count: 8 },
        { route: 'Surat → Kolkata', count: 6 },
        { route: 'New Delhi → Mumbai', count: 5 },
      ],
      topCustomers: mockAdminState.customers.map((c) => ({
        _id: c.mobile,
        name: c.name,
        bookings: c.totalBookings,
      })),
      financials: {
        totalBilled: 80300,
        totalReceived: 19800,
        totalOutstanding: 60500,
      },
      truckUtilization: mockAdminState.trucks,
      driverTrips: mockAdminState.drivers.map((d) => ({ name: d.name, trips: d.status === 'On Trip' ? 4 : 2 })),
    })
  );
}

// SETTINGS & USERS & AUDIT LOGS
export function fetchSettings() {
  return withAdminFallback(
    async () => (await adminAxios.get('/admin/settings')).data.data,
    async () => ({ ...mockAdminState.settings })
  );
}

export function saveSettingsApi(data) {
  return withAdminFallback(
    async () => (await adminAxios.patch('/admin/settings', data)).data.data,
    async () => {
      mockAdminState.settings = { ...mockAdminState.settings, ...data };
      return mockAdminState.settings;
    }
  );
}

export function fetchUsers() {
  return withAdminFallback(
    async () => (await adminAxios.get('/admin/users')).data.data,
    async () => [...mockAdminState.users]
  );
}

export function createUserApi(data) {
  return withAdminFallback(
    async () => (await adminAxios.post('/admin/users', data)).data.data,
    async () => {
      const u = { ...data, _id: `usr-${Date.now()}`, isActive: true, lastLogin: null };
      mockAdminState.users.unshift(u);
      return u;
    }
  );
}

export function toggleUserActiveApi(id, isActive) {
  return withAdminFallback(
    async () => (await adminAxios.patch(`/admin/users/${id}`, { isActive })).data.data,
    async () => {
      const u = mockAdminState.users.find((x) => x._id === id);
      if (u) u.isActive = isActive;
      return u;
    }
  );
}

export function fetchAuditLogs() {
  return withAdminFallback(
    async () => (await adminAxios.get('/admin/audit-logs')).data.data,
    async () => [...mockAdminState.auditLogs]
  );
}
