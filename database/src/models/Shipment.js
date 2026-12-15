const mongoose = require('mongoose');

const SHIPMENT_STATUSES = [
  'Booking Confirmed',
  'Truck Assigned',
  'Goods Picked Up',
  'In Transit',
  'Delivered',
];

/**
 * Shipment tracking milestones and POD for an assigned booking.
 */
const shipmentSchema = new mongoose.Schema(
  {
    trackingId: { type: String, required: true, unique: true }, // TRK2026001
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      unique: true,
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
    },
    history: [
      {
        status: String,
        note: String,
        location: String, // Manual city / landmark
        photoUrl: String,
        by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        at: { type: Date, default: Date.now },
      },
    ],
    proof: {
      receiverName: String,
      photoUrl: String,
      deliveredAt: Date,
    },
    gps: {
      // Reserved for future live GPS tracking
      lastLat: Number,
      lastLng: Number,
      updatedAt: Date,
    },
  },
  { timestamps: true }
);

shipmentSchema.index({ status: 1, createdAt: -1 });
shipmentSchema.index({ truck: 1, status: 1 });
shipmentSchema.index({ driver: 1, status: 1 });

module.exports = mongoose.model('Shipment', shipmentSchema);
module.exports.SHIPMENT_STATUSES = SHIPMENT_STATUSES;
