import { STATUS_BADGE_CLASSES, STATUS_LABELS } from "@/lib/order-status";

// Small colored label for an order's status (pending, shipped, ...)
export default function OrderStatusBadge({ status }) {
  return (
    <span
      className={`inline-block px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] ${
        STATUS_BADGE_CLASSES[status] ?? "bg-neutral-100 text-neutral-600"
      }`}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
