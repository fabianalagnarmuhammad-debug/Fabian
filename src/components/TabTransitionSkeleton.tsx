import { PortalTab } from './Sidebar';

interface TabTransitionSkeletonProps {
  tab: PortalTab;
}

export function TabTransitionSkeleton({ tab }: TabTransitionSkeletonProps) {
  return (
    <div className="relative" aria-busy="true" aria-live="polite">
      {/* Subtle Glassmorphism Overlay with Centered Continuous Circular Ring Spinner */}
      <div className="fixed inset-0 lg:left-[268px] z-30 pointer-events-none flex items-center justify-center">
        <div
          className="ios-glass-modal rounded-[20px] px-5 py-4 flex items-center gap-3.5 shadow-xl"
          role="status"
          aria-label="Loading view"
        >
          <span className="view-spinner-ring shrink-0" aria-hidden="true" />
          <span className="sr-only">Loading view…</span>
        </div>
      </div>

      {/* Shimmer Skeleton Layout Matching Exact Card, Chart & Table Dimensions */}
      <div className="opacity-85 transition-opacity duration-200" aria-hidden="true">
        {tab === 'overview' ? (
          <div className="space-y-5">
            {/* Hero Skeleton */}
            <div className="ios-glass rounded-[20px] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-6 p-6 sm:p-8 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="h-3.5 w-44 rounded-md shimmer-block" />
                  <div className="h-5 w-24 rounded-full shimmer-block" />
                </div>
                <div className="h-9 w-4/5 rounded-xl shimmer-block" />
                <div className="space-y-2">
                  <div className="h-3.5 w-full rounded-md shimmer-block" />
                  <div className="h-3.5 w-5/6 rounded-md shimmer-block" />
                </div>
                <div className="flex gap-2.5 pt-2">
                  <div className="h-10 w-36 rounded-[12px] shimmer-block" />
                  <div className="h-10 w-28 rounded-[12px] shimmer-block" />
                </div>
              </div>
              <div className="lg:col-span-6 min-h-[280px] p-6 border-t lg:border-t-0 lg:border-l border-white/50 dark:border-white/10 flex flex-col justify-between gap-4">
                <div className="h-44 w-full rounded-[16px] shimmer-block" />
                <div className="grid grid-cols-2 gap-3">
                  <div className="h-12 rounded-[12px] shimmer-block" />
                  <div className="h-12 rounded-[12px] shimmer-block" />
                </div>
              </div>
            </div>

            {/* 4 KPI Cards Skeleton */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="ios-glass rounded-[18px] p-4 sm:p-5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="h-3 w-20 rounded shimmer-block" />
                    <div className="h-6 w-6 rounded-lg shimmer-block" />
                  </div>
                  <div className="h-7 w-16 rounded-md shimmer-block" />
                  <div className="h-3 w-28 rounded shimmer-block" />
                </div>
              ))}
            </div>

            {/* Lower 2-Column Domain Matrix & Career Timeline Skeleton */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              <div className="xl:col-span-6 ios-glass rounded-[20px] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="h-4 w-44 rounded shimmer-block" />
                  <div className="h-4 w-24 rounded shimmer-block" />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {[0, 1, 2, 3].map((r) => (
                    <div key={r} className="h-14 rounded-[14px] shimmer-block" />
                  ))}
                </div>
                <div className="h-16 rounded-[14px] shimmer-block" />
              </div>
              <div className="xl:col-span-6 ios-glass rounded-[20px] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="h-4 w-44 rounded shimmer-block" />
                  <div className="h-8 w-40 rounded-[12px] shimmer-block" />
                </div>
                <div className="space-y-2.5 pt-1">
                  <div className="h-4 w-1/2 rounded shimmer-block" />
                  <div className="h-3.5 w-full rounded shimmer-block" />
                  <div className="h-3.5 w-11/12 rounded shimmer-block" />
                  <div className="h-3.5 w-4/5 rounded shimmer-block" />
                </div>
              </div>
            </div>
          </div>
        ) : tab === 'projects' ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-white/60 dark:border-white/10">
              <div className="flex items-center gap-3">
                <div className="h-7 w-48 rounded-lg shimmer-block" />
                <div className="h-5 w-24 rounded-full shimmer-block" />
              </div>
              <div className="h-9 w-72 rounded-[12px] shimmer-block" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="ios-glass rounded-[20px] overflow-hidden">
                  <div className="h-36 shimmer-block" />
                  <div className="p-5 space-y-2.5">
                    <div className="h-3 w-28 rounded shimmer-block" />
                    <div className="h-4 w-4/5 rounded shimmer-block" />
                    <div className="h-3 w-full rounded shimmer-block" />
                    <div className="h-3 w-2/3 rounded shimmer-block" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : tab === 'certifications' || tab === 'education' ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-white/60 dark:border-white/10">
              <div className="h-7 w-56 rounded-lg shimmer-block" />
              <div className="h-9 w-64 rounded-[12px] shimmer-block" />
            </div>
            <div className="ios-glass rounded-[20px] p-5 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="h-9 w-64 rounded-[12px] shimmer-block" />
                <div className="h-9 w-40 rounded-[12px] shimmer-block" />
              </div>
              <div className="space-y-2 pt-2">
                {[0, 1, 2, 3, 4, 5].map((r) => (
                  <div
                    key={r}
                    className="grid grid-cols-12 gap-3 py-2.5 border-b border-slate-200/50 dark:border-slate-800/70"
                  >
                    <div className="col-span-2 h-4 rounded shimmer-block" />
                    <div className="col-span-5 h-4 rounded shimmer-block" />
                    <div className="col-span-2 h-4 rounded shimmer-block" />
                    <div className="col-span-3 h-5 rounded-full shimmer-block" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-white/60 dark:border-white/10">
              <div className="flex items-center gap-3">
                <div className="h-7 w-52 rounded-lg shimmer-block" />
                <div className="h-5 w-24 rounded-full shimmer-block" />
              </div>
              <div className="h-9 w-64 rounded-[12px] shimmer-block" />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              <div className="xl:col-span-5 ios-glass rounded-[20px] p-4 space-y-3">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-3 py-1.5">
                    <div className="h-9 w-9 rounded-[10px] shimmer-block shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 w-24 rounded shimmer-block" />
                      <div className="h-4 w-3/4 rounded shimmer-block" />
                    </div>
                  </div>
                ))}
              </div>

              <div className="xl:col-span-7 ios-glass rounded-[20px] p-6 space-y-4">
                <div className="flex items-center gap-3.5">
                  <div className="h-12 w-12 rounded-[12px] shimmer-block shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="h-5 w-2/3 rounded-lg shimmer-block" />
                    <div className="h-3.5 w-1/2 rounded shimmer-block" />
                  </div>
                </div>
                <div className="h-12 rounded-[14px] shimmer-block" />
                <div className="space-y-2.5 pt-1">
                  <div className="h-3.5 w-full rounded shimmer-block" />
                  <div className="h-3.5 w-11/12 rounded shimmer-block" />
                  <div className="h-3.5 w-4/5 rounded shimmer-block" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
