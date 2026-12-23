import Link from "next/link";
import { formatDateTime, formatPrice } from "@/lib/format";
import StatusBadge from "./StatusBadge";

// OrdersTable: orders for the admin (overview and the orders page).
// A table on wide screens, stacked cards on phones. Each row opens the order.
// selectable: adds a checkbox per order; wrap it in <OrderSelection> then.

function itemCount(order) {
  return order.items.reduce((sum, item) => sum + item.quantity, 0);
}

function SelectBox({ order, className = "" }) {
  return (
    <input
      type="checkbox"
      name="ids"
      value={order.id}
      aria-label={`Select ${order.orderNumber}`}
      className={`h-4 w-4 cursor-pointer accent-ink ${className}`}
    />
  );
}

// Who made the latest change, shown under the status: "by Ahmad" / "by customer".
// Nothing for new orders or old ones where it wasn't recorded.
function LastChange({ order }) {
  const last = order.statusHistory.at(-1);
  if (!last?.by || last.status === "pending") return null;
  return (
    <p className="mt-1.5 text-xs text-neutral-500">
      by {last.by.role === "admin" ? (last.by.name ?? "admin") : "customer"}
    </p>
  );
}

export default function OrdersTable({ orders, emptyText = "No orders yet.", selectable = false }) {
  if (orders.length === 0) {
    return <p className="border border-line bg-white px-6 py-12 text-center text-sm text-neutral-500">{emptyText}</p>;
  }

  return (
    <>
      {/* Wide screens */}
      <div className="relative hidden overflow-x-auto border border-line bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-[10px] uppercase tracking-[0.2em] text-neutral-500">
            <tr>
              {selectable && (
                <th scope="col" className="w-12 py-3 pl-5">
                  <span className="sr-only">Select</span>
                </th>
              )}
              <th scope="col" className="px-5 py-3 font-medium">Order</th>
              <th scope="col" className="px-5 py-3 font-medium">Customer</th>
              <th scope="col" className="px-5 py-3 font-medium">Items</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Total</th>
              <th scope="col" className="px-5 py-3 font-medium">Payment</th>
              <th scope="col" className="px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="relative border-b border-line last:border-0 hover:bg-paper">
                {selectable && (
                  // z-10: above the link that covers the whole row
                  <td className="relative z-10 py-4 pl-5">
                    <SelectBox order={order} />
                  </td>
                )}
                <td className="px-5 py-4">
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="font-medium text-ink after:absolute after:inset-0 focus-visible:outline-2"
                  >
                    {order.orderNumber}
                  </Link>
                  <p className="text-xs text-neutral-500">{formatDateTime(order.createdAt)}</p>
                </td>
                <td className="px-5 py-4">
                  <p className="text-ink">{order.shippingAddress.fullName}</p>
                  <p className="text-xs text-neutral-500">
                    {order.shippingAddress.phone} · {order.shippingAddress.district}
                  </p>
                </td>
                <td className="px-5 py-4 text-neutral-600">{itemCount(order)}</td>
                <td className="px-5 py-4 text-right text-ink">{formatPrice(order.total)}</td>
                <td className="px-5 py-4">
                  <StatusBadge kind="payment" status={order.paymentStatus} />
                </td>
                <td className="px-5 py-4">
                  <StatusBadge status={order.status} />
                  <LastChange order={order} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Phones */}
      <ul className="space-y-3 md:hidden">
        {orders.map((order) => (
          <li key={order.id} className="flex items-start gap-3">
            {selectable && <SelectBox order={order} className="mt-5 shrink-0" />}
            <Link href={`/admin/orders/${order.id}`} className="block min-w-0 flex-1 border border-line bg-white p-4 text-sm">
              <div className="mb-2 flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-ink">{order.orderNumber}</p>
                  <p className="text-xs text-neutral-500">{formatDateTime(order.createdAt)}</p>
                </div>
                <div className="shrink-0 text-right">
                  <StatusBadge status={order.status} />
                  <LastChange order={order} />
                </div>
              </div>
              <p className="text-ink">{order.shippingAddress.fullName}</p>
              <p className="mb-3 text-xs text-neutral-500">
                {order.shippingAddress.phone} · {order.shippingAddress.district}
              </p>
              <div className="flex items-center justify-between border-t border-line pt-3">
                <StatusBadge kind="payment" status={order.paymentStatus} />
                <p className="text-ink">
                  {formatPrice(order.total)}{" "}
                  <span className="text-xs text-neutral-500">
                    · {itemCount(order)} {itemCount(order) === 1 ? "item" : "items"}
                  </span>
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
