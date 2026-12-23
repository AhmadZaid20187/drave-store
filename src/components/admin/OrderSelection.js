"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Printer } from "lucide-react";

// OrderSelection: wraps the order list with "Select all" and "Print invoices".
// The list has a table for wide screens and cards for phones, so every order
// has two checkboxes (one hidden). They are kept in step by their value.

const boxes = (form) => [...form.querySelectorAll('input[name="ids"]')];

export default function OrderSelection({ total, children }) {
  const router = useRouter();
  const formRef = useRef(null);
  const [selected, setSelected] = useState([]);
  const allSelected = total > 0 && selected.length === total;

  function readSelection() {
    const checked = boxes(formRef.current).filter((box) => box.checked);
    setSelected([...new Set(checked.map((box) => box.value))]);
  }

  function onChange(event) {
    if (event.target.name !== "ids") return;
    const { value, checked } = event.target;
    for (const box of boxes(formRef.current)) if (box.value === value) box.checked = checked;
    readSelection();
  }

  function selectAll(checked) {
    for (const box of boxes(formRef.current)) box.checked = checked;
    readSelection();
  }

  return (
    <form
      ref={formRef}
      onChange={onChange}
      onSubmit={(event) => {
        event.preventDefault();
        if (selected.length > 0) router.push(`/admin/orders/invoices?ids=${selected.join(",")}`);
      }}
    >
      <div className="mb-3 flex min-h-11 flex-wrap items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-3 text-sm text-neutral-600">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={(event) => selectAll(event.target.checked)}
            className="h-4 w-4 accent-ink"
          />
          Select all on this page
        </label>
        <button
          type="submit"
          disabled={selected.length === 0}
          className="inline-flex h-11 items-center gap-2 bg-ink px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3 disabled:cursor-not-allowed disabled:bg-neutral-300"
        >
          <Printer className="h-4 w-4" strokeWidth={1.5} />
          Print invoices{selected.length > 0 ? ` (${selected.length})` : ""}
        </button>
      </div>
      {children}
    </form>
  );
}
