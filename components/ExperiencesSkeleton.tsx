function ExperienceItemSkeleton() {
  return (
    <div className="rounded-2xl border border-gray-200 p-6 md:p-8 animate-pulse">
      <div className="pb-4">
        <div className="h-7 w-1/2 bg-gray-200 rounded mb-3" />
        <div className="h-5 w-1/3 bg-gray-200 rounded-full" />
      </div>
      <div className="space-y-3 mt-3">
        <div className="h-4 w-full bg-gray-200 rounded" />
        <div className="h-4 w-full bg-gray-200 rounded" />
        <div className="h-4 w-5/6 bg-gray-200 rounded" />
      </div>
    </div>
  );
}

export default function ExperienceSkeleton({ count = 2 }: { count?: number }) {
  return (
    <div className="space-y-6">
      {Array.from({ length: count }).map((_, index) => (
        <ExperienceItemSkeleton key={index} />
      ))}
    </div>
  );
}
