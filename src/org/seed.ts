/**
 * Repo-side seed for projects. Positioning, lines, decisions and registry
 * records live in code so updates in the repo flow into the app; browser
 * edits are stored as overrides on top.
 */
import {
  createBrandRegistry,
  type AssetRecord,
  type BrandRef,
  type CategoryCode,
} from '../registry';
import { BLUE_DOT, createBlueDotRegistry } from '../registry/brands/blueDot';
import { LOCAL_HERO, createLocalHeroRegistry } from '../registry/brands/localHero';
import { RANGE_MATERIAL, createRangeMaterialRegistry } from '../registry/brands/rangeMaterial';
import { BLUE_DOT_CAMPAIGNS, LOCAL_HERO_CAMPAIGNS } from '../campaigns/seeds';
import type { Campaign } from './types';
import type { BrandLine, OrgProject, RecordOverride, SeedKey, StarterSet } from './types';

export const ORG_ID = 'blue-dot-technology';
export const ORG_NAME = 'Blue Dot Technology';

export interface EditorialPillar {
  name: string;
  purpose: string;
}

export interface JourneyStage {
  name: string;
  thought: string;
  how: string;
}

export interface EditorialMeta {
  northStar: string;
  closingLine: string;
  pillars: EditorialPillar[];
  journey: JourneyStage[];
}

export interface SeedMeta {
  key: SeedKey;
  kind: 'brand' | 'publication';
  /** Repo docs shown in the Docs tab: whole folders and single files. */
  docRoots: string[];
  docFiles: string[];
  editorial?: EditorialMeta;
  projectId: string;
  name: string;
  brand: BrandRef;
  positioning: string;
  lines: BrandLine[];
  decisions: string[];
  inProgress: string[];
  openItems: string[];
  sourceRoot: string;
  build: () => AssetRecord[];
  /** Campaigns that start in the repo. */
  campaigns?: Campaign[];
}

export const SEEDS: Record<SeedKey, SeedMeta> = {
  'blue-dot': {
    key: 'blue-dot',
    kind: 'brand',
    docRoots: ['brands/blue-dot-technology/'],
    docFiles: ['brands/BRAND_ARCHITECTURE.md', 'brands/TASTE_LIBRARY.md'],
    projectId: 'blue-dot-dallas',
    campaigns: BLUE_DOT_CAMPAIGNS,
    name: 'Blue Dot Dallas',
    brand: BLUE_DOT,
    positioning:
      'Applied AI from Dallas, Texas. Builds your organization’s AI capability: advise leadership, engineer the systems, train the people, implement what we recommend.',
    lines: [
      { label: 'Master line', text: 'The future of work has a Texas address.' },
      { label: 'Tagline', text: 'Less hype. More horsepower.' },
      { label: 'Essence', text: 'Good work. Better tools.' },
      { label: 'Brand line', text: 'Build the capability.' },
      { label: 'Action line', text: 'PUT AI TO WORK.' },
      { label: 'Website headline', text: 'AI STRATEGY WITH WORKING PARTS.' },
    ],
    decisions: [
      'Master line: “The future of work has a Texas address.” PUT AI TO WORK. stays as the action line.',
      'Website “What we do” headline: AI STRATEGY WITH WORKING PARTS. (Option B).',
      'Names: Blue Dot Dallas is the common name (web, socials, content). Blue Dot Technology is the business name (contracts, invoices).',
      'Brand Voice v1.0.0 approved (Dec 22, 2026): three channels (shop, founder-led editorial, creator/satire); signatures chosen by subject, none required.',
    ],
    inProgress: [
      'Lab-story photography for the 1958 scene (licensed archive or original illustration only).',
      'Break Up With Your Toxic Tech: 2027 campaign in planning, launching end of 2026 (December). The Healed Millennial Mom as the recurring character.',
    ],
    openItems: ['Confirm that SMB revenue runs through Local Hero.'],
    sourceRoot: 'brands/blue-dot-technology',
    build: createBlueDotRegistry,
  },
  'local-hero': {
    key: 'local-hero',
    kind: 'brand',
    docRoots: [],
    docFiles: ['brands/BRAND_ARCHITECTURE.md', 'brands/TASTE_LIBRARY.md', 'brands/blue-dot-technology/marketing-strategy-brief-2027.md'],
    projectId: 'local-hero',
    campaigns: LOCAL_HERO_CAMPAIGNS,
    name: 'Local Hero',
    brand: LOCAL_HERO,
    positioning:
      'AI for small businesses. The “get the work done for you” brand: practical AI services that reduce workload. A Blue Dot Dallas initiative.',
    lines: [
      { label: 'Line', text: 'Mind your business. We’ll mind the technology.' },
      { label: 'Supporting', text: 'Tech — for the rest of us.' },
      { label: 'Action line (shared)', text: 'PUT AI TO WORK.' },
    ],
    decisions: ['Local Hero gets the work done for you; Blue Dot builds your capacity.'],
    inProgress: ['Palette is an illustrative draft pending approval.', 'Glow-Up campaign at concept stage.'],
    openItems: ['Confirm that SMB revenue runs through Local Hero.'],
    sourceRoot: 'brands',
    build: createLocalHeroRegistry,
  },
  'range-material': {
    key: 'range-material',
    kind: 'publication',
    docRoots: ['brands/range-and-material/'],
    docFiles: ['brands/blue-dot-technology/material-campaigns.md', 'brands/BRAND_ARCHITECTURE.md'],
    projectId: 'range-and-material',
    name: 'Range & Material',
    brand: RANGE_MATERIAL,
    positioning:
      'A publication exploring the intersection of technology, work, design, ingenuity and Texas. Creates demand through curiosity, credibility and possibility.',
    lines: [
      { label: 'North star', text: 'Make people curious about what’s possible, confident in our ability to build it, and interested in putting it to work in their own business.' },
      { label: 'Closing line', text: 'PUT AI TO WORK.' },
    ],
    decisions: [
      'Name: Range & Material.',
      'Every story has a job: an intended effect on the reader, even without a sales pitch.',
      'No piece is drafted without the five-field brief: audience, current belief, desired belief, desired action, commercial connection.',
    ],
    inProgress: ['Moodboard palette: charcoal, cream, caramel, sage, sky, navy; one thin red rule per piece. Hex values unverified.'],
    openItems: ['Decide whether Range & Material primarily serves Blue Dot, Local Hero, or both.'],
    sourceRoot: 'brands/range-and-material',
    build: createRangeMaterialRegistry,
    editorial: {
      northStar: 'Make people curious about what’s possible, confident in our ability to build it, and interested in putting it to work in their own business.',
      closingLine: 'PUT AI TO WORK.',
      pillars: [
        { name: 'Free Thinkers, Outlaws & Weirdos', purpose: 'Build brand affinity and attract unconventional business leaders.' },
        { name: 'Texas innovation and history', purpose: 'Establish regional identity and authority.' },
        { name: 'Experiments and builds', purpose: 'Demonstrate technical capability.' },
        { name: 'Business and operational failures', purpose: 'Create problem awareness and demand for better systems.' },
        { name: 'Practical AI applications', purpose: 'Help readers identify their own opportunities.' },
        { name: 'Case studies', purpose: 'Establish proof and reduce purchasing uncertainty.' },
        { name: 'Educational pieces', purpose: 'Generate demand for workshops and AI enablement.' },
      ],
      journey: [
        { name: 'Attention', thought: 'That’s interesting.', how: 'Distinctive visuals, clever copy, unexpected subjects.' },
        { name: 'Affinity', thought: 'I like how these people think.', how: 'Editorial voice, shared values, intellectual curiosity.' },
        { name: 'Possibility', thought: 'What could I do with this?', how: 'Experiments, demonstrations, practical applications.' },
        { name: 'Confidence', thought: 'They could actually pull this off.', how: 'Working products, case studies, operational expertise.' },
        { name: 'Conversion', thought: 'I want to work with them.', how: 'Book a workshop, discuss a build, explore a product or engage Blue Dot.' },
      ],
    },
  },
};

