/**
 * Range & Material — the editorial publication. Thought leadership, awareness
 * and a creative writing outlet; creates demand through curiosity, credibility
 * and possibility. See brands/range-and-material/editorial-strategy.md.
 */
import { createBrandRegistry, type BrandRef } from '../records';
import type { ApprovalState, AssetRecord } from '../types';

export const RANGE_MATERIAL: BrandRef = { id: 'range-and-material', name: 'Range & Material', prefix: 'RM' };

const STRATEGY = 'brands/range-and-material/editorial-strategy.md';
const MATERIALS = 'brands/blue-dot-technology/material-campaigns.md';

const COVERAGE: Record<string, { state: ApprovalState; sources: string[]; notes?: string }> = {
  'FND-001': { state: 'in_review', sources: [STRATEGY], notes: 'Working editorial strategy.' },
  'FND-003': { state: 'in_review', sources: [STRATEGY], notes: 'North star: curious about what’s possible, confident in our ability to build it, interested in putting it to work.' },
  'FND-008': { state: 'concept', sources: [STRATEGY], notes: 'Unconventional business leaders; operators who want to see what’s possible. Open: Blue Dot, Local Hero, or both.' },
  'FND-011': { state: 'in_review', sources: [STRATEGY], notes: 'Reader journey: attention → affinity → possibility → confidence → conversion. Every story has a job.' },
  'FND-012': { state: 'concept', sources: [STRATEGY], notes: 'Editorial voice: curious, opinionated, more room to write about whatever.' },
  'RES-009': { state: 'concept', sources: [MATERIALS], notes: 'Moodboard: charcoal, cream, caramel, sage, sky, navy; one thin red rule per piece. Hex values unverified.' },
  'EDT-001': { state: 'concept', sources: [], notes: 'Name decided: Range & Material. Masthead not designed.' },
};

/** Editorial category plus the foundations the publication leans on. */
export function createRangeMaterialRegistry(): AssetRecord[] {
  return createBrandRegistry(RANGE_MATERIAL, { categories: ['EDT'] }).map((record) => {
    const c = COVERAGE[record.definitionCode];
    if (!c) return record;
    return { ...record, active: true, approvalState: c.state, sourceReferences: c.sources, notes: c.notes, version: '0.1' };
  });
}
