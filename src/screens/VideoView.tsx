import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check as CheckIcon, Copy, Download, Film, Plus, Search, Trash2, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { PhotoStrip } from '../photos/PhotoStrip';
import { href, navigate } from '../org/router';
import { campaignsOf } from '../org/seed';
import type { Doc } from '../docs/library';
import type { BrollClip, BrollKind, OrgProject, VideoBeat, VideoDraft, VideoFormatId } from '../org/types';
import {
  CHANNELS,
  FORMATS,
  FORMATS_BY_ID,
  KINDS,
  KIND_LABEL,
  KIND_TIP,
  SESSIONS,
  STARTER_SHOTS,
  VIDEO_STATUS_LABEL,
  VIDEO_STATUS_ORDER,
  canShoot,
  checksFor,
  estimateSeconds,
  newClipId,
  newVideo,
  sentenceLines,
  shootSheet,
  starterClip,
  suggestClips,
  type BeatSpec,
} from '../video/model';
import { Kicker } from './shared';

interface Props {
  project: OrgProject;
  docs: Doc[];
  /** "" for the list, "broll" for the library, "<id>" for one video. */
  sub?: string;
  onUpdate: (projectId: string, updates: Partial<OrgProject>) => void;
}

const btn = 'inline-flex items-center justify-center gap-2 px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors disabled:opacity-30';
const btnDark = cn(btn, 'bg-ink text-paper hover:bg-accent');
const btnLine = cn(btn, 'border border-ink hover:bg-ink hover:text-paper');
const field = 'w-full border-b border-ink/20 bg-transparent py-1.5 text-sm focus:border-accent focus:outline-none';
const box = 'w-full resize-y border border-ink/15 bg-white/60 p-3 text-sm leading-relaxed focus:border-accent focus:outline-none';

