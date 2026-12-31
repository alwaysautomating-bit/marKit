import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { WrongKey, deletePhoto, getKey, isVideo, listPhotos, setKey, uploadPhoto, type Photo } from './api';

/**
 * Photos (and clips) for one thing: a registry asset or a B-roll clip.
 * Stored in Vercel Blob under photos/<project>/<tag>/, so they show on any
 * device and other apps can read them. Adding and deleting need the passcode.
 */
export function PhotoStrip({ project, tag, label = 'Photos', compact = false, onAdded }: {
  project: string;
  /** "asset/TYP-001" or "broll/<clip id>" */
  tag: string;
  label?: string;
  compact?: boolean;
  /** Called with the new file's URL after an upload. */
  onAdded?: (url: string) => void;
}) {
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    listPhotos(project, tag).then(setPhotos).catch((e) => { setPhotos([]); setError(e.message); });
  }, [project, tag]);
  useEffect(load, [load]);

  const passcode = (retry = false): string | null => {
    let k = retry ? '' : getKey();
    if (!k) {
      k = window.prompt(retry ? 'That passcode didn’t work. Photo passcode:' : 'Photo passcode (asked once on this device):')?.trim() ?? '';
      if (!k) return null;
      setKey(k);
    }
    return k;
  };

  async function withKey<T>(run: (k: string) => Promise<T>): Promise<T | undefined> {
    let k = passcode();
    if (!k) return undefined;
    try { return await run(k); } catch (e) {
      if (!(e instanceof WrongKey)) throw e;
      setKey('');
      k = passcode(true);
      if (!k) return undefined;
      try { return await run(k); } catch (e2) { if (e2 instanceof WrongKey) setKey(''); throw e2; }
    }
  }

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setError('');
    try {
      for (const f of Array.from(files)) {
        setBusy(`Uploading ${f.name}…`);
        const url = await withKey((k) => uploadPhoto(project, tag, f, k, (p) => setBusy(`Uploading ${f.name}… ${p}%`)));
        if (!url) break;
        onAdded?.(url);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setBusy(null);
      load();
    }
  }

  async function onDelete(p: Photo) {
    if (!window.confirm(`Delete ${p.name}? This removes it for every app.`)) return;
    setError('');
    try {
      setBusy('Deleting…');
      await withKey((k) => deletePhoto(p.url, k));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
    } finally {
      setBusy(null);
      load();
    }
  }

  const size = compact ? 'h-14 w-14' : 'h-24 w-24';
  return (
    <div className="min-w-0" data-photo-strip={tag}>
      {!compact && <span className="text-[9px] font-bold uppercase tracking-widest text-ink/35">{label}</span>}
      <div className="mt-1 flex flex-wrap items-center gap-2">
        {photos?.map((p) => (
          <figure key={p.url} className={cn('group relative overflow-hidden border border-ink/15 bg-ink/5', size)}>
            <a href={p.url} target="_blank" rel="noreferrer" title={p.name}>
              {isVideo(p)
                ? <video src={p.url} muted preload="metadata" className="h-full w-full object-cover" />
                : <img src={p.url} alt={p.name} loading="lazy" className="h-full w-full object-cover" />}
            </a>
            <button onClick={() => onDelete(p)} aria-label={`Delete ${p.name}`}
              className="absolute right-0 top-0 bg-paper/90 p-1 text-ink/60 opacity-0 transition-opacity hover:text-accent focus:opacity-100 group-hover:opacity-100">
              <Trash2 className="h-3 w-3" />
            </button>
          </figure>
        ))}
        <button onClick={() => fileRef.current?.click()} disabled={!!busy}
          className={cn('flex flex-col items-center justify-center gap-1 border border-dashed border-ink/30 text-[9px] font-bold uppercase tracking-widest text-ink/50 hover:border-accent hover:text-accent', size)}
          aria-label={`Add ${label.toLowerCase()}`}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
          {!compact && 'Add'}
        </button>
        <input ref={fileRef} type="file" accept="image/*,video/mp4,video/quicktime,video/webm" multiple className="hidden"
          onChange={(e) => { onFiles(e.target.files); e.target.value = ''; }} />
      </div>
      {photos === null && <p className="mt-1 text-[11px] text-ink/40">Loading…</p>}
      {busy && <p className="mt-1 text-[11px] text-ink/50" role="status">{busy}</p>}
      {error && <p className="mt-1 text-[11px] text-accent" role="alert">{error}</p>}
    </div>
  );
}
