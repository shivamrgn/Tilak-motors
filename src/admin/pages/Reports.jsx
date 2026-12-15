import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Printer } from 'lucide-react';
import { fetchReportsSummary } from '../services/adminDataService';

export default function AdminReports() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-reports', from, to],
    queryFn: () => fetchReportsSummary({ from, to }),
  });

  if (isLoading || !data) {
    return <div className="h-64 bg-white rounded-xl animate-pulse" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-navy">
            Reports &amp; Analytics (Owner Only)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Revenue, outstanding balances, route demand, and driver trip counts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-4 py-2 text-xs font-bold text-white print:hidden"
        >
          <Printer className="h-4 w-4 text-amber" />
          <span>Print / Export PDF</span>
        </button>
      </div>

      {/* Date Range */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap gap-3 items-end print:hidden">
        <div>
          <label className="block text-xs font-semibold text-navy mb-1">From</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy mb-1">To</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
      </div>

      {/* Financials */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <p className="text-xs text-slate-500">Total Billed</p>
          <p className="font-heading text-2xl font-extrabold text-navy">
            ₹{Number(data.financials.totalBilled).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <p className="text-xs text-slate-500">Total Received</p>
          <p className="font-heading text-2xl font-extrabold text-success">
            ₹{Number(data.financials.totalReceived).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <p className="text-xs text-slate-500">Outstanding</p>
          <p className="font-heading text-2xl font-extrabold text-danger">
            ₹{Number(data.financials.totalOutstanding).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-heading text-base font-bold text-navy mb-4">
            Bookings by Status
          </h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.bookingsByStatus}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#0B1F3A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
          <h2 className="font-heading text-base font-bold text-navy">
            Top Customers &amp; Driver Trips
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <p className="font-bold text-slate-500 uppercase mb-2">Top Customers</p>
              <ul className="space-y-1.5">
                {data.topCustomers.map((c) => (
                  <li key={c._id} className="flex justify-between bg-surface p-2 rounded-lg">
                    <span className="font-semibold text-navy">{c.name}</span>
                    <span>{c.bookings} bookings</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-bold text-slate-500 uppercase mb-2">Driver Trips</p>
              <ul className="space-y-1.5">
                {data.driverTrips.map((d, idx) => (
                  <li key={idx} className="flex justify-between bg-surface p-2 rounded-lg">
                    <span className="font-semibold text-navy">{d.name || 'Driver'}</span>
                    <span>{d.trips} trips</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
