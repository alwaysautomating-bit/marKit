/**
 * POST /api/photo-upload — hands the browser a one-time token to upload a
 * photo or clip straight to Vercel Blob (so big files don't pass through
 * here). Needs the passcode in the client payload.
 */
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { ALLOWED_TYPES, MAX_BYTES, ROOT, json, keyOk } from './_photos.js';

export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        let key: unknown;
        try { key = JSON.parse(clientPayload ?? '{}').key; } catch { /* no payload */ }
        if (!keyOk(key)) throw new Error('Wrong passcode');
        if (!pathname.startsWith(ROOT) || pathname.includes('..')) throw new Error('Bad photo location');
        return { allowedContentTypes: ALLOWED_TYPES, maximumSizeInBytes: MAX_BYTES, addRandomSuffix: true };
      },
      onUploadCompleted: async () => { /* listing reads the store directly; nothing to record */ },
    });
    return json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upload failed';
    return json({ error: message }, message === 'Wrong passcode' ? 401 : 400);
  }
}
