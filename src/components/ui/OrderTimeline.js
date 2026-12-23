import { formatDateTime } from "@/lib/format";
import { STATUS_LABELS } from "@/lib/order-status";

// OrderTimeline: an order's status history, oldest first, as dots on a line.
// The admin sees who made each change (role, name and email); customers see
// "by you" or "by DRAVE", never a staff member's name.

const DOT = {
  cancelled: "bg-red-600",
  delivered: "bg-emerald-600",
};

function actor(by, forAdmin) {
  if (forAdmin) {
    if (!by) return "not recorded";
    const who = by.role === "admin" ? "admin" : "customer";
    return `by ${who} ${by.name ?? ""}${by.email ? ` (${by.email})` : ""}`.trim();
  }
  if (!by) return null;
  return by.role === "customer" ? "by you" : "by DRAVE";
}

export default function OrderTimeline({ history, forAdmin = false }) {
  return (
    <ol className="relative">
      {history.map((entry, i) => (
        <li key={`${entry.status}-${i}`} className="relative flex gap-4 pb-6 last:pb-0">
          {i < history.length - 1 && (
            <span className="absolute left-[5px] top-4 h-[calc(100%-8px)] w-px bg-line" aria-hidden="true" />
          )}
          <span
            className={`relative mt-1.5 h-[11px] w-[11px] shrink-0 rounded-full ${DOT[entry.status] ?? "bg-ink"}`}
            aria-hidden="true"
          />
          <div className="min-w-0 text-sm">
            <p className="text-ink">{entry.status === "pending" ? "Order placed" : STATUS_LABELS[entry.status]}</p>
            <p className="break-words text-xs text-neutral-500">
              {formatDateTime(entry.at)}
              {actor(entry.by, forAdmin) && ` · ${actor(entry.by, forAdmin)}`}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
