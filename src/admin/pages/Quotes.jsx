import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, MessageCircle, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  createBookingQuoteApi,
  fetchAdminBookings,
  fetchQuotes,
  fetchRateCards,
} from '../services/adminDataService';
import StatusBadge from '../components/StatusBadge';
import siteConfig from '../../config/site';

export default function AdminQuotes() {
  const queryClient = useQueryClient();
  const { data: quotes = [], isLoading } = useQuery({
    queryKey: ['admin-quotes'],
    queryFn: fetchQuotes,
  });
  const { data: bookingsRes } = useQuery({
    queryKey: ['admin-bookings-for-quote'],
    queryFn: () => fetchAdminBookings({ status: 'Enquiry Received' }),
  });
  const { data: rateCards = [] } = useQuery({
    queryKey: ['admin-rate-cards'],
    queryFn: fetchRateCards,
  });

  const pendingBookings = bookingsRes?.data || [];

  const [showBuilder, setShowBuilder] = useState(false);
  const [bookingId, setBookingId] = useState('');
  const [rows, setRows] = useState([
    { label: 'Base Freight', amount: 24000 },
    { label: 'Loading', amount: 1500 },
    { label: 'Toll', amount: 1800 },
  ]);
  const [gstPercent, setGstPercent] = useState(5);
  const [validUntil, setValidUntil] = useState(
    new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10)
  );
  const [note, setNote] = useState('Includes tarpaulin cover & driver allowance.');

  const subtotal = rows.reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
  const gstAmount = Math.round((subtotal * (Number(gstPercent) || 0)) / 100);
  const grandTotal = subtotal + gstAmount;

  const selectedBooking = pendingBookings.find((b) => b._id === bookingId);
  const matchingCard = rateCards.find((c) =>
    selectedBooking?.truckPreference?.type
      ?.toLowerCase()
      .includes(c.truckType.toLowerCase())
  );

  const previewMsg = `Hello ${
    selectedBooking?.customer?.name || 'Customer'
  },\nQuote from ${siteConfig.businessName} for ${
    selectedBooking?.pickup?.city || 'Pickup'
  } → ${selectedBooking?.delivery?.city || 'Delivery'}:\n${rows
    .map((r) => `• ${r.label}: ₹${r.amount}`)
    .join('\n')}\n• GST (${gstPercent}%): ₹${gstAmount}\nTotal: ₹${grandTotal.toLocaleString(
    'en-IN'
  )}\nValid until: ${validUntil}\n${note ? `Note: ${note}` : ''}`;

  const createMut = useMutation({
    mutationFn: () =>
      createBookingQuoteApi(bookingId, {
        amount: grandTotal,
        breakdown: [
          ...rows.map((r) => ({ label: r.label, amount: Number(r.amount) || 0 })),
          { label: `GST (${gstPercent}%)`, amount: gstAmount },
        ],
        validUntil,
        note,
      }),
    onSuccess: () => {
      toast.success('Quote created and sent');
      setShowBuilder(false);
      queryClient.invalidateQueries({ queryKey: ['admin-quotes'] });
      queryClient.invalidateQueries({ queryKey: ['admin-bookings-for-quote'] });
    },
    onError: (err) => toast.error(err.message || 'Failed to create quote'),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-navy">
            Quotes
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Build itemized freight quotes and track customer acceptance.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowBuilder((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber px-4 py-2 text-xs sm:text-sm font-bold text-navy hover:bg-amber-400"
        >
          <Plus className="h-4 w-4" />
          <span>{showBuilder ? 'Close Builder' : 'Create Quote'}</span>
        </button>
      </div>

      {showBuilder && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-heading text-lg font-bold text-navy">
              Quote Builder
            </h2>

            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                Select Pending Enquiry
              </label>
              <select
                value={bookingId}
                onChange={(e) => setBookingId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="">Choose an enquiry...</option>
                {pendingBookings.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.bookingId} — {b.customer?.name} ({b.pickup?.city} → {b.delivery?.city})
                  </option>
                ))}
              </select>
              {matchingCard && (
                <p className="text-xs text-amber-700 mt-1">
                  Suggested Rate Card ({matchingCard.truckType}): ₹{matchingCard.baseRatePerKm}/km • Min ₹{matchingCard.minCharge} • Loading ₹{matchingCard.loadingCharge}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-navy">
                  Charge Breakdown
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setRows((prev) => [...prev, { label: 'Other', amount: 0 }])
                  }
                  className="text-xs font-semibold text-amber-700 hover:underline"
                >
                  + Add Row
                </button>
              </div>
              {rows.map((row, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={row.label}
                    onChange={(e) => {
                      const next = [...rows];
                      next[idx].label = e.target.value;
                      setRows(next);
                    }}
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    value={row.amount}
                    onChange={(e) => {
                      const next = [...rows];
                      next[idx].amount = e.target.value;
                      setRows(next);
                    }}
                    className="w-24 sm:w-32 rounded-xl border border-slate-200 px-2.5 sm:px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setRows((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-2 text-slate-400 hover:text-danger"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  GST %
                </label>
                <input
                  type="number"
                  min="0"
                  max="28"
                  value={gstPercent}
                  onChange={(e) => setGstPercent(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Valid Until
                </label>
                <input
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                Note to Customer
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <p className="font-heading text-lg font-extrabold text-navy">
                Total: ₹{grandTotal.toLocaleString('en-IN')}
              </p>
              <button
                type="button"
                disabled={!bookingId || createMut.isPending}
                onClick={() => createMut.mutate()}
                className="rounded-xl bg-navy px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-700 disabled:opacity-50"
              >
                Save &amp; Send Quote
              </button>
            </div>
          </div>

          {/* Preview */}
          <div className="lg:col-span-5 rounded-xl bg-surface border border-slate-200 p-4 flex flex-col justify-between space-y-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">
                Customer Message Preview
              </p>
              <pre className="whitespace-pre-wrap font-sans text-xs text-navy bg-white p-3.5 rounded-xl border border-slate-200">
                {previewMsg}
              </pre>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(previewMsg);
                  toast.success('Copied quote message');
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </button>
              <a
                href={`https://wa.me/91${selectedBooking?.customer?.mobile || ''}?text=${encodeURIComponent(
                  previewMsg
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-success px-3 py-2 text-xs font-bold text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Send WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Quotes Mobile Cards */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          <div className="h-32 bg-white rounded-xl animate-pulse" />
        ) : quotes.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-sm text-slate-500">
            No quotes yet.
          </div>
        ) : (
          quotes.map((q) => (
            <div
              key={q._id}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-bold text-navy">
                  {q.quoteId}
                </span>
                <StatusBadge status={q.status} />
              </div>
              <p className="text-sm font-semibold text-navy">
                ₹{Number(q.amount).toLocaleString('en-IN')}{' '}
                <span className="text-xs font-normal text-slate-500">
                  • {q.booking?.bookingId || '—'} ({q.booking?.customer?.name})
                </span>
              </p>
              <p className="text-xs text-slate-500">
                Valid until {new Date(q.validUntil).toLocaleDateString('en-IN')}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Quotes Table */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Quote ID</th>
              <th className="px-4 py-3">Booking / Customer</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Valid Until</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  Loading quotes...
                </td>
              </tr>
            ) : quotes.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No quotes yet.
                </td>
              </tr>
            ) : (
              quotes.map((q) => (
                <tr key={q._id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono font-bold text-navy">
                    {q.quoteId}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy">
                      {q.booking?.bookingId || '—'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {q.booking?.customer?.name}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-bold text-navy">
                    ₹{Number(q.amount).toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {new Date(q.validUntil).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={q.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
