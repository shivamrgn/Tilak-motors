import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
} from '@tanstack/react-table';
import { Search, Download, LayoutGrid, Table as TableIcon, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  ALLOWED_BOOKING_TRANSITIONS,
  fetchAdminBookings,
  updateBookingStatusApi,
} from '../services/adminDataService';
import StatusBadge from '../components/StatusBadge';

const columnHelper = createColumnHelper();

const KANBAN_COLUMNS = [
  'Enquiry Received',
  'Quote Sent',
  'Confirmed',
  'Truck Assigned',
  'Picked Up',
  'In Transit',
  'Delivered',
];

export default function AdminBookings() {
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewMode, setViewMode] = useState('table');
  const [draggedBooking, setDraggedBooking] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-bookings', search, statusFilter],
    queryFn: () => fetchAdminBookings({ search, status: statusFilter }),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => updateBookingStatusApi(id, { status }),
    onSuccess: () => {
      toast.success('Booking status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
    },
    onError: (err) => {
      toast.error(err.message || 'Status transition not allowed');
    },
  });

  const bookings = data?.data || [];

  const columns = useMemo(
    () => [
      columnHelper.accessor('bookingId', {
        header: 'Booking ID',
        cell: (info) => (
          <Link
            to={`/admin/bookings/${info.row.original._id}`}
            className="font-mono font-bold text-navy hover:text-amber-700"
          >
            {info.getValue()}
          </Link>
        ),
      }),
      columnHelper.accessor('customer.name', {
        header: 'Customer',
        cell: (info) => (
          <div>
            <p className="font-semibold text-navy">{info.getValue()}</p>
            <p className="text-xs text-slate-500">{info.row.original.customer?.mobile}</p>
          </div>
        ),
      }),
      columnHelper.display({
        id: 'route',
        header: 'Route',
        cell: (info) => (
          <span className="text-xs font-medium text-slate-700">
            {info.row.original.pickup?.city} → {info.row.original.delivery?.city}
          </span>
        ),
      }),
      columnHelper.display({
        id: 'goods',
        header: 'Goods & Weight',
        cell: (info) => (
          <span className="text-xs text-slate-700">
            {info.row.original.goods?.name} ({info.row.original.goods?.weight}{' '}
            {info.row.original.goods?.unit})
          </span>
        ),
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        cell: (info) => <StatusBadge status={info.getValue()} />,
      }),
      columnHelper.display({
        id: 'actions',
        header: '',
        cell: (info) => (
          <Link
            to={`/admin/bookings/${info.row.original._id}`}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-navy hover:bg-slate-50"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Open</span>
          </Link>
        ),
      }),
    ],
    []
  );

  const table = useReactTable({
    data: bookings,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const handleExportCsv = () => {
    const header = ['Booking ID', 'Customer', 'Mobile', 'From', 'To', 'Goods', 'Status'];
    const rows = bookings.map((b) =>
      [
        b.bookingId,
        b.customer?.name || '',
        b.customer?.mobile || '',
        b.pickup?.city || '',
        b.delivery?.city || '',
        `${b.goods?.name || ''} (${b.goods?.weight || ''} ${b.goods?.unit || ''})`,
        b.status,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([[header.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tilakmotors-bookings.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDropOnColumn = (targetStatus) => {
    if (!draggedBooking || draggedBooking.status === targetStatus) return;
    const allowed = ALLOWED_BOOKING_TRANSITIONS[draggedBooking.status] || [];
    if (!allowed.includes(targetStatus)) {
      toast.error(
        `Cannot move directly from "${draggedBooking.status}" to "${targetStatus}"`
      );
      setDraggedBooking(null);
      return;
    }
    statusMutation.mutate({ id: draggedBooking._id, status: targetStatus });
    setDraggedBooking(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-navy">
            Bookings &amp; Enquiries
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage customer enquiries, send quotes, and assign trucks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'table' ? 'kanban' : 'table')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-navy hover:bg-slate-50"
          >
            {viewMode === 'table' ? (
              <>
                <LayoutGrid className="h-4 w-4 text-amber-600" />
                <span>Kanban View</span>
              </>
            ) : (
              <>
                <TableIcon className="h-4 w-4 text-amber-600" />
                <span>Table View</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-700"
          >
            <Download className="h-4 w-4 text-amber" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID, customer name, mobile, city..."
            className="w-full rounded-xl border border-slate-200 bg-surface pl-9 pr-3 py-2 text-sm text-navy focus:bg-white focus:border-navy focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-surface px-3 py-2 text-sm text-navy"
        >
          <option value="">All Statuses</option>
          {Object.keys(ALLOWED_BOOKING_TRANSITIONS).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="h-64 bg-white rounded-xl border border-slate-200 animate-pulse" />
      ) : viewMode === 'table' ? (
        <>
          {/* Mobile Card List */}
          <div className="md:hidden space-y-3">
            {bookings.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                No bookings found.
              </div>
            ) : (
              bookings.map((bk) => (
                <div
                  key={bk._id}
                  className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      to={`/admin/bookings/${bk._id}`}
                      className="font-mono text-sm font-bold text-navy hover:text-amber-700"
                    >
                      {bk.bookingId}
                    </Link>
                    <StatusBadge status={bk.status} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-navy">
                      {bk.customer?.name}{' '}
                      <span className="text-xs font-normal text-slate-500">
                        ({bk.customer?.mobile})
                      </span>
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {bk.pickup?.city} → {bk.delivery?.city}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {bk.goods?.name} ({bk.goods?.weight} {bk.goods?.unit})
                    </p>
                  </div>
                  <Link
                    to={`/admin/bookings/${bk._id}`}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-50 px-3 py-2 text-xs font-bold text-navy hover:bg-navy-100"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View / Manage Booking</span>
                  </Link>
                </div>
              ))
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200">
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id}>
                    {hg.headers.map((header) => (
                      <th
                        key={header.id}
                        className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500"
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {table.getRowModel().rows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                      No bookings found.
                    </td>
                  </tr>
                ) : (
                  table.getRowModel().rows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="px-4 py-3">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        /* Kanban Board */
        <div className="flex gap-4 overflow-x-auto pb-4">
          {KANBAN_COLUMNS.map((colStatus) => {
            const colItems = bookings.filter((b) => b.status === colStatus);
            return (
              <div
                key={colStatus}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropOnColumn(colStatus)}
                className="w-72 shrink-0 rounded-xl bg-slate-200/70 border border-slate-300/70 p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between px-1">
                  <span className="font-heading text-xs font-bold uppercase tracking-wide text-navy">
                    {colStatus}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-navy">
                    {colItems.length}
                  </span>
                </div>
                <div className="space-y-2 min-h-[120px]">
                  {colItems.map((bk) => (
                    <div
                      key={bk._id}
                      draggable
                      onDragStart={() => setDraggedBooking(bk)}
                      className="rounded-xl bg-white p-3 shadow-sm border border-slate-200 cursor-grab active:cursor-grabbing space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <Link
                          to={`/admin/bookings/${bk._id}`}
                          className="font-mono text-xs font-bold text-navy hover:text-amber-700"
                        >
                          {bk.bookingId}
                        </Link>
                      </div>
                      <p className="text-sm font-semibold text-navy">
                        {bk.customer?.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {bk.pickup?.city} → {bk.delivery?.city}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
