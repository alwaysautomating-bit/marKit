# Plan: the strategy slice

Status: steps 1 and 2 built December 26, 2026 (strategy in the registry; Campaigns tab with strategy, deliverables, calendar, results and brief). Input: the State of Everything registry v0.3 (Python CLI, `state-of-everything-registry-v0.3.zip`) built in another thread, compared against marKit as of commit `92b6a27`.

## What the State of Everything (SOE) v0.3 is

A file-based registry and CLI. No UI. 361 asset types in 20 categories, one YAML file per asset, an event log for provenance. Its 35 tests pass.

| SOE feature | How it works | In marKit today |
|---|---|---|
| Catalog | 20 categories; adds 18 Verbal identity & style rules, 19 Exact copy & platform specs, 20 Marketing strategy | 17 categories, 305 assets. No verbal, copy or strategy categories |
| Dependencies | Per-asset `needs`; category needs point at that category's anchor assets | Category-level `dependsOn` plus a few per-asset `dependsOn` |
| Tiers | core / standard / extended, used by `init --profile` | `launchCritical` flag, starter sets |
| States | collecting, exploring, developing, refining, approved, locked, superseded | not started, concept, in review, approved, deprecated |
| Locking | Locked versions are frozen and canonical; change means a new version that supersedes. Locking waits on upstream locks unless a human overrides with a reason | None. Approval is a click |
| Human-only decisions | `approve` and `lock` refuse an agent | Implied: Capture never approves |
| Drift | Upstream changes after a lock flag dependents for review | None |
| Provenance | Every action logged with who and on what authority (stated, interpreted, proposed, decided) | Browser edits only; no log |
| Intake | `collect` puts files, URLs, text in a pile and proposes placements; a human files them | The Capture tab does the same, in the UI, with AI matching and drafting |
| Briefs | `brief <asset>` writes a production brief from locked upstream values | The Capture drafter writes production briefs for visual assets |
| Voice rules | Lint against no-AI-tells rules R1–R10, replacement table, brand names, platform field limits | Voice lives in docs (brand-voice.md, Voice of Laura skill); nothing checks copy |
| Strategy | 14 pieces, each with the question it answers; can't be approved until the answer is written | None. Channel plan and measurement sit in Foundations (FND-016, FND-017) |
| Campaign strategy | One asset per brand, nine sections as fields, required ones gate approval; Campaign brief is generated from it | Campaign brief (CMP-017) and results report (CMP-018) as plain assets |

## Take from SOE for this slice

1. **The 14 strategy pieces and their questions**, as written. They match the list we agreed and the questions are good.
2. **The dependency chain inside strategy** (objectives → segments → offers → go-to-market → channels → pillars → roadmap; budget and measurement off objectives and channels).
3. **The answer gate**: a strategy piece can't be approved until its answer exists. In marKit the answer is the asset's draft (from Capture), so approval needs a draft.
4. **Campaign assets depend on strategy**: segment priorities, channel plan, measurement framework and campaign roadmap must be in place before campaign work shows as ready.
5. **The nine campaign strategy sections and their prompts**, and which are required.
6. **Campaign brief and the annual plan as generated roll-ups**, not hand-written assets.

## Do better than SOE

1. **Campaigns as real objects.** SOE's own stated limit is one campaign strategy per brand. marKit should hold many campaigns per brand, each with its own strategy, deliverables and results. That's step 2 below.
2. **Live deliverables.** SOE stores the deliverables list as text. In marKit it's a pick-list of registry assets with per-campaign status and hat.
3. **Brief links.** marKit has the 2027 brief, so each strategy piece links to the sections that answer it, and the gaps show up on their own.

## Skip for now

