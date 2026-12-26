# Plan: Org → Projects → Registry screens

Status: phases 1 and 2 built December 2026. Phase 1: org home, project overview, registry, workspace tab, migration, export/import. Phase 2: docs viewer and library, dependency map, Range & Material with the editorial brief.

## Decisions

| Question | Answer |
|---|---|
| Org name | **Blue Dot Technology** (the business name) |
| Existing notes workspaces | Merge into projects: each project gets a **Workspace** tab with today's notes → Gemini kit generator |
| Storage | Browser only (localStorage), with JSON export/import as a backup. Cloud sync later. |
| Docs and content drafts in the app | Phase 2. In v1, asset records link to source files by path. |

## Structure

```
ORG  Blue Dot Technology
 ├─ Org home      all projects, combined progress, shared docs list
 ├─ PROJECT  Blue Dot Dallas
 │   ├─ Overview   positioning, lines, decisions, open items, progress
 │   ├─ Registry   its own asset registry
 │   └─ Workspace  notes → Gemini kit generator (today's ProjectView)
 ├─ PROJECT  Local Hero        (same tabs, own registry)
 └─ + New project  starter set: launch-critical · everything · empty
```

## Screens

**Org home**: one card per project (name, one-line positioning, progress bar, counts by approval state), org-wide totals, new-project button, export/import.

**Project overview**: positioning, lines (master, brand line, action line), decisions made, open items, registry progress by layer.

**Registry**
- Progress by category (bars: not started / concept / in review / approved).
- Asset list: filter by category, layer, approval state, active vs. available; search by name or code.
- Detail panel per asset:
  - purpose, variants, formats
  - source files and notes
  - version
  - editable approval state and active toggle
  - "depends on" and "used by", from `findDependents`
- Activate or deactivate assets from the 296-item catalog.

**Workspace**: the existing notes and kit generator, unchanged, scoped to the project.

## Data model

- `Org { id, name, projectIds, createdAt }`
- `Project { id, orgId, name, prefix, positioning?, lines?, registryOverrides, workspace }`
  - `workspace` holds today's fields: notes, kit, marketType, podcast settings.
- Registry records come from the **seed** in the repo (`src/registry/brands/*.ts`) plus **overrides** saved in the browser (approval state, active, version, notes).
  - Updates to the seed from the repo still flow in.
  - Edits made in the app aren't overwritten.
  - The override wins only for fields the user changed.

## Migration

- New storage key with a version number. On first load, old `markitable-projects` workspaces are kept: each becomes a project under the org with its notes and kit intact, and an inactive registry until assets are activated.
- Blue Dot Dallas and Local Hero are created from the seed if missing.
- Old keys are left in place (not deleted) until the next release, as a safety net.

## Code layout

- `src/org/`: types, store (load, save, migrate, export, import), seed.
- `src/screens/`: OrgHome, ProjectShell (tabs), ProjectOverview, RegistryView, AssetDetail.
- `src/App.tsx` becomes the shell and router. `ProjectView` moves to `src/screens/Workspace.tsx` with no behavior change.
- Routing: hash URLs with no new dependency, e.g. `#/p/blue-dot-dallas/registry/IDN-005`. Links survive a refresh and can be bookmarked.
- Styling: the app's existing editorial look (paper, ink, Bodoni). No new UI library.

## Verification

- `tsc` and `vite build` pass.
- Playwright run against the dev server: org home → project → registry → change an approval state → reload → state persists; screenshots at desktop and phone width.
- Migration test: seed localStorage with an old-format project, load, confirm it appears under the org with notes intact.
- Vercel preview build for the branch.

## Phases

1. **This build:** org, projects, registry screens, seeded brands, migration, export/import.
2. Docs and content viewer per project (brief, campaign platform, drafts); dependency graph view; Range & Material as a project or publication with the five-field editorial brief.
3. Connect Gemini generation to registry records (generating marks an asset as concept); cloud sync (Supabase) and sharing.
