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
import type { BrandLine, OrgProject, RecordOverride, SeedKey, StarterSet } from './types';

export const ORG_ID = 'blue-dot-technology';
export const ORG_NAME = 'Blue Dot Technology';

export interface SeedMeta {
  key: SeedKey;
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
}

export const SEEDS: Record<SeedKey, SeedMeta> = {
  'blue-dot': {
    key: 'blue-dot',
    projectId: 'blue-dot-dallas',
    name: 'Blue Dot Dallas',
    brand: BLUE_DOT,
    positioning:
      'Applied AI from Dallas, Texas. Builds your organization’s AI capability: advise leadership, engineer the systems, train the people, implement what we recommend.',
    lines: [
      { label: 'Master line', text: 'The future of work has a Texas address.' },
      { label: 'Brand line', text: 'Build the capability.' },
      { label: 'Action line', text: 'PUT AI TO WORK.' },
      { label: 'Website headline', text: 'AI STRATEGY WITH WORKING PARTS.' },
    ],
    decisions: [
      'Master line: “The future of work has a Texas address.” PUT AI TO WORK. stays as the action line and sign-off.',
      'Website “What we do” headline: AI STRATEGY WITH WORKING PARTS. (Option B).',
      'Names: Blue Dot Dallas is the common name (web, socials, content). Blue Dot Technology is the business name (contracts, invoices).',
      'Voice by channel: founder voice leads the journal; polished industrial voice leads website, print and enterprise.',
    ],
    inProgress: ['Lab-story photography for the 1958 scene (licensed archive or original illustration only).'],
    openItems: ['Confirm that SMB revenue runs through Local Hero.'],
    sourceRoot: 'brands/blue-dot-technology',
    build: createBlueDotRegistry,
  },
  'local-hero': {
    key: 'local-hero',
    projectId: 'local-hero',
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
};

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
