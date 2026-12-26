import React from 'react';
import { cn } from '../lib/utils';
import type { ApprovalState, AssetRecord } from '../registry';

export const STATE_ORDER: ApprovalState[] = ['approved', 'in_review', 'concept', 'not_started', 'deprecated'];

export const STATE_LABELS: Record<ApprovalState, string> = {
  not_started: 'Not started',
  concept: 'Concept',
  in_review: 'In review',
  approved: 'Approved',
  deprecated: 'Deprecated',
};

/** Fill classes per state, darkest = furthest along. */
export const STATE_FILL: Record<ApprovalState, string> = {
  approved: 'bg-ink',
  in_review: 'bg-accent',
  concept: 'bg-accent/35',
  not_started: 'bg-ink/10',
  deprecated: 'bg-ink/30',
};

/** The same scale for SVG fills. */
export const STATE_SVG_FILL: Record<ApprovalState, string> = {
  approved: 'fill-ink',
  in_review: 'fill-accent',
  concept: 'fill-accent/35',
  not_started: 'fill-ink/10',
  deprecated: 'fill-ink/30',
};

export type StateCounts = Record<ApprovalState, number>;

export function countStates(records: AssetRecord[]): StateCounts {
  const counts: StateCounts = { not_started: 0, concept: 0, in_review: 0, approved: 0, deprecated: 0 };
  records.forEach((r) => counts[r.approvalState]++);
  return counts;
}

export function startedCount(counts: StateCounts): number {
  return counts.concept + counts.in_review + counts.approved;
}

export function StateBar({ counts, className }: { counts: StateCounts; className?: string }) {
  const total = STATE_ORDER.reduce((sum, s) => sum + counts[s], 0);
  return (
    <div
      className={cn('flex h-2 w-full overflow-hidden bg-ink/5', className)}
      role="img"
      aria-label={STATE_ORDER.filter((s) => counts[s]).map((s) => `${counts[s]} ${STATE_LABELS[s].toLowerCase()}`).join(', ') || 'No active assets'}
    >
      {total > 0 &&
        STATE_ORDER.map((s) =>
          counts[s] ? <div key={s} className={STATE_FILL[s]} style={{ width: `${(counts[s] / total) * 100}%` }} /> : null,
        )}
    </div>
  );
}

export function StateLegend({ counts, className }: { counts: StateCounts; className?: string }) {
  return (
    <div className={cn('flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-bold uppercase tracking-widest text-ink/50', className)}>
      {STATE_ORDER.filter((s) => s !== 'deprecated' || counts[s]).map((s) => (
        <span key={s} className="inline-flex items-center gap-1.5">
          <span className={cn('inline-block h-2 w-2', STATE_FILL[s])} />
          {counts[s]} {STATE_LABELS[s]}
        </span>
      ))}
    </div>
  );
}

export function StateChip({ state }: { state: ApprovalState }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap text-[10px] font-bold uppercase tracking-widest',
        state === 'not_started' ? 'text-ink/35' : state === 'deprecated' ? 'text-ink/40 line-through' : 'text-ink',
      )}
    >
      <span className={cn('inline-block h-2 w-2', STATE_FILL[state])} />
      {STATE_LABELS[state]}
    </span>
  );
}

export function Kicker({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn('text-[10px] font-bold uppercase tracking-[0.3em] text-ink/40', className)}>{children}</p>;
}
