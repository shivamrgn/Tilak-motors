import mongoose from 'mongoose';

const driverSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true, index: true },
    alternatePhone: { type: String, trim: true, default: '' },
    address: { type: String, trim: true, default: '' },
    licenseNumber: { type: String, required: true, trim: true, uppercase: true },
    licenseType: {
      type: String,
      enum: ['HMV', 'LMV-Transport', 'LMV', 'MCWG', 'Other'],
      default: 'HMV',
    },
    licenseExpiry: { type: Date, required: true },
    aadhaarLast4: { type: String, trim: true, maxlength: 4, default: '' },
    photo: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Available', 'On Trip', 'Off Duty'],
      default: 'Available',
      index: true,
    },
    assignedTruck: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Truck',
      default: null,
    },
    joiningDate: { type: Date, default: Date.now },
    salaryNotes: { type: String, trim: true, default: '' },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const Driver =
  mongoose.models.Driver || mongoose.model('Driver', driverSchema);
