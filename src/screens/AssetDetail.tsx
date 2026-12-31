import React, { useState } from 'react';
import { X } from 'lucide-react';
import { cn } from '../lib/utils';
import {
  CATEGORIES_BY_CODE,
  DEFINITIONS_BY_CODE,
  findDependents,
  type ApprovalState,
  type AssetDefinition,
  type AssetRecord,
  HATS_BY_ID,
  hatFor,
  kitsFor,
} from '../registry';
import { href } from '../org/router';
import { DOCS_BY_PATH, IMAGES, resolvePath } from '../docs/library';
import { baseRecords, type OverridePatch } from '../org/seed';
import type { OrgProject } from '../org/types';
import { PhotoStrip } from '../photos/PhotoStrip';
import { Kicker, STATE_FILL, STATE_LABELS, StateChip } from './shared';

const EDITABLE_STATES: ApprovalState[] = ['not_started', 'concept', 'in_review', 'approved', 'deprecated'];

const APP_SUPPORT_LABELS = {
  generates: 'markitABLE generates this today',
  partial: 'markitABLE produces part of this',
  planned: 'Planned for markitABLE',
  none: 'Not yet in markitABLE',
} as const;

interface Props {
  project: OrgProject;
  record: AssetRecord;
  records: AssetRecord[];
  docPaths: string[];
  onClose: () => void;
  onOverride: (patch: OverridePatch) => void;
}

