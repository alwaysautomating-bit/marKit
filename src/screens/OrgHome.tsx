import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, Download, FileText, Plus, Trash2, Upload } from 'lucide-react';
import { DOCS, DOCS_BY_PATH } from '../docs/library';
import { ASSET_DEFINITIONS, HATS, hatLoad, type HatLoad } from '../registry';
import { projectRecords, SEEDS } from '../org/seed';
import { href } from '../org/router';
import type { OrgProject, OrgState, StarterSet } from '../org/types';
import { countStates, Kicker, StateBar, StateLegend, startedCount } from './shared';

/** Docs that span the whole org. */
const SHARED_DOCS = [
  'brands/MARKETING_WORK_MAP.md',
  'brands/TASTE_LIBRARY.md',
  'brands/BRAND_ARCHITECTURE.md',
  'brands/blue-dot-technology/marketing-strategy-brief-2027.md',
  'brands/blue-dot-technology/campaign-platform.md',
  'brands/range-and-material/editorial-strategy.md',
];

const STARTER_LABELS: Record<StarterSet, string> = {
  launch: 'Launch-critical set',
  all: `Everything (${ASSET_DEFINITIONS.length} assets)`,
  empty: 'Empty: pick assets later',
};

interface Props {
  state: OrgState;
  onCreate: (name: string, starter: StarterSet) => void;
  onDelete: (projectId: string) => void;
  onExport: () => void;
  onImport: (file: File) => void;
}

