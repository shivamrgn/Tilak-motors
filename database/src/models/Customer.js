const mongoose = require('mongoose');

/**
 * Optional Customer CRM collection for storing tags and notes (keyed by mobile).
 */
const customerSchema = new mongoose.Schema(
  {
    mobile: { type: String, required: true, unique: true },
    name: String,
    email: String,
    companyName: String,
    tags: [{ type: String, enum: ['Regular', 'Corporate', 'VIP'] }],
    notes: String,
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Customer', customerSchema);
