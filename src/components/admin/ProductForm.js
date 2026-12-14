"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ExternalLink, ImageOff, Plus, Trash2, X } from "lucide-react";
import { saveProductAction } from "@/app/admin/products/actions";
import { formatCategory } from "@/lib/format";
import { IMAGE_HOSTS, isAllowedImageUrl } from "@/lib/image-hosts";
import { slugify } from "@/lib/slug";

// ProductForm: one form for creating and editing a product.
// The server checks everything again (validateProduct in src/models/product.js)
// and sends back errors per field, which show under each field here.
//
// Images are a list of URLs for now. ImagesField is the only part that knows
// that, so it can be swapped for a real uploader later.

const label = "mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-ink";
const input =
  "h-12 w-full border bg-white px-4 text-sm text-ink outline-none transition-colors placeholder:text-neutral-400 focus:border-ink disabled:bg-neutral-50";
const section = "border border-line bg-white p-5 sm:p-6";
const sectionTitle = "mb-5 text-[10px] uppercase tracking-[0.2em] text-neutral-500";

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

// --- Images (swap this part for an uploader later) ---

function ImagesField({ images, onChange, error, disabled }) {
  const [url, setUrl] = useState("");
  const [urlError, setUrlError] = useState("");
  const [broken, setBroken] = useState({});

  function add() {
    const value = url.trim();
    if (!value) return;
    if (!isAllowedImageUrl(value)) {
      setUrlError(`Use a /images/... path or an https link from: ${IMAGE_HOSTS.join(", ")}.`);
      return;
    }
    if (images.includes(value)) {
      setUrlError("This image is already in the list.");
      return;
    }
    onChange([...images, value]);
    setUrl("");
    setUrlError("");
  }

  function move(from, to) {
    const next = [...images];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  }

  return (
    <div>
      {images.length > 0 && (
        <ul className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((src, i) => (
            <li key={src} className="border border-line">
              <div className="relative aspect-[4/5] bg-neutral-100">
                {broken[src] || !isAllowedImageUrl(src) ? (
                  <div className="flex h-full flex-col items-center justify-center gap-2 p-2 text-center text-[11px] text-red-600">
                    <ImageOff className="h-5 w-5" strokeWidth={1.5} />
                    Can&apos;t show this image
                  </div>
                ) : (
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="200px"
                    unoptimized
                    className="object-cover"
                    onError={() => setBroken((prev) => ({ ...prev, [src]: true }))}
                  />
                )}
                {i === 0 && (
                  <span className="absolute left-2 top-2 bg-ink px-2 py-1 text-[9px] uppercase tracking-[0.2em] text-white">
                    Main
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-1 px-1 py-1">
                <button
                  type="button"
                  disabled={disabled || i === 0}
                  onClick={() => move(i, i - 1)}
                  aria-label={`Move image ${i + 1} earlier`}
                  className="flex h-8 w-8 items-center justify-center text-neutral-500 hover:text-ink disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5 -rotate-90" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  disabled={disabled || i === images.length - 1}
                  onClick={() => move(i, i + 1)}
                  aria-label={`Move image ${i + 1} later`}
                  className="flex h-8 w-8 items-center justify-center text-neutral-500 hover:text-ink disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5 -rotate-90" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onChange(images.filter((_, j) => j !== i))}
                  aria-label={`Remove image ${i + 1}`}
                  className="flex h-8 w-8 items-center justify-center text-neutral-500 hover:text-red-700"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-2">
        <label htmlFor="image-url" className="sr-only">
          Image URL
        </label>
        <input
          id="image-url"
          value={url}
          onChange={(event) => {
            setUrl(event.target.value);
            setUrlError("");
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              add();
            }
          }}
          disabled={disabled}
          placeholder="/images/products/name.jpg or https://…"
          className={`${input} ${borderFor(urlError || error)}`}
        />
        <button
          type="button"
          onClick={add}
          disabled={disabled}
          className="flex h-12 shrink-0 items-center gap-2 border border-ink px-4 text-[11px] font-medium uppercase tracking-[0.2em] text-ink hover:bg-ink hover:text-white"
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} /> Add
        </button>
      </div>
      <p className="mt-2 text-xs text-neutral-500">
        The first image is the main one (shop cards and sharing). Allowed hosts: {IMAGE_HOSTS.join(", ")}.
      </p>
      <FieldError error={urlError || error} />
    </div>
  );
}

// --- Colors x sizes stock grid ---

function StockGrid({ sizes, allSizes, colors, stock, errors, disabled, onSizes, onColors, onStock, newKey }) {
  const total = colors.reduce(
    (sum, color) => sum + sizes.reduce((s, size) => s + (Number(stock[color.key]?.[size]) || 0), 0),
    0
  );

  return (
    <div>
      <fieldset className="mb-6">
        <legend className={label}>Sizes</legend>
        <div className="flex flex-wrap gap-2">
          {allSizes.map((size) => {
            const on = sizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                aria-pressed={on}
                disabled={disabled}
                onClick={() =>
                  onSizes((prev) =>
                    prev.includes(size) ? prev.filter((s) => s !== size) : allSizes.filter((s) => s === size || prev.includes(s))
                  )
                }
                className={`h-10 min-w-12 border px-3 text-xs transition-colors ${
                  on ? "border-ink bg-ink text-white" : "border-neutral-300 bg-white text-neutral-600 hover:border-ink"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
        <FieldError error={errors.sizes} />
      </fieldset>

      <p className={label}>Stock per color and size</p>
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-max border-collapse text-sm">
          <thead>
            <tr className="text-[10px] uppercase tracking-[0.15em] text-neutral-500">
              <th scope="col" className="py-2 pr-3 text-left font-medium">Color</th>
              {sizes.map((size) => (
                <th key={size} scope="col" className="px-1 py-2 text-center font-medium">
                  {size}
                </th>
              ))}
              <th scope="col">
                <span className="sr-only">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {colors.map((color, row) => (
              <tr key={color.key} className="border-t border-line">
                <td className="py-2 pr-3">
                  <div className="flex items-center gap-2">
                    <label className="sr-only" htmlFor={`hex-${color.key}`}>
                      Color swatch for row {row + 1}
                    </label>
                    <input
                      id={`hex-${color.key}`}
                      type="color"
                      value={color.hex}
                      disabled={disabled}
                      onChange={(event) => onColors(colors.map((c) => (c.key === color.key ? { ...c, hex: event.target.value } : c)))}
                      className="h-9 w-9 shrink-0 cursor-pointer border border-neutral-300 bg-white p-0.5"
                    />
                    <label className="sr-only" htmlFor={`name-${color.key}`}>
                      Color name for row {row + 1}
                    </label>
                    <input
                      id={`name-${color.key}`}
                      value={color.name}
                      maxLength={30}
                      disabled={disabled}
                      placeholder="Color name"
                      onChange={(event) => onColors(colors.map((c) => (c.key === color.key ? { ...c, name: event.target.value } : c)))}
                      className="h-9 w-32 border border-neutral-300 px-2 text-sm outline-none focus:border-ink"
                    />
                  </div>
                </td>
                {sizes.map((size) => {
                  const value = stock[color.key]?.[size] ?? "";
                  const low = value !== "" && Number(value) <= 5;
                  return (
                    <td key={size} className="px-1 py-2">
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        step={1}
                        value={value}
                        disabled={disabled}
                        aria-label={`Stock for ${color.name || `color ${row + 1}`}, size ${size}`}
                        onChange={(event) => onStock(color.key, size, event.target.value)}
                        placeholder="0"
                        className={`h-9 w-16 border px-2 text-center text-sm outline-none focus:border-ink ${
                          low ? "border-amber-300 bg-amber-50" : "border-neutral-300"
                        }`}
                      />
                    </td>
                  );
                })}
                <td className="py-2 pl-2">
                  <button
                    type="button"
                    disabled={disabled || colors.length === 1}
                    onClick={() => onColors(colors.filter((c) => c.key !== color.key))}
                    aria-label={`Remove color ${color.name || row + 1}`}
                    className="flex h-9 w-9 items-center justify-center text-neutral-400 hover:text-red-700 disabled:opacity-30"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={disabled || colors.length >= 10}
          onClick={() => onColors([...colors, { key: newKey(), name: "", hex: "#0a0a0a" }])}
          className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-ink hover:opacity-60 disabled:opacity-30"
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} /> Add color
        </button>
        <p className="text-xs text-neutral-500">
          Total stock: <span className="text-ink">{total}</span> · Cells of 5 or less are highlighted
        </p>
      </div>
      <FieldError error={errors.colors} />
      <FieldError error={errors.stock} />
    </div>
  );
}

// --- The form ---

function initialStock(product, colors) {
  const stock = {};
  for (const color of colors) {
    stock[color.key] = {};
    for (const v of product?.variants ?? []) {
      if (v.color === color.name) stock[color.key][v.size] = String(v.stock);
    }
  }
  return stock;
}

export default function ProductForm({ product, categories, sizes: allSizes }) {
  const router = useRouter();
  const isEdit = Boolean(product);
  const formRef = useRef(null);
  const [pending, startTransition] = useTransition();

  const [values, setValues] = useState({
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    description: product?.description ?? "",
    category: product?.category ?? "",
    price: product?.price != null ? String(product.price) : "",
    compareAtPrice: product?.compareAtPrice != null ? String(product.compareAtPrice) : "",
    isBestseller: product?.isBestseller ?? false,
    isNewArrival: product?.isNewArrival ?? !isEdit,
    isActive: product?.isActive ?? true,
  });
  const [slugEdited, setSlugEdited] = useState(isEdit);
  const [images, setImages] = useState(product?.images ?? []);
  const [sizes, setSizes] = useState(product?.sizes ?? ["S", "M", "L", "XL"]);
  const [colors, setColors] = useState(() =>
    (product?.colors ?? [{ name: "Black", hex: "#0a0a0a" }]).map((c, i) => ({ key: `c${i}`, name: c.name, hex: c.hex }))
  );
  // Row keys for colors added later (stable between server and browser)
  const keyCount = useRef(colors.length);
  const newKey = () => `c${keyCount.current++}`;
  const [stock, setStock] = useState(() => initialStock(product, colors));
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null); // { type: "error" | "ok" | "conflict", text }

  // "Hide product" changes visibility on the server while this form is open:
  // follow it, so saving can't switch the product back on by accident
  const [lastActive, setLastActive] = useState(product?.isActive);
  if (isEdit && product.isActive !== lastActive) {
    setLastActive(product.isActive);
    setValues((prev) => ({ ...prev, isActive: product.isActive }));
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

  function clearError(field) {
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setStatus(null);
  }

  function submit(event) {
    event.preventDefault();
    if (pending) return;

    // The grid is keyed by row; the server wants "Color name|Size"
    const stockByName = {};
    for (const color of colors) {
      for (const size of sizes) stockByName[`${color.name.trim()}|${size}`] = stock[color.key]?.[size] ?? "";
    }

    const input = {
      ...values,
      images,
      sizes,
      colors: colors.map(({ name, hex }) => ({ name: name.trim(), hex })),
      stock: stockByName,
    };

    startTransition(async () => {
      const result = await saveProductAction({ id: product?.id, input, updatedAt: product?.updatedAt });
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
        router.push(`/admin/products/${result.id}/edit?created=1`);
        return;
      }
      setValues((prev) => ({ ...prev, slug: result.slug }));
      setErrors({});
      setStatus({ type: "ok", text: "Saved. The store shows the changes now." });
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
                  maxLength={120}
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
                  <span className="pl-4 text-sm text-neutral-400">/products/</span>
                  <input
                    id="slug"
                    value={values.slug}
                    maxLength={80}
                    disabled={pending}
                    onChange={(event) => {
                      setSlugEdited(true);
                      set("slug", event.target.value.toLowerCase());
                    }}
                    onBlur={() => set("slug", slugify(values.slug))}
                    aria-invalid={Boolean(err("slug"))}
                    aria-describedby="slug-hint"
                    className="h-full min-w-0 flex-1 bg-transparent pr-4 text-sm text-ink outline-none"
                  />
                </div>
                <p id="slug-hint" className="mt-2 text-xs text-neutral-500">
                  {isEdit
                    ? "Changing it changes the product's link, so old links to it stop working."
                    : "Made from the name. You can change it."}
                </p>
                <FieldError error={err("slug")} />
              </div>

              <div>
                <label htmlFor="description" className={label}>
                  Description
                </label>
                <textarea
                  id="description"
                  rows={5}
                  value={values.description}
                  maxLength={3000}
                  disabled={pending}
                  onChange={(event) => set("description", event.target.value)}
                  aria-invalid={Boolean(err("description"))}
                  className={`w-full border bg-white px-4 py-3 text-sm text-ink outline-none focus:border-ink ${borderFor(err("description"))}`}
                />
                <FieldError error={err("description")} />
              </div>

              <div>
                <label htmlFor="category" className={label}>
                  Category
                </label>
                <select
                  id="category"
                  value={values.category}
                  disabled={pending}
                  onChange={(event) => set("category", event.target.value)}
                  aria-invalid={Boolean(err("category"))}
                  className={`${input} ${borderFor(err("category"))}`}
                >
                  <option value="">Choose a category</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {formatCategory(c)}
                    </option>
                  ))}
                </select>
                <FieldError error={err("category")} />
              </div>
            </div>
          </section>

          <section className={section}>
            <h2 className={sectionTitle}>Images</h2>
            <ImagesField
              images={images}
              disabled={pending}
              error={err("images")}
              onChange={(next) => {
                setImages(next);
                clearError("images");
              }}
            />
          </section>

          <section className={section}>
            <h2 className={sectionTitle}>Colors, sizes and stock</h2>
            <StockGrid
              sizes={sizes}
              allSizes={allSizes}
              colors={colors}
              stock={stock}
              errors={errors}
              disabled={pending}
              onSizes={(next) => {
                setSizes(next);
                clearError("sizes");
              }}
              onColors={(next) => {
                setColors(next);
                clearError("colors");
              }}
              newKey={newKey}
              onStock={(key, size, value) => {
                setStock((prev) => ({ ...prev, [key]: { ...prev[key], [size]: value } }));
                clearError("stock");
              }}
            />
          </section>
        </div>

        <aside className="space-y-6">
          <section className={section}>
            <h2 className={sectionTitle}>Price (BDT)</h2>
            <div className="space-y-5">
              <div>
                <label htmlFor="price" className={label}>
                  Price
                </label>
                <input
                  id="price"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  step={1}
                  value={values.price}
                  disabled={pending}
                  onChange={(event) => set("price", event.target.value)}
                  aria-invalid={Boolean(err("price"))}
                  className={`${input} ${borderFor(err("price"))}`}
                />
                <FieldError error={err("price")} />
              </div>
              <div>
                <label htmlFor="compareAtPrice" className={label}>
                  Compare-at price
                </label>
                <input
                  id="compareAtPrice"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  step={1}
                  value={values.compareAtPrice}
                  disabled={pending}
                  onChange={(event) => set("compareAtPrice", event.target.value)}
                  aria-invalid={Boolean(err("compareAtPrice"))}
                  aria-describedby="compare-hint"
                  className={`${input} ${borderFor(err("compareAtPrice"))}`}
                />
                <p id="compare-hint" className="mt-2 text-xs text-neutral-500">
                  Optional. The old price, shown crossed out. Must be higher than the price.
                </p>
                <FieldError error={err("compareAtPrice")} />
              </div>
            </div>
          </section>

          <section className={section}>
            <h2 className={sectionTitle}>Visibility</h2>
            <div className="space-y-4 text-sm">
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={values.isActive}
                  disabled={pending}
                  onChange={(event) => set("isActive", event.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-ink"
                />
                <span>
                  <span className="block text-ink">Show in the store</span>
                  <span className="text-xs text-neutral-500">Hidden products can&apos;t be seen or bought.</span>
                </span>
              </label>
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={values.isNewArrival}
                  disabled={pending}
                  onChange={(event) => set("isNewArrival", event.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-ink"
                />
                <span>
                  <span className="block text-ink">New arrival</span>
                  <span className="text-xs text-neutral-500">Shown first on the homepage, in New Arrivals.</span>
                </span>
              </label>
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={values.isBestseller}
                  disabled={pending}
                  onChange={(event) => set("isBestseller", event.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-ink"
                />
                <span>
                  <span className="block text-ink">Bestseller</span>
                  <span className="text-xs text-neutral-500">Shown in Bestsellers on the homepage.</span>
                </span>
              </label>
            </div>
          </section>

          <div className="space-y-3">
            <button
              type="submit"
              disabled={pending}
              className="h-12 w-full bg-ink text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3 disabled:opacity-60"
            >
              {pending ? "Saving…" : isEdit ? "Save changes" : "Create product"}
            </button>
            {isEdit && product.isActive && (
              <Link
                href={`/products/${product.slug}`}
                target="_blank"
                className="flex h-12 w-full items-center justify-center gap-2 border border-neutral-300 text-[11px] uppercase tracking-[0.2em] text-ink hover:border-ink"
              >
                View in store <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            )}
          </div>
        </aside>
      </div>
    </form>
  );
}
