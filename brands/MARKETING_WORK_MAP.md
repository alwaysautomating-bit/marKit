# Marketing work map

What each level of work needs, where its files live, and who does it. Built from the asset registry (`src/registry/catalog.ts`, 296 assets in 17 categories) and the files already in this repo.

The registry itself only knows two things: a category's **layer** (foundation, creative, applied) and what it **depends on**. It has no field for scope (org, brand, campaign) or for role. The scope and role columns below are a proposed reading of it, not something the registry enforces yet. See "Gaps" at the end.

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
| Campaign brief: idea, audience, objective, devices, arguments | (no code; see Gaps) | `campaigns/toxic-tech/campaign-bible.md` |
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
| FND Brand foundations (15) | Foundation | Brand | none |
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
| CMP Campaign & advertising (16) | Applied | Campaign | FND, IDN, LAY |
| SAL Sales (16) | Applied | Brand | FND, LAY |
| EDT Editorial (15) | Applied | Brand or publication | FND, TYP, LAY |
| PHY Physical (22) | Applied | Brand; merch and banners often campaign | IDN, CLR, GFX |
| PRS Presentations (14) | Applied | Brand; PRS-012 is campaign | IDN, CLR, TYP |

## How files are organized

```
brands/
  BRAND_ARCHITECTURE.md          org: how the brands relate
  MARKETING_WORK_MAP.md          org: this page
  blue-dot-technology/           brand (project: Blue Dot Dallas)
    README.md                    brand rules: content, names, voice by channel, visual system
    brand-voice.md               voice (governs)
    communication-pushback-guide.md
    campaign-platform.md         lines, claims, decisions
    marketing-strategy-brief-2027.md
    story-as-marketing.md, material-campaigns.md
    tokens.json, tokens.css      color, type, spacing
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

**Right now** one person holds nearly all of these. The useful split is less "who" and more "which hat": strategy and approvals stay with the owner; drafting, research and production can go to Claude and markitABLE (the registry's `app` field says which assets the app can generate today).

## Gaps

Things the registry doesn't cover yet, found while building this map:

1. **No scope field.** Assets aren't marked org, brand or campaign, so the app can't show "what this campaign needs."
2. **No role or owner field.** A record can't say who's responsible.
3. **No campaign brief entry.** CMP starts at the key visual; the brief (Toxic Tech's bible) has no code.
4. **No distribution or measurement.** There's nothing for a content calendar, channel plan, KPIs or reporting.
5. **No community management.** The Pushback Guide has no registry code.
