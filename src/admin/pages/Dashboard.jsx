import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  ClipboardList,
  Clock,
  Navigation,
  CheckCircle2,
  IndianRupee,
  Truck,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchDashboardStats } from '../services/adminDataService';
import StatusBadge from '../components/StatusBadge';

const PIE_COLORS = ['#0B1F3A', '#F5A623', '#16A34A', '#6366F1', '#DC2626', '#64748B'];

export default function Dashboard() {
  const { isOwner } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard', isOwner],
    queryFn: () => fetchDashboardStats(isOwner),
  });

  if (isLoading || !data) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-28 rounded-xl bg-white border border-slate-200" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 rounded-xl bg-white border border-slate-200" />
          <div className="h-72 rounded-xl bg-white border border-slate-200" />
        </div>
      </div>
    );
  }

  const { kpis, charts, lists } = data;

  const kpiCards = [
    { label: 'New Enquiries (Today)', value: kpis.newToday, icon: ClipboardList, color: 'text-blue-600 bg-blue-50' },
    { label: 'Pending Quotes', value: kpis.pendingQuotes, icon: Clock, color: 'text-amber-700 bg-amber-50' },
    { label: 'Active Shipments', value: kpis.activeShipments, icon: Navigation, color: 'text-purple-700 bg-purple-50' },
    { label: 'Delivered This Month', value: kpis.deliveredMonth, icon: CheckCircle2, color: 'text-success bg-green-50' },
    ...(isOwner
      ? [
          {
            label: 'Revenue This Month',
            value: `₹${Number(kpis.revenueThisMonth || 0).toLocaleString('en-IN')}`,
            icon: IndianRupee,
            color: 'text-navy bg-navy-50',
          },
        ]
      : []),
    {
      label: 'Fleet (Available / On Trip)',
      value: `${kpis.trucksAvailable} / ${kpis.trucksOnTrip}`,
      icon: Truck,
      color: 'text-amber-700 bg-amber-50',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-navy">
            Operations Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Live overview of enquiries, fleet availability, and shipments.
          </p>
        </div>
        <Link
          to="/admin/bookings"
          className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-navy-700"
        >
          <span>All Bookings</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl bg-white border border-slate-200 p-5 shadow-sm flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {card.label}
                </p>
                <p className="font-heading text-2xl sm:text-3xl font-extrabold text-navy mt-1">
                  {card.value}
                </p>
              </div>
              <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}>
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-white border border-slate-200 p-5 shadow-sm">
          <h2 className="font-heading text-base font-bold text-navy mb-4">
            Bookings (Last 30 Days)
          </h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.bookingsPerDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="bookings"
                  stroke="#0B1F3A"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#F5A623' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {isOwner ? (
          <div className="rounded-xl bg-white border border-slate-200 p-5 shadow-sm">
            <h2 className="font-heading text-base font-bold text-navy mb-4">
              Revenue (Last 6 Months)
            </h2>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.revenuePerMonth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#F5A623" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-white border border-slate-200 p-5 shadow-sm">
            <h2 className="font-heading text-base font-bold text-navy mb-4">
              Top 5 Routes
            </h2>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.topRoutes} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                  <YAxis type="category" dataKey="route" width={105} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0B1F3A" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <div className="rounded-xl bg-white border border-slate-200 p-5 shadow-sm">
          <h2 className="font-heading text-base font-bold text-navy mb-4">
            Bookings by Status
          </h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.bookingsByStatus}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={80}
                  paddingAngle={2}
                >
                  {charts.bookingsByStatus.map((entry, idx) => (
                    <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {isOwner && (
          <div className="rounded-xl bg-white border border-slate-200 p-5 shadow-sm">
            <h2 className="font-heading text-base font-bold text-navy mb-4">
              Top 5 Routes
            </h2>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.topRoutes} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                  <YAxis type="category" dataKey="route" width={105} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0B1F3A" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Actionable Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Latest Enquiries */}
        <div className="rounded-xl bg-white border border-slate-200 p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-base font-bold text-navy">
              Latest Pending Enquiries
            </h2>
            <Link to="/admin/bookings" className="text-xs font-semibold text-amber-700 hover:underline">
              View All
            </Link>
          </div>
          {lists.latestEnquiries.length === 0 ? (
            <p className="text-sm text-slate-500">No pending enquiries right now.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {lists.latestEnquiries.map((bk) => (
                <div key={bk._id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-navy">
                      {bk.bookingId} — {bk.customer?.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {bk.pickup?.city} → {bk.delivery?.city} • {bk.goods?.name} ({bk.goods?.weight} {bk.goods?.unit})
                    </p>
                  </div>
                  <Link
                    to={`/admin/bookings/${bk._id}`}
                    className="rounded-lg bg-amber px-3 py-1.5 text-xs font-bold text-navy hover:bg-amber-400"
                  >
                    Send Quote
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Alerts: Expiring Quotes & Truck Docs */}
        <div className="rounded-xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
          <h2 className="font-heading text-base font-bold text-navy flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <span>Expiry Warnings</span>
          </h2>

          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">
              Quotes Expiring (&lt;24h)
            </p>
            {lists.expiringQuotes.length === 0 ? (
              <p className="text-xs text-slate-500">None expiring within 24h.</p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {lists.expiringQuotes.map((q) => (
                  <li key={q._id} className="flex items-center justify-between rounded-lg bg-amber-50 px-2.5 py-2">
                    <span className="font-semibold text-navy">{q.quoteId}</span>
                    <StatusBadge status={q.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">
              Truck Documents (≤30 Days)
            </p>
            {lists.expiringDocs.length === 0 ? (
              <p className="text-xs text-slate-500">All truck documents valid.</p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {lists.expiringDocs.map((d, idx) => (
                  <li
                    key={`${d.truckId}-${d.docType}-${idx}`}
                    className={`flex items-center justify-between rounded-lg px-2.5 py-2 ${
                      d.expired ? 'bg-red-50 text-red-900' : 'bg-amber-50 text-amber-900'
                    }`}
                  >
                    <span className="font-semibold">
                      {d.registrationNumber} ({d.docType})
                    </span>
                    <span className="font-bold">
                      {d.expired ? 'EXPIRED' : 'SOON'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
