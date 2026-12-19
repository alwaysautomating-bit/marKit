import type { MarketType, MarketingKit, Note } from '../types';
import type { ApprovalState } from '../registry';

/** Which repo seed a project's registry comes from. */
export type SeedKey = 'blue-dot' | 'local-hero';

/** Starter set for projects without a repo seed. */
export type StarterSet = 'launch' | 'all' | 'empty';

/** Today's notes → kit workspace, now scoped to a project. */
export interface Workspace {
  marketType: MarketType;
  notes: Note[];
  kit: MarketingKit | null;
  podcastProductDesc?: string;
  podcastAudience?: string;
  podcastValueAngle?: string;
}

/**
 * Fields the user changed in the browser for one registry record.
 * Only set fields win over the repo seed.
 */
export interface RecordOverride {
  approvalState?: ApprovalState;
  active?: boolean;
  version?: string;
  notes?: string;
  updatedAt: number;
}

export interface BrandLine {
  label: string;
  text: string;
}

export interface OrgProject {
  /** URL slug, e.g. "blue-dot-dallas". */
  id: string;
  orgId: string;
  name: string;
  /** Record ID prefix, e.g. "BD" → "BD-IDN-005". */
  prefix: string;
  seed?: SeedKey;
  starter?: StarterSet;
  positioning?: string;
  lines?: BrandLine[];
  registryOverrides: Record<string, RecordOverride>;
  workspace: Workspace;
  createdAt: number;
  updatedAt: number;
}

export interface Org {
  id: string;
  name: string;
  projectIds: string[];
  createdAt: number;
}

export interface OrgState {
  version: 1;
  org: Org;
  projects: OrgProject[];
}