export function OrgHome({ state, onCreate, onDelete, onExport, onImport }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [starter, setStarter] = useState<StarterSet>('launch');

  const summaries = useMemo(
    () =>
      state.projects.map((project) => {
        const records = projectRecords(project);
        const active = records.filter((r) => r.active);
        return { project, active: active.length, counts: countStates(active), load: active.length ? hatLoad(records) : undefined };
      }),
    [state.projects],
  );

  const totals = summaries.reduce(
    (acc, s) => ({
      active: acc.active + s.active,
      started: acc.started + startedCount(s.counts),
      approved: acc.approved + s.counts.approved,
    }),
    { active: 0, started: 0, approved: 0 },
  );

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8 md:px-16 md:py-16">
      <header className="border-b-2 border-ink pb-8">
        <Kicker className="text-accent">The organization</Kicker>
        <h1 className="mt-4 font-serif text-[clamp(2.75rem,9vw,7rem)] font-black uppercase leading-[0.85] tracking-tighter">
          {state.org.name}
          <span className="text-accent">.</span>
        </h1>
        <p className="mt-6 max-w-2xl font-serif text-lg italic text-ink/70 md:text-xl">
          The umbrella over all the work. Each project carries its own asset registry.
        </p>
      </header>

      <section className="grid grid-cols-2 border-b border-ink/10 md:grid-cols-4" aria-label="Org totals">
        {[
          ['Projects', state.projects.length],
          ['Active assets', totals.active],
          ['Started', totals.started],
          ['Approved', totals.approved],
        ].map(([label, value], i) => (
          <div key={label} className={`py-6 ${i % 2 ? 'pl-4 md:pl-6' : ''} ${i > 0 ? 'md:border-l md:border-ink/10 md:pl-6' : ''}`}>
            <Kicker>{label}</Kicker>
            <p className="mt-2 font-serif text-4xl font-black tabular-nums md:text-5xl">{value}</p>
          </div>
        ))}
      </section>

      <section className="mt-12" aria-label="Projects">
        <div className="flex items-end justify-between gap-4 pb-4">
          <h2 className="font-serif text-2xl font-black uppercase tracking-tight md:text-3xl">Projects</h2>
        </div>
        <div className="grid border-l border-t border-ink/10 md:grid-cols-2 xl:grid-cols-3">
          {summaries.map(({ project, active, counts }) => (
            <ProjectCard key={project.id} project={project} active={active} counts={counts} onDelete={onDelete} />
          ))}
          <form
            className="flex flex-col gap-4 border-b border-r border-ink/10 p-6 md:p-8"
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) return;
              onCreate(name.trim(), starter);
              setName('');
            }}
          >
            <Kicker>New project</Kicker>
            <label className="sr-only" htmlFor="new-project-name">Project name</label>
            <input
              id="new-project-name"
              name="projectName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Project name…"
              className="border-b border-ink/20 bg-transparent py-2 font-serif text-xl focus:border-accent focus:outline-none"
            />
            <fieldset className="space-y-2">
              <legend className="mb-2 text-[10px] font-bold uppercase tracking-widest text-ink/50">Starter set</legend>
              {(Object.keys(STARTER_LABELS) as StarterSet[]).map((key) => (
                <label key={key} className="flex cursor-pointer items-center gap-3 text-sm">
                  <input
                    type="radio"
                    name="starter"
                    value={key}
                    checked={starter === key}
                    onChange={() => setStarter(key)}
                    className="accent-[#E11D48]"
                  />
                  {STARTER_LABELS[key]}
                </label>
              ))}
            </fieldset>
            <button
              type="submit"
              disabled={!name.trim()}
              className="mt-auto inline-flex items-center justify-center gap-2 bg-ink px-6 py-3 text-[10px] font-bold uppercase tracking-[0.3em] text-paper transition-colors hover:bg-accent disabled:opacity-30 disabled:hover:bg-ink"
            >
              <Plus className="h-4 w-4" /> Create project
            </button>
          </form>
        </div>
      </section>

      <HatPanel rows={summaries.filter((s) => s.load).map((s) => ({ project: s.project, load: s.load! }))} />

      <section className="mt-12" aria-label="Library">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-4">
          <h2 className="font-serif text-2xl font-black uppercase tracking-tight md:text-3xl">Library</h2>
          <a href={href({ name: 'doc', path: DOCS[0]?.path ?? '' })} className="text-[10px] font-bold uppercase tracking-widest text-ink/50 hover:text-accent">
            All {DOCS.length} docs →
          </a>
        </div>
        <ul className="grid border-l border-t border-ink/10 sm:grid-cols-2 lg:grid-cols-4">
          {SHARED_DOCS.map((path) => DOCS_BY_PATH.get(path)).filter(Boolean).map((doc) => (
            <li key={doc!.path} className="border-b border-r border-ink/10">
              <a href={href({ name: 'doc', path: doc!.path })} className="flex h-full flex-col gap-2 p-5 hover:bg-white">
                <FileText className="h-4 w-4 text-ink/30" />
                <span className="font-serif text-lg font-bold leading-tight">{doc!.title}</span>
                <span className="break-all font-mono text-[10px] text-ink/40">{doc!.path}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 flex flex-col gap-4 border-t border-ink/10 pt-8 sm:flex-row sm:items-center sm:justify-between" aria-label="Backup">
        <div>
          <Kicker>Backup</Kicker>
          <p className="mt-2 max-w-xl text-sm text-ink/60">
            Everything is stored in this browser. Export a JSON file to back it up or move it to another browser.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onExport}
            className="inline-flex items-center gap-2 border border-ink px-5 py-3 text-[10px] font-bold uppercase tracking-widest transition-colors hover:bg-ink hover:text-paper"
          >
            <Download className="h-4 w-4" /> Export
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 border border-ink px-5 py-3 text-[10px] font-bold uppercase tracking-widest transition-colors hover:bg-ink hover:text-paper"
          >
            <Upload className="h-4 w-4" /> Import
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImport(file);
              e.target.value = '';
            }}
          />
        </div>
      </section>
    </div>
  );
}

