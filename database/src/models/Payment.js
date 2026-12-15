const mongoose = require('mongoose');

/**
 * Payment records per booking (record-keeping only, no online gateway).
 * Automatically computes status ('Unpaid' | 'Partially Paid' | 'Paid') on save.
 */
const paymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
    },
    totalAmount: { type: Number, required: true, min: 0 },
    entries: [
      {
        amount: { type: Number, required: true, min: 0 },
        mode: {
          type: String,
          enum: ['Cash', 'UPI', 'Bank Transfer', 'Cheque'],
          required: true,
        },
        reference: String,
        paidOn: { type: Date, default: Date.now },
        note: String,
        recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      },
    ],
    status: {
      type: String,
      enum: ['Unpaid', 'Partially Paid', 'Paid'],
      default: 'Unpaid',
    },
  },
  { timestamps: true }
);

paymentSchema.pre('save', function (next) {
  const paid = (this.entries || []).reduce((sum, entry) => sum + (entry.amount || 0), 0);
  this.status =
    paid <= 0
      ? 'Unpaid'
      : paid < this.totalAmount
        ? 'Partially Paid'
        : 'Paid';
  next();
});

paymentSchema.index({ booking: 1 });
paymentSchema.index({ status: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
