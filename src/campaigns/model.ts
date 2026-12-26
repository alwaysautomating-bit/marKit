/**
 * Campaign strategy sections, deliverable statuses and the generated brief.
 * Section wording follows the nine-part campaign strategy (plan:
 * docs/PLAN_STRATEGY_SLICE.md, step 2).
 */
import type { Campaign, CampaignStatus, DeliverableStatus } from '../org/types';
import { DEFINITIONS_BY_CODE } from '../registry';

export interface Section {
  key: string;
  label: string;
  prompt: string;
  required?: boolean;
  /** Group shown as one block in the strategy view. */
  part: 'Objective' | 'Audience' | 'Idea and message' | 'Plan' | 'Results';
  /** Brand strategy piece to pull from, shown alongside. */
  source?: string;
}

export const SECTIONS: Section[] = [
  { key: 'objective', label: 'Objective', prompt: 'One goal.', required: true, part: 'Objective', source: 'STR-001' },
  { key: 'success_metrics', label: 'Success metrics', prompt: 'Targets, taken from the measurement framework.', required: true, part: 'Objective', source: 'STR-013' },
  { key: 'audience', label: 'Audience', prompt: 'Who exactly.', required: true, part: 'Audience', source: 'STR-004' },
  { key: 'belief_now', label: 'What they believe now', prompt: 'The belief the campaign has to move.', required: true, part: 'Audience' },
  { key: 'belief_after', label: 'What they should believe after', prompt: 'The belief you want them to leave with.', required: true, part: 'Audience' },
  { key: 'idea', label: 'The idea', prompt: 'The concept in one line. Look and feel come from it.', required: true, part: 'Idea and message' },
  { key: 'core_message', label: 'Core message', prompt: 'The one thing it says.', required: true, part: 'Idea and message', source: 'FND-011' },
  { key: 'proof_points', label: 'Proof points', prompt: 'Three, taken from the proof library.', required: true, part: 'Idea and message', source: 'STR-007' },
  { key: 'call_to_action', label: 'Call to action', prompt: 'One action.', required: true, part: 'Idea and message' },
  { key: 'channels_and_phasing', label: 'Channels and phasing', prompt: 'Tease, launch, sustain, with dates.', required: true, part: 'Plan', source: 'STR-009' },
  { key: 'budget_and_resources', label: 'Budget and resources', prompt: 'Money, hours, who does what.', part: 'Plan', source: 'STR-012' },
  { key: 'risks_and_approvals', label: 'Risks and approvals', prompt: 'Claims check, brand boundaries, anything legal.', required: true, part: 'Plan', source: 'FND-015' },
  { key: 'results_and_learnings', label: 'Results and learnings', prompt: 'Filled after the campaign: what ran, what it did against the targets, what to keep.', part: 'Results', source: 'STR-013' },
];

export const STRATEGY_PARTS = ['Objective', 'Audience', 'Idea and message', 'Plan'] as const;

export const STATUS_LABEL: Record<CampaignStatus, string> = {
  planning: 'Planning',
  producing: 'Producing',
  live: 'Live',
  done: 'Done',
};
export const STATUS_ORDER: CampaignStatus[] = ['planning', 'producing', 'live', 'done'];

export const DELIVERABLE_LABEL: Record<DeliverableStatus, string> = {
  todo: 'To do',
  drafting: 'Drafting',
  review: 'In review',
  done: 'Done',
};
export const DELIVERABLE_ORDER: DeliverableStatus[] = ['todo', 'drafting', 'review', 'done'];

/** Required strategy sections that are still empty. */
export function missingSections(c: Campaign): Section[] {
  return SECTIONS.filter((s) => s.required && !(c.sections[s.key] ?? '').trim());
}

export function filledCount(c: Campaign): { filled: number; required: number } {
  const req = SECTIONS.filter((s) => s.required);
  return { filled: req.filter((s) => (c.sections[s.key] ?? '').trim()).length, required: req.length };
}

export function newCampaign(name: string, taken: Set<string>): Campaign {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'campaign';
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  const now = Date.now();
  return { id, name, status: 'planning', sections: {}, deliverables: [], createdAt: now, updatedAt: now };
}

/** The one-page campaign brief (registry CMP-017), generated from the strategy. */
export function briefMarkdown(c: Campaign, brandName: string): string {
  const get = (k: string) => (c.sections[k] ?? '').trim() || '[TBD]';
  const dates = c.start || c.end ? `${c.start ?? '?'} to ${c.end ?? '?'}` : 'Dates not set';
  const deliverables = c.deliverables.length
    ? c.deliverables.map((d) => `- ${DEFINITIONS_BY_CODE.get(d.code)?.name ?? d.code}${d.due ? ` (due ${d.due})` : ''}`).join('\n')
    : '- [TBD]';
  return `# ${c.name}: campaign brief

${brandName} · ${dates} · ${STATUS_LABEL[c.status]}

**Objective:** ${get('objective')}

**Success metrics:** ${get('success_metrics')}

**Audience:** ${get('audience')}

**Belief shift:** from "${get('belief_now')}" to "${get('belief_after')}"

**The idea:** ${get('idea')}

**Core message:** ${get('core_message')}

**Proof points:**
${get('proof_points')}

**Call to action:** ${get('call_to_action')}

**Channels and phasing:**
${get('channels_and_phasing')}

**Risks and approvals:** ${get('risks_and_approvals')}

## Deliverables

${deliverables}
`;
}
