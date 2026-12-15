import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  deleteTruckApi,
  fetchAdminTrucks,
  saveTruckApi,
} from '../services/adminDataService';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import { useAuth } from '../context/AuthContext';

function getDocWarning(documents = {}) {
  const now = new Date();
  const in30Days = new Date(now.getTime() + 30 * 86400000);
  let hasExpired = false;
  let hasExpiring = false;
  Object.values(documents).forEach((d) => {
    if (!d?.expiryDate) return;
    const exp = new Date(d.expiryDate);
    if (exp < now) hasExpired = true;
    else if (exp <= in30Days) hasExpiring = true;
  });
  if (hasExpired) return { label: 'Doc Expired', cls: 'bg-red-100 text-danger' };
  if (hasExpiring) return { label: 'Expiring ≤30d', cls: 'bg-amber-100 text-amber-800' };
  return null;
}

export default function AdminTrucks() {
  const { isOwner } = useAuth();
  const queryClient = useQueryClient();
  const { data: trucks = [], isLoading } = useQuery({
    queryKey: ['admin-trucks'],
    queryFn: fetchAdminTrucks,
  });

  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const saveMut = useMutation({
    mutationFn: saveTruckApi,
    onSuccess: () => {
      toast.success('Truck saved');
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: ['admin-trucks'] });
    },
    onError: (err) => toast.error(err.message || 'Save failed'),
  });

  const deleteMut = useMutation({
    mutationFn: deleteTruckApi,
    onSuccess: () => {
      toast.success('Truck deleted');
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ['admin-trucks'] });
    },
    onError: (err) => toast.error(err.message || 'Cannot delete truck'),
  });

  const toggleWebsiteMut = useMutation({
    mutationFn: (truck) =>
      saveTruckApi({ _id: truck._id, showOnWebsite: !truck.showOnWebsite }),
    onSuccess: () => {
      toast.success('Public visibility updated');
      queryClient.invalidateQueries({ queryKey: ['admin-trucks'] });
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-navy">
            Fleet / Trucks
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage owned &amp; attached vehicles, document expiries, and website visibility.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              registrationNumber: '',
              type: 'LCV (Eicher 14ft)',
              makeModel: '',
              capacityTons: 4,
              ownership: 'Owned',
              status: 'Available',
              showOnWebsite: true,
              gpsDeviceId: '',
            })
          }
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber px-4 py-2 text-xs sm:text-sm font-bold text-navy hover:bg-amber-400"
        >
          <Plus className="h-4 w-4" />
          <span>Add Truck</span>
        </button>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          <div className="h-32 bg-white rounded-xl animate-pulse" />
        ) : (
          trucks.map((t) => {
            const warn = getDocWarning(t.documents);
            return (
              <div
                key={t._id}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-sm font-bold text-navy">
                      {t.registrationNumber}
                    </p>
                    <p className="text-xs text-slate-600">
                      {t.type} • {t.capacityTons} Tons ({t.ownership})
                    </p>
                  </div>
                  <StatusBadge status={t.status} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    {warn ? (
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${warn.cls}`}>
                        <AlertTriangle className="h-3 w-3" />
                        {warn.label}
                      </span>
                    ) : (
                      <span className="text-xs text-success font-medium">Docs Valid</span>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleWebsiteMut.mutate(t)}
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        t.showOnWebsite ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {t.showOnWebsite ? 'Public' : 'Hidden'}
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditing(t)}
                      className="rounded-lg border border-slate-200 p-1.5 text-navy"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    {isOwner && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(t)}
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
              <th className="px-4 py-3">Reg. Number</th>
              <th className="px-4 py-3">Type &amp; Capacity</th>
              <th className="px-4 py-3">Ownership</th>
              <th className="px-4 py-3">Documents</th>
              <th className="px-4 py-3">Website</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  Loading trucks...
                </td>
              </tr>
            ) : (
              trucks.map((t) => {
                const warn = getDocWarning(t.documents);
                return (
                  <tr key={t._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono font-bold text-navy">
                      {t.registrationNumber}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy">{t.type}</p>
                      <p className="text-xs text-slate-500">{t.capacityTons} Tons</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-700">
                      {t.ownership}
                    </td>
                    <td className="px-4 py-3">
                      {warn ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${warn.cls}`}
                        >
                          <AlertTriangle className="h-3 w-3" />
                          {warn.label}
                        </span>
                      ) : (
                        <span className="text-xs text-success font-medium">Valid</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleWebsiteMut.mutate(t)}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          t.showOnWebsite
                            ? 'bg-green-100 text-green-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {t.showOnWebsite ? 'Shown' : 'Hidden'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="px-4 py-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing(t)}
                        aria-label={`Edit ${t.registrationNumber}`}
                        className="rounded-lg border border-slate-200 p-1.5 text-navy hover:bg-slate-100"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      {isOwner && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(t)}
                          aria-label={`Delete ${t.registrationNumber}`}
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

      {/* Add/Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveMut.mutate(editing);
            }}
            className="w-full max-w-lg rounded-xl bg-white p-6 shadow-card space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h2 className="font-heading text-lg font-bold text-navy">
              {editing._id ? 'Edit Truck' : 'Add New Truck'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Registration Number *
                </label>
                <input
                  required
                  value={editing.registrationNumber}
                  onChange={(e) =>
                    setEditing({ ...editing, registrationNumber: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Truck Type *
                </label>
                <input
                  required
                  value={editing.type}
                  onChange={(e) => setEditing({ ...editing, type: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Capacity (Tons) *
                </label>
                <input
                  type="number"
                  step="0.25"
                  required
                  value={editing.capacityTons}
                  onChange={(e) =>
                    setEditing({ ...editing, capacityTons: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Ownership
                </label>
                <select
                  value={editing.ownership}
                  onChange={(e) =>
                    setEditing({ ...editing, ownership: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="Owned">Owned</option>
                  <option value="Attached">Attached</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Status
                </label>
                <select
                  value={editing.status}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="Available">Available</option>
                  <option value="On Trip">On Trip</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Unavailable">Unavailable</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  GPS Device ID (Future)
                </label>
                <input
                  value={editing.gpsDeviceId || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, gpsDeviceId: e.target.value })
                  }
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
                disabled={saveMut.isPending}
                className="rounded-xl bg-navy px-4 py-2 text-sm font-bold text-white"
              >
                Save Truck
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Truck"
        message={`Soft-delete ${deleteTarget?.registrationNumber}?`}
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteMut.mutate(deleteTarget._id)}
      />
    </div>
  );
}
