function SingleProjectSkeleton({ reverse = false }: { reverse?: boolean }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
      <div className={reverse ? "lg:order-last" : ""}>
        <div className="w-full h-80 bg-gray-200 rounded-lg shadow-md" />
      </div>
      <div className="flex flex-col justify-center">
        <div className="w-1/4 h-5 bg-gray-200 rounded mb-4" />
        <div className="w-3/4 h-9 bg-gray-200 rounded mb-6" />
        <div className="space-y-3 mb-8">
          <div className="w-full h-4 bg-gray-200 rounded" />
          <div className="w-full h-4 bg-gray-200 rounded" />
          <div className="w-5/6 h-4 bg-gray-200 rounded" />
        </div>
        <div className="flex flex-wrap gap-3 mb-8">
          <div className="w-20 h-7 bg-gray-200 rounded-full" />
          <div className="w-24 h-7 bg-gray-200 rounded-full" />
          <div className="w-16 h-7 bg-gray-200 rounded-full" />
        </div>
        <div className="flex gap-4">
          <div className="w-32 h-12 bg-gray-200 rounded-lg" />
          <div className="w-32 h-12 bg-gray-200 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export default function ProjectListSkeleton({ count = 2 }: { count?: number }) {
  return (
    <div className="space-y-24 animate-pulse">
      {Array.from({ length: count }).map((_, index) => (
        <SingleProjectSkeleton key={index} reverse={index % 2 !== 0} />
      ))}
    </div>
  );
}
