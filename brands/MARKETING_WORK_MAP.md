# Marketing work map

What each level of work needs, where its files live, and who does it. Built from the asset registry (`src/registry/catalog.ts`, 317 assets in 18 categories) and the files already in this repo.

The registry knows each category's **layer** (foundation, creative, applied) and what it **depends on**. On top of that, `src/registry/work.ts` adds two things: a **hat** (who owns each asset) and **kits** (what each kind of work needs). The app's **Readiness** tab checks every kit against a brand's records live, and `npm run registry:doc` writes the same check to `docs/READINESS.md`.

## The four levels

| Level | What it is | Example | Lives in |
| --- | --- | --- | --- |
| **Org** | The company and how its brands relate | Blue Dot Technology | `brands/` root |
| **Brand** (a project in the app) | One brand or publication with its own system | Blue Dot Dallas, Local Hero, Range & Material | `brands/<brand>/` |
| **Campaign** | A time-boxed push inside one brand, with its own idea and look | Break Up With Your Toxic Tech | `brands/<brand>/campaigns/<campaign>/` |
| **Piece** | One asset: a post, a page, a deck, a poster | A LinkedIn carousel | Wherever its level keeps work: `content/`, `campaigns/<campaign>/`, `components/` |

Each level inherits everything above it. A campaign never redefines the brand's voice or claims; it adds its own idea, look and placements on top.

There's also a **person** level that sits beside the brand: founder material (`story/`, `voice-of-laura/`). It feeds the brand but belongs to Laura.

## What each level needs before work starts

Registry codes in brackets. "Launch-critical" is the registry's own flag.

### Org

| Need | Registry | File |
| --- | --- | --- |
| Brand architecture: which brand does what, shared lines | (none; org-level) | `BRAND_ARCHITECTURE.md` |
| Founder story and personal voice | FND-002 (shared) | `blue-dot-technology/story/`, `blue-dot-technology/voice-of-laura/` |

### Brand

The brand system is the foundation and creative layers. Nothing applied should start until the launch-critical items here exist, at least in draft.

| Need | Registry | Blue Dot file |
| --- | --- | --- |
| Brand brief, mission, positioning, audiences | FND-001, 003, 005, 008 | `marketing-strategy-brief-2027.md` |
| Messaging, voice and tone, taglines | FND-011, 012, 013 | `brand-voice.md`, `campaign-platform.md` |
| Claims and boundaries | FND-015 | `campaign-platform.md` (claims table) |
| Marketing strategy: objectives, segments, offers, go-to-market, channels, roadmap, budget, measurement | STR-001 to 014 | `marketing-strategy-brief-2027.md` (each piece links its section; gaps: targets, budget, content pillars, months for the roadmap) |
| Creative direction | RES-001, RES-016 | `README.md` (visual rules), `assets/` |
| Logo suite | IDN-001, 003, 005, 014, 016 | `assets/` |
| Color and type | CLR-001, 004, 010 · TYP-001, 003, 008, 012 | `tokens.json`, `tokens.css` |
| Layout and design system | LAY-001, 004 · DSN-001 | `tokens.*`, `components/`, `api/` |
| Photo, graphic and motion rules | PHO-016 to 023 · GFX · MOT-001 | Partly in `README.md`; mostly not written |
| Comment and pushback rules | (no code) | `communication-pushback-guide.md` |

### Campaign

A campaign needs the brand system, plus its own layer:

| Need | Registry | Toxic Tech file |
| --- | --- | --- |
| Campaign brief: idea, audience, objective, devices, arguments | CMP-017 (needs segment priorities, channel plan, roadmap and measurement from STR) | `campaigns/toxic-tech/campaign-bible.md` |
| Index and status | (no code) | `campaigns/toxic-tech/README.md` |
| Campaign identity: key visual, look, wordmark | CMP-001, 002, 003 | Not started |
| Campaign palette and specialty type, if the look departs from the brand | CLR-005, TYP-007 | Not started |
| Characters | GFX-003 Mascots | In the bible |
| Placements | CMP-004 to 016, plus the SOC, WEB and EDT pieces it uses | Carousels (SOC-035) in progress |
| Campaign presentation, made last | PRS-012 | Not started |

### Piece

Every piece needs, at minimum: the voice doc (FND-012), the claims table (FND-015), its channel (Brand Voice §12) and its signature rule (§03). A visual piece also needs the tokens, the grid for its format (LAY), and the logo. A piece in a campaign also needs the campaign brief.

## Which categories belong to which level

