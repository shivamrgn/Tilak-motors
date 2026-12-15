import { RateCard } from '../models/RateCard.js';

/**
 * Calculate suggested freight price using RateCard rules.
 * Prepared so automatic distance calculation can be plugged in later.
 */
export async function calculateSuggestedPrice(
  distanceKm = 0,
  truckType = 'LCV',
  fromCity = '',
  toCity = ''
) {
  const card = await RateCard.findOne({
    truckType: new RegExp(`^${truckType}$`, 'i'),
  });

  if (!card) {
    return null;
  }

  // Check optional route-specific fixed price first
  if (fromCity && toCity && card.routeRates?.length) {
    const match = card.routeRates.find(
      (r) =>
        r.fromCity.toLowerCase() === fromCity.toLowerCase() &&
        r.toCity.toLowerCase() === toCity.toLowerCase()
    );
    if (match) {
      const gst = Math.round((match.fixedPrice * (card.gstPercent || 0)) / 100);
      return {
        source: 'route-fixed',
        baseFreight: match.fixedPrice,
        loadingCharge: card.loadingCharge || 0,
        gstAmount: gst,
        totalSuggested: match.fixedPrice + (card.loadingCharge || 0) + gst,
      };
    }
  }

  const km = Math.max(0, Number(distanceKm) || 0);
  const rawFreight = km * card.baseRatePerKm;
  const baseFreight = Math.max(card.minCharge, rawFreight);
  const loadingCharge = card.loadingCharge || 0;
  const subtotal = baseFreight + loadingCharge;
  const gstAmount = Math.round((subtotal * (card.gstPercent || 0)) / 100);

  return {
    source: 'rate-card',
    baseFreight,
    loadingCharge,
    gstAmount,
    totalSuggested: subtotal + gstAmount,
  };
}
