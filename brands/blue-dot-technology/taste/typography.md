# Taste: typography

Four registers. Each typeface has a job and a feeling; pick by the job the piece is doing.

> **Token status:** in `tokens.json` since December 25, 2026. Display is Anybody (900 for posters) and functional sans is Be Vietnam Pro. Changa and Public Sans were the previous faces.

## Declarative

**Anybody Black (900), uppercase, slightly tightened.** Set through `--font-display`.

- **Communicates:** authority, conviction, directness.
- **Use for:** hero statements, manifestos, brand posters, the closing slide of a carousel. One declarative line per screen or section at most. Not page titles: those are sentences, set in the body face ([BD-LAY-001](../decisions/BD-LAY-001.md)).
- **Not for:** personal stories, reflection, anything that should feel quiet or literary. Not section headings, navigation, buttons or body copy: used everywhere it stops standing out ([BD-TYPE-003](../decisions/BD-TYPE-003.md)).
- **Decided in:** [BD-TYPE-001](../decisions/BD-TYPE-001.md).

## Campaign headline

**Inter 800, tight.** Set through `--font-headline` (`.campaign-headline`).

- **Communicates:** urgency without the poster's shout.
- **Use for:** campaign headlines only: the line that names the campaign on a post, ad or landing page.
- **Not for:** body copy, UI, or anything that isn't a campaign headline.
- **Decided in:** [BD-TYPE-003](../decisions/BD-TYPE-003.md).

## Editorial

**Serif** (Instrument Serif for display, Lora for reading).

- **Communicates:** reflection, history, intimacy, storytelling.
- **Use for:** personal narratives, long-form editorial, founder essays, selected archival material. The serif-led carousel reads as a published retrospective; that's the right job for it.
- **Not for:** hero copy or declarations. That's where it lost to the declarative treatment.
- **Decided in:** [BD-TYPE-001](../decisions/BD-TYPE-001.md) (scope: serif kept for this register).

## Documentary

**JetBrains Mono.**

- **Communicates:** a record. Gives information the character of evidence.
- **Use for:** provenance, dates, sources, archive identifiers, technical annotations, receipt labels on screenshots, page counters.
- **Not for:** body copy or headlines.

## Functional

**Be Vietnam Pro.**

- **Communicates:** nothing on purpose. It serves the person doing the work.
- **Use for:** interfaces, instructions, forms, reading in an app.
- **Not for:** brand posters and campaign art. It doesn't need to appear in every brand asset.

## Stacked sentences

**One sentence per line.** When a headline is two to four short sentences ("Rooted in science. Designed for the human. Built for the work."), each sentence gets its own line and never wraps. The sentences have a deliberate rhetorical structure; they set a rhythm, and the type has to preserve it. Shrink the type until the longest line fits; if it gets too small to read, shorten the copy. Applies in every register. Component: [`LineStack`](../components/LineStack/README.md). Decided in [BD-TYPE-002](../decisions/BD-TYPE-002.md).

## Choosing

1. Is this piece declaring something or telling a story? Declaring: declarative. Telling: editorial.
2. Is there a date, source or ID? Mono, at the margins.
3. Is a person going to click, fill in or follow steps? Functional.
4. Is it a campaign's headline? Campaign headline (Inter 800). Section headings everywhere else are functional at a heavier weight, not display.
5. Mixing registers in one piece is fine (an editorial body with a declarative closer). Mixing two in one headline isn't.
