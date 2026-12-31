/**
 * Publishes the registry package for other apps. Runs before every build
 * (npm "prebuild"), so each marKit deploy updates every app that reads it.
 *
 *   public/registry/v1/index.json            what's published
 *   public/registry/v1/registry.json         categories, assets, roles, kits, brand status
 *   public/registry/v1/brands/<id>/kit.json  tokens, decisions (rules), taste notes
 *   public/registry/v1/brands/<id>/tokens.css
 *   public/registry/v1/client.js / client.ts the client (packages/registry-client)
 *   public/registry.json                     same as v1/registry.json, kept for MarkitABLE
 *
 * Repo-side data only: edits saved in someone's browser are not included.
 * Contract and how to use it: docs/REGISTRY_PACKAGE.md
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildSync } from 'esbuild';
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

const SITE = 'https://mar-kit.vercel.app';
const root = resolve(import.meta.dirname, '..');
const pub = resolve(root, 'public');
const v1 = resolve(pub, 'registry/v1');
mkdirSync(v1, { recursive: true });
const json = (path: string, data: unknown) => writeFileSync(path, JSON.stringify(data));

json(resolve(pub, 'registry.json'), payload);
json(resolve(v1, 'registry.json'), payload);

/** Front matter (key: value lines) plus body of a decision record. */
function readDecision(path: string) {
  const text = readFileSync(path, 'utf8');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return null;
  const meta: Record<string, string> = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([a-z_]+):\s*(.*)$/);
    if (kv) meta[kv[1]] = kv[2].trim();
  }
  const val = (k: string) => (meta[k] && meta[k] !== 'null' ? meta[k] : null);
  return {
    id: meta.id, title: meta.title, domain: meta.domain, status: meta.status, date: meta.date,
    selected: val('selected'), scope: val('scope'), body: m[2].trim(),
  };
}

const index = {
  schema: 'markit-registry-index',
  schemaVersion: 1,
  generatedAt: payload.generatedAt,
  commit: payload.commit,
  registry: `${SITE}/registry/v1/registry.json`,
  client: `${SITE}/registry/v1/client.js`,
  brands: [] as { id: string; name: string; prefix: string; kit: string; tokensCss: string | null }[],
};

for (const [ref] of brands) {
  const src = resolve(root, 'brands', ref.id);
  const out = resolve(v1, 'brands', ref.id);
  mkdirSync(out, { recursive: true });
  const has = (f: string) => existsSync(resolve(src, f));
  let tokensCssUrl: string | null = null;
  if (has('tokens.css')) {
    copyFileSync(resolve(src, 'tokens.css'), resolve(out, 'tokens.css'));
    tokensCssUrl = `${SITE}/registry/v1/brands/${ref.id}/tokens.css`;
  }
  const decDir = resolve(src, 'decisions');
  const rules = has('decisions')
    ? readdirSync(decDir).filter((f) => /^[A-Z]+-[A-Z]+-\d+\.md$/.test(f)).sort()
        .map((f) => readDecision(resolve(decDir, f))).filter((d) => d && d.status === 'accepted')
    : [];
  const taste: Record<string, string> = {};
  if (has('taste')) {
    for (const f of readdirSync(resolve(src, 'taste')).filter((f) => f.endsWith('.md') && f !== 'README.md')) {
      taste[f.replace(/\.md$/, '')] = readFileSync(resolve(src, 'taste', f), 'utf8');
    }
  }
  const kit = {
    id: ref.id, name: ref.name,
    tokens: has('tokens.json') ? JSON.parse(readFileSync(resolve(src, 'tokens.json'), 'utf8')) : null,
    tokensCssUrl, rules, taste,
  };
  json(resolve(out, 'kit.json'), kit);
  index.brands.push({ ...ref, kit: `${SITE}/registry/v1/brands/${ref.id}/kit.json`, tokensCss: tokensCssUrl });
  console.log(`  ${ref.id}: ${rules.length} rules, ${Object.keys(taste).length} taste notes, tokens ${kit.tokens ? 'yes' : 'no'}`);
}
json(resolve(v1, 'index.json'), index);

const client = resolve(root, 'packages/registry-client/index.ts');
buildSync({ entryPoints: [client], outfile: resolve(v1, 'client.js'), format: 'esm', target: 'es2020', bundle: true, logLevel: 'error' });
copyFileSync(client, resolve(v1, 'client.ts'));

console.log(`public/registry/v1: ${payload.definitions.length} assets, ${payload.brands.length} brands, client.js`);
