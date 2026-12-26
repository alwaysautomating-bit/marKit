import React, { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, Copy, Download, Plus, Search, Trash2 } from 'lucide-react';
import { cn } from '../lib/utils';
import {
  ASSET_DEFINITIONS,
  DEFINITIONS_BY_CODE,
  HATS_BY_ID,
  KITS_BY_ID,
  hatFor,
  readinessOf,
  type AssetRecord,
  type CategoryCode,
} from '../registry';
import { href, navigate } from '../org/router';
import { campaignsOf } from '../org/seed';
import type { Campaign, CampaignDeliverable, CampaignStatus, DeliverableStatus, OrgProject } from '../org/types';
import {
  DELIVERABLE_LABEL,
  DELIVERABLE_ORDER,
  SECTIONS,
  STATUS_LABEL,
  STATUS_ORDER,
  STRATEGY_PARTS,
  briefMarkdown,
  filledCount,
  missingSections,
  newCampaign,
  type Section,
} from '../campaigns/model';
import { Kicker, StateChip } from './shared';

interface Props {
  project: OrgProject;
  records: AssetRecord[];
  /** "" for the list, "<id>" or "<id>/<part>" for one campaign. */
  sub?: string;
  onUpdate: (projectId: string, updates: Partial<OrgProject>) => void;
}

type Part = 'strategy' | 'deliverables' | 'calendar' | 'results' | 'brief';
const PARTS: { id: Part; label: string }[] = [
  { id: 'strategy', label: 'Strategy' },
  { id: 'deliverables', label: 'Deliverables' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'results', label: 'Results' },
  { id: 'brief', label: 'Brief' },
];

/** Brand strategy a campaign stands on (the campaign kit's STR items). */
const BRAND_STRATEGY = (KITS_BY_ID.get('campaign')?.before ?? []).filter((i) => i.code.startsWith('STR-'));
/** Categories a campaign usually draws deliverables from. */
const DELIVERABLE_CATS: CategoryCode[] = ['CMP', 'SOC', 'WEB', 'EDT', 'SAL', 'MOT', 'PHY', 'PHO', 'GFX', 'CLR', 'TYP'];

const btn = 'inline-flex items-center justify-center gap-2 px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors disabled:opacity-30';
const btnDark = cn(btn, 'bg-ink text-paper hover:bg-accent');
const btnLine = cn(btn, 'border border-ink hover:bg-ink hover:text-paper');
const field = 'w-full border-b border-ink/20 bg-transparent py-1.5 text-sm focus:border-accent focus:outline-none';

const STATUS_STYLE: Record<CampaignStatus, string> = {
  planning: 'border border-ink/30 text-ink/70',
  producing: 'bg-accent text-paper',
  live: 'bg-ink text-paper',
  done: 'bg-ink/10 text-ink/50',
};

function StatusChip({ status }: { status: CampaignStatus }) {
  return <span className={cn('inline-block px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest', STATUS_STYLE[status])}>{STATUS_LABEL[status]}</span>;
}

function fmtDate(iso?: string) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

