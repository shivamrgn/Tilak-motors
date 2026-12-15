import mongoose from 'mongoose';

const documentExpirySchema = new mongoose.Schema(
  {
    number: { type: String, trim: true, default: '' },
    expiryDate: { type: Date, default: null },
    fileUrl: { type: String, default: '' },
  },
  { _id: false }
);

const truckSchema = new mongoose.Schema(
  {
    registrationNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    type: { type: String, required: true, trim: true },
    makeModel: { type: String, trim: true, default: '' },
    capacityTons: { type: Number, required: true, min: 0.1 },
    dimensions: {
      lengthFt: { type: Number, default: 14 },
      widthFt: { type: Number, default: 6 },
      heightFt: { type: Number, default: 6 },
    },
    ownership: {
      type: String,
      enum: ['Owned', 'Attached'],
      default: 'Owned',
    },
    ownerName: { type: String, trim: true, default: '' },
    ownerPhone: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['Available', 'On Trip', 'Maintenance', 'Unavailable'],
      default: 'Available',
      index: true,
    },
    images: { type: [String], default: [] },
    documents: {
      rc: { type: documentExpirySchema, default: () => ({}) },
      insurance: { type: documentExpirySchema, default: () => ({}) },
      permit: { type: documentExpirySchema, default: () => ({}) },
      fitness: { type: documentExpirySchema, default: () => ({}) },
      puc: { type: documentExpirySchema, default: () => ({}) },
    },
    gpsDeviceId: { type: String, trim: true, default: '' },
    notes: { type: String, trim: true, default: '' },
    showOnWebsite: { type: Boolean, default: true, index: true },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const Truck =
  mongoose.models.Truck || mongoose.model('Truck', truckSchema);
