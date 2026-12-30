/**
 * Writes public/registry.json so other apps (e.g. MarkitABLE) can read the
 * registry from the live site: https://mar-kit.vercel.app/registry.json
 * Runs before every build (npm "prebuild"). Repo-side data only: edits saved
 * in someone's browser are not included.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ASSET_DEFINITIONS, CATEGORIES } from '../src/registry/catalog';
import { HATS, KITS, hatFor } from '../src/registry/work';
import { BLUE_DOT, createBlueDotRegistry } from '../src/registry/brands/blueDot';
import { LOCAL_HERO, createLocalHeroRegistry } from '../src/registry/brands/localHero';
import { RANGE_MATERIAL, createRangeMaterialRegistry } from '../src/registry/brands/rangeMaterial';

const brands = [
  [BLUE_DOT, createBlueDotRegistry()],
  [LOCAL_HERO, createLocalHeroRegistry()],
  [RANGE_MATERIAL, createRangeMaterialRegistry()],
] as const;

const payload = {
  schema: 'markit-registry',
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  commit: process.env.VERCEL_GIT_COMMIT_SHA ?? null,
  source: 'https://github.com/alwaysautomating-bit/marKit',
  categories: CATEGORIES,
  definitions: ASSET_DEFINITIONS.map((d) => ({ ...d, hat: hatFor(d.code) })),
  hats: HATS,
  kits: KITS,
  brands: brands.map(([ref, records]) => ({
    ...ref,
    records: records.map((r) => ({
      code: r.definitionCode,
      id: r.id,
      state: r.approvalState,
      active: r.active,
      version: r.version,
      sources: r.sourceReferences,
      notes: r.notes ?? null,
    })),
  })),
};

const dir = resolve(import.meta.dirname, '../public');
mkdirSync(dir, { recursive: true });
writeFileSync(resolve(dir, 'registry.json'), JSON.stringify(payload));
console.log(`public/registry.json: ${payload.definitions.length} assets, ${payload.brands.length} brands`);
