"use client";

import { useState } from "react";
import { Download, Printer } from "lucide-react";

// PrintActions: "Print" and "Save as PDF". Both open the browser's print
// window; for a PDF the customer picks "Save as PDF" there. The page title is
// changed while printing, because browsers suggest it as the PDF's file name.

const button =
  "inline-flex h-11 items-center justify-center gap-2 px-5 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors disabled:opacity-60";

export default function PrintActions({ fileName }) {
  const [preparing, setPreparing] = useState(false);

  async function print() {
    setPreparing(true);
    try {
      // The ৳ and Bangla font must be loaded before the page is printed
      await document.fonts.ready;
    } finally {
      setPreparing(false);
    }
    const previous = document.title;
    document.title = fileName;
    window.addEventListener("afterprint", () => { document.title = previous; }, { once: true });
    window.print();
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={print} disabled={preparing} className={`${button} bg-ink text-white hover:bg-ink-3`}>
          <Printer className="h-4 w-4" strokeWidth={1.5} />
          Print
        </button>
        <button type="button" onClick={print} disabled={preparing} className={`${button} border border-ink bg-white text-ink hover:bg-bone`}>
          <Download className="h-4 w-4" strokeWidth={1.5} />
          Save as PDF
        </button>
      </div>
      <p className="mt-2 text-xs text-neutral-500">For a PDF, choose &quot;Save as PDF&quot; in the print window.</p>
    </div>
  );
}
