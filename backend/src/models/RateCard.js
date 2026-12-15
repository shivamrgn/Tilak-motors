import mongoose from 'mongoose';

const routeRateSchema = new mongoose.Schema(
  {
    fromCity: { type: String, required: true, trim: true },
    toCity: { type: String, required: true, trim: true },
    fixedPrice: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const rateCardSchema = new mongoose.Schema(
  {
    truckType: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    baseRatePerKm: { type: Number, required: true, min: 0 },
    minCharge: { type: Number, required: true, min: 0 },
    loadingCharge: { type: Number, default: 0, min: 0 },
    waitingChargePerHour: { type: Number, default: 0, min: 0 },
    gstPercent: { type: Number, default: 5, min: 0, max: 28 },
    routeRates: { type: [routeRateSchema], default: [] },
  },
  { timestamps: true }
);

export const RateCard =
  mongoose.models.RateCard || mongoose.model('RateCard', rateCardSchema);