| Skip | Why | Later? |
|---|---|---|
| Locking, versions, supersede, drift | Valuable but app-wide; touches every asset, not just strategy | Yes, its own slice ("Lock and drift"). The Taste library's decision records already give the supersede pattern |
| Provenance log | Same: app-wide | With lock and drift |
| SOE's six states | marKit's five states are enough; mapping: collecting/exploring → concept, developing/refining → concept, approved → in review or approved, locked → approved (until locking exists) | Revisit with locking |
| Verbal (18) and Copy (19) categories, the linter, NAP, platform limits | Not strategy. Big and useful: about 48 assets plus a lint engine | Yes, a "Voice and copy" slice. Reuse the no-ai-tells skill |
| Tiers c/s/x | `launchCritical` and starter sets cover it | No |
| Engine packets P1–P11, `release` | The engine isn't in this repo | When the engine is |
| Porting the Python CLI | marKit is the UI. One catalog, in TypeScript | No. Keep SOE as reference |

## Decisions in this plan

- **IDs.** New category code `STR`, records `BD-STR-001` and so on. Same shape as SOE (`LH-STR-009`), so the two can be mapped by number.
- **Category number.** `18`, kept stable so existing numbers don't move. Shown with the foundation layer, after Brand foundations.
- **Channel plan and measurement move.** `FND-016` → `STR-009`, `FND-017` → `STR-013`. Old codes are retired, and a code map migrates saved browser edits and drafts on load. Readiness kits, hats, Capture triggers and the Blue Dot seed switch to the new codes.
- **Proof library's upstream.** SOE points it at "claims and substantiation rules" (Verbal). marKit has no Verbal category yet, so it depends on Brand boundaries (FND-015) and links the Blue Dot claims table in campaign-platform.md.
- **Campaign strategy is not a brand-registry asset.** It lives on each campaign. `CMP-017 Campaign brief` stays as the registry entry and becomes "generated from the campaign's strategy".

## Step 1: strategy in the registry

**Catalog** (`src/registry/catalog.ts`, `types.ts`)
- Add category `STR · Marketing strategy` (layer foundation, depends on FND).
- 14 assets, with a new optional `question` field on `AssetDefinition`:

| Code | Asset | Question | Depends on |
|---|---|---|---|
| STR-001 | Business objectives | What does marketing have to deliver this year, in numbers or named outcomes? | FND-001 |
| STR-002 | Market thesis | What is changing in the market, and why does that make this the moment? | FND-001 |
| STR-003 | Competitive landscape | Who else could the customer choose, and what is different about you? | STR-002 |
| STR-004 | Segment priorities | Which audiences come first, in what order, and why? | FND-008, STR-001 |
| STR-005 | Strategic sacrifice | What will you refuse to do or chase, even though it looks attractive? | FND-015, STR-001 |
| STR-006 | Offer architecture | What do you sell, at what entry point, and how does one offer lead to the next? | FND-005, STR-004 |
| STR-007 | Proof library | Which claims can you prove, and where is the evidence for each? | STR-006, FND-015 |
| STR-008 | Go-to-market path | How does a stranger find you, try you, and become a customer? | STR-004, STR-006 |
| STR-009 | Channel plan (was FND-016) | Which channels will you use, which will you skip, and why? | STR-008 |
| STR-010 | Content pillars | Which three or four themes will you keep returning to, and how often? | FND-011, STR-009 |
| STR-011 | Campaign roadmap | Which campaigns run in which months, and what is each for? | STR-009, STR-006, STR-010 |
| STR-012 | Budget and resourcing | How much money and time is there, and who does what? | STR-001, STR-009 |
| STR-013 | Measurement framework (was FND-017) | What will you track, with what target and review date for each? | STR-001, STR-009 |
| STR-014 | Annual marketing plan | Roll-up, generated from the pieces above | all of the above |

- `CMP` category depends on `STR`; campaign assets need STR-004, STR-009, STR-011, STR-013. CMP-018 results report depends on STR-013.
- Hats: owner for STR-001–008, 010–012, 014; ops for STR-009 and STR-013.

**Migration** (`src/org/store.ts`): a `CODE_MOVES` map (`FND-016 → STR-009`, `FND-017 → STR-013`) applied to `registryOverrides` and `drafts` on load.