export function AssetDetail({ project, record, records, docPaths, onClose, onOverride }: Props) {
  const def = DEFINITIONS_BY_CODE.get(record.definitionCode);
  const category = CATEGORIES_BY_CODE.get(record.category);
  const seed = baseRecords(project).find((r) => r.definitionCode === record.definitionCode);
  const override = project.registryOverrides[record.definitionCode];
  const [version, setVersion] = useState(record.version);
  const [notes, setNotes] = useState(record.notes ?? '');
  const [showAllUsedBy, setShowAllUsedBy] = useState(false);
  /** Strategy pieces need a written answer (a draft) before approval. */
  const needsAnswer = !!def?.question && !project.drafts?.[record.definitionCode]?.body.trim();

  const byCode = new Map(records.map((r) => [r.definitionCode, r]));
  const dependsOn = (def?.dependsOn ?? []).map((c) => DEFINITIONS_BY_CODE.get(c)).filter(Boolean) as AssetDefinition[];
  const { direct, byCategory } = findDependents(record.definitionCode);
  const usedByCategory = byCategory.filter((d) => byCode.get(d.code)?.active);

  const assetLink = (d: AssetDefinition) => {
    const r = byCode.get(d.code);
    return (
      <li key={d.code}>
        <a
          href={href({ name: 'project', projectId: project.id, tab: 'registry', assetCode: d.code })}
          className="flex items-center justify-between gap-3 py-1.5 text-sm hover:text-accent"
        >
          <span className="min-w-0 truncate">
            <span className="mr-2 font-mono text-[11px] text-ink/40">{d.code}</span>
            {d.name}
          </span>
          {r && <span className={cn('h-2 w-2 shrink-0', STATE_FILL[r.approvalState], !r.active && 'opacity-30')} title={STATE_LABELS[r.approvalState]} />}
        </a>
      </li>
    );
  };

  return (
    <aside
      aria-label={`${record.name} details`}
      className="fixed inset-0 z-[60] overflow-y-auto bg-paper p-6 pt-5 lg:sticky lg:inset-auto lg:top-6 lg:z-auto lg:max-h-[calc(100vh-7rem)] lg:self-start lg:border lg:border-ink/15 lg:bg-white/60 lg:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <Kicker>{record.id} · {category?.name}</Kicker>
          <h2 className="mt-2 font-serif text-3xl font-black leading-tight tracking-tight">{record.name}</h2>
        </div>
        <button onClick={onClose} className="-mr-2 p-2 text-ink/40 hover:text-accent" aria-label="Close details">
          <X className="h-5 w-5" />
        </button>
      </div>

      {def?.purpose && <p className="mt-4 text-sm leading-relaxed text-ink/70">{def.purpose}</p>}
      {def?.question && (
        <p className="mt-3 border-l-2 border-accent pl-3 font-serif text-base italic leading-snug">{def.question}</p>
      )}

      <section className="mt-6 space-y-4 border-t border-ink/10 pt-6">
        <div className="flex items-center justify-between">
          <Kicker>Active for {project.name}</Kicker>
          <button
            role="switch"
            aria-checked={record.active}
            aria-label={`Active for ${project.name}`}
            onClick={() => onOverride({ active: !record.active })}
            className={cn('relative h-6 w-11 rounded-full transition-colors', record.active ? 'bg-ink' : 'bg-ink/15')}
          >
            <span className={cn('absolute top-1 h-4 w-4 rounded-full bg-paper transition-all', record.active ? 'left-6' : 'left-1')} />
          </button>
        </div>

        <div>
          <Kicker>Approval state</Kicker>
          <div className="mt-3 grid grid-cols-2 gap-1 sm:grid-cols-3" role="radiogroup" aria-label="Approval state">
            {EDITABLE_STATES.map((s) => (
              <button
                key={s}
                role="radio"
                aria-checked={record.approvalState === s}
                disabled={s === 'approved' && needsAnswer && record.approvalState !== 'approved'}
                title={s === 'approved' && needsAnswer ? 'Write the answer before approving' : undefined}
                onClick={() => onOverride({ approvalState: s })}
                className={cn(
                  'flex items-center gap-2 border px-3 py-2 text-left text-[10px] font-bold uppercase tracking-widest transition-colors',
                  record.approvalState === s ? 'border-ink bg-ink text-paper' : 'border-ink/15 hover:border-ink',
                  'disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-ink/15',
                )}
              >
                <span className={cn('h-2 w-2 shrink-0', STATE_FILL[s], record.approvalState === s && s === 'approved' && 'bg-paper')} />
                {STATE_LABELS[s]}
              </button>
            ))}
          </div>
          {needsAnswer && (
            <p className="mt-2 text-[11px] text-ink/55">
              Can’t be approved until the answer is written.{' '}
              <a href={href({ name: 'project', projectId: project.id, tab: 'capture', sub: record.definitionCode })} className="underline hover:text-accent">
                Write it
              </a>
            </p>
          )}
        </div>

        <label className="block">
          <Kicker>Version</Kicker>
          <input
            value={version}
            onChange={(e) => setVersion(e.target.value)}
            onBlur={() => version.trim() && version !== record.version && onOverride({ version: version.trim() })}
            className="mt-2 w-24 border-b border-ink/20 bg-transparent py-1 font-mono text-sm focus:border-accent focus:outline-none"
          />
        </label>

        <label className="block">
          <Kicker>Notes</Kicker>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={() => notes !== (record.notes ?? '') && onOverride({ notes })}
            rows={3}
            placeholder="Add a note…"
            className="mt-2 w-full border border-ink/15 bg-transparent p-3 text-sm leading-relaxed focus:border-accent focus:outline-none"
          />
        </label>

        {override && seed && (
          <p className="text-[11px] text-ink/50">
            Edited in this browser. Repo seed: <StateChip state={seed.approvalState} />, {seed.active ? 'active' : 'not active'}, v{seed.version}.
          </p>
        )}
      </section>

      <section className="mt-6 border-t border-ink/10 pt-6">
        <div className="flex items-baseline justify-between gap-3">
          <Kicker>Draft</Kicker>
          <a
            href={href({ name: 'project', projectId: project.id, tab: 'capture', sub: record.definitionCode })}
            className="text-[10px] font-bold uppercase tracking-widest text-ink/50 hover:text-accent"
          >
            {project.drafts?.[record.definitionCode] ? 'Open draft →' : 'Draft from capture →'}
          </a>
        </div>
        {project.drafts?.[record.definitionCode] ? (
          <>
            <p className="mt-2 text-[11px] text-ink/45">
              {{ uploaded: 'Uploaded document', generated: 'Drafted from notes', written: 'Written here' }[project.drafts[record.definitionCode].origin]} · updated{' '}
              {new Date(project.drafts[record.definitionCode].updatedAt).toLocaleDateString()}
            </p>
            <p className="mt-2 line-clamp-6 whitespace-pre-line text-sm leading-relaxed text-ink/70">
              {project.drafts[record.definitionCode].body.replace(/^#+\s*/gm, '').slice(0, 600)}
            </p>
          </>
        ) : (
          <p className="mt-2 text-xs text-ink/50">No draft yet. Turn notes from the capture pile into this asset, or upload one you already have.</p>
        )}
      </section>

      <section className="mt-6 border-t border-ink/10 pt-6">
        <Kicker>Who does it</Kicker>
        {(() => {
          const h = HATS_BY_ID.get(hatFor(record.definitionCode))!;
          return (
            <>
              <p className="mt-2 font-serif text-base font-bold">{h.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-ink/60">{h.does}</p>
              <p className="mt-1 text-[11px] text-ink/40">On a bigger team: {h.covers.join(', ')}.</p>
            </>
          );
        })()}
        {kitsFor(record.definitionCode).length > 0 && (
          <>
            <Kicker className="mt-5 block">Needed for</Kicker>
            <ul className="mt-2 space-y-1">
              {kitsFor(record.definitionCode).map(({ kit, section, optional }) => (
                <li key={kit.id + section}>
                  <a
                    href={href({ name: 'project', projectId: project.id, tab: 'readiness', sub: kit.id })}
                    className="flex items-baseline justify-between gap-3 text-sm hover:text-accent"
                  >
                    <span>{kit.name}</span>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-ink/45">
                      {section === 'before' ? (optional ? 'Helps before' : 'Needed before') : optional ? 'Sometimes makes' : 'Makes'}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {record.sourceReferences.length > 0 && (
        <section className="mt-6 border-t border-ink/10 pt-6">
          <Kicker>Source files</Kicker>
          <ul className="mt-3 space-y-2">
            {record.sourceReferences.map((s) => {
              const path = resolvePath('x', s); // normalise "a/../b"
              const docHref = DOCS_BY_PATH.has(path)
                ? docPaths.includes(path)
                  ? href({ name: 'project', projectId: project.id, tab: 'docs', sub: path })
                  : href({ name: 'doc', path })
                : undefined;
              const image = IMAGES.get(path);
              const label = DOCS_BY_PATH.get(path)?.title;
              return (
                <li key={s} className="break-all text-[11px]">
                  {docHref ? (
                    <a href={docHref} className="group block hover:text-accent">
                      <span className="block font-serif text-sm font-bold text-ink group-hover:text-accent">{label}</span>
                      <span className="font-mono text-ink/50">{path}</span>
                    </a>
                  ) : image ? (
                    <a href={image} target="_blank" rel="noreferrer" className="font-mono text-ink/70 underline decoration-ink/20 hover:text-accent">{path}</a>
                  ) : (
                    <span className="font-mono text-ink/70">{path}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="mt-6 border-t border-ink/10 pt-6">
        <Kicker>Photos</Kicker>
        <p className="mt-1 text-[11px] text-ink/45">Stored in the cloud: they show on any device and in apps that read the registry.</p>
        <div className="mt-3"><PhotoStrip project={project.id} tag={`asset/${record.definitionCode}`} label="Photos" /></div>
      </section>

      <section className="mt-6 grid grid-cols-2 gap-4 border-t border-ink/10 pt-6 text-sm">
        <div>
          <Kicker>Variants</Kicker>
          <p className="mt-2 text-ink/70">{record.requiredVariants.join(', ') || '—'}</p>
        </div>
        <div>
          <Kicker>Formats</Kicker>
          <p className="mt-2 text-ink/70">{record.requiredFormats.join(', ') || '—'}</p>
        </div>
        <div>
          <Kicker>Usage rights</Kicker>
          <p className="mt-2 text-ink/70">{record.usageRights.replace(/_/g, ' ')}</p>
        </div>
        <div>
          <Kicker>In the app</Kicker>
          <p className="mt-2 text-ink/70">{def ? APP_SUPPORT_LABELS[def.appSupport] : '—'}</p>
        </div>
      </section>

      <section className="mt-6 border-t border-ink/10 pt-6">
        <Kicker>Depends on</Kicker>
        {dependsOn.length > 0 && <ul className="mt-2">{dependsOn.map(assetLink)}</ul>}
        <p className="mt-2 text-xs text-ink/50">
          {category?.dependsOn.length
            ? `Plus everything in: ${category.dependsOn.map((c) => CATEGORIES_BY_CODE.get(c)?.name).join(', ')}.`
            : 'Nothing upstream: this is a starting point.'}
        </p>
      </section>

      <section className="mt-6 border-t border-ink/10 pt-6">
        <Kicker>Used by</Kicker>
        {direct.length > 0 ? <ul className="mt-2">{direct.map(assetLink)}</ul> : <p className="mt-2 text-xs text-ink/50">No direct dependents.</p>}
        {usedByCategory.length > 0 && (
          <div className="mt-3">
            <p className="text-xs text-ink/50">
              {usedByCategory.length} active asset{usedByCategory.length === 1 ? '' : 's'} in downstream categories build on this.
            </p>
            {showAllUsedBy ? (
              <ul className="mt-2">{usedByCategory.map(assetLink)}</ul>
            ) : (
              <button onClick={() => setShowAllUsedBy(true)} className="mt-2 text-[10px] font-bold uppercase tracking-widest text-ink/50 hover:text-accent">
                Show them
              </button>
            )}
          </div>
        )}
      </section>
    </aside>
  );
}
