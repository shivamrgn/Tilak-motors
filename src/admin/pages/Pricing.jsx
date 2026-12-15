import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchRateCards, saveRateCardApi } from '../services/adminDataService';

export default function AdminPricing() {
  const queryClient = useQueryClient();
  const { data: cards = [], isLoading } = useQuery({
    queryKey: ['admin-rate-cards'],
    queryFn: fetchRateCards,
  });
  const [editing, setEditing] = useState(null);
  const [calcKm, setCalcKm] = useState(350);
  const [calcType, setCalcType] = useState('LCV');

  const saveMut = useMutation({
    mutationFn: saveRateCardApi,
    onSuccess: () => {
      toast.success('Rate card saved');
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: ['admin-rate-cards'] });
    },
  });

  const activeCard = cards.find((c) => c.truckType === calcType);
  const suggestedTotal = activeCard
    ? Math.max(activeCard.minCharge, calcKm * activeCard.baseRatePerKm) +
      (activeCard.loadingCharge || 0)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-navy">
            Pricing &amp; Rate Cards (Owner Only)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Configure base per-km rates, minimum charges, loading fees, and GST.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              truckType: '',
              baseRatePerKm: 20,
              minCharge: 3000,
              loadingCharge: 500,
              waitingChargePerHour: 200,
              gstPercent: 5,
            })
          }
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber px-4 py-2 text-xs font-bold text-navy"
        >
          <Plus className="h-4 w-4" />
          <span>Add Rate Card</span>
        </button>
      </div>

      {/* Price Estimator Hint */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-wrap items-end gap-4">
        <div>
          <label className="block text-xs font-semibold text-navy mb-1">
            Truck Type
          </label>
          <select
            value={calcType}
            onChange={(e) => setCalcType(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          >
            {cards.map((c) => (
              <option key={c.truckType} value={c.truckType}>
                {c.truckType}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy mb-1">
            Est. Distance (km)
          </label>
          <input
            type="number"
            value={calcKm}
            onChange={(e) => setCalcKm(Number(e.target.value))}
            className="w-32 rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div className="rounded-xl bg-navy-50 px-4 py-2 text-sm">
          <span className="text-slate-600">Suggested Base + Loading: </span>
          <strong className="font-heading text-navy">
            ₹{suggestedTotal.toLocaleString('en-IN')}
          </strong>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          <div className="h-32 bg-white rounded-xl animate-pulse" />
        ) : (
          cards.map((c) => (
            <div
              key={c._id}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2"
            >
              <div className="flex items-center justify-between">
                <p className="font-heading text-sm font-bold text-navy">{c.truckType}</p>
                <button
                  type="button"
                  onClick={() => setEditing(c)}
                  className="rounded-lg border border-slate-200 p-1.5 text-navy"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                <span>Rate: <strong className="text-navy">₹{c.baseRatePerKm}/km</strong></span>
                <span>Min: <strong className="text-navy">₹{c.minCharge}</strong></span>
                <span>Loading: <strong className="text-navy">₹{c.loadingCharge}</strong></span>
                <span>GST: <strong className="text-navy">{c.gstPercent}%</strong></span>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Truck Type</th>
              <th className="px-4 py-3">Rate / km</th>
              <th className="px-4 py-3">Min Charge</th>
              <th className="px-4 py-3">Loading</th>
              <th className="px-4 py-3">Waiting / hr</th>
              <th className="px-4 py-3">GST %</th>
              <th className="px-4 py-3">Edit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  Loading rate cards...
                </td>
              </tr>
            ) : (
              cards.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-bold text-navy">{c.truckType}</td>
                  <td className="px-4 py-3">₹{c.baseRatePerKm}</td>
                  <td className="px-4 py-3">₹{c.minCharge}</td>
                  <td className="px-4 py-3">₹{c.loadingCharge}</td>
                  <td className="px-4 py-3">₹{c.waitingChargePerHour}</td>
                  <td className="px-4 py-3">{c.gstPercent}%</td>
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
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-card space-y-3"
          >
            <h2 className="font-heading text-lg font-bold text-navy">
              Save Rate Card
            </h2>
            <input
              required
              placeholder="Truck Type (e.g. LCV)"
              value={editing.truckType}
              onChange={(e) => setEditing({ ...editing, truckType: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Rate / km (₹)
                </label>
                <input
                  type="number"
                  required
                  value={editing.baseRatePerKm}
                  onChange={(e) =>
                    setEditing({ ...editing, baseRatePerKm: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Min Charge (₹)
                </label>
                <input
                  type="number"
                  required
                  value={editing.minCharge}
                  onChange={(e) =>
                    setEditing({ ...editing, minCharge: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Loading (₹)
                </label>
                <input
                  type="number"
                  value={editing.loadingCharge}
                  onChange={(e) =>
                    setEditing({ ...editing, loadingCharge: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  GST %
                </label>
                <input
                  type="number"
                  value={editing.gstPercent}
                  onChange={(e) =>
                    setEditing({ ...editing, gstPercent: Number(e.target.value) })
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
                className="rounded-xl bg-navy px-4 py-2 text-sm font-bold text-white"
              >
                Save Rate Card
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
