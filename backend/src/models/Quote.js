import mongoose from 'mongoose';

const breakdownItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const quoteSchema = new mongoose.Schema(
  {
    quoteId: { type: String, required: true, unique: true, index: true },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      index: true,
    },
    amount: { type: Number, required: true, min: 1 },
    breakdown: { type: [breakdownItemSchema], default: [] },
    currency: { type: String, default: 'INR' },
    validUntil: { type: Date, required: true },
    note: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['Sent', 'Accepted', 'Rejected', 'Expired'],
      default: 'Sent',
    },
    rejectionReason: { type: String, trim: true, default: '' },
    sentAt: { type: Date, default: Date.now },
    respondedAt: { type: Date, default: null },
    createdBy: { type: String, default: 'admin' },
  },
  { timestamps: true }
);

export const Quote =
  mongoose.models.Quote || mongoose.model('Quote', quoteSchema);
