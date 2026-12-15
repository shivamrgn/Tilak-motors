const cron = require('node-cron');
const Quote = require('../models/Quote');
const Booking = require('../models/Booking');

/**
 * Marks all "Sent" quotes whose `validUntil` has passed as "Expired",
 * and updates their linked "Quote Sent" bookings to "Expired".
 */
async function expireStaleQuotes(now = new Date()) {
  const staleQuotes = await Quote.find({
    status: 'Sent',
    validUntil: { $lt: now },
  });

  if (!staleQuotes.length) {
    return { expiredQuotes: 0, expiredBookings: 0 };
  }

  const quoteIds = staleQuotes.map((q) => q._id);
  const bookingIds = staleQuotes.map((q) => q.booking);

  await Quote.updateMany(
    { _id: { $in: quoteIds } },
    { $set: { status: 'Expired' } }
  );

  const bookingRes = await Booking.updateMany(
    { _id: { $in: bookingIds }, status: 'Quote Sent' },
    {
      $set: { status: 'Expired' },
      $push: {
        statusHistory: {
          status: 'Expired',
          note: 'Quote validity expired automatically by daily cron job.',
          at: now,
        },
      },
    }
  );

  return {
    expiredQuotes: staleQuotes.length,
    expiredBookings: bookingRes.modifiedCount || 0,
  };
}

/**
 * Schedule daily job at 00:05 IST (Asia/Kolkata).
 */
function startQuoteExpiryCron() {
  return cron.schedule(
    '5 0 * * *',
    async () => {
      try {
        const result = await expireStaleQuotes();
        console.log('[QuoteExpiryCron]', result);
      } catch (err) {
        console.error('[QuoteExpiryCron] Error:', err);
      }
    },
    { timezone: 'Asia/Kolkata' }
  );
}

module.exports = {
  expireStaleQuotes,
  startQuoteExpiryCron,
};
