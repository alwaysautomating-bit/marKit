/**
 * Who does the work, and what a piece of work needs before it starts.
 *
 * Hats: five consolidated roles a small team (or one person) can wear. Every
 * specialist marketing role maps to one hat, and every registry asset has a
 * hat that owns it.
 *
 * Kits: the kinds of work a brand does (a campaign, ongoing content, a
 * website, sales). Each kit lists what has to exist before work starts and
 * what the work produces, as registry codes, so readiness can be checked
 * against a brand's records automatically.
 *
 * Reference: brands/MARKETING_WORK_MAP.md.
 */
import { DEFINITIONS_BY_CODE } from './catalog';
import type { ApprovalState, AssetDefinition, AssetRecord, CategoryCode } from './types';

export type HatId = 'owner' | 'creative' | 'design' | 'writer' | 'ops';

export interface Hat {
  id: HatId;
  name: string;
  /** What this hat is responsible for. */
  does: string;
  /** The specialist roles a bigger team would split this hat into. */
  covers: string[];
}

export const HATS: Hat[] = [
  {
    id: 'owner',
    name: 'Owner & strategy',
    does: 'Sets direction and signs off: positioning, lines, voice, claims, pricing, anything that commits the company.',
    covers: ['Brand strategist', 'Brand manager', 'Product marketing (pricing, proposals)'],
  },
  {
    id: 'creative',
    name: 'Creative lead',
    does: 'Decides how the brand and each campaign look and feel, and keeps everything on that direction.',
    covers: ['Creative director', 'Art director', 'Identity designer'],
  },
  {
    id: 'design',
    name: 'Designer & producer',
    does: 'Makes the visual and built things: layouts, the design system, web pages, social graphics, video, print.',
    covers: ['Graphic designer', 'Design-system engineer', 'Web designer and developer', 'Photographer', 'Motion designer', 'Video editor', 'Print and merch production'],
  },
  {
    id: 'writer',
    name: 'Writer & editor',
    does: 'Writes and edits everything with words in it, in the right voice, and checks it against the claims table.',
    covers: ['Copywriter', 'Content strategist', 'Editor', 'Writers'],
  },
  {
    id: 'ops',
    name: 'Channels & ops',
    does: 'Gets work out and back: calendar, posting, community, paid placements, rights and licenses, measurement.',
    covers: ['Social media manager', 'Community manager', 'Media buyer', 'Marketing ops', 'Analyst', 'Rights and licensing'],
  },
];

export const HATS_BY_ID = new Map(HATS.map((h) => [h.id, h]));

const CATEGORY_HAT: Record<CategoryCode, HatId> = {
  FND: 'owner',
  STR: 'owner',
  RES: 'creative',
  IDN: 'creative',
  CLR: 'creative',
  TYP: 'creative',
  GFX: 'creative',
  PHO: 'design',
  LAY: 'design',
  DSN: 'design',
  WEB: 'design',
  SOC: 'design',
  CMP: 'design',
  SAL: 'writer',
  EDT: 'writer',
  PHY: 'design',
  MOT: 'design',
  PRS: 'creative',
};

/** Assets whose owner differs from their category's default. */
const HAT_OVERRIDES: Record<string, HatId> = {
  // Words inside the strategy layer: the writer drafts, the owner approves.
  'FND-002': 'writer', // Brand origin story
  'FND-010': 'writer', // Brand narrative
  'FND-011': 'writer', // Messaging hierarchy
  'FND-013': 'writer', // Tagline library
  'STR-009': 'ops', // Channel plan
  'STR-013': 'ops', // Measurement framework
  'FND-018': 'creative', // Taste library
  'FND-019': 'owner', // Design decision log
  'FND-020': 'creative', // Rejection archive
  // Rights and licenses.
  'TYP-012': 'ops', // Font licensing registry
  'PHO-021': 'ops', // Image rights registry
  'PHO-022': 'ops', // Attribution rules
  // Social: recurring editorial formats are written first.
  ...Object.fromEntries(Array.from({ length: 16 }, (_, i) => [`SOC-${String(i + 5).padStart(3, '0')}`, 'writer' as HatId])),
  'SOC-037': 'writer', // Profile bio
  'SOC-038': 'ops', // Content calendar
  'SOC-039': 'ops', // Community management guide
  // Campaigns.
  'CMP-015': 'writer', // Campaign email suite
  'CMP-017': 'owner', // Campaign brief
  'CMP-018': 'ops', // Campaign results report
  // Sales: commitments sit with the owner.
  'SAL-007': 'owner', // Proposal template
  'SAL-008': 'owner', // Pricing guide
  // Guidelines are the brand manager's job.
  'PRS-013': 'owner', // Brand guidelines
};

export function hatFor(code: string): HatId {
  const def = DEFINITIONS_BY_CODE.get(code);
  return HAT_OVERRIDES[code] ?? (def ? CATEGORY_HAT[def.category] : 'owner');
}

export type KitId = 'brand' | 'campaign' | 'ongoing' | 'website' | 'sales';

