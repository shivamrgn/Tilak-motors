const mongoose = require('mongoose');

/**
 * Pricing rate cards by truck type + optional fixed route rates.
 */
const rateCardSchema = new mongoose.Schema(
  {
    truckType: { type: String, required: true, unique: true },
    ratePerKm: { type: Number, required: true },
    minCharge: { type: Number, default: 0 },
    loadingCharge: { type: Number, default: 0 },
    waitingPerHour: { type: Number, default: 0 },
    gstPercent: { type: Number, default: 5 },
    routeRates: [{ fromCity: String, toCity: String, fixedPrice: Number }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('RateCard', rateCardSchema);
