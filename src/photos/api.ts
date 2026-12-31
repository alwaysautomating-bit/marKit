/**
 * Photos and clips in Vercel Blob, shared across devices and apps.
 * Server side: api/photos.ts and api/photo-upload.ts.
 */
import { upload } from '@vercel/blob/client';

export interface Photo {
  url: string;
  pathname: string;
  size: number;
  uploadedAt: string;
  project: string;
  tag: string;
  name: string;
}

const KEY = 'markit-photo-key';
export const getKey = () => { try { return localStorage.getItem(KEY) ?? ''; } catch { return ''; } };
export const setKey = (k: string) => { try { k ? localStorage.setItem(KEY, k) : localStorage.removeItem(KEY); } catch { /* ignore */ } };

export class WrongKey extends Error { constructor() { super('Wrong passcode'); } }

const safeName = (n: string) => n.normalize('NFKD').replace(/[^\w.-]+/g, '-').replace(/-+/g, '-').slice(-90) || 'photo';

export async function listPhotos(project: string, tag?: string): Promise<Photo[]> {
  const q = new URLSearchParams({ project, ...(tag ? { tag } : {}) });
  const res = await fetch(`/api/photos?${q}`);
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? `Photos couldn't load (${res.status})`);
  return (await res.json()).photos as Photo[];
}

/** Throws WrongKey if the passcode is wrong. */
export async function checkKey(key: string): Promise<void> {
  const res = await fetch('/api/photos', { method: 'POST', headers: { 'X-Photo-Key': key } });
  if (res.status === 401) throw new WrongKey();
  if (!res.ok) throw new Error(`Couldn't check the passcode (${res.status})`);
}

export async function uploadPhoto(project: string, tag: string, file: File, key: string, onProgress?: (pct: number) => void): Promise<string> {
  await checkKey(key);
  try {
    const blob = await upload(`photos/${project}/${tag}/${safeName(file.name)}`, file, {
      access: 'public',
      handleUploadUrl: '/api/photo-upload',
      clientPayload: JSON.stringify({ key }),
      multipart: file.size > 20 * 1024 * 1024,
      onUploadProgress: onProgress ? (e) => onProgress(Math.round(e.percentage)) : undefined,
    });
    return blob.url;
  } catch (err) {
    if (err instanceof Error && /passcode/i.test(err.message)) throw new WrongKey();
    throw err;
  }
}

export async function deletePhoto(url: string, key: string): Promise<void> {
  const res = await fetch(`/api/photos?${new URLSearchParams({ url })}`, { method: 'DELETE', headers: { 'X-Photo-Key': key } });
  if (res.status === 401) throw new WrongKey();
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? `Delete failed (${res.status})`);
}

export const isVideo = (p: Photo) => /\.(mp4|mov|webm|m4v)$/i.test(p.pathname);
