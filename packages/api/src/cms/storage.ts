import { env } from "@shop-app/env/server";

const BUCKET = "media";

function config() {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Uploads need SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in apps/web/.env");
  }
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  return { base: `${env.SUPABASE_URL}/storage/v1`, headers: { apikey: key, Authorization: `Bearer ${key}` } };
}

async function check(response: Response, action: string) {
  if (!response.ok) throw new Error(`Could not ${action} (${response.status}): ${await response.text()}`);
}

/** Creates the public bucket the first time it is needed. */
export async function ensureBucket() {
  const { base, headers } = config();
  const found = await fetch(`${base}/bucket/${BUCKET}`, { headers });
  if (found.ok) return;
  const response = await fetch(`${base}/bucket`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ id: BUCKET, name: BUCKET, public: true }),
  });
  if (response.status !== 409) await check(response, "create the media bucket");
}

export async function uploadObject(path: string, body: Uint8Array<ArrayBuffer>, contentType: string) {
  const { base, headers } = config();
  const response = await fetch(`${base}/object/${BUCKET}/${path}`, {
    method: "POST",
    headers: { ...headers, "Content-Type": contentType, "cache-control": "max-age=31536000" },
    body,
  });
  await check(response, "upload the file");
  return `${base}/object/public/${BUCKET}/${path}`;
}

export async function removeObject(path: string) {
  const { base, headers } = config();
  const response = await fetch(`${base}/object/${BUCKET}/${path}`, { method: "DELETE", headers });
  if (response.status !== 404 && response.status !== 400) await check(response, "delete the file");
}
