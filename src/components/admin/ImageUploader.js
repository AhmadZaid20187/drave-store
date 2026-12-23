"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, GripVertical, ImageOff, Loader2, UploadCloud, X } from "lucide-react";
import { discardUploadsAction } from "@/app/admin/upload-actions";
import { UPLOAD_RULES, cloudinaryUrl, toImage } from "@/lib/images";

// ImageUploader: drag and drop (or click) to upload images straight from the
// browser to Cloudinary. Our server only signs the upload
// (/api/admin/upload-signature), so big files never pass through it.
//
// value:    [{ url, publicId }] in display order (older plain URLs work too)
// onChange: called with an updater function (prev => next), like setState
// folder:   "products" or "collections"
// max:      how many images; 1 = single image (a new upload replaces it)
// onBusyChange(true/false): uploads running, so the form can wait
//
// Tiles can be dragged to reorder (arrow buttons do the same by keyboard);
// the first image is the main one. Removing an image that was uploaded here
// and never saved deletes it from Cloudinary at once; removing a saved image
// deletes it when the form is saved.

const PARALLEL = 3;

function checkFile(file) {
  if (!UPLOAD_RULES.types.includes(file.type)) return `${file.name}: only JPG, PNG or WebP images.`;
  if (file.size > UPLOAD_RULES.maxBytes) {
    return `${file.name}: ${(file.size / 1024 / 1024).toFixed(1)} MB is too big (5 MB max).`;
  }
  return "";
}

async function getSignature(folder) {
  const response = await fetch("/api/admin/upload-signature", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ folder }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error ?? "Could not start the upload. Please try again.");
  return data;
}

// XMLHttpRequest, because fetch can't report upload progress
function uploadFile(file, sig, onProgress) {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("file", file);
    form.append("api_key", sig.apiKey);
    form.append("timestamp", String(sig.timestamp));
    form.append("signature", sig.signature);
    form.append("folder", sig.folder);
    form.append("allowed_formats", sig.allowed_formats);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", sig.uploadUrl);
    xhr.upload.onprogress = (event) => event.lengthComputable && onProgress(event.loaded / event.total);
    xhr.onload = () => {
      let data = null;
      try {
        data = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && data?.secure_url && data?.public_id) {
        resolve({ url: data.secure_url, publicId: data.public_id });
      } else {
        reject(new Error(data?.error?.message ?? "Upload failed."));
      }
    };
    xhr.onerror = () => reject(new Error("Network error. Check your connection."));
    xhr.send(form);
  });
}

function Thumb({ image }) {
  const [broken, setBroken] = useState(false);
  if (broken) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 p-2 text-center text-[11px] text-red-600">
        <ImageOff className="h-5 w-5" strokeWidth={1.5} />
        Can&apos;t show this image
      </div>
    );
  }
  return (
    <Image
      src={cloudinaryUrl(image.url, { width: 400, crop: "limit" })}
      alt=""
      fill
      sizes="200px"
      unoptimized
      draggable={false}
      className="object-cover"
      onError={() => setBroken(true)}
    />
  );
}

