const mongoose = require('mongoose');

/**
 * Itemized price quotes sent to customers for a Booking.
 */
const quoteSchema = new mongoose.Schema(
  {
    quoteId: { type: String, required: true, unique: true }, // TM-QT-2026-0001
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
    },
    amount: { type: Number, required: true, min: 0 }, // Final total in INR
    breakdown: [{ label: String, amount: Number }],
    gstPercent: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
    validUntil: { type: Date, required: true },
    note: String,
    status: {
      type: String,
      enum: ['Sent', 'Accepted', 'Rejected', 'Expired'],
      default: 'Sent',
    },
    sentAt: { type: Date, default: Date.now },
    respondedAt: Date,
    rejectReason: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

quoteSchema.index({ booking: 1, createdAt: -1 });
quoteSchema.index({ status: 1, validUntil: 1 });

module.exports = mongoose.model('Quote', quoteSchema);
