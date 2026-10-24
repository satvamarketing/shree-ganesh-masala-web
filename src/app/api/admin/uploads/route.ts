import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { auth } from "@/lib/auth";
import { slugify } from "@/lib/catalog-seed";
import { LOCAL_UPLOAD_DIR, localUploadsAllowed } from "@/lib/uploads";

const MAX_BYTES = 15 * 1024 * 1024;

/**
 * Local photo uploads for development (see lib/uploads.ts). Staff only,
 * refused in production, images only. Stored as WebP, resized to 1000px
 * (banners, which fill the page width, to 2400px); brand logos keep their
 * transparency, everything else is flattened onto white.
 */
export async function POST(request: Request) {
  if (!localUploadsAllowed()) {
    return Response.json({ error: "Local uploads are for development only." }, { status: 403 });
  }
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return Response.json({ error: "Sign in first." }, { status: 401 });

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || !file.type.startsWith("image/")) {
    return Response.json({ error: "Choose a photo." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) return Response.json({ error: "That photo is over 15 MB." }, { status: 400 });

  const folder = slugify(String(form.get("folder") ?? "products")) || "products";
  let webp: Buffer;
  try {
    const side = folder === "banners" ? 2400 : 1000;
    let image = sharp(Buffer.from(await file.arrayBuffer()))
      .rotate()
      .resize(side, side, { fit: "inside", withoutEnlargement: true });
    if (folder !== "brands") image = image.flatten({ background: "#ffffff" });
    webp = await image.webp({ quality: 82 }).toBuffer();
  } catch {
    return Response.json({ error: "That photo could not be read. Try a JPEG or PNG." }, { status: 400 });
  }

  const base = slugify(file.name.replace(/\.[^.]+$/, "")) || "photo";
  const name = `${folder}-${base}-${Date.now()}.webp`;
  await mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(LOCAL_UPLOAD_DIR, name), webp);
  return Response.json({ url: `/api/uploads/${name}` });
}
