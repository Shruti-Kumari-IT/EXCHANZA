export default function SkeletonCard() {
  return (
    <div className="card animate-pulse">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-14 h-14 bg-slate-700/60 rounded-2xl" />
        <div className="flex-1">
          <div className="h-4 bg-slate-700/60 rounded w-3/4 mb-2" />
          <div className="h-3 bg-slate-700/40 rounded w-1/2 mb-1" />
          <div className="h-3 bg-slate-700/40 rounded w-1/3" />
        </div>
      </div>
      <div className="flex gap-3 mb-4">
        <div className="h-3 bg-slate-700/40 rounded w-12" />
        <div className="h-3 bg-slate-700/40 rounded w-16" />
        <div className="h-3 bg-slate-700/40 rounded w-14" />
      </div>
      <div className="flex gap-2 mb-4">
        <div className="h-6 bg-slate-700/40 rounded-lg w-20" />
        <div className="h-6 bg-slate-700/40 rounded-lg w-16" />
        <div className="h-6 bg-slate-700/40 rounded-lg w-24" />
      </div>
      <div className="h-9 bg-slate-700/40 rounded-xl" />
    </div>
  );
}
