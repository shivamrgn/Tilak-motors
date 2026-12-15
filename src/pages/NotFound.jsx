import { Link } from 'react-router-dom';
import { Home, Truck, MapPin } from 'lucide-react';
import SEO from '../components/common/SEO';

export default function NotFound() {
  return (
    <>
      <SEO title="Page Not Found" path="/404" />
      <section className="py-16 sm:py-24 bg-surface">
        <div className="container-app max-w-lg text-center">
          <p className="font-heading text-6xl font-extrabold text-amber">404</p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-navy mt-2">
            Page Not Found
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2 mb-8">
            Looks like this route doesn&apos;t exist. Let&apos;s get you back on
            the highway.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-3 text-sm font-semibold text-white hover:bg-navy-700 transition-colors"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>Go Home</span>
            </Link>
            <Link
              to="/fleet"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-navy hover:bg-slate-50 transition-colors"
            >
              <Truck className="h-4 w-4 text-amber-600" aria-hidden="true" />
              <span>View Fleet</span>
            </Link>
            <Link
              to="/track"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-navy hover:bg-slate-50 transition-colors"
            >
              <MapPin className="h-4 w-4 text-amber-600" aria-hidden="true" />
              <span>Track Shipment</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
