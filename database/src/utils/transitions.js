/**
 * Allowed booking status transitions for TilakMotors.
 */
const TRANSITIONS = {
  'Enquiry Received': ['Quote Sent', 'Rejected', 'Cancelled'],
  'Quote Sent': ['Confirmed', 'Rejected', 'Expired', 'Cancelled'],
  Confirmed: ['Truck Assigned', 'Cancelled'],
  'Truck Assigned': ['Picked Up', 'Cancelled'],
  'Picked Up': ['In Transit'],
  'In Transit': ['Delivered'],
  Delivered: [],
  Rejected: [],
  Cancelled: [],
  Expired: ['Quote Sent'],
};

/**
 * Check whether a booking status transition from `from` to `to` is allowed.
 */
function canTransition(from, to) {
  const allowed = TRANSITIONS[from] || [];
  return allowed.includes(to);
}

module.exports = {
  TRANSITIONS,
  canTransition,
};
