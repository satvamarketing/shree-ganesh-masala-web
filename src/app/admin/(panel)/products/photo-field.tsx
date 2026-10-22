"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button, Card, Notice } from "@/components/admin/ui";
import { productPhotoTargetAction, setProductPhotoAction } from "./actions";

/** The longest side sent from the phone; Cloudinary or the server shrink further. */
const MAX_SIDE = 2000;

/**
 * Shrinks a phone photo before upload so it goes quickly over mobile data.
 * If the browser cannot read the format, the original is sent unchanged.
 */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 2_000_000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/jpeg", 0.9),
    );
  } catch {
    return file;
  }
}

async function upload(blob: Blob, filename: string): Promise<string> {
  const target = await productPhotoTargetAction();
  if ("error" in target) throw new Error(target.error);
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
 * A product's photo. On a phone, "Take or choose a photo" offers the camera
 * or the photo library; the photo is live on the website once it saves.
 */
export function PhotoField({ handle, imageUrl, title }: { handle: string; imageUrl: string | null; title: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "saving">("idle");
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const busy = status !== "idle";

  async function onFile(file: File | undefined) {
    if (!file) return;
    setMessage(null);
    try {
      setStatus("uploading");
      const url = await upload(await shrink(file), file.name.replace(/\.[^.]+$/, "") + ".jpg");
      setStatus("saving");
      const result = await setProductPhotoAction(handle, url);
      if (result.error) throw new Error(result.error);
      setMessage({ tone: "success", text: "Photo saved. The website shows it now." });
      router.refresh();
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
    await setProductPhotoAction(handle, null);
    setStatus("idle");
    setMessage({ tone: "success", text: "Photo removed. The website shows the name instead." });
    router.refresh();
  }

  return (
    <Card className="mb-5">
      <h2 className="mb-4 text-[17px] font-bold text-ink">Photo</h2>
      <div className="flex flex-wrap items-center gap-5">
        <div className="relative h-36 w-36 shrink-0 overflow-hidden rounded-xl border border-line bg-sand">
          {imageUrl ? (
            <Image src={imageUrl} alt={title} fill sizes="144px" className="object-contain p-2" />
          ) : (
            <span className="flex h-full items-center justify-center text-[13px] font-bold text-muted">No photo yet</span>
          )}
        </div>
        <div className="grid gap-3">
          <input
            ref={input}
            id="photo-input"
            type="file"
            accept="image/*"
            className="sr-only-label"
            onChange={(e) => onFile(e.target.files?.[0])}
            disabled={busy}
          />
          <Button type="button" onClick={() => input.current?.click()} disabled={busy}>
            {status === "uploading" ? "Uploading…" : status === "saving" ? "Saving…" : imageUrl ? "Replace photo" : "Take or choose a photo"}
          </Button>
          {imageUrl ? (
            <Button type="button" variant="secondary" onClick={remove} disabled={busy}>
              Remove photo
            </Button>
          ) : null}
        </div>
      </div>
      {message ? <div className="mt-4"><Notice tone={message.tone}>{message.text}</Notice></div> : null}
    </Card>
  );
}
