/**
 * Browser storage for the org: load, save, migrate from the old
 * `markitable-projects` key, export and import.
 */
import type { Project as LegacyProject } from '../types';
import { ORG_ID, ORG_NAME, SEED_ORDER, SEEDS } from './seed';
import { CODE_MOVES } from '../registry';
import type { OrgProject, OrgState, SeedKey, StarterSet, Workspace } from './types';

export const STORAGE_KEY = 'markitable-org-v1';
/** Old key, read once for migration and left in place as a safety net. */
export const LEGACY_PROJECTS_KEY = 'markitable-projects';

export function emptyWorkspace(): Workspace {
  return { marketType: 'niche', notes: [], kit: null };
}

export function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/[\s_]+/g, '-')
      .replace(/-+/g, '-') || 'project'
  );
}

export function uniqueId(base: string, taken: Set<string>): string {
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  return id;
}

export function derivePrefix(name: string, taken: Set<string>): string {
  const words = name.toUpperCase().replace(/[^A-Z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  let base = words.length > 1 ? words.slice(0, 3).map((w) => w[0]).join('') : (words[0] ?? 'PR').slice(0, 2);
  if (base.length < 2) base = (base + 'X').slice(0, 2);
  let prefix = base;
  for (let n = 2; taken.has(prefix); n++) prefix = `${base}${n}`;
  return prefix;
}

export function seededProject(key: SeedKey, now = Date.now()): OrgProject {
  const seed = SEEDS[key];
  return {
    id: seed.projectId,
    orgId: ORG_ID,
    name: seed.name,
    prefix: seed.brand.prefix,
    seed: key,
    registryOverrides: {},
    workspace: emptyWorkspace(),
    createdAt: now,
    updatedAt: now,
  };
}

export function newProject(
  name: string,
  starter: StarterSet,
  existing: OrgProject[],
  now = Date.now(),
): OrgProject {
  return {
    id: uniqueId(slugify(name), new Set(existing.map((p) => p.id))),
    orgId: ORG_ID,
    name,
    prefix: derivePrefix(name, new Set(existing.map((p) => p.prefix))),
    starter,
    registryOverrides: {},
    workspace: emptyWorkspace(),
    createdAt: now,
    updatedAt: now,
  };
}

function readLegacy(storage: Storage): LegacyProject[] {
  try {
    const raw = storage.getItem(LEGACY_PROJECTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Build the first org state: seeded brands plus any old workspaces. */
export function migrate(legacy: LegacyProject[], now = Date.now()): OrgState {
  const projects: OrgProject[] = SEED_ORDER.map((key) => seededProject(key, now));
  for (const old of legacy) {
    if (!old || typeof old.name !== 'string') continue;
    const taken = new Set(projects.map((p) => p.id));
    projects.push({
      id: uniqueId(slugify(old.name), taken),
      orgId: ORG_ID,
      name: old.name,
      prefix: derivePrefix(old.name, new Set(projects.map((p) => p.prefix))),
      starter: 'empty',
      registryOverrides: {},
      workspace: {
        marketType: old.marketType ?? 'niche',
        notes: Array.isArray(old.notes) ? old.notes : [],
        kit: old.kit ?? null,
        podcastProductDesc: old.podcastProductDesc,
        podcastAudience: old.podcastAudience,
        podcastValueAngle: old.podcastValueAngle,
      },
      createdAt: old.createdAt ?? now,
      updatedAt: old.updatedAt ?? now,
    });
  }
  return {
    version: 1,
    org: { id: ORG_ID, name: ORG_NAME, projectIds: projects.map((p) => p.id), createdAt: now },
    projects,
    seedsAdded: [...SEED_ORDER],
  };
}

/** Carry saved edits and drafts on retired codes over to their new codes. */
export function moveCodes(state: OrgState): OrgState {
  const move = <T,>(rec: Record<string, T> | undefined): Record<string, T> | undefined => {
    if (!rec || !Object.keys(CODE_MOVES).some((old) => old in rec)) return rec;
    const out = { ...rec };
    for (const [from, to] of Object.entries(CODE_MOVES)) {
      if (from in out) {
        if (!(to in out)) out[to] = out[from];
        delete out[from];
      }
    }
    return out;
  };
  return {
    ...state,
    projects: state.projects.map((p) => ({ ...p, registryOverrides: move(p.registryOverrides)!, drafts: move(p.drafts) })),
  };
}

export function isOrgState(value: unknown): value is OrgState {
  const v = value as OrgState;
  return (
    !!v &&
    v.version === 1 &&
    !!v.org &&
    typeof v.org.name === 'string' &&
    Array.isArray(v.projects) &&
    v.projects.every(
      (p) =>
        p &&
        typeof p.id === 'string' &&
        typeof p.name === 'string' &&
        typeof p.prefix === 'string' &&
        typeof p.registryOverrides === 'object' &&
        !!p.workspace &&
        Array.isArray(p.workspace.notes),
    )
  );
}

export function loadState(storage: Storage = window.localStorage): OrgState {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isOrgState(parsed)) return addNewSeeds(moveCodes(parsed));
      console.error('Stored org data is not in the expected format; starting from migration.');
    }
  } catch (error) {
    console.error('Failed to read org data:', error);
  }
  const state = migrate(readLegacy(storage));
  saveState(state, storage);
  return state;
}

/**
 * Add seed projects introduced in the repo since this browser's data was
 * created. Seeds added before (even if later deleted) are not re-added.
 */
export function addNewSeeds(state: OrgState, now = Date.now()): OrgState {
  // Data saved before seedsAdded existed had the first two seeds.
  const added = new Set<SeedKey>(state.seedsAdded ?? ['blue-dot', 'local-hero']);
  const missing = SEED_ORDER.filter((key) => !added.has(key));
  if (!missing.length && state.seedsAdded) return state;
  const taken = new Set(state.projects.map((p) => p.id));
  const fresh = missing.map((key) => seededProject(key, now)).filter((p) => !taken.has(p.id));
  return {
    ...state,
    org: { ...state.org, projectIds: [...state.org.projectIds, ...fresh.map((p) => p.id)] },
    projects: [...state.projects, ...fresh],
    seedsAdded: [...added, ...missing],
  };
}

export function saveState(state: OrgState, storage: Storage = window.localStorage): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save org data:', error);
  }
}

export function exportState(state: OrgState): void {
  const blob = new Blob([JSON.stringify({ ...state, exportedAt: new Date().toISOString() }, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `markitable-${state.org.id}-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Parse an export file. Throws with a readable message when it isn't one. */
export function parseImport(text: string): OrgState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('That file is not valid JSON.');
  }
  if (!isOrgState(parsed)) throw new Error('That file is not a markitABLE org export.');
  const { version, org, projects, seedsAdded } = parsed;
  return addNewSeeds({ version, org: { ...org, projectIds: projects.map((p) => p.id) }, projects, seedsAdded });
}
