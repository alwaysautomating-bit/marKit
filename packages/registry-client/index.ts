/**
 * marKit registry client. One file, no dependencies, works in any browser or
 * Node 18+ app.
 *
 * marKit is the only place the registry is edited. Every marKit deploy
 * publishes it at https://mar-kit.vercel.app/registry/v1/ ; apps read it with
 * this client and pick up changes on their next load.
 *
 *   import { loadRegistry, loadBrandKit } from 'https://mar-kit.vercel.app/registry/v1/client.js';
 *   const { registry } = await loadRegistry();
 *   const kit = await loadBrandKit('blue-dot-technology');   // tokens + rules
 *
 * Versioning: v1 only ever gains fields. A breaking change ships as /v2/ and
 * /v1/ keeps working.
 */

export const DEFAULT_BASE = 'https://mar-kit.vercel.app/registry/v1';
export const SCHEMA_VERSION = 1;

export type ApprovalState = 'not_started' | 'concept' | 'in_review' | 'approved' | 'deprecated';

export interface RegistryCategory {
  number: number;
  code: string;
  name: string;
  layer: 'foundation' | 'creative' | 'applied';
  description?: string;
  dependsOn?: string[];
}

export interface RegistryDefinition {
  code: string;
  category: string;
  group?: string;
  name: string;
  purpose: string;
  question?: string;
  dependsOn?: string[];
  requiredFormats?: string[];
  appSupport: string;
  launchCritical?: boolean;
  hat: string;
}

export interface RegistryRecord {
  code: string;
  id: string;
  state: ApprovalState;
  active: boolean;
  version: string;
  sources: string[];
  notes: string | null;
}

export interface RegistryBrand {
  id: string;
  name: string;
  prefix: string;
  records: RegistryRecord[];
}

export interface Registry {
  schema: 'markit-registry';
  schemaVersion: number;
  generatedAt: string;
  commit: string | null;
  source: string;
  categories: RegistryCategory[];
  definitions: RegistryDefinition[];
  hats: { id: string; name: string; does: string }[];
  kits: { id: string; name: string; description: string }[];
  brands: RegistryBrand[];
}

/** A design or voice decision, e.g. BD-LAY-001 "never centre text". */
export interface BrandRule {
  id: string;
  title: string;
  domain: string;
  status: string;
  date: string;
  selected: string | null;
  scope: string | null;
  /** Full decision text in markdown. */
  body: string;
}

export interface BrandKit {
  id: string;
  name: string;
  /** Design tokens (colors, type, spacing...), or null if the brand has none yet. */
  tokens: Record<string, unknown> | null;
  /** URL of the brand's tokens.css, to drop into a <link>. Null if none. */
  tokensCssUrl: string | null;
  /** Accepted decisions apps must follow. */
  rules: BrandRule[];
  /** Taste notes (markdown), keyed by domain: typography, layout... */
  taste: Record<string, string>;
}

export interface RegistryIndex {
  schema: 'markit-registry-index';
  schemaVersion: number;
  generatedAt: string;
  commit: string | null;
  registry: string;
  client: string;
  brands: { id: string; name: string; prefix: string; kit: string; tokensCss: string | null }[];
}

export interface LoadOptions {
  /** Where the registry is published. Default: DEFAULT_BASE. */
  base?: string;
  /** Key for the offline copy in localStorage (browsers only). */
  cacheKey?: string;
}

export interface Loaded<T> {
  data: T;
  /** True when the network failed and this is the last copy saved. */
  fromCache: boolean;
}

const storage = (): Storage | null => {
  try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; }
};

async function getJson<T>(url: string, cacheKey: string, check: (x: any) => boolean): Promise<Loaded<T>> {
  try {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`marKit registry: ${url} returned ${res.status}`);
    const data = await res.json();
    if (!check(data)) throw new Error(`marKit registry: ${url} has an unexpected shape`);
    if (typeof data.schemaVersion === 'number' && data.schemaVersion > SCHEMA_VERSION) {
      console.warn('marKit registry is newer than this client; unknown fields are ignored.');
    }
    try { storage()?.setItem(cacheKey, JSON.stringify(data)); } catch { /* storage full */ }
    return { data, fromCache: false };
  } catch (err) {
    const cached = storage()?.getItem(cacheKey);
    if (cached) {
      const data = JSON.parse(cached);
      if (check(data)) return { data, fromCache: true };
    }
    throw err;
  }
}

const trim = (b: string) => b.replace(/\/+$/, '');

/** The whole registry: categories, asset definitions, roles, kits and every brand's status. */
export async function loadRegistry(opts: LoadOptions = {}): Promise<{ registry: Registry; fromCache: boolean }> {
  const base = trim(opts.base ?? DEFAULT_BASE);
  const r = await getJson<Registry>(`${base}/registry.json`, opts.cacheKey ?? 'markit-registry-v1',
    (x) => x && x.schema === 'markit-registry' && Array.isArray(x.definitions));
  return { registry: r.data, fromCache: r.fromCache };
}

/** What's published: brand list and file locations. Small; good for a health check. */
export async function loadIndex(opts: LoadOptions = {}): Promise<Loaded<RegistryIndex>> {
  const base = trim(opts.base ?? DEFAULT_BASE);
  return getJson<RegistryIndex>(`${base}/index.json`, opts.cacheKey ?? 'markit-registry-index-v1',
    (x) => x && x.schema === 'markit-registry-index');
}

/** One brand's tokens, rules and taste notes. */
export async function loadBrandKit(brandId: string, opts: LoadOptions = {}): Promise<Loaded<BrandKit>> {
  const base = trim(opts.base ?? DEFAULT_BASE);
  return getJson<BrandKit>(`${base}/brands/${encodeURIComponent(brandId)}/kit.json`,
    opts.cacheKey ?? `markit-brand-kit-v1-${brandId}`, (x) => x && x.id === brandId && Array.isArray(x.rules));
}

// ---- Helpers ----

export const STATE_LABEL: Record<ApprovalState, string> = {
  approved: 'Approved',
  in_review: 'In review',
  concept: 'Concept',
  not_started: 'Not started',
  deprecated: 'Deprecated',
};

export function brand(registry: Registry, brandId: string): RegistryBrand | undefined {
  return registry.brands.find((b) => b.id === brandId);
}

export function definition(registry: Registry, code: string): RegistryDefinition | undefined {
  return registry.definitions.find((d) => d.code === code);
}

/** A brand's record for one asset code, e.g. record(reg, 'blue-dot-technology', 'TYP-001'). */
export function record(registry: Registry, brandId: string, code: string): RegistryRecord | undefined {
  return brand(registry, brandId)?.records.find((r) => r.code === code);
}

/** Approved and started counts for a brand, optionally for launch-critical assets only. */
export function progress(registry: Registry, brandId: string, launchCriticalOnly = false) {
  const critical = new Set(registry.definitions.filter((d) => d.launchCritical).map((d) => d.code));
  const recs = (brand(registry, brandId)?.records ?? []).filter((r) => !launchCriticalOnly || critical.has(r.code));
  return {
    total: recs.length,
    approved: recs.filter((r) => r.state === 'approved').length,
    started: recs.filter((r) => r.state !== 'not_started').length,
  };
}

/** Adds the brand's tokens.css to the page, once. Browsers only. */
export function useBrandTokens(kit: BrandKit): void {
  if (!kit.tokensCssUrl || typeof document === 'undefined') return;
  const id = `markit-tokens-${kit.id}`;
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = kit.tokensCssUrl;
  document.head.appendChild(link);
}
