import { useEffect, useState, useCallback } from 'react';
import { Search, SlidersHorizontal, RotateCcw, Truck } from 'lucide-react';
import SEO from '../components/common/SEO';
import TruckCard from '../components/fleet/TruckCard';
import { TruckCardSkeleton } from '../components/ui/Skeleton';
import { getTrucks } from '../services/fleetService';
import { useToast } from '../hooks/useToast';

const TRUCK_TYPES = [
  'Mini Truck',
  'Pickup',
  'LCV',
  'Open Body',
  'Container',
  'Trailer',
];

const CAPACITY_RANGES = [
  { label: 'All Capacities', min: '', max: '' },
  { label: 'Up to 2 Ton', min: '0', max: '2' },
  { label: '2 – 8 Ton', min: '2', max: '8' },
  { label: '8+ Ton', min: '8', max: '50' },
];

export default function Fleet() {
  const { showToast } = useToast();
  const [trucks, setTrucks] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [capacityIdx, setCapacityIdx] = useState(0);
  const [sort, setSort] = useState('');

  const fetchFleet = useCallback(async () => {
    setLoading(true);
    try {
      const cap = CAPACITY_RANGES[capacityIdx] || CAPACITY_RANGES[0];
      const res = await getTrucks({
        search,
        type,
        status,
        minCapacity: cap.min,
        maxCapacity: cap.max,
        sort,
        page: 1,
        limit: 24,
      });
      if (res?.success) {
        setTrucks(res.data || []);
        setTotal(res.pagination?.total ?? res.data?.length ?? 0);
      }
    } catch {
      showToast('Could not load fleet right now. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, type, status, capacityIdx, sort, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFleet();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchFleet]);

  const resetFilters = () => {
    setSearch('');
    setType('');
    setStatus('');
    setCapacityIdx(0);
    setSort('');
  };

  const hasFilters = search || type || status || capacityIdx !== 0 || sort;

  return (
    <>
      <SEO
        title="Our Fleet — Trucks & Containers"
        description="Browse TilakMotors owned and attached trucks from Mini Trucks (0.75T) to 32ft Trailers (18T). Filter by capacity, type, and availability."
        path="/fleet"
      />

      {/* Page Header */}
      <section className="bg-navy text-white py-10 sm:py-12">
        <div className="container-app">
          <span className="text-xs font-bold uppercase tracking-wider text-amber">
            Owned &amp; Attached Network
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-white mt-1">
            Our Transport Fleet
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-2xl">
            Choose from mini trucks, pickups, LCVs, open-body trucks, weatherproof
            containers, and heavy-duty trailers.
          </p>
        </div>
      </section>

      {/* Filters & Grid */}
      <section className="py-8 sm:py-12 bg-surface">
        <div className="container-app space-y-6">
          {/* Filter Bar */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-soft">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-navy">
                <SlidersHorizontal className="h-4 w-4 text-amber-600" aria-hidden="true" />
                <span>Filter &amp; Search Fleet</span>
              </div>
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-navy transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {/* Search */}
              <div className="relative">
                <label htmlFor="fleet-search" className="sr-only">
                  Search by registration number or truck name
                </label>
                <Search
                  className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="fleet-search"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search reg. no. or type..."
                  className="w-full rounded-xl border border-slate-200 bg-surface pl-9 pr-3 py-2.5 text-sm text-navy placeholder:text-slate-400 focus:border-navy focus:bg-white focus:outline-none"
                />
              </div>

              {/* Type */}
              <div>
                <label htmlFor="fleet-type" className="sr-only">
                  Filter by truck type
                </label>
                <select
                  id="fleet-type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-surface px-3 py-2.5 text-sm text-navy focus:border-navy focus:bg-white focus:outline-none"
                >
                  <option value="">All Truck Types</option>
                  {TRUCK_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {/* Capacity */}
              <div>
                <label htmlFor="fleet-capacity" className="sr-only">
                  Filter by capacity
                </label>
                <select
                  id="fleet-capacity"
                  value={capacityIdx}
                  onChange={(e) => setCapacityIdx(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-surface px-3 py-2.5 text-sm text-navy focus:border-navy focus:bg-white focus:outline-none"
                >
                  {CAPACITY_RANGES.map((range, idx) => (
                    <option key={range.label} value={idx}>
                      {range.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Availability */}
              <div>
                <label htmlFor="fleet-status" className="sr-only">
                  Filter by availability
                </label>
                <select
                  id="fleet-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-surface px-3 py-2.5 text-sm text-navy focus:border-navy focus:bg-white focus:outline-none"
                >
                  <option value="">All Status</option>
                  <option value="Available">Available</option>
                  <option value="Unavailable">Unavailable</option>
                </select>
              </div>

              {/* Sort */}
              <div>
                <label htmlFor="fleet-sort" className="sr-only">
                  Sort by capacity
                </label>
                <select
                  id="fleet-sort"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-surface px-3 py-2.5 text-sm text-navy focus:border-navy focus:bg-white focus:outline-none"
                >
                  <option value="">Sort: Default</option>
                  <option value="capacity_asc">Capacity: Low to High</option>
                  <option value="capacity_desc">Capacity: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Count */}
          <div className="flex items-center justify-between text-sm text-slate-600">
            <p>
              Showing <span className="font-semibold text-navy">{trucks.length}</span>{' '}
              of <span className="font-semibold text-navy">{total}</span> trucks
            </p>
          </div>

          {/* Results */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <TruckCardSkeleton key={n} />
              ))}
            </div>
          ) : trucks.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center shadow-soft">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-navy-50 text-navy">
                <Truck className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="font-heading text-lg font-bold text-navy mb-1">
                No matching trucks found
              </h2>
              <p className="text-sm text-slate-600 mb-5">
                Try clearing some filters or call our dispatch team — we also
                arrange attached trucks on demand.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-2 rounded-xl bg-amber px-5 py-2.5 text-sm font-semibold text-navy hover:bg-amber-400 transition-colors"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Clear All Filters</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {trucks.map((truck) => (
                <TruckCard key={truck._id} truck={truck} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
