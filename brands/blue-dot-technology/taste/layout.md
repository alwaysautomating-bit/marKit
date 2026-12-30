# Layout

How Blue Dot arranges a screen or a page. Values for spacing live in `../tokens.css`; this says where things go.

## Alignment: left, always

**Decided in:** [BD-LAY-001](../decisions/BD-LAY-001.md). No exceptions.

- **Never centre text.** Headlines, deks, labels, body, captions and buttons are all left-aligned.
- **One left edge.** Eyebrow, headline, dek and the start of the content line up.
- **The first screen earns its place.** It never holds only a headline. Show the headline, the dek and the start of the real content: an image, the first paragraph, the product.
- **No floating square of fat text.** A stacked block of heavy capitals in the middle of the screen is the pattern to avoid. If a headline runs past three lines, widen it or set it in the body face.

**Before shipping a page, check:** nothing is centred, and on a 1440 × 900 screen something besides the headline and dek shows above the fold.

Rejected example: [`../rejections/2026-12-30-centred-headline-first-screen.md`](../rejections/2026-12-30-centred-headline-first-screen.md).
