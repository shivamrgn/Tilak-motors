import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  MessageCircle,
  Home,
  Printer,
} from 'lucide-react';
import siteConfig from '../../config/site';

export default function BookingSuccess({ bookingId, summary }) {
  const whatsappText = `Hello ${siteConfig.businessName}, I just submitted a booking enquiry.\nBooking ID: ${bookingId}\nRoute: ${summary.pickupCity} → ${summary.deliveryCity}\nGoods: ${summary.goodsName} (${summary.approxWeight} ${summary.unit})`;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-6">
      <div className="text-center space-y-3">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-success">
          <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
        </div>
        <span className="inline-block rounded-full bg-navy-50 px-3.5 py-1 text-xs font-bold text-navy font-mono">
          Booking ID: {bookingId}
        </span>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy">
          Enquiry Submitted Successfully!
        </h1>
        <p className="text-sm sm:text-base font-medium text-amber-700">
          Hamari team 2-4 ghante me aapse contact karegi.
        </p>
      </div>

      {/* Summary */}
      <div className="rounded-xl bg-surface border border-slate-200 p-5 space-y-3 text-sm">
        <h2 className="font-heading text-base font-bold text-navy border-b border-slate-200 pb-2">
          Enquiry Summary
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-slate-500">Customer</p>
            <p className="font-semibold text-navy">
              {summary.name} ({summary.mobile})
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Pickup Date</p>
            <p className="font-semibold text-navy">
              {summary.pickupDate} ({summary.pickupTimeSlot})
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Pickup</p>
            <p className="font-semibold text-navy">
              {summary.pickupCity}, {summary.pickupState} – {summary.pickupPincode}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Delivery</p>
            <p className="font-semibold text-navy">
              {summary.deliveryCity}, {summary.deliveryState} – {summary.deliveryPincode}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Goods</p>
            <p className="font-semibold text-navy">
              {summary.goodsName} ({summary.approxWeight} {summary.unit})
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Truck &amp; Load</p>
            <p className="font-semibold text-navy">
              {summary.truckType} • {summary.loadType}
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 print:hidden">
        <a
          href={siteConfig.contact.getWhatsappUrl(whatsappText)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-success px-5 py-3 text-sm font-bold text-white hover:bg-green-700 transition-colors"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>Chat on WhatsApp</span>
        </a>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-navy hover:bg-slate-50 transition-colors"
        >
          <Printer className="h-4 w-4 text-amber-600" aria-hidden="true" />
          <span>Download Summary (PDF)</span>
        </button>
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy px-5 py-3 text-sm font-semibold text-white hover:bg-navy-700 transition-colors"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
      </div>
    </div>
  );
}
