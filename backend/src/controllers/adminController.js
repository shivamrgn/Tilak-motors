import bcrypt from 'bcryptjs';
import { Booking } from '../models/Booking.js';
import { Quote } from '../models/Quote.js';
import { Truck } from '../models/Truck.js';
import { Driver } from '../models/Driver.js';
import { Shipment, SHIPMENT_STATUSES } from '../models/Shipment.js';
import { Payment } from '../models/Payment.js';
import { RateCard } from '../models/RateCard.js';
import { Customer } from '../models/Customer.js';
import { User } from '../models/User.js';
import { Settings } from '../models/Settings.js';
import { AuditLog } from '../models/AuditLog.js';
import { calculateSuggestedPrice } from '../services/pricingService.js';
import { recordAudit } from '../services/auditService.js';
import { notifyStatusUpdate } from '../services/notify.js';

const SHIPMENT_NEXT_MAP = {
  'Booking Confirmed': ['Truck Assigned'],
  'Truck Assigned': ['Goods Picked Up'],
  'Goods Picked Up': ['In Transit'],
  'In Transit': ['Delivered'],
  Delivered: [],
};

const SHIPMENT_TO_BOOKING_STATUS = {
  'Booking Confirmed': 'Confirmed',
  'Truck Assigned': 'Truck Assigned',
  'Goods Picked Up': 'Picked Up',
  'In Transit': 'In Transit',
  Delivered: 'Delivered',
};

