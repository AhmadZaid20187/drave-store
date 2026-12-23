"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, ExternalLink, ImageOff, Images, Plus, RotateCcw, Trash2 } from "lucide-react";
import { saveHeroAction } from "@/app/admin/homepage/hero/actions";
import { IMAGE_HOSTS, isAllowedImageUrl } from "@/lib/image-hosts";

// HeroForm: edit the homepage hero slides. Each slide has an image (typed
// path/link or picked from the library), a small label, one or two headline
// lines and a short text. A preview shows roughly how it looks on the homepage.
// The server checks everything again before saving.

const label = "mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-ink";
const input =
  "h-11 w-full border bg-white px-3 text-sm text-ink outline-none transition-colors placeholder:text-neutral-400 focus:border-ink disabled:bg-neutral-50";

function withKeys(slides, start = 0) {
  return slides.map((slide, i) => ({
    key: `s${start + i}`,
    image: slide.image,
    label: slide.label,
    line1: slide.title[0] ?? "",
    line2: slide.title[1] ?? "",
    text: slide.text,
  }));
}

function Counter({ value, max }) {
  const over = value.length > max;
  return (
    <span className={`text-[10px] ${over ? "text-red-600" : "text-neutral-400"}`}>
      {value.length}/{max}
    </span>
  );
}