export const SEED_ORDER: SeedKey[] = ['blue-dot', 'local-hero', 'range-material'];

export function brandRefFor(project: Pick<OrgProject, 'id' | 'name' | 'prefix'>): BrandRef {
  return { id: project.id, name: project.name, prefix: project.prefix };
}

const starterCache = new Map<string, AssetRecord[]>();
const seedCache = new Map<SeedKey, AssetRecord[]>();

/** Base records before browser overrides. */
export function baseRecords(project: OrgProject): AssetRecord[] {
  if (project.seed) {
    let records = seedCache.get(project.seed);
    if (!records) {
      records = SEEDS[project.seed].build();
      seedCache.set(project.seed, records);
    }
    return records;
  }
  const starter: StarterSet = project.starter ?? 'empty';
  const key = `${project.id}|${project.prefix}|${starter}`;
  let records = starterCache.get(key);
  if (!records) {
    const categories: CategoryCode[] | undefined = starter === 'empty' ? [] : undefined;
    records = createBrandRegistry(brandRefFor(project), { categories, launchOnly: starter === 'launch' });
    starterCache.set(key, records);
  }
  return records;
}

/** Seed records with the project's overrides applied. */
export function projectRecords(project: OrgProject): AssetRecord[] {
  return baseRecords(project).map((record) => {
    const o = project.registryOverrides[record.definitionCode];
    if (!o) return record;
    return {
      ...record,
      ...(o.approvalState !== undefined && { approvalState: o.approvalState }),
      ...(o.active !== undefined && { active: o.active }),
      ...(o.version !== undefined && { version: o.version }),
      ...(o.notes !== undefined && { notes: o.notes }),
      updatedAt: o.updatedAt,
    };
  });
}

export type OverridePatch = Partial<Omit<RecordOverride, 'updatedAt'>>;

/**
 * Apply a user edit to one record. Fields set back to the seed value are
 * dropped, so later repo updates to that field flow through again.
 */
export function withOverride(project: OrgProject, code: string, patch: OverridePatch): Record<string, RecordOverride> {
  const base = baseRecords(project).find((r) => r.definitionCode === code);
  if (!base) return project.registryOverrides;
  const merged: OverridePatch = { ...project.registryOverrides[code], ...patch };
  const next: OverridePatch = {};
  (Object.keys(merged) as (keyof OverridePatch)[]).forEach((key) => {
    if (key === ('updatedAt' as string)) return;
    const value = merged[key];
    const seedValue = key === 'notes' ? base.notes ?? '' : base[key];
    if (value !== undefined && value !== seedValue) (next as Record<string, unknown>)[key] = value;
  });
  const overrides = { ...project.registryOverrides };
  if (Object.keys(next).length) overrides[code] = { ...next, updatedAt: Date.now() };
  else delete overrides[code];
  return overrides;
}

/** A project's campaigns: its own once edited, otherwise the repo seed's. */
export function campaignsOf(project: OrgProject): Campaign[] {
  return project.campaigns ?? (project.seed ? SEEDS[project.seed].campaigns ?? [] : []);
}
