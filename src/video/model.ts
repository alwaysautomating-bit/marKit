/**
 * Video formats, checks, the B-roll starter kit and the shoot sheet.
 * Guide: brands/blue-dot-technology/content/b-roll-guide.md.
 * Beat timings are starting defaults to test against your own numbers,
 * not established research.
 */
import type { BrollClip, BrollKind, VideoChannel, VideoDraft, VideoFormatId, VideoStatus } from '../org/types';

export interface BeatSpec {
  key: string;
  label: string;
  /** Rough time window, seconds. */
  window: [number, number];
  prompt: string;
  required?: boolean;
  /** B-roll kinds that usually fit this beat. */
  kinds: BrollKind[];
  /** A B-roll cue or clip is required (the receipt at 0:00). */
  needsBroll?: boolean;
}

export interface ExtraSpec {
  key: string;
  label: string;
  prompt: string;
  required?: boolean;
  /** A checkbox instead of text. */
  check?: boolean;
}

export interface VideoFormat {
  id: VideoFormatId;
  name: string;
  short: string;
  /** The structural move this format borrows. */
  move: string;
  use: string;
  target: [number, number];
  beats: BeatSpec[];
  extras: ExtraSpec[];
}

export const FORMATS: VideoFormat[] = [
  {
    id: 'howto',
    name: 'How-to / demo',
    short: 'How-to',
    move: 'Result first: show the finished thing, name the problem, show how, cut every wasted word.',
    use: 'Walkthroughs, demos, "here\'s how I built it", domain translation (AP specialist to AP systems engineer).',
    target: [45, 60],
    beats: [
      { key: 'receipt', label: 'Receipt-first open', window: [0, 3], prompt: 'Show the finished result. No hello, no intro.', required: true, kinds: ['receipt'], needsBroll: true },
      { key: 'stakes', label: 'Stakes', window: [3, 8], prompt: 'One sentence: what usually goes wrong, and what it costs.', required: true, kinds: ['screen', 'objects'] },
      { key: 'steps', label: 'Steps, thinking out loud', window: [8, 28], prompt: '2 to 4 steps. Say why at each one, not just what you click.', required: true, kinds: ['screen', 'hands'] },
      { key: 'scar', label: 'The scar', window: [28, 42], prompt: 'The mistake you made, or the rule that actually matters.', required: true, kinds: ['screen'] },
      { key: 'takeaway', label: 'Takeaway', window: [42, 55], prompt: 'The one rule they can use today.', required: true, kinds: ['you'] },
    ],
    extras: [
      { key: 'prerequisites', label: 'What they need first', prompt: 'Tools, inputs, accounts.' },
      { key: 'keywords', label: 'Search keywords', prompt: 'The words people type. Say them out loud and put them in the caption.', required: true },
    ],
  },
  {
    id: 'review',
    name: 'Review / teardown',
    short: 'Review',
    move: 'Reason why: a clear decision question, hard evidence, specifics over hype.',
    use: 'Tool reviews, "should you use X", teardowns of a vendor or workflow.',
    target: [35, 55],
    beats: [
      { key: 'question', label: 'Decision question', window: [0, 5], prompt: 'Use it, buy it or skip it? Or open on the verdict.', required: true, kinds: ['receipt'], needsBroll: true },
      { key: 'expectations', label: 'What you expected', window: [5, 10], prompt: 'What you expected going in, and your standard.', kinds: ['you'] },
      { key: 'criteria', label: 'What you tested', window: [10, 20], prompt: 'The 2 or 3 things you actually tested.', required: true, kinds: ['screen'] },
      { key: 'evidence', label: 'Evidence', window: [20, 38], prompt: 'Screens, timings, receipts from your own use.', required: true, kinds: ['receipt', 'screen'], needsBroll: true },
      { key: 'verdict', label: 'Verdict', window: [38, 50], prompt: 'Why the evidence leads here, your recommendation, and who should skip it.', required: true, kinds: ['you'] },
    ],
    extras: [{ key: 'keywords', label: 'Search keywords', prompt: 'Tool name plus "review", "vs", "worth it".', required: true }],
  },
  {
    id: 'story',
    name: 'Story / build log',
    short: 'Story',
    move: 'Ending first: a character in a situation, the mechanics, then what it means.',
    use: 'Case studies, build logs, origin reels, "the weird thing that happened".',
    target: [60, 90],
    beats: [
      { key: 'ending', label: 'How it turned out', window: [0, 4], prompt: 'Start with the ending or the strangest true detail.', required: true, kinds: ['receipt', 'objects'] },
      { key: 'situation', label: 'Character and situation', window: [4, 20], prompt: 'Who, where, what they were up against. Compress.', required: true, kinds: ['place', 'objects', 'you'] },
      { key: 'mechanics', label: 'What happened and why', window: [20, 55], prompt: 'The idea or mechanism underneath it.', required: true, kinds: ['screen', 'hands'] },
      { key: 'theme', label: 'What it means', window: [55, 80], prompt: 'The bigger point, in one or two sentences.', required: true, kinds: ['you', 'place'] },
    ],
    extras: [],
  },
  {
    id: 'sketch',
    name: 'Character / comedy',
    short: 'Sketch',
    move: 'Setup, escalation, turn, button. The joke carries a real technical point.',
    use: 'The Healed Millennial Mom, the Oil Barons, breakup videos.',
    target: [20, 60],
    beats: [
      { key: 'setup', label: 'Setup', window: [0, 5], prompt: 'The situation everyone recognizes.', required: true, kinds: ['you', 'screen'] },
      { key: 'escalation', label: 'Escalation', window: [5, 25], prompt: 'It gets worse, in two or three steps.', required: true, kinds: ['you', 'objects'] },
      { key: 'turn', label: 'The turn', window: [25, 40], prompt: 'The real point: what healthy tech does instead.', required: true, kinds: ['receipt', 'screen'] },
      { key: 'button', label: 'Button', window: [40, 45], prompt: 'The last line or the silent reaction.', required: true, kinds: ['you'] },
    ],
    extras: [
      { key: 'guardrail', label: 'Punches at systems and vendors, never at a person struggling with one', prompt: 'Campaign bible §16.', required: true, check: true },
      { key: 'point', label: 'The technical point underneath', prompt: 'What a CFO would agree with.', required: true },
    ],
  },
];

