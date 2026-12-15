const Counter = require('../models/Counter');

/**
 * Atomically increment a named sequence counter in MongoDB.
 * Safe under concurrent requests (no duplicate IDs).
 */
async function nextSeq(key) {
  const doc = await Counter.findOneAndUpdate(
    { key },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return doc.seq;
}

const pad = (n, width) => String(n).padStart(width, '0');
const year = () => new Date().getFullYear();

exports.nextSeq = nextSeq;
exports.bookingId = async () =>
  `TM-BK-${year()}-${pad(await nextSeq(`booking-${year()}`), 4)}`; // TM-BK-2026-0001
exports.quoteId = async () =>
  `TM-QT-${year()}-${pad(await nextSeq(`quote-${year()}`), 4)}`; // TM-QT-2026-0001
exports.trackingId = async () =>
  `TRK${year()}${pad(await nextSeq(`tracking-${year()}`), 3)}`; // TRK2026001
