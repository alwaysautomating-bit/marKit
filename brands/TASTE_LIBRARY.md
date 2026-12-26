# Taste library

The design system records **what** a brand uses. The taste library records **why** it chose it, what it rejected, and when it would choose differently. Taste is contextual judgment, built up one decision at a time. Writing the decisions down is how people and agents learn it.

This page is the framework. Every brand in `brands/` uses the same structure. Blue Dot's library is the first one: `blue-dot-technology/taste/`.

## Four layers

| Layer | Answers | Lives in | Registry |
| --- | --- | --- | --- |
| **Design tokens** | What values to use | `tokens.json`, `tokens.css` | DSN-001 and the token entries in CLR, TYP, LAY |
| **Design rules** | How to compose | The rules entries (typesetting, color proportion, alignment, crop) and component READMEs | TYP, CLR, LAY, PHO rules |
| **Taste library** | Why certain choices are preferred, and when they're wrong | `taste/` | FND-018 |
| **Decision log** and **rejection archive** | What was decided, what was rejected, and the reasoning at the time | `decisions/`, `rejections/` | FND-019, FND-020 |

Tokens and rules tell a designer or an agent how to make something on brand. The taste library tells them which on-brand option fits this subject, this audience and this emotional register. The decision log and rejection archive are the evidence the library is built from.

## Folder layout per brand

```
brands/<brand>/
├── tokens.json, tokens.css      design tokens (what)
├── taste/
│   ├── README.md                the library: index and rules of taste
│   ├── typography.md            one file per domain
│   ├── color.md
│   ├── composition.md
│   ├── imagery.md
│   ├── motion.md
│   ├── interaction.md
│   └── writing.md
├── decisions/
│   ├── README.md                index of decision records
│   └── <PREFIX>-<DOMAIN>-<NNN>.md
└── rejections/
    ├── README.md                index of rejections
    └── <YYYY-MM-DD>-<slug>.md   plus the rejected and selected images beside it
```

Start a domain file only when there's a real decision to put in it. An empty `motion.md` teaches nothing.

## Taste entries

Each domain file groups choices by **register**: the job a treatment does and the feeling it carries. For each register, say:

- **What it communicates.**
- **Use for:** the subjects and formats it fits.
- **Not for:** where it's the wrong register.
- **Decided in:** the decision records behind it.

Rules of taste that cut across domains go in `taste/README.md`, each marked **proposed** or **accepted**. A rule is proposed until it has held up across several pieces; then the owner accepts it with a decision record.

## Decision records

One file per decision, named `<PREFIX>-<DOMAIN>-<NNN>.md` (for example `BD-TYPE-001`). The fields go in YAML front matter so agents can read them; the docs viewer hides the front matter and shows the body.

```yaml
---
id: BD-TYPE-001
title: Declarative display typography
domain: typography
status: accepted          # proposed | accepted | superseded | retired
date: 2026-12-24
decided_by: Laura Smiddy
previous: Serif-led hero copy
selected: Anybody Black, 900, uppercase, slightly tightened
source_of_truth: --font-display
scope: Hero copy, declarative posters, campaign headlines
reconsider_when: The register is intimate, reflective or literary
supersedes: null
superseded_by: null
rejections: []           # rejection files this decision came from
---
```

The body says the rationale in a few sentences and links the before and after.

Domains: `TYPE`, `COLOR`, `COMP` (composition), `IMG` (imagery), `MOTION`, `UI` (interaction), `VOICE` (writing).

A decision is never edited after it's accepted. To change your mind, write a new record and set `supersedes`. The log is the history of how the brand's taste developed.

## Rejections

Keep what didn't make it. For each one: the original, the selected version, why the original lost, and the context (subject, audience, channel, who decided). Rejections are often more useful to an agent than approvals, because they show where the line is.

```yaml
---
date: 2026-12-24
piece: Hero typography (2026 carousel vs. Lebombo bone poster)
rejected: Serif-led hero copy
selected: Anybody Black declarative poster
reason: Read as a retrospective; hero copy needs to read as a declaration.
context: Brand poster, public, declarative
decided_by: Laura Smiddy
decision: BD-TYPE-001
---
```

## The loops

The production loop makes work repeatable:

**Idea → copy → composition → review → publication**

The learning loop makes it better over time:

**Observation → experiment → judgment → decision record → better first drafts**

Every time a draft is rejected for a reason that will come up again, write it down once: a rejection, and if it's a pattern, a decision. Agents read the taste library before they draft, so the same rejection shouldn't happen twice.

## Emerging requirements

Not built yet. Write them down as they come up in real work and build them when they're actually needed.

| Today | What it may need to become |
| --- | --- |
| Copy goes idea → written → used | Separate approval status from usage status, so approved copy can be reused. |
| Render → approve → publish | Distinguish approved artwork, exported artwork and actually published to a channel. |
| One asset record | Keep an asset's identity while tracking revisions and derivatives. |
| Research folders | Link each factual claim in published copy to its supporting evidence. |
| Production log | Capture rejections and reasoning, not just what shipped. |
| Campaign looks | Separate permanent brand rules from campaign-specific overrides. |
| One owner does everything | Separate the authority to generate, approve, publish and change brand rules. |

Things worth measuring once there's enough history: what was approved and rejected, how style changed, which treatments worked for which audiences, which rules helped and which just got in the way, and how often an agent's first draft is accepted as the library grows.