**Readiness kits** (`src/registry/work.ts`): brand kit adds STR-001, STR-004, STR-006; campaign kit's "before" becomes STR-004, STR-009, STR-011, STR-013 (required) and STR-007 (optional); ongoing kit uses STR-009, STR-010, STR-013.

**Answer gate**: in asset detail, "Approved" is disabled for an asset with a `question` until it has a draft, with the question shown and a "Write the answer" link to Capture. The Capture drafter shows the question at the top and passes it to the AI so the draft answers it.

**Blue Dot seed** (`src/registry/brands/blueDot.ts`): link each piece to its 2027 brief section (`marketing-strategy-brief-2027.md#…`) and set states:

| Piece | Brief section | State | Gap noted |
|---|---|---|---|
| STR-001 | §02 Business objectives | concept | Outcomes named, no numbers or dates |
| STR-002 | §03 Market thesis | in review | |
| STR-003 | §05 Competitive positioning | concept | Positioning written; named alternatives thin |
| STR-004 | §04 Target market | concept | Three audiences described; order is implied, not stated |
| STR-005 | §06 Strategic sacrifice | in review | |
| STR-006 | §08 Offer architecture | in review | Entry price points not set |
| STR-007 | §10 Reasons to believe, campaign-platform.md claims | concept | Evidence links missing per claim |
| STR-008 | §11 Marketing strategy | concept | Demand gen/capture named; the path from stranger to customer isn't mapped |
| STR-009 | §12 Editorial and channel strategy | concept | Cadence and what to skip not written |
| STR-010 | — | not started | No pillars written for Blue Dot (Range & Material has editorial pillars) |
| STR-011 | §13 Launch campaigns, §16 priorities | concept | Campaigns named; months not set |
| STR-012 | — | not started | Missing |
| STR-013 | §15 Marketing performance | concept | Metrics listed; no targets or review dates |
| STR-014 | the brief itself | concept | |

Local Hero and Range & Material get the category with nothing filled.

**Capture**: triggers for objectives, competitors, segments, offers, proof, go-to-market, budget, roadmap, pillars.

**Docs**: registry doc regenerated (319 assets), work map updated (strategy level, gaps closed).

**Done when**: tsc and build pass; registry shows the STR category with questions; approving a strategy piece without a draft is blocked; Readiness campaign kit shows Blue Dot blocked on the strategy gaps; saved edits on FND-016/017 carry over to STR-009/013.

## Step 2: the campaign workspace

**Data** (`OrgProject.campaigns?: Campaign[]`): id, name, status (planning, producing, live, done), dates, strategy sections, deliverables, results.

**Strategy sections** (from SOE's `campaign_strategy`, prompts kept): objective*, success metrics*, audience*, belief now*, belief after*, idea*, core message*, proof points*, call to action*, channels and phasing*, budget and resources, risks and approvals*, results and learnings (after). Starred ones gate "Ready to produce".
- Success metrics pick from the measurement framework; proof points pick from the proof library (when those have drafts).
- Each section can be drafted from the Capture pile, same as assets.

**Deliverables**: pick registry assets (CMP, SOC, WEB, SAL, EDT), each with its own status for this campaign, hat and due date. Not a text field.

**Screens**: a Campaigns tab (list with status and what's blocking each), and a campaign page with four parts: Strategy, Deliverables, Calendar, Results. The brief (CMP-017) is generated from the strategy and can be downloaded.

**Seeds**: Blue Dot campaigns from §13: Business Glow-Up (Local Hero), Be the AI Guy (founder), The Future of Work Has a Texas Address, plus Toxic Tech (its campaign bible fills most of the strategy).

## Later slices this comparison surfaced

1. **Voice and copy**: Verbal and Copy categories, a linter built on the no-ai-tells rules, NAP registry, platform field limits (SOE notes its limits conflict across sources and must be checked in each app).
2. **Lock and drift**: locked versions, supersede, upstream-change review, a decision log.
3. **AI on Vercel**: move `/api/*` to Vercel functions so Capture's AI works on the deployed site.
