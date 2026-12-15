import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Phone,
  MessageCircle,
  Printer,
  Send,
  Truck,
  XCircle,
  Plus,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  addBookingNoteApi,
  assignTruckDriverApi,
  createBookingQuoteApi,
  fetchAdminBookingById,
  fetchAdminDrivers,
  fetchAdminTrucks,
  updateBookingStatusApi,
} from '../services/adminDataService';
import StatusBadge from '../components/StatusBadge';
import siteConfig from '../../config/site';
import { formatDateTime } from '../../utils/formatters';

export default function BookingDetail() {
  const { id } = useParams();
  const queryClient = useQueryClient();

  const { data: booking, isLoading } = useQuery({
    queryKey: ['admin-booking', id],
    queryFn: () => fetchAdminBookingById(id),
  });
  const { data: trucks = [] } = useQuery({
    queryKey: ['admin-trucks'],
    queryFn: fetchAdminTrucks,
  });
  const { data: drivers = [] } = useQuery({
    queryKey: ['admin-drivers'],
    queryFn: fetchAdminDrivers,
  });

  const [noteText, setNoteText] = useState('');
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [quoteAmount, setQuoteAmount] = useState('28500');
  const [quoteValidUntil, setQuoteValidUntil] = useState(
    new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10)
  );
  const [quoteNote, setQuoteNote] = useState('');

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedTruckId, setSelectedTruckId] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState('');

  const noteMut = useMutation({
    mutationFn: (note) => addBookingNoteApi(id, note),
    onSuccess: () => {
      setNoteText('');
      toast.success('Internal note added');
      queryClient.invalidateQueries({ queryKey: ['admin-booking', id] });
    },
  });

  const quoteMut = useMutation({
    mutationFn: (payload) => createBookingQuoteApi(id, payload),
    onSuccess: () => {
      setShowQuoteModal(false);
      toast.success('Quote sent to customer');
      queryClient.invalidateQueries({ queryKey: ['admin-booking', id] });
    },
    onError: (err) => toast.error(err.message || 'Failed to send quote'),
  });

  const assignMut = useMutation({
    mutationFn: (payload) => assignTruckDriverApi(id, payload),
    onSuccess: () => {
      setShowAssignModal(false);
      toast.success('Truck & driver assigned! Tracking ID generated.');
      queryClient.invalidateQueries({ queryKey: ['admin-booking', id] });
      queryClient.invalidateQueries({ queryKey: ['admin-trucks'] });
      queryClient.invalidateQueries({ queryKey: ['admin-drivers'] });
    },
    onError: (err) => toast.error(err.message || 'Assignment failed'),
  });

  const cancelMut = useMutation({
    mutationFn: () =>
      updateBookingStatusApi(id, {
        status: 'Cancelled',
        note: 'Cancelled by admin',
      }),
    onSuccess: () => {
      toast.success('Booking cancelled');
      queryClient.invalidateQueries({ queryKey: ['admin-booking', id] });
    },
    onError: (err) => toast.error(err.message || 'Cannot cancel'),
  });

  if (isLoading) {
    return <div className="h-72 bg-white rounded-xl animate-pulse" />;
  }

  if (!booking) {
    return (
      <div className="bg-white rounded-xl p-8 text-center">
        <p className="font-heading text-lg font-bold text-navy">Booking not found</p>
        <Link to="/admin/bookings" className="text-sm text-amber-700 underline mt-2 inline-block">
          Back to Bookings
        </Link>
      </div>
    );
  }

  const availableTrucks = trucks.filter((t) => t.status === 'Available');
  const availableDrivers = drivers.filter((d) => d.status === 'Available');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          to="/admin/bookings"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-amber-700"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Bookings</span>
        </Link>

        <div className="flex flex-wrap gap-2">
          {booking.status === 'Enquiry Received' && (
            <button
              type="button"
              onClick={() => setShowQuoteModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber px-4 py-2 text-xs font-bold text-navy hover:bg-amber-400"
            >
              <Send className="h-4 w-4" />
              <span>Send Quote</span>
            </button>
          )}
          {booking.status === 'Confirmed' && (
            <button
              type="button"
              onClick={() => setShowAssignModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-4 py-2 text-xs font-bold text-white hover:bg-navy-700"
            >
              <Truck className="h-4 w-4 text-amber" />
              <span>Assign Truck &amp; Driver</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-navy hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            <span>Print Sheet</span>
          </button>
          {!['Delivered', 'Cancelled', 'Rejected'].includes(booking.status) && (
            <button
              type="button"
              onClick={() => cancelMut.mutate()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-danger hover:bg-red-100"
            >
              <XCircle className="h-4 w-4" />
              <span>Cancel</span>
            </button>
          )}
        </div>
      </div>

      {/* Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Booking Reference
          </p>
          <h1 className="font-heading text-2xl font-extrabold text-navy font-mono">
            {booking.bookingId}
          </h1>
          {booking.trackingId && (
            <p className="text-xs font-mono font-semibold text-amber-700 mt-1">
              Tracking ID: {booking.trackingId}
            </p>
          )}
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer & Route */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="font-heading text-lg font-bold text-navy">
                  {booking.customer?.name}
                </h2>
                <p className="text-xs text-slate-500">
                  {booking.customer?.type}
                  {booking.customer?.companyName ? ` • ${booking.customer.companyName}` : ''}
                </p>
              </div>
              <div className="flex gap-2 print:hidden">
                <a
                  href={`tel:+91${booking.customer?.mobile}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-navy-50 px-3 py-1.5 text-xs font-semibold text-navy"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>{booking.customer?.mobile}</span>
                </a>
                <a
                  href={siteConfig.contact.getWhatsappUrl(
                    `Hello ${booking.customer?.name}, regarding TilakMotors booking ${booking.bookingId}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-800"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl bg-surface p-4 border border-slate-100">
                <p className="text-xs font-bold uppercase text-amber-700 mb-1">
                  Pickup
                </p>
                <p className="font-semibold text-navy">
                  {booking.pickup?.city}, {booking.pickup?.state} – {booking.pickup?.pincode}
                </p>
                <p className="text-xs text-slate-600 mt-1">{booking.pickup?.address}</p>
              </div>
              <div className="rounded-xl bg-surface p-4 border border-slate-100">
                <p className="text-xs font-bold uppercase text-navy mb-1">
                  Delivery
                </p>
                <p className="font-semibold text-navy">
                  {booking.delivery?.city}, {booking.delivery?.state} – {booking.delivery?.pincode}
                </p>
                <p className="text-xs text-slate-600 mt-1">{booking.delivery?.address}</p>
              </div>
            </div>

            <div className="rounded-xl bg-surface p-4 border border-slate-100 text-sm">
              <p className="text-xs font-bold uppercase text-slate-500 mb-1">
                Goods &amp; Truck Preference
              </p>
              <p className="font-semibold text-navy">
                {booking.goods?.name} ({booking.goods?.category}) — {booking.goods?.weight}{' '}
                {booking.goods?.unit}
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Load: {booking.goods?.loadType} • Truck: {booking.truckPreference?.type}
              </p>
            </div>
          </div>

          {/* Internal Notes */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4 print:hidden">
            <h2 className="font-heading text-base font-bold text-navy">
              Internal Staff Notes
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (noteText.trim()) noteMut.mutate(noteText.trim());
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add internal note (not visible to customer)..."
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-navy px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" />
                <span>Add</span>
              </button>
            </form>
            <ul className="space-y-2 text-xs">
              {(booking.internalNotes || []).map((n, idx) => (
                <li key={idx} className="rounded-lg bg-slate-50 p-3 border border-slate-100">
                  <p className="text-navy font-medium">{n.note}</p>
                  <p className="text-slate-400 mt-0.5">
                    {n.by} • {formatDateTime(n.at)}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Status Timeline */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h2 className="font-heading text-base font-bold text-navy mb-4">
            Status History
          </h2>
          <ol className="space-y-3 text-xs">
            {(booking.statusHistory || []).map((h, idx) => (
              <li key={idx} className="rounded-lg bg-surface p-3 border border-slate-100">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge status={h.status} />
                  <span className="text-slate-400">{formatDateTime(h.at)}</span>
                </div>
                {h.note && <p className="text-slate-600 mt-1.5">{h.note}</p>}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Send Quote Modal */}
      {showQuoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              quoteMut.mutate({
                amount: Number(quoteAmount),
                validUntil: quoteValidUntil,
                note: quoteNote,
              });
            }}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-card space-y-4"
          >
            <h3 className="font-heading text-lg font-bold text-navy">
              Send Quote for {booking.bookingId}
            </h3>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                Total Amount (₹)
              </label>
              <input
                type="number"
                required
                min="1"
                value={quoteAmount}
                onChange={(e) => setQuoteAmount(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                Valid Until
              </label>
              <input
                type="date"
                required
                value={quoteValidUntil}
                onChange={(e) => setQuoteValidUntil(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                Note to Customer
              </label>
              <textarea
                rows={2}
                value={quoteNote}
                onChange={(e) => setQuoteNote(e.target.value)}
                placeholder="Includes toll & tarpaulin..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowQuoteModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={quoteMut.isPending}
                className="rounded-xl bg-amber px-4 py-2 text-sm font-bold text-navy"
              >
                Send Quote
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Assign Truck + Driver Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              assignMut.mutate({
                truckId: selectedTruckId,
                driverId: selectedDriverId,
              });
            }}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-card space-y-4"
          >
            <h3 className="font-heading text-lg font-bold text-navy">
              Assign Truck &amp; Driver
            </h3>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                Available Truck
              </label>
              <select
                required
                value={selectedTruckId}
                onChange={(e) => setSelectedTruckId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="">Select Truck</option>
                {availableTrucks.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.registrationNumber} — {t.type} ({t.capacityTons}T)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                Available Driver
              </label>
              <select
                required
                value={selectedDriverId}
                onChange={(e) => setSelectedDriverId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="">Select Driver</option>
                {availableDrivers.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name} ({d.phone}) — {d.licenseType}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAssignModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={assignMut.isPending}
                className="rounded-xl bg-navy px-4 py-2 text-sm font-bold text-white"
              >
                Assign &amp; Generate Tracking
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
