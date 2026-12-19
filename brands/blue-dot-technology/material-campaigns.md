# Material campaigns

A material campaign is one physical material, shot or scanned once, then cut into many crops and composed into many assets. The material carries warmth, texture and place. Clinical engineering imagery carries precision. The type never changes.

## The rule set

| Rule | What it means |
|---|---|
| One material per campaign | Cowhide is the first. Do not mix materials inside a set. |
| Many crops | Wide, tall, square, macro, bookmatch. Never reuse a window inside one set. |
| Many compositions | Hero, macro with inset, pure clinical, framed hide with plate. Same grid, same strips. |
| One type system | Instrument Serif uppercase headline, middle word at half size, italic parenthetical in sky; JetBrains Mono header line. |
| Type on shade | Type sits on `hide-shade` or a solid plate. Never on bare hide. |
| Clinical counterpart | Greyscale on `paper-deep`, one cobalt mark. Die shot, wafer, PCB macro, cleanroom, telemetry. |

## Contrast over the shade

Measured over the lightest part of the hide (#F2E9DB) under `hide-shade`: paper text 6.9:1, sky text 4.5:1. Sky is for large or italic lines only.

## Crop log

Record each window as x, y, width fractions of the source so a crop can be reproduced at higher resolution.

| # | Crop | x | y | w |
|---|---|---|---|---|
| 1 | Wide 3:1 | 0.00 | 0.40 | 1.00 |
| 2 | Tall 2:3 | 0.08 | 0.10 | 0.45 |
| 3 | Square | 0.50 | 0.30 | 0.50 |
| 4 | Macro | 0.36 | 0.40 | 0.22 |
| 5 | Bookmatch | 0.10 | 0.35 | 0.40 (mirrored) |

## Open items

- Real clinical photography: the die and wafer here are line-art stand-ins.
- Hide source at print resolution, and its licence.
- Next materials from the moodboard, each its own campaign: navy corrugated metal, grey paper or concrete, Texas night sky.
- Reference only: the Dolce&Gabbana four-panel burl-wood set shows the structure (one material, bookmatched panels). Do not copy its layout, type or imagery.

## Photography placeholders

`PhotoMockups` tests the type system on photographs instead of hide: poster, square, story and banner, all with `hide-shade` plates and one `stamp-red` rule per piece.

The Range & Material moodboard sets the wider palette direction (charcoal, cream, caramel, sage, sky, navy; one thin red rule per piece). Its hex values were sampled by eye, so verify them against the source before adding any as tokens.
