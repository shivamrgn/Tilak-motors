import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Package, Search } from 'lucide-react';

export default function QuickQuoteStrip() {
  const navigate = useNavigate();
  const [pickup, setPickup] = useState('');
  const [delivery, setDelivery] = useState('');
  const [goods, setGoods] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (pickup.trim()) params.set('pickup', pickup.trim());
    if (delivery.trim()) params.set('delivery', delivery.trim());
    if (goods.trim()) params.set('goods', goods.trim());
    const qs = params.toString();
    navigate(qs ? `/book?${qs}` : '/book');
  };

  return (
    <section
      aria-label="Quick Quote"
      className="relative z-10 -mt-7 sm:-mt-9 pb-6"
    >
      <div className="container-app">
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl shadow-card border border-slate-200 p-4 sm:p-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-end">
            <div>
              <label
                htmlFor="quick-pickup"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5"
              >
                Pickup City
              </label>
              <div className="relative">
                <MapPin
                  className="h-4 w-4 text-amber-600 absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="quick-pickup"
                  type="text"
                  value={pickup}
                  onChange={(e) => setPickup(e.target.value)}
                  placeholder="e.g. Ahmedabad"
                  className="w-full rounded-xl border border-slate-200 bg-surface pl-9 pr-3 py-2.5 text-sm text-navy placeholder:text-slate-400 focus:border-navy focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="quick-delivery"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5"
              >
                Delivery City
              </label>
              <div className="relative">
                <MapPin
                  className="h-4 w-4 text-navy absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="quick-delivery"
                  type="text"
                  value={delivery}
                  onChange={(e) => setDelivery(e.target.value)}
                  placeholder="e.g. Mumbai"
                  className="w-full rounded-xl border border-slate-200 bg-surface pl-9 pr-3 py-2.5 text-sm text-navy placeholder:text-slate-400 focus:border-navy focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="quick-goods"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5"
              >
                Goods Type
              </label>
              <div className="relative">
                <Package
                  className="h-4 w-4 text-amber-600 absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="quick-goods"
                  type="text"
                  value={goods}
                  onChange={(e) => setGoods(e.target.value)}
                  placeholder="e.g. Furniture, Machinery"
                  className="w-full rounded-xl border border-slate-200 bg-surface pl-9 pr-3 py-2.5 text-sm text-navy placeholder:text-slate-400 focus:border-navy focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber px-5 py-2.5 text-sm font-bold text-navy hover:bg-amber-400 transition-colors shadow-sm h-[42px]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Check Availability</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
