// Grey placeholders for the admin pages while they load (used by loading.js)

function Header() {
  return (
    <div className="mb-10">
      <div className="mb-4 h-2.5 w-24 bg-neutral-200" />
      <div className="h-10 w-56 bg-neutral-200" />
    </div>
  );
}

function Rows({ count }) {
  return (
    <div className="border border-line bg-white">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center gap-6 border-b border-line px-5 py-4 last:border-0">
          <div className="h-3 w-36 bg-neutral-200" />
          <div className="h-3 flex-1 bg-neutral-200" />
          <div className="h-3 w-16 bg-neutral-200" />
        </div>
      ))}
    </div>
  );
}

export function OverviewSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="animate-pulse">
      <Header />
      <div className="mb-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-32 bg-neutral-200" />
        ))}
      </div>
      <div className="mb-10 h-72 bg-neutral-200" />
      <Rows count={5} />
    </div>
  );
}

export function OrdersSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="animate-pulse">
      <Header />
      <div className="mb-6 h-11 bg-neutral-200" />
      <Rows count={8} />
    </div>
  );
}

export function OrderDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="animate-pulse">
      <Header />
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <div className="h-28 bg-neutral-200" />
          <div className="h-72 bg-neutral-200" />
        </div>
        <div className="space-y-6">
          <div className="h-28 bg-neutral-200" />
          <div className="h-40 bg-neutral-200" />
        </div>
      </div>
    </div>
  );
}

export function ProductFormSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="animate-pulse">
      <Header />
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <div className="h-96 bg-neutral-200" />
          <div className="h-56 bg-neutral-200" />
        </div>
        <div className="h-64 bg-neutral-200" />
      </div>
    </div>
  );
}

export function ListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="animate-pulse">
      <Header />
      <div className="mb-6 h-11 bg-neutral-200" />
      <Rows count={8} />
    </div>
  );
}
