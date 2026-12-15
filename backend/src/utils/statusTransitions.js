export const ALLOWED_TRANSITIONS = {
  'Enquiry Received': ['Quote Sent', 'Rejected', 'Cancelled'],
  'Quote Sent': ['Confirmed', 'Rejected', 'Cancelled', 'Expired'],
  Confirmed: ['Truck Assigned', 'Cancelled'],
  'Truck Assigned': ['Picked Up', 'Cancelled'],
  'Picked Up': ['In Transit'],
  'In Transit': ['Delivered'],
  Delivered: [],
  Rejected: [],
  Cancelled: [],
  Expired: [],
};

export function isTransitionAllowed(fromStatus, toStatus) {
  const allowed = ALLOWED_TRANSITIONS[fromStatus] || [];
  return allowed.includes(toStatus);
}