export interface KitItem {
  code: string;
  /** Optional items are worth checking but don't block the work. */
  optional?: boolean;
  /** Why this item is on the list for this kind of work. */
  why?: string;
}

export interface Kit {
  id: KitId;
  name: string;
  /** Org, brand or campaign: where the work happens. */
  scope: 'brand' | 'campaign';
  description: string;
  /** Has to exist, at least in draft, before the work starts. */
  before: KitItem[];
  /** What the work makes. */
  produces: KitItem[];
}

const item = (code: string, why?: string, optional?: boolean): KitItem => ({ code, why, optional });
const opt = (code: string, why?: string): KitItem => item(code, why, true);

/** What every kind of work leans on. */
const CORE: KitItem[] = [
  item('FND-001', 'The brief every piece answers to'),
  item('FND-005', 'What we say we are'),
  item('FND-012', 'How it should sound'),
  item('FND-015', 'What we can and can’t claim'),
];

export const KITS: Kit[] = [
  {
    id: 'brand',
    name: 'Brand system',
    scope: 'brand',
    description: 'The foundation every other kind of work inherits. Finish the launch-critical set before anything applied.',
    before: [],
    produces: [
      ...CORE,
      item('FND-003'), item('FND-008'), item('FND-011'), item('FND-013'),
      item('STR-001', 'What marketing has to deliver'),
      item('STR-004', 'Which audiences first'),
      item('STR-006', 'What you sell and how offers ladder'),
      item('STR-009', 'Where you show up'),
      opt('STR-013', 'Needed before the first results report'),
      opt('STR-014', 'The one-page plan, once the pieces exist'),
      item('FND-019', 'Record decisions as they’re made, from day one'),
      opt('FND-018', 'Distill the decision log into rules of taste once there are a few'),
      opt('FND-020', 'Keep what didn’t make it, and why'),
      item('RES-001'), item('RES-016'),
      item('IDN-001'), item('IDN-003'), item('IDN-005'), item('IDN-014'), item('IDN-016'),
      item('CLR-001'), item('CLR-004'), item('CLR-010'),
      item('TYP-001'), item('TYP-003'), item('TYP-008'), item('TYP-012'),
      item('LAY-001'), item('LAY-004'), item('DSN-001'),
      opt('PHO-021', 'Before any licensed photo is used'),
      item('PRS-001'), opt('PRS-013', 'The complete guidelines, once the system settles'),
    ],
  },
  {
    id: 'campaign',
    name: 'Campaign',
    scope: 'campaign',
    description: 'A time-boxed push with its own idea and look. It inherits the brand system and adds a brief, an identity and placements.',
    before: [
      ...CORE,
      item('FND-008', 'Who the campaign is for'),
      item('FND-011', 'Which brand message it carries'),
      item('STR-004', 'Which audience this campaign is for, from the ranked list'),
      item('STR-009', 'Where it will run'),
      item('STR-011', 'Where this campaign sits in the year'),
      item('STR-013', 'How you’ll know it worked'),
      opt('STR-007', 'The proof points the campaign can use'),
      opt('FND-018', 'Pick the register before the first draft'),
      item('IDN-001'), item('CLR-010'), item('TYP-008'), item('LAY-001'),
    ],
    produces: [
      item('CMP-017', 'Write this first: everything else follows it'),
      item('CMP-001'), item('CMP-002'),
      opt('CMP-003', 'If the campaign has a name worth a mark'),
      opt('CLR-005', 'If the look departs from the brand palette'),
      opt('TYP-007', 'If it needs a specialty face'),
      opt('GFX-003', 'If it has recurring characters'),
      item('SOC-038', 'The campaign’s slots on the calendar'),
      opt('SOC-035'), opt('CMP-004'), opt('CMP-005'),
      item('CMP-014', 'Where the campaign sends people'),
      opt('CMP-015'), opt('CMP-016'),
      opt('SOC-039', 'Campaigns draw comments; have the rules ready'),
      opt('PRS-012', 'To show the whole campaign in one place'),
      item('CMP-018', 'Close the loop'),
      opt('FND-020', 'Log the rejected concepts and why'),
    ],
  },
  {
    id: 'ongoing',
    name: 'Ongoing content',
    scope: 'brand',
    description: 'The always-on work between campaigns: social, founder posts, video, newsletter.',
    before: [
      ...CORE,
      item('STR-009', 'Which channels, what each is for, cadence'),
      opt('STR-010', 'The themes posts keep returning to'),
      item('IDN-016'), item('CLR-010'), item('LAY-004'),
    ],
    produces: [
      item('SOC-001'), item('SOC-002'), item('SOC-037'),
      item('SOC-038', 'What goes out when'),
      item('SOC-039', 'How to handle replies'),
      item('SOC-006'), item('SOC-010'), opt('SOC-014'), opt('SOC-019'),
      opt('SOC-023', 'Video intro'), opt('SOC-024', 'Video outro'), opt('SOC-025'),
      opt('EDT-007'), opt('EDT-010'),
      opt('STR-013', 'So the monthly look-back measures something'),
    ],
  },
  {
    id: 'website',
    name: 'Website',
    scope: 'brand',
    description: 'The site and its pages.',
    before: [...CORE, item('FND-011'), item('IDN-014'), item('DSN-001'), opt('PHO-015', 'Images that take text')],
    produces: [
      item('WEB-001'), item('WEB-002'), item('WEB-003'), item('WEB-012'), item('WEB-017'),
      opt('WEB-004'), opt('WEB-006'), opt('WEB-007'), opt('WEB-013'), opt('WEB-014'), opt('WEB-015'),
    ],
  },
  {
    id: 'sales',
    name: 'Sales',
    scope: 'brand',
    description: 'What a prospect sees when they’re deciding: one-pagers, decks, proposals, pricing.',
    before: [...CORE, item('FND-008'), opt('STR-006', 'The offers being sold'), opt('STR-007', 'What you can prove'), item('LAY-001'), opt('SAL-008', 'Pricing has to be settled before proposals go out')],
    produces: [
      item('SAL-001'), item('SAL-002'), item('SAL-004'), item('SAL-007'),
      opt('SAL-003'), opt('SAL-006'), opt('SAL-009'), opt('SAL-010'), opt('SAL-011'),
    ],
  },
];

