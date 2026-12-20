# markitABLE

markitABLE is a browser-local workspace for turning raw notes into marketing strategy, messaging, tactical assets, and podcast outreach.

## Scope

- Browser-local project storage with `localStorage`
- Inline image storage for note attachments
- Server-side Gemini endpoints for strategy generation

## Local Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Fill in `GEMINI_API_KEY`.
4. Run `npm run dev`.

## Deployment Notes

- Mirror `GEMINI_API_KEY` in your hosting provider.
- User content is stored per browser, not in a shared cloud database.
- Large embedded images will count against browser storage limits.

## Constraints

- No login, sync, or cross-device persistence is included in this mode.
- Clearing browser storage will remove locally saved projects.

## Brand & Marketing Asset Registry

The master inventory of brand and marketing assets markitABLE is working toward producing lives in `src/registry/` (typed definitions, per-brand records, dependency/impact helpers). The progress tracker is [docs/ASSET_REGISTRY.md](docs/ASSET_REGISTRY.md) — regenerate it with `npm run registry:doc` after editing `src/registry/catalog.ts`.

## Org, projects and registry screens

The app opens on the org (**Blue Dot Technology**): project cards, totals, and a **Library** of every Markdown doc under `brands/`. Each project (Blue Dot Dallas, Local Hero, Range & Material, or one you create) has these tabs:

- **Overview**: positioning, lines, decisions, open items, key docs, registry progress by layer.
- **Editorial** (Range & Material): north star, reader journey, pillars, and story briefs. A story can't move past Idea until its five-field brief (audience, current belief, desired belief, desired action, commercial connection) is complete.
- **Registry**: the project's own asset registry. Filter and search, then open an asset to change its approval state, activate it, set its version or add notes. Source files link to the Docs tab.
- **Map**: the category dependency map. Pick a category to see what it relies on and what it affects.
- **Docs**: the project's repo docs (strategy, content drafts, component READMEs with live previews from the design package), rendered from Markdown at build time.
- **Workspace**: the original notes → Gemini kit generator.

Data stays in the browser (`localStorage`, key `markitable-org-v1`). Use Export/Import on the org page to back it up. Registry records come from the seed in `src/registry/brands/` plus your browser edits, so repo updates still flow in. Workspaces saved under the old `markitable-projects` key are migrated into projects on first load. Code: `src/org/` (data), `src/docs/` (bundled docs) and `src/screens/` (UI). New repo seeds (like Range & Material) are added to existing browsers once; deleting one keeps it deleted. URLs are hash routes, e.g. `#/p/blue-dot-dallas/registry/IDN-005`.

## Brands

- `brands/blue-dot-technology/story/`: the founder journey (Laura Smiddy), starting with The Cosmos and Me (March 2026), the source of the Pale Blue Dot connection to the name.
- `brands/blue-dot-technology/campaigns/toxic-tech/`: Break Up With Your Toxic Tech, the 2027 campaign (planning, launching December 2026). Campaign bible, index, and the LinkedIn carousel overview.
- `brands/BRAND_ARCHITECTURE.md` — Blue Dot Dallas / Local Hero split, shared infrastructure, headline candidates and open decisions.
- `brands/blue-dot-technology/marketing-strategy-brief-2027.md` — Marketing Strategy Brief, 2027 V1.0.
- `brands/blue-dot-technology/` — Blue Dot Technology design-system package (tokens, component previews, campaign docs, assets). Mapped into the registry by `src/registry/brands/blueDot.ts`.
