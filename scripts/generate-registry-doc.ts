/**
 * Generates docs/ASSET_REGISTRY.md from src/registry/catalog.ts.
 * Run: npm run registry:doc
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ASSET_DEFINITIONS, CATEGORIES } from '../src/registry/catalog';
import { appCapabilityProgress, brandApprovalProgress } from '../src/registry/records';
import { createBlueDotRegistry } from '../src/registry/brands/blueDot';
import { createLocalHeroRegistry } from '../src/registry/brands/localHero';
import { createRangeMaterialRegistry } from '../src/registry/brands/rangeMaterial';
import type { AppSupport, RegistryLayer } from '../src/registry/types';
import { HATS, HATS_BY_ID, KITS, kitRows, summarizeKit } from '../src/registry/work';

const SUPPORT_LABEL: Record<AppSupport, string> = {
  generates: '✅ Generates',
  partial: '🟡 Partial',
  planned: '⬜ Planned',
  none: '— Not scoped',
};

const LAYER_LABEL: Record<RegistryLayer, string> = {
  foundation: 'Layer 1 · Brand foundations',
  creative: 'Layer 2 · Reusable creative assets',
  applied: 'Layer 3 · Applied marketing deliverables',
};

const esc = (s: string) => s.replace(/\|/g, '\\|');
const lines: string[] = [];
const out = (s = '') => lines.push(s);

const progress = appCapabilityProgress();
const total = ASSET_DEFINITIONS.length;
const count = (s: AppSupport) => ASSET_DEFINITIONS.filter((d) => d.appSupport === s).length;
const launch = ASSET_DEFINITIONS.filter((d) => d.launchCritical);

out('# The State of Everything — Brand & Marketing Asset Registry');
out();
out('> Generated from `src/registry/catalog.ts` by `npm run registry:doc`. Edit the catalog, not this file.');
out();
out('Master inventory of what a brand needs to establish its identity, express itself visually, tell stories, and operate across channels. ');
out('It is deliberately broader than any one brand’s launch needs: each brand activates the categories it actually uses.');
out();
out('## How to read this');
out();
out('- **Code** — stable template ID. A brand’s record prefixes it (`LH-IDN-005` = Local Hero’s Wordmark).');
out('- **App** — what markitABLE can produce today: ✅ generates · 🟡 partial · ⬜ planned.');
out('- **★** — launch-critical (recommended minimum set).');
out('- **Depends on** — explicit upstream assets. Every category also inherits the category dependencies listed under its heading.');
out('- Checkboxes track **app capability**. Per-brand approval state (concept → in review → approved) lives on `AssetRecord`.');
out();
out('## App capability summary');
out();
out(`**${count('generates')}** generated · **${count('partial')}** partial · **${count('planned') + count('none')}** not yet built · **${total}** total · **${launch.length}** launch-critical`);
out();
out('| # | Category | Layer | Assets | ✅ | 🟡 | ⬜ |');
out('|---|---|---|---:|---:|---:|---:|');
for (const c of CATEGORIES) {
  const p = progress.find((x) => x.code === c.code)!;
  out(`| ${String(c.number).padStart(2, '0')} | [${c.name}](#${c.number}-${c.code.toLowerCase()}) | ${c.layer} | ${p.total} | ${p.appSupport.generates} | ${p.appSupport.partial} | ${p.appSupport.planned + p.appSupport.none} |`);
}
out();

for (const c of CATEGORIES) {
  const defs = ASSET_DEFINITIONS.filter((d) => d.category === c.code);
  out(`<a id="${c.number}-${c.code.toLowerCase()}"></a>`);
  out(`## ${String(c.number).padStart(2, '0')}. ${c.name} \`${c.code}\``);
  out();
  out(`*${LAYER_LABEL[c.layer]}* — ${c.description}`);
  if (c.dependsOn.length) {
    const names = c.dependsOn.map((d) => CATEGORIES.find((x) => x.code === d)!.name);
    out();
    out(`Category depends on: ${names.join(', ')}`);
  }
  out();

  const groups = [...new Set(defs.map((d) => d.group ?? ''))];
  for (const g of groups) {
    if (g) {
      out(`**${g}**`);
      out();
    }
    out('| | Code | Asset | Purpose | Variants | Formats | Depends on | App |');
    out('|---|---|---|---|---|---|---|---|');
    for (const d of defs.filter((x) => (x.group ?? '') === g)) {
      const box = d.appSupport === 'generates' ? '[x]' : '[ ]';
      const star = d.launchCritical ? ' ★' : '';
      const app = SUPPORT_LABEL[d.appSupport] + (d.appSource ? `<br><sub>\`${esc(d.appSource)}\`</sub>` : '');
      out(
        `| ${box} | ${d.code} | ${esc(d.name)}${star} | ${esc(d.purpose)} | ${(d.requiredVariants ?? []).join(', ')} | ${(d.requiredFormats ?? []).join(', ')} | ${(d.dependsOn ?? []).join(', ')} | ${app} |`,
      );
    }
    out();
  }
}

out('## Asset record schema');
out();
out('Each activated asset becomes a typed `AssetRecord` (`src/registry/types.ts`). Example — `src/registry/brands/localHero.ts`:');
out();
out('| Field | Primary Wordmark |');
out('|---|---|');
out('| Asset ID | LH-IDN-005 |');
out('| Brand | Local Hero |');
out('| Category | Visual identity (IDN) |');
out('| Asset type | Wordmark |');
out('| Narrative purpose | Approachable local authority |');
out('| Source references | Approved creative direction (LH-RES-016) |');
out('| Dependencies | Positioning (FND-005), Primary display typeface (TYP-001), Primary palette (CLR-001) |');
out('| Required variants | Light, dark, monochrome |');
out('| Required formats | SVG, PDF, PNG |');
out('| Version | 0.1 |');
out('| Approval state | Concept |');
out('| Usage rights | Pending verification |');
out();
out('`findDependents(code)` in `src/registry/records.ts` answers “if this changes, what needs revisiting?” — e.g. changing the primary typeface (TYP-001) flags the wordmark and kinetic typography directly, plus every layout, design-system, editorial and presentation asset that inherits typography.');
out();
out('### Added beyond the reference list');
out();
out('- `SOC-037` Profile bio and `SAL-016` Podcast guest pitch — markitABLE already generates these, so they are tracked here.');
out('- `STR-001`–`STR-014` Marketing strategy (category 18; `FND-016` Channel plan and `FND-017` Measurement framework moved here as `STR-009` and `STR-013`), `SOC-038` Content calendar, `SOC-039` Community management guide, `CMP-017` Campaign brief, `CMP-018` Campaign results report, `FND-018` Taste library, `FND-019` Design decision log and `FND-020` Rejection archive — added so campaign and ongoing work checklists have nothing missing (see `brands/MARKETING_WORK_MAP.md` and `brands/TASTE_LIBRARY.md`).');
out();

// ---- Brand status -------------------------------------------------------
const STATE_LABEL: Record<string, string> = {
  not_started: '⬜ Not started',
  concept: '🟠 Concept',
  in_review: '🔵 In review',
  approved: '✅ Approved',
  deprecated: '— Deprecated',
};
out('## Brand status');
out();
for (const [brandName, records] of [
  ['Blue Dot Technology', createBlueDotRegistry()],
  ['Local Hero', createLocalHeroRegistry()],
  ['Range & Material', createRangeMaterialRegistry()],
] as const) {
  const active = records.filter((r) => r.active);
  const started = active.filter((r) => r.approvalState !== 'not_started');
  const p = brandApprovalProgress(records);
  out(`### ${brandName}`);
  out();
  out(`${active.length} active assets · ${started.length} started · ${p.approved} approved`);
  out();
  out('| Record | Asset | State | Rights | Source | Notes |');
  out('|---|---|---|---|---|---|');
  for (const r of active.sort((a, b) => a.id.localeCompare(b.id))) {
    out(
      `| ${r.id} | ${esc(r.name)} | ${STATE_LABEL[r.approvalState]} | ${r.usageRights.replace(/_/g, ' ')} | ${r.sourceReferences.map((s) => `\`${esc(s)}\``).join('<br>')} | ${esc(r.notes ?? '')} |`,
    );
  }
  out();
}

writeFileSync(resolve(import.meta.dirname, '../docs/ASSET_REGISTRY.md'), lines.join('\n'));
console.log(`Wrote docs/ASSET_REGISTRY.md (${total} assets)`);

// ---------------------------------------------------------------------------
// docs/READINESS.md: what each kind of work needs, per brand, and who owns it.
// ---------------------------------------------------------------------------
const r: string[] = [];
const rout = (x = '') => r.push(x);
const MARK = { ready: '■ Ready', drafted: '◧ Drafted', missing: '□ Missing' } as const;
rout('# Readiness');
rout();
rout('> Generated by `npm run registry:doc` from the kits in `src/registry/work.ts` and each brand\'s records. Edit those, not this file. The same check runs live in the app\'s Readiness tab.');
rout();
rout('Ready = approved. Drafted = concept or in review. Missing = not started. **Blocking** = a required item from "before you start" that\'s missing. Reference: `brands/MARKETING_WORK_MAP.md`.');
rout();
rout('## The five hats');
rout();
rout('| Hat | Does | Covers |');
rout('|---|---|---|');
for (const h of HATS) rout(`| ${h.name} | ${esc(h.does)} | ${h.covers.join(', ')} |`);
rout();
for (const [brandName, records] of [
  ['Blue Dot Technology', createBlueDotRegistry()],
  ['Local Hero', createLocalHeroRegistry()],
  ['Range & Material', createRangeMaterialRegistry()],
] as const) {
  rout(`## ${brandName}`);
  rout();
  rout('| Kind of work | Ready | Drafted | Missing | Blocking |');
  rout('|---|---:|---:|---:|---|');
  for (const k of KITS) {
    const s = summarizeKit(kitRows(k, records));
    rout(`| ${k.name} | ${s.ready} | ${s.drafted} | ${s.missing} | ${s.blocking.map((b) => `${b.def.name} (${b.def.code})`).join(', ') || '—'} |`);
  }
  rout();
  for (const k of KITS) {
    const rows = kitRows(k, records);
    rout(`### ${brandName} · ${k.name}`);
    rout();
    rout(`*${esc(k.description)}*`);
    rout();
    rout('| | Status | Asset | Hat | Note |');
    rout('|---|---|---|---|---|');
    for (const x of rows) {
      const note = [x.item.optional ? 'If needed.' : '', x.item.why ?? ''].filter(Boolean).join(' ');
      rout(`| ${x.section === 'before' ? 'Before' : 'Makes'} | ${MARK[x.readiness]} | ${esc(x.def.name)} \`${x.def.code}\` | ${HATS_BY_ID.get(x.hat)!.name} | ${esc(note)} |`);
    }
    rout();
  }
}
writeFileSync(resolve(import.meta.dirname, '../docs/READINESS.md'), r.join('\n'));
console.log('Wrote docs/READINESS.md');
