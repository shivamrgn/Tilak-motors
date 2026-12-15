const mongoose = require('mongoose');

/**
 * Atomic sequence counter for year-resettable business IDs
 * (e.g., "booking-2026", "quote-2026", "tracking-2026").
 */
const counterSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    seq: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Counter', counterSchema);
