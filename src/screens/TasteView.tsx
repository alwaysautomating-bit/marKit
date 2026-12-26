import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { cn } from '../lib/utils';
import { href } from '../org/router';
import type { Doc } from '../docs/library';
import type { OrgProject } from '../org/types';
import { Kicker } from './shared';

interface Props {
  project: OrgProject;
  docs: Doc[];
}

const LAYERS = [
  ['Tokens', 'The values: fonts, colors, spacing.', 'tokens.json'],
  ['Rules', 'What must always or never happen.', 'brand-voice.md, guides'],
  ['Taste', 'Which choice fits which kind of piece, and why.', 'taste/'],
  ['Decisions', 'What was chosen, when, by whom, and what lost.', 'decisions/, rejections/'],
] as const;

const STATUS_STYLE: Record<string, string> = {
  accepted: 'bg-ink text-paper',
  proposed: 'border border-ink/30 text-ink/70',
  superseded: 'bg-ink/10 text-ink/45 line-through',
  rejected: 'bg-ink/10 text-ink/45',
};

const isEntry = (d: Doc, folder: string) => d.path.includes(`/${folder}/`) && !d.path.endsWith('/README.md');

function longDate(iso?: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso ?? '—';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

/** The next free id for a domain, e.g. BD-TYPE-002. */
function nextId(prefix: string, domain: string, decisions: Doc[]): string {
  const code = domain.toUpperCase().slice(0, 5);
  const used = decisions
    .map((d) => d.meta.id?.match(new RegExp(`^${prefix}-${code}-(\\d+)$`))?.[1])
    .filter(Boolean)
    .map(Number);
  return `${prefix}-${code}-${String((used.length ? Math.max(...used) : 0) + 1).padStart(3, '0')}`;
}

export function TasteView({ project, docs }: Props) {
  const docLink = (path: string) => href({ name: 'project', projectId: project.id, tab: 'docs', sub: path });
  const taste = docs.filter((d) => d.path.includes('/taste/'));
  const decisions = docs.filter((d) => isEntry(d, 'decisions')).sort((a, b) => (b.meta.date ?? '').localeCompare(a.meta.date ?? ''));
  const rejections = docs.filter((d) => isEntry(d, 'rejections')).sort((a, b) => (b.meta.date ?? '').localeCompare(a.meta.date ?? ''));
  const decisionById = new Map(decisions.map((d) => [d.meta.id, d]));
  const folderReadme = (folder: string) => docs.find((d) => d.path.endsWith(`/${folder}/README.md`));

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8 md:px-16">
      <section aria-label="How the taste library works">
        <Kicker>How the brand decides</Kicker>
        <p className="mt-3 max-w-2xl font-serif text-lg italic text-ink/70">
          Decisions get written down once, so nobody argues the same font twice.
        </p>
        <ol className="mt-6 grid border-l border-t border-ink/10 sm:grid-cols-2 lg:grid-cols-4">
          {LAYERS.map(([name, what, where], i) => (
            <li key={name} className="border-b border-r border-ink/10 p-5">
              <span className="text-[10px] font-bold uppercase tracking-widest text-ink/40">0{i + 1}</span>
              <p className="mt-1 font-serif text-xl font-black">{name}</p>
              <p className="mt-2 text-sm text-ink/60">{what}</p>
              <p className="mt-2 font-mono text-[10px] text-ink/40">{where}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12" aria-label="Taste">
        <h2 className="font-serif text-2xl font-black uppercase tracking-tight">Taste</h2>
        <ul className="mt-4 divide-y divide-ink/10 border-y border-ink/10">
          {taste.map((d) => (
            <li key={d.path}>
              <a href={docLink(d.path)} className="flex items-baseline justify-between gap-4 px-2 py-3 hover:bg-white">
                <span className="font-serif text-base font-bold">{d.title}</span>
                <span className="hidden font-mono text-[10px] text-ink/40 sm:inline">{d.path.split('/').slice(-2).join('/')}</span>
              </a>
            </li>
          ))}
          {taste.length === 0 && <li className="p-6 text-sm italic text-ink/40">No taste notes yet.</li>}
        </ul>
      </section>

      <section className="mt-12" aria-label="Decisions">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-serif text-2xl font-black uppercase tracking-tight">Decisions</h2>
          {folderReadme('decisions') && (
            <a href={docLink(folderReadme('decisions')!.path)} className="text-[10px] font-bold uppercase tracking-widest text-ink/50 hover:text-accent">
              How decisions work →
            </a>
          )}
        </div>
        <ul className="mt-4 divide-y divide-ink/10 border-y border-ink/10">
          {decisions.map((d) => (
            <li key={d.path}>
              <a href={docLink(d.path)} className="grid gap-x-6 gap-y-2 px-2 py-4 hover:bg-white md:grid-cols-[9rem_minmax(0,1fr)_minmax(0,1fr)]">
                <span>
                  <span className="block font-mono text-[11px] text-ink/50">{d.meta.id}</span>
                  <span className={cn('mt-1 inline-block px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest', STATUS_STYLE[d.meta.status ?? ''] ?? STATUS_STYLE.proposed)}>
                    {d.meta.status ?? 'proposed'}
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="block font-serif text-lg font-bold leading-tight">{d.meta.title ?? d.title}</span>
                  <span className="mt-1 block text-[11px] text-ink/45">
                    {longDate(d.meta.date)}{d.meta.decided_by ? ` · ${d.meta.decided_by}` : ''}{d.meta.domain ? ` · ${d.meta.domain}` : ''}
                  </span>
                </span>
                <span className="min-w-0 text-sm">
                  {d.meta.selected && <span className="block"><span className="text-ink/40">Chose </span>{d.meta.selected}</span>}
                  {d.meta.previous && <span className="block text-ink/50"><span className="text-ink/40">Over </span>{d.meta.previous}</span>}
                  {d.meta.reconsider_when && <span className="mt-1 block text-[11px] text-ink/45">Revisit when: {d.meta.reconsider_when}</span>}
                  {d.meta.implemented_in_tokens && <span className="mt-1 block text-[11px] text-ink/45">In tokens since {longDate(d.meta.implemented_in_tokens)}</span>}
                </span>
              </a>
            </li>
          ))}
          {decisions.length === 0 && <li className="p-6 text-sm italic text-ink/40">No decisions recorded yet.</li>}
        </ul>
        <NewDecision prefix={project.prefix} decisions={decisions} />
      </section>

      <section className="mt-12" aria-label="Rejections">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-serif text-2xl font-black uppercase tracking-tight">Rejected</h2>
          {folderReadme('rejections') && (
            <a href={docLink(folderReadme('rejections')!.path)} className="text-[10px] font-bold uppercase tracking-widest text-ink/50 hover:text-accent">
              About the archive →
            </a>
          )}
        </div>
        <ul className="mt-4 grid border-l border-t border-ink/10 md:grid-cols-2">
          {rejections.map((d) => {
            const decision = d.meta.decision ? decisionById.get(d.meta.decision) : undefined;
            return (
              <li key={d.path} className="border-b border-r border-ink/10">
                <a href={docLink(d.path)} className="flex h-full flex-col gap-2 p-5 hover:bg-white">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-ink/40">{longDate(d.meta.date)}</span>
                  <span className="font-serif text-lg font-bold leading-tight line-through decoration-accent/60">{d.meta.rejected ?? d.title}</span>
                  {d.meta.selected && <span className="text-sm">Lost to {d.meta.selected}</span>}
                  {d.meta.reason && <span className="text-sm text-ink/60">{d.meta.reason}</span>}
                  {decision && <span className="mt-auto pt-2 font-mono text-[10px] text-ink/40">See {decision.meta.id}</span>}
                </a>
              </li>
            );
          })}
          {rejections.length === 0 && <li className="border-b border-r border-ink/10 p-6 text-sm italic text-ink/40">Nothing rejected on record yet.</li>}
        </ul>
      </section>
    </div>
  );
}

function NewDecision({ prefix, decisions }: { prefix: string; decisions: Doc[] }) {
  const [domain, setDomain] = useState('typography');
  const [copied, setCopied] = useState(false);
  const id = nextId(prefix, domain || 'misc', decisions);
  const today = new Date().toISOString().slice(0, 10);
  const template = `---
id: ${id}
title:
domain: ${domain}
status: proposed
date: ${today}
decided_by:
previous:
selected:
source_of_truth:
scope:
reconsider_when:
supersedes: null
superseded_by: null
rejections: []
---

# ${id}:

## Why

## What changes
`;
  return (
    <details className="mt-4 border border-ink/10 p-4">
      <summary className="cursor-pointer text-[10px] font-bold uppercase tracking-widest text-ink/60 hover:text-accent">Start a new decision record</summary>
      <div className="mt-4 flex flex-wrap items-end gap-4">
        <label className="text-sm">
          <span className="block text-[10px] font-bold uppercase tracking-widest text-ink/40">Domain</span>
          <input
            value={domain}
            onChange={(e) => setDomain(e.target.value.toLowerCase().replace(/[^a-z]/g, ''))}
            className="mt-1 w-40 border-b border-ink/20 bg-transparent py-1 font-mono text-sm focus:border-accent focus:outline-none"
          />
        </label>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(template).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            });
          }}
          className="inline-flex items-center gap-2 border border-ink px-4 py-2 text-[10px] font-bold uppercase tracking-widest hover:bg-ink hover:text-paper"
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />} {copied ? 'Copied' : `Copy ${id}`}
        </button>
      </div>
      <p className="mt-3 text-xs text-ink/50">
        Save it as <span className="font-mono">decisions/{id}.md</span> in the brand folder. Accepted records are never edited: a change gets a new record that supersedes the old one.
      </p>
      <pre className="mt-3 overflow-x-auto bg-ink/5 p-3 font-mono text-[11px] leading-relaxed text-ink/70">{template}</pre>
    </details>
  );
}
