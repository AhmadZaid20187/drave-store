import {
  PAYMENT_BADGE_CLASSES,
  PAYMENT_STATUS_LABELS,
  STATUS_BADGE_CLASSES,
  STATUS_LABELS,
} from "@/lib/order-status";

// Small colored label for an order status, or a payment status with kind="payment"
export default function StatusBadge({ status, kind = "order" }) {
  const labels = kind === "payment" ? PAYMENT_STATUS_LABELS : STATUS_LABELS;
  const classes = kind === "payment" ? PAYMENT_BADGE_CLASSES : STATUS_BADGE_CLASSES;
  return (
    <span
      className={`inline-block whitespace-nowrap px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] ${
        classes[status] ?? "bg-neutral-100 text-neutral-600"
      }`}
    >
      {labels[status] ?? status}
    </span>
  );
}
