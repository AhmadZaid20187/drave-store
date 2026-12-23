import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { INVOICE_TYPES } from "@/lib/invoice";
import Invoice from "./Invoice";
import PrintActions from "./PrintActions";

// InvoiceView: what every invoice page shows. A toolbar (hidden on paper)
// with a back link, the print buttons and, for admins, the Invoice / Packing
// slip switch; then one sheet per order.
//
// typeHrefs: { invoice, packing } links for the switch; leave out for customers

export default function InvoiceView({ orders, type = "invoice", title, fileName, backHref, backLabel, typeHrefs }) {
  return (
    <div className="mx-auto max-w-[210mm] print:max-w-none">
      <div className="mb-6 print:hidden">
        <Link
          href={backHref}
          className="mb-6 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-neutral-500 transition-colors hover:text-ink"
        >
          <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          {backLabel}
        </Link>
        <h1 className="mb-5 font-serif text-3xl font-medium text-ink md:text-4xl">{title}</h1>

        {typeHrefs && (
          <nav aria-label="Document" className="mb-5 inline-flex border border-line bg-white">
            {Object.entries(INVOICE_TYPES).map(([key, label]) => (
              <Link
                key={key}
                href={typeHrefs[key]}
                replace
                aria-current={key === type ? "page" : undefined}
                className={`px-4 py-2.5 text-[11px] uppercase tracking-[0.15em] transition-colors ${
                  key === type ? "bg-ink text-white" : "text-neutral-600 hover:text-ink"
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>
        )}

        <PrintActions fileName={fileName} />
      </div>

      <div className="space-y-8 print:space-y-0">
        {orders.map((order) => (
          <Invoice key={order.id} order={order} type={type} />
        ))}
      </div>
    </div>
  );
}
