// Loading state for /shop: a header and grid of grey placeholder cards in the
// same layout as the real page, so nothing jumps when products arrive.
// ShopSkeleton is also used by the page's <Suspense> fallback.

const PLACEHOLDER_CARDS = 8;

export function ShopSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading products" className="animate-pulse">
      {/* Filter bar */}
      <div className="mb-6 space-y-5 border-b border-line pb-6">
        <div className="flex flex-col gap-4 md:flex-row md:justify-between">
          <div className="h-11 w-full bg-neutral-100 md:max-w-sm" />
          <div className="h-9 w-48 bg-neutral-100" />
        </div>
        <div className="flex gap-2">
          {[64, 88, 80, 76, 72].map((width) => (
            <div key={width} className="h-8 bg-neutral-100" style={{ width }} />
          ))}
        </div>
      </div>

      <div className="mb-8 h-3 w-24 bg-neutral-100" />

      {/* Product grid */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
        {Array.from({ length: PLACEHOLDER_CARDS }, (_, i) => (
          <div key={i}>
            <div className="mb-4 aspect-[3/4] bg-neutral-100" />
            <div className="mb-2 h-2.5 w-16 bg-neutral-100" />
            <div className="mb-2 h-3.5 w-3/4 bg-neutral-100" />
            <div className="h-3.5 w-1/3 bg-neutral-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ShopLoading() {
  return (
    <div className="container-drave pb-24 pt-12 md:pt-16">
      <div className="mb-10 animate-pulse md:mb-14">
        <div className="mb-3 h-3 w-12 bg-neutral-100" />
        <div className="h-10 w-64 bg-neutral-100 md:h-14 md:w-96" />
      </div>
      <ShopSkeleton />
    </div>
  );
}
