const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema(
  {
    state: { type: String, required: true },
    city: { type: String, required: true, trim: true },
    address: { type: String, required: true, minlength: 10 },
    pincode: { type: String, required: true, match: /^\d{6}$/ },
    contactName: String,
    contactMobile: { type: String, match: /^[6-9]\d{9}$/ },
  },
  { _id: false }
);

const STATUSES = [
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
];

/**
 * Customer booking enquiries and lifecycle state.
 */
const bookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, required: true, unique: true }, // TM-BK-2026-0001

    customer: {
      name: { type: String, required: true, trim: true },
      mobile: { type: String, required: true, match: /^[6-9]\d{9}$/ },
      alternateMobile: String,
      email: { type: String, lowercase: true, trim: true },
      type: {
        type: String,
        enum: ['Individual', 'Business'],
        default: 'Individual',
      },
      companyName: String,
      gstNumber: String,
    },

    pickup: { type: addressSchema, required: true },
    delivery: { type: addressSchema, required: true },

    schedule: {
      pickupDate: { type: Date, required: true },
      timeSlot: {
        type: String,
        enum: ['Morning', 'Afternoon', 'Evening', 'Flexible'],
        default: 'Flexible',
      },
      deliveryPreference: {
        type: String,
        enum: ['Standard', 'Urgent', 'Flexible date'],
        default: 'Standard',
      },
      expectedDeliveryDate: Date,
    },

    goods: {
      name: { type: String, required: true },
      category: {
        type: String,
        enum: [
          'Household',
          'Furniture',
          'Electronics',
          'Construction Material',
          'Industrial/Machinery',
          'Agricultural',
          'FMCG/Retail',
          'Textile',
          'Other',
        ],
      },
      weight: { type: Number, required: true, min: 0 },
      unit: { type: String, enum: ['kg', 'ton'], default: 'kg' },
      packages: Number,
      value: Number,
      loadType: { type: String, enum: ['FTL', 'PTL'], default: 'FTL' },
      needLoadingHelp: { type: Boolean, default: false },
      needInsurance: { type: Boolean, default: false },
      instructions: { type: String, maxlength: 500 },
      photos: [String],
    },

    truckPreference: {
      type: { type: String, default: 'Any' },
      capacityRequiredTons: Number,
      truckId: { type: mongoose.Schema.Types.ObjectId, ref: 'Truck' },
    },

    status: { type: String, enum: STATUSES, default: 'Enquiry Received' },
    statusHistory: [
      {
        status: String,
        note: String,
        by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        at: { type: Date, default: Date.now },
      },
    ],

    quote: { type: mongoose.Schema.Types.ObjectId, ref: 'Quote' },
    assignedTruck: { type: mongoose.Schema.Types.ObjectId, ref: 'Truck' },
    assignedDriver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    trackingId: { type: String, unique: true, sparse: true }, // TRK2026001

    internalNotes: [
      {
        text: String,
        by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        at: { type: Date, default: Date.now },
      },
    ],

    source: { type: String, enum: ['web', 'whatsapp', 'phone'], default: 'web' },
    consentGiven: { type: Boolean, default: false },
  },
  { timestamps: true }
);

bookingSchema.index({ 'customer.mobile': 1 });
bookingSchema.index({ status: 1, createdAt: -1 });
bookingSchema.index({ 'pickup.city': 1, 'delivery.city': 1 });
bookingSchema.index({ 'schedule.pickupDate': 1 });

module.exports = mongoose.model('Booking', bookingSchema);
module.exports.STATUSES = STATUSES;
