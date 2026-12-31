/** Shared rules for the photo functions. Files starting with _ aren't routes. */
import { timingSafeEqual } from 'node:crypto';

/** Every photo lives under photos/<project>/<tag>/<file>. Tag: "asset/TYP-001" or "broll/<clip id>". */
export const ROOT = 'photos/';
const SEG = /^[A-Za-z0-9][A-Za-z0-9_-]{0,80}$/;

export function folder(project: string, tag?: string): string | null {
  if (!SEG.test(project)) return null;
  if (!tag) return `${ROOT}${project}/`;
  const parts = tag.split('/');
  if (parts.length !== 2 || !['asset', 'broll'].includes(parts[0]) || !SEG.test(parts[1])) return null;
  return `${ROOT}${project}/${tag}/`;
}

/** Checks the upload passcode (env PHOTO_UPLOAD_KEY). */
export function keyOk(given: unknown): boolean {
  const want = process.env.PHOTO_UPLOAD_KEY;
  if (!want || typeof given !== 'string' || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Photo-Key',
};

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...CORS } });

export const ALLOWED_TYPES = [
  'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif', 'image/avif',
  'video/mp4', 'video/quicktime', 'video/webm',
];
export const MAX_BYTES = 500 * 1024 * 1024;
