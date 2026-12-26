/**
 * Repo docs bundled at build time: every Markdown file under brands/, the
 * images they reference, and the design package's component previews.
 * Paths are repo-relative, e.g. "brands/blue-dot-technology/README.md".
 */

const rawDocs = import.meta.glob('/brands/**/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const rawImages = import.meta.glob('/brands/**/*.{png,jpg,jpeg,svg,webp,gif}', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>;
const lazyPreviews = import.meta.glob('/brands/**/*.html', { query: '?raw', import: 'default' }) as Record<
  string,
  () => Promise<string>
>;
const lazyCss = import.meta.glob(['/brands/**/tokens.css', '/brands/**/components/bundle.css'], {
  query: '?raw',
  import: 'default',
}) as Record<string, () => Promise<string>>;

const strip = (key: string) => key.replace(/^\//, '');

export type DocGroup = 'Strategy & brand' | 'Campaigns' | 'Content drafts' | 'Components' | 'Assets' | 'Reference';
export const DOC_GROUPS: DocGroup[] = ['Strategy & brand', 'Campaigns', 'Content drafts', 'Components', 'Assets', 'Reference'];

export interface Doc {
  path: string;
  title: string;
  group: DocGroup;
  body: string;
  /** Path of preview.html next to a component README, if any. */
  previewPath?: string;
  /** Flat YAML front matter (decision records, rejections, skills). */
  meta: Record<string, string>;
}

/** Parse simple `key: value` front matter. Lists stay as their raw text. */
export function parseFrontMatter(raw: string): Record<string, string> {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return {};
  const meta: Record<string, string> = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    const value = kv[2].trim().replace(/^['"](.*)['"]$/, '$1');
    if (value && value !== 'null' && value !== '[]') meta[kv[1]] = value;
  }
  return meta;
}

const titleCase = (s: string) => s.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

function titleOf(path: string, body: string): string {
  const parts = path.split('/');
  const file = parts[parts.length - 1].replace(/\.md$/, '');
  const version = file.match(/-v(\d+)$/)?.[1];
  const heading = body.match(/^#\s+(.+)$/m)?.[1]?.trim().replace(/[*_`]/g, '');
  if (heading) return version ? `${heading} (v${version})` : heading;
  // A package's top-level README: "Blue Dot Technology overview".
  if (file === 'README' && parts.length === 3) return `${titleCase(parts[1])} overview`;
  // Component and asset folders keep their own casing: "Chip3D".
  if (file === 'README') return parts[parts.length - 2];
  const name = file;
  return titleCase(name.replace(/^\d+-/, '')).replace(/^(\w)(.*)$/, (_, a: string, b: string) => a + b.toLowerCase());
}

function groupOf(path: string): DocGroup {
  if (path.includes('/api/')) return 'Reference';
  if (path.includes('/campaigns/')) return 'Campaigns';
  if (path.includes('/content/drafts/')) return 'Content drafts';
  if (path.includes('/components/')) return 'Components';
  if (path.includes('/assets/')) return 'Assets';
  return 'Strategy & brand';
}

/** Docs a reader should meet first, in this order. */
const PRIORITY = [
  '*/README.md',
  'brand-voice.md',
  'voice-of-laura/SKILL.md',
  'communication-pushback-guide.md',
  'taste/README.md',
  'taste/typography.md',
  'decisions/README.md',
  'campaign-platform.md',
  'marketing-strategy-brief-2027.md',
  'BRAND_ARCHITECTURE.md',
  'editorial-strategy.md',
  'story-as-marketing.md',
  'material-campaigns.md',
  'content/README.md',
];

function rank(path: string): number {
  const i = PRIORITY.findIndex((p) =>
    p === '*/README.md' ? /^brands\/[^/]+\/README\.md$/.test(path) : path.endsWith('/' + p) || path === p,
  );
  return i === -1 ? PRIORITY.length : i;
}

export const DOCS: Doc[] = Object.entries(rawDocs)
  .map(([key, raw]) => {
    const path = strip(key);
    // Skill files open with YAML front matter; show only the Markdown.
    const body = raw.replace(/^---\n[\s\S]*?\n---\n/, '');
    const previewKey = key.replace(/README\.md$/, 'preview.html');
    return {
      path,
      title: titleOf(path, body),
      group: groupOf(path),
      body,
      meta: parseFrontMatter(raw),
      // A component README shows its preview.html; any other doc shows a
      // same-named .html artifact beside it (e.g. story/x.md + story/x.html).
      previewPath: path.includes('/components/')
        ? lazyPreviews[previewKey] ? strip(previewKey) : undefined
        : lazyPreviews[key.replace(/\.md$/, '.html')] ? strip(key.replace(/\.md$/, '.html')) : undefined,
    };
  })
  .sort((a, b) => {
    const dir = (p: string) => p.slice(0, p.lastIndexOf('/'));
    const readmeFirst = dir(a.path) === dir(b.path) ? Number(!a.path.endsWith('/README.md')) - Number(!b.path.endsWith('/README.md')) : 0;
    return rank(a.path) - rank(b.path) || readmeFirst || a.path.localeCompare(b.path);
  });

export const DOCS_BY_PATH = new Map(DOCS.map((d) => [d.path, d]));

export const IMAGES = new Map(Object.entries(rawImages).map(([k, v]) => [strip(k), v]));

/** Docs for a set of folders and single files. */
export function docsFor(roots: string[], files: string[]): Doc[] {
  return DOCS.filter((d) => files.includes(d.path) || roots.some((r) => d.path.startsWith(r)));
}

/** Resolve a link inside a doc against that doc's folder. */
export function resolvePath(fromDoc: string, target: string): string {
  const [pathPart] = target.split('#');
  const base = fromDoc.split('/').slice(0, -1);
  for (const seg of pathPart.split('/')) {
    if (seg === '..') base.pop();
    else if (seg && seg !== '.') base.push(seg);
  }
  return base.join('/');
}

export function isExternal(url: string): boolean {
  return /^[a-z]+:/i.test(url) || url.startsWith('//') || url.startsWith('#');
}

/**
 * The package's previews point images at its old host (/_blob/<id>). Map the
 * ids to the files in assets/ so the previews render here.
 */
const BLOB_FILES: Record<string, string> = {
  '5b668b4e6b2f6d0ea6cb0a71b06cf1a5': 'brands/blue-dot-technology/assets/Materials/cowhide-source.png',
  '33a3047a8e8e836d4e6032be73baf31e': 'brands/blue-dot-technology/assets/Photography/dallas-night-spokes.jpg',
  '0843f6138604a311f627dcced8761743': 'brands/blue-dot-technology/assets/Photography/dallas-night-rail.jpg',
  '6807019ffb5a19a842adfd49af63aa1e': 'brands/blue-dot-technology/assets/Photography/dallas-dusk-skyline.jpg',
};

export interface Preview {
  html: string;
  /** Fixed canvas size for component previews; absent for full pages. */
  width?: number;
  height?: number;
}

/** Build a self-contained preview document: package tokens + bundle + preview. */
export async function loadPreview(previewPath: string): Promise<Preview | null> {
  const load = lazyPreviews['/' + previewPath];
  if (!load) return null;
  // Standalone artifacts are complete pages: show them as they are.
  if (!previewPath.includes('/components/')) return { html: await load() };
  const pkg = '/' + previewPath.split('/components/')[0];
  const [html, tokens, bundle] = await Promise.all([
    load(),
    lazyCss[`${pkg}/tokens.css`]?.() ?? Promise.resolve(''),
    lazyCss[`${pkg}/components/bundle.css`]?.() ?? Promise.resolve(''),
  ]);
  const card = html.match(/@dsCard[^>]*?height=(\d+)[^>]*?width=(\d+)/);
  const withImages = html.replace(/\/_blob\/([0-9a-f]{32})/g, (match, id: string) => {
    const file = BLOB_FILES[id];
    const url = file && IMAGES.get(file);
    return url ? new URL(url, window.location.href).href : match;
  });
  const styles = `<style>${tokens}\n${bundle}</style>`;
  const doc = withImages.includes('<head>') ? withImages.replace('<head>', `<head>${styles}`) : styles + withImages;
  return { html: doc, height: card ? Number(card[1]) : 640, width: card ? Number(card[2]) : 960 };
}
