"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Check, ImageOff, Plus, Search, X } from "lucide-react";
import { saveCollectionAction, searchCollectionProductsAction } from "@/app/admin/collections/actions";
import { formatPrice } from "@/lib/format";
import { IMAGE_HOSTS, isAllowedImageUrl } from "@/lib/image-hosts";
import { slugify } from "@/lib/slug";
import { COLLECTION_LIMITS, MAX_COLLECTION_PRODUCTS } from "@/lib/constants";

// CollectionForm: one form for creating and editing a collection.
// Products are picked with a search box and kept in the order shown here
// (that is the order on the collection page). The server checks everything
// again (validateCollection in src/models/collection.js) and sends back
// errors per field, which show under each field.

const label = "mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-ink";
const input =
  "h-12 w-full border bg-white px-4 text-sm text-ink outline-none transition-colors placeholder:text-neutral-400 focus:border-ink disabled:bg-neutral-50";
const section = "border border-line bg-white p-5 sm:p-6";
const sectionTitle = "mb-5 text-[10px] uppercase tracking-[0.2em] text-neutral-500";
const iconButton =
  "flex h-9 w-9 items-center justify-center text-neutral-500 transition-colors hover:text-ink disabled:opacity-30";

function FieldError({ id, error }) {
  if (!error) return null;
  return (
    <p id={id} className="mt-2 text-xs text-red-600">
      {error}
    </p>
  );
}

function borderFor(error) {
  return error ? "border-red-400" : "border-neutral-300";
}

function Thumb({ src }) {
  return (
    <div className="relative h-14 w-11 shrink-0 overflow-hidden bg-neutral-100">
      {src && <Image src={src} alt="" fill sizes="44px" className="object-cover" />}
    </div>
  );
}

function HiddenBadge() {
  return (
    <span className="ml-2 bg-neutral-100 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.15em] text-neutral-500">
      Hidden
    </span>
  );
}

// --- Banner preview ---

function BannerPreview({ src }) {
  const [broken, setBroken] = useState("");
  if (!src) return null;
  if (!isAllowedImageUrl(src) || broken === src) {
    return (
      <div className="mt-3 flex aspect-[21/9] flex-col items-center justify-center gap-2 bg-neutral-100 text-xs text-red-600">
        <ImageOff className="h-5 w-5" strokeWidth={1.5} />
        Can&apos;t show this image
      </div>
    );
  }
  return (
    <div className="relative mt-3 aspect-[21/9] overflow-hidden bg-ink">
      <Image src={src} alt="" fill sizes="600px" unoptimized className="object-cover" onError={() => setBroken(src)} />
    </div>
  );
}

// --- Product picker ---