function ProjectCard({
  project,
  active,
  counts,
  onDelete,
}: {
  project: OrgProject;
  active: number;
  counts: ReturnType<typeof countStates>;
  onDelete: (id: string) => void;
}) {
  const positioning = project.positioning ?? (project.seed ? SEEDS[project.seed].positioning : undefined);
  const started = startedCount(counts);
  return (
    <article className="group flex flex-col gap-5 border-b border-r border-ink/10 p-6 md:p-8">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <Kicker>{project.prefix} · {project.seed ? 'Brand' : 'Project'}</Kicker>
          <h3 className="mt-2 font-serif text-3xl font-black leading-none tracking-tight">
            <a href={href({ name: 'project', projectId: project.id, tab: 'overview' })} className="hover:text-accent">
              {project.name}
            </a>
          </h3>
        </div>
        <button
          onClick={() => {
            if (window.confirm(`Delete “${project.name}” and its notes and registry edits from this browser?`)) onDelete(project.id);
          }}
          className="p-1 text-ink/20 transition-colors hover:text-accent"
          aria-label={`Delete ${project.name}`}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      <p className="line-clamp-3 min-h-[3.75rem] text-sm leading-relaxed text-ink/60">
        {positioning || <span className="italic text-ink/35">No positioning yet.</span>}
      </p>
      <div className="space-y-3">
        <div className="flex items-baseline justify-between text-[10px] font-bold uppercase tracking-widest">
          <span>{active} active assets</span>
          <span className="text-ink/50">{active ? Math.round((started / active) * 100) : 0}% started</span>
        </div>
        <StateBar counts={counts} />
        <StateLegend counts={counts} />
      </div>
      <nav className="mt-auto flex flex-wrap gap-x-6 gap-y-2 border-t border-ink/10 pt-4 text-[10px] font-bold uppercase tracking-widest">
        <a className="inline-flex items-center gap-1 hover:text-accent" href={href({ name: 'project', projectId: project.id, tab: 'overview' })}>
          Overview <ArrowRight className="h-3 w-3" />
        </a>
        <a className="hover:text-accent" href={href({ name: 'project', projectId: project.id, tab: 'registry' })}>Registry</a>
        <a className="hover:text-accent" href={href({ name: 'project', projectId: project.id, tab: 'workspace' })}>
          Workspace{project.workspace.notes.length ? ` (${project.workspace.notes.length})` : ''}
        </a>
      </nav>
    </article>
  );
}

/** Who's on the hook: open and blocking work per hat, per project. */
function HatPanel({ rows }: { rows: { project: OrgProject; load: HatLoad[] }[] }) {
  if (!rows.length) return null;
  return (
    <section className="mt-12" aria-label="Work by hat">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4">
        <h2 className="font-serif text-2xl font-black uppercase tracking-tight md:text-3xl">Work by hat</h2>
        <a href={href({ name: 'doc', path: 'brands/MARKETING_WORK_MAP.md' })} className="text-[10px] font-bold uppercase tracking-widest text-ink/50 hover:text-accent">
          What each hat does →
        </a>
      </div>
      <p className="max-w-2xl pb-4 text-sm text-ink/60">
        Open work across the five kits, by who does it. <span className="font-bold text-accent">Blocking</span> means a required piece is missing before that kind of work can start.
      </p>
      <div className="overflow-x-auto border-t border-ink/10">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-ink/10 text-left text-[10px] font-bold uppercase tracking-widest text-ink/45">
              <th className="py-3 pr-4 font-bold">Hat</th>
              {rows.map(({ project }) => (
                <th key={project.id} className="py-3 pr-4 font-bold">
                  <a href={href({ name: 'project', projectId: project.id, tab: 'readiness' })} className="hover:text-accent">{project.name}</a>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {HATS.map((h) => (
              <tr key={h.id} className="border-b border-ink/10">
                <th scope="row" className="py-3 pr-4 text-left font-serif text-base font-bold">{h.name}</th>
                {rows.map(({ project, load }) => {
                  const l = load.find((x) => x.hat === h.id)!;
                  return (
                    <td key={project.id} className="py-3 pr-4 tabular-nums">
                      {l.open === 0 ? (
                        <span className="text-ink/35">Clear</span>
                      ) : (
                        <>
                          <span>{l.open} open</span>
                          {l.blocking > 0 && <span className="ml-2 text-[10px] font-bold uppercase tracking-widest text-accent">{l.blocking} blocking</span>}
                        </>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
