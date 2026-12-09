import { Skeleton } from "./ui";

// Loading state shared by the studio views while the (async) data layer answers.
export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 px-1 pt-1">
        <Skeleton w={320} h={30} />
        <Skeleton w={240} h={14} />
      </div>
      <div className="grid grid-cols-4 gap-6">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="s-card s-kpi">
            <Skeleton w="55%" h={13} />
            <Skeleton w="45%" h={28} />
            <Skeleton w="70%" h={12} className="mt-auto" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-6">
        <div className="s-card flex flex-col gap-4">
          <Skeleton w="35%" h={16} />
          <Skeleton h={220} r={18} />
        </div>
        <div className="s-card flex flex-col gap-4">
          <Skeleton w="50%" h={16} />
          <Skeleton h={44} r={14} />
          <Skeleton h={44} r={14} />
          <Skeleton h={44} r={14} />
        </div>
      </div>
    </div>
  );
}
