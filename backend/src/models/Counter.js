import mongoose from 'mongoose';

const counterSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    seq: { type: Number, default: 0 },
  },
  { versionKey: false }
);

export const Counter =
  mongoose.models.Counter || mongoose.model('Counter', counterSchema);

/**
 * Atomically increment a named counter and format the ID.
 */
export async function getNextSequence(key) {
  const doc = await Counter.findByIdAndUpdate(
    key,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return doc.seq;
}

export async function generateBookingId() {
  const year = new Date().getFullYear();
  const seq = await getNextSequence(`booking-${year}`);
  return `TM-BK-${year}-${String(seq).padStart(4, '0')}`;
}

export async function generateQuoteId() {
  const year = new Date().getFullYear();
  const seq = await getNextSequence(`quote-${year}`);
  return `TM-QT-${year}-${String(seq).padStart(4, '0')}`;
}

export async function generateTrackingId() {
  const year = new Date().getFullYear();
  const seq = await getNextSequence(`tracking-${year}`);
  return `TRK${year}${String(seq).padStart(3, '0')}`;
}