export const KITS_BY_ID = new Map(KITS.map((k) => [k.id, k]));

/** Which kinds of work need an asset, and whether before starting or as output. */
export function kitsFor(code: string): { kit: Kit; section: 'before' | 'produces'; optional: boolean }[] {
  const out: { kit: Kit; section: 'before' | 'produces'; optional: boolean }[] = [];
  for (const kit of KITS) {
    for (const section of ['before', 'produces'] as const) {
      const it = kit[section].find((i) => i.code === code);
      if (it) out.push({ kit, section, optional: !!it.optional });
    }
  }
  return out;
}

export interface HatLoad {
  hat: HatId;
  /** Distinct assets across all kits this hat owns that aren't approved yet. */
  open: number;
  /** Required before-you-start items that are missing: these block work. */
  blocking: number;
}

/** Open and blocking work per hat for one brand's records. */
export function hatLoad(records: AssetRecord[]): HatLoad[] {
  const byCode = new Map(records.map((r) => [r.definitionCode, r]));
  const open = new Map<HatId, Set<string>>();
  const blocking = new Map<HatId, Set<string>>();
  for (const kit of KITS) {
    for (const section of ['before', 'produces'] as const) {
      for (const it of kit[section]) {
        const readiness = readinessOf(byCode.get(it.code)?.approvalState ?? 'not_started');
        if (readiness === 'ready') continue;
        const hat = hatFor(it.code);
        if (!open.has(hat)) open.set(hat, new Set());
        open.get(hat)!.add(it.code);
        if (readiness === 'missing' && section === 'before' && !it.optional) {
          if (!blocking.has(hat)) blocking.set(hat, new Set());
          blocking.get(hat)!.add(it.code);
        }
      }
    }
  }
  return HATS.map((h) => ({ hat: h.id, open: open.get(h.id)?.size ?? 0, blocking: blocking.get(h.id)?.size ?? 0 }));
}

/** Approved = ready; concept or in review = drafted; not started = missing. */
export type Readiness = 'ready' | 'drafted' | 'missing';

export function readinessOf(state: ApprovalState): Readiness {
  if (state === 'approved') return 'ready';
  if (state === 'concept' || state === 'in_review') return 'drafted';
  return 'missing';
}

export interface KitRow {
  item: KitItem;
  def: AssetDefinition;
  record?: AssetRecord;
  hat: HatId;
  readiness: Readiness;
  section: 'before' | 'produces';
}

export function kitRows(kit: Kit, records: AssetRecord[]): KitRow[] {
  const byCode = new Map(records.map((r) => [r.definitionCode, r]));
  const rows: KitRow[] = [];
  for (const section of ['before', 'produces'] as const) {
    for (const it of kit[section]) {
      const def = DEFINITIONS_BY_CODE.get(it.code);
      if (!def) throw new Error(`Kit ${kit.id} lists unknown code ${it.code}`);
      const record = byCode.get(it.code);
      rows.push({ item: it, def, record, hat: hatFor(it.code), readiness: readinessOf(record?.approvalState ?? 'not_started'), section });
    }
  }
  return rows;
}

export interface KitSummary {
  ready: number;
  drafted: number;
  missing: number;
  /** Required (non-optional) items still missing. These block the work. */
  blocking: KitRow[];
}

export function summarizeKit(rows: KitRow[]): KitSummary {
  const count = (r: Readiness) => rows.filter((x) => x.readiness === r).length;
  return {
    ready: count('ready'),
    drafted: count('drafted'),
    missing: count('missing'),
    blocking: rows.filter((x) => x.readiness === 'missing' && !x.item.optional && x.section === 'before'),
  };
}