// 1. DASHBOARD
export async function getDashboardStats(req, res, next) {
  try {
    const isOwner = req.user?.role === 'admin';
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400000);
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const in24Hours = new Date(now.getTime() + 24 * 3600000);
    const in30Days = new Date(now.getTime() + 30 * 86400000);

    const [
      newToday,
      pendingQuotes,
      activeShipments,
      deliveredMonth,
      trucksAvailable,
      trucksOnTrip,
      latestEnquiries,
      expiringQuotes,
      allTrucks,
      statusAgg,
      dailyAgg,
      topRoutesAgg,
      monthlyRevAgg,
    ] = await Promise.all([
      Booking.countDocuments({ createdAt: { $gte: startOfToday } }),
      Booking.countDocuments({ status: 'Enquiry Received' }),
      Shipment.countDocuments({ status: { $in: ['Truck Assigned', 'Goods Picked Up', 'In Transit'] } }),
      Booking.countDocuments({ status: 'Delivered', updatedAt: { $gte: startOfMonth } }),
      Truck.countDocuments({ isDeleted: false, status: 'Available' }),
      Truck.countDocuments({ isDeleted: false, status: 'On Trip' }),
      Booking.find({ status: 'Enquiry Received' }).sort({ createdAt: -1 }).limit(5),
      Quote.find({ status: 'Sent', validUntil: { $gte: now, $lte: in24Hours } })
        .populate('booking', 'bookingId customer')
        .limit(5),
      Truck.find({ isDeleted: false }),
      Booking.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Booking.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Booking.aggregate([
        {
          $group: {
            _id: {
              from: '$pickup.city',
              to: '$delivery.city',
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),
      isOwner
        ? Payment.aggregate([
            { $match: { createdAt: { $gte: sixMonthsAgo } } },
            {
              $group: {
                _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
                revenue: { $sum: '$advanceReceived' },
                billed: { $sum: '$totalAmount' },
              },
            },
            { $sort: { _id: 1 } },
          ])
        : Promise.resolve([]),
    ]);

    const revenueThisMonth = isOwner
      ? (monthlyRevAgg.find((m) => m._id === now.toISOString().slice(0, 7))?.revenue || 0)
      : null;

    const expiringDocs = [];
    for (const t of allTrucks) {
      const docEntries = t.documents || {};
      for (const [docType, meta] of Object.entries(docEntries)) {
        if (meta?.expiryDate && new Date(meta.expiryDate) <= in30Days) {
          expiringDocs.push({
            truckId: t._id,
            registrationNumber: t.registrationNumber,
            docType: docType.toUpperCase(),
            expiryDate: meta.expiryDate,
            expired: new Date(meta.expiryDate) < now,
          });
        }
      }
    }

    return res.json({
      success: true,
      data: {
        kpis: {
          newToday,
          pendingQuotes,
          activeShipments,
          deliveredMonth,
          revenueThisMonth,
          trucksAvailable,
          trucksOnTrip,
        },
        charts: {
          bookingsPerDay: dailyAgg.map((d) => ({ date: d._id, bookings: d.count })),
          revenuePerMonth: isOwner
            ? monthlyRevAgg.map((m) => ({
                month: m._id,
                revenue: m.revenue,
                billed: m.billed,
              }))
            : [],
          bookingsByStatus: statusAgg.map((s) => ({
            status: s._id,
            count: s.count,
          })),
          topRoutes: topRoutesAgg.map((r) => ({
            route: `${r._id.from} → ${r._id.to}`,
            count: r.count,
          })),
        },
        lists: {
          latestEnquiries,
          expiringQuotes,
          expiringDocs: expiringDocs.slice(0, 8),
        },
      },
    });
  } catch (err) {
    return next(err);
  }
}

// 2. QUOTES
export async function listQuotes(req, res, next) {
  try {
    const { status = '', page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));

    const [quotes, total] = await Promise.all([
      Quote.find(filter)
        .populate('booking', 'bookingId customer pickup delivery goods status')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Quote.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      data: quotes,
      pagination: { page: pageNum, limit: limitNum, total },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getSuggestedQuotePrice(req, res, next) {
  try {
    const { distanceKm = 300, truckType = 'LCV', fromCity = '', toCity = '' } = req.query;
    const suggestion = await calculateSuggestedPrice(distanceKm, truckType, fromCity, toCity);
    return res.json({ success: true, data: suggestion });
  } catch (err) {
    return next(err);
  }
}

// 3. TRUCKS CRUD
export async function listAdminTrucks(req, res, next) {
  try {
    const { status = '', search = '', page = 1, limit = 50 } = req.query;
    const filter = { isDeleted: false };
    if (status) filter.status = status;
    if (search) {
      const q = new RegExp(String(search).trim(), 'i');
      filter.$or = [{ registrationNumber: q }, { type: q }, { makeModel: q }];
    }
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));

    const [trucks, total] = await Promise.all([
      Truck.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Truck.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      data: trucks,
      pagination: { page: pageNum, limit: limitNum, total },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createTruck(req, res, next) {
  try {
    const truck = await Truck.create(req.body);
    await recordAudit({
      req,
      action: 'CREATE_TRUCK',
      entity: 'Truck',
      entityId: truck.registrationNumber,
      after: truck.toObject(),
    });
    return res.status(201).json({ success: true, data: truck });
  } catch (err) {
    return next(err);
  }
}

export async function updateTruck(req, res, next) {
  try {
    const truck = await Truck.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      req.body,
      { new: true, runValidators: true }
    );
    if (!truck) {
      return res.status(404).json({ success: false, message: 'Truck not found' });
    }
    await recordAudit({
      req,
      action: 'UPDATE_TRUCK',
      entity: 'Truck',
      entityId: truck.registrationNumber,
    });
    return res.json({ success: true, data: truck });
  } catch (err) {
    return next(err);
  }
}

export async function deleteTruck(req, res, next) {
  try {
    const truck = await Truck.findOne({ _id: req.params.id, isDeleted: false });
    if (!truck) {
      return res.status(404).json({ success: false, message: 'Truck not found' });
    }
    const activeShipment = await Shipment.findOne({
      truck: truck._id,
      status: { $ne: 'Delivered' },
    });
    if (activeShipment || truck.status === 'On Trip') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete a truck that is assigned to an active shipment.',
      });
    }
    truck.isDeleted = true;
    truck.showOnWebsite = false;
    await truck.save();
    await recordAudit({
      req,
      action: 'DELETE_TRUCK',
      entity: 'Truck',
      entityId: truck.registrationNumber,
    });
    return res.json({ success: true, message: 'Truck deleted' });
  } catch (err) {
    return next(err);
  }
}

// 4. DRIVERS CRUD
export async function listAdminDrivers(req, res, next) {
  try {
    const { status = '', search = '', page = 1, limit = 50 } = req.query;
    const filter = { isDeleted: false };
    if (status) filter.status = status;
    if (search) {
      const q = new RegExp(String(search).trim(), 'i');
      filter.$or = [{ name: q }, { phone: q }, { licenseNumber: q }];
    }
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));

    const [drivers, total] = await Promise.all([
      Driver.find(filter)
        .populate('assignedTruck', 'registrationNumber type')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Driver.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      data: drivers,
      pagination: { page: pageNum, limit: limitNum, total },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createDriver(req, res, next) {
  try {
    const payload = {
      ...req.body,
      aadhaarLast4: String(req.body?.aadhaarLast4 || '').slice(-4),
    };
    const driver = await Driver.create(payload);
    await recordAudit({
      req,
      action: 'CREATE_DRIVER',
      entity: 'Driver',
      entityId: driver.name,
    });
    return res.status(201).json({ success: true, data: driver });
  } catch (err) {
    return next(err);
  }
}

export async function updateDriver(req, res, next) {
  try {
    const payload = { ...req.body };
    if (payload.aadhaarLast4 !== undefined) {
      payload.aadhaarLast4 = String(payload.aadhaarLast4).slice(-4);
    }
    const driver = await Driver.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      payload,
      { new: true, runValidators: true }
    );
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }
    return res.json({ success: true, data: driver });
  } catch (err) {
    return next(err);
  }
}

export async function deleteDriver(req, res, next) {
  try {
    const driver = await Driver.findOne({ _id: req.params.id, isDeleted: false });
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }
    const activeShipment = await Shipment.findOne({
      driver: driver._id,
      status: { $ne: 'Delivered' },
    });
    if (activeShipment || driver.status === 'On Trip') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete a driver who is assigned to an active shipment.',
      });
    }
    driver.isDeleted = true;
    await driver.save();
    await recordAudit({
      req,
      action: 'DELETE_DRIVER',
      entity: 'Driver',
      entityId: driver.name,
    });
    return res.json({ success: true, message: 'Driver deleted' });
  } catch (err) {
    return next(err);
  }
}

