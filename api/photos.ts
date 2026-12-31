/**
 * GET    /api/photos?project=blue-dot-dallas[&tag=asset/TYP-001]  list photos (anyone; other apps can read)
 * DELETE /api/photos?url=<blob url>   header X-Photo-Key: <passcode>   delete one
 * POST   /api/photos                  header X-Photo-Key: <passcode>   check the passcode (204 or 401)
 */
import { del, list } from '@vercel/blob';
import { CORS, ROOT, folder, json, keyOk } from './_photos.js';

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const prefix = folder(q.get('project') ?? '', q.get('tag') ?? undefined);
  if (!prefix) return json({ error: 'Give a project, and optionally a tag like asset/TYP-001 or broll/<clip id>.' }, 400);
  const photos = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, cursor, limit: 1000 });
    for (const b of page.blobs) {
      const [, project, kind, id, ...rest] = b.pathname.split('/');
      photos.push({ url: b.url, pathname: b.pathname, size: b.size, uploadedAt: b.uploadedAt, project, tag: `${kind}/${id}`, name: rest.join('/') });
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  photos.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt));
  return json({ photos });
}

export function POST(request: Request) {
  return keyOk(request.headers.get('x-photo-key')) ? new Response(null, { status: 204, headers: CORS }) : json({ error: 'Wrong passcode' }, 401);
}

export async function DELETE(request: Request) {
  if (!keyOk(request.headers.get('x-photo-key'))) return json({ error: 'Wrong passcode' }, 401);
  const url = new URL(request.url).searchParams.get('url') ?? '';
  let path = '';
  try { path = decodeURIComponent(new URL(url).pathname).replace(/^\//, ''); } catch { /* bad url */ }
  if (!path.startsWith(ROOT) || !url.includes('.blob.vercel-storage.com/')) return json({ error: 'Not a marKit photo' }, 400);
  await del(url);
  return json({ deleted: url });
}
