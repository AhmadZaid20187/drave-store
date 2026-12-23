"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowRight, ArrowUp, ChevronDown, Plus, X } from "lucide-react";
import { saveHomepageAction } from "@/app/admin/homepage/actions";

// HomepageForm: one card per homepage section, in display order. Each card
// has an on/off switch, up/down buttons (the hero stays first) and, for
// sections with texts, an "Edit" panel. One Save button stores it all.
// The server checks everything again (validateHomepageSections).

const label = "mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-ink";
const input =
  "h-11 w-full border bg-white px-3 text-sm text-ink outline-none transition-colors placeholder:text-neutral-400 focus:border-ink disabled:bg-neutral-50";
const iconButton =
  "flex h-9 w-9 items-center justify-center border border-neutral-200 text-neutral-600 transition-colors hover:border-ink hover:text-ink disabled:opacity-30 disabled:hover:border-neutral-200";

// Where each section's content is managed
const MANAGE_LINKS = {
  hero: { href: "/admin/homepage/hero", text: "Edit slides" },
  newArrivals: { href: "/admin/products", text: "Pick products (“New arrival”)" },
  bestsellers: { href: "/admin/products", text: "Pick products (“Bestseller”)" },
  collections: { href: "/admin/collections", text: "Pick collections (“Featured”)" },
};

function FieldError({ error }) {
  return error ? <p className="mt-1.5 text-xs text-red-600">{error}</p> : null;
}

const border = (error) => (error ? "border-red-400" : "border-neutral-300");

