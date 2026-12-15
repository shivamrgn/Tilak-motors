import { useState } from 'react';
import {
  Search,
  CheckCircle2,
  Circle,
  Truck,
  MapPin,
  User,
  Phone,
  Info,
  AlertCircle,
} from 'lucide-react';
import SEO from '../components/common/SEO';
import { TrackingSkeleton } from '../components/ui/Skeleton';
import { trackShipment } from '../services/trackingService';
import { formatDateTime } from '../utils/formatters';
import siteConfig from '../config/site';

const TIMELINE_STEPS = [
  'Booking Confirmed',
  'Truck Assigned',
  'Goods Picked Up',
  'In Transit',
  'Delivered',
];

const TRACKING_ID_REGEX = /^TRK\d{4,}$/i;

export default function Tracking() {
  const [trackingId, setTrackingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [shipment, setShipment] = useState(null);
  const [error, setError] = useState('');

  const performLookup = async (idToSearch) => {
    const cleaned = idToSearch.trim().toUpperCase();
    setError('');

    if (!cleaned) {
      setError('Please enter your Tracking ID (e.g. TRK2026001).');
      setShipment(null);
      return;
    }

    if (!TRACKING_ID_REGEX.test(cleaned)) {
      setError(
        'Invalid Tracking ID format. Expected format like TRK2026001.'
      );
      setShipment(null);
      return;
    }

    setLoading(true);
    try {
      const res = await trackShipment(cleaned);
      setShipment(res.data);
    } catch (err) {
      setShipment(null);
      setError(
        err?.message ||
          'Unable to fetch shipment status. Please check your connection or try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performLookup(trackingId);
  };

  const handleSampleClick = () => {
    setTrackingId('TRK2026001');
    performLookup('TRK2026001');
  };

  const currentStepIdx = shipment
    ? TIMELINE_STEPS.findIndex(
        (s) => s.toLowerCase() === shipment.status?.toLowerCase()
      )
    : -1;

  const historyByStatus = {};
  if (shipment?.history) {
    for (const entry of shipment.history) {
      historyByStatus[entry.status.toLowerCase()] = entry;
    }
  }

  return (
    <>
      <SEO
        title="Track Your Shipment"
        description="Track your TilakMotors shipment status using your Tracking ID (e.g. TRK2026001)."
        path="/track"
      />

      <section className="bg-navy text-white py-10 sm:py-12">
        <div className="container-app max-w-3xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-amber">
            Shipment Status
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-white mt-1">
            Track Your Shipment
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-2">
            Enter the Tracking ID shared by our dispatch team to view current
            transit milestones.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-6 flex flex-col sm:flex-row gap-3 max-w-xl mx-auto"
          >
            <label htmlFor="tracking-input" className="sr-only">
              Tracking ID
            </label>
            <input
              id="tracking-input"
              type="text"
              value={trackingId}
              onChange={(e) => setTrackingId(e.target.value)}
              placeholder="Enter Tracking ID (e.g. TRK2026001)"
              className="flex-1 rounded-xl border border-white/20 bg-white px-4 py-3 text-sm sm:text-base text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber px-6 py-3 text-sm sm:text-base font-bold text-navy hover:bg-amber-400 transition-colors disabled:opacity-60"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>{loading ? 'Checking...' : 'Track'}</span>
            </button>
          </form>

          <p className="text-xs text-slate-300 mt-3">
            Sample Tracking ID:{' '}
            <button
              type="button"
              onClick={handleSampleClick}
              className="font-mono font-semibold text-amber underline hover:text-amber-400"
            >
              TRK2026001
            </button>
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-14 bg-surface">
        <div className="container-app max-w-3xl space-y-6">
          {/* Manual Update Notice */}
          <div className="rounded-xl border border-amber/30 bg-amber-50 px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-navy">
            <Info className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p>{siteConfig.trackingNote}</p>
          </div>

          {loading && <TrackingSkeleton />}

          {!loading && error && (
            <div
              role="alert"
              className="bg-white rounded-xl border border-red-200 p-6 shadow-soft flex items-start gap-3"
            >
              <AlertCircle
                className="h-6 w-6 text-danger shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-heading text-base font-bold text-navy">
                  Tracking Lookup Issue
                </h2>
                <p className="text-sm text-slate-600 mt-1">{error}</p>
                <p className="text-xs text-slate-500 mt-2">
                  Need immediate help? Call{' '}
                  <a
                    href={siteConfig.contact.phoneHref}
                    className="font-semibold text-navy underline"
                  >
                    {siteConfig.contact.phoneDisplay}
                  </a>
                  .
                </p>
              </div>
            </div>
          )}

          {!loading && !error && !shipment && (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center shadow-soft">
              <Truck
                className="h-10 w-10 text-amber mx-auto mb-3"
                aria-hidden="true"
              />
              <h2 className="font-heading text-lg font-bold text-navy">
                Enter your Tracking ID above
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Example: <span className="font-mono font-semibold">TRK2026001</span>.
                You will see pickup/delivery cities, assigned truck type, driver
                details, and delivery milestones.
              </p>
            </div>
          )}

          {!loading && shipment && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-soft space-y-6">
              {/* Top Summary */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-200">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Tracking ID
                  </p>
                  <h2 className="font-heading text-2xl font-extrabold text-navy font-mono">
                    {shipment.trackingId}
                  </h2>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 text-amber-700 px-4 py-1.5 text-sm font-bold">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-600" />
                  {shipment.status}
                </span>
              </div>

              {/* Meta Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl bg-surface border border-slate-200 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
                    <MapPin className="h-4 w-4 text-amber-600" aria-hidden="true" />
                    <span>Route</span>
                  </div>
                  <p className="text-sm font-bold text-navy">
                    {shipment.pickupCity} → {shipment.deliveryCity}
                  </p>
                </div>

                <div className="rounded-xl bg-surface border border-slate-200 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
                    <Truck className="h-4 w-4 text-amber-600" aria-hidden="true" />
                    <span>Assigned Truck</span>
                  </div>
                  <p className="text-sm font-bold text-navy">
                    {shipment.truckType}
                  </p>
                </div>

                <div className="rounded-xl bg-surface border border-slate-200 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
                    <User className="h-4 w-4 text-amber-600" aria-hidden="true" />
                    <span>Driver</span>
                  </div>
                  <p className="text-sm font-bold text-navy">
                    {shipment.driverName}
                  </p>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <Phone className="h-3 w-3" aria-hidden="true" />
                    <span>{shipment.driverPhoneMasked}</span>
                  </p>
                </div>
              </div>

              {/* Vertical Timeline */}
              <div>
                <h3 className="font-heading text-base font-bold text-navy mb-4">
                  Shipment Timeline
                </h3>
                <ol className="space-y-0">
                  {TIMELINE_STEPS.map((stepName, idx) => {
                    const entry = historyByStatus[stepName.toLowerCase()];
                    const isCompleted =
                      currentStepIdx >= 0 && idx < currentStepIdx;
                    const isCurrent = idx === currentStepIdx;
                    const isLast = idx === TIMELINE_STEPS.length - 1;

                    return (
                      <li key={stepName} className="relative flex gap-4 pb-6 last:pb-0">
                        {!isLast && (
                          <span
                            aria-hidden="true"
                            className={`absolute left-[15px] top-8 bottom-0 w-0.5 ${
                              isCompleted ? 'bg-success' : 'bg-slate-200'
                            }`}
                          />
                        )}

                        <div className="relative z-10 shrink-0">
                          {isCompleted ? (
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-success text-white">
                              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                            </span>
                          ) : isCurrent ? (
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber text-navy ring-4 ring-amber-100">
                              <Truck className="h-4 w-4" aria-hidden="true" />
                            </span>
                          ) : (
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-400 border border-slate-200">
                              <Circle className="h-4 w-4" aria-hidden="true" />
                            </span>
                          )}
                        </div>

                        <div
                          className={`flex-1 rounded-xl p-3.5 border ${
                            isCurrent
                              ? 'bg-amber-50/60 border-amber/40'
                              : isCompleted
                                ? 'bg-surface border-slate-200'
                                : 'bg-white border-slate-100 opacity-70'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-heading text-sm font-bold text-navy">
                              {stepName}
                              {isCurrent && (
                                <span className="ml-2 text-[11px] font-semibold uppercase tracking-wide text-amber-700">
                                  (Current)
                                </span>
                              )}
                            </p>
                            {entry?.at && (
                              <span className="text-xs font-medium text-slate-500">
                                {formatDateTime(entry.at)}
                              </span>
                            )}
                          </div>
                          {entry?.note ? (
                            <p className="text-xs sm:text-sm text-slate-600 mt-1">
                              {entry.note}
                            </p>
                          ) : (
                            <p className="text-xs text-slate-400 mt-1">
                              Pending update
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
