import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  deleteDriverApi,
  fetchAdminDrivers,
  saveDriverApi,
} from '../services/adminDataService';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import { useAuth } from '../context/AuthContext';

export default function AdminDrivers() {
  const { isOwner } = useAuth();
  const queryClient = useQueryClient();
  const { data: drivers = [], isLoading } = useQuery({
    queryKey: ['admin-drivers'],
    queryFn: fetchAdminDrivers,
  });

  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const saveMut = useMutation({
    mutationFn: saveDriverApi,
    onSuccess: () => {
      toast.success('Driver saved');
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: ['admin-drivers'] });
    },
    onError: (err) => toast.error(err.message || 'Save failed'),
  });

  const deleteMut = useMutation({
    mutationFn: deleteDriverApi,
    onSuccess: () => {
      toast.success('Driver deleted');
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ['admin-drivers'] });
    },
    onError: (err) => toast.error(err.message || 'Cannot delete driver'),
  });

  const now = new Date();
  const in30Days = new Date(now.getTime() + 30 * 86400000);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-navy">
            Drivers
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage driver profiles, license expiry warnings, and duty status.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: '',
              phone: '',
              licenseNumber: '',
              licenseType: 'HMV',
              licenseExpiry: new Date(Date.now() + 180 * 86400000)
                .toISOString()
                .slice(0, 10),
              aadhaarLast4: '',
              status: 'Available',
            })
          }
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber px-4 py-2 text-xs sm:text-sm font-bold text-navy hover:bg-amber-400"
        >
          <Plus className="h-4 w-4" />
          <span>Add Driver</span>
        </button>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          <div className="h-32 bg-white rounded-xl animate-pulse" />
        ) : (
          drivers.map((d) => {
            const exp = d.licenseExpiry ? new Date(d.licenseExpiry) : null;
            const expired = exp && exp < now;
            const soon = exp && !expired && exp <= in30Days;
            return (
              <div
                key={d._id}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-navy">{d.name}</p>
                    <p className="text-xs text-slate-500">{d.phone}</p>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
                <p className="text-xs text-slate-600 font-mono">
                  {d.licenseNumber} ({d.licenseType}) • Aadhaar: XXXX-{d.aadhaarLast4 || '0000'}
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-xs">
                    {expired ? (
                      <span className="text-danger font-semibold">License Expired</span>
                    ) : soon ? (
                      <span className="text-amber-700 font-semibold">Expiring Soon</span>
                    ) : (
                      <span className="text-slate-500">
                        Exp: {exp ? exp.toLocaleDateString('en-IN') : '—'}
                      </span>
                    )}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...d,
                          licenseExpiry: d.licenseExpiry
                            ? new Date(d.licenseExpiry).toISOString().slice(0, 10)
                            : '',
                        })
                      }
                      className="rounded-lg border border-slate-200 p-1.5 text-navy"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    {isOwner && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(d)}
                        className="rounded-lg border border-red-200 p-1.5 text-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Driver</th>
              <th className="px-4 py-3">License</th>
              <th className="px-4 py-3">License Expiry</th>
              <th className="px-4 py-3">Aadhaar (Last 4)</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  Loading drivers...
                </td>
              </tr>
            ) : (
              drivers.map((d) => {
                const exp = d.licenseExpiry ? new Date(d.licenseExpiry) : null;
                const expired = exp && exp < now;
                const soon = exp && !expired && exp <= in30Days;
                return (
                  <tr key={d._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy">{d.name}</p>
                      <p className="text-xs text-slate-500">{d.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-mono font-semibold text-navy">{d.licenseNumber}</p>
                      <p className="text-slate-500">{d.licenseType}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {expired ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 text-danger px-2.5 py-0.5 font-semibold">
                          <AlertTriangle className="h-3 w-3" />
                          Expired
                        </span>
                      ) : soon ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 font-semibold">
                          <AlertTriangle className="h-3 w-3" />
                          Expiring Soon
                        </span>
                      ) : (
                        <span className="text-slate-600">
                          {exp ? exp.toLocaleDateString('en-IN') : '—'}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      XXXX-{d.aadhaarLast4 || '0000'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={d.status} />
                    </td>
                    <td className="px-4 py-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...d,
                            licenseExpiry: d.licenseExpiry
                              ? new Date(d.licenseExpiry).toISOString().slice(0, 10)
                              : '',
                          })
                        }
                        className="rounded-lg border border-slate-200 p-1.5 text-navy hover:bg-slate-100"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      {isOwner && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(d)}
                          className="rounded-lg border border-red-200 p-1.5 text-danger hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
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
            className="w-full max-w-lg rounded-xl bg-white p-6 shadow-card space-y-4"
          >
            <h2 className="font-heading text-lg font-bold text-navy">
              {editing._id ? 'Edit Driver' : 'Add Driver'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Name *
                </label>
                <input
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Phone *
                </label>
                <input
                  required
                  value={editing.phone}
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  License Number *
                </label>
                <input
                  required
                  value={editing.licenseNumber}
                  onChange={(e) =>
                    setEditing({ ...editing, licenseNumber: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  License Type
                </label>
                <select
                  value={editing.licenseType}
                  onChange={(e) =>
                    setEditing({ ...editing, licenseType: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="HMV">HMV</option>
                  <option value="LMV-Transport">LMV-Transport</option>
                  <option value="LMV">LMV</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  License Expiry *
                </label>
                <input
                  type="date"
                  required
                  value={editing.licenseExpiry}
                  onChange={(e) =>
                    setEditing({ ...editing, licenseExpiry: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Aadhaar Last 4 Digits Only
                </label>
                <input
                  maxLength={4}
                  value={editing.aadhaarLast4 || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, aadhaarLast4: e.target.value })
                  }
                  placeholder="4321"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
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
                Save Driver
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Driver"
        message={`Soft-delete driver ${deleteTarget?.name}?`}
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteMut.mutate(deleteTarget._id)}
      />
    </div>
  );
}
