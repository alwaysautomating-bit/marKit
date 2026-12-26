import type { MarketType, MarketingKit, Note } from '../types';
import type { ApprovalState } from '../registry';

/** Which repo seed a project's registry comes from. */
export type SeedKey = 'blue-dot' | 'local-hero' | 'range-material';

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

/** A working draft of a registry asset, made from the capture pile or an upload. */
export interface AssetDraft {
  /** Markdown. */
  body: string;
  origin: 'generated' | 'uploaded' | 'written';
  /** Capture notes it came from. */
  sourceNoteIds: string[];
  /** What the drafter said is still missing. */
  gaps?: string[];
  updatedAt: number;
}

export type CampaignStatus = 'planning' | 'producing' | 'live' | 'done';
export type DeliverableStatus = 'todo' | 'drafting' | 'review' | 'done';

/** One registry asset this campaign needs, with its own status for the campaign. */
export interface CampaignDeliverable {
  code: string;
  status: DeliverableStatus;
  due?: string;
  note?: string;
}

/** A time-boxed push with its own strategy, deliverables and results. */
export interface Campaign {
  id: string;
  name: string;
  status: CampaignStatus;
  start?: string;
  end?: string;
  /** Strategy and results text by section key (see src/campaigns/model.ts). */
  sections: Record<string, string>;
  deliverables: CampaignDeliverable[];
  /** Repo folder with the campaign's files, if any. */
  folder?: string;
  createdAt: number;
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
  /** Campaigns. Undefined means: show the repo seed's campaigns until the first edit. */
  campaigns?: Campaign[];
  /** Drafts by asset code. */
  drafts?: Record<string, AssetDraft>;
  workspace: Workspace;
  /** Story briefs, for publication projects. */
  editorial?: Story[];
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
  /** Repo seeds already added once; a deleted seed project isn't re-added. */
  seedsAdded?: SeedKey[];
}

export type StoryStatus = 'idea' | 'briefed' | 'drafting' | 'published';

/** The five fields required before an editorial piece is generated. */
export interface StoryBrief {
  audience: string;
  currentBelief: string;
  desiredBelief: string;
  desiredAction: string;
  commercialConnection: string;
}

export interface Story {
  id: string;
  title: string;
  pillar: string;
  stage: string;
  brief: StoryBrief;
  status: StoryStatus;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}
