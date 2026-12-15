import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      index: true,
    },
    bookingIdStr: { type: String, required: true, index: true },
    customerName: { type: String, required: true, trim: true },
    totalAmount: { type: Number, required: true, min: 0 },
    advanceReceived: { type: Number, default: 0, min: 0 },
    balance: { type: Number, default: 0, min: 0 },
    paymentMode: {
      type: String,
      enum: ['Cash', 'UPI', 'Bank Transfer', 'Cheque', '-'],
      default: '-',
    },
    referenceNumber: { type: String, trim: true, default: '' },
    paymentDate: { type: Date, default: Date.now },
    receiptNote: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['Unpaid', 'Partially Paid', 'Paid'],
      default: 'Unpaid',
      index: true,
    },
    createdBy: { type: String, default: 'admin' },
  },
  { timestamps: true }
);

paymentSchema.pre('validate', function (next) {
  const total = Number(this.totalAmount) || 0;
  const adv = Number(this.advanceReceived) || 0;
  this.balance = Math.max(0, total - adv);
  if (adv <= 0) {
    this.status = 'Unpaid';
  } else if (adv >= total) {
    this.status = 'Paid';
  } else {
    this.status = 'Partially Paid';
  }
  next();
});

export const Payment =
  mongoose.models.Payment || mongoose.model('Payment', paymentSchema);
