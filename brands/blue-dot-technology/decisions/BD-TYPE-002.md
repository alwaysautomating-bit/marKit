---
id: BD-TYPE-002
title: One sentence per line in stacked headlines
domain: typography
status: accepted
date: 2026-12-26
decided_by: Laura Smiddy
previous: Stacked sentences wrapping wherever the box ends
selected: Each sentence on its own line; reduce the type size until the longest line fits
source_of_truth: components/LineStack
scope: Any headline made of two to four short sentences (carousel slides, posters, tiles, title cards), in any register
reconsider_when: A sentence is too long to fit one line at a readable size; rewrite or shorten it rather than wrap
supersedes: null
superseded_by: null
rejections: []
---

# BD-TYPE-002: One sentence per line in stacked headlines

**Status:** Accepted · December 26, 2026 · Laura Smiddy

| | |
| --- | --- |
| **Previous** | Stacked sentences wrapping wherever the text box ends |
| **Selected** | One sentence per line. Shrink the type until the longest line fits |
| **Source of truth** | `components/LineStack` (`.lines` in the bundle, plus the fit script) |
| **Scope** | Headlines of two to four short sentences: carousel slides, posters, tiles, title cards. Editorial or declarative |
| **Reconsider when** | A sentence won't fit at a readable size. Shorten it; don't wrap it |

## Right

```
Rooted in science.
Designed for the human.
Built for the work.
```

## Wrong

```
Rooted in science.
Designed for the
human. Built for the
work.
```

## Why

Three sentences have a deliberate rhetorical structure. They establish a rhythm, and the typography should preserve it. One sentence per line shows the reader each beat; a wrap in the middle of a sentence breaks the rhythm and turns it into a paragraph.

## What changes

- The longest sentence sets the size for all of them, so lines stay the same size.
- If the fitted size gets too small for the format (below about 28px on a 1080px social frame), shorten the copy instead of wrapping.
- In Canva or similar tools: hard return after each sentence, turn off auto-wrap or widen the box, then reduce the size until the longest line fits.