function Switch({ checked, onChange, disabled, name }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={`Show ${name} on the homepage`}
      onClick={() => onChange(!checked)}
      disabled={disabled}
      className="inline-flex items-center gap-2 disabled:opacity-60"
    >
      <span className={`relative h-6 w-11 rounded-full transition-colors duration-200 ${checked ? "bg-ink" : "bg-neutral-300"}`}>
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
            checked ? "translate-x-[22px]" : "translate-x-0.5"
          }`}
        />
      </span>
      <span className="w-7 text-[11px] uppercase tracking-[0.15em] text-neutral-600">{checked ? "On" : "Off"}</span>
    </button>
  );
}

// --- Editors per field type ---

function TitleFields({ section, def, update, errors, limits, options, disabled }) {
  const k = section.key;
  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_1fr_140px]">
      {def.fields.includes("label") && (
        <div>
          <label htmlFor={`${k}-label`} className={label}>
            Small label
          </label>
          <input
            id={`${k}-label`}
            value={section.label}
            maxLength={limits.label}
            disabled={disabled}
            placeholder="Optional"
            onChange={(e) => update({ label: e.target.value })}
            className={`${input} ${border(errors[`${k}.label`])}`}
          />
          <FieldError error={errors[`${k}.label`]} />
        </div>
      )}
      {def.fields.includes("title") && (
        <div>
          <label htmlFor={`${k}-title`} className={label}>
            Title
          </label>
          <input
            id={`${k}-title`}
            value={section.title}
            maxLength={limits.title}
            disabled={disabled}
            onChange={(e) => update({ title: e.target.value })}
            className={`${input} ${border(errors[`${k}.title`])}`}
          />
          <FieldError error={errors[`${k}.title`]} />
        </div>
      )}
      {def.fields.includes("limit") && (
        <div>
          <label htmlFor={`${k}-limit`} className={label}>
            Show up to
          </label>
          <select
            id={`${k}-limit`}
            value={section.limit}
            disabled={disabled}
            onChange={(e) => update({ limit: Number(e.target.value) })}
            className={`${input} ${border(errors[`${k}.limit`])}`}
          >
            {options.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <FieldError error={errors[`${k}.limit`]} />
        </div>
      )}
    </div>
  );
}

function BenefitFields({ section, update, errors, limits, disabled }) {
  const icons = ["Delivery icon", "Returns icon", "Payment icon", "Fabric icon"];
  const setItem = (i, patch) => update({ items: section.items.map((item, j) => (j === i ? { ...item, ...patch } : item)) });
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {section.items.map((item, i) => (
        <fieldset key={i} className="border border-line p-3">
          <legend className="px-1 text-[10px] uppercase tracking-[0.2em] text-neutral-500">
            {i + 1} · {icons[i]}
          </legend>
          <label htmlFor={`benefit-${i}-title`} className="sr-only">
            Benefit {i + 1} title
          </label>
          <input
            id={`benefit-${i}-title`}
            value={item.title}
            maxLength={limits.benefitTitle}
            disabled={disabled}
            placeholder="Title"
            onChange={(e) => setItem(i, { title: e.target.value })}
            className={`${input} mb-2 ${border(errors[`benefits.items.${i}.title`])}`}
          />
          <FieldError error={errors[`benefits.items.${i}.title`]} />
          <label htmlFor={`benefit-${i}-text`} className="sr-only">
            Benefit {i + 1} text
          </label>
          <input
            id={`benefit-${i}-text`}
            value={item.text}
            maxLength={limits.benefitText}
            disabled={disabled}
            placeholder="Short text"
            onChange={(e) => setItem(i, { text: e.target.value })}
            className={`${input} ${border(errors[`benefits.items.${i}.text`])}`}
          />
          <FieldError error={errors[`benefits.items.${i}.text`]} />
        </fieldset>
      ))}
    </div>
  );
}

function MarqueeFields({ section, update, errors, limits, max, disabled }) {
  const items = section.items;
  return (
    <div>
      <ul className="space-y-2">
        {items.map((line, i) => (
          <li key={i} className="flex gap-2">
            <label htmlFor={`marquee-${i}`} className="sr-only">
              Promo line {i + 1}
            </label>
            <input
              id={`marquee-${i}`}
              value={line}
              maxLength={limits.marqueeItem}
              disabled={disabled}
              onChange={(e) => update({ items: items.map((x, j) => (j === i ? e.target.value : x)) })}
              className={`${input} border-neutral-300`}
            />
            <button
              type="button"
              disabled={disabled || items.length === 1}
              onClick={() => update({ items: items.filter((_, j) => j !== i) })}
              aria-label={`Remove promo line ${i + 1}`}
              className={`${iconButton} h-11 w-11 shrink-0 hover:text-red-700`}
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </li>
        ))}
      </ul>
      {items.length < max && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => update({ items: [...items, ""] })}
          className="mt-3 inline-flex h-10 items-center gap-2 border border-ink px-4 text-[11px] font-medium uppercase tracking-[0.2em] text-ink hover:bg-ink hover:text-white"
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} /> Add line
        </button>
      )}
      <FieldError error={errors["marquee.items"]} />
    </div>
  );
}

// --- Form ---

export default function HomepageForm({
  initialSections,
  definitions,
  updatedAt: initialUpdatedAt,
  limits,
  productLimits,
  collectionLimits,
  maxMarquee,
}) {
  const [sections, setSections] = useState(initialSections);
  const [open, setOpen] = useState({});
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null); // { type: "ok" | "error" | "conflict", text }
  const [updatedAt, setUpdatedAt] = useState(initialUpdatedAt);

  // After a save the server sends the new updatedAt: use it for the next save
  const [lastProp, setLastProp] = useState(initialUpdatedAt);
  if (initialUpdatedAt !== lastProp) {
    setLastProp(initialUpdatedAt);
    setUpdatedAt(initialUpdatedAt);
  }
  const [dirty, setDirty] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const defs = Object.fromEntries(definitions.map((d) => [d.key, d]));

  function update(key, patch) {
    setSections((prev) => prev.map((s) => (s.key === key ? { ...s, ...patch } : s)));
    setDirty(true);
    setStatus(null);
  }

  function move(from, to) {
    setSections((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
    setDirty(true);
    setStatus(null);
  }

  function save() {
    startTransition(async () => {
      const result = await saveHomepageAction({ sections, updatedAt });
      if (result?.error) {
        const fieldErrors = result.fieldErrors ?? {};
        setErrors(fieldErrors);
        // Open every card that has an error
        const withErrors = Object.keys(fieldErrors).map((k) => k.split(".")[0]);
        setOpen((prev) => ({ ...prev, ...Object.fromEntries(withErrors.map((k) => [k, true])) }));
        setStatus({ type: result.code === "CONFLICT" ? "conflict" : "error", text: fieldErrors.form ?? result.error });
        return;
      }
      setErrors({});
      setDirty(false);
      setStatus({ type: "ok", text: "Saved. The homepage shows the changes now." });
      router.refresh();
    });
  }

  const activeCount = sections.filter((s) => s.isActive).length;

  return (
    <div className="max-w-4xl">
      {status && (
        <div
          role={status.type === "ok" ? "status" : "alert"}
          className={`mb-6 border px-4 py-3 text-sm ${
            status.type === "ok" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {status.text}
          {status.type === "conflict" && (
            <button type="button" onClick={() => window.location.reload()} className="ml-2 underline underline-offset-4">
              Reload
            </button>
          )}
        </div>
      )}

      <p className="mb-4 text-xs text-neutral-500">
        {activeCount} of {sections.length} sections on · top to bottom as on the homepage
      </p>

      <ol className="space-y-3">
        {sections.map((section, i) => {
          const def = defs[section.key];
          const isHero = section.key === "hero";
          const editable = def.fields.length > 0;
          const isOpen = Boolean(open[section.key]);
          const manage = MANAGE_LINKS[section.key];
          const hasError = Object.keys(errors).some((k) => k.startsWith(`${section.key}.`));

          return (
            <li
              key={section.key}
              className={`border bg-white ${hasError ? "border-red-300" : "border-line"} ${section.isActive ? "" : "bg-neutral-50"}`}
            >
              <div className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
                <span className="w-6 text-center font-serif text-xl text-neutral-400">{i + 1}</span>

                <div className="min-w-0 flex-1">
                  <h2 className={`text-sm font-medium ${section.isActive ? "text-ink" : "text-neutral-400"}`}>
                    {def.name}
                    {!section.isActive && (
                      <span className="ml-2 bg-neutral-200 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.15em] text-neutral-600">
                        Hidden
                      </span>
                    )}
                  </h2>
                  <p className="mt-0.5 text-xs text-neutral-500">{def.description}</p>
                  {manage && (
                    <Link
                      href={manage.href}
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.15em] text-ink underline-offset-4 hover:underline"
                    >
                      {manage.text}
                      <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
                    </Link>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={pending || isHero || i <= 1}
                    onClick={() => move(i, i - 1)}
                    aria-label={`Move ${def.name} up`}
                    className={iconButton}
                  >
                    <ArrowUp className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    disabled={pending || isHero || i === sections.length - 1}
                    onClick={() => move(i, i + 1)}
                    aria-label={`Move ${def.name} down`}
                    className={iconButton}
                  >
                    <ArrowDown className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                  <Switch
                    checked={section.isActive}
                    disabled={pending}
                    name={def.name}
                    onChange={(value) => update(section.key, { isActive: value })}
                  />
                  {editable && (
                    <button
                      type="button"
                      onClick={() => setOpen((prev) => ({ ...prev, [section.key]: !isOpen }))}
                      aria-expanded={isOpen}
                      aria-controls={`panel-${section.key}`}
                      className="inline-flex h-9 items-center gap-1 px-2 text-[11px] uppercase tracking-[0.15em] text-ink"
                    >
                      Edit
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                        strokeWidth={1.5}
                      />
                    </button>
                  )}
                </div>
              </div>

              {isHero && !section.isActive && (
                <p className="border-t border-line px-5 py-3 text-xs text-amber-700">
                  With the hero off, the homepage starts with the next section under a solid navbar.
                </p>
              )}

              {editable && isOpen && (
                <div id={`panel-${section.key}`} className="border-t border-line p-4 sm:p-5">
                  {(def.fields.includes("title") || def.fields.includes("label")) && (
                    <TitleFields
                      section={section}
                      def={def}
                      update={(patch) => update(section.key, patch)}
                      errors={errors}
                      limits={limits}
                      options={section.key === "collections" ? collectionLimits : productLimits}
                      disabled={pending}
                    />
                  )}
                  {def.fields.includes("items") && (
                    <BenefitFields
                      section={section}
                      update={(patch) => update(section.key, patch)}
                      errors={errors}
                      limits={limits}
                      disabled={pending}
                    />
                  )}
                  {def.fields.includes("marquee") && (
                    <MarqueeFields
                      section={section}
                      update={(patch) => update(section.key, patch)}
                      errors={errors}
                      limits={limits}
                      max={maxMarquee}
                      disabled={pending}
                    />
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <div className="sticky bottom-0 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-paper/95 py-4 backdrop-blur">
        <p className="text-xs text-neutral-500">{dirty ? "You have unsaved changes." : "No unsaved changes."}</p>
        <div className="flex gap-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center border border-neutral-300 px-5 text-[11px] uppercase tracking-[0.2em] text-ink hover:border-ink"
          >
            View homepage
          </a>
          <button
            type="button"
            onClick={save}
            disabled={pending || !dirty}
            className="h-12 bg-ink px-8 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3 disabled:opacity-50"
          >
            {pending ? "Saving…" : "Save homepage"}
          </button>
        </div>
      </div>
    </div>
  );
}
