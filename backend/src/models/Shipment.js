import mongoose from 'mongoose';

export const SHIPMENT_STATUSES = [
  'Booking Confirmed',
  'Truck Assigned',
  'Goods Picked Up',
  'In Transit',
  'Delivered',
];

const shipmentHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: SHIPMENT_STATUSES, required: true },
    note: { type: String, default: '' },
    location: { type: String, default: '' },
    photo: { type: String, default: '' },
    by: { type: String, default: 'admin' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const shipmentSchema = new mongoose.Schema(
  {
    trackingId: { type: String, required: true, unique: true, index: true },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      index: true,
    },
    truck: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Truck',
      required: true,
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver',
      required: true,
    },
    status: {
      type: String,
      enum: SHIPMENT_STATUSES,
      default: 'Truck Assigned',
      index: true,
    },
    history: { type: [shipmentHistorySchema], default: [] },
    proof: {
      receiverName: { type: String, default: '' },
      photo: { type: String, default: '' },
    },
    // Prepared for future live GPS tracking integration
    liveGps: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
      updatedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

export const Shipment =
  mongoose.models.Shipment || mongoose.model('Shipment', shipmentSchema);
