import React, { useMemo } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';
import {
  ASSET_DEFINITIONS,
  CATEGORIES,
  CATEGORIES_BY_CODE,
  DEFINITIONS_BY_CODE,
  type AssetCategory,
  type AssetRecord,
  type CategoryCode,
} from '../registry';
import { href } from '../org/router';
import type { OrgProject } from '../org/types';
import { countStates, Kicker, STATE_SVG_FILL, StateBar, StateChip, startedCount, type StateCounts } from './shared';

/* Layout: each category's column is its depth in the dependency chain. */
function computeLevels(): Map<CategoryCode, number> {
  const levels = new Map<CategoryCode, number>();
  const level = (code: CategoryCode): number => {
    const known = levels.get(code);
    if (known !== undefined) return known;
    const deps = CATEGORIES_BY_CODE.get(code)?.dependsOn ?? [];
    const value = deps.length ? 1 + Math.max(...deps.map(level)) : 0;
    levels.set(code, value);
    return value;
  };
  CATEGORIES.forEach((c) => level(c.code));
  return levels;
}

const LEVELS = computeLevels();
const COLUMNS = Math.max(...LEVELS.values()) + 1;
const NODE_W = 180;
const NODE_H = 64;
const COL_GAP = 64;
const ROW_GAP = 16;
const PAD = 8;

const columns: AssetCategory[][] = Array.from({ length: COLUMNS }, (_, i) =>
  CATEGORIES.filter((c) => LEVELS.get(c.code) === i),
);
const ROWS = Math.max(...columns.map((c) => c.length));
const WIDTH = PAD * 2 + COLUMNS * NODE_W + (COLUMNS - 1) * COL_GAP;
const HEIGHT = PAD * 2 + ROWS * NODE_H + (ROWS - 1) * ROW_GAP;

const POSITIONS = new Map<CategoryCode, { x: number; y: number }>();
columns.forEach((col, i) => {
  const colHeight = col.length * NODE_H + (col.length - 1) * ROW_GAP;
  const top = PAD + (HEIGHT - PAD * 2 - colHeight) / 2;
  col.forEach((c, j) => POSITIONS.set(c.code, { x: PAD + i * (NODE_W + COL_GAP), y: top + j * (NODE_H + ROW_GAP) }));
});

/** Every category upstream (or downstream) of `code`. */
function closure(code: CategoryCode, direction: 'up' | 'down'): Set<CategoryCode> {
  const out = new Set<CategoryCode>();
  const walk = (c: CategoryCode) => {
    const next =
      direction === 'up'
        ? CATEGORIES_BY_CODE.get(c)?.dependsOn ?? []
        : CATEGORIES.filter((x) => x.dependsOn.includes(c)).map((x) => x.code);
    next.forEach((n) => {
      if (!out.has(n)) {
        out.add(n);
        walk(n);
      }
    });
  };
  walk(code);
  return out;
}

interface Props {
  project: OrgProject;
  records: AssetRecord[];
  selected?: string;
}

