import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, Download, FileUp, Loader2, Plus, Search, Sparkles, Trash2, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { ASSET_DEFINITIONS, DEFINITIONS_BY_CODE, HATS_BY_ID, hatFor, type AssetRecord } from '../registry';
import { href, navigate } from '../org/router';
import { SEEDS, type OverridePatch } from '../org/seed';
import type { AssetDraft, OrgProject } from '../org/types';
import type { Doc } from '../docs/library';
import type { Note } from '../types';
import {
  aiDraft,
  assemblePlan,
  findAssets,
  isVisual,
  localMatch,
  NoAiError,
  readUpload,
  scaffoldDraft,
  UPLOAD_ACCEPT,
  type AssetMatch,
  type BrandContext,
} from '../capture/capture';
import { Kicker, StateChip } from './shared';

interface Props {
  project: OrgProject;
  records: AssetRecord[];
  docs: Doc[];
  assetCode?: string;
  onUpdate: (projectId: string, updates: Partial<OrgProject>) => void;
  onOverride: (projectId: string, code: string, patch: OverridePatch) => void;
}

const newId = () => Math.random().toString(36).slice(2, 9);
const SOURCE_LABEL = { note: 'Note', chat: 'Chat thread', upload: 'Upload' } as const;
const btn = 'inline-flex items-center justify-center gap-2 px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors disabled:opacity-30';
const btnDark = cn(btn, 'bg-ink text-paper hover:bg-accent');
const btnLine = cn(btn, 'border border-ink hover:bg-ink hover:text-paper');

function excerpt(n: Note, len = 160) {
  const t = n.content.replace(/\s+/g, ' ').trim();
  return t.length > len ? t.slice(0, len) + '…' : t;
}

