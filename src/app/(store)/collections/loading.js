// Loading state for /collections: heading and banner placeholders in the
// same layout as the real page.
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading collections" className="container-drave animate-pulse pb-24 pt-10 md:pt-16">
      <div className="mb-3 h-2.5 w-16 bg-neutral-100" />
      <div className="mb-12 h-12 w-64 bg-neutral-100 md:mb-16" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
        <div className="aspect-[4/5] bg-neutral-100 sm:aspect-[16/9] md:col-span-2 lg:aspect-[21/9]" />
        <div className="aspect-[4/5] bg-neutral-100" />
        <div className="aspect-[4/5] bg-neutral-100" />
      </div>
    </div>
  );
}
