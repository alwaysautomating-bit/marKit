# Taste: typography

Four registers. Each typeface has a job and a feeling; pick by the job the piece is doing.

> **Token status:** this repo's `tokens.json` still sets display to Changa and functional sans to Public Sans. BD-TYPE-001 moves display to Anybody Black, and this library names Be Vietnam Pro as the functional face. Until the tokens are updated, the faces below are the decision and the tokens are behind it.

## Declarative

**Anybody Black (900), uppercase, slightly tightened.** Set through `--font-display`.

- **Communicates:** authority, conviction, directness.
- **Use for:** hero statements, campaign headlines, manifestos, brand posters, the closing slide of a carousel.
- **Not for:** personal stories, reflection, anything that should feel quiet or literary.
- **Decided in:** [BD-TYPE-001](../decisions/BD-TYPE-001.md).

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

## Choosing

1. Is this piece declaring something or telling a story? Declaring: declarative. Telling: editorial.
2. Is there a date, source or ID? Mono, at the margins.
3. Is a person going to click, fill in or follow steps? Functional.
4. Mixing registers in one piece is fine (an editorial body with a declarative closer). Mixing two in one headline isn't.
