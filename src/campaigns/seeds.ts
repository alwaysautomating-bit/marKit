/**
 * Campaigns that start in the repo. Text is taken from the 2027 strategy brief
 * (§13) and the Toxic Tech campaign bible; anything those don't say is left
 * empty for the owner to write.
 */
import type { Campaign } from '../org/types';

const T = Date.UTC(2026, 11, 26);
const BD = 'brands/blue-dot-technology';

const base = (id: string, name: string, extra: Partial<Campaign>): Campaign => ({
  id,
  name,
  status: 'planning',
  sections: {},
  deliverables: [],
  createdAt: T,
  updatedAt: T,
  ...extra,
});

export const BLUE_DOT_CAMPAIGNS: Campaign[] = [
  base('toxic-tech', 'Break Up With Your Toxic Tech', {
    start: '2026-12-01',
    end: '2027-12-31',
    folder: `${BD}/campaigns/toxic-tech`,
    sections: {
      objective: 'Move people from recognizing dysfunctional technology to engaging Blue Dot: AI opportunity sessions, workflow implementation sprints, workshops, fractional AI leadership. (Bible §14.) Pick the one goal to measure this year.',
      audience: 'Organizations, and the people doing the work inside them, stuck in expensive relationships with technology providers. (Bible §1.)',
      belief_now: 'Bad software is permanent; leaving the vendor is impossible, and failed implementations were our fault.',
      belief_after: 'We can set standards, build what we need with AI-assisted development, and expect more from the technology we pay for.',
      idea: 'Enterprise America is entering her healing era: relationship-recovery language applied to enterprise technology, carried by the Healed Millennial Mom.',
      core_message: 'Less toxic tech. More Texas tech.',
      proof_points: '- Working software Blue Dot built: ICARUS, SYNCD, QuickCapture (Bible §14)\n- Production-grade vs. commercial-grade software (§8)\n- Frontline workers are already building (§7)',
      call_to_action: 'Put AI to work.',
      channels_and_phasing: '- December 2026: Break Up With Your Toxic Tech (recognize the dysfunction)\n- January 2027: Enterprise America\'s Healing Era (establish standards)\n- February 2027: Green Flags (what healthy technology looks like)\n- February onward: Securely Attached Architecture\n- Ongoing: Someone\'s Mom\nCreator channel carries the comedy; the consultancy channel says the same standards professionally. (Bible §2, §16.)',
      risks_and_approvals: 'Don\'t imply all commercial software is unnecessary, all vendors exploitative, or all AI-built apps safe. Never humiliate an employee for struggling with a system. Keep creator and consultancy channels distinct. Technical claims go through the claims table. (Bible §16.)',
    },
    deliverables: [
      { code: 'SOC-035', status: 'drafting', note: 'Four carousels, 19 slides; source files not in the repo' },
      { code: 'GFX-003', status: 'drafting', note: 'The Healed Millennial Mom and the Oil Barons; see campaigns/toxic-tech/character-bible.md' },
      { code: 'CMP-002', status: 'todo' },
      { code: 'SOC-038', status: 'todo', note: 'The monthly progression on the calendar' },
      { code: 'CMP-014', status: 'todo' },
      { code: 'CMP-018', status: 'todo' },
    ],
  }),
  base('be-the-ai-guy', 'Be the AI Guy', {
    sections: {
      objective: 'Build an audience around domain-specific AI engineering and professional capability development. (Brief §13.)',
      audience: 'Ambitious working professionals, particularly women seeking greater professional autonomy, compensation and career mobility.',
      idea: 'Career pathways from today\'s job title to its AI engineering version: marketing girlie to marketing engineer, AP specialist to AP systems engineer.',
      core_message: 'Give yourself the gift of AI.',
      call_to_action: 'Join the AI Hub.',
      risks_and_approvals: 'Career advancement and compensation are aspirational outcomes, not guaranteed results. (Brief §13.)',
    },
  }),
  base('future-of-work-texas', 'The Future of Work Has a Texas Address', {
    sections: {
      objective: 'Establish authority in applied AI engineering, operational systems and organizational enablement. (Brief §13.)',
      audience: 'Business leaders, technology partners and enterprise decision-makers.',
      idea: 'Operator turned builder: what works, what doesn\'t, what comes next.',
      core_message: 'The future of work has a Texas address.',
      call_to_action: 'Fractional engagements, implementation work and technology partnerships. Pick one for this campaign.',
    },
  }),
];

export const LOCAL_HERO_CAMPAIGNS: Campaign[] = [
  base('business-glow-up-2027', 'The 2027 Business Glow-Up', {
    start: '2027-01-01',
    sections: {
      objective: 'Generate paid implementation engagements and recurring customer relationships. (Brief §13.)',
      audience: 'Small-business owners and operational leaders.',
      idea: 'The New Year transformation, applied to outdated business practices, underused technology and unnecessary admin work.',
      core_message: 'Give your business the glow-up it deserves.',
      call_to_action: 'Book a paid business improvement engagement.',
      channels_and_phasing: 'Themes: New year. Fewer tabs. · Your Copilot needs a performance review. · Your copy-and-paste era is over. · Break up with busywork. · Less toxic tech. More Texas tech.',
    },
  }),
];
