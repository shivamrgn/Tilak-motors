import mongoose from 'mongoose';

export const BOOKING_STATUSES = [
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

const addressSubSchema = new mongoose.Schema(
  {
    state: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    contactName: { type: String, required: true, trim: true },
    contactMobile: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: BOOKING_STATUSES, required: true },
    note: { type: String, default: '' },
    by: { type: String, default: 'system' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, required: true, unique: true, index: true },
    customer: {
      name: { type: String, required: true, trim: true },
      mobile: { type: String, required: true, trim: true, index: true },
      alternateMobile: { type: String, trim: true, default: '' },
      email: { type: String, trim: true, lowercase: true, default: '' },
      type: {
        type: String,
        enum: ['Individual', 'Business'],
        default: 'Individual',
      },
      companyName: { type: String, trim: true, default: '' },
      gstNumber: { type: String, trim: true, uppercase: true, default: '' },
    },
    pickup: { type: addressSubSchema, required: true },
    delivery: { type: addressSubSchema, required: true },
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
      expectedDeliveryDate: { type: Date, default: null },
    },
    goods: {
      name: { type: String, required: true, trim: true },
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
        required: true,
      },
      weight: { type: Number, required: true, min: 0.01 },
      unit: { type: String, enum: ['kg', 'ton'], default: 'ton' },
      packages: { type: Number, default: null },
      value: { type: Number, default: null },
      loadType: { type: String, enum: ['FTL', 'PTL'], default: 'FTL' },
      needLoadingHelp: { type: Boolean, default: false },
      needInsurance: { type: Boolean, default: false },
      instructions: { type: String, trim: true, maxlength: 500, default: '' },
      photos: { type: [String], default: [] },
    },
    truckPreference: {
      type: {
        type: String,
        enum: [
          'Any',
          'Mini Truck',
          'Pickup',
          'LCV',
          'Open Body',
          'Container',
          'Trailer',
        ],
        default: 'Any',
      },
      capacityRequiredTons: { type: Number, default: null },
      truckId: { type: String, default: '' },
    },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: 'Enquiry Received',
      index: true,
    },
    statusHistory: { type: [statusHistorySchema], default: [] },
    assignedTruck: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Truck',
      default: null,
    },
    assignedDriver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver',
      default: null,
    },
    internalNotes: [
      {
        note: { type: String, required: true, trim: true },
        by: { type: String, default: 'staff' },
        at: { type: Date, default: Date.now },
      },
    ],
    quote: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quote',
      default: null,
    },
    trackingId: { type: String, default: null, index: true },
    source: {
      type: String,
      enum: ['web', 'whatsapp', 'phone'],
      default: 'web',
    },
  },
  { timestamps: true }
);

bookingSchema.index({ createdAt: -1 });

export const Booking =
  mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
