import React, { useMemo, useState } from 'react';
import { cn } from '../lib/utils';
import { href } from '../org/router';
import type { OrgProject } from '../org/types';
import type { Doc } from '../docs/library';
import {
  HATS,
  HATS_BY_ID,
  KITS,
  KITS_BY_ID,
  kitRows,
  summarizeKit,
  type AssetRecord,
  type HatId,
  type KitId,
  type KitRow,
  type Readiness,
} from '../registry';
import { Kicker, StateChip } from './shared';

const READINESS_LABEL: Record<Readiness, string> = { ready: 'Ready', drafted: 'Drafted', missing: 'Missing' };
const READINESS_FILL: Record<Readiness, string> = { ready: 'bg-ink', drafted: 'bg-accent/50', missing: 'bg-ink/10' };

interface Props {
  project: OrgProject;
  records: AssetRecord[];
  docs: Doc[];
  kitId?: string;
}

/** Campaign folders found in the project's docs, with the two files every campaign needs. */
function campaignFolders(docs: Doc[]) {
  const folders = new Map<string, Doc[]>();
  for (const d of docs) {
    const m = d.path.match(/^(.*\/campaigns\/([^/]+))\//);
    if (m) folders.set(m[1], [...(folders.get(m[1]) ?? []), d]);
  }
  return [...folders.entries()].map(([dir, files]) => ({
    dir,
    name: dir.split('/').pop()!,
    readme: files.find((f) => f.path === `${dir}/README.md`),
    brief: files.find((f) => f.path !== `${dir}/README.md` && /brief|bible/i.test(f.path)),
  }));
}

export function ReadinessView({ project, records, docs, kitId }: Props) {
  const kit = KITS_BY_ID.get(kitId as KitId) ?? KITS[0];
  const [hat, setHat] = useState<HatId | null>(null);
  const summaries = useMemo(() => new Map(KITS.map((k) => [k.id, summarizeKit(kitRows(k, records))])), [records]);
  const rows = useMemo(() => kitRows(kit, records), [kit, records]);
  const summary = summaries.get(kit.id)!;
  const shown = hat ? rows.filter((r) => r.hat === hat) : rows;
  const campaigns = kit.id === 'campaign' ? campaignFolders(docs) : [];
  const registryLink = (code: string) => href({ name: 'project', projectId: project.id, tab: 'registry', assetCode: code });

  return (
    <div className="mx-auto max-w-[1400px] space-y-10 px-4 py-10 sm:px-8 md:px-16">
      <section>
        <Kicker>What kind of work?</Kicker>
        <ul className="mt-4 grid grid-cols-2 gap-px border border-ink/10 bg-ink/10 sm:grid-cols-3 lg:grid-cols-5">
          {KITS.map((k) => {
            const s = summaries.get(k.id)!;
            const total = s.ready + s.drafted + s.missing;
            return (
              <li key={k.id}>
                <a
                  href={href({ name: 'project', projectId: project.id, tab: 'readiness', sub: k.id })}
                  aria-current={k.id === kit.id ? 'page' : undefined}
                  className={cn('flex h-full flex-col gap-2 p-4', k.id === kit.id ? 'bg-ink text-paper' : 'bg-paper hover:bg-white')}
                >
                  <span className="font-serif text-lg font-bold leading-tight">{k.name}</span>
                  <span className={cn('text-[10px] font-bold uppercase tracking-widest', k.id === kit.id ? 'text-paper/60' : 'text-ink/40')}>
                    {s.ready + s.drafted}/{total} started
                    {s.blocking.length > 0 && ` · ${s.blocking.length} blocking`}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <h2 className="font-serif text-3xl font-black uppercase tracking-tight">{kit.name}</h2>
          <p className="mt-2 max-w-2xl font-serif text-lg text-ink/70">{kit.description}</p>
          <p className="mt-4 text-[11px] font-bold uppercase tracking-widest text-ink/50">
            {summary.ready} ready · {summary.drafted} drafted · {summary.missing} missing
          </p>
          {summary.blocking.length > 0 ? (
            <div className="mt-6 border-l-4 border-accent bg-white/60 p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-accent">Before you start, you’re missing</p>
              <ul className="mt-2 space-y-1 text-sm">
                {summary.blocking.map((r) => (
                  <li key={r.def.code}>
                    <a href={registryLink(r.def.code)} className="font-semibold hover:text-accent">{r.def.name}</a>
                    <span className="text-ink/50"> · {HATS_BY_ID.get(r.hat)!.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            kit.before.length > 0 && (
              <p className="mt-6 border-l-4 border-ink bg-white/60 p-4 text-sm">Everything this work leans on exists at least in draft. You can start.</p>
            )
          )}
        </div>

        <div>
          <Kicker>Who’s on the hook</Kicker>
          <ul className="mt-3 divide-y divide-ink/10 border-y border-ink/10">
            {HATS.map((h) => {
              const mine = rows.filter((r) => r.hat === h.id);
              if (!mine.length) return null;
              const open = mine.filter((r) => r.readiness !== 'ready').length;
              return (
                <li key={h.id}>
                  <button
                    onClick={() => setHat(hat === h.id ? null : h.id)}
                    aria-pressed={hat === h.id}
                    className={cn('flex w-full items-baseline justify-between gap-3 py-2 text-left text-sm', hat === h.id ? 'font-bold text-accent' : 'hover:text-accent')}
                  >
                    <span>{h.name}</span>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-ink/40">{open} open of {mine.length}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {hat && (
            <button onClick={() => setHat(null)} className="mt-2 text-[10px] font-bold uppercase tracking-widest text-ink/40 hover:text-accent">
              Show all hats
            </button>
          )}
        </div>
      </section>

      {(['before', 'produces'] as const).map((section) => {
        const list = shown.filter((r) => r.section === section);
        if (!list.length) return null;
        return (
          <section key={section}>
            <Kicker>{section === 'before' ? 'Before you start' : 'What this work makes'}</Kicker>
            <ul className="mt-3 divide-y divide-ink/10 border-y border-ink/10">
              {list.map((r) => <Row key={r.def.code} row={r} link={registryLink(r.def.code)} />)}
            </ul>
          </section>
        );
      })}

      {kit.id === 'campaign' && (
        <section>
          <Kicker>Campaign folders in the repo</Kicker>
          {campaigns.length ? (
            <ul className="mt-3 divide-y divide-ink/10 border-y border-ink/10">
              {campaigns.map((c) => (
                <li key={c.dir} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
                  <span className="font-serif text-lg font-bold">{c.name}</span>
                  <span className="flex gap-4 text-[10px] font-bold uppercase tracking-widest">
                    <FileCheck label="Index (README)" doc={c.readme} project={project} />
                    <FileCheck label="Brief" doc={c.brief} project={project} />
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-ink/50">No campaign folders yet. Each campaign gets <code>campaigns/&lt;name&gt;/</code> with a README and a brief.</p>
          )}
        </section>
      )}

      <section>
        <Kicker>The five hats</Kicker>
        <p className="mt-2 max-w-2xl text-sm text-ink/60">A small team wears these instead of hiring every specialist. Each specialist role folds into one hat.</p>
        <dl className="mt-4 grid gap-px border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:grid-cols-5">
          {HATS.map((h) => (
            <div key={h.id} className="bg-paper p-4">
              <dt className="font-serif text-lg font-bold leading-tight">{h.name}</dt>
              <dd className="mt-2 text-sm text-ink/70">{h.does}</dd>
              <dd className="mt-3 text-[10px] font-bold uppercase tracking-widest text-ink/40">{h.covers.join(' · ')}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

function Row({ row, link }: { row: KitRow; link: string }) {
  return (
    <li className="grid gap-x-6 gap-y-1 py-3 sm:grid-cols-[110px_minmax(0,1fr)_180px] sm:items-baseline">
      <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest">
        <span className={cn('inline-block h-2 w-2', READINESS_FILL[row.readiness])} />
        {READINESS_LABEL[row.readiness]}
      </span>
      <span className="min-w-0">
        <a href={link} className="font-semibold hover:text-accent">{row.def.name}</a>
        <span className="ml-2 font-mono text-[10px] text-ink/40">{row.def.code}</span>
        {row.item.optional && <span className="ml-2 text-[10px] font-bold uppercase tracking-widest text-ink/40">If needed</span>}
        {(row.item.why || row.record?.notes) && (
          <span className="block text-sm text-ink/60">{row.item.why ?? row.record?.notes}</span>
        )}
      </span>
      <span className="flex items-baseline justify-between gap-3 sm:block">
        <span className="text-[10px] font-bold uppercase tracking-widest text-ink/50">{HATS_BY_ID.get(row.hat)!.name}</span>
        {row.record && row.readiness !== 'missing' && <span className="sm:mt-1 sm:block"><StateChip state={row.record.approvalState} /></span>}
      </span>
    </li>
  );
}

function FileCheck({ label, doc, project }: { label: string; doc?: Doc; project: OrgProject }) {
  return doc ? (
    <a href={href({ name: 'project', projectId: project.id, tab: 'docs', sub: doc.path })} className="text-ink hover:text-accent">✓ {label}</a>
  ) : (
    <span className="text-accent">✗ {label}</span>
  );
}