export const FORMATS_BY_ID = new Map(FORMATS.map((f) => [f.id, f]));

export const CHANNELS: { id: VideoChannel; label: string; note: string }[] = [
  { id: 'founder', label: 'Founder (Laura)', note: 'Your own voice. No Blue Dot sign-off.' },
  { id: 'blue-dot', label: 'Blue Dot', note: 'Company marketing. "Put AI to work." fits here.' },
  { id: 'creator', label: 'Creator', note: 'Irreverent and theatrical. Same standards, no sign-off.' },
];

export const VIDEO_STATUS_LABEL: Record<VideoStatus, string> = { idea: 'Idea', scripted: 'Ready to shoot', shot: 'Shot', posted: 'Posted' };
export const VIDEO_STATUS_ORDER: VideoStatus[] = ['idea', 'scripted', 'shot', 'posted'];

export const KIND_LABEL: Record<BrollKind, string> = {
  receipt: 'Receipts',
  screen: 'Screen',
  hands: 'Hands',
  objects: 'Objects',
  place: 'Place',
  you: 'You, not talking',
};
export const KINDS: BrollKind[] = ['receipt', 'screen', 'hands', 'objects', 'place', 'you'];

export const KIND_TIP: Record<BrollKind, string> = {
  receipt: 'The finished thing working. Record 15 seconds every time you finish something.',
  screen: 'Do Not Disturb on, synthetic data only, browser zoomed to 125–150%, slow cursor.',
  hands: 'Window light from the side. Wide, medium and close of each action.',
  objects: 'Close and still. Hold 3 seconds at the start and end.',
  place: 'Nothing that shows where you live. Shoot a landscape version too.',
  you: 'Not talking. Thinking, reacting, walking in. Lock focus on your face.',
};