function SlidePreview({ slide }) {
  const [broken, setBroken] = useState(false);
  const ok = isAllowedImageUrl(slide.image) && !broken;

  return (
    <div className="relative aspect-[16/10] overflow-hidden bg-ink text-white">
      {ok ? (
        <Image
          key={slide.image}
          src={slide.image}
          alt=""
          fill
          sizes="(min-width: 1024px) 420px, 100vw"
          unoptimized
          onError={() => setBroken(true)}
          className="object-cover object-[center_25%]"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-xs text-white/60">
          <ImageOff className="h-6 w-6" strokeWidth={1.5} />
          {slide.image ? "Can't show this image" : "No image yet"}
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-black/15" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/40" />
      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
        {slide.label && <p className="mb-2 text-[8px] uppercase tracking-[0.3em] text-white/60">{slide.label}</p>}
        <p className="font-serif text-xl leading-[0.95] sm:text-2xl">
          {slide.line1 || "Headline"}
          {slide.line2 && <span className="block">{slide.line2}</span>}
        </p>
        {slide.text && <p className="mt-2 max-w-[70%] text-[10px] leading-snug text-white/70">{slide.text}</p>}
      </div>
    </div>
  );
}

function SlideCard({ slide, index, total, errors, limits, library, disabled, onChange, onMove, onRemove }) {
  const [showLibrary, setShowLibrary] = useState(false);
  const err = (field) => errors[`${index}.${field}`];
  const id = (field) => `slide-${slide.key}-${field}`;

  return (
    <li className="border border-line bg-white">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500">
          Slide {String(index + 1).padStart(2, "0")}
          {index === 0 && <span className="ml-2 text-ink">· shows first</span>}
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={disabled || index === 0}
            onClick={() => onMove(index, index - 1)}
            aria-label={`Move slide ${index + 1} up`}
            className="flex h-8 w-8 items-center justify-center text-neutral-500 hover:text-ink disabled:opacity-30"
          >
            <ArrowUp className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            disabled={disabled || index === total - 1}
            onClick={() => onMove(index, index + 1)}
            aria-label={`Move slide ${index + 1} down`}
            className="flex h-8 w-8 items-center justify-center text-neutral-500 hover:text-ink disabled:opacity-30"
          >
            <ArrowDown className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            disabled={disabled || total === 1}
            onClick={() => onRemove(index)}
            aria-label={`Remove slide ${index + 1}`}
            className="flex h-8 w-8 items-center justify-center text-neutral-500 hover:text-red-700 disabled:opacity-30"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 p-4 sm:p-5 lg:grid-cols-[minmax(0,420px)_1fr]">
        <div className="min-w-0">
          <SlidePreview slide={slide} />
        </div>

        <div className="min-w-0 space-y-4">
          <div>
            <label htmlFor={id("image")} className={label}>
              Image
            </label>
            <div className="flex gap-2">
              <input
                id={id("image")}
                value={slide.image}
                disabled={disabled}
                onChange={(event) => onChange(index, "image", event.target.value.trim())}
                placeholder="/assets/hero/hero-1.jpg or https://…"
                aria-invalid={Boolean(err("image"))}
                className={`${input} ${err("image") ? "border-red-400" : "border-neutral-300"}`}
              />
              <button
                type="button"
                onClick={() => setShowLibrary((open) => !open)}
                aria-expanded={showLibrary}
                disabled={disabled}
                className="flex h-11 shrink-0 items-center gap-2 border border-ink px-3 text-[11px] uppercase tracking-[0.15em] text-ink hover:bg-ink hover:text-white"
              >
                <Images className="h-4 w-4" strokeWidth={1.5} />
                <span className="hidden sm:inline">Library</span>
              </button>
            </div>
            {err("image") && <p className="mt-1.5 text-xs text-red-600">{err("image")}</p>}
            {showLibrary && (
              <ul className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
                {library.map((src) => (
                  <li key={src}>
                    <button
                      type="button"
                      onClick={() => {
                        onChange(index, "image", src);
                        setShowLibrary(false);
                      }}
                      aria-label={`Use ${src.split("/").pop()}`}
                      aria-pressed={slide.image === src}
                      className={`relative block aspect-square w-full overflow-hidden bg-neutral-100 outline-offset-2 ${
                        slide.image === src ? "outline outline-2 outline-ink" : "hover:opacity-80"
                      }`}
                    >
                      <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor={id("label")} className={label}>
                Small label
              </label>
              <Counter value={slide.label} max={limits.label} />
            </div>
            <input
              id={id("label")}
              value={slide.label}
              disabled={disabled}
              onChange={(event) => onChange(index, "label", event.target.value)}
              placeholder="New Collection"
              className={`${input} ${err("label") ? "border-red-400" : "border-neutral-300"}`}
            />
            {err("label") && <p className="mt-1.5 text-xs text-red-600">{err("label")}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="flex items-baseline justify-between">
                <label htmlFor={id("line1")} className={label}>
                  Headline line 1
                </label>
                <Counter value={slide.line1} max={limits.titleLine} />
              </div>
              <input
                id={id("line1")}
                value={slide.line1}
                disabled={disabled}
                onChange={(event) => onChange(index, "line1", event.target.value)}
                placeholder="Built Different."
                aria-invalid={Boolean(err("title"))}
                className={`${input} ${err("title") ? "border-red-400" : "border-neutral-300"}`}
              />
            </div>
            <div>
              <div className="flex items-baseline justify-between">
                <label htmlFor={id("line2")} className={label}>
                  Line 2 <span className="normal-case tracking-normal text-neutral-400">(optional)</span>
                </label>
                <Counter value={slide.line2} max={limits.titleLine} />
              </div>
              <input
                id={id("line2")}
                value={slide.line2}
                disabled={disabled}
                onChange={(event) => onChange(index, "line2", event.target.value)}
                placeholder="Worn Proud."
                className={`${input} border-neutral-300`}
              />
            </div>
          </div>
          {err("title") && <p className="-mt-2 text-xs text-red-600">{err("title")}</p>}

          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor={id("text")} className={label}>
                Text
              </label>
              <Counter value={slide.text} max={limits.text} />
            </div>
            <textarea
              id={id("text")}
              rows={2}
              value={slide.text}
              disabled={disabled}
              onChange={(event) => onChange(index, "text", event.target.value)}
              className={`w-full border bg-white px-3 py-2 text-sm text-ink outline-none focus:border-ink ${
                err("text") ? "border-red-400" : "border-neutral-300"
              }`}
            />
            {err("text") && <p className="mt-1.5 text-xs text-red-600">{err("text")}</p>}
          </div>
        </div>
      </div>
    </li>
  );
}

export default function HeroForm({ initialSlides, defaults, updatedAt, library, limits, maxSlides }) {
  const [pending, startTransition] = useTransition();
  const [slides, setSlides] = useState(() => withKeys(initialSlides));
  const keyCount = useRef(initialSlides.length);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null); // { type: "ok" | "error" | "conflict", text }
  const topRef = useRef(null);

  function change(index, field, value) {
    setSlides((prev) => prev.map((s, i) => (i === index ? { ...s, [field]: value } : s)));
    const errorField = field === "line1" || field === "line2" ? "title" : field;
    setErrors((prev) => ({ ...prev, [`${index}.${errorField}`]: undefined, form: undefined }));
    setStatus(null);
  }

  // Errors are stored by slide position, so clear them when slides move
  function reorder(next) {
    setSlides(next);
    setErrors({});
    setStatus(null);
  }

  function move(from, to) {
    const next = [...slides];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    reorder(next);
  }

  function addSlide() {
    reorder([
      ...slides,
      { key: `s${keyCount.current++}`, image: library[0] ?? "", label: "", line1: "", line2: "", text: "" },
    ]);
  }

  function restoreDefaults() {
    const next = withKeys(defaults, keyCount.current);
    keyCount.current += defaults.length;
    reorder(next);
    setStatus({ type: "info", text: "Built-in slides restored. Click Save to put them on the homepage." });
  }

  function submit(event) {
    event.preventDefault();
    if (pending) return;
    const payload = slides.map((s) => ({
      image: s.image,
      label: s.label,
      title: [s.line1, s.line2],
      text: s.text,
    }));

    startTransition(async () => {
      const result = await saveHeroAction({ slides: payload, updatedAt });
      if (result?.error) {
        setErrors(result.fieldErrors ?? {});
        setStatus({
          type: result.code === "CONFLICT" ? "conflict" : "error",
          text: result.fieldErrors?.form ?? result.error,
        });
        topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      setErrors({});
      setStatus({ type: "ok", text: "Saved. The homepage shows the new hero now." });
    });
  }

  const tone = {
    ok: "border-emerald-200 bg-emerald-50 text-emerald-800",
    info: "border-line bg-bone text-ink",
    error: "border-red-200 bg-red-50 text-red-700",
    conflict: "border-red-200 bg-red-50 text-red-700",
  };

  return (
    <form onSubmit={submit} noValidate>
      <div ref={topRef} className="scroll-mt-24" />
      {status && (
        <div role={status.type === "ok" || status.type === "info" ? "status" : "alert"} className={`mb-6 border px-4 py-3 text-sm ${tone[status.type]}`}>
          {status.text}
          {status.type === "conflict" && (
            <button type="button" onClick={() => window.location.reload()} className="ml-2 underline underline-offset-4">
              Reload
            </button>
          )}
        </div>
      )}

      <ol className="space-y-6">
        {slides.map((slide, i) => (
          <SlideCard
            key={slide.key}
            slide={slide}
            index={i}
            total={slides.length}
            errors={errors}
            limits={limits}
            library={library}
            disabled={pending}
            onChange={change}
            onMove={move}
            onRemove={(index) => reorder(slides.filter((_, j) => j !== index))}
          />
        ))}
      </ol>

      <div className="mt-4">
        <button
          type="button"
          onClick={addSlide}
          disabled={pending || slides.length >= maxSlides}
          className="flex h-14 w-full items-center justify-center gap-2 border border-dashed border-neutral-300 text-[11px] uppercase tracking-[0.2em] text-neutral-500 transition-colors hover:border-ink hover:text-ink disabled:opacity-40"
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} />
          {slides.length >= maxSlides ? `Up to ${maxSlides} slides` : "Add slide"}
        </button>
      </div>

      <p className="mt-4 text-xs text-neutral-500">
        Images can be files in /assets or /images, or https links from {IMAGE_HOSTS.join(", ")}. Wide photos
        work best; the top of the photo stays in view.
      </p>

      <div className="sticky bottom-0 z-10 -mx-4 mt-8 flex flex-wrap items-center gap-3 border-t border-line bg-paper/95 px-4 py-4 backdrop-blur sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
        <button
          type="submit"
          disabled={pending}
          className="h-12 bg-ink px-8 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3 disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save hero"}
        </button>
        <button
          type="button"
          onClick={restoreDefaults}
          disabled={pending}
          className="flex h-12 items-center gap-2 border border-neutral-300 px-5 text-[11px] uppercase tracking-[0.2em] text-ink hover:border-ink"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
          Built-in slides
        </button>
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="ml-auto flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-neutral-500 hover:text-ink"
        >
          View homepage <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
        </a>
      </div>
    </form>
  );
}
