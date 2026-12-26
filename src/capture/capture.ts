/**
 * Capture pile → registry. Finds assets in notes (AI when the server has a
 * key, keyword matching when it doesn't), drafts them, and reads uploads.
 */
import { ASSET_DEFINITIONS, DEFINITIONS_BY_CODE, type AssetDefinition, type CategoryCode } from '../registry';
import type { Note } from '../types';

export interface AssetMatch {
  code: string;
  noteIds: string[];
  reason: string;
  fit: 'draft' | 'complete';
}

/** Categories whose assets are made by a designer, so a draft is a production brief. */
const VISUAL: CategoryCode[] = ['IDN', 'CLR', 'TYP', 'GFX', 'PHO', 'LAY', 'DSN', 'MOT', 'PHY'];
export const isVisual = (def: AssetDefinition) => VISUAL.includes(def.category);

const noteText = (n: Note) => `${n.title ?? ''}\n${n.content}`;

// ---------------------------------------------------------------- local matching

/** Words people actually write in notes, mapped to the asset they point at. */
const TRIGGERS: [RegExp, string][] = [
  [/\b(tag ?lines?|slogans?)\b/, 'FND-013'],
  [/\bmission\b|\bvision\b/, 'FND-003'],
  [/\b(our )?values\b|\bwe believe\b/, 'FND-004'],
  [/\bposition(ing)?\b|\bunlike (other|most)\b/, 'FND-005'],
  [/\b(audience|personas?|ideal customer|icp|who (we|i) serve)\b/, 'FND-008'],
  [/\b(voice|tone)\b/, 'FND-012'],
  [/\b(origin|how (i|we) started|founded|founder story)\b/, 'FND-002'],
  [/\bmanifesto\b/, 'FND-014'],
  [/\b(never say|don't say|do not say|off[- ]limits|we don't)\b/, 'FND-015'],
  [/\bmessag(e|ing)\b/, 'FND-011'],
  [/\bbio\b/, 'SOC-037'],
  [/\babout (page|us)\b/, 'WEB-002'],
  [/\bhomepage|home page\b/, 'WEB-001'],
  [/\bfaqs?\b|\bquestions people ask\b/, 'WEB-014'],
  [/\bcase stud(y|ies)\b/, 'SAL-006'],
  [/\bpitch deck\b|\binvestor\b/, 'SAL-003'],
  [/\bone[- ]pager\b/, 'SAL-004'],
  [/\bpric(e|ing)\b/, 'SAL-008'],
  [/\bproposal\b/, 'SAL-007'],
  [/\bpodcast\b/, 'SAL-016'],
  [/\bmedia kit\b|\bpress\b/, 'SAL-015'],
  [/\bcarousel\b/, 'SOC-035'],
  [/\b(content )?calendar\b|\bposting schedule\b/, 'SOC-038'],
  [/\bcampaign\b/, 'CMP-017'],
  [/\b(email|newsletter)\b/, 'CMP-015'],
  [/\btestimonials?\b|\breviews?\b/, 'SOC-017'],
  [/\bquote\b/, 'SOC-007'],
  [/\blinkedin post|\bpost idea|\bthread\b/, 'SOC-010'],
  [/\blogo\b/, 'IDN-001'],
  [/\b(colou?rs?|palette)\b/, 'CLR-001'],
  [/\b(fonts?|typeface|typography)\b/, 'TYP-001'],
  [/\b(photos?|photography|headshots?)\b/, 'PHO-001'],
  [/\b(metrics|kpis?|measure|analytics|targets?)\b/, 'STR-013'],
  [/\bchannels?\b/, 'STR-009'],
  [/\b(goals?|objectives?|revenue target|this year)\b/, 'STR-001'],
  [/\b(why now|trend|market is|shift in)\b/, 'STR-002'],
  [/\b(competitors?|competition|alternatives?|versus|vs\.?)\b/, 'STR-003'],
  [/\b(segments?|who first|priority audience|go after)\b/, 'STR-004'],
  [/\b(won't do|not going to|say no to|sacrifice)\b/, 'STR-005'],
  [/\b(offers?|packages?|tiers?|services we sell)\b/, 'STR-006'],
  [/\b(proof|evidence|substantiat\w*)\b/, 'STR-007'],
  [/\b(go[- ]to[- ]market|funnel|how people find|lead gen|outreach)\b/, 'STR-008'],
  [/\b(pillars?|themes?|recurring topics?)\b/, 'STR-010'],
  [/\b(roadmap|campaigns? (this|next) (year|quarter)|q[1-4])\b/, 'STR-011'],
  [/\b(budget|spend|hours|resourcing|hire)\b/, 'STR-012'],
];

const STOP = new Set(['and', 'the', 'for', 'with', 'page', 'pages', 'posts', 'assets', 'library', 'template', 'guide', 'suite', 'brand', 'system']);
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter((w) => w.length > 3 && !STOP.has(w));

/** Keyword matching for when there's no AI on the server. */
export function localMatch(notes: Note[], defs: AssetDefinition[] = ASSET_DEFINITIONS): AssetMatch[] {
  const scores = new Map<string, { score: number; noteIds: Set<string>; hits: Set<string> }>();
  const add = (code: string, noteId: string, points: number, hit: string) => {
    if (!DEFINITIONS_BY_CODE.has(code) || !defs.some((d) => d.code === code)) return;
    const s = scores.get(code) ?? { score: 0, noteIds: new Set(), hits: new Set() };
    s.score += points;
    s.noteIds.add(noteId);
    s.hits.add(hit);
    scores.set(code, s);
  };
  for (const n of notes) {
    const text = noteText(n).toLowerCase();
    for (const [re, code] of TRIGGERS) {
      const m = text.match(re);
      if (m) add(code, n.id, 2, m[0].trim());
    }
    for (const d of defs) {
      const name = d.name.toLowerCase().replace(/ · .*$/, '');
      // One-word names ("People", "Work") are too common to match on; triggers cover the useful ones.
      if (!name.includes(' ')) continue;
      if (text.includes(name)) add(d.code, n.id, 4, name);
      else {
        const w = words(name);
        const present = w.filter((x) => text.includes(x));
        if (w.length > 1 && present.length === w.length) add(d.code, n.id, 2, present.join(' '));
      }
    }
  }
  return [...scores.entries()]
    .filter(([, s]) => s.score >= 2)
    .sort((a, b) => b[1].score - a[1].score)
    .slice(0, 15)
    .map(([code, s]) => {
      const def = DEFINITIONS_BY_CODE.get(code)!;
      const ids = [...s.noteIds];
      const upload = notes.find((n) => ids.includes(n.id) && n.source === 'upload' && n.content.length > 1200);
      const head = upload ? `${upload.title ?? ''} ${upload.content.slice(0, 400)}`.toLowerCase() : '';
      const complete = !!upload && head.includes(def.name.toLowerCase());
      return {
        code,
        noteIds: ids,
        reason: `Mentions ${[...s.hits].slice(0, 3).map((h) => `“${h}”`).join(', ')}.`,
        fit: complete ? 'complete' : 'draft',
      } satisfies AssetMatch;
    });
}

// ---------------------------------------------------------------- server calls

/** Thrown when the server has no AI key (or no server at all, e.g. a static deploy). */
export class NoAiError extends Error {}

async function post<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    throw new NoAiError('The AI server is not reachable.');
  }
  const type = res.headers.get('content-type') ?? '';
  if (res.status === 503 || res.status === 404 || res.status === 405 || !type.includes('json')) {
    throw new NoAiError('AI is not set up on this server.');
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data as T;
}

const sourceNotes = (notes: Note[]) => notes.map((n) => ({ id: n.id, title: n.title, content: n.content }));

/** AI matching, falling back to keywords. `ai` says which one answered. */
export async function findAssets(notes: Note[]): Promise<{ matches: AssetMatch[]; ai: boolean }> {
  try {
    const candidates = ASSET_DEFINITIONS.map((d) => ({ code: d.code, name: d.name, purpose: d.purpose, category: d.category }));
    const { matches } = await post<{ matches: AssetMatch[] }>('/api/match-assets', { notes: sourceNotes(notes), candidates });
    return { matches, ai: true };
  } catch (e) {
    if (e instanceof NoAiError) return { matches: localMatch(notes), ai: false };
    throw e;
  }
}

export interface BrandContext {
  name: string;
  positioning?: string;
  lines?: { label: string; text: string }[];
  voice?: string;
}

export async function aiDraft(def: AssetDefinition, notes: Note[], brand: BrandContext, existing?: string): Promise<{ body: string; gaps: string[] }> {
  return post('/api/draft-asset', {
    asset: {
      code: def.code,
      name: def.name,
      purpose: def.purpose,
      category: def.category,
      group: def.group,
      variants: def.requiredVariants,
      formats: def.requiredFormats,
      visual: isVisual(def),
      question: def.question,
    },
    brand,
    notes: sourceNotes(notes),
    existing,
  });
}

/** A no-AI starting point: the asset's outline with the source notes pasted under it. */
/** The annual plan, assembled from whatever strategy drafts exist. */
export function assemblePlan(drafts: Record<string, { body: string }>): { body: string; missing: string[] } {
  const pieces = ASSET_DEFINITIONS.filter((d) => d.category === 'STR' && d.question);
  const missing = pieces.filter((d) => !drafts[d.code]?.body.trim()).map((d) => d.name);
  const sections = pieces.map((d) => {
    const body = drafts[d.code]?.body.trim().replace(/^#\s.*\n+/, '');
    return `## ${d.name}\n\n*${d.question}*\n\n${body || '[TBD: not written yet]'}`;
  });
  return { body: `# Annual marketing plan\n\n${sections.join('\n\n')}\n`, missing };
}

export function scaffoldDraft(def: AssetDefinition, notes: Note[]): string {
  const sources = notes
    .map((n) => `### From ${n.title ?? (n.source === 'chat' ? 'a chat thread' : 'a note')} · ${new Date(n.createdAt).toLocaleDateString()}\n\n${n.content.trim()}`)
    .join('\n\n');
  return `# ${def.name}\n\n> ${def.question ?? def.purpose}\n\n## Draft\n\n[Write the ${isVisual(def) ? 'production brief' : 'asset'} here, pulling from the notes below.]\n\n## Source notes\n\n${sources || '_No notes picked yet._'}\n`;
}

// ---------------------------------------------------------------- uploads

export const UPLOAD_ACCEPT = '.md,.markdown,.txt,.csv,.json,.html,.htm,.docx,.pdf';

const toBase64 = (buf: ArrayBuffer) => {
  let bin = '';
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
};

/** Read an uploaded brand document to text. */
export async function readUpload(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.docx')) {
    const mammoth = await import('mammoth');
    const { value } = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return value;
  }
  if (name.endsWith('.pdf')) {
    if (file.size > 10 * 1024 * 1024) throw new Error('PDFs over 10 MB are too big to read here.');
    try {
      const { text } = await post<{ text: string }>('/api/extract-pdf', { data: toBase64(await file.arrayBuffer()) });
      return text;
    } catch (e) {
      if (e instanceof NoAiError) throw new Error('Reading PDFs needs the AI server. Save it as .docx or .txt, or paste the text in as a note.');
      throw e;
    }
  }
  const text = await file.text();
  if (/\.html?$/.test(name)) {
    const doc = new DOMParser().parseFromString(text, 'text/html');
    doc.querySelectorAll('script,style').forEach((el) => el.remove());
    return (doc.body.innerText || doc.body.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
  }
  return text;
}
