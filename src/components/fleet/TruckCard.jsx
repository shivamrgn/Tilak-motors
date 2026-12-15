import { Link } from 'react-router-dom';
import { Weight, Ruler, ArrowRight, ShieldCheck } from 'lucide-react';
import {
  formatDimensions,
  maskRegistrationNumber,
} from '../../utils/formatters';

export default function TruckCard({ truck }) {
  const isAvailable = truck.status === 'Available';
  const maskedReg = maskRegistrationNumber(truck.registrationNumber);

  return (
    <article className="group bg-white rounded-xl border border-slate-200 shadow-soft hover:shadow-card transition-all duration-200 overflow-hidden flex flex-col">
      <Link
        to={`/fleet/${truck._id}`}
        className="relative block h-44 bg-navy-50 overflow-hidden"
      >
        <img
          src={truck.images?.[0] || '/images/trucks/hero-truck.svg'}
          alt={`${truck.type} — ${maskedReg}`}
          loading="lazy"
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <span
          className={`absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${
            isAvailable
              ? 'bg-green-100 text-green-800 border border-green-200'
              : 'bg-slate-200 text-slate-700 border border-slate-300'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isAvailable ? 'bg-success' : 'bg-slate-500'
            }`}
          />
          {truck.status}
        </span>
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <div className="mb-3">
          <Link to={`/fleet/${truck._id}`}>
            <h3 className="font-heading text-lg font-bold text-navy group-hover:text-amber-600 transition-colors">
              {truck.type}
            </h3>
          </Link>
          <p className="text-xs font-mono font-medium text-slate-500 mt-0.5">
            Reg: {maskedReg}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 my-2 text-xs">
          <div className="rounded-lg bg-surface p-2.5 border border-slate-100">
            <div className="flex items-center gap-1.5 text-slate-500 mb-0.5">
              <Weight className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
              <span>Capacity</span>
            </div>
            <p className="font-semibold text-navy">{truck.capacityTons} Ton</p>
          </div>
          <div className="rounded-lg bg-surface p-2.5 border border-slate-100">
            <div className="flex items-center gap-1.5 text-slate-500 mb-0.5">
              <Ruler className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
              <span>Dimensions</span>
            </div>
            <p className="font-semibold text-navy truncate">
              {formatDimensions(truck.dimensions)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-2 mb-4">
          <ShieldCheck className="h-3.5 w-3.5 text-navy shrink-0" aria-hidden="true" />
          <span>
            {truck.ownership === 'Owned'
              ? 'TilakMotors Owned'
              : 'Attached Partner'}
          </span>
        </div>

        <div className="mt-auto flex items-center gap-2">
          <Link
            to={`/book?truck=${encodeURIComponent(truck.type)}&truckId=${encodeURIComponent(truck._id)}`}
            aria-disabled={!isAvailable}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
              isAvailable
                ? 'bg-amber text-navy hover:bg-amber-400'
                : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
            }`}
            title={
              isAvailable
                ? 'Book this truck'
                : 'Currently unavailable — send enquiry anyway'
            }
          >
            <span>Book This Truck</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to={`/fleet/${truck._id}`}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-navy hover:bg-slate-50 transition-colors"
          >
            Specs
          </Link>
        </div>
      </div>
    </article>
  );
}
