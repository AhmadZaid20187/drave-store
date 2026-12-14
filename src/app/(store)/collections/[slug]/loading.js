// Loading state for /collections/[slug]: a dark banner block, text lines and
// product card placeholders. Also the page's <Suspense> fallback.
export default function CollectionLoading() {
  return (
    <div aria-busy="true" aria-label="Loading collection" className="animate-pulse pb-24">
      <div className="h-[62svh] min-h-[420px] bg-neutral-900" />
      <div className="container-drave">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 py-14 md:py-20">
          <div className="h-3 w-full bg-neutral-100" />
          <div className="h-3 w-2/3 bg-neutral-100" />
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i}>
              <div className="mb-4 aspect-[3/4] bg-neutral-100" />
              <div className="mb-2 h-3 w-3/4 bg-neutral-100" />
              <div className="h-3 w-1/3 bg-neutral-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