export function DependencyMap({ project, records, selected }: Props) {
  const sel = selected && CATEGORIES_BY_CODE.has(selected as CategoryCode) ? (selected as CategoryCode) : undefined;
  const up = useMemo(() => (sel ? closure(sel, 'up') : new Set<CategoryCode>()), [sel]);
  const down = useMemo(() => (sel ? closure(sel, 'down') : new Set<CategoryCode>()), [sel]);

  const counts = useMemo(() => {
    const map = new Map<CategoryCode, { counts: StateCounts; active: number }>();
    CATEGORIES.forEach((c) => {
      const active = records.filter((r) => r.category === c.code && r.active);
      map.set(c.code, { counts: countStates(active), active: active.length });
    });
    return map;
  }, [records]);

  const link = (code?: CategoryCode) =>
    href({ name: 'project', projectId: project.id, tab: 'map', sub: code && code !== sel ? code : undefined });

  const edges = CATEGORIES.flatMap((c) => c.dependsOn.map((from) => ({ from, to: c.code })));

  const tone = (code: CategoryCode) => {
    if (!sel) return 'normal';
    if (code === sel) return 'selected';
    if (up.has(code)) return 'up';
    if (down.has(code)) return 'down';
    return 'dim';
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8 md:px-16">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <Kicker>Dependency map</Kicker>
          <p className="mt-2 max-w-2xl text-sm text-ink/60">
            Each category builds on the ones to its left. Pick one to see what it relies on and what changes downstream if it changes.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-[10px] font-bold uppercase tracking-widest text-ink/50">
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-4 border-2 border-ink bg-white" /> Selected</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-4 bg-ink/70" /> Upstream</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-4 bg-accent" /> Downstream</span>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto border border-ink/10 bg-white/50">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="group"
          aria-label="Category dependency map"
          className="block h-auto w-full min-w-[880px]"
        >
          {edges.map(({ from, to }) => {
            const a = POSITIONS.get(from)!;
            const b = POSITIONS.get(to)!;
            const x1 = a.x + NODE_W;
            const y1 = a.y + NODE_H / 2;
            const x2 = b.x;
            const y2 = b.y + NODE_H / 2;
            const mid = (x1 + x2) / 2;
            const onPath = sel && ((up.has(from) || from === sel) && (up.has(to) || to === sel)) ? 'up'
              : sel && ((down.has(to) || to === sel) && (down.has(from) || from === sel)) ? 'down' : undefined;
            return (
              <path
                key={`${from}-${to}`}
                d={`M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`}
                fill="none"
                className={cn(
                  onPath === 'up' ? 'stroke-ink/70' : onPath === 'down' ? 'stroke-accent' : sel ? 'stroke-ink/8' : 'stroke-ink/20',
                )}
                strokeWidth={onPath ? 2 : 1}
              />
            );
          })}
          {CATEGORIES.map((c) => {
            const p = POSITIONS.get(c.code)!;
            const t = tone(c.code);
            const info = counts.get(c.code)!;
            const started = startedCount(info.counts);
            return (
              <a key={c.code} href={link(c.code)} aria-label={`${c.name}: ${started} of ${info.active} active assets started`}>
                <g className={cn('transition-opacity', t === 'dim' && 'opacity-30')}>
                  <rect
                    x={p.x}
                    y={p.y}
                    width={NODE_W}
                    height={NODE_H}
                    className={cn(
                      t === 'selected' ? 'fill-white stroke-ink' : t === 'up' ? 'fill-ink/80 stroke-ink' : t === 'down' ? 'fill-accent stroke-accent' : 'fill-paper stroke-ink/20 hover:stroke-ink',
                    )}
                    strokeWidth={t === 'selected' ? 2 : 1}
                  />
                  <text x={p.x + 10} y={p.y + 18} className={cn('font-sans text-[9px] font-bold uppercase tracking-widest', t === 'up' || t === 'down' ? 'fill-paper/70' : 'fill-ink/40')}>
                    {String(c.number).padStart(2, '0')} {c.code}
                  </text>
                  <text x={p.x + NODE_W - 10} y={p.y + 18} textAnchor="end" className={cn('font-sans text-[9px] font-bold tabular-nums', t === 'up' || t === 'down' ? 'fill-paper' : 'fill-ink')}>
                    {started}/{info.active}
                  </text>
                  <text x={p.x + 10} y={p.y + 36} className={cn('font-serif text-[13px] font-bold', t === 'up' || t === 'down' ? 'fill-paper' : 'fill-ink')}>
                    {c.name.length > 24 ? c.name.slice(0, 23) + '…' : c.name}
                  </text>
                  <MiniBar x={p.x + 10} y={p.y + NODE_H - 14} width={NODE_W - 20} counts={info.counts} inverted={t === 'up' || t === 'down'} />
                </g>
              </a>
            );
          })}
        </svg>
      </div>

      {sel ? (
        <CategoryPanel project={project} records={records} code={sel} up={up} down={down} closeHref={link()} />
      ) : (
        <p className="mt-6 font-serif italic text-ink/50">Select a category to trace its dependencies.</p>
      )}
    </div>
  );
}

function MiniBar({ x, y, width, counts, inverted }: { x: number; y: number; width: number; counts: StateCounts; inverted: boolean }) {
  const order = ['approved', 'in_review', 'concept', 'not_started', 'deprecated'] as const;
  const total = order.reduce((s, k) => s + counts[k], 0);
  let cursor = x;
  return (
    <g>
      <rect x={x} y={y} width={width} height={4} className={inverted ? 'fill-paper/20' : 'fill-ink/5'} />
      {total > 0 &&
        order.map((k) => {
          if (!counts[k]) return null;
          const w = (counts[k] / total) * width;
          const el = (
            <rect key={k} x={cursor} y={y} width={w} height={4} className={inverted && k !== 'not_started' ? 'fill-paper' : STATE_SVG_FILL[k]} />
          );
          cursor += w;
          return el;
        })}
    </g>
  );
}