| Category | Layer | Mostly at | Depends on |
| --- | --- | --- | --- |
| FND Brand foundations (18) | Foundation | Brand | none |
| STR Marketing strategy (14) | Foundation | Brand, yearly | FND |
| RES Creative research (17) | Foundation | Brand; campaigns borrow | FND |
| IDN Logo & identity (17) | Creative | Brand (IDN-013 parent lockup is org) | FND, RES |
| CLR Color (11) | Creative | Brand; CLR-005 is campaign | RES |
| TYP Typography (13) | Creative | Brand; TYP-007 is campaign | RES |
| GFX Graphic language (16) | Creative | Brand; mascots often campaign | RES, CLR |
| PHO Photography (23) | Creative | Brand library; shoots per campaign | RES |
| LAY Layout (15) | Creative | Brand | TYP, CLR |
| DSN Digital design system (19) | Creative | Brand | CLR, TYP, LAY |
| MOT Motion & sound (11) | Creative | Brand; kinetic type per campaign | FND, IDN |
| WEB Website (19) | Applied | Brand; WEB-011 landing page is campaign | FND, DSN, PHO |
| SOC Social (37) | Applied | Brand (profiles, recurring formats); posts are pieces | FND, IDN, LAY |
| CMP Campaign & advertising (18) | Applied | Campaign | FND, STR, IDN, LAY |
| SAL Sales (16) | Applied | Brand | FND, LAY |
| EDT Editorial (15) | Applied | Brand or publication | FND, TYP, LAY |
| PHY Physical (22) | Applied | Brand; merch and banners often campaign | IDN, CLR, GFX |
| PRS Presentations (14) | Applied | Brand; PRS-012 is campaign | IDN, CLR, TYP |

## How files are organized

```
brands/
  BRAND_ARCHITECTURE.md          org: how the brands relate
  MARKETING_WORK_MAP.md          org: this page
  TASTE_LIBRARY.md               org: the taste library framework
  blue-dot-technology/           brand (project: Blue Dot Dallas)
    README.md                    brand rules: content, names, voice by channel, visual system
    brand-voice.md               voice (governs)
    communication-pushback-guide.md
    campaign-platform.md         lines, claims, decisions
    marketing-strategy-brief-2027.md
    story-as-marketing.md, material-campaigns.md
    tokens.json, tokens.css      color, type, spacing (what)
    taste/                       why: registers and rules of taste, one file per domain
    decisions/                   decision log, one record per decision (BD-TYPE-001…)
    rejections/                  what was rejected, the alternative and the reasoning
    components/, api/, assets/   design system and images
    campaigns/<campaign>/        README.md (index, status) + brief + campaign assets
    content/                     always-on content: README.md (index, review), drafts/, video kit
    story/                       founder journey (person level)
    voice-of-laura/              founder voice skill (person level)
  range-and-material/            publication
    editorial-strategy.md
```

The registry ties it together: `src/registry/brands/<brand>.ts` points each registry code at the files that cover it, with a state (concept, in review, approved). `docs/ASSET_REGISTRY.md` is the generated tracker.

Conventions to keep:

- **One folder per campaign**, with a `README.md` that indexes it and says what's open.
- **Brand rules live at the brand root**; a campaign links to them instead of copying them.
- **Content that isn't part of a campaign** goes in `content/`, so it's clear what's always-on.
- **Decisions get written down once.** A choice that will come up again gets a decision record; a rejected draft gets a rejection entry. Agents read `taste/` before drafting. See `TASTE_LIBRARY.md`.
- **A registry record points at files, not the other way round.** When a file covers an asset, add it to that record's sources.

## Marketing work and who does it

| Work | Categories | Role | Notes |
| --- | --- | --- | --- |
| Brand strategy: positioning, audiences, messaging | FND | Brand strategist; brand owner approves | The owner (Laura) signs off on lines and voice (Brand Voice §19) |
| Research and creative direction | RES | Creative director, art director | |
| Identity design: logo, color, type, graphic language | IDN, CLR, TYP, GFX | Brand or identity designer | Type licensing (TYP-012) needs whoever handles rights |
| Photography and image library | PHO | Photographer, photo editor | Image rights registry (PHO-021) |
| Layout and design system | LAY, DSN | Graphic designer; product designer or design-system engineer | Tokens are shared with the code |
| Motion and sound | MOT, SOC video | Motion designer, video editor, sound designer | |
| Website | WEB | Web designer, front-end developer, content strategist | SEO usually sits here |
| Social and video | SOC | Social media manager, content creator, video editor | Community management follows the Pushback Guide |
| Campaigns and advertising | CMP | Campaign manager or creative lead, copywriter, art director; media buyer for paid | |
| Sales enablement | SAL | Product marketing manager, sales enablement | Proposals and pricing involve the owner |
| Editorial and publishing | EDT | Editor or managing editor, writers | Range & Material's whole project |
| Physical and environmental | PHY | Production designer, print and merch vendors | |
| Brand presentations and guidelines | PRS | Brand manager | Made from approved assets, last |
| Writing everywhere | All applied | Copywriter | Brand Voice for the shop, Voice of Laura for the founder |
| Claims, licenses and releases | FND-015, TYP-012, PHO-021/022 | Legal or rights review | Nothing ships with an unchecked claim |

