import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Plus, Edit2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchCustomers, saveCustomerApi } from '../services/adminDataService';

export default function AdminCustomers() {
  const queryClient = useQueryClient();
  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['admin-customers'],
    queryFn: fetchCustomers,
  });

  const [editing, setEditing] = useState(null);

  const saveMut = useMutation({
    mutationFn: saveCustomerApi,
    onSuccess: () => {
      toast.success('Customer saved');
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: ['admin-customers'] });
    },
    onError: (err) => toast.error(err.message || 'Save failed'),
  });

  const handleExportCsv = () => {
    const header = ['Name', 'Mobile', 'Email', 'Type', 'Company', 'Total Bookings'];
    const rows = customers.map((c) =>
      [c.name, c.mobile, c.email || '', c.type, c.companyName || '', c.totalBookings || 0]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([[header.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tilakmotors-customers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-navy">
            Customers
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Directory built from booking enquiries with tags and notes.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-navy"
          >
            <Download className="h-4 w-4 text-amber-600" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setEditing({
                name: '',
                mobile: '',
                email: '',
                type: 'Individual',
                companyName: '',
                tags: ['Regular'],
                notes: '',
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber px-4 py-2 text-xs font-bold text-navy"
          >
            <Plus className="h-4 w-4" />
            <span>Add Customer</span>
          </button>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          <div className="h-32 bg-white rounded-xl animate-pulse" />
        ) : (
          customers.map((c) => (
            <div
              key={c._id}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-navy">{c.name}</p>
                  <p className="text-xs text-slate-500">
                    {c.mobile} {c.email ? `• ${c.email}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditing(c)}
                  className="rounded-lg border border-slate-200 p-1.5 text-navy"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                <span className="text-slate-600">
                  {c.type} {c.companyName ? `• ${c.companyName}` : ''}
                </span>
                <span className="font-bold text-navy">
                  {c.totalBookings || 0} bookings
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Tags</th>
              <th className="px-4 py-3">Total Bookings</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  Loading customers...
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy">{c.name}</p>
                    <p className="text-xs text-slate-500">
                      {c.mobile} {c.email ? `• ${c.email}` : ''}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="font-medium text-navy">{c.type}</span>
                    {c.companyName && (
                      <p className="text-slate-500">{c.companyName}</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {(c.tags || []).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-navy-50 px-2.5 py-0.5 text-[11px] font-semibold text-navy"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-bold text-navy">
                    {c.totalBookings || 0}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setEditing(c)}
                      className="rounded-lg border border-slate-200 p-1.5 text-navy hover:bg-slate-100"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveMut.mutate(editing);
            }}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-card space-y-4"
          >
            <h2 className="font-heading text-lg font-bold text-navy">
              {editing._id ? 'Edit Customer' : 'Add Customer'}
            </h2>
            <div className="space-y-3">
              <input
                required
                placeholder="Name"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Mobile"
                value={editing.mobile}
                onChange={(e) => setEditing({ ...editing, mobile: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Email"
                value={editing.email || ''}
                onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <select
                value={editing.type}
                onChange={(e) => setEditing({ ...editing, type: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="Individual">Individual</option>
                <option value="Business">Business</option>
              </select>
              <textarea
                rows={2}
                placeholder="Notes"
                value={editing.notes || ''}
                onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-navy px-4 py-2 text-sm font-bold text-white"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
