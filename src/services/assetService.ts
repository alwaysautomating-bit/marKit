/**
 * Server-side AI for the capture pile: find registry assets in messy notes,
 * draft one asset, and read text out of an uploaded PDF.
 */
import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
const model = 'gemini-3.5-flash';

export interface CandidateAsset {
  code: string;
  name: string;
  purpose: string;
  category: string;
}

export interface SourceNote {
  id: string;
  title?: string;
  content: string;
}

export interface AssetMatch {
  code: string;
  noteIds: string[];
  reason: string;
  /** "draft": the notes hold enough to draft it. "complete": a source already is this asset. */
  fit: 'draft' | 'complete';
}

const notesBlock = (notes: SourceNote[], limit = 60000) => {
  let out = '';
  for (const n of notes) {
    const chunk = `--- NOTE ${n.id}${n.title ? ` (${n.title})` : ''} ---\n${n.content}\n\n`;
    if (out.length + chunk.length > limit) {
      out += `--- NOTE ${n.id} (truncated) ---\n${n.content.slice(0, Math.max(0, limit - out.length - 100))}\n\n`;
      break;
    }
    out += chunk;
  }
  return out;
};

export async function matchAssets(notes: SourceNote[], candidates: CandidateAsset[]): Promise<{ matches: AssetMatch[] }> {
  const catalog = candidates.map((c) => `${c.code} | ${c.name} | ${c.purpose}`).join('\n');
  const response = await ai.models.generateContent({
    model,
    contents: `REGISTRY (code | name | purpose):\n${catalog}\n\nCAPTURE PILE:\n${notesBlock(notes)}`,
    config: {
      systemInstruction: `You sort a founder's messy capture pile (brain dumps, pasted chat threads, reminders, uploaded documents) into a brand's asset registry.
Return the registry assets the pile has real material for. Rules:
- Only use codes from the registry list.
- noteIds: the notes that hold the material, by the id after NOTE.
- fit "complete" only when one note already IS a finished version of the asset (for example an uploaded brand voice guide). Otherwise "draft".
- reason: one plain sentence naming what in the notes supports it.
- Prefer fewer, well-supported matches over many weak ones. At most 15.`,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          matches: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                code: { type: Type.STRING },
                noteIds: { type: Type.ARRAY, items: { type: Type.STRING } },
                reason: { type: Type.STRING },
                fit: { type: Type.STRING, enum: ['draft', 'complete'] },
              },
              required: ['code', 'noteIds', 'reason', 'fit'],
            },
          },
        },
        required: ['matches'],
      },
    },
  });
  if (!response.text) throw new Error('No response from the model');
  const parsed = JSON.parse(response.text) as { matches: AssetMatch[] };
  const codes = new Set(candidates.map((c) => c.code));
  const ids = new Set(notes.map((n) => n.id));
  return {
    matches: parsed.matches
      .filter((m) => codes.has(m.code))
      .map((m) => ({ ...m, noteIds: m.noteIds.filter((id) => ids.has(id)) })),
  };
}

export interface DraftRequest {
  asset: CandidateAsset & { group?: string; variants?: string[]; formats?: string[]; visual: boolean; question?: string };
  brand: { name: string; positioning?: string; lines?: { label: string; text: string }[]; voice?: string };
  notes: SourceNote[];
  existing?: string;
}

export async function draftAsset(req: DraftRequest): Promise<{ body: string; gaps: string[] }> {
  const { asset, brand } = req;
  const brandBlock = [
    `Brand: ${brand.name}`,
    brand.positioning && `Positioning: ${brand.positioning}`,
    brand.lines?.length && `Approved lines:\n${brand.lines.map((l) => `- ${l.label}: ${l.text}`).join('\n')}`,
    brand.voice && `VOICE GUIDE (follow it):\n${brand.voice.slice(0, 15000)}`,
  ]
    .filter(Boolean)
    .join('\n\n');
  const assetBlock = `ASSET: ${asset.code} ${asset.name}\nPurpose: ${asset.purpose}${asset.question ? `\nThe question it must answer, directly and first: ${asset.question}` : ''}${asset.variants?.length ? `\nVariants: ${asset.variants.join(', ')}` : ''}${asset.formats?.length ? `\nFormats: ${asset.formats.join(', ')}` : ''}`;
  const response = await ai.models.generateContent({
    model,
    contents: `${brandBlock}\n\n${assetBlock}\n\n${req.existing ? `CURRENT DRAFT (improve it, keep what works):\n${req.existing}\n\n` : ''}SOURCE NOTES:\n${notesBlock(req.notes)}`,
    config: {
      systemInstruction: `You turn a founder's raw notes into one official brand asset, in Markdown.
- Use only facts found in the notes or the brand context. Never invent numbers, clients, quotes or credentials; write [TBD: what is needed] instead.
- Match the voice guide when one is given. Plain words, short sentences, no hype.
- ${asset.visual ? 'This asset is visual, so write the production brief a designer needs: what it must show or say, required variants and formats, references from the notes, and what to avoid.' : 'Write the asset itself, ready to review. Use headings for sections the asset normally has.'}
- gaps: short list of what is missing from the notes to finish it.`,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: { body: { type: Type.STRING }, gaps: { type: Type.ARRAY, items: { type: Type.STRING } } },
        required: ['body', 'gaps'],
      },
    },
  });
  if (!response.text) throw new Error('No response from the model');
  return JSON.parse(response.text);
}

export async function extractPdf(data: string): Promise<{ text: string }> {
  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        role: 'user',
        parts: [
          { inlineData: { mimeType: 'application/pdf', data } },
          { text: 'Transcribe this document to Markdown. Keep headings, lists and tables. Do not summarize or add anything.' },
        ],
      },
    ],
  });
  return { text: response.text ?? '' };
}