function ProductPicker({ selected, onChange, error, disabled }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searchError, setSearchError] = useState("");
  const [loading, setLoading] = useState(true);
  const chosen = new Set(selected.map((p) => p.id));
  const full = selected.length >= MAX_COLLECTION_PRODUCTS;

  // Search on the server 250ms after typing stops (newest products when empty)
  useEffect(() => {
    let stale = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      const result = await searchCollectionProductsAction(query);
      if (stale) return;
      setLoading(false);
      if (result?.error) {
        setSearchError(result.error);
        return;
      }
      setSearchError("");
      setResults(result.products);
    }, 250);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [query]);

  function move(from, to) {
    const next = [...selected];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  }

  return (
    <div className="space-y-6">
      {/* Selected, in display order */}
      <div>
        <p className="mb-3 text-xs text-neutral-500">
          {selected.length === 0
            ? "No products yet. Add some from the search below."
            : `${selected.length} of up to ${MAX_COLLECTION_PRODUCTS}. This is the order on the collection page.`}
        </p>
        {selected.length > 0 && (
          <ol aria-label="Products in this collection" className="divide-y divide-line border border-line">
            {selected.map((p, i) => (
              <li key={p.id} className="flex items-center gap-3 px-3 py-2">
                <span className="w-5 shrink-0 text-center text-xs text-neutral-400">{i + 1}</span>
                <Thumb src={p.image} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-ink">
                    {p.name}
                    {!p.isActive && <HiddenBadge />}
                  </p>
                  <p className="text-xs text-neutral-500">{formatPrice(p.price)}</p>
                </div>
                <button
                  type="button"
                  disabled={disabled || i === 0}
                  onClick={() => move(i, i - 1)}
                  aria-label={`Move ${p.name} up`}
                  className={iconButton}
                >
                  <ArrowUp className="h-4 w-4" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  disabled={disabled || i === selected.length - 1}
                  onClick={() => move(i, i + 1)}
                  aria-label={`Move ${p.name} down`}
                  className={iconButton}
                >
                  <ArrowDown className="h-4 w-4" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onChange(selected.filter((x) => x.id !== p.id))}
                  aria-label={`Remove ${p.name}`}
                  className={`${iconButton} hover:text-red-700`}
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </li>
            ))}
          </ol>
        )}
        <FieldError id="products-error" error={error} />
      </div>

      {/* Search */}
      <div>
        <label htmlFor="product-search" className={label}>
          Add products
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" strokeWidth={1.5} />
          <input
            id="product-search"
            type="search"
            value={query}
            maxLength={60}
            disabled={disabled}
            placeholder="Search by product name"
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
            className={`${input} border-neutral-300 pl-11`}
          />
        </div>

        <div aria-live="polite" className="mt-2 min-h-5 text-xs text-neutral-500">
          {searchError ? (
            <span className="text-red-600">{searchError}</span>
          ) : loading ? (
            "Searching…"
          ) : results.length === 0 ? (
            "No products match."
          ) : query ? (
            `${results.length} ${results.length === 1 ? "match" : "matches"}`
          ) : (
            "Newest products"
          )}
        </div>

        {results.length > 0 && (
          <ul className="mt-2 divide-y divide-line border border-line">
            {results.map((p) => {
              const added = chosen.has(p.id);
              return (
                <li key={p.id} className="flex items-center gap-3 px-3 py-2">
                  <Thumb src={p.image} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-ink">
                      {p.name}
                      {!p.isActive && <HiddenBadge />}
                    </p>
                    <p className="text-xs text-neutral-500">{formatPrice(p.price)}</p>
                  </div>
                  <button
                    type="button"
                    disabled={disabled || added || full}
                    onClick={() => onChange([...selected, p])}
                    aria-label={added ? `${p.name} is added` : `Add ${p.name}`}
                    className="inline-flex h-9 items-center gap-1.5 border border-neutral-300 px-3 text-[10px] font-medium uppercase tracking-[0.15em] text-ink transition-colors hover:border-ink disabled:border-transparent disabled:text-neutral-400"
                  >
                    {added ? (
                      <>
                        <Check className="h-3.5 w-3.5" strokeWidth={1.5} /> Added
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.5} /> Add
                      </>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {full && <p className="mt-2 text-xs text-amber-700">This collection is full ({MAX_COLLECTION_PRODUCTS} products).</p>}
      </div>
    </div>
  );
}

// --- Form ---

export default function CollectionForm({ collection, nextSortOrder = 0 }) {
  const router = useRouter();
  const isEdit = Boolean(collection);
  const formRef = useRef(null);
  const [pending, startTransition] = useTransition();

  const [values, setValues] = useState({
    name: collection?.name ?? "",
    slug: collection?.slug ?? "",
    description: collection?.description ?? "",
    bannerImage: collection?.bannerImage ?? "",
    sortOrder: String(collection?.sortOrder ?? nextSortOrder),
    isActive: collection?.isActive ?? true,
    isFeatured: collection?.isFeatured ?? false,
  });
  const [slugEdited, setSlugEdited] = useState(isEdit);
  const [products, setProducts] = useState(collection?.products ?? []);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null); // { type: "error" | "ok" | "conflict", text }
  const [updatedAt, setUpdatedAt] = useState(collection?.updatedAt);

  // The list page toggles can change these while this form is open: follow them
  const [last, setLast] = useState(collection);
  if (isEdit && collection !== last) {
    setLast(collection);
    setUpdatedAt(collection.updatedAt);
    setValues((prev) => ({ ...prev, isActive: collection.isActive, isFeatured: collection.isFeatured }));
  }

  function set(field, value) {
    setValues((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "name" && !slugEdited) next.slug = slugify(value);
      return next;
    });
    setErrors((prev) => ({ ...prev, [field]: undefined, ...(field === "name" && !slugEdited ? { slug: undefined } : {}) }));
    setStatus(null);
  }

  function submit(event) {
    event.preventDefault();
    if (pending) return;

    const payload = { ...values, productIds: products.map((p) => p.id) };

    startTransition(async () => {
      const result = await saveCollectionAction({ id: collection?.id, input: payload, updatedAt });
      if (result?.error) {
        setErrors(result.fieldErrors ?? {});
        setStatus({
          type: result.code === "CONFLICT" ? "conflict" : "error",
          text: result.fieldErrors?.form ?? result.error,
        });
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (!isEdit) {
        router.push(`/admin/collections/${result.id}/edit?created=1`);
        return;
      }
      setValues((prev) => ({ ...prev, slug: result.slug }));
      setErrors({});
      setStatus({ type: "ok", text: "Saved. The store shows the changes now." });
      router.refresh(); // new updatedAt for the next save
    });
  }

  const err = (field) => errors[field];

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="scroll-mt-24">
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

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-6">
          <section className={section}>
            <h2 className={sectionTitle}>Basics</h2>
            <div className="space-y-5">
              <div>
                <label htmlFor="name" className={label}>
                  Name
                </label>
                <input
                  id="name"
                  value={values.name}
                  maxLength={COLLECTION_LIMITS.name}
                  disabled={pending}
                  onChange={(event) => set("name", event.target.value)}
                  aria-invalid={Boolean(err("name"))}
                  aria-describedby={err("name") ? "name-error" : undefined}
                  className={`${input} ${borderFor(err("name"))}`}
                />
                <FieldError id="name-error" error={err("name")} />
              </div>

              <div>
                <label htmlFor="slug" className={label}>
                  Slug (web address)
                </label>
                <div className={`flex h-12 items-center border bg-white focus-within:border-ink ${borderFor(err("slug"))}`}>
                  <span className="pl-4 text-sm text-neutral-400">/collections/</span>
                  <input
                    id="slug"
                    value={values.slug}
                    maxLength={80}
                    disabled={pending}
                    onChange={(event) => {
                      setSlugEdited(true);
                      set("slug", event.target.value.toLowerCase());
                    }}
                    onBlur={() => setValues((prev) => ({ ...prev, slug: slugify(prev.slug) }))}
                    aria-invalid={Boolean(err("slug"))}
                    aria-describedby={err("slug") ? "slug-error" : "slug-help"}
                    className="h-full min-w-0 flex-1 bg-transparent pr-4 text-sm text-ink outline-none"
                  />
                </div>
                {err("slug") ? (
                  <FieldError id="slug-error" error={err("slug")} />
                ) : (
                  <p id="slug-help" className="mt-2 text-xs text-neutral-500">
                    Changing it breaks old links to this collection.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="description" className={label}>
                  Description
                </label>
                <textarea
                  id="description"
                  rows={4}
                  value={values.description}
                  maxLength={COLLECTION_LIMITS.description}
                  disabled={pending}
                  onChange={(event) => set("description", event.target.value)}
                  aria-invalid={Boolean(err("description"))}
                  aria-describedby={err("description") ? "description-error" : undefined}
                  className={`w-full border bg-white px-4 py-3 text-sm leading-relaxed text-ink outline-none transition-colors focus:border-ink ${borderFor(
                    err("description")
                  )}`}
                />
                <div className="flex justify-between gap-4">
                  <FieldError id="description-error" error={err("description")} />
                  <p className="ml-auto mt-2 text-xs text-neutral-400">
                    {values.description.length}/{COLLECTION_LIMITS.description}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className={section}>
            <h2 className={sectionTitle}>Banner image</h2>
            <label htmlFor="bannerImage" className={label}>
              Image URL
            </label>
            <input
              id="bannerImage"
              value={values.bannerImage}
              maxLength={500}
              disabled={pending}
              placeholder="/assets/hero/hero-2.jpg"
              onChange={(event) => set("bannerImage", event.target.value.trim())}
              aria-invalid={Boolean(err("bannerImage"))}
              aria-describedby={err("bannerImage") ? "banner-error" : "banner-help"}
              className={`${input} ${borderFor(err("bannerImage"))}`}
            />
            {err("bannerImage") ? (
              <FieldError id="banner-error" error={err("bannerImage")} />
            ) : (
              <p id="banner-help" className="mt-2 text-xs text-neutral-500">
                A wide photo works best. Use an /assets/... or /images/... path, or an https link from{" "}
                {IMAGE_HOSTS.join(", ")}.
              </p>
            )}
            <BannerPreview src={values.bannerImage} />
          </section>

          <section className={section}>
            <h2 className={sectionTitle}>Products</h2>
            <ProductPicker
              selected={products}
              onChange={(next) => {
                setProducts(next);
                setErrors((prev) => ({ ...prev, products: undefined }));
                setStatus(null);
              }}
              error={err("products")}
              disabled={pending}
            />
          </section>
        </div>

        <aside className="space-y-6">
          <section className={section}>
            <h2 className={sectionTitle}>Visibility</h2>
            <div className="space-y-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={values.isActive}
                  disabled={pending}
                  onChange={(event) => set("isActive", event.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-ink"
                />
                <span>
                  <span className="block text-sm text-ink">Show in the store</span>
                  <span className="block text-xs text-neutral-500">Off hides it from /collections and its page.</span>
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={values.isFeatured}
                  disabled={pending}
                  onChange={(event) => set("isFeatured", event.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-ink"
                />
                <span>
                  <span className="block text-sm text-ink">Feature on the homepage</span>
                  <span className="block text-xs text-neutral-500">Shown under Bestsellers (first 3 by position).</span>
                </span>
              </label>
            </div>

            <div className="mt-6">
              <label htmlFor="sortOrder" className={label}>
                Position
              </label>
              <input
                id="sortOrder"
                type="number"
                inputMode="numeric"
                min={0}
                max={9999}
                step={1}
                value={values.sortOrder}
                disabled={pending}
                onChange={(event) => set("sortOrder", event.target.value)}
                aria-invalid={Boolean(err("sortOrder"))}
                aria-describedby={err("sortOrder") ? "sort-error" : "sort-help"}
                className={`${input} ${borderFor(err("sortOrder"))}`}
              />
              {err("sortOrder") ? (
                <FieldError id="sort-error" error={err("sortOrder")} />
              ) : (
                <p id="sort-help" className="mt-2 text-xs text-neutral-500">
                  Lower numbers come first on /collections.
                </p>
              )}
            </div>
          </section>

          <button
            type="submit"
            disabled={pending}
            className="h-12 w-full bg-ink text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3 disabled:opacity-60"
          >
            {pending ? "Saving…" : isEdit ? "Save changes" : "Create collection"}
          </button>
        </aside>
      </div>
    </form>
  );
}
