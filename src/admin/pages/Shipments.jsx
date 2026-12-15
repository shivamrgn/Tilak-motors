import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Navigation, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchShipments,
  updateShipmentStatusApi,
} from '../services/adminDataService';
import StatusBadge from '../components/StatusBadge';
import { formatDateTime } from '../../utils/formatters';

const NEXT_STATUS = {
  'Booking Confirmed': 'Truck Assigned',
  'Truck Assigned': 'Goods Picked Up',
  'Goods Picked Up': 'In Transit',
  'In Transit': 'Delivered',
  Delivered: null,
};

export default function AdminShipments() {
  const queryClient = useQueryClient();
  const { data: shipments = [], isLoading } = useQuery({
    queryKey: ['admin-shipments'],
    queryFn: fetchShipments,
  });

  const [activeShipment, setActiveShipment] = useState(null);
  const [note, setNote] = useState('');
  const [location, setLocation] = useState('');
  const [receiverName, setReceiverName] = useState('');

  const updateMut = useMutation({
    mutationFn: ({ id, payload }) => updateShipmentStatusApi(id, payload),
    onSuccess: () => {
      toast.success('Shipment status updated & customer notified');
      setActiveShipment(null);
      setNote('');
      setLocation('');
      setReceiverName('');
      queryClient.invalidateQueries({ queryKey: ['admin-shipments'] });
      queryClient.invalidateQueries({ queryKey: ['admin-trucks'] });
      queryClient.invalidateQueries({ queryKey: ['admin-drivers'] });
    },
    onError: (err) => toast.error(err.message || 'Update failed'),
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-navy">
          Active &amp; Past Shipments
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Update transit milestones and record proof of delivery.
        </p>
      </div>

      {isLoading ? (
        <div className="h-56 bg-white rounded-xl animate-pulse" />
      ) : shipments.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
          No shipments created yet. Assign a truck &amp; driver to a confirmed booking.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {shipments.map((s) => {
            const nextStatus = NEXT_STATUS[s.status];
            return (
              <div
                key={s._id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-lg font-extrabold text-navy">
                      {s.trackingId}
                    </p>
                    <p className="text-xs text-slate-500">
                      Booking: {s.booking?.bookingId} • {s.booking?.pickup?.city} →{' '}
                      {s.booking?.delivery?.city}
                    </p>
                  </div>
                  <StatusBadge status={s.status} />
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs rounded-xl bg-surface p-3 border border-slate-100">
                  <div>
                    <p className="text-slate-500">Truck</p>
                    <p className="font-semibold text-navy">
                      {s.truck?.registrationNumber} ({s.truck?.type})
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Driver</p>
                    <p className="font-semibold text-navy">
                      {s.driver?.name} ({s.driver?.phone})
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  {(s.history || []).slice(-3).map((h, i) => (
                    <div key={i} className="flex items-center justify-between text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-3 w-3 text-amber-600" />
                        <strong className="text-navy">{h.status}</strong>
                        {h.location ? `(${h.location})` : ''}
                      </span>
                      <span className="text-slate-400">{formatDateTime(h.at)}</span>
                    </div>
                  ))}
                </div>

                {nextStatus && (
                  <button
                    type="button"
                    onClick={() => setActiveShipment({ ...s, nextStatus })}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-navy py-2.5 text-xs font-bold text-white hover:bg-navy-700"
                  >
                    <Navigation className="h-3.5 w-3.5 text-amber" />
                    <span>Update to &ldquo;{nextStatus}&rdquo;</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {activeShipment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateMut.mutate({
                id: activeShipment._id,
                payload: {
                  status: activeShipment.nextStatus,
                  note,
                  location,
                  receiverName,
                },
              });
            }}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-card space-y-4"
          >
            <h2 className="font-heading text-lg font-bold text-navy">
              Update {activeShipment.trackingId} → {activeShipment.nextStatus}
            </h2>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                Location (City / Landmark)
              </label>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Surat NH-48 Toll"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                Note
              </label>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Status note for customer"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            {activeShipment.nextStatus === 'Delivered' && (
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Receiver Name *
                </label>
                <input
                  required
                  value={receiverName}
                  onChange={(e) => setReceiverName(e.target.value)}
                  placeholder="Name of person receiving goods"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveShipment(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateMut.isPending}
                className="rounded-xl bg-amber px-4 py-2 text-sm font-bold text-navy"
              >
                Save Update
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
