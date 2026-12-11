"use client";

import { DISTRICTS } from "@/lib/address";

// AddressFields: full name, phone, district, area and full address inputs.
// Used by the checkout form and the address book. Controlled: pass values,
// onChange(field, value) and errors ({ field: message }).

const labelClass = "mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-ink";

function inputClass(error) {
  return `h-12 w-full border bg-white px-4 text-sm text-ink outline-none transition-colors placeholder:text-neutral-400 disabled:bg-neutral-100 ${
    error ? "border-red-500 focus:border-red-600" : "border-neutral-300 focus:border-ink"
  }`;
}

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export default function AddressFields({ idPrefix = "address", values, errors = {}, onChange, disabled }) {
  const id = (field) => `${idPrefix}-${field}`;
  const common = (field) => ({
    id: id(field),
    name: field,
    value: values[field] ?? "",
    onChange: (event) => onChange(field, event.target.value),
    disabled,
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `${id(field)}-error` : undefined,
    className: inputClass(errors[field]),
  });

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field id={id("fullName")} label="Full name" error={errors.fullName}>
        <input {...common("fullName")} autoComplete="name" />
      </Field>
      <Field id={id("phone")} label="Phone" error={errors.phone}>
        <input
          {...common("phone")}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="01XXXXXXXXX"
        />
      </Field>
      <Field id={id("district")} label="District" error={errors.district}>
        <select {...common("district")} className={`${inputClass(errors.district)} appearance-none`}>
          <option value="">Choose a district</option>
          {DISTRICTS.map((district) => (
            <option key={district} value={district}>
              {district}
            </option>
          ))}
        </select>
      </Field>
      <Field id={id("area")} label="Area / Thana" error={errors.area}>
        <input {...common("area")} placeholder="e.g. Dhanmondi" />
      </Field>
      <div className="sm:col-span-2">
        <Field id={id("address")} label="Full address" error={errors.address}>
          <textarea
            {...common("address")}
            rows={3}
            autoComplete="street-address"
            placeholder="House, road, block, landmark"
            className={`${inputClass(errors.address)} h-auto py-3`}
          />
        </Field>
      </div>
    </div>
  );
}
