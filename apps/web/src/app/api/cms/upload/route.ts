import { auth } from "@shop-app/auth";
import { ensureBucket, uploadObject } from "@shop-app/api/cms/storage";
import { toSlug } from "@shop-app/api/cms/fields";
import { insertMedia } from "@shop-app/db/cms";
import sharp from "sharp";

const MAX_BYTES = 20 * 1024 * 1024;
const MAX_SIDE = 2000;

/** Stores one image. Photos are resized and converted to WebP, since the shop serves them as they are. */
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return Response.json({ error: "Sign in first" }, { status: 401 });

  const file = await request
    .formData()
    .then((form) => form.get("file"))
    .catch(() => null);
  if (!(file instanceof File)) return Response.json({ error: "No file was sent" }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "Images can be up to 20 MB" }, { status: 413 });

  const image = await sharp(Buffer.from(await file.arrayBuffer()))
    .rotate()
    .resize(MAX_SIDE, MAX_SIDE, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 84 })
    .toBuffer({ resolveWithObject: true })
    .catch(() => null);
  if (!image) return Response.json({ error: "This file is not an image" }, { status: 415 });

  const name = file.name.replace(/\.[^.]+$/, "");
  const path = `${crypto.randomUUID().slice(0, 8)}-${toSlug(name) || "image"}.webp`;
  try {
    await ensureBucket();
    const url = await uploadObject(path, new Uint8Array(image.data), "image/webp");
    const { width, height, size } = image.info;
    return Response.json(await insertMedia({ url, path, name: name.slice(0, 200) || "Image", width, height, size }));
  } catch (error) {
    console.error("Upload failed", error);
    return Response.json({ error: "The image could not be stored. Is Supabase running?" }, { status: 502 });
  }
}
