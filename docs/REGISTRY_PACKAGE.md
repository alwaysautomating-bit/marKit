# The registry package

marKit is the only place the brand and marketing asset registry is edited. Every deploy publishes it as a package other apps read. Change something here, merge to `main`, and every app picks it up on its next load. Nothing to copy, nothing to sync.

## What's published

Base: `https://mar-kit.vercel.app/registry/v1/`

| File | What's in it |
| --- | --- |
| `index.json` | What's published: brands and where their files are |
| `registry.json` | 18 categories, 319 asset definitions, who owns each (hats), kits, and every brand's status per asset |
| `brands/<id>/kit.json` | One brand's design tokens, accepted decisions (rules such as BD-LAY-001) and taste notes |
| `brands/<id>/tokens.css` | The brand's CSS variables, ready for a `<link>` |
| `client.js` | The client, as a browser module |
| `client.ts` | The same client as TypeScript, with types, to copy into a TypeScript app |

Brand ids: `blue-dot-technology`, `local-hero`, `range-and-material`.

Any site can read these files: they're served with `Access-Control-Allow-Origin: *` and no caching, so a deploy shows up straight away. Don't put anything private in the registry.

## Using it in another app

```js
import {
  loadRegistry, loadBrandKit, record, progress, useBrandTokens,
} from 'https://mar-kit.vercel.app/registry/v1/client.js';

const { registry, fromCache } = await loadRegistry();
record(registry, 'blue-dot-technology', 'TYP-001').state;   // 'approved'
progress(registry, 'blue-dot-technology');                  // { total, approved, started }

const { data: kit } = await loadBrandKit('blue-dot-technology');
useBrandTokens(kit);   // adds tokens.css: var(--font-body), var(--blue)...
kit.rules;             // BD-LAY-001, BD-TYPE-001... with full text
kit.taste.layout;      // the layout taste note, markdown
```

In a TypeScript app, copy `client.ts` into the project (for example `src/lib/markit.ts`) and import from it. Only the copy is local: the data still comes from marKit.

**Offline:** the client keeps the last copy it loaded in the browser and returns it with `fromCache: true` when the network fails. Show an "offline copy" label when you see that.

**AI tools in other apps:** give the model `kit.rules` and `kit.taste` with every design or copy request, so it follows the same decisions as marKit, such as never centring text.

## Rules for changing the package

- **Edit in marKit only:**
  - assets and status in `src/registry/`
  - tokens in `brands/<id>/tokens.css` and `tokens.json`
  - rules in `brands/<id>/decisions/`
  - taste notes in `brands/<id>/taste/`
- **v1 only gains fields.** Adding a field, a brand, an asset or a rule is fine. Renaming or removing something, or changing what a field means, ships as `/registry/v2/`, and `/v1/` keeps working until every app has moved.
- **Asset codes are permanent.** Retired codes stay retired, and moves are listed in `CODE_MOVES`.
- **Only accepted decisions are published as rules.** Proposed ones stay in the repo.
- **Browser edits aren't published.** Edits saved in someone's browser stay on that computer until they're added to the repo.

## Where it's built

`scripts/export-registry-json.ts` runs before every build (`npm run build`, or `npm run registry:json` on its own). The client's source is `packages/registry-client/index.ts`. `public/registry.json` is the same file as `v1/registry.json`, kept at the old address for MarkitABLE.

## Who reads it

| App | Reads | How |
| --- | --- | --- |
| MarkitABLE | `registry/v1/registry.json` (brand kits ready via `loadBrandKit`) | Shared client, copied to `src/lib/markit/client.ts`; update with `npm run markit:sync` |

## Photos

Photos and clips are stored in Vercel Blob (store `mar-kit-photos`), so they show on any device and in any app.

- **In marKit:**
  - Registry → open an asset → Photos
  - Video → B-roll → the square on each clip
- **Where they're stored:** `photos/<project>/asset/<code>/…` and `photos/<project>/broll/<clip id>/…`
- **Reading from another app:** `GET https://mar-kit.vercel.app/api/photos?project=blue-dot-dallas&tag=asset/PHO-001`. Leave out `tag` to get every photo for the project. The response is `{ photos: [{ url, name, tag, size, uploadedAt }] }`, and any site can read it.
- **Adding and deleting** need the photo passcode (the `PHOTO_UPLOAD_KEY` setting in Vercel). Each device asks for it once.
- **Anyone with a photo's link can open it.** Links are long and random, and the list is public, so don't upload anything private.
