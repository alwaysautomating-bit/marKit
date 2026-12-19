import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CATEGORIES_BY_CODE, type AssetRecord, type RegistryLayer } from '../registry';
import { href } from '../org/router';
import { SEEDS } from '../org/seed';
import { docsFor } from '../docs/library';
import type { OrgProject } from '../org/types';
import { countStates, Kicker, StateBar, StateLegend, startedCount } from './shared';

const LAYERS: { layer: RegistryLayer; label: string; blurb: string }[] = [
  { layer: 'foundation', label: 'Foundation', blurb: 'Strategy, research and direction' },
  { layer: 'creative', label: 'Creative', blurb: 'Identity, color, type, imagery, systems' },
  { layer: 'applied', label: 'Applied', blurb: 'Web, social, campaigns, sales, print' },
];

interface Props {
  project: OrgProject;
  records: AssetRecord[];
  onUpdate: (projectId: string, updates: Partial<OrgProject>) => void;
  onResetOverrides: (projectId: string) => void;
}

export function ProjectOverview({ project, records, onUpdate, onResetOverrides }: Props) {
  const seed = project.seed ? SEEDS[project.seed] : undefined;
  const positioning = project.positioning ?? seed?.positioning ?? '';
  const lines = project.lines ?? seed?.lines ?? [];
  const active = records.filter((r) => r.active);
  const counts = countStates(active);
  const editCount = Object.keys(project.registryOverrides).length;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(positioning);

  return (
    <div className="mx-auto grid max-w-[1400px] gap-12 px-4 py-10 sm:px-8 md:px-16 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="min-w-0 space-y-12">
        <section>
          <div className="flex items-baseline justify-between gap-4">
            <Kicker>Positioning</Kicker>
            {!editing && (
              <button
                onClick={() => { setDraft(positioning); setEditing(true); }}
                className="text-[10px] font-bold uppercase tracking-widest text-ink/40 hover:text-accent"
              >
                Edit
              </button>
            )}
          </div>
          {editing ? (
            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                const value = draft.trim();
                onUpdate(project.id, { positioning: value && value !== seed?.positioning ? value : undefined });
                setEditing(false);
              }}
            >
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={4}
                className="w-full border border-ink/20 bg-white/60 p-4 font-serif text-xl leading-snug focus:border-accent focus:outline-none"
                aria-label="Positioning"
              />
              <div className="flex gap-2">
                <button type="submit" className="bg-ink px-5 py-2 text-[10px] font-bold uppercase tracking-widest text-paper hover:bg-accent">Save</button>
                <button type="button" onClick={() => setEditing(false)} className="px-5 py-2 text-[10px] font-bold uppercase tracking-widest text-ink/50 hover:text-ink">Cancel</button>
              </div>
            </form>
          ) : (
            <p className="mt-4 max-w-3xl font-serif text-2xl leading-snug md:text-3xl">
              {positioning || <span className="italic text-ink/35">No positioning yet. Add one, or start in the Workspace tab.</span>}
            </p>
          )}
        </section>

        {lines.length > 0 && (
          <section>
            <Kicker>Lines</Kicker>
            <dl className="mt-4 divide-y divide-ink/10 border-y border-ink/10">
              {lines.map((line) => (
                <div key={line.label} className="grid gap-1 py-4 sm:grid-cols-[180px_1fr] sm:gap-6">
                  <dt className="text-[10px] font-bold uppercase tracking-widest text-ink/50">{line.label}</dt>
                  <dd className="font-serif text-xl font-bold">{line.text}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {seed && (
          <section className="grid gap-10 md:grid-cols-2">
            <ListBlock title="Decisions made" items={seed.decisions} />
            <div className="space-y-10">
              <ListBlock title="In progress" items={seed.inProgress} />
              <ListBlock title="Open items" items={seed.openItems} accent />
            </div>
          </section>
        )}
      </div>

      <aside className="space-y-8 lg:border-l lg:border-ink/10 lg:pl-10">
        <section>
          <Kicker>Registry progress</Kicker>
          <p className="mt-3 font-serif text-5xl font-black tabular-nums">
            {startedCount(counts)}<span className="text-ink/25">/{active.length}</span>
          </p>
          <p className="text-[10px] font-bold uppercase tracking-widest text-ink/50">active assets started · {counts.approved} approved</p>
          <StateBar counts={counts} className="mt-4" />
          <StateLegend counts={counts} className="mt-3" />
        </section>

        <section className="space-y-5">
          <Kicker>By layer</Kicker>
          {LAYERS.map(({ layer, label, blurb }) => {
            const layerRecords = active.filter((r) => CATEGORIES_BY_CODE.get(r.category)?.layer === layer);
            const layerCounts = countStates(layerRecords);
            return (
              <div key={layer}>
                <div className="flex items-baseline justify-between">
                  <span className="font-serif text-lg font-bold">{label}</span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-ink/50 tabular-nums">
                    {startedCount(layerCounts)}/{layerRecords.length}
                  </span>
                </div>
                <p className="mb-2 text-xs text-ink/50">{blurb}</p>
                <StateBar counts={layerCounts} />
              </div>
            );
          })}
        </section>

        {seed && (
          <section>
            <Kicker>Key docs</Kicker>
            <ul className="mt-3 divide-y divide-ink/10 border-y border-ink/10">
              {docsFor(seed.docRoots, seed.docFiles)
                .filter((d) => d.group === 'Strategy & brand')
                .slice(0, 5)
                .map((d) => (
                  <li key={d.path}>
                    <a href={href({ name: 'project', projectId: project.id, tab: 'docs', sub: d.path })} className="block py-2 text-sm hover:text-accent">
                      {d.title}
                    </a>
                  </li>
                ))}
            </ul>
          </section>
        )}

        <a
          href={href({ name: 'project', projectId: project.id, tab: 'registry' })}
          className="flex items-center justify-between bg-ink px-6 py-4 text-[10px] font-bold uppercase tracking-[0.3em] text-paper hover:bg-accent"
        >
          Open registry <ArrowRight className="h-4 w-4" />
        </a>

        <section className="border-t border-ink/10 pt-6 text-sm text-ink/60">
          {seed ? (
            <p>Seeded from <code className="text-xs">{seed.sourceRoot}/</code> in the repo.</p>
          ) : (
            <p>Starter set: {project.starter ?? 'empty'}.</p>
          )}
          <p className="mt-2">
            {editCount ? `${editCount} asset${editCount === 1 ? '' : 's'} edited in this browser.` : 'No browser edits yet.'}
          </p>
          {editCount > 0 && (
            <button
              onClick={() => {
                if (window.confirm(`Reset ${editCount} registry edit${editCount === 1 ? '' : 's'} for ${project.name} back to the seed?`)) onResetOverrides(project.id);
              }}
              className="mt-3 text-[10px] font-bold uppercase tracking-widest text-ink/40 hover:text-accent"
            >
              Reset registry edits
            </button>
          )}
        </section>
      </aside>
    </div>
  );
}

function ListBlock({ title, items, accent }: { title: string; items: string[]; accent?: boolean }) {
  return (
    <div>
      <Kicker className={accent ? 'text-accent' : undefined}>{title}</Kicker>
      {items.length ? (
        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li key={item} className="border-l-2 border-ink/10 pl-4 text-sm leading-relaxed text-ink/80">{item}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm italic text-ink/40">None at the moment.</p>
      )}
    </div>
  );
}
