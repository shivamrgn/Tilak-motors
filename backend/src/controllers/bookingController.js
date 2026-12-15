import { Booking } from '../models/Booking.js';
import { Quote } from '../models/Quote.js';
import { Truck } from '../models/Truck.js';
import { Driver } from '../models/Driver.js';
import { Shipment } from '../models/Shipment.js';
import { Customer } from '../models/Customer.js';
import { recordAudit } from '../services/auditService.js';
import {
  generateBookingId,
  generateQuoteId,
  generateTrackingId,
} from '../models/Counter.js';
import {
  createBookingSchema,
  quoteRespondSchema,
  adminStatusUpdateSchema,
  adminCreateQuoteSchema,
  adminAssignSchema,
} from '../validators/bookingValidator.js';
import { isTransitionAllowed } from '../utils/statusTransitions.js';
import {
  notifyCustomerEnquiryAck,
  notifyAdminNewEnquiry,
  notifyQuoteSent,
  notifyStatusUpdate,
} from '../services/notify.js';

function formatZodErrors(zodError) {
  return zodError.issues.map((issue) => ({
    field: issue.path.join('.') || 'body',
    message: issue.message,
  }));
}

/**
 * POST /api/bookings (Public, multipart/form-data)
 */
export async function createBooking(req, res, next) {
  try {
    // Honeypot check: bots often fill hidden `website` field
    if (req.body?.website && String(req.body.website).trim() !== '') {
      return res.status(400).json({
        success: false,
        message: 'Invalid submission detected.',
        errors: [{ field: 'website', message: 'Bot check failed' }],
      });
    }

    const parsed = createBookingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed. Please check the highlighted fields.',
        errors: formatZodErrors(parsed.error),
      });
    }

    const d = parsed.data;
    const photos = (req.files || []).map((f) => `/uploads/${f.filename}`);
    const bookingId = await generateBookingId();

    const booking = await Booking.create({
      bookingId,
      customer: {
        name: d.name,
        mobile: d.mobile,
        alternateMobile: d.alternateMobile,
        email: d.email,
        type: d.customerType,
        companyName: d.customerType === 'Business' ? d.companyName : '',
        gstNumber: d.gstNumber,
      },
      pickup: {
        state: d.pickupState,
        city: d.pickupCity,
        address: d.pickupAddress,
        pincode: d.pickupPincode,
        contactName: d.pickupContactName,
        contactMobile: d.pickupContactMobile,
      },
      delivery: {
        state: d.deliveryState,
        city: d.deliveryCity,
        address: d.deliveryAddress,
        pincode: d.deliveryPincode,
        contactName: d.deliveryContactName,
        contactMobile: d.deliveryContactMobile,
      },
      schedule: {
        pickupDate: new Date(d.pickupDate),
        timeSlot: d.pickupTimeSlot,
        deliveryPreference: d.deliveryPreference,
        expectedDeliveryDate: d.expectedDeliveryDate
          ? new Date(d.expectedDeliveryDate)
          : null,
      },
      goods: {
        name: d.goodsName,
        category: d.goodsCategory,
        weight: d.approxWeight,
        unit: d.unit,
        packages: d.numberOfPackages ?? null,
        value: d.goodsValue ?? null,
        loadType: d.loadType,
        needLoadingHelp: d.needLoadingHelp,
        needInsurance: d.needInsurance,
        instructions: d.specialInstructions,
        photos,
      },
      truckPreference: {
        type: d.truckType,
        capacityRequiredTons: d.capacityRequiredTons ?? null,
        truckId: d.truckId,
      },
      status: 'Enquiry Received',
      statusHistory: [
        {
          status: 'Enquiry Received',
          note: 'Enquiry submitted via customer website.',
          by: 'customer',
          at: new Date(),
        },
      ],
      source: d.source,
    });

    // Auto-upsert customer record
    await Customer.findOneAndUpdate(
      { mobile: d.mobile },
      {
        $setOnInsert: {
          name: d.name,
          mobile: d.mobile,
          email: d.email,
          type: d.customerType,
          companyName: d.customerType === 'Business' ? d.companyName : '',
          gstNumber: d.gstNumber,
        },
      },
      { upsert: true, new: true }
    ).catch(() => {});

    // Fire-and-forget notifications (never block response on SMTP latency)
    Promise.allSettled([
      notifyCustomerEnquiryAck(booking),
      notifyAdminNewEnquiry(booking),
    ]).catch(() => {});

    return res.status(201).json({
      success: true,
      data: { bookingId: booking.bookingId },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/bookings/status?bookingId=&mobile= (Public)
 */
export async function getPublicBookingStatus(req, res, next) {
  try {
    const { bookingId, mobile } = req.query;
    if (!bookingId || !mobile) {
      return res.status(400).json({
        success: false,
        message: 'Both bookingId and mobile query parameters are required.',
        errors: [],
      });
    }

    const booking = await Booking.findOne({
      bookingId: String(bookingId).trim().toUpperCase(),
      'customer.mobile': String(mobile).trim(),
    }).populate('quote');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'No booking found matching this Booking ID and mobile number.',
        errors: [],
      });
    }

    return res.json({
      success: true,
      data: {
        bookingId: booking.bookingId,
        status: booking.status,
        pickupCity: booking.pickup.city,
        deliveryCity: booking.delivery.city,
        trackingId: booking.trackingId,
        quote: booking.quote
          ? {
              quoteId: booking.quote.quoteId,
              amount: booking.quote.amount,
              currency: booking.quote.currency,
              validUntil: booking.quote.validUntil,
              status: booking.quote.status,
              note: booking.quote.note,
            }
          : null,
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/quotes/:quoteId/respond (Public)
 */
export async function respondToQuote(req, res, next) {
  try {
    const parsed = quoteRespondSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid quote response payload.',
        errors: formatZodErrors(parsed.error),
      });
    }

    const { mobile, action, reason } = parsed.data;
    const quoteId = String(req.params.quoteId).trim().toUpperCase();

    const quote = await Quote.findOne({ quoteId });
    if (!quote) {
      return res.status(404).json({
        success: false,
        message: 'Quote not found.',
        errors: [],
      });
    }

    const booking = await Booking.findById(quote.booking);
    if (!booking || booking.customer.mobile !== mobile) {
      return res.status(403).json({
        success: false,
        message: 'Mobile number does not match this quote.',
        errors: [],
      });
    }

    if (quote.status !== 'Sent') {
      return res.status(400).json({
        success: false,
        message: `Quote has already been ${quote.status.toLowerCase()}.`,
        errors: [],
      });
    }

    if (new Date(quote.validUntil) < new Date()) {
      quote.status = 'Expired';
      await quote.save();
      booking.status = 'Expired';
      booking.statusHistory.push({
        status: 'Expired',
        note: 'Quote validity expired before response.',
        by: 'system',
        at: new Date(),
      });
      await booking.save();

      return res.status(400).json({
        success: false,
        message: 'This quote has expired. Please request a fresh quote.',
        errors: [],
      });
    }

    const newQuoteStatus = action === 'accept' ? 'Accepted' : 'Rejected';
    const newBookingStatus = action === 'accept' ? 'Confirmed' : 'Rejected';

    quote.status = newQuoteStatus;
    quote.respondedAt = new Date();
    if (action === 'reject' && reason) {
      quote.rejectionReason = reason;
    }
    await quote.save();

    booking.status = newBookingStatus;
    booking.statusHistory.push({
      status: newBookingStatus,
      note:
        action === 'accept'
          ? `Customer accepted quote ${quote.quoteId}.`
          : `Customer rejected quote ${quote.quoteId}${reason ? `: ${reason}` : '.'}`,
      by: 'customer',
      at: new Date(),
    });
    await booking.save();

    Promise.resolve(
      notifyStatusUpdate(
        booking,
        action === 'accept' ? 'Quote accepted — booking confirmed.' : 'Quote declined.'
      )
    ).catch(() => {});

    return res.json({
      success: true,
      data: {
        bookingId: booking.bookingId,
        bookingStatus: booking.status,
        quoteStatus: quote.status,
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/admin/bookings (Admin/Staff)
 */
export async function listAdminBookings(req, res, next) {
  try {
    const { status, search, from, to, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (search) {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$or = [
        { bookingId: regex },
        { 'customer.name': regex },
        { 'customer.mobile': regex },
        { 'pickup.city': regex },
        { 'delivery.city': regex },
      ];
    }
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) filter.createdAt.$lte = new Date(to);
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));

    const [items, total] = await Promise.all([
      Booking.find(filter)
        .populate('quote')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Booking.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      data: items,
      pagination: { page: pageNum, limit: limitNum, total },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/admin/bookings/:id (Admin/Staff)
 */
export async function getAdminBookingById(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id).populate('quote');
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
        errors: [],
      });
    }
    return res.json({ success: true, data: booking });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/admin/bookings/:id/status (Admin/Staff)
 */
export async function updateBookingStatus(req, res, next) {
  try {
    const parsed = adminStatusUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status update payload.',
        errors: formatZodErrors(parsed.error),
      });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
        errors: [],
      });
    }

    const { status, note } = parsed.data;
    if (!isTransitionAllowed(booking.status, status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from "${booking.status}" to "${status}".`,
        errors: [{ field: 'status', message: 'Transition not allowed' }],
      });
    }

    booking.status = status;
    booking.statusHistory.push({
      status,
      note: note || `Status updated to ${status}.`,
      by: req.user?.email || req.user?.id || 'admin',
      at: new Date(),
    });
    await booking.save();

    Promise.resolve(notifyStatusUpdate(booking, note)).catch(() => {});

    return res.json({ success: true, data: booking });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/admin/bookings/:id/quote (Admin/Staff)
 */
export async function createQuoteForBooking(req, res, next) {
  try {
    const parsed = adminCreateQuoteSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid quote payload.',
        errors: formatZodErrors(parsed.error),
      });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
        errors: [],
      });
    }

    if (!isTransitionAllowed(booking.status, 'Quote Sent')) {
      return res.status(400).json({
        success: false,
        message: `Cannot send quote when booking status is "${booking.status}".`,
        errors: [],
      });
    }

    const quoteId = await generateQuoteId();
    const quote = await Quote.create({
      quoteId,
      booking: booking._id,
      amount: parsed.data.amount,
      breakdown: parsed.data.breakdown,
      validUntil: new Date(parsed.data.validUntil),
      note: parsed.data.note,
      status: 'Sent',
      createdBy: req.user?.email || req.user?.id || 'admin',
    });

    booking.quote = quote._id;
    booking.status = 'Quote Sent';
    booking.statusHistory.push({
      status: 'Quote Sent',
      note: `Quote ${quoteId} sent for ₹${quote.amount}.`,
      by: req.user?.email || req.user?.id || 'admin',
      at: new Date(),
    });
    await booking.save();

    Promise.resolve(notifyQuoteSent(booking, quote)).catch(() => {});

    return res.status(201).json({ success: true, data: quote });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/admin/bookings/:id/assign (Admin/Staff)
 */
export async function assignTruckAndDriver(req, res, next) {
  try {
    const parsed = adminAssignSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid assignment payload.',
        errors: formatZodErrors(parsed.error),
      });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
        errors: [],
      });
    }

    if (!isTransitionAllowed(booking.status, 'Truck Assigned')) {
      return res.status(400).json({
        success: false,
        message: `Cannot assign truck when booking status is "${booking.status}".`,
        errors: [],
      });
    }

    const [truck, driver] = await Promise.all([
      Truck.findOne({ _id: parsed.data.truckId, isDeleted: false }),
      Driver.findOne({ _id: parsed.data.driverId, isDeleted: false }),
    ]);

    if (!truck) {
      return res.status(404).json({
        success: false,
        message: 'Selected truck not found.',
        errors: [{ field: 'truckId', message: 'Truck not found' }],
      });
    }
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Selected driver not found.',
        errors: [{ field: 'driverId', message: 'Driver not found' }],
      });
    }
    if (truck.status === 'On Trip') {
      return res.status(400).json({
        success: false,
        message: `Truck ${truck.registrationNumber} is already On Trip and cannot be double-booked.`,
        errors: [{ field: 'truckId', message: 'Truck is already On Trip' }],
      });
    }
    if (driver.status === 'On Trip') {
      return res.status(400).json({
        success: false,
        message: `Driver ${driver.name} is already On Trip and cannot be double-assigned.`,
        errors: [{ field: 'driverId', message: 'Driver is already On Trip' }],
      });
    }

    const trackingId = booking.trackingId || (await generateTrackingId());
    booking.assignedTruck = truck._id;
    booking.assignedDriver = driver._id;
    booking.trackingId = trackingId;
    booking.status = 'Truck Assigned';
    booking.statusHistory.push({
      status: 'Truck Assigned',
      note: `Truck ${truck.registrationNumber} & driver ${driver.name} assigned. Tracking ID: ${trackingId}`,
      by: req.user?.email || req.user?.id || 'admin',
      at: new Date(),
    });
    await booking.save();

    truck.status = 'On Trip';
    driver.status = 'On Trip';
    driver.assignedTruck = truck._id;
    await Promise.all([
      truck.save(),
      driver.save(),
      Shipment.create({
        trackingId,
        booking: booking._id,
        truck: truck._id,
        driver: driver._id,
        status: 'Truck Assigned',
        history: [
          {
            status: 'Booking Confirmed',
            note: 'Booking confirmed for dispatch.',
            by: req.user?.email || 'admin',
            at: booking.createdAt || new Date(),
          },
          {
            status: 'Truck Assigned',
            note: `${truck.type} (${truck.registrationNumber}) assigned with driver ${driver.name}.`,
            by: req.user?.email || 'admin',
            at: new Date(),
          },
        ],
      }),
      recordAudit({
        req,
        action: 'ASSIGN_TRUCK_DRIVER',
        entity: 'Booking',
        entityId: booking.bookingId,
        after: { trackingId, truckId: truck._id, driverId: driver._id },
      }),
    ]);

    Promise.resolve(
      notifyStatusUpdate(booking, `Truck assigned. Tracking ID: ${trackingId}`)
    ).catch(() => {});

    return res.json({ success: true, data: booking });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/admin/bookings/:id/notes (Admin/Staff)
 */
export async function addInternalNote(req, res, next) {
  try {
    const note = String(req.body?.note || '').trim();
    if (!note) {
      return res.status(400).json({
        success: false,
        message: 'Note text is required.',
        errors: [{ field: 'note', message: 'Note is required' }],
      });
    }
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }
    booking.internalNotes.push({
      note,
      by: req.user?.email || 'staff',
      at: new Date(),
    });
    await booking.save();
    return res.json({ success: true, data: booking.internalNotes });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/admin/bookings/export/csv (Admin/Staff)
 */
export async function exportBookingsCsv(req, res, next) {
  try {
    const bookings = await Booking.find({}).sort({ createdAt: -1 }).limit(1000);
    const header = [
      'Booking ID',
      'Customer',
      'Mobile',
      'Pickup City',
      'Delivery City',
      'Goods',
      'Weight',
      'Truck Type',
      'Status',
      'Tracking ID',
      'Created At',
    ];
    const rows = bookings.map((b) =>
      [
        b.bookingId,
        b.customer?.name || '',
        b.customer?.mobile || '',
        b.pickup?.city || '',
        b.delivery?.city || '',
        b.goods?.name || '',
        `${b.goods?.weight || ''} ${b.goods?.unit || ''}`,
        b.truckPreference?.type || '',
        b.status,
        b.trackingId || '',
        b.createdAt ? new Date(b.createdAt).toISOString() : '',
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );

    const csv = [header.join(','), ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="tilakmotors-bookings.csv"'
    );
    return res.send(csv);
  } catch (err) {
    return next(err);
  }
}