## When the team is small: five hats

Most teams don't have all those people. The work doesn't go away; it folds into fewer roles. Every specialist role above folds into one of five hats, and every registry asset has a hat that owns it (`hatFor()` in `src/registry/work.ts`).

| Hat | Owns | Folds in |
| --- | --- | --- |
| **Owner & strategy** | Positioning, lines, voice sign-off, claims, pricing, proposals, campaign briefs, guidelines | Brand strategist, brand manager, product marketing |
| **Creative lead** | Research, creative direction, identity, color, type, graphic language, presentations | Creative director, art director, identity designer |
| **Designer & producer** | Layouts, design system, web, social graphics, campaign artwork, video, photography, print | Graphic designer, design-system engineer, web designer and developer, photographer, motion designer, video editor, production |
| **Writer & editor** | Origin story, messaging, taglines, post copy, editorial, sales copy, email | Copywriter, content strategist, editor, writers |
| **Channels & ops** | Channel plan, content calendar, community, rights and licenses, measurement and reporting | Social media manager, community manager, media buyer, marketing ops, analyst, rights |

How it usually splits on a real team:

- **One person:** wears all five. Use the hats to batch the work (a strategy day, a writing day, a production day) and so nothing gets skipped because nobody's job it was. Strategy and approvals stay with the owner; drafting, research and production can go to Claude and markitABLE.
- **Two people:** the owner keeps Owner and Writer; a designer takes Creative and Design. Channels & ops is shared, and it's the hat that gets dropped, so assign it by name.
- **Three to five:** one person per hat, with the owner also holding Creative or Writer.

## The kits: checklists by kind of work

Each kit lists what has to exist **before you start** and what the work **makes**, by registry code. Items marked "if needed" don't block.

| Kit | Scope | Before you start | Makes |
| --- | --- | --- | --- |
| **Brand system** | Brand | — | Brief, positioning, audiences, voice, taglines, channel plan, creative direction, logo suite, color, type, tokens, grids, brand at a glance |
| **Campaign** | Campaign | Brief, positioning, voice, claims, audiences, messaging, channel plan, logo, tokens, type scale, master grid | Campaign brief, key visual, campaign identity, calendar slots, landing page, results report; wordmark, palette, characters, ads, email, motion if needed |
| **Ongoing content** | Brand | Brief, positioning, voice, claims, channel plan, avatar, tokens, social grid | Profiles, bio, content calendar, community guide, educational and founder posts; video intro/outro, newsletter if needed |
| **Website** | Brand | Brief, positioning, voice, claims, messaging, favicon, design tokens | Home, about, services, contact, link previews |
| **Sales** | Brand | Brief, positioning, voice, claims, audiences, master grid | Company overview, capabilities deck, one-pagers, proposal template |

A campaign also needs its folder: `campaigns/<name>/` with a `README.md` and a brief. The Readiness tab checks that too.

## Gaps

Closed:

- **Role:** every asset has a hat.
- **Scope:** the kits say what each kind of work needs, so the app can show what a campaign needs.
- **Strategy:** category 18, Marketing strategy (STR-001 to 014), each piece with the question it answers. A piece can't be approved until its answer is written. Channel plan and measurement framework moved here (FND-016 → STR-009, FND-017 → STR-013).
- **Missing entries**, now in the registry: content calendar (SOC-038), community management guide (SOC-039), campaign brief (CMP-017), campaign results report (CMP-018).

Still open:

- **One record per brand, not per campaign.** The registry tracks one campaign brief per brand. With two live campaigns, the Readiness tab still checks each campaign folder for its own README and brief, but the asset states are shared.
- **Hats are fixed in code.** A record can't yet be reassigned to a different hat, or to a named person, from the app.
