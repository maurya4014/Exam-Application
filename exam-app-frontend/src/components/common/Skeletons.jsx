export function TableSkeleton({ rows = 5, cols = 4 }) {
  return (
    <div className="w-full space-y-3 animate-pulse">
      <div className="h-10 bg-slate-800/80 rounded-xl w-full border border-slate-700/50"></div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-14 bg-slate-900/60 rounded-xl w-full border border-slate-800 flex items-center px-4 gap-4">
          {Array.from({ length: cols }).map((_, j) => (
            <div key={j} className="h-4 bg-slate-800 rounded w-full"></div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="glass-card p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex justify-between items-center">
            <div className="h-6 bg-slate-800 rounded-full w-24"></div>
            <div className="h-5 bg-slate-800 rounded-full w-16"></div>
          </div>
          <div className="h-6 bg-slate-800 rounded w-3/4"></div>
          <div className="h-4 bg-slate-800/60 rounded w-1/2"></div>
          <div className="pt-4 border-t border-slate-800/80 flex justify-between items-center">
            <div className="h-4 bg-slate-800/60 rounded w-20"></div>
            <div className="h-10 bg-slate-800 rounded-xl w-28"></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function QuestionSkeleton() {
  return (
    <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-6 animate-pulse">
      <div className="flex justify-between items-center">
        <div className="h-6 bg-slate-800 rounded-full w-28"></div>
        <div className="h-6 bg-slate-800 rounded-full w-16"></div>
      </div>
      <div className="space-y-2">
        <div className="h-5 bg-slate-800 rounded w-full"></div>
        <div className="h-5 bg-slate-800 rounded w-4/5"></div>
      </div>
      <div className="space-y-3 pt-2">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-12 bg-slate-900/80 border border-slate-800 rounded-xl w-full"></div>
        ))}
      </div>
    </div>
  );
}
