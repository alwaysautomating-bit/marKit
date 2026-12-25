---
id: BD-TYPE-001
title: Declarative display typography
domain: typography
status: accepted
date: 2026-12-24
decided_by: Laura Smiddy
previous: Serif-led hero copy
selected: Anybody Black, 900, uppercase, slightly tightened
source_of_truth: --font-display
scope: Hero copy, declarative posters, campaign headlines
reconsider_when: The intended emotional register is intimate, reflective or literary
supersedes: null
superseded_by: null
rejections: [2026-12-24-serif-led-hero]
implemented_in_tokens: false
---

# BD-TYPE-001: Declarative display typography

**Status:** Accepted · December 24, 2026 · Laura Smiddy

| | |
| --- | --- |
| **Previous** | Serif-led hero copy |
| **Selected** | Anybody Black, 900, uppercase, slightly tightened |
| **Source of truth** | `--font-display` |
| **Scope** | Hero copy, declarative posters, campaign headlines |
| **Reconsider when** | The register is intimate, reflective or literary |

## Rationale

Comparing the serif-led carousel with the Anybody Black poster: the serif version reads like a personal editorial or a published retrospective. The Anybody Black version reads like a declaration. It has conviction, scale and a recognizable identity without leaning on illustration or decoration. For hero copy, that's the job.

## What this does not change

Serif stays for its own register: personal narratives, long-form editorial and archival material. This decision narrows serif's scope; it doesn't remove serif from the brand. See [`../taste/typography.md`](../taste/typography.md).

## Implementation

Not yet in this repo's tokens. `tokens.json` still sets `type.families.display` to Changa. Updating it is a one-line change (the brand README already names display as the one face that can be swapped), and every poster component picks it up.
