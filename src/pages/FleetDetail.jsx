import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Weight,
  Ruler,
  ShieldCheck,
  Phone,
  MessageCircle,
  CheckCircle2,
} from 'lucide-react';
import SEO from '../components/common/SEO';
import BookingCTA from '../components/common/BookingCTA';
import { getTruckById } from '../services/fleetService';
import {
  formatDimensions,
  maskRegistrationNumber,
} from '../utils/formatters';
import siteConfig from '../config/site';

export default function FleetDetail() {
  const { id } = useParams();
  const [truck, setTruck] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getTruckById(id)
      .then((res) => {
        if (active && res?.success) {
          setTruck(res.data);
          setActiveImage(0);
        } else if (active) {
          setTruck(null);
        }
      })
      .catch(() => {
        if (active) setTruck(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container-app py-12">
        <div className="animate-pulse space-y-6">
          <div className="h-5 bg-slate-200 rounded w-32" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="h-80 bg-slate-200 rounded-xl" />
            <div className="space-y-4">
              <div className="h-8 bg-slate-200 rounded w-2/3" />
              <div className="h-5 bg-slate-200 rounded w-1/3" />
              <div className="h-28 bg-slate-100 rounded-xl" />
              <div className="h-12 bg-slate-200 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!truck) {
    return (
      <>
        <SEO title="Truck Not Found" path={`/fleet/${id}`} />
        <div className="container-app py-16 text-center max-w-md">
          <h1 className="font-heading text-2xl font-bold text-navy mb-2">
            Truck Not Found
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            The vehicle you are looking for is not listed or may have been
            removed.
          </p>
          <Link
            to="/fleet"
            className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-3 text-sm font-semibold text-white hover:bg-navy-700"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Fleet</span>
          </Link>
        </div>
      </>
    );
  }

  const isAvailable = truck.status === 'Available';
  const maskedReg = maskRegistrationNumber(truck.registrationNumber);
  const images = truck.images?.length
    ? truck.images
    : ['/images/trucks/hero-truck.svg'];

  return (
    <>
      <SEO
        title={`${truck.type} (${truck.capacityTons} Ton)`}
        description={`Book ${truck.type} (${truck.capacityTons} Ton, ${formatDimensions(
          truck.dimensions
        )}) with ${siteConfig.businessName}.`}
        path={`/fleet/${truck._id}`}
      />

      <section className="py-8 sm:py-12 bg-surface">
        <div className="container-app">
          <Link
            to="/fleet"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-amber-600 mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to All Trucks</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Photo Gallery */}
            <div className="lg:col-span-6 space-y-3">
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-soft">
                <img
                  src={images[activeImage]}
                  alt={`${truck.type} view ${activeImage + 1}`}
                  className="w-full h-64 sm:h-80 object-cover"
                />
              </div>
              {images.length > 1 && (
                <div className="flex gap-3">
                  {images.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setActiveImage(idx)}
                      className={`h-16 w-24 rounded-lg overflow-hidden border-2 transition-all ${
                        activeImage === idx
                          ? 'border-amber shadow-sm'
                          : 'border-slate-200 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${truck.type} thumbnail ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-soft space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold mb-2 ${
                      truck.ownership === 'Owned'
                        ? 'bg-navy-50 text-navy border border-navy/15'
                        : 'bg-amber-50 text-amber-700 border border-amber/30'
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    {truck.ownership === 'Owned'
                      ? 'TilakMotors Owned'
                      : 'Attached Partner'}
                  </span>
                  <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy">
                    {truck.type}
                  </h1>
                  <p className="text-sm font-mono text-slate-500 mt-1">
                    Registration: {maskedReg}
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                    isAvailable
                      ? 'bg-green-100 text-green-800'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isAvailable ? 'bg-success' : 'bg-slate-500'
                    }`}
                  />
                  {truck.status}
                </span>
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl bg-surface border border-slate-200 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
                    <Weight className="h-4 w-4 text-amber-600" aria-hidden="true" />
                    <span>Load Capacity</span>
                  </div>
                  <p className="font-heading text-xl font-bold text-navy">
                    {truck.capacityTons} Tons
                  </p>
                </div>

                <div className="rounded-xl bg-surface border border-slate-200 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
                    <Ruler className="h-4 w-4 text-amber-600" aria-hidden="true" />
                    <span>Body Dimensions (L × W × H)</span>
                  </div>
                  <p className="font-heading text-xl font-bold text-navy">
                    {formatDimensions(truck.dimensions)}
                  </p>
                </div>
              </div>

              {truck.bestFor && (
                <div className="rounded-xl bg-navy-50/70 border border-navy/10 p-4 flex items-start gap-3">
                  <CheckCircle2
                    className="h-5 w-5 text-navy shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-navy">
                      Best Suited For
                    </p>
                    <p className="text-sm text-slate-700 mt-0.5">
                      {truck.bestFor}
                    </p>
                  </div>
                </div>
              )}

              {/* CTAs */}
              <div className="pt-2 space-y-3">
                <BookingCTA
                  label={
                    isAvailable
                      ? 'Book This Truck'
                      : 'Enquire About Similar Truck'
                  }
                  to={`/book?truck=${encodeURIComponent(truck.type)}&truckId=${encodeURIComponent(truck._id)}`}
                  size="lg"
                  className="w-full"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href={siteConfig.contact.phoneHref}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-navy hover:bg-slate-50 transition-colors"
                  >
                    <Phone className="h-4 w-4 text-amber-600" aria-hidden="true" />
                    <span>Call Dispatch</span>
                  </a>
                  <a
                    href={siteConfig.contact.getWhatsappUrl(
                      `Hello TilakMotors, I want to enquire about ${truck.type} (${maskedReg}).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-success/10 text-green-800 border border-success/20 px-4 py-2.5 text-sm font-semibold hover:bg-success/20 transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
