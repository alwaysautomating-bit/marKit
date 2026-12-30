---
id: BD-TYPE-003
title: Four-face type family; Anybody used sparingly
domain: typography
status: accepted
date: 2026-12-30
decided_by: Laura Smiddy
previous: The website set almost everything in Anybody Black
selected: Anybody for declarative lines; Be Vietnam Pro for body; JetBrains Mono for records; Inter 800 for campaign headlines
source_of_truth: --font-display, --font-body, --font-mono, --font-headline
scope: The website and every Blue Dot asset
narrows: BD-TYPE-001 (campaign headlines move from Anybody to Inter 800)
reconsider_when: Campaign headlines in Inter read too close to body copy, or Anybody starts creeping back into headings
supersedes: null
superseded_by: null
rejections: []
---

# BD-TYPE-003: Four-face type family; Anybody used sparingly

**Status:** Accepted · December 30, 2026 · Laura Smiddy

| Token | Face | Job | Sample |
| --- | --- | --- | --- |
| `--font-display` | Anybody 900, uppercase, slightly tightened | Declarative lines: the hero, a poster, the closer | PUT AI TO WORK. |
| `--font-body` | Be Vietnam Pro | Reading and UI copy | Applied AI, built by hand in Dallas. Short sentences, numbers stated flat. |
| `--font-mono` | JetBrains Mono | Records: labels, dates, counts, sources | // APPLIED AI · DALLAS, TEXAS |
| `--font-headline` | Inter 800, tight | Campaign headlines only | CUT IN THE HILL COUNTRY |

Editorial serifs (Instrument Serif, Lora) stay for stories, as in [`taste/typography.md`](../taste/typography.md).

## Why

The website used the chunky display face for nearly everything, and it was too much. Anybody works because it's loud; used everywhere, nothing stands out and the page shouts. Giving each job its own face lets the declarative line land.

## What changes

- **Anybody:** one declarative line per screen or section at most: the hero statement, a poster, a closing line. Not section headings, navigation, buttons or body copy.
- **Section headings and UI** use Be Vietnam Pro at a heavier weight, not Anybody.
- **Campaign headlines** use Inter 800, tight (`.campaign-headline`). This narrows [BD-TYPE-001](BD-TYPE-001.md), which had put campaign headlines in Anybody; BD-TYPE-001 still holds for hero copy and posters.
- **Load Inter at weight 800 only.** Google Fonts: `family=Inter:wght@800`.