export default function ImageUploader({
  value,
  onChange,
  folder,
  max = 8,
  disabled = false,
  error = "",
  label = "Images",
  aspect = "aspect-[4/5]",
  onBusyChange,
}) {
  const inputId = useId();
  const inputRef = useRef(null);
  const images = value.map(toImage).filter(Boolean);
  const single = max === 1;

  const [uploads, setUploads] = useState([]); // { key, name, preview, progress }
  const [messages, setMessages] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [dragIndex, setDragIndex] = useState(null);
  const uploadedHere = useRef(new Set()); // publicIds uploaded in this form, not yet saved
  const keyCount = useRef(0);

  const busy = uploads.length > 0;
  useEffect(() => onBusyChange?.(busy), [busy, onBusyChange]);

  // Free the local previews when the component goes away
  const previews = useRef(new Set());
  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function discard(publicIds) {
    const ids = publicIds.filter((id) => id && uploadedHere.current.has(id));
    if (ids.length === 0) return;
    ids.forEach((id) => uploadedHere.current.delete(id));
    discardUploadsAction(ids).catch(() => {});
  }

  async function addFiles(fileList) {
    if (disabled) return;
    const files = [...fileList];
    const problems = [];
    let accepted = files.filter((file) => {
      const problem = checkFile(file);
      if (problem) problems.push(problem);
      return !problem;
    });

    const room = single ? 1 : max - images.length - uploads.length;
    if (single) accepted = accepted.slice(0, 1);
    else if (accepted.length > room) {
      problems.push(
        room <= 0
          ? `You already have ${max} images. Remove one to add another.`
          : `Only ${room} more ${room === 1 ? "image fits" : "images fit"} (${max} max). The rest were skipped.`
      );
      accepted = accepted.slice(0, Math.max(room, 0));
    }
    setMessages(problems);
    if (accepted.length === 0) return;

    const batch = accepted.map((file) => {
      const preview = URL.createObjectURL(file);
      previews.current.add(preview);
      return { key: `u${keyCount.current++}`, name: file.name, preview, progress: 0, file };
    });
    setUploads((prev) => [...prev, ...batch.map(({ file, ...rest }) => rest)]);

    const finish = (key, preview) => {
      setUploads((prev) => prev.filter((u) => u.key !== key));
      URL.revokeObjectURL(preview);
      previews.current.delete(preview);
    };

    let sig;
    try {
      sig = await getSignature(folder);
    } catch (err) {
      batch.forEach((u) => finish(u.key, u.preview));
      setMessages((prev) => [...prev, err.message]);
      return;
    }

    // Upload a few at a time
    const queue = [...batch];
    async function worker() {
      while (queue.length > 0) {
        const item = queue.shift();
        try {
          const image = await uploadFile(item.file, sig, (progress) =>
            setUploads((prev) => prev.map((u) => (u.key === item.key ? { ...u, progress } : u)))
          );
          uploadedHere.current.add(image.publicId);
          if (single) {
            onChange((prev) => {
              discard(prev.map((p) => toImage(p)?.publicId));
              return [image];
            });
          } else {
            onChange((prev) => [...prev, image]);
          }
        } catch (err) {
          setMessages((prev) => [...prev, `${item.name}: ${err.message}`]);
        } finally {
          finish(item.key, item.preview);
        }
      }
    }
    await Promise.all(Array.from({ length: Math.min(PARALLEL, batch.length) }, worker));
  }

  function remove(index) {
    const removed = images[index];
    onChange((prev) => prev.filter((_, i) => i !== index));
    discard([removed?.publicId]);
  }

  function move(from, to) {
    if (from === to || to < 0 || to >= images.length) return;
    onChange((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }

  // Dropping files on the zone uploads them; dragging a tile reorders
  const isFileDrag = (event) => [...(event.dataTransfer?.types ?? [])].includes("Files");

  const full = !single && images.length + uploads.length >= max;

  return (
    <div>
      {(images.length > 0 || uploads.length > 0) && (
        <ul className={`mb-4 grid gap-3 ${single ? "grid-cols-1" : "grid-cols-2 sm:grid-cols-4"}`}>
          {images.map((image, i) => (
            <li
              key={image.publicId ?? image.url}
              draggable={!disabled && !single}
              onDragStart={(event) => {
                setDragIndex(i);
                event.dataTransfer.effectAllowed = "move";
              }}
              onDragOver={(event) => {
                if (dragIndex !== null) event.preventDefault();
              }}
              onDrop={(event) => {
                if (dragIndex === null) return;
                event.preventDefault();
                move(dragIndex, i);
                setDragIndex(null);
              }}
              onDragEnd={() => setDragIndex(null)}
              className={`border bg-white ${dragIndex === i ? "border-ink opacity-50" : "border-line"} ${
                !single && !disabled ? "cursor-grab active:cursor-grabbing" : ""
              }`}
            >
              <div className={`relative overflow-hidden bg-neutral-100 ${single ? "aspect-[21/9]" : aspect}`}>
                <Thumb image={image} />
                {!single && i === 0 && (
                  <span className="absolute left-2 top-2 bg-ink px-2 py-1 text-[9px] uppercase tracking-[0.2em] text-white">
                    Main
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-1 px-1 py-1">
                {single ? (
                  <span className="px-2 text-[11px] text-neutral-500">{image.publicId ? "Uploaded" : "Image link"}</span>
                ) : (
                  <>
                    <GripVertical className="h-4 w-4 text-neutral-300" strokeWidth={1.5} aria-hidden="true" />
                    <button
                      type="button"
                      disabled={disabled || i === 0}
                      onClick={() => move(i, i - 1)}
                      aria-label={`Move image ${i + 1} earlier`}
                      className="flex h-8 w-8 items-center justify-center text-neutral-500 hover:text-ink disabled:opacity-30"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      disabled={disabled || i === images.length - 1}
                      onClick={() => move(i, i + 1)}
                      aria-label={`Move image ${i + 1} later`}
                      className="flex h-8 w-8 items-center justify-center text-neutral-500 hover:text-ink disabled:opacity-30"
                    >
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => remove(i)}
                  aria-label={`Remove image ${i + 1}`}
                  className="flex h-8 w-8 items-center justify-center text-neutral-500 hover:text-red-700"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            </li>
          ))}

          {uploads.map((u) => (
            <li key={u.key} className="border border-line bg-white">
              <div className={`relative overflow-hidden bg-neutral-100 ${single ? "aspect-[21/9]" : aspect}`}>
                {/* Local preview of the file being uploaded (a blob: URL, so not next/image) */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={u.preview} alt="" className="h-full w-full object-cover opacity-50" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-ink motion-reduce:animate-none" strokeWidth={1.5} />
                </div>
              </div>
              <div className="px-2 py-2">
                <div
                  role="progressbar"
                  aria-label={`Uploading ${u.name}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(u.progress * 100)}
                  className="h-1 w-full bg-neutral-100"
                >
                  <div className="h-full bg-ink transition-[width] duration-200" style={{ width: `${u.progress * 100}%` }} />
                </div>
                <p className="mt-1 truncate text-[10px] text-neutral-500">{Math.round(u.progress * 100)}%</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {!full && (
        <div
          onDragOver={(event) => {
            if (!isFileDrag(event) || disabled) return;
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(event) => {
            if (!isFileDrag(event)) return;
            event.preventDefault();
            setDragOver(false);
            addFiles(event.dataTransfer.files);
          }}
          className={`relative flex flex-col items-center justify-center gap-2 border border-dashed px-4 py-8 text-center transition-colors ${
            dragOver ? "border-ink bg-neutral-50" : error ? "border-red-400" : "border-neutral-300"
          } ${disabled ? "opacity-60" : ""}`}
        >
          <UploadCloud className="h-6 w-6 text-neutral-500" strokeWidth={1.5} aria-hidden="true" />
          <label htmlFor={inputId} className="cursor-pointer text-sm text-ink underline-offset-4 hover:underline">
            {single && images.length > 0 ? "Replace image" : `Drop ${single ? "an image" : "images"} here or click to choose`}
            <span className="sr-only"> ({label})</span>
          </label>
          <p className="text-xs text-neutral-500">
            {UPLOAD_RULES.label}
            {!single && ` · ${max} max`}
          </p>
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept={UPLOAD_RULES.types.join(",")}
            multiple={!single}
            disabled={disabled}
            onChange={(event) => {
              addFiles(event.target.files);
              event.target.value = ""; // so the same file can be chosen again
            }}
            className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
          />
        </div>
      )}

      <div aria-live="polite">
        {messages.map((message) => (
          <p key={message} className="mt-2 text-xs text-red-600">
            {message}
          </p>
        ))}
        {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      </div>
    </div>
  );
}
