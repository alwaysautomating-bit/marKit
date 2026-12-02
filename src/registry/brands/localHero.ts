/**
 * Local Hero — the small-business and community-facing initiative by Blue Dot Dallas.
 * The "get the work done for you" brand: practical AI services, reduced workload.
 * Positioning: AI for small businesses. Line: Mind your business. We'll mind the technology.
 * Supporting language: tech — for the rest of us. Action line (shared): PUT AI TO WORK.
 * See brands/BRAND_ARCHITECTURE.md and brands/blue-dot-technology/marketing-strategy-brief-2027.md.
 * Visual values here are illustrative and pending approval.
 */
import { createBrandRegistry, type BrandRef } from '../records';
import type { AssetRecord } from '../types';

export const LOCAL_HERO: BrandRef = { id: 'local-hero', name: 'Local Hero', prefix: 'LH' };

/** Illustrative Local Hero palette, pending approval (CLR-001 / CLR-004). */
export const LOCAL_HERO_PALETTE_DRAFT = [
  { hex: '#242422', role: 'neutral' },
  { hex: '#F3F0E8', role: 'neutral' },
  { hex: '#FFFFFF', role: 'neutral' },
  { hex: '#F47736', role: 'primary' },
  { hex: '#EBAA18', role: 'accent' },
  { hex: '#263D32', role: 'secondary' },
  { hex: '#803D32', role: 'secondary' },
  { hex: '#294F78', role: 'secondary' },
] as const;

/** Launch set: every launch-critical asset across all categories. */
export function createLocalHeroRegistry(): AssetRecord[] {
  const records = createBrandRegistry(LOCAL_HERO, { launchOnly: true });

  // Example record from the proposal: Primary Wordmark.
  const wordmark = records.find((r) => r.id === 'LH-IDN-005');
  if (wordmark) {
    Object.assign(wordmark, {
      narrativePurpose: 'Approachable local authority',
      sourceReferences: ['Approved creative direction (LH-RES-016)'],
      dependencies: ['LH-FND-005', 'LH-TYP-001', 'LH-CLR-001'],
      requiredVariants: ['light', 'dark', 'monochrome'],
      requiredFormats: ['SVG', 'PDF', 'PNG'],
      version: '0.1',
      approvalState: 'concept',
      usageRights: 'pending_verification',
    } satisfies Partial<AssetRecord>);
  }

  const strategy = 'brands/blue-dot-technology/marketing-strategy-brief-2027.md';
  const set = (code: string, notes: string, extra: string[] = []) => {
    const r = records.find((x) => x.id === `LH-${code}`);
    if (!r) return;
    Object.assign(r, { active: true, version: '0.1', approvalState: 'in_review', notes,
      sourceReferences: [strategy, 'brands/BRAND_ARCHITECTURE.md', ...extra] } satisfies Partial<AssetRecord>);
  };
  set('FND-005', 'AI for small businesses. Get work off my plate → reduced workload. Trusted technology provider.');
  set('FND-008', 'Small & midsize business owners and operational leaders; priority industries in brief §04.');
  set('FND-012', 'Approachable, independent, irreverent, locally grounded.');
  set('FND-013', 'Mind your business. We\'ll mind the technology. · tech — for the rest of us. · PUT AI TO WORK.');
  const glowUp = records.find((x) => x.id === 'LH-CMP-008');
  if (glowUp) Object.assign(glowUp, { active: true, approvalState: 'concept', version: '0.1', sourceReferences: [strategy],
    notes: 'The 2027 Business Glow-Up: New year. Fewer tabs. · Break up with busywork. · Less toxic tech. More Texas tech.' });

  const palette = records.find((r) => r.id === 'LH-CLR-001');
  if (palette) {
    palette.version = '0.1';
    palette.approvalState = 'concept';
    palette.notes = 'Illustrative palette, pending approval — see LOCAL_HERO_PALETTE_DRAFT.';
  }

  return records;
}