export function CampaignsView({ project, records, sub, onUpdate }: Props) {
  const campaigns = campaignsOf(project);
  const byCode = useMemo(() => new Map(records.map((r) => [r.definitionCode, r])), [records]);
  const [id, part] = (sub ?? '').split('/') as [string, Part | undefined];

  const save = (next: Campaign[]) => onUpdate(project.id, { campaigns: next });
  const update = (cid: string, patch: Partial<Campaign>) =>
    save(campaigns.map((c) => (c.id === cid ? { ...c, ...patch, updatedAt: Date.now() } : c)));

  const brandStrategy = BRAND_STRATEGY.map((it) => {
    const record = byCode.get(it.code);
    return { item: it, def: DEFINITIONS_BY_CODE.get(it.code)!, record, readiness: readinessOf(record?.approvalState ?? 'not_started') };
  });

  if (id) {
    const campaign = campaigns.find((c) => c.id === id);
    if (!campaign) return <p className="mx-auto max-w-[1400px] px-4 py-10 text-sm sm:px-8 md:px-16">No campaign called {id}.</p>;
    return (
      <CampaignPage
        key={campaign.id}
        project={project}
        campaign={campaign}
        part={PARTS.some((p) => p.id === part) ? part! : 'strategy'}
        byCode={byCode}
        onChange={(patch) => update(campaign.id, patch)}
        onDelete={() => {
          save(campaigns.filter((c) => c.id !== campaign.id));
          navigate({ name: 'project', projectId: project.id, tab: 'campaigns' });
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8 md:px-16">
      <header className="max-w-3xl">
        <Kicker>Campaigns</Kicker>
        <p className="mt-3 font-serif text-lg italic text-ink/70">
          Each campaign gets its own strategy, deliverables, calendar and results. The strategy has to be written before production starts.
        </p>
      </header>

      <section className="mt-8 border border-ink/15 p-5" aria-label="Brand strategy">
        <Kicker>What every campaign stands on</Kicker>
        <ul className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2">
          {brandStrategy.map(({ item, def, record, readiness }) => (
            <li key={item.code}>
              <a href={href({ name: 'project', projectId: project.id, tab: 'registry', assetCode: item.code })} className="flex items-center justify-between gap-3 text-sm hover:text-accent">
                <span>
                  <span className="mr-2 font-mono text-[11px] text-ink/40">{item.code}</span>
                  {def.name}
                  {readiness === 'missing' && !item.optional && <span className="ml-2 text-[10px] font-bold uppercase tracking-widest text-accent">Blocking</span>}
                </span>
                {record && <StateChip state={record.approvalState} />}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[11px] text-ink/45">Brand-level strategy, written once a year. Campaigns borrow audiences, channels, proof and targets from it.</p>
      </section>

      <ul className="mt-8 grid border-l border-t border-ink/10 md:grid-cols-2 xl:grid-cols-3">
        {campaigns.map((c) => {
          const { filled, required } = filledCount(c);
          const done = c.deliverables.filter((d) => d.status === 'done').length;
          return (
            <li key={c.id} className="border-b border-r border-ink/10">
              <a href={href({ name: 'project', projectId: project.id, tab: 'campaigns', sub: c.id })} className="flex h-full flex-col gap-4 p-6 hover:bg-white">
                <div className="flex items-start justify-between gap-3">
                  <span className="font-serif text-2xl font-black leading-tight">{c.name}</span>
                  <StatusChip status={c.status} />
                </div>
                <span className="text-[11px] text-ink/45">{c.start || c.end ? `${fmtDate(c.start) || '?'} – ${fmtDate(c.end) || '?'}` : 'Dates not set'}</span>
                <div className="mt-auto space-y-2 text-[10px] font-bold uppercase tracking-widest">
                  <div className="flex justify-between"><span>Strategy</span><span className="tabular-nums text-ink/60">{filled}/{required} sections</span></div>
                  <div className="h-1 bg-ink/10"><div className="h-1 bg-ink" style={{ width: `${(filled / required) * 100}%` }} /></div>
                  <div className="flex justify-between"><span>Deliverables</span><span className="tabular-nums text-ink/60">{done}/{c.deliverables.length} done</span></div>
                </div>
              </a>
            </li>
          );
        })}
        <NewCampaign
          onCreate={(name) => {
            const c = newCampaign(name, new Set(campaigns.map((x) => x.id)));
            save([...campaigns, c]);
            navigate({ name: 'project', projectId: project.id, tab: 'campaigns', sub: c.id });
          }}
        />
      </ul>
    </div>
  );
}

function NewCampaign({ onCreate }: { onCreate: (name: string) => void }) {
  const [name, setName] = useState('');
  return (
    <li className="border-b border-r border-ink/10">
      <form
        className="flex h-full flex-col gap-4 p-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) onCreate(name.trim());
          setName('');
        }}
      >
        <Kicker>New campaign</Kicker>
        <label className="sr-only" htmlFor="new-campaign">Campaign name</label>
        <input id="new-campaign" value={name} onChange={(e) => setName(e.target.value)} placeholder="Campaign name…" className="border-b border-ink/20 bg-transparent py-2 font-serif text-xl focus:border-accent focus:outline-none" />
        <button type="submit" disabled={!name.trim()} className={cn(btnDark, 'mt-auto')}>
          <Plus className="h-3 w-3" /> Create campaign
        </button>
      </form>
    </li>
  );
}

function CampaignPage({
  project,
  campaign,
  part,
  byCode,
  onChange,
  onDelete,
}: {
  project: OrgProject;
  campaign: Campaign;
  part: Part;
  byCode: Map<string, AssetRecord>;
  onChange: (patch: Partial<Campaign>) => void;
  onDelete: () => void;
}) {
  const missing = missingSections(campaign);
  const [name, setName] = useState(campaign.name);
  const link = (p: Part) => href({ name: 'project', projectId: project.id, tab: 'campaigns', sub: `${campaign.id}/${p}` });
  const setSection = (key: string, value: string) => onChange({ sections: { ...campaign.sections, [key]: value } });

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8 md:px-16">
      <a href={href({ name: 'project', projectId: project.id, tab: 'campaigns' })} className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-ink/50 hover:text-accent">
        <ArrowLeft className="h-3 w-3" /> All campaigns
      </a>

      <header className="mt-4 grid gap-6 border-b border-ink/10 pb-6 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <label className="sr-only" htmlFor="campaign-name">Campaign name</label>
          <input
            id="campaign-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => name.trim() && name !== campaign.name && onChange({ name: name.trim() })}
            className="w-full bg-transparent font-serif text-[clamp(1.75rem,4vw,3rem)] font-black leading-tight tracking-tight focus:outline-none"
          />
          <div className="mt-3 flex flex-wrap items-end gap-4">
            <label className="text-[10px] font-bold uppercase tracking-widest text-ink/40">
              Starts
              <input type="date" value={campaign.start ?? ''} onChange={(e) => onChange({ start: e.target.value || undefined })} className={cn(field, 'mt-1 block w-40 font-mono text-xs normal-case tracking-normal')} />
            </label>
            <label className="text-[10px] font-bold uppercase tracking-widest text-ink/40">
              Ends
              <input type="date" value={campaign.end ?? ''} onChange={(e) => onChange({ end: e.target.value || undefined })} className={cn(field, 'mt-1 block w-40 font-mono text-xs normal-case tracking-normal')} />
            </label>
            {campaign.folder && <span className="pb-2 font-mono text-[10px] text-ink/40">{campaign.folder}</span>}
          </div>
        </div>
        <div className="lg:w-80">
          <Kicker>Status</Kicker>
          <div className="mt-2 grid grid-cols-4 gap-1" role="radiogroup" aria-label="Campaign status">
            {STATUS_ORDER.map((s) => {
              const gated = s !== 'planning' && missing.length > 0 && campaign.status === 'planning';
              return (
                <button
                  key={s}
                  role="radio"
                  aria-checked={campaign.status === s}
                  disabled={gated}
                  onClick={() => onChange({ status: s })}
                  className={cn(
                    'border px-1 py-2 text-[9px] font-bold uppercase tracking-widest',
                    campaign.status === s ? 'border-ink bg-ink text-paper' : 'border-ink/15 hover:border-ink',
                    'disabled:cursor-not-allowed disabled:opacity-30',
                  )}
                >
                  {STATUS_LABEL[s]}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-ink/55">
            {missing.length
              ? `Production starts when the strategy is written. ${missing.length} required section${missing.length === 1 ? '' : 's'} to go.`
              : 'Strategy written. Ready to produce.'}
          </p>
        </div>
      </header>

      <nav className="mt-6 flex gap-6 overflow-x-auto border-b border-ink/10" aria-label="Campaign parts">
        {PARTS.map((p) => (
          <a
            key={p.id}
            href={link(p.id)}
            aria-current={part === p.id ? 'page' : undefined}
            className={cn('-mb-px whitespace-nowrap border-b-2 pb-2 text-[10px] font-bold uppercase tracking-[0.25em]', part === p.id ? 'border-accent text-ink' : 'border-transparent text-ink/40 hover:text-ink')}
          >
            {p.label}
            {p.id === 'strategy' && missing.length > 0 && <span className="ml-1 text-accent">·{missing.length}</span>}
            {p.id === 'deliverables' && <span className="ml-1 text-ink/40">{campaign.deliverables.length}</span>}
          </a>
        ))}
      </nav>

      <div className="mt-8">
        {part === 'strategy' && (
          <div className="space-y-10">
            {STRATEGY_PARTS.map((group) => (
              <section key={group} aria-label={group}>
                <h3 className="font-serif text-xl font-black uppercase tracking-tight">{group}</h3>
                <div className="mt-4 space-y-6">
                  {SECTIONS.filter((s) => s.part === group).map((s) => (
                    <SectionField key={s.key} section={s} value={campaign.sections[s.key] ?? ''} onSave={(v) => setSection(s.key, v)} project={project} byCode={byCode} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
        {part === 'deliverables' && <Deliverables project={project} campaign={campaign} byCode={byCode} onChange={(deliverables) => onChange({ deliverables })} />}
        {part === 'calendar' && <Calendar campaign={campaign} />}
        {part === 'results' && (
          <div className="max-w-3xl">
            <SectionField section={SECTIONS.find((s) => s.key === 'results_and_learnings')!} value={campaign.sections.results_and_learnings ?? ''} onSave={(v) => setSection('results_and_learnings', v)} project={project} byCode={byCode} rows={10} />
            <p className="mt-4 text-sm text-ink/60">
              Targets came from{' '}
              <a href={href({ name: 'project', projectId: project.id, tab: 'registry', assetCode: 'STR-013' })} className="underline hover:text-accent">the measurement framework</a>. What worked can go into the{' '}
              <a href={href({ name: 'project', projectId: project.id, tab: 'taste' })} className="underline hover:text-accent">taste library and decision log</a>.
            </p>
          </div>
        )}
        {part === 'brief' && <Brief project={project} campaign={campaign} />}
      </div>

      <div className="mt-16 border-t border-ink/10 pt-6">
        <button
          onClick={() => window.confirm(`Delete “${campaign.name}” from this browser?`) && onDelete()}
          className={cn(btn, 'px-0 text-ink/40 hover:text-accent')}
        >
          <Trash2 className="h-3 w-3" /> Delete campaign
        </button>
      </div>
    </div>
  );
}

function SectionField({
  section,
  value,
  onSave,
  project,
  byCode,
  rows = 3,
}: {
  section: Section;
  value: string;
  onSave: (v: string) => void;
  project: OrgProject;
  byCode: Map<string, AssetRecord>;
  rows?: number;
}) {
  const [text, setText] = useState(value);
  const source = section.source ? DEFINITIONS_BY_CODE.get(section.source) : undefined;
  const sourceDraft = section.source ? project.drafts?.[section.source]?.body : undefined;
  const sourceRecord = section.source ? byCode.get(section.source) : undefined;
  const empty = section.required && !text.trim();
  return (
    <div className="grid gap-x-8 gap-y-2 lg:grid-cols-[minmax(0,1fr)_300px]">
      <label className="block">
        <span className="flex items-baseline gap-2">
          <span className="font-serif text-base font-bold">{section.label}</span>
          {section.required && <span className={cn('text-[9px] font-bold uppercase tracking-widest', empty ? 'text-accent' : 'text-ink/30')}>Required</span>}
        </span>
        <span className="block text-[11px] text-ink/50">{section.prompt}</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => text !== value && onSave(text)}
          rows={Math.max(rows, Math.min(10, text.split('\n').length + 1))}
          className="mt-2 w-full resize-y border border-ink/15 bg-white/60 p-3 text-sm leading-relaxed focus:border-accent focus:outline-none"
        />
      </label>
      {source && (
        <aside className="text-[11px] text-ink/55 lg:pt-6">
          <span className="block text-[10px] font-bold uppercase tracking-widest text-ink/40">From the brand</span>
          <a href={href({ name: 'project', projectId: project.id, tab: 'registry', assetCode: source.code })} className="mt-1 flex items-center justify-between gap-2 hover:text-accent">
            <span><span className="font-mono text-ink/40">{source.code}</span> {source.name}</span>
            {sourceRecord && <StateChip state={sourceRecord.approvalState} />}
          </a>
          {sourceDraft ? (
            <p className="mt-1 line-clamp-4 whitespace-pre-line text-ink/60">{sourceDraft.replace(/^#+\s*/gm, '').slice(0, 320)}</p>
          ) : (
            <p className="mt-1 italic">No draft yet{sourceRecord?.sourceReferences.length ? '; see its source files in the registry' : ''}.</p>
          )}
        </aside>
      )}
    </div>
  );
}

function Deliverables({
  project,
  campaign,
  byCode,
  onChange,
}: {
  project: OrgProject;
  campaign: Campaign;
  byCode: Map<string, AssetRecord>;
  onChange: (d: CampaignDeliverable[]) => void;
}) {
  const [q, setQ] = useState('');
  const have = new Set(campaign.deliverables.map((d) => d.code));
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return ASSET_DEFINITIONS.filter((d) => DELIVERABLE_CATS.includes(d.category) && !have.has(d.code) && `${d.code} ${d.name} ${d.purpose}`.toLowerCase().includes(s)).slice(0, 8);
  }, [q, campaign.deliverables]);
  const kitSet = (KITS_BY_ID.get('campaign')?.produces ?? []).filter((i) => !i.optional && i.code !== 'CMP-017' && !have.has(i.code));
  const setOne = (code: string, patch: Partial<CampaignDeliverable>) => onChange(campaign.deliverables.map((d) => (d.code === code ? { ...d, ...patch } : d)));

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-ink/10 text-left text-[10px] font-bold uppercase tracking-widest text-ink/45">
              <th className="py-2 pr-4 font-bold">Asset</th>
              <th className="py-2 pr-4 font-bold">Who</th>
              <th className="py-2 pr-4 font-bold">Status</th>
              <th className="py-2 pr-4 font-bold">Due</th>
              <th className="py-2 pr-4 font-bold">Note</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {campaign.deliverables.map((d) => {
              const def = DEFINITIONS_BY_CODE.get(d.code);
              const brand = byCode.get(d.code);
              return (
                <tr key={d.code} className="border-b border-ink/10 align-top">
                  <td className="py-3 pr-4">
                    <a href={href({ name: 'project', projectId: project.id, tab: 'registry', assetCode: d.code })} className="hover:text-accent">
                      <span className="mr-2 font-mono text-[11px] text-ink/40">{d.code}</span>
                      <span className="font-serif font-bold">{def?.name ?? d.code}</span>
                    </a>
                    {brand && <span className="mt-1 block text-[10px] text-ink/40">Brand template: <StateChip state={brand.approvalState} /></span>}
                  </td>
                  <td className="py-3 pr-4 text-[11px] text-ink/60">{HATS_BY_ID.get(hatFor(d.code))?.name}</td>
                  <td className="py-3 pr-4">
                    <select value={d.status} onChange={(e) => setOne(d.code, { status: e.target.value as DeliverableStatus })} className={cn(field, 'w-28')} aria-label={`Status of ${def?.name}`}>
                      {DELIVERABLE_ORDER.map((s) => <option key={s} value={s}>{DELIVERABLE_LABEL[s]}</option>)}
                    </select>
                  </td>
                  <td className="py-3 pr-4">
                    <input type="date" value={d.due ?? ''} onChange={(e) => setOne(d.code, { due: e.target.value || undefined })} className={cn(field, 'w-36 font-mono text-xs')} aria-label={`Due date for ${def?.name}`} />
                  </td>
                  <td className="py-3 pr-4">
                    <input defaultValue={d.note ?? ''} onBlur={(e) => e.target.value !== (d.note ?? '') && setOne(d.code, { note: e.target.value || undefined })} className={field} aria-label={`Note for ${def?.name}`} />
                  </td>
                  <td className="py-3">
                    <button onClick={() => onChange(campaign.deliverables.filter((x) => x.code !== d.code))} className="p-1 text-ink/25 hover:text-accent" aria-label={`Remove ${def?.name}`}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
            {campaign.deliverables.length === 0 && (
              <tr><td colSpan={6} className="p-6 text-center italic text-ink/40">No deliverables yet. Add assets from the registry below.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div>
          <Kicker>Add from the registry</Kicker>
          <label className="relative mt-2 block">
            <span className="sr-only">Search assets</span>
            <Search className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/30" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Poster, carousel, landing page…" className={cn(field, 'pl-6')} />
          </label>
          <ul className="mt-2">
            {results.map((d) => (
              <li key={d.code}>
                <button onClick={() => { onChange([...campaign.deliverables, { code: d.code, status: 'todo' }]); setQ(''); }} className="flex w-full items-baseline gap-2 py-1.5 text-left text-sm hover:text-accent">
                  <Plus className="h-3 w-3 shrink-0 self-center text-ink/30" />
                  <span className="font-mono text-[11px] text-ink/40">{d.code}</span> {d.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
        {kitSet.length > 0 && (
          <div>
            <Kicker>The usual campaign set</Kicker>
            <p className="mt-2 text-xs text-ink/55">{kitSet.map((i) => DEFINITIONS_BY_CODE.get(i.code)?.name).join(', ')}.</p>
            <button onClick={() => onChange([...campaign.deliverables, ...kitSet.map((i) => ({ code: i.code, status: 'todo' as const }))])} className={cn(btnLine, 'mt-3')}>
              <Plus className="h-3 w-3" /> Add {kitSet.length}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Calendar({ campaign }: { campaign: Campaign }) {
  const today = new Date().toISOString().slice(0, 10);
  const dated = campaign.deliverables.filter((d) => d.due).sort((a, b) => a.due!.localeCompare(b.due!));
  const undated = campaign.deliverables.filter((d) => !d.due);
  const months = new Map<string, CampaignDeliverable[]>();
  for (const d of dated) {
    const m = d.due!.slice(0, 7);
    months.set(m, [...(months.get(m) ?? []), d]);
  }
  const monthName = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <p className="text-sm text-ink/60">
          {campaign.start || campaign.end ? `Runs ${fmtDate(campaign.start) || '?'} to ${fmtDate(campaign.end) || '?'}.` : 'Set start and end dates at the top.'} Set due dates on the Deliverables tab.
        </p>
        {[...months.entries()].map(([m, items]) => (
          <section key={m} className="mt-6">
            <h3 className="font-serif text-xl font-black uppercase tracking-tight">{monthName(m)}</h3>
            <ul className="mt-2 divide-y divide-ink/10 border-y border-ink/10">
              {items.map((d) => {
                const late = d.status !== 'done' && d.due! < today;
                return (
                  <li key={d.code} className="flex items-baseline justify-between gap-4 py-2 text-sm">
                    <span><span className="mr-3 font-mono text-[11px] text-ink/50">{fmtDate(d.due)}</span>{DEFINITIONS_BY_CODE.get(d.code)?.name}</span>
                    <span className={cn('text-[10px] font-bold uppercase tracking-widest', late ? 'text-accent' : 'text-ink/45')}>{late ? 'Late' : DELIVERABLE_LABEL[d.status]}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {dated.length === 0 && <p className="mt-6 italic text-ink/40">Nothing dated yet.</p>}
      </div>
      <aside>
        <Kicker>Phasing</Kicker>
        <p className="mt-2 whitespace-pre-line text-sm text-ink/70">{campaign.sections.channels_and_phasing?.trim() || 'Not written yet (Strategy → Channels and phasing).'}</p>
        {undated.length > 0 && (
          <>
            <Kicker className="mt-6">No date yet</Kicker>
            <ul className="mt-2 space-y-1 text-sm text-ink/60">{undated.map((d) => <li key={d.code}>{DEFINITIONS_BY_CODE.get(d.code)?.name}</li>)}</ul>
          </>
        )}
      </aside>
    </div>
  );
}

function Brief({ project, campaign }: { project: OrgProject; campaign: Campaign }) {
  const md = briefMarkdown(campaign, project.name);
  const [copied, setCopied] = useState(false);
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }));
    a.download = `${project.prefix}-${campaign.id}-brief.md`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap gap-2">
        <button onClick={download} className={btnLine}><Download className="h-3 w-3" /> Download .md</button>
        <button onClick={() => navigator.clipboard?.writeText(md).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })} className={btnLine}>
          <Copy className="h-3 w-3" /> {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <p className="mt-3 text-[11px] text-ink/45">Generated from the strategy (registry CMP-017). Edit the strategy, not this page; [TBD] marks what isn’t written.</p>
      <article className="prose-sm mt-6 border border-ink/15 bg-white/60 p-6 text-sm leading-relaxed [&_h1]:font-serif [&_h1]:text-2xl [&_h1]:font-black [&_h2]:mt-6 [&_h2]:font-serif [&_h2]:text-lg [&_h2]:font-bold [&_li]:ml-4 [&_li]:list-disc [&_p]:mt-3">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{md}</ReactMarkdown>
      </article>
    </div>
  );
}
