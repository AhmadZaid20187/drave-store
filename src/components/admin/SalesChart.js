"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/format";

// SalesChart: revenue per day for the last 30 days (cancelled orders left out).
// One series, so one color and no legend. Hover a day to see its numbers;
// screen readers and keyboard users get the same data as a table.

const dayLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const short = (day) => dayLabel.format(new Date(`${day}T00:00:00Z`));

export default function SalesChart({ sales }) {
  const [active, setActive] = useState(null);
  const max = Math.max(...sales.map((d) => d.total), 0);
  const total = sales.reduce((sum, d) => sum + d.total, 0);
  const shown = active == null ? null : sales[active];

  return (
    <figure>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <figcaption>
          <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500">Sales per day, last 30 days</p>
          <p className="mt-2 font-serif text-2xl text-ink">{formatPrice(total)}</p>
        </figcaption>
        <p className="min-h-10 text-right text-xs text-neutral-500" aria-live="polite">
          {shown ? (
            <>
              <span className="block text-ink">{short(shown.day)}</span>
              {formatPrice(shown.total)} · {shown.orders} {shown.orders === 1 ? "order" : "orders"}
            </>
          ) : (
            "Hover a day for details"
          )}
        </p>
      </div>

      <div className="relative" aria-hidden="true">
        {/* Top gridline with the highest day's value */}
        <div className="absolute inset-x-0 top-0 border-t border-dashed border-line" />
        <span className="absolute -top-2 right-0 bg-white pl-2 text-[10px] text-neutral-400">
          {max > 0 ? formatPrice(max) : ""}
        </span>

        <div className="flex h-44 items-end gap-[2px] border-b border-neutral-300 pt-4">
          {sales.map((d, i) => (
            <div
              key={d.day}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              className="group flex h-full flex-1 cursor-default items-end"
            >
              <div
                className={`w-full rounded-t-[4px] transition-colors ${
                  active === i ? "bg-neutral-500" : "bg-ink"
                } ${d.total === 0 ? "bg-transparent" : ""}`}
                style={{ height: max > 0 ? `${Math.max((d.total / max) * 100, d.total > 0 ? 2 : 0)}%` : 0 }}
              />
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-[10px] text-neutral-400">
          <span>{short(sales[0].day)}</span>
          <span>{short(sales[Math.floor(sales.length / 2)].day)}</span>
          <span>Today</span>
        </div>
      </div>

      <table className="sr-only">
        <caption>Sales per day, last 30 days</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Sales</th>
            <th scope="col">Orders</th>
          </tr>
        </thead>
        <tbody>
          {sales.map((d) => (
            <tr key={d.day}>
              <td>{short(d.day)}</td>
              <td>{formatPrice(d.total)}</td>
              <td>{d.orders}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
