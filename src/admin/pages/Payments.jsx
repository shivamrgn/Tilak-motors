import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Printer } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchPayments, savePaymentApi } from '../services/adminDataService';
import StatusBadge from '../components/StatusBadge';
import siteConfig from '../../config/site';

export default function AdminPayments() {
  const queryClient = useQueryClient();
  const { data: payments = [], isLoading } = useQuery({
    queryKey: ['admin-payments'],
    queryFn: fetchPayments,
  });

  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    bookingIdStr: 'TM-BK-2026-0001',
    customerName: '',
    totalAmount: 28500,
    advanceReceived: 10000,
    paymentMode: 'UPI',
    referenceNumber: '',
    receiptNote: '',
  });
  const [receiptTarget, setReceiptTarget] = useState(null);

  const saveMut = useMutation({
    mutationFn: savePaymentApi,
    onSuccess: () => {
      toast.success('Payment record saved');
      setShowAdd(false);
      queryClient.invalidateQueries({ queryKey: ['admin-payments'] });
    },
    onError: (err) => toast.error(err.message || 'Save failed'),
  });

  const totals = payments.reduce(
    (acc, p) => ({
      total: acc.total + (Number(p.totalAmount) || 0),
      received: acc.received + (Number(p.advanceReceived) || 0),
      balance: acc.balance + (Number(p.balance) || 0),
    }),
    { total: 0, received: 0, balance: 0 }
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-navy">
            Payment Records
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Track advances, balances, and print customer payment receipts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber px-4 py-2 text-xs font-bold text-navy"
        >
          <Plus className="h-4 w-4" />
          <span>Record Payment</span>
        </button>
      </div>

      {/* Totals */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">Total Billed</p>
          <p className="font-heading text-2xl font-extrabold text-navy">
            ₹{totals.total.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">Total Received</p>
          <p className="font-heading text-2xl font-extrabold text-success">
            ₹{totals.received.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">Outstanding Balance</p>
          <p className="font-heading text-2xl font-extrabold text-danger">
            ₹{totals.balance.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          <div className="h-32 bg-white rounded-xl animate-pulse" />
        ) : (
          payments.map((p) => (
            <div
              key={p._id}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-bold text-navy">
                  {p.bookingIdStr}
                </span>
                <StatusBadge status={p.status} />
              </div>
              <p className="text-sm font-semibold text-navy">{p.customerName}</p>
              <div className="grid grid-cols-3 gap-2 text-xs bg-surface p-2.5 rounded-lg">
                <div>
                  <span className="text-slate-500 block">Total</span>
                  <strong className="text-navy">₹{Number(p.totalAmount).toLocaleString('en-IN')}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Paid</span>
                  <strong className="text-success">₹{Number(p.advanceReceived).toLocaleString('en-IN')}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Balance</span>
                  <strong className="text-danger">₹{Number(p.balance).toLocaleString('en-IN')}</strong>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReceiptTarget(p)}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-navy"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>View / Print Receipt</span>
              </button>
            </div>
          ))
        )}
      </div>

      <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Booking</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Advance</th>
              <th className="px-4 py-3">Balance</th>
              <th className="px-4 py-3">Mode</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Receipt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                  Loading payments...
                </td>
              </tr>
            ) : (
              payments.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono font-bold text-navy">
                    {p.bookingIdStr}
                  </td>
                  <td className="px-4 py-3 font-medium text-navy">
                    {p.customerName}
                  </td>
                  <td className="px-4 py-3">₹{Number(p.totalAmount).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-success font-semibold">
                    ₹{Number(p.advanceReceived).toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-danger font-semibold">
                    ₹{Number(p.balance).toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-xs">{p.paymentMode}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setReceiptTarget(p)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-navy hover:bg-slate-50"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Receipt</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Payment Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveMut.mutate(form);
            }}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-card space-y-3"
          >
            <h2 className="font-heading text-lg font-bold text-navy">
              Record Payment
            </h2>
            <input
              required
              placeholder="Booking ID (e.g. TM-BK-2026-0001)"
              value={form.bookingIdStr}
              onChange={(e) => setForm({ ...form, bookingIdStr: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono"
            />
            <input
              placeholder="Customer Name"
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Total Amount (₹)
                </label>
                <input
                  type="number"
                  required
                  value={form.totalAmount}
                  onChange={(e) =>
                    setForm({ ...form, totalAmount: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Received (₹)
                </label>
                <input
                  type="number"
                  required
                  value={form.advanceReceived}
                  onChange={(e) =>
                    setForm({ ...form, advanceReceived: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <select
              value={form.paymentMode}
              onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Cheque">Cheque</option>
            </select>
            <input
              placeholder="Reference / UTR Number"
              value={form.referenceNumber}
              onChange={(e) => setForm({ ...form, referenceNumber: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-navy px-4 py-2 text-sm font-bold text-white"
              >
                Save Payment
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {receiptTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-card space-y-4">
            <div className="border-b border-slate-200 pb-3 text-center">
              <h2 className="font-heading text-xl font-extrabold text-navy">
                {siteConfig.businessName}
              </h2>
              <p className="text-xs text-slate-500">{siteConfig.contact.address}</p>
              <p className="text-xs font-bold uppercase tracking-wide text-amber-700 mt-1">
                Payment Receipt
              </p>
            </div>
            <div className="text-sm space-y-1.5">
              <p><strong>Booking ID:</strong> {receiptTarget.bookingIdStr}</p>
              <p><strong>Customer:</strong> {receiptTarget.customerName}</p>
              <p><strong>Total Amount:</strong> ₹{receiptTarget.totalAmount}</p>
              <p><strong>Paid Amount:</strong> ₹{receiptTarget.advanceReceived}</p>
              <p><strong>Balance Due:</strong> ₹{receiptTarget.balance}</p>
              <p><strong>Mode:</strong> {receiptTarget.paymentMode} {receiptTarget.referenceNumber ? `(${receiptTarget.referenceNumber})` : ''}</p>
            </div>
            <div className="flex justify-end gap-2 print:hidden">
              <button
                type="button"
                onClick={() => setReceiptTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-xl bg-navy px-4 py-2 text-sm font-bold text-white"
              >
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
