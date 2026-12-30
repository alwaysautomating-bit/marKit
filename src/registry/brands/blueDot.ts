/**
 * Blue Dot Technology — applied AI from Dallas, Texas.
 * Source package: brands/blue-dot-technology/ (imported design-system export).
 *
 * Each entry maps a registry asset to the file(s) in the package that cover it.
 * Nothing is marked approved: decisions are recorded but not signed off,
 * and photography is in progress and placeholder art/images, so foundations and
 * systems sit "in_review" and placeholder-based templates sit "concept".
 */
import { createBrandRegistry, type BrandRef } from '../records';
import type { ApprovalState, AssetRecord, UsageRights } from '../types';

export const BLUE_DOT: BrandRef = { id: 'blue-dot-technology', name: 'Blue Dot Technology', prefix: 'BD' };

const PKG = 'brands/blue-dot-technology';

interface Coverage {
  sources: string[];
  state: ApprovalState;
  rights?: UsageRights;
  notes?: string;
}

/** Registry code → what in the package covers it. */
export const BLUE_DOT_COVERAGE: Record<string, Coverage> = {
  // 01 Brand foundations
  'FND-001': { sources: ['marketing-strategy-brief-2027.md'], state: 'in_review', notes: 'Marketing Strategy Brief 2027 V1.0.' },
  'FND-003': { sources: ['marketing-strategy-brief-2027.md'], state: 'in_review', notes: 'Strategic North Star (§17) and objectives (§02).' },
  'FND-004': { sources: ['marketing-strategy-brief-2027.md'], state: 'in_review', notes: 'Brand principles (§14).' },
  'FND-005': { sources: ['marketing-strategy-brief-2027.md', '../BRAND_ARCHITECTURE.md'], state: 'in_review', notes: 'Positioning statement (§05). Blue Dot = build AI capability; Local Hero = get the work done.' },
  'FND-008': { sources: ['marketing-strategy-brief-2027.md'], state: 'in_review', notes: 'Primary SMB, strategic enterprise, educational audiences (§04).' },
  'FND-009': { sources: ['campaign-platform.md'], state: 'in_review', notes: 'Dallas 1958 lineage; claims table with sources.' },
  'FND-011': { sources: ['campaign-platform.md'], state: 'in_review', notes: 'Master line decided: The future of work has a Texas address. Action line PUT AI TO WORK. supports it.' },
  'FND-012': { sources: ['brand-voice.md', 'communication-pushback-guide.md', 'voice-of-laura/SKILL.md', 'voice-of-laura/mental-models.md', 'README.md'], state: 'approved', notes: 'Brand Voice v1.0.0 approved Dec 22, 2026 (company voice, governs). Communication & Pushback Guide v1.1 (comment modes, Blue-Box Stop, creator channel). Voice of Laura skill (founder and personal writing).' },
  'FND-013': { sources: ['campaign-platform.md', 'brand-voice.md'], state: 'approved', notes: 'Approved with Brand Voice v1.0.0 (Dec 22, 2026). Master: The future of work has a Texas address. · Tagline: Less hype. More horsepower. · Essence: Good work. Better tools. · Brand line: Build the capability. · Action: PUT AI TO WORK. · Texas has range. · Less theater. More working technology. · Copy library: Brand Voice §15.' },
  'FND-018': { sources: ['taste/README.md', 'taste/typography.md', '../TASTE_LIBRARY.md'], state: 'concept', notes: 'Typography registers (declarative, editorial, documentary, functional) and eight proposed rules of taste. Other domains start when their first decision lands.' },
  'FND-019': { sources: ['decisions/README.md', 'decisions/BD-TYPE-001.md', 'decisions/BD-TYPE-002.md', 'decisions/BD-TYPE-003.md', 'decisions/BD-LAY-001.md'], state: 'in_review', notes: 'BD-LAY-001 accepted Dec 30, 2026: left-aligned by default, never a lone centred headline on the first screen. BD-TYPE-003 accepted Dec 30, 2026: four-face family, Anybody used sparingly, Inter 800 for campaign headlines. BD-TYPE-001 accepted Dec 24, 2026: Anybody Black 900 for declarative display, in tokens since Dec 25. BD-TYPE-002 accepted Dec 26, 2026: one sentence per line in stacked headlines, shrink to fit.' },
  'FND-020': { sources: ['rejections/README.md', 'rejections/2026-12-24-serif-led-hero.md'], state: 'concept', notes: 'First entry logged; images not in the repo yet.' },
  'FND-002': { sources: ['README.md', 'campaign-platform.md', 'content/drafts/03-i-had-to-ai-enable-myself.md', 'story/README.md', 'story/cosmos-and-me.md', 'story/the-digital-bow.md', 'story/a-little-mask-empire.md'], state: 'concept', notes: 'Twill & Tassel mask business (2020). Dallas 1958 lineage (first working integrated circuit); founder origin draft 03; founder journey (The Cosmos and Me, March 2026, where the Pale Blue Dot connects to the name; The Digital Bow, precision over volume). Lab-story photography in progress.' },
  'FND-014': { sources: ['story-as-marketing.md'], state: 'in_review', notes: 'Story is the marketing.' },
  'FND-015': { sources: ['campaign-platform.md', 'README.md', 'marketing-strategy-brief-2027.md'], state: 'in_review', notes: 'Claims we can/can’t make; no third-party marks; strategic sacrifice (§06).' },
  // 18 Marketing strategy (sections of the 2027 brief)
  'STR-001': { sources: ['marketing-strategy-brief-2027.md'], state: 'concept', notes: 'Brief §02 Business objectives: near-, medium- and long-term outcomes named. Gap: no numbers or dates.' },
  'STR-002': { sources: ['marketing-strategy-brief-2027.md'], state: 'in_review', notes: 'Brief §03 Market thesis.' },
  'STR-003': { sources: ['marketing-strategy-brief-2027.md'], state: 'concept', notes: 'Brief §05 Competitive positioning. Gap: positioning is written, the named alternatives a customer would compare are thin.' },
  'STR-004': { sources: ['marketing-strategy-brief-2027.md'], state: 'concept', notes: 'Brief §04 Target market: primary SMB, strategic growth, educational. Gap: the order is implied, not stated with reasons.' },
  'STR-005': { sources: ['marketing-strategy-brief-2027.md'], state: 'in_review', notes: 'Brief §06 Strategic sacrifice.' },
  'STR-006': { sources: ['marketing-strategy-brief-2027.md'], state: 'in_review', notes: 'Brief §08 Offer architecture: Discover, Engineer, Implement, Enable, Sustain. Gap: entry points and prices not set.' },
  'STR-007': { sources: ['marketing-strategy-brief-2027.md', 'campaign-platform.md'], state: 'concept', notes: 'Brief §10 Reasons to believe, plus the claims table in the campaign platform. Gap: evidence link per claim.' },
  'STR-008': { sources: ['marketing-strategy-brief-2027.md'], state: 'concept', notes: 'Brief §11 Marketing strategy: demand generation, demand capture, direct business development, retention. Gap: the path from stranger to customer is not mapped step by step.' },
  'STR-009': { sources: ['marketing-strategy-brief-2027.md', 'brand-voice.md', 'README.md'], state: 'concept', notes: 'Brief §12 channel table (seven channels, audience and purpose each); Brand Voice §12 and §14. Gap: cadence, and which channels to skip.' },
  'STR-010': { sources: [], state: 'not_started', notes: 'Missing for Blue Dot. (Range & Material has editorial pillars.) The brief §12 says to reuse research and engineering work across audiences, which is a start.' },
  'STR-011': { sources: ['marketing-strategy-brief-2027.md', 'campaigns/toxic-tech/README.md'], state: 'concept', notes: 'Brief §13 launch campaigns (Business Glow-Up, Be the AI Guy, The Future of Work Has a Texas Address) and §16 priorities; Toxic Tech planning. Gap: months not set.' },
  'STR-012': { sources: [], state: 'not_started', notes: 'Missing: no budget, hours or hat assignments written.' },
  'STR-013': { sources: ['marketing-strategy-brief-2027.md'], state: 'concept', notes: 'Brief §15 Marketing performance: commercial, authority and educational metrics. Gap: no baselines, targets or review dates.' },
  'STR-014': { sources: ['marketing-strategy-brief-2027.md'], state: 'concept', notes: 'The 2027 brief is the current annual plan. Gaps: content pillars (STR-010) and budget (STR-012) are not written.' },
  // 02 Research & direction
  'RES-009': { sources: ['material-campaigns.md', 'assets/Materials/cowhide-source.png'], state: 'concept' },
  'RES-016': { sources: ['story-as-marketing.md', 'README.md'], state: 'in_review', notes: 'Four visual reference directions.' },
  // 03 Identity
  'IDN-005': { sources: ['README.md'], state: 'concept', notes: 'Interim typeset wordmark (Instrument Serif italic + cobalt dot) until a real mark exists.' },
  // 04 Color
  'CLR-001': { sources: ['tokens.json', 'tokens.css'], state: 'in_review', notes: 'cobalt, slate, paper' },
  'CLR-003': { sources: ['tokens.json'], state: 'in_review', notes: 'sky, sage, stamp-red' },
  'CLR-004': { sources: ['tokens.json'], state: 'in_review', notes: 'paper, paper-deep, slate-muted' },
  'CLR-007': { sources: ['README.md', 'tokens.json'], state: 'in_review' },
  'CLR-009': { sources: ['tokens.json', 'material-campaigns.md'], state: 'in_review', notes: 'Contrast ratios recorded per pairing.' },
  'CLR-010': { sources: ['tokens.json', 'tokens.css'], state: 'in_review' },
  // 05 Typography
  'TYP-001': { sources: ['tokens.json', 'decisions/BD-TYPE-001.md', 'taste/typography.md'], state: 'approved', notes: 'Anybody Black 900, uppercase, slightly tightened. BD-TYPE-001, accepted Dec 24, 2026.' },
  'TYP-002': { sources: ['tokens.json'], state: 'in_review', notes: 'Instrument Serif' },
  'TYP-003': { sources: ['tokens.json', 'decisions/BD-TYPE-003.md'], state: 'approved', notes: 'Be Vietnam Pro (--font-body) for reading and UI; Lora for editorial reading. BD-TYPE-003.' },
  'TYP-005': { sources: ['tokens.json'], state: 'in_review', notes: 'JetBrains Mono' },
  'TYP-007': { sources: ['tokens.json', 'decisions/BD-TYPE-003.md'], state: 'approved', notes: 'Inter 800, tight: campaign headlines only. BD-TYPE-003, accepted Dec 30, 2026.' },
  'TYP-008': { sources: ['tokens.css'], state: 'in_review' },
  'TYP-013': { sources: ['tokens.css'], state: 'in_review' },
  // 06 Graphic language
  'GFX-002': { sources: ['components/KeepsakePoster', 'components/Chip3D'], state: 'concept', notes: 'Original object illustrations (chip, calculator, luggable, tower, Texas map).' },
  'GFX-003': { sources: ['campaigns/toxic-tech/campaign-bible.md', 'campaigns/toxic-tech/character-bible.md', 'campaigns/toxic-tech/README.md'], state: 'concept', notes: 'Toxic Tech campaign (planning): the Healed Millennial Mom (character bible added) and the Oil Barons.' },
  'GFX-008': { sources: ['components/bundle.css'], state: 'in_review', notes: 'Punch-card hole grid (.punch)' },
  'GFX-009': { sources: ['components/bundle.css'], state: 'in_review', notes: '2% grain overlay (.grain)' },
  'GFX-010': { sources: ['README.md'], state: 'concept' },
  // 07 Photography
  'PHO-003': { sources: ['assets/Photography'], state: 'concept', rights: 'pending_verification', notes: 'Placeholder Dallas views; provenance unrecorded.' },
  'PHO-013': { sources: ['assets/Photography'], state: 'concept', rights: 'pending_verification' },
  'PHO-018': { sources: ['material-campaigns.md'], state: 'in_review', notes: 'Crop log as x/y/w fractions.' },
  // 08 Layout
  'LAY-007': { sources: ['components/PortraitPair'], state: 'concept' },
  'LAY-009': { sources: ['components/TypeTile', 'components/LineStack', 'decisions/BD-TYPE-002.md'], state: 'concept', notes: 'Stacked-word tiles; LineStack sets one sentence per line, sized to fit (BD-TYPE-002).' },
  'LAY-014': { sources: ['decisions/BD-LAY-001.md', 'taste/layout.md', 'rejections/2026-12-30-centred-headline-first-screen.md'], state: 'approved', notes: 'BD-LAY-001, accepted Dec 30, 2026: never centre text; left-aligned is the default. The first screen is never a lone centred headline.' },
  'LAY-013': { sources: ['tokens.css'], state: 'in_review' },
  // 09 Digital design system
  'DSN-001': { sources: ['tokens.json', 'tokens.css'], state: 'in_review' },
  // 10 Website
  'WEB-001': { sources: ['../BRAND_ARCHITECTURE.md'], state: 'concept', notes: 'What we do: AI STRATEGY WITH WORKING PARTS. (Option B selected). Common name Blue Dot Dallas; business name Blue Dot Technology.' },
  // 11 Social
  'SOC-005': { sources: ['components/TypeTile'], state: 'concept' },
  'SOC-009': { sources: ['content/drafts/01-future-of-work-texas-address.md', 'content/drafts/02-five-standards-ai-enabled.md', 'content/drafts/04-why-operators-dont-trust-transformation.md'], state: 'concept', notes: 'LinkedIn cuts of articles 01, 02, 04.' },
  'SOC-010': { sources: ['content/drafts/03-i-had-to-ai-enable-myself.md', 'content/drafts/journal-01-ai-needs-a-pr-campaign.md', 'voice-of-laura/SKILL.md'], state: 'concept', notes: 'Founder voice: 03 and Journal 01. Draft and check against the Voice of Laura skill.' },
  'SOC-023': { sources: ['content/founder-video-kit.md'], state: 'concept', notes: 'Founder video open copy: three intros, the origin beat and the "Here\'s what I know about…" segment line. Title card design not started.' },
  'SOC-024': { sources: ['content/founder-video-kit.md'], state: 'concept', notes: 'Founder video close copy and signature phrases. Title card design not started.' },
  'SOC-040': { sources: ['content/founder-video-kit.md'], state: 'concept', notes: 'Video tab: four formats (how-to, review, story, sketch), checks, shoot sheet download. No scripts saved in the repo yet.' },
  'SOC-041': { sources: ['content/b-roll-guide.md'], state: 'concept', notes: 'B-roll guide and 24-shot starter kit. No footage yet; tracked in Video → B-roll.' },
  'SOC-039': { sources: ['communication-pushback-guide.md'], state: 'in_review', notes: 'Communication & Pushback Guide v1.1: five comment modes, the Blue-Box Stop, accountability boundary.' },
  'CMP-017': { sources: ['campaigns/toxic-tech/campaign-bible.md', 'campaigns/toxic-tech/README.md', 'campaigns/toxic-tech/copy/launch-post.md', 'campaigns/build-once-elevate-everyone/README.md', 'campaigns/engineering-archives/README.md', 'campaigns/state-of-enterprise-ai/README.md'], state: 'concept', notes: 'Toxic Tech campaign bible (planning). Each new campaign gets its own brief in campaigns/<name>/.' },
  'SOC-035': { sources: ['campaigns/toxic-tech/carousel-posts-overview.png', 'campaigns/toxic-tech/README.md', 'campaigns/build-once-elevate-everyone/carousel.pdf'], state: 'concept', notes: 'Four Toxic Tech carousels (19 slides, source files not in the repo). Build Once, Elevate Everyone: 10-slide five-level enablement carousel, in review.' },
  'SOC-007': { sources: ['campaigns/toxic-tech/README.md'], state: 'concept', notes: 'Animated quote cards: Red Flags, No Longer Tolerated, Green Flags, Things She Says. MP4s in the blue-dot-design-system studio.' },
  'SOC-008': { sources: ['campaigns/engineering-archives/exhibit-009.png', 'content/ideas/laura-the-pioneer-bae.md'], state: 'concept', notes: 'Exhibit 009: BAE three-way benchmark (synthetic, in-sample). Verify before posting.' },
  'SOC-018': { sources: ['campaigns/engineering-archives/README.md', 'campaigns/engineering-archives/july-receipts-linkedin-posts.md'], state: 'concept', notes: 'From the Engineering Archives: exhibits 001–009 and July receipts posts 01–06.' },
  'SOC-038': { sources: ['content/ideas/README.md'], state: 'concept', notes: 'Posting calendar not started; open items and parked ideas listed.' },
  'SOC-022': { sources: ['campaigns/state-of-enterprise-ai/run-sheet.md'], state: 'concept', notes: 'State of Enterprise AI long-form video: 10-section run sheet. Not recorded.' },
  'MOT-004': { sources: ['campaigns/toxic-tech/README.md'], state: 'concept', notes: 'Kinetic quote cards (punch-phrase reveal) rendered in the blue-dot-design-system studio.' },
  'PHY-009': { sources: ['campaigns/toxic-tech/README.md'], state: 'concept', notes: 'Tees: Closure is a data export · Audacity · Financially unavailable. Mockups in the studio.' },
  'SOC-031': { sources: ['components/SocialFrames'], state: 'concept' },
  'SOC-033': { sources: ['components/SocialFrames'], state: 'concept' },
  // 12 Campaigns
  'CMP-001': { sources: ['components/HideCampaign'], state: 'concept', rights: 'pending_verification', notes: 'Hide source needs print-res scan and licence.' },
  'CMP-002': { sources: ['material-campaigns.md', 'components/CropSheet'], state: 'in_review' },
  'CMP-004': { sources: ['components/KeepsakePoster'], state: 'concept' },
  'CMP-011': { sources: ['components/Wheatpaste'], state: 'concept' },
  'CMP-012': { sources: ['components/MainframeAd'], state: 'concept' },
  'CMP-013': { sources: ['components/MatchbookTruck'], state: 'concept' },
  // 14 Editorial
  'EDT-007': { sources: ['components/JournalCard', 'content/drafts/journal-01-ai-needs-a-pr-campaign.md'], state: 'concept', notes: 'Journal Entry 01 drafted.' },
  'EDT-003': { sources: ['content/drafts/01-future-of-work-texas-address.md', 'content/drafts/02-five-standards-ai-enabled.md', 'content/drafts/04-why-operators-dont-trust-transformation.md'], state: 'concept', notes: 'Company-voice articles 01, 02, 04 drafted; review in content/README.md.' },
  // 12 Campaigns (strategy)
  'CMP-008': { sources: ['marketing-strategy-brief-2027.md'], state: 'concept', notes: 'Launch campaign: The Future of Work Has a Texas Address (§13).' },
  // 13 Sales
  'SAL-002': { sources: ['marketing-strategy-brief-2027.md'], state: 'concept', notes: 'Offer architecture: Discover / Engineer / Implement / Enable / Sustain (§08); portfolio (§10).' },
  // 15 Physical
  'PHY-021': { sources: ['components/MatchbookTruck'], state: 'concept' },
};

/** Blue Dot records: everything covered by the package is active and populated. */
export function createBlueDotRegistry(): AssetRecord[] {
  const records = createBrandRegistry(BLUE_DOT, { launchOnly: true });
  for (const r of records) {
    const c = BLUE_DOT_COVERAGE[r.definitionCode];
    if (!c) continue;
    r.active = true;
    r.version = '1.0';
    r.approvalState = c.state;
    r.usageRights = c.rights ?? r.usageRights;
    r.sourceReferences = c.sources.map((s) => `${PKG}/${s}`);
    r.notes = c.notes;
  }
  return records;
}