/** Speaking pace for the length estimate: about 150 words a minute. */
const WORDS_PER_SEC = 2.5;

export function estimateSeconds(v: VideoDraft): number {
  const words = Object.values(v.beats).reduce((n, b) => n + (b.say.trim() ? b.say.trim().split(/\s+/).length : 0), 0);
  return Math.round(words / WORDS_PER_SEC);
}

const GENERIC_OPEN = /^\s*(hi|hey|hello|welcome|what'?s up|so,? today|today,? (i|we)|in this video|my name is|i'?m laura and today)\b/i;

export interface Check {
  ok: boolean;
  label: string;
  /** Blocks "Ready to shoot". Warnings don't. */
  blocking: boolean;
}

export function checksFor(v: VideoDraft, clips: BrollClip[]): Check[] {
  const f = FORMATS_BY_ID.get(v.format)!;
  const checks: Check[] = [];
  const beat = (k: string) => v.beats[k] ?? { say: '' };
  for (const b of f.beats.filter((x) => x.required)) {
    checks.push({ ok: !!beat(b.key).say.trim(), label: `${b.label} written`, blocking: true });
  }
  const first = f.beats[0];
  const open = beat(first.key).say;
  checks.push({ ok: !GENERIC_OPEN.test(open), label: 'Opens on the thing, not a hello', blocking: true });
  for (const b of f.beats.filter((x) => x.needsBroll)) {
    const has = !!beat(b.key).broll?.trim() || (beat(b.key).clipIds ?? []).length > 0;
    checks.push({ ok: has, label: `${b.label} has something on screen`, blocking: true });
  }
  for (const e of f.extras.filter((x) => x.required)) {
    const val = (v.extras[e.key] ?? '').trim();
    checks.push({ ok: e.check ? val === 'yes' : !!val, label: e.check ? e.label : `${e.label} filled`, blocking: true });
  }
  const all = Object.values(v.beats).map((b) => b.say).join(' ');
  if (v.channel !== 'blue-dot' && /put ai to work/i.test(all)) {
    checks.push({ ok: false, label: '"Put AI to work." is the Blue Dot sign-off; this is a founder or creator video', blocking: false });
  }
  const secs = estimateSeconds(v);
  if (secs > 0) {
    checks.push({ ok: secs <= f.target[1] + 10, label: `About ${secs}s spoken (target ${f.target[0]}–${f.target[1]}s)`, blocking: false });
  }
  const picked = Object.values(v.beats).flatMap((b) => b.clipIds ?? []);
  const wanted = picked.filter((id) => clips.find((c) => c.id === id)?.status === 'wanted').length;
  if (wanted) checks.push({ ok: false, label: `${wanted} picked clip${wanted === 1 ? '' : 's'} still to shoot`, blocking: false });
  return checks;
}

export function canShoot(v: VideoDraft, clips: BrollClip[]): boolean {
  return checksFor(v, clips).every((c) => c.ok || !c.blocking);
}

/** BD-TYPE-002: one sentence per line. */
export function sentenceLines(text: string): string[] {
  return text
    .split(/\n+/)
    .flatMap((line) => line.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) ?? [])
    .map((s) => s.trim())
    .filter(Boolean);
}

export function newVideo(format: VideoFormatId, title: string, taken: Set<string>): VideoDraft {
  const base = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'video';
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  const now = Date.now();
  return { id, title, format, channel: 'founder', status: 'idea', beats: {}, extras: {}, createdAt: now, updatedAt: now };
}

