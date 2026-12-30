Blue Dot Technology is applied AI from Dallas, Texas. The brand is vintage Texas Americana with a modern editorial spine: warm paper, hard slate lines, one cobalt dot. The master line is **The future of work has a Texas address.** The primary tagline is **Less hype. More horsepower.** and the essence is **Good work. Better tools.** Voice is governed by [`brand-voice.md`](brand-voice.md).

## Content fundamentals

- Write like an experienced operator leaning over a workbench: active verbs, concrete nouns, dry humour. Run the Barstool Test on every sentence; if it sounds like an enterprise SaaS pitch deck, strike it.
- One idea per asset. Headlines are short, stacked, uppercase in `poster-l`, or sentence case with a full stop in `keepsake-headline`. Nothing is exclaimed.
- Lead with the Dallas lineage and the work, never with "AI revolution" language. Say what the thing does, then stop.
- Use the platform lines as written. Master: `The future of work has a Texas address.` (also the website hero). Tagline: `Less hype. More horsepower.` Essence: `Good work. Better tools.` Action: `PUT AI TO WORK.` Lineage: `Enterprise tech has come home to grow.` Method: `Less theater. More working technology.` Philosophy: `Texas has range.` Category line: `APPLIED AI · DALLAS, TEXAS`. Local signature: `Based, built & serviced in DFW.` The full approved copy library is Brand Voice §15.
- Never write that Dallas "invented the microchip" or that Silicon Valley "didn't". Write "the first working integrated circuit was demonstrated in Dallas on Sept. 12, 1958". See `campaign-platform.md` for the claims we can stand behind.
- Say "Dallas" or "North Dallas" for the Kilby lab. Never "Forest Lane".

## Names

- **Blue Dot Dallas** is the common name: what people call us, the web address, social handles, content and anything public-facing.
- **Blue Dot Technology** is the business name: contracts, invoices, proposals, legal and formal documents.
- The name is connected to the Pale Blue Dot: Earth from Voyager 1, "precious because it is fragile." See section eight of `story/cosmos-and-me.md` and the founder journey in `story/`.
- **Claw'd Code** (Laura's Substack and creator persona) always keeps the apostrophe: `Claw'd Code`, never "Clawd Code" or "Clawed Code". It reads as Claude the code, and as claws (nails) with the e skipped. Use the straight apostrophe in plain text and handles where curly ones break; never drop it.
- **Where Laura's from:** South Dallas, specifically Duncanville. Say "South Dallas" or "Duncanville", not "Southwest Dallas". Duncanville is its own city in southern Dallas County, so don't call it a Dallas neighborhood.
- The Dallas tech-hub story runs through the common name. Every page and post that says "Blue Dot Dallas" is also making the case for Dallas as a place where applied AI gets built.

## Voice by channel

[`brand-voice.md`](brand-voice.md) (v1.0.0, approved December 22, 2026) governs Blue Dot's verbal identity: beliefs, the five pillars, the humor system, channel architecture, the approved copy library and the calibration tests. Where this page and the voice doc differ, the voice doc wins.

Three documents cover voice, one per job:

| Document | Covers |
| --- | --- |
| [`brand-voice.md`](brand-voice.md) | Blue Dot company voice: the shop, the website, proposals, product copy. |
| [`voice-of-laura/SKILL.md`](voice-of-laura/SKILL.md) | Laura's own writing: LinkedIn, Substack, outreach, founder posts. Claude Code loads it in this repo as the `voice-of-laura` skill. |
| [`communication-pushback-guide.md`](communication-pushback-guide.md) | Public comments and pushback: the five response modes, the Blue-Box Stop, and the "He be like…" creator channel. |

One personality, three channels (Brand Voice §12). Every piece follows the calibration tests (§17, starting with the Barstool Test) and the claims table in `campaign-platform.md`.

