// One number on the admin overview (revenue, orders today, ...)
export default function StatCard({ label, value, hint, icon: Icon }) {
  return (
    <div className="border border-line bg-white p-5 sm:p-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500">{label}</p>
        {Icon && <Icon className="h-4 w-4 text-neutral-400" strokeWidth={1.5} aria-hidden="true" />}
      </div>
      <p className="font-serif text-3xl font-medium text-ink">{value}</p>
      {hint && <p className="mt-2 text-xs text-neutral-500">{hint}</p>}
    </div>
  );
}