export function CaptureView({ project, records, docs, assetCode, onUpdate, onOverride }: Props) {
  const notes = project.workspace.notes;
  const drafts = project.drafts ?? {};
  const byCode = useMemo(() => new Map(records.map((r) => [r.definitionCode, r])), [records]);
  const seed = project.seed ? SEEDS[project.seed] : undefined;
  const brand: BrandContext = {
    name: project.name,
    positioning: project.positioning ?? seed?.positioning,
    lines: project.lines ?? seed?.lines,
    voice: docs.find((d) => d.path.endsWith('/brand-voice.md'))?.body,
  };

  const [text, setText] = useState('');
  const [source, setSource] = useState<'note' | 'chat'>('note');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [matches, setMatches] = useState<AssetMatch[] | null>(null);
  const [matchedByAi, setMatchedByAi] = useState(true);
  const [finding, setFinding] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadSuggestion, setUploadSuggestion] = useState<{ note: Note; matches: AssetMatch[] } | null>(null);
  const [error, setError] = useState('');
  /** Notes picked for the drafter, carried over from a match. */
  const [draftSources, setDraftSources] = useState<Record<string, string[]>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  const setNotes = (next: Note[]) => onUpdate(project.id, { workspace: { ...project.workspace, notes: next } });

  const saveDraft = (code: string, draft: Omit<AssetDraft, 'updatedAt'>, state?: 'concept' | 'in_review') => {
    onUpdate(project.id, { drafts: { ...drafts, [code]: { ...draft, updatedAt: Date.now() } } });
    const record = byCode.get(code);
    const patch: OverridePatch = {};
    if (record && !record.active) patch.active = true;
    if (state === 'in_review' && record?.approvalState !== 'approved') patch.approvalState = 'in_review';
    if (state === 'concept' && (!record || record.approvalState === 'not_started')) patch.approvalState = 'concept';
    if (Object.keys(patch).length) onOverride(project.id, code, patch);
  };

  const addNote = () => {
    if (!text.trim()) return;
    setNotes([{ id: newId(), content: text.trim(), createdAt: Date.now(), source }, ...notes]);
    setText('');
  };

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    setError('');
    const added: Note[] = [];
    for (const file of Array.from(files)) {
      try {
        const content = (await readUpload(file)).trim();
        if (!content) throw new Error(`${file.name} has no text I can read.`);
        added.push({ id: newId(), content, createdAt: Date.now(), source: 'upload', title: file.name });
      } catch (e: any) {
        setError(e.message || `Couldn't read ${file.name}.`);
      }
    }
    if (added.length) {
      setNotes([...added, ...notes]);
      // Ask what the first upload already is.
      const first = added[0];
      try {
        const { matches: m } = await findAssets([first]);
        setUploadSuggestion({ note: first, matches: m.slice(0, 4) });
      } catch {
        setUploadSuggestion({ note: first, matches: localMatch([first]).slice(0, 4) });
      }
    }
    setUploading(false);
  };

  const runFind = async () => {
    const pile = selected.size ? notes.filter((n) => selected.has(n.id)) : notes;
    if (!pile.length) return;
    setFinding(true);
    setError('');
    try {
      const { matches: m, ai } = await findAssets(pile);
      setMatches(m);
      setMatchedByAi(ai);
    } catch (e: any) {
      setError(e.message || 'Matching failed.');
    }
    setFinding(false);
  };

  const openDrafter = (code: string, noteIds: string[]) => {
    setDraftSources((s) => ({ ...s, [code]: noteIds }));
    navigate({ name: 'project', projectId: project.id, tab: 'capture', sub: code });
  };

  const fileUpload = (note: Note, code: string) => {
    if (drafts[code] && !window.confirm(`${DEFINITIONS_BY_CODE.get(code)?.name} already has a draft. Replace it with ${note.title ?? 'this document'}?`)) return;
    saveDraft(code, { body: note.content, origin: 'uploaded', sourceNoteIds: [note.id] }, 'in_review');
    setUploadSuggestion(null);
  };

  if (assetCode) {
    const def = DEFINITIONS_BY_CODE.get(assetCode);
    if (!def) return <p className="mx-auto max-w-[1400px] px-4 py-10 text-sm sm:px-8 md:px-16">No asset with code {assetCode}.</p>;
    return (
      <Drafter
        key={assetCode}
        project={project}
        def={def}
        record={byCode.get(assetCode)}
        notes={notes}
        draft={drafts[assetCode]}
        initialSources={draftSources[assetCode] ?? drafts[assetCode]?.sourceNoteIds ?? []}
        brand={brand}
        onSave={(d, state) => saveDraft(assetCode, d, state)}
        onDelete={() => {
          const { [assetCode]: _gone, ...rest } = drafts;
          onUpdate(project.id, { drafts: rest });
        }}
      />
    );
  }

  const draftEntries = Object.entries(drafts).sort((a, b) => b[1].updatedAt - a[1].updatedAt);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8 md:px-16">
      <header className="max-w-3xl">
        <Kicker>Capture</Kicker>
        <p className="mt-3 font-serif text-lg italic text-ink/70">
          Dump it here: brain dumps, pasted chat threads, things to remember, brand docs you already have. Then turn the pile into official registry assets.
        </p>
        <p className="mt-2 text-xs text-ink/50">Same pile as the Workspace tab, so notes added in either place show up in both.</p>
      </header>

      {uploadSuggestion && (
        <section className="mt-8 border-2 border-ink p-5" aria-label="Uploaded document">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Kicker>Uploaded</Kicker>
              <p className="mt-1 font-serif text-xl font-bold">{uploadSuggestion.note.title}</p>
              <p className="mt-1 text-sm text-ink/60">Is this already one of your brand assets? File it and it goes straight to review.</p>
            </div>
            <button onClick={() => setUploadSuggestion(null)} className="p-1 text-ink/40 hover:text-accent" aria-label="Dismiss">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {uploadSuggestion.matches.map((m) => (
              <button key={m.code} onClick={() => fileUpload(uploadSuggestion.note, m.code)} className={btnLine}>
                File as {DEFINITIONS_BY_CODE.get(m.code)?.name}
              </button>
            ))}
            <AssetPicker label="File as another asset…" onPick={(code) => fileUpload(uploadSuggestion.note, code)} />
            <button onClick={() => setUploadSuggestion(null)} className={cn(btn, 'text-ink/60 hover:text-accent')}>
              Keep as source material
            </button>
          </div>
        </section>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-label="The pile">
          <h2 className="font-serif text-2xl font-black uppercase tracking-tight">The pile</h2>
          <div className="mt-4 border border-ink/15 bg-white/60 p-4">
            <label className="sr-only" htmlFor="capture-text">Add to the pile</label>
            <textarea
              id="capture-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === 'Enter' && addNote()}
              rows={5}
              placeholder="Paste a chat thread, type a brain dump, jot what to remember…"
              className="w-full resize-y bg-transparent text-sm leading-relaxed focus:outline-none"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-3">
              <div className="flex gap-1" role="radiogroup" aria-label="What is it">
                {(['note', 'chat'] as const).map((s) => (
                  <button
                    key={s}
                    role="radio"
                    aria-checked={source === s}
                    onClick={() => setSource(s)}
                    className={cn('px-3 py-1 text-[10px] font-bold uppercase tracking-widest', source === s ? 'bg-ink text-paper' : 'text-ink/50 hover:text-ink')}
                  >
                    {SOURCE_LABEL[s]}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button onClick={() => fileRef.current?.click()} className={btnLine} disabled={uploading}>
                  {uploading ? <Loader2 className="h-3 w-3 animate-spin" /> : <FileUp className="h-3 w-3" />} Upload doc
                </button>
                <button onClick={addNote} className={btnDark} disabled={!text.trim()}>
                  <Plus className="h-3 w-3" /> Add
                </button>
              </div>
              <input
                ref={fileRef}
                type="file"
                multiple
                accept={UPLOAD_ACCEPT}
                className="hidden"
                onChange={(e) => {
                  onFiles(e.target.files);
                  e.target.value = '';
                }}
              />
            </div>
            <p className="mt-2 text-[11px] text-ink/40">Uploads: Word (.docx), PDF, Markdown, text, HTML, CSV.</p>
          </div>
          {error && <p className="mt-3 text-sm text-accent">{error}</p>}

          <div className="mt-4 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-ink/50">
            <span>{notes.length} in the pile{selected.size ? ` · ${selected.size} picked` : ''}</span>
            {selected.size > 0 && <button onClick={() => setSelected(new Set())} className="hover:text-accent">Clear picks</button>}
          </div>
          <ul className="mt-2 divide-y divide-ink/10 border-y border-ink/10">
            {notes.map((n) => (
              <li key={n.id} className="flex gap-3 px-1 py-3">
                <input
                  type="checkbox"
                  checked={selected.has(n.id)}
                  onChange={() => {
                    const next = new Set(selected);
                    next.has(n.id) ? next.delete(n.id) : next.add(n.id);
                    setSelected(next);
                  }}
                  aria-label={`Pick ${n.title ?? 'note'}`}
                  className="mt-1 accent-[#E11D48]"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-ink/40">
                    {SOURCE_LABEL[n.source ?? 'note']} · {new Date(n.createdAt).toLocaleDateString()}
                    {n.title && <span className="normal-case tracking-normal text-ink/60"> · {n.title}</span>}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-ink/75">{excerpt(n)}</p>
                </div>
                <button
                  onClick={() => window.confirm('Remove this from the pile?') && setNotes(notes.filter((x) => x.id !== n.id))}
                  className="self-start p-1 text-ink/20 hover:text-accent"
                  aria-label="Remove from the pile"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
            {notes.length === 0 && <li className="p-6 text-center font-serif italic text-ink/40">Nothing captured yet.</li>}
          </ul>
        </section>

        <section aria-label="What it can become">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-serif text-2xl font-black uppercase tracking-tight">What it can become</h2>
            <button onClick={runFind} className={btnDark} disabled={!notes.length || finding}>
              {finding ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
              {selected.size ? `Find assets in ${selected.size} picked` : 'Find assets in the pile'}
            </button>
          </div>
          {matches && !matchedByAi && (
            <p className="mt-3 text-[11px] text-ink/50">AI isn’t set up here, so these come from keyword matching. Add a GEMINI_API_KEY on the server for better matches and drafts.</p>
          )}
          <ul className="mt-4 divide-y divide-ink/10 border-y border-ink/10">
            {(matches ?? []).map((m) => {
              const def = DEFINITIONS_BY_CODE.get(m.code)!;
              const record = byCode.get(m.code);
              return (
                <li key={m.code} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-ink/40">
                        {m.code} · {HATS_BY_ID.get(hatFor(m.code))?.name}
                      </p>
                      <p className="mt-1 font-serif text-lg font-bold leading-tight">{def.name}</p>
                    </div>
                    {record && <StateChip state={record.approvalState} />}
                  </div>
                  <p className="mt-1 text-sm text-ink/60">{m.reason}</p>
                  <p className="mt-1 text-[11px] text-ink/40">
                    From {m.noteIds.map((id) => notes.find((n) => n.id === id)?.title ?? SOURCE_LABEL[notes.find((n) => n.id === id)?.source ?? 'note'].toLowerCase()).join(', ')}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => openDrafter(m.code, m.noteIds)} className={btnLine}>
                      {drafts[m.code] ? 'Open draft' : 'Draft it'}
                    </button>
                    {m.fit === 'complete' && m.noteIds[0] && (
                      <button onClick={() => fileUpload(notes.find((n) => n.id === m.noteIds[0])!, m.code)} className={btnLine}>
                        It already is this — file it
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
            {matches?.length === 0 && <li className="p-6 text-center text-sm italic text-ink/40">Nothing clear yet. Add more to the pile, or pick an asset below.</li>}
            {!matches && <li className="p-6 text-center text-sm italic text-ink/40">Run “Find assets” to see which registry assets the pile has material for.</li>}
          </ul>
          <div className="mt-4">
            <AssetPicker label="Or draft a specific asset…" onPick={(code) => openDrafter(code, [...selected])} />
          </div>

          <h3 className="mt-10 font-serif text-xl font-black uppercase tracking-tight">Drafts</h3>
          <ul className="mt-3 divide-y divide-ink/10 border-y border-ink/10">
            {draftEntries.map(([code, d]) => (
              <li key={code}>
                <a href={href({ name: 'project', projectId: project.id, tab: 'capture', sub: code })} className="flex items-center justify-between gap-3 px-1 py-3 hover:bg-white">
                  <span className="min-w-0">
                    <span className="mr-2 font-mono text-[11px] text-ink/40">{code}</span>
                    <span className="font-serif font-bold">{DEFINITIONS_BY_CODE.get(code)?.name}</span>
                    <span className="block text-[11px] text-ink/40">
                      {d.origin === 'uploaded' ? 'Uploaded' : d.origin === 'generated' ? 'Drafted from notes' : 'Written'} · {new Date(d.updatedAt).toLocaleDateString()}
                    </span>
                  </span>
                  {byCode.get(code) && <StateChip state={byCode.get(code)!.approvalState} />}
                </a>
              </li>
            ))}
            {draftEntries.length === 0 && <li className="p-4 text-sm italic text-ink/40">No drafts yet.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}

function AssetPicker({ label, onPick }: { label: string; onPick: (code: string) => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (s ? ASSET_DEFINITIONS.filter((d) => `${d.code} ${d.name} ${d.purpose}`.toLowerCase().includes(s)) : ASSET_DEFINITIONS).slice(0, 8);
  }, [q]);
  if (!open) return <button onClick={() => setOpen(true)} className={cn(btn, 'px-0 text-ink/60 hover:text-accent')}>{label}</button>;
  return (
    <div className="w-full max-w-md border border-ink/15 bg-paper p-3">
      <label className="relative block">
        <span className="sr-only">Search assets</span>
        <Search className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/30" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
          placeholder="Search the registry…"
          className="w-full border-b border-ink/20 bg-transparent py-2 pl-6 text-sm focus:border-accent focus:outline-none"
        />
      </label>
      <ul className="mt-2">
        {results.map((d) => (
          <li key={d.code}>
            <button onClick={() => { onPick(d.code); setOpen(false); }} className="flex w-full items-baseline gap-2 py-1.5 text-left text-sm hover:text-accent">
              <span className="font-mono text-[11px] text-ink/40">{d.code}</span> {d.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Drafter({
  project,
  def,
  record,
  notes,
  draft,
  initialSources,
  brand,
  onSave,
  onDelete,
}: {
  project: OrgProject;
  def: (typeof ASSET_DEFINITIONS)[number];
  record?: AssetRecord;
  notes: Note[];
  draft?: AssetDraft;
  initialSources: string[];
  brand: BrandContext;
  onSave: (d: Omit<AssetDraft, 'updatedAt'>, state?: 'concept' | 'in_review') => void;
  onDelete: () => void;
}) {
  const [sources, setSources] = useState<Set<string>>(new Set(initialSources.filter((id) => notes.some((n) => n.id === id))));
  const [body, setBody] = useState(draft?.body ?? '');
  const [gaps, setGaps] = useState<string[]>(draft?.gaps ?? []);
  const [origin, setOrigin] = useState<AssetDraft['origin']>(draft?.origin ?? 'written');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const picked = notes.filter((n) => sources.has(n.id));
  const dirty = body !== (draft?.body ?? '');
  const back = href({ name: 'project', projectId: project.id, tab: 'capture' });

  const generate = async () => {
    setBusy(true);
    setMessage('');
    try {
      const out = await aiDraft(def, picked, brand, body.trim() || undefined);
      setBody(out.body);
      setGaps(out.gaps);
      setOrigin('generated');
    } catch (e: any) {
      if (e instanceof NoAiError) {
        setBody(scaffoldDraft(def, picked));
        setOrigin('written');
        setMessage('AI isn’t set up on this server, so I laid out the asset with your notes under it to write from.');
      } else setMessage(e.message || 'Drafting failed.');
    }
    setBusy(false);
  };

  const save = (state?: 'concept' | 'in_review') => {
    onSave({ body, origin, sourceNoteIds: [...sources], gaps }, state);
    setMessage(state === 'in_review' ? 'Saved and marked ready for review.' : 'Draft saved.');
  };

  const download = () => {
    const blob = new Blob([body], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${project.prefix}-${def.code}-${def.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8 md:px-16">
      <a href={back} className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-ink/50 hover:text-accent">
        <ArrowLeft className="h-3 w-3" /> Back to the pile
      </a>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 pb-6">
        <div className="max-w-2xl">
          <Kicker>{project.prefix}-{def.code} · {HATS_BY_ID.get(hatFor(def.code))?.name}{isVisual(def) ? ' · production brief' : ''}</Kicker>
          <h2 className="mt-2 font-serif text-3xl font-black leading-tight tracking-tight">{def.name}</h2>
          <p className="mt-2 text-sm text-ink/60">{def.purpose}</p>
          {def.question && (
            <p className="mt-3 border-l-2 border-accent pl-3 font-serif text-lg italic leading-snug">{def.question}</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          {record && <StateChip state={record.approvalState} />}
          <a href={href({ name: 'project', projectId: project.id, tab: 'registry', assetCode: def.code })} className="text-[10px] font-bold uppercase tracking-widest text-ink/50 hover:text-accent">
            In the registry →
          </a>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside aria-label="Source notes">
          <Kicker>Source notes ({sources.size})</Kicker>
          <ul className="mt-3 max-h-[60vh] divide-y divide-ink/10 overflow-y-auto border-y border-ink/10">
            {notes.map((n) => (
              <li key={n.id}>
                <label className="flex cursor-pointer gap-2 px-1 py-2 text-sm">
                  <input
                    type="checkbox"
                    checked={sources.has(n.id)}
                    onChange={() => {
                      const next = new Set(sources);
                      next.has(n.id) ? next.delete(n.id) : next.add(n.id);
                      setSources(next);
                    }}
                    className="mt-1 accent-[#E11D48]"
                  />
                  <span className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-widest text-ink/40">{n.title ?? SOURCE_LABEL[n.source ?? 'note']}</span>
                    <span className="block text-ink/70">{excerpt(n, 110)}</span>
                  </span>
                </label>
              </li>
            ))}
            {notes.length === 0 && <li className="p-4 text-sm italic text-ink/40">The pile is empty.</li>}
          </ul>
          <button onClick={generate} disabled={busy || (!sources.size && !body.trim())} className={cn(btnDark, 'mt-4 w-full')}>
            {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
            {body.trim() ? 'Redraft from these notes' : 'Draft from these notes'}
          </button>
          {brand.voice && <p className="mt-2 text-[11px] text-ink/45">Drafts follow the {project.name} voice guide.</p>}
          {def.code === 'STR-014' && (
            <>
              <button
                onClick={() => {
                  const plan = assemblePlan(project.drafts ?? {});
                  setBody(plan.body);
                  setGaps(plan.missing.map((m) => `${m} is not written yet`));
                  setOrigin('written');
                }}
                className={cn(btnLine, 'mt-4 w-full')}
              >
                Assemble from the strategy pieces
              </button>
              <p className="mt-2 text-[11px] text-ink/45">Pulls in every strategy draft in order, with gaps marked.</p>
            </>
          )}
        </aside>

        <section aria-label="Draft">
          <label className="sr-only" htmlFor="draft-body">Draft</label>
          <textarea
            id="draft-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={22}
            placeholder={`Write the ${def.name.toLowerCase()} here, or pick notes and draft from them.`}
            className="w-full resize-y border border-ink/15 bg-white/60 p-4 font-mono text-[13px] leading-relaxed focus:border-accent focus:outline-none"
          />
          {gaps.length > 0 && (
            <div className="mt-4 border-l-2 border-accent pl-4">
              <Kicker>Still missing</Kicker>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-ink/70">
                {gaps.map((g) => <li key={g}>{g}</li>)}
              </ul>
            </div>
          )}
          {message && <p className="mt-3 text-sm text-ink/70">{message}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => save('concept')} disabled={!body.trim()} className={btnDark}>Save draft</button>
            <button onClick={() => save('in_review')} disabled={!body.trim()} className={btnLine}>Ready for review</button>
            <button onClick={download} disabled={!body.trim()} className={btnLine}>
              <Download className="h-3 w-3" /> Download .md
            </button>
            {draft && (
              <button
                onClick={() => {
                  if (window.confirm('Delete this draft? The registry status stays as it is.')) {
                    onDelete();
                    navigate({ name: 'project', projectId: project.id, tab: 'capture' });
                  }
                }}
                className={cn(btn, 'text-ink/50 hover:text-accent')}
              >
                Delete draft
              </button>
            )}
            {dirty && <span className="self-center text-[11px] text-ink/40">Unsaved changes</span>}
          </div>
          <p className="mt-3 text-[11px] text-ink/40">
            Saving marks the asset as a concept in the registry; “Ready for review” moves it to in review. Approval stays a human call in the registry.
          </p>
        </section>
      </div>
    </div>
  );
}
