const COLOR_MAP = {
  'Enquiry Received': 'bg-blue-100 text-blue-800 border-blue-200',
  'Quote Sent': 'bg-amber-100 text-amber-800 border-amber-200',
  Sent: 'bg-amber-100 text-amber-800 border-amber-200',
  Confirmed: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  Accepted: 'bg-green-100 text-green-800 border-green-200',
  'Booking Confirmed': 'bg-indigo-100 text-indigo-800 border-indigo-200',
  'Truck Assigned': 'bg-purple-100 text-purple-800 border-purple-200',
  'Picked Up': 'bg-cyan-100 text-cyan-800 border-cyan-200',
  'Goods Picked Up': 'bg-cyan-100 text-cyan-800 border-cyan-200',
  'In Transit': 'bg-orange-100 text-orange-800 border-orange-200',
  Delivered: 'bg-green-100 text-green-800 border-green-200',
  Available: 'bg-green-100 text-green-800 border-green-200',
  Paid: 'bg-green-100 text-green-800 border-green-200',
  'On Trip': 'bg-amber-100 text-amber-800 border-amber-200',
  'Partially Paid': 'bg-amber-100 text-amber-800 border-amber-200',
  Maintenance: 'bg-slate-200 text-slate-700 border-slate-300',
  'Off Duty': 'bg-slate-200 text-slate-700 border-slate-300',
  Unavailable: 'bg-slate-200 text-slate-700 border-slate-300',
  Rejected: 'bg-red-100 text-red-800 border-red-200',
  Cancelled: 'bg-red-100 text-red-800 border-red-200',
  Expired: 'bg-red-100 text-red-800 border-red-200',
  Unpaid: 'bg-red-100 text-red-800 border-red-200',
};

export default function StatusBadge({ status }) {
  const cls =
    COLOR_MAP[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
}
