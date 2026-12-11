// Grey placeholders for the account pages while they load (used by loading.js).

function Header() {
  return (
    <div className="mb-10">
      <div className="mb-4 h-2.5 w-24 bg-neutral-200" />
      <div className="h-10 w-56 bg-neutral-200" />
    </div>
  );
}

function Rows({ count = 3 }) {
  return (
    <div className="border-t border-line">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-line py-5">
          <div className="h-16 w-12 bg-neutral-200" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-40 bg-neutral-200" />
            <div className="h-2.5 w-28 bg-neutral-200" />
          </div>
          <div className="h-3 w-16 bg-neutral-200" />
        </div>
      ))}
    </div>
  );
}

function Shell({ children }) {
  return (
    <div aria-busy="true" aria-label="Loading" className="animate-pulse">
      <Header />
      {children}
    </div>
  );
}

export function OverviewSkeleton() {
  return (
    <Shell>
      <Rows count={3} />
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="h-36 bg-neutral-200" />
        <div className="h-36 bg-neutral-200" />
      </div>
    </Shell>
  );
}

export function OrdersSkeleton() {
  return (
    <Shell>
      <Rows count={5} />
    </Shell>
  );
}

export function OrderDetailSkeleton() {
  return (
    <Shell>
      <div className="mb-10 h-24 bg-neutral-200" />
      <Rows count={2} />
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="h-36 bg-neutral-200" />
        <div className="h-36 bg-neutral-200" />
      </div>
    </Shell>
  );
}

export function AddressesSkeleton() {
  return (
    <Shell>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="h-48 bg-neutral-200" />
        <div className="h-48 bg-neutral-200" />
      </div>
    </Shell>
  );
}

export function ProfileSkeleton() {
  return (
    <Shell>
      <div className="max-w-md space-y-5">
        {[0, 1, 2].map((i) => (
          <div key={i}>
            <div className="mb-2 h-2.5 w-16 bg-neutral-200" />
            <div className="h-12 bg-neutral-200" />
          </div>
        ))}
      </div>
    </Shell>
  );
}