function download(name: string, text: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown' }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function VideoView({ project, docs, sub, onUpdate }: Props) {
  const videos = project.videos ?? [];
  const clips = project.broll ?? [];
  const guide = docs.find((d) => d.path.endsWith('content/b-roll-guide.md'));
  const guideLink = guide ? href({ name: 'project', projectId: project.id, tab: 'docs', sub: guide.path }) : undefined;
  const link = (s?: string) => href({ name: 'project', projectId: project.id, tab: 'video', sub: s });

  const saveVideos = (next: VideoDraft[]) => onUpdate(project.id, { videos: next });
  const saveClips = (next: BrollClip[]) => onUpdate(project.id, { broll: next });
  const updateVideo = (id: string, patch: Partial<VideoDraft>) =>
    saveVideos(videos.map((v) => (v.id === id ? { ...v, ...patch, updatedAt: Date.now() } : v)));

  const page = sub === 'broll' ? 'broll' : sub ? 'video' : 'list';
  const nav = (
    <nav className="flex gap-6 border-b border-ink/10" aria-label="Video sections">
      {[
        { id: 'list', label: 'Scripts', to: link() },
        { id: 'broll', label: 'B-roll', to: link('broll') },
      ].map((t) => (
        <a key={t.id} href={t.to} aria-current={page === t.id || (t.id === 'list' && page === 'video') ? 'page' : undefined}
          className={cn('-mb-px border-b-2 pb-2 text-[10px] font-bold uppercase tracking-[0.25em]', page === t.id || (t.id === 'list' && page === 'video') ? 'border-accent text-ink' : 'border-transparent text-ink/40 hover:text-ink')}>
          {t.label}
          <span className="ml-1 text-ink/40">{t.id === 'list' ? videos.length : clips.filter((c) => c.status === 'have').length}</span>
        </a>
      ))}
    </nav>
  );

  if (page === 'video') {
    const v = videos.find((x) => x.id === sub);
    return (
      <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8 md:px-16">
        {nav}
        {v ? (
          <Drafter
            key={v.id}
            project={project}
            video={v}
            clips={clips}
            onChange={(patch) => updateVideo(v.id, patch)}
            onAddClip={(c) => saveClips([...clips, c])}
            onDelete={() => { saveVideos(videos.filter((x) => x.id !== v.id)); navigate({ name: 'project', projectId: project.id, tab: 'video' }); }}
            backLink={link()}
          />
        ) : (
          <p className="mt-8 text-sm">No video called {sub}.</p>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8 md:px-16">
      <header className="mb-6 max-w-3xl">
        <Kicker>Video</Kicker>
        <p className="mt-3 font-serif text-lg italic text-ink/70">
          {page === 'list'
            ? 'Pick a format, write it beat by beat, and get a shoot sheet with your teleprompter lines and B-roll.'
            : 'What you’ve shot and what you still need. Clips you add to a script but haven’t shot land on the wanted list.'}
          {guideLink && <> <a href={guideLink} className="not-italic underline hover:text-accent">Read the B-roll guide</a>.</>}
        </p>
      </header>
      {nav}
      {page === 'list' ? (
        <ScriptList
          project={project}
          videos={videos}
          link={link}
          onCreate={(format, title) => {
            const v = newVideo(format, title, new Set(videos.map((x) => x.id)));
            saveVideos([...videos, v]);
            navigate({ name: 'project', projectId: project.id, tab: 'video', sub: v.id });
          }}
        />
      ) : (
        <Library projectId={project.id} clips={clips} videos={videos} link={link} onChange={saveClips} />
      )}
    </div>
  );
}

function ScriptList({ project, videos, link, onCreate }: {
  project: OrgProject;
  videos: VideoDraft[];
  link: (s?: string) => string;
  onCreate: (f: VideoFormatId, title: string) => void;
}) {
  const [format, setFormat] = useState<VideoFormatId>('howto');
  const [title, setTitle] = useState('');
  const campaigns = campaignsOf(project);
  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div>
        {videos.length === 0 ? (
          <p className="italic text-ink/45">No scripts yet. Start one on the right.</p>
        ) : (
          <ul className="divide-y divide-ink/10 border-y border-ink/10">
            {[...videos].sort((a, b) => b.updatedAt - a.updatedAt).map((v) => {
              const f = FORMATS_BY_ID.get(v.format)!;
              const camp = campaigns.find((c) => c.id === v.campaignId);
              return (
                <li key={v.id}>
                  <a href={link(v.id)} className="flex flex-wrap items-baseline justify-between gap-3 py-4 hover:text-accent">
                    <span>
                      <span className="font-serif text-xl font-bold">{v.title}</span>
                      <span className="ml-3 text-[11px] text-ink/45">{f.short} · {CHANNELS.find((c) => c.id === v.channel)?.label}{camp ? ` · ${camp.name}` : ''}</span>
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-ink/55">{VIDEO_STATUS_LABEL[v.status]} · ~{estimateSeconds(v)}s</span>
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <form
        className="border border-ink/15 p-5"
        onSubmit={(e) => { e.preventDefault(); if (title.trim()) onCreate(format, title.trim()); }}
      >
        <Kicker>New script</Kicker>
        <fieldset className="mt-3 space-y-2">
          <legend className="sr-only">Format</legend>
          {FORMATS.map((f) => (
            <label key={f.id} className={cn('block cursor-pointer border p-3', format === f.id ? 'border-ink bg-white' : 'border-ink/10 hover:border-ink/40')}>
              <input type="radio" name="format" value={f.id} checked={format === f.id} onChange={() => setFormat(f.id)} className="sr-only" />
              <span className="flex justify-between gap-2">
                <span className="font-serif font-bold">{f.name}</span>
                <span className="font-mono text-[10px] text-ink/40">{f.target[0]}–{f.target[1]}s</span>
              </span>
              <span className="mt-1 block text-[11px] text-ink/60">{f.use}</span>
              {format === f.id && <span className="mt-1 block text-[11px] italic text-ink/50">{f.move}</span>}
            </label>
          ))}
        </fieldset>
        <label className="mt-4 block">
          <span className="sr-only">Working title</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Working title…" className="w-full border-b border-ink/20 bg-transparent py-2 font-serif text-lg focus:border-accent focus:outline-none" />
        </label>
        <button type="submit" disabled={!title.trim()} className={cn(btnDark, 'mt-4 w-full')}><Plus className="h-3 w-3" /> Start script</button>
      </form>
    </div>
  );
}

function Drafter({ project, video, clips, onChange, onAddClip, onDelete, backLink }: {
  project: OrgProject;
  video: VideoDraft;
  clips: BrollClip[];
  onChange: (patch: Partial<VideoDraft>) => void;
  onAddClip: (c: BrollClip) => void;
  onDelete: () => void;
  backLink: string;
}) {
  const f = FORMATS_BY_ID.get(video.format)!;
  const [title, setTitle] = useState(video.title);
  const [copied, setCopied] = useState(false);
  const checks = checksFor(video, clips);
  const ready = canShoot(video, clips);
  const campaigns = campaignsOf(project);
  const sheet = shootSheet(video, clips, project.name);
  const setBeat = (key: string, patch: Partial<VideoBeat>) =>
    onChange({ beats: { ...video.beats, [key]: { say: '', ...video.beats[key], ...patch } } });

  return (
    <div className="mt-6">
      <a href={backLink} className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-ink/50 hover:text-accent">
        <ArrowLeft className="h-3 w-3" /> All scripts
      </a>
      <div className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <label className="sr-only" htmlFor="video-title">Title</label>
          <input id="video-title" value={title} onChange={(e) => setTitle(e.target.value)} onBlur={() => title.trim() && title !== video.title && onChange({ title: title.trim() })}
            className="w-full bg-transparent font-serif text-[clamp(1.75rem,4vw,2.75rem)] font-black leading-tight tracking-tight focus:outline-none" />
          <p className="mt-1 text-[11px] text-ink/50">{f.name} · target {f.target[0]}–{f.target[1]}s · {f.move}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <label className="text-[10px] font-bold uppercase tracking-widest text-ink/40">
              Format
              <select value={video.format} onChange={(e) => onChange({ format: e.target.value as VideoFormatId })} className={cn(field, 'mt-1 normal-case tracking-normal')}>
                {FORMATS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            </label>
            <label className="text-[10px] font-bold uppercase tracking-widest text-ink/40">
              Channel
              <select value={video.channel} onChange={(e) => onChange({ channel: e.target.value as VideoDraft['channel'] })} className={cn(field, 'mt-1 normal-case tracking-normal')}>
                {CHANNELS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
              <span className="mt-1 block text-[10px] font-normal normal-case tracking-normal text-ink/45">{CHANNELS.find((c) => c.id === video.channel)?.note}</span>
            </label>
            <label className="text-[10px] font-bold uppercase tracking-widest text-ink/40">
              Campaign
              <select value={video.campaignId ?? ''} onChange={(e) => onChange({ campaignId: e.target.value || undefined })} className={cn(field, 'mt-1 normal-case tracking-normal')}>
                <option value="">None</option>
                {campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
          </div>

          <div className="mt-8 space-y-8">
            {f.beats.map((b) => (
              <BeatCard key={`${video.format}-${b.key}`} spec={b} beat={video.beats[b.key] ?? { say: '' }} clips={clips}
                onChange={(patch) => setBeat(b.key, patch)}
                onWant={(cue) => {
                  const c: BrollClip = { id: newClipId(), title: cue, kind: b.kinds[0], status: 'wanted', tags: cue.toLowerCase().split(/[^a-z0-9-]+/).filter((w) => w.length > 3).slice(0, 5), notes: `For “${video.title}”, ${b.label.toLowerCase()}`, createdAt: Date.now() };
                  onAddClip(c);
                  setBeat(b.key, { clipIds: [...(video.beats[b.key]?.clipIds ?? []), c.id] });
                }} />
            ))}
          </div>

          {f.extras.length > 0 && (
            <section className="mt-10 space-y-5 border-t border-ink/10 pt-6">
              {f.extras.map((e) => (
                <ExtraField key={e.key} spec={e} value={video.extras[e.key] ?? ''} onSave={(val) => onChange({ extras: { ...video.extras, [e.key]: val } })} />
              ))}
            </section>
          )}

          <div className="mt-16 border-t border-ink/10 pt-6">
            <button onClick={() => window.confirm(`Delete “${video.title}”?`) && onDelete()} className={cn(btn, 'px-0 text-ink/40 hover:text-accent')}>
              <Trash2 className="h-3 w-3" /> Delete script
            </button>
          </div>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <section aria-label="Checks">
            <Kicker>Checks</Kicker>
            <ul className="mt-3 space-y-1.5 text-[12px]">
              {checks.map((c) => (
                <li key={c.label} className={cn('flex gap-2', c.ok ? 'text-ink/50' : c.blocking ? 'text-ink' : 'text-accent')}>
                  {c.ok ? <CheckIcon className="mt-0.5 h-3 w-3 shrink-0" /> : <X className={cn('mt-0.5 h-3 w-3 shrink-0', c.blocking && 'text-accent')} />}
                  <span>{c.label}{!c.ok && !c.blocking && <span className="ml-1 text-[10px] uppercase tracking-widest text-ink/35">warning</span>}</span>
                </li>
              ))}
            </ul>
          </section>
          <section aria-label="Status">
            <Kicker>Status</Kicker>
            <div className="mt-2 grid grid-cols-2 gap-1" role="radiogroup" aria-label="Video status">
              {VIDEO_STATUS_ORDER.map((s) => (
                <button key={s} role="radio" aria-checked={video.status === s} disabled={s !== 'idea' && !ready && video.status === 'idea'} onClick={() => onChange({ status: s })}
                  className={cn('border px-1 py-2 text-[9px] font-bold uppercase tracking-widest disabled:cursor-not-allowed disabled:opacity-30', video.status === s ? 'border-ink bg-ink text-paper' : 'border-ink/15 hover:border-ink')}>
                  {VIDEO_STATUS_LABEL[s]}
                </button>
              ))}
            </div>
            {!ready && video.status === 'idea' && <p className="mt-2 text-[11px] text-ink/55">Ready to shoot once the checks above pass.</p>}
          </section>
          <section aria-label="Shoot sheet">
            <Kicker>Shoot sheet</Kicker>
            <p className="mt-2 text-[11px] text-ink/55">Teleprompter lines (one sentence each), on-screen text, B-roll per beat and a pre-shoot checklist.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={() => download(`${project.prefix}-${video.id}-shoot-sheet.md`, sheet)} className={btnLine}><Download className="h-3 w-3" /> Download</button>
              <button onClick={() => navigator.clipboard?.writeText(sheet).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })} className={btnLine}>
                <Copy className="h-3 w-3" /> {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

function BeatCard({ spec, beat, clips, onChange, onWant }: {
  spec: BeatSpec;
  beat: VideoBeat;
  clips: BrollClip[];
  onChange: (patch: Partial<VideoBeat>) => void;
  onWant: (cue: string) => void;
}) {
  const [say, setSay] = useState(beat.say);
  const [onscreen, setOnscreen] = useState(beat.onscreen ?? '');
  const [cue, setCue] = useState(beat.broll ?? '');
  const picked = (beat.clipIds ?? []).map((id) => clips.find((c) => c.id === id)).filter(Boolean) as BrollClip[];
  const suggestions = useMemo(() => suggestClips(spec, cue, clips).filter((c) => !picked.includes(c)), [spec, cue, clips, picked]);
  const lines = sentenceLines(onscreen);
  return (
    <section className="border-l-2 border-ink/15 pl-5" aria-label={spec.label}>
      <div className="flex flex-wrap items-baseline gap-x-3">
        <span className="font-mono text-[11px] text-ink/40">{spec.window[0]}–{spec.window[1]}s</span>
        <h3 className="font-serif text-lg font-black">{spec.label}</h3>
        {spec.required && <span className={cn('text-[9px] font-bold uppercase tracking-widest', say.trim() ? 'text-ink/30' : 'text-accent')}>Required</span>}
      </div>
      <p className="text-[11px] text-ink/50">{spec.prompt}</p>
      <label className="mt-2 block">
        <span className="text-[10px] font-bold uppercase tracking-widest text-ink/40">Say</span>
        <textarea value={say} onChange={(e) => setSay(e.target.value)} onBlur={() => say !== beat.say && onChange({ say })} rows={Math.max(2, Math.min(8, say.split('\n').length + 1))} className={cn(box, 'mt-1')} />
      </label>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-[10px] font-bold uppercase tracking-widest text-ink/40">On-screen text</span>
          <input value={onscreen} onChange={(e) => setOnscreen(e.target.value)} onBlur={() => onscreen !== (beat.onscreen ?? '') && onChange({ onscreen: onscreen || undefined })} className={field} placeholder="Optional" />
          {lines.length > 1 && (
            <span className="mt-2 block bg-ink px-3 py-2 font-serif text-sm leading-snug text-paper" aria-label="On-screen preview">
              {lines.map((l) => <span key={l} className="block whitespace-nowrap overflow-hidden text-ellipsis">{l}</span>)}
            </span>
          )}
        </label>
        <div>
          <label className="block">
            <span className="text-[10px] font-bold uppercase tracking-widest text-ink/40">B-roll · usually {spec.kinds.map((k) => KIND_LABEL[k].toLowerCase()).join(' or ')}</span>
            <input value={cue} onChange={(e) => setCue(e.target.value)} onBlur={() => cue !== (beat.broll ?? '') && onChange({ broll: cue || undefined })} className={field} placeholder="What’s on screen while you say this" />
          </label>
          {picked.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1">
              {picked.map((c) => (
                <li key={c.id} className={cn('inline-flex items-center gap-1 px-2 py-0.5 text-[11px]', c.status === 'have' ? 'bg-ink text-paper' : 'border border-dashed border-accent text-accent')}>
                  <Film className="h-3 w-3" /> {c.title}{c.status === 'wanted' && ' (to shoot)'}
                  <button onClick={() => onChange({ clipIds: (beat.clipIds ?? []).filter((id) => id !== c.id) })} aria-label={`Remove ${c.title}`} className="ml-1 opacity-60 hover:opacity-100"><X className="h-3 w-3" /></button>
                </li>
              ))}
            </ul>
          )}
          {suggestions.length > 0 && (
            <div className="mt-2">
              <span className="text-[10px] text-ink/40">From your library:</span>
              <ul className="mt-1 flex flex-wrap gap-1">
                {suggestions.map((c) => (
                  <li key={c.id}>
                    <button onClick={() => onChange({ clipIds: [...(beat.clipIds ?? []), c.id] })} className="border border-ink/15 px-2 py-0.5 text-[11px] hover:border-ink">
                      <Plus className="mr-1 inline h-2.5 w-2.5" />{c.title}{c.status === 'wanted' && <span className="text-ink/40"> · wanted</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {cue.trim() && picked.length === 0 && (
            <button onClick={() => { onChange({ broll: cue }); onWant(cue.trim()); }} className="mt-2 text-[10px] font-bold uppercase tracking-widest text-ink/50 hover:text-accent">
              + Add “{cue.trim().slice(0, 40)}” to the wanted list
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function ExtraField({ spec, value, onSave }: { spec: { key: string; label: string; prompt: string; required?: boolean; check?: boolean }; value: string; onSave: (v: string) => void }) {
  const [text, setText] = useState(value);
  if (spec.check) {
    return (
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" checked={value === 'yes'} onChange={(e) => onSave(e.target.checked ? 'yes' : '')} className="mt-1" />
        <span><span className="font-bold">{spec.label}</span><span className="block text-[11px] text-ink/50">{spec.prompt}</span></span>
      </label>
    );
  }
  return (
    <label className="block">
      <span className="font-serif font-bold">{spec.label}</span>
      {spec.required && <span className="ml-2 text-[9px] font-bold uppercase tracking-widest text-ink/30">Required</span>}
      <span className="block text-[11px] text-ink/50">{spec.prompt}</span>
      <input value={text} onChange={(e) => setText(e.target.value)} onBlur={() => text !== value && onSave(text)} className={field} />
    </label>
  );
}

function Library({ projectId, clips, videos, link, onChange }: {
  projectId: string;
  clips: BrollClip[];
  videos: VideoDraft[];
  link: (s?: string) => string;
  onChange: (c: BrollClip[]) => void;
}) {
  const [kind, setKind] = useState<BrollKind | 'all'>('all');
  const [status, setStatus] = useState<'all' | 'have' | 'wanted'>('all');
  const [q, setQ] = useState('');
  const [showStarter, setShowStarter] = useState(clips.length === 0);
  const usedIn = useMemo(() => {
    const m = new Map<string, VideoDraft[]>();
    for (const v of videos) for (const b of Object.values(v.beats)) for (const id of b.clipIds ?? []) m.set(id, [...new Set([...(m.get(id) ?? []), v])]);
    return m;
  }, [videos]);
  const shown = clips.filter((c) =>
    (kind === 'all' || c.kind === kind) && (status === 'all' || c.status === status) &&
    (!q.trim() || `${c.title} ${c.tags.join(' ')} ${c.file ?? ''} ${c.notes ?? ''}`.toLowerCase().includes(q.trim().toLowerCase())));
  const setOne = (id: string, patch: Partial<BrollClip>) => onChange(clips.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const starterStatus = (n: number) => clips.find((c) => c.starter === n)?.status;
  const missingStarters = STARTER_SHOTS.filter((s) => !starterStatus(s.n));

  return (
    <div className="mt-8 space-y-10">
      <section aria-label="Counts" className="grid grid-cols-3 gap-px border border-ink/10 bg-ink/10 sm:grid-cols-6">
        {KINDS.map((k) => {
          const have = clips.filter((c) => c.kind === k && c.status === 'have').length;
          const want = clips.filter((c) => c.kind === k && c.status === 'wanted').length;
          return (
            <button key={k} onClick={() => setKind(kind === k ? 'all' : k)} aria-pressed={kind === k} className={cn('p-3 text-left', kind === k ? 'bg-ink text-paper' : 'bg-paper hover:bg-white')}>
              <span className="block text-[10px] font-bold uppercase tracking-widest">{KIND_LABEL[k]}</span>
              <span className="mt-1 block font-serif text-2xl font-black tabular-nums">{have}</span>
              <span className="block text-[10px] opacity-60">{want} wanted</span>
            </button>
          );
        })}
      </section>
      {kind !== 'all' && <p className="-mt-6 text-[12px] text-ink/60"><span className="font-bold">{KIND_LABEL[kind]}:</span> {KIND_TIP[kind]}</p>}

      <section className="border border-ink/15 p-5" aria-label="Starter kit">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <Kicker>Starter kit: 24 shots in three sessions</Kicker>
            <p className="mt-1 text-[12px] text-ink/55">Session 1 alone covers most how-tos. {24 - missingStarters.length} of 24 on your list.</p>
          </div>
          <div className="flex gap-2">
            {missingStarters.length > 0 && (
              <button onClick={() => onChange([...clips, ...missingStarters.map(starterClip)])} className={btnLine}><Plus className="h-3 w-3" /> Add {missingStarters.length === 24 ? 'all 24' : `the other ${missingStarters.length}`} to wanted</button>
            )}
            <button onClick={() => setShowStarter(!showStarter)} className={cn(btn, 'px-2 text-ink/50 hover:text-accent')}>{showStarter ? 'Hide' : 'Show'}</button>
          </div>
        </div>
        {showStarter && (
          <div className="mt-4 grid gap-6 md:grid-cols-3">
            {([1, 2, 3] as const).map((s) => (
              <div key={s}>
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-ink/50">{SESSIONS[s]}</h3>
                <ol className="mt-2 space-y-2">
                  {STARTER_SHOTS.filter((x) => x.session === s).map((x) => {
                    const st = starterStatus(x.n);
                    return (
                      <li key={x.n} className="flex gap-2 text-[12px]">
                        <span className="w-5 shrink-0 font-mono text-ink/35">{x.n}</span>
                        <span className="min-w-0 flex-1">
                          {x.title}
                          <span className="ml-1 text-[10px] uppercase tracking-widest text-ink/35">{KIND_LABEL[x.kind]}</span>
                          {x.note && <span className="block text-[11px] text-ink/45">{x.note}</span>}
                        </span>
                        {st ? (
                          <span className={cn('shrink-0 text-[9px] font-bold uppercase tracking-widest', st === 'have' ? 'text-ink' : 'text-accent')}>{st === 'have' ? 'Have' : 'Wanted'}</span>
                        ) : (
                          <button onClick={() => onChange([...clips, starterClip(x)])} className="shrink-0 text-[9px] font-bold uppercase tracking-widest text-ink/45 hover:text-accent" aria-label={`Add ${x.title} to wanted`}>+ Want</button>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </div>
        )}
      </section>

      <section aria-label="Clips">
        <div className="flex flex-wrap items-end gap-4">
          <label className="relative min-w-[200px] flex-1">
            <span className="sr-only">Search clips</span>
            <Search className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/30" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search titles, tags, file names…" className={cn(field, 'pl-6')} />
          </label>
          <div className="flex gap-1" role="radiogroup" aria-label="Show">
            {(['all', 'have', 'wanted'] as const).map((s) => (
              <button key={s} role="radio" aria-checked={status === s} onClick={() => setStatus(s)} className={cn('border px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest', status === s ? 'border-ink bg-ink text-paper' : 'border-ink/15 hover:border-ink')}>
                {s === 'all' ? 'All' : s === 'have' ? 'Have' : 'Wanted'}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-4 divide-y divide-ink/10 border-y border-ink/10">
          {shown.map((c) => (
            <ClipRow key={c.id} projectId={projectId} clip={c} used={usedIn.get(c.id) ?? []} link={link} onChange={(patch) => setOne(c.id, patch)} onDelete={() => onChange(clips.filter((x) => x.id !== c.id))} />
          ))}
          {shown.length === 0 && <li className="p-6 text-center italic text-ink/40">{clips.length ? 'Nothing matches.' : 'No clips yet. Add the starter kit above, or log a clip below.'}</li>}
        </ul>
        <NewClip onAdd={(c) => onChange([...clips, c])} />
      </section>
    </div>
  );
}

function ClipRow({ projectId, clip, used, link, onChange, onDelete }: {
  projectId: string;
  clip: BrollClip;
  used: VideoDraft[];
  link: (s?: string) => string;
  onChange: (p: Partial<BrollClip>) => void;
  onDelete: () => void;
}) {
  return (
    <li className="grid gap-3 py-3 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_auto] md:items-start">
      <div className="min-w-0">
        <span className="text-[9px] font-bold uppercase tracking-widest text-ink/40">{KIND_LABEL[clip.kind]}{clip.starter ? ` · starter ${clip.starter}` : ''}</span>
        <span className="block font-serif font-bold">{clip.title}</span>
        {clip.notes && <span className="block text-[11px] text-ink/45">{clip.notes}</span>}
        <div className="mt-2">
          <PhotoStrip project={projectId} tag={`broll/${clip.id}`} label="Clip" compact
            onAdded={(url) => onChange({ status: 'have', ...(clip.file ? {} : { file: url }) })} />
        </div>
        {used.length > 0 && (
          <span className="mt-1 block text-[11px] text-ink/50">In: {used.map((v, i) => <React.Fragment key={v.id}>{i > 0 && ', '}<a href={link(v.id)} className="underline hover:text-accent">{v.title}</a></React.Fragment>)}</span>
        )}
      </div>
      <label className="block">
        <span className="text-[9px] font-bold uppercase tracking-widest text-ink/35">File or link</span>
        <input defaultValue={clip.file ?? ''} placeholder="20270104_hands_invoice-stack_01.mov" onBlur={(e) => e.target.value !== (clip.file ?? '') && onChange({ file: e.target.value || undefined, ...(e.target.value && clip.status === 'wanted' ? { status: 'have' as const } : {}) })} className={cn(field, 'font-mono text-xs')} />
      </label>
      <label className="block">
        <span className="text-[9px] font-bold uppercase tracking-widest text-ink/35">Tags</span>
        <input defaultValue={clip.tags.join(', ')} onBlur={(e) => onChange({ tags: e.target.value.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean) })} className={cn(field, 'text-xs')} />
      </label>
      <div className="flex items-center gap-2 md:pt-3">
        <button onClick={() => onChange({ status: clip.status === 'have' ? 'wanted' : 'have' })}
          className={cn('px-2 py-1 text-[9px] font-bold uppercase tracking-widest', clip.status === 'have' ? 'bg-ink text-paper' : 'border border-dashed border-accent text-accent')}
          aria-label={clip.status === 'have' ? `Mark ${clip.title} as still wanted` : `Mark ${clip.title} as shot`}>
          {clip.status === 'have' ? 'Have' : 'Wanted'}
        </button>
        <button onClick={() => (used.length === 0 || window.confirm(`“${clip.title}” is used in ${used.length} script(s). Delete it?`)) && onDelete()} className="p-1 text-ink/25 hover:text-accent" aria-label={`Delete ${clip.title}`}>
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </li>
  );
}

function NewClip({ onAdd }: { onAdd: (c: BrollClip) => void }) {
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<BrollKind>('screen');
  const [file, setFile] = useState('');
  const [tags, setTags] = useState('');
  return (
    <form
      className="mt-6 grid gap-3 border border-ink/15 p-4 md:grid-cols-[minmax(0,1.3fr)_140px_minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) return;
        onAdd({ id: newClipId(), title: title.trim(), kind, status: file.trim() ? 'have' : 'wanted', file: file.trim() || undefined, tags: tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean), createdAt: Date.now() });
        setTitle(''); setFile(''); setTags('');
      }}
    >
      <label className="block"><span className="text-[9px] font-bold uppercase tracking-widest text-ink/40">Log a clip</span>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What’s in it" className={field} /></label>
      <label className="block"><span className="text-[9px] font-bold uppercase tracking-widest text-ink/40">Kind</span>
        <select value={kind} onChange={(e) => setKind(e.target.value as BrollKind)} className={field}>{KINDS.map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}</select></label>
      <label className="block"><span className="text-[9px] font-bold uppercase tracking-widest text-ink/40">File or link (blank = wanted)</span>
        <input value={file} onChange={(e) => setFile(e.target.value)} className={cn(field, 'font-mono text-xs')} /></label>
      <label className="block"><span className="text-[9px] font-bold uppercase tracking-widest text-ink/40">Tags</span>
        <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="invoices, before" className={cn(field, 'text-xs')} /></label>
      <button type="submit" disabled={!title.trim()} className={btnDark}><Plus className="h-3 w-3" /> Add</button>
    </form>
  );
}