// 5. SHIPMENTS
export async function listShipments(req, res, next) {
  try {
    const { status = '', search = '', page = 1, limit = 30 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) filter.trackingId = new RegExp(String(search).trim(), 'i');

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 30));

    const [shipments, total] = await Promise.all([
      Shipment.find(filter)
        .populate('booking', 'bookingId customer pickup delivery goods')
        .populate('truck', 'registrationNumber type')
        .populate('driver', 'name phone')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Shipment.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      data: shipments,
      pagination: { page: pageNum, limit: limitNum, total },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getShipmentById(req, res, next) {
  try {
    const shipment = await Shipment.findById(req.params.id)
      .populate('booking')
      .populate('truck')
      .populate('driver');
    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }
    return res.json({ success: true, data: shipment });
  } catch (err) {
    return next(err);
  }
}

export async function updateShipmentStatus(req, res, next) {
  try {
    const { status, note = '', location = '', receiverName = '', photo = '' } = req.body || {};
    if (!SHIPMENT_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid shipment status.',
      });
    }

    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }

    const allowedNext = SHIPMENT_NEXT_MAP[shipment.status] || [];
    if (!allowedNext.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid shipment transition from "${shipment.status}" to "${status}".`,
      });
    }

    if (status === 'Delivered' && !String(receiverName).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Receiver name is required when marking shipment as Delivered.',
      });
    }

    shipment.status = status;
    shipment.history.push({
      status,
      note,
      location,
      photo,
      by: req.user?.email || 'admin',
      at: new Date(),
    });

    if (status === 'Delivered') {
      shipment.proof = { receiverName: receiverName.trim(), photo };
    }
    await shipment.save();

    const mappedBookingStatus = SHIPMENT_TO_BOOKING_STATUS[status];
    const booking = await Booking.findById(shipment.booking);
    if (booking && mappedBookingStatus) {
      booking.status = mappedBookingStatus;
      booking.statusHistory.push({
        status: mappedBookingStatus,
        note: note || `Shipment updated to ${status}`,
        by: req.user?.email || 'admin',
        at: new Date(),
      });
      await booking.save();
      Promise.resolve(notifyStatusUpdate(booking, note)).catch(() => {});
    }

    if (status === 'Delivered') {
      await Promise.all([
        Truck.findByIdAndUpdate(shipment.truck, { status: 'Available' }),
        Driver.findByIdAndUpdate(shipment.driver, {
          status: 'Available',
          assignedTruck: null,
        }),
      ]);
    }

    await recordAudit({
      req,
      action: 'UPDATE_SHIPMENT_STATUS',
      entity: 'Shipment',
      entityId: shipment.trackingId,
      after: { status, location },
    });

    return res.json({ success: true, data: shipment });
  } catch (err) {
    return next(err);
  }
}

// 6. CUSTOMERS
export async function listCustomers(req, res, next) {
  try {
    const { search = '' } = req.query;
    const filter = { isDeleted: false };
    if (search) {
      const q = new RegExp(String(search).trim(), 'i');
      filter.$or = [{ name: q }, { mobile: q }, { companyName: q }];
    }

    const [customers, bookingStats] = await Promise.all([
      Customer.find(filter).sort({ createdAt: -1 }),
      Booking.aggregate([
        {
          $group: {
            _id: '$customer.mobile',
            totalBookings: { $sum: 1 },
            lastBookingAt: { $max: '$createdAt' },
          },
        },
      ]),
    ]);

    const statsMap = new Map(bookingStats.map((s) => [s._id, s]));
    const enriched = customers.map((c) => {
      const st = statsMap.get(c.mobile);
      return {
        ...c.toObject(),
        totalBookings: st?.totalBookings || 0,
        lastBookingAt: st?.lastBookingAt || null,
      };
    });

    return res.json({ success: true, data: enriched });
  } catch (err) {
    return next(err);
  }
}

export async function getCustomerById(req, res, next) {
  try {
    const customer = await Customer.findOne({
      _id: req.params.id,
      isDeleted: false,
    });
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    const bookings = await Booking.find({ 'customer.mobile': customer.mobile }).sort({
      createdAt: -1,
    });
    return res.json({ success: true, data: { customer, bookings } });
  } catch (err) {
    return next(err);
  }
}

export async function upsertCustomer(req, res, next) {
  try {
    const { id } = req.params;
    if (id) {
      const updated = await Customer.findByIdAndUpdate(id, req.body, {
        new: true,
        runValidators: true,
      });
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Customer not found' });
      }
      return res.json({ success: true, data: updated });
    }
    const created = await Customer.create(req.body);
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

export async function exportCustomersCsv(_req, res, next) {
  try {
    const customers = await Customer.find({ isDeleted: false }).sort({ createdAt: -1 });
    const header = ['Name', 'Mobile', 'Email', 'Type', 'Company', 'Tags'];
    const rows = customers.map((c) =>
      [
        c.name,
        c.mobile,
        c.email || '',
        c.type,
        c.companyName || '',
        (c.tags || []).join('; '),
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="tilakmotors-customers.csv"');
    return res.send([header.join(','), ...rows].join('\n'));
  } catch (err) {
    return next(err);
  }
}

// 7. PRICING (Owner only)
export async function listRateCards(_req, res, next) {
  try {
    const cards = await RateCard.find({}).sort({ truckType: 1 });
    return res.json({ success: true, data: cards });
  } catch (err) {
    return next(err);
  }
}

export async function upsertRateCard(req, res, next) {
  try {
    const { truckType } = req.body;
    const card = await RateCard.findOneAndUpdate(
      { truckType },
      req.body,
      { new: true, upsert: true, runValidators: true }
    );
    await recordAudit({
      req,
      action: 'UPSERT_RATE_CARD',
      entity: 'RateCard',
      entityId: card.truckType,
    });
    return res.json({ success: true, data: card });
  } catch (err) {
    return next(err);
  }
}

export async function deleteRateCard(req, res, next) {
  try {
    await RateCard.findByIdAndDelete(req.params.id);
    return res.json({ success: true, message: 'Rate card deleted' });
  } catch (err) {
    return next(err);
  }
}

// 8. PAYMENTS
export async function listPayments(req, res, next) {
  try {
    const { status = '' } = req.query;
    const filter = status ? { status } : {};
    const payments = await Payment.find(filter).sort({ createdAt: -1 });
    return res.json({ success: true, data: payments });
  } catch (err) {
    return next(err);
  }
}

export async function createPayment(req, res, next) {
  try {
    const { bookingIdStr } = req.body;
    const booking = await Booking.findOne({ bookingId: bookingIdStr });
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: `Booking ${bookingIdStr} not found`,
      });
    }
    const payment = await Payment.create({
      ...req.body,
      booking: booking._id,
      customerName: req.body.customerName || booking.customer?.name || 'Customer',
      createdBy: req.user?.email || 'admin',
    });
    await recordAudit({
      req,
      action: 'CREATE_PAYMENT',
      entity: 'Payment',
      entityId: payment.bookingIdStr,
      after: { totalAmount: payment.totalAmount, advanceReceived: payment.advanceReceived },
    });
    return res.status(201).json({ success: true, data: payment });
  } catch (err) {
    return next(err);
  }
}

export async function updatePayment(req, res, next) {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }
    Object.assign(payment, req.body);
    await payment.save();
    return res.json({ success: true, data: payment });
  } catch (err) {
    return next(err);
  }
}

// 9. REPORTS (Owner only)
export async function getReportsSummary(req, res, next) {
  try {
    const { from, to } = req.query;
    const dateMatch = {};
    if (from || to) {
      dateMatch.createdAt = {};
      if (from) dateMatch.createdAt.$gte = new Date(from);
      if (to) dateMatch.createdAt.$lte = new Date(to);
    }

    const [
      bookingsByStatus,
      topRoutes,
      topCustomers,
      paymentTotals,
      trucks,
      driverTrips,
    ] = await Promise.all([
      Booking.aggregate([
        { $match: dateMatch },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Booking.aggregate([
        { $match: dateMatch },
        {
          $group: {
            _id: { from: '$pickup.city', to: '$delivery.city' },
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Booking.aggregate([
        { $match: dateMatch },
        {
          $group: {
            _id: '$customer.mobile',
            name: { $first: '$customer.name' },
            bookings: { $sum: 1 },
          },
        },
        { $sort: { bookings: -1 } },
        { $limit: 10 },
      ]),
      Payment.aggregate([
        { $match: dateMatch },
        {
          $group: {
            _id: null,
            totalBilled: { $sum: '$totalAmount' },
            totalReceived: { $sum: '$advanceReceived' },
            totalOutstanding: { $sum: '$balance' },
          },
        },
      ]),
      Truck.find({ isDeleted: false }).select('registrationNumber type status'),
      Shipment.aggregate([
        { $group: { _id: '$driver', trips: { $sum: 1 } } },
        {
          $lookup: {
            from: 'drivers',
            localField: '_id',
            foreignField: '_id',
            as: 'driver',
          },
        },
        { $unwind: { path: '$driver', preserveNullAndEmptyArrays: true } },
        { $project: { name: '$driver.name', trips: 1 } },
        { $sort: { trips: -1 } },
      ]),
    ]);

    return res.json({
      success: true,
      data: {
        bookingsByStatus: bookingsByStatus.map((s) => ({
          status: s._id,
          count: s.count,
        })),
        topRoutes: topRoutes.map((r) => ({
          route: `${r._id.from} → ${r._id.to}`,
          count: r.count,
        })),
        topCustomers,
        financials: paymentTotals[0] || {
          totalBilled: 0,
          totalReceived: 0,
          totalOutstanding: 0,
        },
        truckUtilization: trucks,
        driverTrips,
      },
    });
  } catch (err) {
    return next(err);
  }
}

// 10. SETTINGS, USERS & AUDIT LOGS (Owner only)
export async function getSettings(_req, res, next) {
  try {
    let settings = await Settings.findOne({ key: 'global' });
    if (!settings) {
      settings = await Settings.create({ key: 'global' });
    }
    return res.json({ success: true, data: settings });
  } catch (err) {
    return next(err);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const settings = await Settings.findOneAndUpdate(
      { key: 'global' },
      req.body,
      { new: true, upsert: true }
    );
    await recordAudit({
      req,
      action: 'UPDATE_SETTINGS',
      entity: 'Settings',
      entityId: 'global',
    });
    return res.json({ success: true, data: settings });
  } catch (err) {
    return next(err);
  }
}

export async function listUsers(_req, res, next) {
  try {
    const users = await User.find({})
      .select('-passwordHash -resetPasswordToken -resetPasswordExpires')
      .sort({ createdAt: -1 });
    return res.json({ success: true, data: users });
  } catch (err) {
    return next(err);
  }
}

export async function createUser(req, res, next) {
  try {
    const { name, email, password, role = 'staff' } = req.body;
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role,
      mustChangePassword: true,
    });
    await recordAudit({
      req,
      action: 'CREATE_USER',
      entity: 'User',
      entityId: user.email,
    });
    return res.status(201).json({ success: true, data: user.toSafeJSON() });
  } catch (err) {
    return next(err);
  }
}

export async function updateUser(req, res, next) {
  try {
    const { isActive, role, newPassword } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if (isActive !== undefined) user.isActive = Boolean(isActive);
    if (role) user.role = role;
    if (newPassword) {
      user.passwordHash = await bcrypt.hash(newPassword, 12);
      user.mustChangePassword = true;
    }
    await user.save();
    return res.json({ success: true, data: user.toSafeJSON() });
  } catch (err) {
    return next(err);
  }
}

export async function listAuditLogs(_req, res, next) {
  try {
    const logs = await AuditLog.find({}).sort({ at: -1 }).limit(100);
    return res.json({ success: true, data: logs });
  } catch (err) {
    return next(err);
  }
}
