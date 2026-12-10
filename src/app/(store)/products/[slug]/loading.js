// Loading state for /products/[slug]: grey placeholders in the same layout as
// the real page (gallery left, details right) so nothing jumps.
// ProductSkeleton is also the page's <Suspense> fallback.

export function ProductSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading product" className="container-drave animate-pulse pb-24">
      <div className="py-6">
        <div className="h-2.5 w-48 bg-neutral-100" />
      </div>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col-reverse gap-3 md:flex-row md:gap-4">
          <div className="flex gap-3 md:w-20 md:flex-col">
            <div className="aspect-[3/4] w-20 bg-neutral-100" />
            <div className="aspect-[3/4] w-20 bg-neutral-100" />
          </div>
          <div className="aspect-[3/4] flex-1 bg-neutral-100" />
        </div>

        <div>
          <div className="mb-4 h-2.5 w-32 bg-neutral-100" />
          <div className="mb-5 h-9 w-3/4 bg-neutral-100" />
          <div className="mb-8 h-6 w-28 bg-neutral-100" />
          <div className="mb-2 h-3 w-full bg-neutral-100" />
          <div className="mb-10 h-3 w-2/3 bg-neutral-100" />
          <div className="mb-8 flex gap-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-8 w-8 rounded-full bg-neutral-100" />
            ))}
          </div>
          <div className="mb-10 flex gap-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="h-11 w-12 bg-neutral-100" />
            ))}
          </div>
          <div className="h-[52px] w-full bg-neutral-100" />
        </div>
      </div>
    </div>
  );
}

export default function ProductLoading() {
  return <ProductSkeleton />;
}