function CategoryPanel({
  project,
  records,
  code,
  up,
  down,
  closeHref,
}: {
  project: OrgProject;
  records: AssetRecord[];
  code: CategoryCode;
  up: Set<CategoryCode>;
  down: Set<CategoryCode>;
  closeHref: string;
}) {
  const category = CATEGORIES_BY_CODE.get(code)!;
  const inCat = records.filter((r) => r.category === code);
  const active = inCat.filter((r) => r.active);
  const counts = countStates(active);
  const assetLinks = ASSET_DEFINITIONS.filter(
    (d) => d.category === code && d.dependsOn?.length,
  );
  const catLink = (c: CategoryCode) => href({ name: 'project', projectId: project.id, tab: 'map', sub: c });
  const assetHref = (c: string) => href({ name: 'project', projectId: project.id, tab: 'registry', assetCode: c });
  const ordered = (set: Set<CategoryCode>) => CATEGORIES.filter((c) => set.has(c.code));

  return (
    <section className="mt-8 grid gap-10 border-t-2 border-ink pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" aria-label={`${category.name} details`}>
      <div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <Kicker>{String(category.number).padStart(2, '0')} {category.code} · {category.layer}</Kicker>
            <h2 className="mt-2 font-serif text-3xl font-black tracking-tight">{category.name}</h2>
          </div>
          <a href={closeHref} className="text-[10px] font-bold uppercase tracking-widest text-ink/40 hover:text-accent">Clear</a>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-ink/70">{category.description}</p>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <Kicker className="inline-flex items-center gap-1"><ArrowLeft className="h-3 w-3" /> Relies on</Kicker>
            <ul className="mt-2 space-y-1 text-sm">
              {ordered(up).map((c) => (
                <li key={c.code}><a href={catLink(c.code)} className="hover:text-accent"><span className="mr-2 font-mono text-[11px] text-ink/40">{c.code}</span>{c.name}</a></li>
              ))}
              {!up.size && <li className="text-ink/50">Nothing: it’s a starting point.</li>}
            </ul>
          </div>
          <div>
            <Kicker className="inline-flex items-center gap-1">Affects <ArrowRight className="h-3 w-3" /></Kicker>
            <ul className="mt-2 space-y-1 text-sm">
              {ordered(down).map((c) => (
                <li key={c.code}><a href={catLink(c.code)} className="hover:text-accent"><span className="mr-2 font-mono text-[11px] text-ink/40">{c.code}</span>{c.name}</a></li>
              ))}
              {!down.size && <li className="text-ink/50">Nothing downstream.</li>}
            </ul>
          </div>
        </div>
        {assetLinks.length > 0 && (
          <div className="mt-8">
            <Kicker>Asset-level links</Kicker>
            <ul className="mt-2 space-y-2 text-sm">
              {assetLinks.map((d) => (
                <li key={d.code}>
                  <a href={assetHref(d.code)} className="font-semibold hover:text-accent">{d.name}</a>
                  <span className="text-ink/50"> needs </span>
                  {d.dependsOn!.map((dep, i) => (
                    <React.Fragment key={dep}>
                      {i > 0 && ', '}
                      <a href={assetHref(dep)} className="hover:text-accent">{DEFINITIONS_BY_CODE.get(dep)?.name ?? dep}</a>
                    </React.Fragment>
                  ))}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div>
        <div className="flex items-baseline justify-between">
          <Kicker>{project.name}’s assets here</Kicker>
          <span className="text-[10px] font-bold uppercase tracking-widest text-ink/50">{startedCount(counts)}/{active.length} started</span>
        </div>
        <StateBar counts={counts} className="mt-3" />
        <ul className="mt-4 divide-y divide-ink/10 border-y border-ink/10">
          {active.map((r) => (
            <li key={r.id}>
              <a href={assetHref(r.definitionCode)} className="flex items-center justify-between gap-3 py-2 text-sm hover:text-accent">
                <span className="min-w-0 truncate"><span className="mr-2 font-mono text-[11px] text-ink/40">{r.definitionCode}</span>{r.name}</span>
                <StateChip state={r.approvalState} />
              </a>
            </li>
          ))}
          {!active.length && <li className="py-3 text-sm text-ink/50">None active. {inCat.length} available in the catalog.</li>}
        </ul>
      </div>
    </section>
  );
}
