"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Button, Card, Notice } from "@/components/admin/ui";
import type { UploadTarget } from "@/lib/uploads";

/** The longest side sent from the phone; Cloudinary or the server shrink further. */
const MAX_SIDE = 2000;
/** Banners fill the page width, so they keep more pixels: 2400 by 821. */
const BANNER = { width: 2400, height: Math.round((2400 * 479) / 1400) };

/**
 * Shrinks a phone photo before upload so it goes quickly over mobile data:
 * JPEG for photos, PNG for logos so their transparency survives. A banner is
 * also cropped (from the middle) to the slider's shape, so the preview shows
 * exactly what the website will. If the browser cannot read the format, the
 * original is sent unchanged.
 */
async function shrink(file: File, transparent: boolean, banner: boolean): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    // The part of the picture kept: all of it, or the banner-shaped middle.
    let [sx, sy, sw, sh] = [0, 0, bitmap.width, bitmap.height];
    if (banner) {
      const ratio = BANNER.width / BANNER.height;
      if (sw / sh > ratio) [sx, sw] = [(sw - sh * ratio) / 2, sh * ratio];
      else [sy, sh] = [(sh - sw / ratio) / 2, sw / ratio];
    }
    const scale = banner ? Math.min(1, BANNER.width / sw) : Math.min(1, MAX_SIDE / Math.max(sw, sh));
    if (!banner && scale === 1 && file.size < 2_000_000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(sw * scale);
    canvas.height = Math.round(sh * scale);
    canvas.getContext("2d")!.drawImage(bitmap, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), transparent ? "image/png" : "image/jpeg", 0.9),
    );
  } catch {
    return file;
  }
}

async function upload(target: UploadTarget, blob: Blob, filename: string): Promise<string> {
  const form = new FormData();
  form.append("file", blob, filename);
  if (target.mode === "cloudinary") {
    form.append("api_key", target.apiKey);
    form.append("timestamp", String(target.timestamp));
    form.append("signature", target.signature);
    form.append("folder", target.folder);
    const res = await fetch(target.uploadUrl, { method: "POST", body: form });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.error?.message ?? "The upload failed.");
    return json.secure_url as string;
  }
  form.append("folder", target.folder);
  const res = await fetch(target.uploadUrl, { method: "POST", body: form });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error ?? "The upload failed.");
  return json.url as string;
}

/**
 * A photo for a product, a department cover or a brand logo. On a phone,
 * the button offers the camera or the photo library; the photo is live on
 * the website once it saves. The preview follows this component's own state,
 * so it changes the moment the save succeeds.
 */
export function PhotoField({
  heading,
  imageUrl,
  alt,
  getTarget,
  save,
  removable = true,
  transparent = false,
  emptyText = "No photo yet",
  removedText = "Photo removed.",
  savedText = "Saved. The website shows it now.",
  shape = "square",
  bare = false,
}: {
  heading: string;
  imageUrl: string | null;
  alt: string;
  /** Where to upload (a Server Action), or why uploads are unavailable. */
  getTarget: () => Promise<UploadTarget | { error: string }>;
  /** Stores the uploaded address, or null to remove (a Server Action). */
  save: (url: string | null) => Promise<{ error?: string }>;
  removable?: boolean;
  /** Logos: keep transparency (PNG), shown whole on the logo background. */
  transparent?: boolean;
  emptyText?: string;
  removedText?: string;
  /** Shown after an upload; an editor that saves later says so. */
  savedText?: string;
  /** "banner": cropped to the home slider's shape, with a wide preview. */
  shape?: "square" | "banner";
  /** Without its own card and heading, inside an editor's card. */
  bare?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [current, setCurrent] = useState(imageUrl);
  const [status, setStatus] = useState<"idle" | "uploading" | "saving">("idle");
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const busy = status !== "idle";

  async function onFile(file: File | undefined) {
    if (!file) return;
    setMessage(null);
    try {
      setStatus("uploading");
      const target = await getTarget();
      if ("error" in target) throw new Error(target.error);
      const extension = transparent ? ".png" : ".jpg";
      const url = await upload(
        target,
        await shrink(file, transparent, shape === "banner"),
        file.name.replace(/\.[^.]+$/, "") + extension,
      );
      setStatus("saving");
      const result = await save(url);
      if (result.error) throw new Error(result.error);
      setCurrent(url);
      setMessage({ tone: "success", text: savedText });
    } catch (error) {
      setMessage({ tone: "error", text: error instanceof Error ? error.message : "The upload failed." });
    } finally {
      setStatus("idle");
      if (input.current) input.current.value = "";
    }
  }

  async function remove() {
    setMessage(null);
    setStatus("saving");
    const result = await save(null);
    setStatus("idle");
    if (result.error) return setMessage({ tone: "error", text: result.error });
    setCurrent(null);
    setMessage({ tone: "success", text: removedText });
  }

  const inputId = `photo-input-${heading.toLowerCase().replace(/\s+/g, "-")}`;
  const banner = shape === "banner";
  const body = (
    <>
      {bare ? null : <h2 className="mb-4 text-[17px] font-bold text-ink">{heading}</h2>}
      <div className="flex flex-wrap items-center gap-5">
        <div
          className={`relative shrink-0 overflow-hidden rounded-xl border border-line bg-sand ${
            banner ? "aspect-[1400/479] w-full max-w-[520px]" : "h-36 w-36"
          }`}
        >
          {current ? (
            <Image
              src={current}
              alt={alt}
              fill
              sizes={banner ? "520px" : "144px"}
              className={banner ? "object-cover" : transparent ? "object-contain p-3" : "object-contain p-2"}
            />
          ) : (
            <span className="flex h-full items-center justify-center px-2 text-center text-[13px] font-bold text-muted">{emptyText}</span>
          )}
        </div>
        <div className="grid gap-3">
          <input
            ref={input}
            id={inputId}
            type="file"
            accept="image/*"
            className="sr-only-label"
            onChange={(e) => onFile(e.target.files?.[0])}
            disabled={busy}
          />
          <Button type="button" onClick={() => input.current?.click()} disabled={busy}>
            {status === "uploading" ? "Uploading…" : status === "saving" ? "Saving…" : current ? `Replace ${heading.toLowerCase()}` : "Take or choose a photo"}
          </Button>
          {current && removable ? (
            <Button type="button" variant="secondary" onClick={remove} disabled={busy}>
              Remove {heading.toLowerCase()}
            </Button>
          ) : null}
        </div>
      </div>
      {message ? <div className="mt-4"><Notice tone={message.tone}>{message.text}</Notice></div> : null}
    </>
  );
  return bare ? <div>{body}</div> : <Card className="mb-5">{body}</Card>;
}
