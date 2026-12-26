import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '../lib/utils';
import {
  CATEGORIES,
  CATEGORIES_BY_CODE,
  DEFINITIONS_BY_CODE,
  type ApprovalState,
  type AssetRecord,
  type CategoryCode,
  type RegistryLayer,
  HATS,
  HATS_BY_ID,
  hatFor,
  type HatId,
} from '../registry';
import { href, navigate } from '../org/router';
import type { OverridePatch } from '../org/seed';
import type { OrgProject } from '../org/types';
import { AssetDetail } from './AssetDetail';
import { countStates, Kicker, STATE_LABELS, STATE_ORDER, StateBar, StateChip, startedCount } from './shared';

type Scope = 'active' | 'available' | 'all';

interface Props {
  project: OrgProject;
  records: AssetRecord[];
  assetCode?: string;
  onOverride: (projectId: string, code: string, patch: OverridePatch) => void;
  /** Docs viewable in this project's Docs tab. */
  docPaths: string[];
}

const selectClass =
  'w-full border-b border-ink/20 bg-transparent py-2 text-sm focus:border-accent focus:outline-none';

export function RegistryView({ project, records, assetCode, onOverride, docPaths }: Props) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryCode | ''>('');
  const [layer, setLayer] = useState<RegistryLayer | ''>('');
  const [state, setState] = useState<ApprovalState | ''>('');
  const [hat, setHat] = useState<HatId | ''>('');
  const [scope, setScope] = useState<Scope>(() => (records.some((r) => r.active) ? 'active' : 'all'));

  const activeCount = records.filter((r) => r.active).length;
  const selected = assetCode ? records.find((r) => r.definitionCode === assetCode) : undefined;

  const byCategory = useMemo(
    () =>
      CATEGORIES.map((c) => {
        const inCat = records.filter((r) => r.category === c.code);
        const active = inCat.filter((r) => r.active);
        return { category: c, total: inCat.length, active: active.length, counts: countStates(active) };
      }),
    [records],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((r) => {
      if (scope === 'active' && !r.active) return false;
      if (scope === 'available' && r.active) return false;
      if (category && r.category !== category) return false;
      if (layer && CATEGORIES_BY_CODE.get(r.category)?.layer !== layer) return false;
      if (state && r.approvalState !== state) return false;
      if (hat && hatFor(r.definitionCode) !== hat) return false;
      if (q) {
        const def = DEFINITIONS_BY_CODE.get(r.definitionCode);
        const hay = `${r.definitionCode} ${r.id} ${r.name} ${def?.group ?? ''} ${def?.purpose ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [records, query, category, layer, state, hat, scope]);

  const hasFilters = query || category || layer || state || hat;
  const closeDetail = () => navigate({ name: 'project', projectId: project.id, tab: 'registry' });

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8 md:px-16">
      <section aria-label="Progress by category">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <Kicker>Progress by category</Kicker>
          <span className="text-[10px] font-bold uppercase tracking-widest text-ink/50">
            {activeCount} active of {records.length} in the catalog
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-px border border-ink/10 bg-ink/10 sm:grid-cols-3 lg:grid-cols-6">
          {byCategory.map(({ category: c, active, counts }) => (
            <button
              key={c.code}
              onClick={() => setCategory(category === c.code ? '' : c.code)}
              aria-pressed={category === c.code}
              className={cn(
                'flex flex-col gap-2 p-3 text-left transition-colors',
                category === c.code ? 'bg-ink text-paper' : 'bg-paper hover:bg-white',
              )}
            >
              <span className="flex items-baseline justify-between gap-2 text-[10px] font-bold uppercase tracking-widest">
                <span className={category === c.code ? 'text-paper/60' : 'text-ink/40'}>{String(c.number).padStart(2, '0')} {c.code}</span>
                <span className="tabular-nums">{startedCount(counts)}/{active}</span>
              </span>
              <span className="line-clamp-2 min-h-[2.25rem] text-xs leading-tight">{c.name}</span>
              <StateBar counts={counts} className={cn('h-1.5', category === c.code && 'bg-paper/20')} />
            </button>
          ))}
        </div>
      </section>

      <section className="mt-10 grid gap-4 border-y border-ink/10 py-5 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(5,minmax(0,1fr))]" aria-label="Filters">
        <label className="relative block sm:col-span-2 lg:col-span-1">
          <span className="sr-only">Search assets</span>
          <Search className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/30" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name or code…"
            className={cn(selectClass, 'pl-6')}
          />
        </label>
        <label>
          <span className="sr-only">Show</span>
          <select value={scope} onChange={(e) => setScope(e.target.value as Scope)} className={selectClass}>
            <option value="active">Active ({activeCount})</option>
            <option value="available">Available to add ({records.length - activeCount})</option>
            <option value="all">All ({records.length})</option>
          </select>
        </label>
        <label>
          <span className="sr-only">Category</span>
          <select value={category} onChange={(e) => setCategory(e.target.value as CategoryCode | '')} className={selectClass}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.code} value={c.code}>{c.code} · {c.name}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Layer</span>
          <select value={layer} onChange={(e) => setLayer(e.target.value as RegistryLayer | '')} className={selectClass}>
            <option value="">All layers</option>
            <option value="foundation">Foundation</option>
            <option value="creative">Creative</option>
            <option value="applied">Applied</option>
          </select>
        </label>
        <label>
          <span className="sr-only">Who does it</span>
          <select value={hat} onChange={(e) => setHat(e.target.value as HatId | '')} className={selectClass}>
            <option value="">All hats</option>
            {HATS.map((h) => (
              <option key={h.id} value={h.id}>{h.name}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Approval state</span>
          <select value={state} onChange={(e) => setState(e.target.value as ApprovalState | '')} className={selectClass}>
            <option value="">All states</option>
            {STATE_ORDER.map((s) => (
              <option key={s} value={s}>{STATE_LABELS[s]}</option>
            ))}
          </select>
        </label>
      </section>

      <div className="mt-4 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-ink/50">
        <span>{filtered.length} asset{filtered.length === 1 ? '' : 's'}</span>
        {hasFilters && (
          <button
            onClick={() => { setQuery(''); setCategory(''); setLayer(''); setState(''); setHat(''); }}
            className="inline-flex items-center gap-1 hover:text-accent"
          >
            <X className="h-3 w-3" /> Clear filters
          </button>
        )}
      </div>

      <div className={cn('mt-2 grid gap-8', selected && 'lg:grid-cols-[minmax(0,1fr)_440px]')}>
        <ul className="min-w-0 divide-y divide-ink/10 border-y border-ink/10">
          {filtered.map((r) => (
            <li key={r.id}>
              <a
                href={href({ name: 'project', projectId: project.id, tab: 'registry', assetCode: r.definitionCode })}
                aria-current={selected?.id === r.id ? 'true' : undefined}
                className={cn(
                  'grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-1 px-2 py-3 transition-colors sm:grid-cols-[5rem_minmax(0,1fr)_8rem_3rem]',
                  selected?.id === r.id ? 'bg-ink/5' : 'hover:bg-white',
                  !r.active && 'text-ink/45',
                )}
              >
                <span className="font-mono text-[11px] tabular-nums text-ink/50">{r.definitionCode}</span>
                <span className="min-w-0">
                  <span className={cn('block truncate font-serif text-base', r.active && 'font-bold')}>{r.name}</span>
                  <span className="block truncate text-[11px] text-ink/40">
                    {CATEGORIES_BY_CODE.get(r.category)?.name}
                    {DEFINITIONS_BY_CODE.get(r.definitionCode)?.group ? ` · ${DEFINITIONS_BY_CODE.get(r.definitionCode)?.group}` : ''}
                    {` · ${HATS_BY_ID.get(hatFor(r.definitionCode))?.name}`}
                    {!r.active && ' · not active'}
                  </span>
                </span>
                <span className="col-start-2 sm:col-start-auto"><StateChip state={r.approvalState} /></span>
                <span className="hidden text-right font-mono text-[11px] text-ink/40 sm:block">v{r.version}</span>
              </a>
            </li>
          ))}
          {filtered.length === 0 && (
            <li className="p-10 text-center font-serif italic text-ink/40">
              {scope === 'active' && activeCount === 0
                ? 'No active assets yet. Switch to “Available to add” and activate what this project needs.'
                : 'Nothing matches these filters.'}
            </li>
          )}
        </ul>

        {selected && (
          <AssetDetail
            key={selected.id}
            project={project}
            record={selected}
            records={records}
            docPaths={docPaths}
            onClose={closeDetail}
            onOverride={(patch) => onOverride(project.id, selected.definitionCode, patch)}
          />
        )}
        {assetCode && !selected && (
          <p className="p-6 text-sm text-ink/60">No asset with code {assetCode}.</p>
        )}
      </div>
    </div>
  );
}
