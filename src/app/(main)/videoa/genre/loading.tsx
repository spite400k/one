export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-8 animate-pulse">
      {/* Hero Skeleton */}
      <div className="mb-8">
        <div className="h-8 w-1/2 bg-neutral-800 rounded mb-4" />
        <div className="h-4 w-3/4 bg-neutral-800 rounded" />
      </div>

      {/* Genre Grid Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="border border-white/10 rounded-lg p-4 bg-neutral-900"
          >
            <div className="h-5 bg-neutral-800 rounded mb-2" />
            <div className="h-3 bg-neutral-800 rounded w-2/3" />
          </div>
        ))}
      </div>
    </div>
  );
}
