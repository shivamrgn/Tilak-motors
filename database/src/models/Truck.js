const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['RC', 'Insurance', 'Permit', 'Fitness', 'PUC'],
      required: true,
    },
    number: String,
    expiryDate: Date,
    fileUrl: String,
  },
  { _id: true }
);

/**
 * Owned and Attached trucks in the TilakMotors fleet.
 */
const truckSchema = new mongoose.Schema(
  {
    registrationNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    type: {
      type: String,
      required: true,
      enum: [
        'Mini Truck',
        'Pickup',
        'LCV',
        'Open Body',
        'Container',
        'Trailer',
      ],
    },
    makeModel: String,
    capacityTons: { type: Number, required: true, min: 0 },
    dimensions: { lengthFt: Number, widthFt: Number, heightFt: Number },
    ownership: { type: String, enum: ['Owned', 'Attached'], default: 'Owned' },
    owner: { name: String, phone: String }, // Only for Attached trucks
    status: {
      type: String,
      enum: ['Available', 'On Trip', 'Maintenance', 'Unavailable'],
      default: 'Available',
    },
    images: [String],
    documents: [documentSchema],
    defaultDriver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    gpsDeviceId: String, // Reserved for future live GPS tracking
    showOnWebsite: { type: Boolean, default: true },
    notes: String,
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

truckSchema.index({ status: 1, type: 1 });
truckSchema.index({ showOnWebsite: 1, isDeleted: 1 });
truckSchema.index({ 'documents.expiryDate': 1 });

module.exports = mongoose.model('Truck', truckSchema);
