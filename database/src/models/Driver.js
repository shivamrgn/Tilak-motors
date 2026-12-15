const mongoose = require('mongoose');

/**
 * Drivers operating Owned or Attached vehicles.
 * Stores only Aadhaar last 4 digits (never full Aadhaar).
 */
const driverSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, match: /^[6-9]\d{9}$/ },
    alternatePhone: String,
    address: String,
    licenseNumber: { type: String, required: true, unique: true },
    licenseType: String,
    licenseExpiry: Date,
    aadhaarLast4: { type: String, match: /^\d{4}$/ },
    photoUrl: String,
    status: {
      type: String,
      enum: ['Available', 'On Trip', 'Off Duty'],
      default: 'Available',
    },
    assignedTruck: { type: mongoose.Schema.Types.ObjectId, ref: 'Truck' },
    joiningDate: Date,
    paymentNotes: String,
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

driverSchema.index({ status: 1 });
driverSchema.index({ licenseExpiry: 1 });

module.exports = mongoose.model('Driver', driverSchema);
