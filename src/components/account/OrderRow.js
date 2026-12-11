import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatPrice } from "@/lib/format";
import OrderStatusBadge from "./OrderStatusBadge";

// One order in a list: number, date, status, item thumbnails and total.
// The whole row links to the order's detail page.

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Dhaka",
});

export function formatOrderDate(date) {
  return dateFormat.format(new Date(date));
}

export default function OrderRow({ order }) {
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <li>
      <Link
        href={`/account/orders/${order.id}`}
        className="group flex items-center gap-4 border-b border-line py-5 transition-colors hover:bg-white md:gap-6 md:px-3"
      >
        <div className="flex shrink-0 -space-x-3">
          {order.items.slice(0, 3).map((item, i) => (
            <div
              key={i}
              className="relative h-16 w-12 overflow-hidden border-2 border-paper bg-neutral-100"
            >
              {item.image && <Image src={item.image} alt="" fill sizes="48px" className="object-cover" />}
            </div>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-sm font-medium text-ink">{order.orderNumber}</p>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="text-xs text-neutral-500">
            {formatOrderDate(order.createdAt)} · {itemCount} {itemCount === 1 ? "item" : "items"}
          </p>
        </div>

        <p className="text-sm font-medium text-ink">{formatPrice(order.total)}</p>
        <ChevronRight
          className="h-4 w-4 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5"
          strokeWidth={1.5}
        />
      </Link>
    </li>
  );
}