| Channel | Where | How it sounds |
| --- | --- | --- |
| **The shop** (Blue Dot Technology) | Website, service pages, proposals, customer email, demos, workshops, company campaigns | Warm, capable, practical, independent, understated. It can be funny, but a prospective customer should always feel comfortable asking for help. |
| **Founder-led editorial** (Laura Smiddy) | Journal and field notes, build-in-public posts, essays, LinkedIn, Substack (Claw'd Code) | First person, more personal and opinionated. Shows the mess, what worked and what didn't. Operator turned builder. Written with the Voice of Laura skill. |
| **Creator and satire** ("He be like…", Toxic Tech) | TikTok and creator formats | Playful, hyperbolic, deadpan. Governed by the Pushback Guide. Decide before publishing whether a piece is company marketing, founder commentary or independent satire, and never carry creator-channel behavior into customer communications. |

- The founder channel supplies the working parts (proof); the shop makes the claim.
- Founder content doubles as marketing for Blue Dot Dallas and builds the founder's own standing in AI enablement and the Dallas tech scene. Keep the brief's line: personal experiments are not automatically Blue Dot products or services.
- Founder voice can be rough; it cannot be unsupported. A result goes in a field note only if it happened, and in company copy only once it is documented. Brand Voice §07 names the evidence categories (demonstrated, measured, observed, researched, proposed, hypothesized).

## Signatures

Pick the signature that serves the subject (Brand Voice §03). No piece has to carry one.

- `Put AI to work.` for AI campaigns, demos, education and services. Set as `PUT AI TO WORK.` in poster type.
- `Good work. Better tools.` for broader software, operations, engineering and workplace subjects. It's also the brand essence.
- `The future is for everyone.` for accessibility, education and technical empowerment.
- `The future of work has a Texas address.` when introducing the company or leaning on the regional identity.


- **Colour.** Ground is `paper`, never white. Text is `slate`; `slate-muted` for captions. `cobalt` is the Blue Dot and the loud tile. `sky` and `sage` are fills only. `stamp-red` is stamps, tags and the second line of a headline pair. Put `on-cobalt` text on cobalt, `on-red` on red, `slate` on sky and sage, `sky` accent text on slate. Never `sky` text or `stamp-red` text on `paper-deep`.
- **Grain.** Lay a 2% noise overlay on every paper surface (`.grain` in `components/bundle.css`).
- **Lines, not shadows.** Outlines are solid `slate` at `rule` (1px) or `rule-heavy` (2px). `shadow-none` everywhere. Depth in illustration is a flat offset shape in slate at 16% opacity.
- **Corners.** `radius-none` by default. `radius-dot` is the only round shape: the Blue Dot, bullets, avatars, the pin-1 dot on a chip.
- **Never centre text.** Left-aligned is the default, and the first screen is never just a centred block of headline. See [`taste/layout.md`](taste/layout.md) and BD-LAY-001.
- **Which face for which piece:** declarative, editorial, documentary or functional. See [`taste/typography.md`](taste/typography.md). Design decisions are logged in [`decisions/`](decisions/README.md); BD-TYPE-001 set declarative display to Anybody Black 900.
- **Type roles.** `poster-xl`, `poster-l`, `poster-m` (Anybody Black 900, uppercase, slightly tightened) for loud words. `serif-display` and `keepsake-headline` (Instrument Serif) for narrative. `lede` and `caption-serif` (Lora) for reading. `mono-label` and `mono-body` (JetBrains Mono) for specs, dates, sign-offs. `body` (Be Vietnam Pro) for reading and UI copy. `campaign-headline` (Inter 800, tight) for campaign headlines only. Anybody is one declarative line per screen at most (BD-TYPE-003). Poster display is the one face that can be swapped; change `type.families.display` and nothing else, and log it as a decision record.
- **Pattern.** The punch-card hole grid (`.punch`) is the one repeating ornament, drawn in `paper-deep`. Blueprint panels are `cobalt` with `paper` line art at 2px and a 20px grid at 16% opacity.
- **Imagery.** Photography is duotone: greyscale over `cobalt` with multiply blending. Illustration is flat fills from the palette with `ln` 3px slate outlines. No gradients, no stock-photo offices.
- **Spacing.** `space-6` (24px) is the working pitch for tile gaps and dot patterns; `space-12` pads posters on a wall.

## Marketing assets

Each has a live preview under Components. Build new work from these, not from scratch.

- `KeepsakePoster`: serif headline, one old-school object with Texas roots, a two-line caption, the wordmark and `Put AI to work.` Series so far: the chip (Dallas), the luggable (Houston), the calculator (Dallas).
- `MainframeAd`: full-page print ad. Headline pair (slate, then stamp-red), blueprint panel, two-column body, sign-off.
- `TypeTile`: stacked-word tiles, one idea each, in cobalt, paper, sky, slate, red and sage.
- `SocialFrames`: two feed posts and a story. Handle and copy are samples.
- `Wheatpaste`: five-panel red and paper wall with the stacked-word panel, the Reunion Tower silhouette, the Texas map with the Blue Dot on Dallas.
- `MatchbookTruck`: matchbook direct mail and a lettered box truck.
- `JournalCard`: field note, origin story and manifesto card. The story is the marketing; every card links to a real note.
- `PortraitPair`: photo plus type tile. Photo slots are placeholders until real photography exists.

## Iconography and marks

No logo was supplied. Set the wordmark in `keepsake-headline`'s family (Instrument Serif italic) as "Blue Dot" followed by a `radius-dot` disc in `cobalt` (`sky` on cobalt, `paper` on red, `sky` on slate). Replace it when a real mark exists. Objects (chip, calculator, luggable, tower, Texas map) are original illustrations drawn for this system. No emoji. UI icons are 1.8px line icons in `currentColor`.

## Using other people's marks

Texas Instruments, Compaq and other companies appear in copy as history only. Do not draw their logos, reproduce their ads or use their archive photographs without a licence.

## Material campaigns

One material per campaign, many crops, many compositions, one type system. Cowhide is first. See `material-campaigns.md` for the rules, the crop log and open items. Previews: `HideCampaign`, `CropSheet`.
