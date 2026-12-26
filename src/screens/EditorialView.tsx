import React, { useState } from 'react';
import { ArrowLeft, Check, Plus, Trash2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { href, navigate } from '../org/router';
import type { EditorialMeta } from '../org/seed';
import type { OrgProject, Story, StoryBrief, StoryStatus } from '../org/types';
import { Kicker } from './shared';

export const BRIEF_FIELDS: { key: keyof StoryBrief; label: string; prompt: string }[] = [
  { key: 'audience', label: 'Audience', prompt: 'Who are we trying to reach?' },
  { key: 'currentBelief', label: 'Current belief', prompt: 'What do they believe today?' },
  { key: 'desiredBelief', label: 'Desired belief', prompt: 'What should they believe after reading?' },
  { key: 'desiredAction', label: 'Desired action', prompt: 'What would we like them to do next?' },
  { key: 'commercialConnection', label: 'Commercial connection', prompt: 'Which business objective or offering does this support? It can be indirect.' },
];

const STATUSES: { status: StoryStatus; label: string }[] = [
  { status: 'idea', label: 'Idea' },
  { status: 'briefed', label: 'Briefed' },
  { status: 'drafting', label: 'Drafting' },
  { status: 'published', label: 'Published' },
];

export function briefScore(brief: StoryBrief): number {
  return BRIEF_FIELDS.filter((f) => brief[f.key].trim()).length;
}

const newId = () => Math.random().toString(36).slice(2, 9);

interface Props {
  project: OrgProject;
  meta: EditorialMeta;
  storyId?: string;
  onChange: (stories: Story[]) => void;
}

export function EditorialView({ project, meta, storyId, onChange }: Props) {
  const stories = project.editorial ?? [];
  const story = storyId ? stories.find((s) => s.id === storyId) : undefined;
  const storyHref = (id?: string) => href({ name: 'project', projectId: project.id, tab: 'editorial', sub: id });

  const update = (id: string, patch: Partial<Story>) =>
    onChange(stories.map((s) => (s.id === id ? { ...s, ...patch, updatedAt: Date.now() } : s)));

  if (storyId && story) {
    return (
      <StoryEditor
        story={story}
        meta={meta}
        backHref={storyHref()}
        onUpdate={(patch) => update(story.id, patch)}
        onDelete={() => {
          onChange(stories.filter((s) => s.id !== story.id));
          navigate({ name: 'project', projectId: project.id, tab: 'editorial' });
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8 md:px-16">
      <section>
        <Kicker className="text-accent">North star</Kicker>
        <blockquote className="mt-4 max-w-4xl font-serif text-2xl leading-snug md:text-4xl">“{meta.northStar}”</blockquote>
        <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.3em]">{meta.closingLine}</p>
      </section>

      <section className="mt-12" aria-label="Reader journey">
        <Kicker>Reader journey</Kicker>
        <ol className="mt-4 grid border-l border-t border-ink/10 sm:grid-cols-5">
          {meta.journey.map((stage, i) => (
            <li key={stage.name} className="border-b border-r border-ink/10 p-4">
              <span className="text-[10px] font-bold uppercase tracking-widest text-ink/40">{i + 1} · {stage.name}</span>
              <p className="mt-2 font-serif text-lg font-bold leading-tight">{stage.thought}</p>
              <p className="mt-2 text-xs leading-relaxed text-ink/55">{stage.how}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12" aria-label="Stories">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-black uppercase tracking-tight md:text-3xl">Stories</h2>
            <p className="mt-1 text-sm text-ink/60">No piece moves past Idea until its five-field brief is complete.</p>
          </div>
          <NewStoryForm
            onCreate={(title) => {
              const now = Date.now();
              const s: Story = {
                id: newId(),
                title,
                pillar: '',
                stage: '',
                brief: { audience: '', currentBelief: '', desiredBelief: '', desiredAction: '', commercialConnection: '' },
                status: 'idea',
                createdAt: now,
                updatedAt: now,
              };
              onChange([s, ...stories]);
              navigate({ name: 'project', projectId: project.id, tab: 'editorial', sub: s.id });
            }}
          />
        </div>
        {storyId && !story && <p className="mt-4 text-sm text-accent">That story isn’t in this browser.</p>}
        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {STATUSES.map(({ status, label }) => {
            const inCol = stories.filter((s) => s.status === status);
            return (
              <div key={status}>
                <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.25em]">{label}</span>
                  <span className="text-[10px] font-bold tabular-nums text-ink/40">{inCol.length}</span>
                </div>
                <ul className="mt-3 space-y-2">
                  {inCol.map((s) => {
                    const score = briefScore(s.brief);
                    return (
                      <li key={s.id}>
                        <a href={storyHref(s.id)} className="block border border-ink/10 bg-white/50 p-4 transition-colors hover:border-ink">
                          <p className="font-serif text-lg font-bold leading-tight">{s.title}</p>
                          <p className="mt-1 text-xs text-ink/50">{[s.pillar, s.stage].filter(Boolean).join(' · ') || 'No pillar or stage yet'}</p>
                          <div className="mt-3 flex items-center gap-2">
                            <div className="flex gap-0.5" aria-hidden>
                              {BRIEF_FIELDS.map((f) => (
                                <span key={f.key} className={cn('h-1.5 w-4', s.brief[f.key].trim() ? 'bg-ink' : 'bg-ink/10')} />
                              ))}
                            </div>
                            <span className={cn('text-[10px] font-bold uppercase tracking-widest', score === 5 ? 'text-ink' : 'text-ink/40')}>
                              Brief {score}/5
                            </span>
                          </div>
                        </a>
                      </li>
                    );
                  })}
                  {!inCol.length && <li className="py-3 text-xs italic text-ink/35">Nothing here yet.</li>}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-12" aria-label="Pillars">
        <Kicker>Every story has a job</Kicker>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b-2 border-ink text-[10px] font-bold uppercase tracking-widest text-ink/60">
                <th className="py-2 pr-4">Editorial content</th>
                <th className="py-2 pr-4">Commercial purpose</th>
                <th className="py-2 text-right">Stories</th>
              </tr>
            </thead>
            <tbody>
              {meta.pillars.map((p) => (
                <tr key={p.name} className="border-b border-ink/10">
                  <td className="py-2.5 pr-4 font-serif font-bold">{p.name}</td>
                  <td className="py-2.5 pr-4 text-ink/70">{p.purpose}</td>
                  <td className="py-2.5 text-right tabular-nums text-ink/50">{stories.filter((s) => s.pillar === p.name).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function NewStoryForm({ onCreate }: { onCreate: (title: string) => void }) {
  const [title, setTitle] = useState('');
  return (
    <form
      className="flex w-full gap-2 sm:w-auto"
      onSubmit={(e) => {
        e.preventDefault();
        if (title.trim()) {
          onCreate(title.trim());
          setTitle('');
        }
      }}
    >
      <label className="sr-only" htmlFor="new-story">Story working title</label>
      <input
        id="new-story"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Working title…"
        className="min-w-0 flex-1 border-b border-ink/20 bg-transparent py-2 font-serif text-lg focus:border-accent focus:outline-none sm:w-72"
      />
      <button
        type="submit"
        disabled={!title.trim()}
        className="inline-flex items-center gap-2 bg-ink px-5 py-2 text-[10px] font-bold uppercase tracking-widest text-paper hover:bg-accent disabled:opacity-30 disabled:hover:bg-ink"
      >
        <Plus className="h-4 w-4" /> New story
      </button>
    </form>
  );
}

function StoryEditor({
  story,
  meta,
  backHref,
  onUpdate,
  onDelete,
}: {
  story: Story;
  meta: EditorialMeta;
  backHref: string;
  onUpdate: (patch: Partial<Story>) => void;
  onDelete: () => void;
}) {
  const score = briefScore(story.brief);
  const complete = score === BRIEF_FIELDS.length;
  const pillar = meta.pillars.find((p) => p.name === story.pillar);
  const stage = meta.journey.find((s) => s.name === story.stage);
  const field = 'w-full border border-ink/15 bg-white/60 p-3 text-sm leading-relaxed focus:border-accent focus:outline-none';

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-10 sm:px-8 md:px-16">
      <a href={backHref} className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-ink/50 hover:text-accent">
        <ArrowLeft className="h-3 w-3" /> All stories
      </a>
      <label className="mt-6 block">
        <span className="sr-only">Title</span>
        <input
          value={story.title}
          onChange={(e) => onUpdate({ title: e.target.value })}
          className="w-full border-b border-ink/20 bg-transparent pb-2 font-serif text-3xl font-black tracking-tight focus:border-accent focus:outline-none md:text-5xl"
        />
      </label>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <label className="block">
          <Kicker>Pillar</Kicker>
          <select value={story.pillar} onChange={(e) => onUpdate({ pillar: e.target.value })} className="mt-2 w-full border-b border-ink/20 bg-transparent py-2 text-sm focus:border-accent focus:outline-none">
            <option value="">Choose a pillar…</option>
            {meta.pillars.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
          </select>
          {pillar && <p className="mt-2 text-xs text-ink/55">Job: {pillar.purpose}</p>}
        </label>
        <label className="block">
          <Kicker>Reader journey stage</Kicker>
          <select value={story.stage} onChange={(e) => onUpdate({ stage: e.target.value })} className="mt-2 w-full border-b border-ink/20 bg-transparent py-2 text-sm focus:border-accent focus:outline-none">
            <option value="">Choose a stage…</option>
            {meta.journey.map((s) => <option key={s.name} value={s.name}>{s.name}: {s.thought}</option>)}
          </select>
          {stage && <p className="mt-2 text-xs text-ink/55">{stage.how}</p>}
        </label>
      </div>

      <section className="mt-10 border-t-2 border-ink pt-6" aria-label="Five-field brief">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-2xl font-black uppercase tracking-tight">The brief</h2>
          <span className={cn('text-[10px] font-bold uppercase tracking-widest', complete ? 'text-ink' : 'text-accent')}>
            {complete ? 'Complete' : `${score}/5 · required before drafting`}
          </span>
        </div>
        <div className="mt-6 space-y-6">
          {BRIEF_FIELDS.map((f, i) => (
            <label key={f.key} className="block">
              <span className="flex items-baseline gap-3">
                <span className="font-mono text-[11px] text-ink/40">{i + 1}</span>
                <span className="text-[11px] font-bold uppercase tracking-widest">{f.label}</span>
                {story.brief[f.key].trim() && <Check className="h-3.5 w-3.5 text-ink" aria-label="filled" />}
              </span>
              <span className="mt-1 block text-xs text-ink/50">{f.prompt}</span>
              <textarea
                value={story.brief[f.key]}
                onChange={(e) => onUpdate({ brief: { ...story.brief, [f.key]: e.target.value } })}
                rows={2}
                className={cn(field, 'mt-2')}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="mt-10 border-t border-ink/10 pt-6">
        <Kicker>Status</Kicker>
        <div className="mt-3 flex flex-wrap gap-1" role="radiogroup" aria-label="Status">
          {STATUSES.map(({ status, label }) => {
            const locked = status !== 'idea' && !complete;
            return (
              <button
                key={status}
                role="radio"
                aria-checked={story.status === status}
                disabled={locked}
                title={locked ? 'Complete the five-field brief first' : undefined}
                onClick={() => onUpdate({ status })}
                className={cn(
                  'border px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors',
                  story.status === status ? 'border-ink bg-ink text-paper' : 'border-ink/15 hover:border-ink',
                  locked && 'cursor-not-allowed opacity-30 hover:border-ink/15',
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
        {!complete && <p className="mt-2 text-xs text-ink/50">Briefed, Drafting and Published unlock once all five fields are filled.</p>}
      </section>

      <label className="mt-10 block border-t border-ink/10 pt-6">
        <Kicker>Notes</Kicker>
        <textarea
          value={story.notes ?? ''}
          onChange={(e) => onUpdate({ notes: e.target.value })}
          rows={5}
          placeholder="Angle, sources, links to drafts…"
          className={cn(field, 'mt-2')}
        />
      </label>

      <button
        onClick={() => window.confirm(`Delete “${story.title}”?`) && onDelete()}
        className="mt-8 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-ink/40 hover:text-accent"
      >
        <Trash2 className="h-3.5 w-3.5" /> Delete story
      </button>
    </div>
  );
}
