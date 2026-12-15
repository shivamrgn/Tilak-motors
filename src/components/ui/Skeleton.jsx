export function TruckCardSkeleton() {
  return (
    <div
      className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-soft animate-pulse"
      aria-hidden="true"
    >
      <div className="h-44 bg-slate-200" />
      <div className="p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="h-5 bg-slate-200 rounded w-2/3" />
          <div className="h-5 bg-slate-200 rounded-full w-20" />
        </div>
        <div className="h-4 bg-slate-200 rounded w-1/2" />
        <div className="grid grid-cols-2 gap-2 pt-2">
          <div className="h-10 bg-slate-100 rounded-lg" />
          <div className="h-10 bg-slate-100 rounded-lg" />
        </div>
        <div className="h-10 bg-slate-200 rounded-xl mt-3" />
      </div>
    </div>
  );
}

export function TrackingSkeleton() {
  return (
    <div
      className="bg-white rounded-xl border border-slate-200 p-6 shadow-soft animate-pulse space-y-6"
      aria-hidden="true"
    >
      <div className="flex flex-wrap gap-4 justify-between">
        <div className="h-6 bg-slate-200 rounded w-40" />
        <div className="h-6 bg-slate-200 rounded-full w-24" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="h-16 bg-slate-100 rounded-xl" />
        <div className="h-16 bg-slate-100 rounded-xl" />
        <div className="h-16 bg-slate-100 rounded-xl" />
      </div>
      <div className="space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex gap-4">
            <div className="h-8 w-8 rounded-full bg-slate-200 shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-slate-200 rounded w-1/3" />
              <div className="h-3 bg-slate-100 rounded w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