export function newClipId(): string {
  return `clip-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export interface StarterShot {
  n: number;
  title: string;
  kind: BrollKind;
  session: 1 | 2 | 3;
  note?: string;
  tags: string[];
}

export const SESSIONS: Record<1 | 2 | 3, string> = {
  1: 'Session 1: screen (an hour at your desk)',
  2: 'Session 2: desk (an afternoon, window light)',
  3: 'Session 3: out and about (one walk, one coffee)',
};

/** Same list as the B-roll guide's starter kit. */
export const STARTER_SHOTS: StarterShot[] = [
  { n: 1, session: 1, kind: 'receipt', title: 'The finished app, running', note: 'Still for 5 seconds, then a slow scroll.', tags: ['demo', 'result'] },
  { n: 2, session: 1, kind: 'receipt', title: 'Tests or a script going green', tags: ['build', 'result'] },
  { n: 3, session: 1, kind: 'receipt', title: 'Before and after: the same spreadsheet, messy then fixed', note: 'Two clips.', tags: ['spreadsheet', 'before-after'] },
  { n: 4, session: 1, kind: 'screen', title: 'Typing a prompt into an AI coding tool', tags: ['ai', 'build'] },
  { n: 5, session: 1, kind: 'screen', title: 'The messy spreadsheet, slow scroll', tags: ['spreadsheet', 'before'] },
  { n: 6, session: 1, kind: 'screen', title: 'Too many tabs', note: 'Open 30 and scroll across them. "New year. Fewer tabs."', tags: ['tabs', 'glow-up'] },
  { n: 7, session: 1, kind: 'screen', title: 'An error message or failed run', note: 'Keep every one; they are the scar beat.', tags: ['error', 'scar'] },
  { n: 8, session: 1, kind: 'screen', title: 'Copy and paste between two windows, three times', note: '"Your copy-and-paste era is over."', tags: ['copy-paste', 'busywork'] },
  { n: 9, session: 2, kind: 'hands', title: 'Typing on the laptop, close on the keys', tags: ['typing'] },
  { n: 10, session: 2, kind: 'hands', title: 'Writing on a notepad or sticky notes', tags: ['notes', 'planning'] },
  { n: 11, session: 2, kind: 'hands', title: 'Sorting a stack of paper invoices or receipts', tags: ['invoices', 'paper', 'before'] },
  { n: 12, session: 2, kind: 'hands', title: 'Photographing a receipt with your phone', note: 'QuickCapture.', tags: ['quickcapture', 'receipts'] },
  { n: 13, session: 2, kind: 'hands', title: 'Sketching a system diagram on paper', tags: ['systems', 'architecture'] },
  { n: 14, session: 2, kind: 'objects', title: 'Coffee on the desk at the start of the day', tags: ['morning'] },
  { n: 15, session: 2, kind: 'objects', title: 'The dusty old laptop', note: "Someone's Mom.", tags: ['someones-mom', 'toxic-tech'] },
  { n: 16, session: 2, kind: 'objects', title: 'Sticky notes stuck around a monitor', tags: ['notes', 'before'] },
  { n: 17, session: 2, kind: 'objects', title: 'A 10-key calculator with the tape running', note: 'Bookkeeper turned systems architect.', tags: ['bookkeeping', 'origin'] },
  { n: 18, session: 2, kind: 'place', title: 'Wide shot of you working, from the side or behind', tags: ['desk', 'working'] },
  { n: 19, session: 3, kind: 'place', title: 'Dallas: skyline, a street, a big Texas sky', note: 'The future of work has a Texas address.', tags: ['dallas', 'texas'] },
  { n: 20, session: 3, kind: 'place', title: 'Walking into a coffee shop or meeting space', note: 'For IRL gatherings.', tags: ['irl', 'community'] },
  { n: 21, session: 3, kind: 'place', title: 'Your laptop open on a café table', tags: ['working', 'cafe'] },
  { n: 22, session: 3, kind: 'you', title: 'You thinking at the screen, side profile', tags: ['thinking'] },
  { n: 23, session: 3, kind: 'you', title: 'A silent reaction: a slow look, a nod, an eyebrow', note: 'For the breakup and comedy videos.', tags: ['reaction', 'comedy', 'toxic-tech'] },
  { n: 24, session: 3, kind: 'you', title: 'Walking toward the camera and stopping', note: 'Openers and closers.', tags: ['open', 'close'] },
];

export function starterClip(s: StarterShot): BrollClip {
  return { id: newClipId(), title: s.title, kind: s.kind, status: 'wanted', tags: s.tags, notes: s.note, starter: s.n, createdAt: Date.now() };
}

/** Library clips that fit a beat: same kind first, then tag overlap with the cue. */
export function suggestClips(beat: BeatSpec, cue: string, clips: BrollClip[]): BrollClip[] {
  const words = new Set(cue.toLowerCase().split(/[^a-z0-9-]+/).filter((w) => w.length > 3));
  const score = (c: BrollClip) =>
    (beat.kinds.includes(c.kind) ? 2 : 0) +
    c.tags.filter((t) => words.has(t) || [...words].some((w) => t.includes(w))).length * 3 +
    [...words].filter((w) => c.title.toLowerCase().includes(w)).length +
    (c.status === 'have' ? 1 : 0);
  return clips.map((c) => [c, score(c)] as const).filter(([, s]) => s >= 2).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([c]) => c);
}

export function shootSheet(v: VideoDraft, clips: BrollClip[], brandName: string): string {
  const f = FORMATS_BY_ID.get(v.format)!;
  const byId = new Map(clips.map((c) => [c.id, c]));
  const channel = CHANNELS.find((c) => c.id === v.channel)!;
  const lines: string[] = [
    `# ${v.title}: shoot sheet`,
    '',
    `${brandName} · ${f.name} · ${channel.label} · target ${f.target[0]}–${f.target[1]}s · about ${estimateSeconds(v)}s spoken`,
    '',
  ];
  for (const e of f.extras) {
    const val = (v.extras[e.key] ?? '').trim();
    if (val && !e.check) lines.push(`**${e.label}:** ${val}`, '');
  }
  const need: string[] = [];
  for (const b of f.beats) {
    const beat = v.beats[b.key] ?? { say: '' };
    lines.push(`## ${b.window[0]}–${b.window[1]}s · ${b.label}`, '');
    lines.push('**Say**', '');
    const said = sentenceLines(beat.say);
    lines.push(...(said.length ? said.map((s) => `- ${s}`) : ['- [TBD]']), '');
    if (beat.onscreen?.trim()) {
      lines.push('**On screen** (one sentence per line)', '', '```', ...sentenceLines(beat.onscreen), '```', '');
    }
    const picked = (beat.clipIds ?? []).map((id) => byId.get(id)).filter(Boolean) as BrollClip[];
    if (beat.broll?.trim() || picked.length) {
      lines.push('**B-roll**', '');
      if (beat.broll?.trim()) lines.push(`- ${beat.broll.trim()}`);
      for (const c of picked) {
        lines.push(`- ${c.title}${c.status === 'have' ? ` · \`${c.file ?? 'no file name'}\`` : ' · **still to shoot**'}`);
        if (c.status === 'wanted') need.push(c.title);
      }
      if (beat.broll?.trim() && !picked.length) need.push(beat.broll.trim());
      lines.push('');
    }
  }
  lines.push('## Before you shoot', '');
  lines.push('- [ ] Do Not Disturb on; nothing private on any screen', '- [ ] Lens wiped, focus and exposure locked', '- [ ] Synthetic data in every screen recording');
  for (const n of need) lines.push(`- [ ] Shoot B-roll: ${n}`);
  lines.push('');
  return lines.join('\n');
}
