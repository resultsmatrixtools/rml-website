/**
 * Public wording for the year-end sprint page. Names and prices are NOT here: they come from the
 * CRM feed. The statements that are still being confirmed (tax, tools, terms) are collected at
 * the top so each can be changed in one place.
 */
import type { SprintKey } from './year-end-dates';

// ── still being confirmed: change here ───────────────────────────────────────

/** Tax rule for sprints. Confirm before the season opens. */
export const TAX_STATEMENT = "Sprint prices include any taxes shown on RML's invoice.";

/** Use of software and AI tools on client files. No claim either way: the written scope decides. */
export const TOOLS_STATEMENT = 'Any tools used on your files are agreed in the written scope before work starts.';

export const TERMS_DRAFT_NOTICE =
  'Draft terms. The terms in your written scope apply, and these may be refined before the season opens.';

export const FIT_CALL_LABEL = 'Book a free 20-minute fit call';
export const PAGE_TITLE = 'Year End Reporting and Closeout Support';
export const pageDescription = (from: string, to: string): string =>
  `Finish year-end reports, organize programme evidence and plan your next quarter with RML. Remote NGO and foundation support from ${from} to ${to}.`;

// ── page text ────────────────────────────────────────────────────────────────

export const HERO = {
  eyebrow: 'Year End Closeout Sprints',
  title: 'Your year-end report, finished before your funder asks for it',
  lede: 'Short, fixed-scope sprints for NGOs, foundations and institutions. We edit, trace the figures, organize the evidence and tell you plainly what is missing.',
  proof: 'Written answer within one business day of your fit call.',
};

export const DATES_NOTE =
  'Dates are confirmed in writing once the scope is agreed, payment terms are met and your files are usable.';

export interface SprintCopy {
  key: SprintKey;
  tag: string;
  turnaround: string;
  bullets: string[];
  ready: string[];
}

export const SPRINTS: SprintCopy[] = [
  {
    key: 'report-finish',
    tag: 'You have a draft',
    turnaround: '3–5 business days',
    bullets: [
      'Technical edit, up to 15 substantive pages',
      'Donor requirement check',
      'Figures traced to the files you supply',
      'One revision round, editable file',
    ],
    ready: [
      'One editable draft of up to 15 substantive pages. A usable draft is required.',
      'The reporting template and any reviewer comments.',
      'Up to 10 source documents, 100 pages combined.',
      'The claims or figures you already know need checking.',
    ],
  },
  {
    key: 'report-and-evidence',
    tag: 'Report and numbers',
    turnaround: '5–7 business days',
    bullets: [
      'Report developed, up to 20 substantive pages',
      'One dataset cleaned (up to 1,000 rows, 15 fields)',
      'Evidence tracker',
      'Variances over 10% explained or flagged; donor requirement checklist, cover note and data-gap list',
    ],
    ready: [
      'An existing draft or structured content for one report of up to 20 substantive pages.',
      'The reporting template and the relevant results framework.',
      'Up to 20 source documents, 200 pages combined.',
      'One existing dataset of up to 1,000 rows and 15 fields.',
    ],
  },
  {
    key: 'closeout-and-next-quarter',
    tag: 'Close and plan',
    turnaround: '10 business days',
    bullets: [
      'Programme or grant report, up to 30 substantive pages',
      'Evidence tools (dataset up to 2,000 rows, 25 fields)',
      '90-minute planning session and up to 3 consultations',
      '90-day plan and a 12-month reporting calendar',
    ],
    ready: [
      'An existing draft or structured content for one programme or grant report of up to 30 substantive pages.',
      'The reporting requirements, results framework and implementation status.',
      'Up to 30 source documents, 300 pages combined.',
      'One dataset of up to 2,000 rows and 25 fields, outstanding closeout actions and draft next-quarter priorities.',
      'Availability for up to three staff consultations and one 90-minute planning session with people able to agree actions.',
    ],
  },
];

export const READY_COMMON = [
  'For datasets: field and indicator definitions, units, reporting periods and known gaps.',
  'Finance-approved figures wherever financial information is reported.',
  'Existing gender and inclusion data with category definitions. Missing personal characteristics are never inferred.',
  'Any restrictions on case stories and photographs.',
  'If your records are over the limits, we agree a smaller scope or a separate assignment.',
  'One focal point to gather files and answer factual questions within one business day, and one approver for a single consolidated review within two business days.',
];

export const READY_FOOTNOTE =
  'Before kickoff we confirm the written scope, usable files, secure access, review dates, payment terms and team availability. For the first enquiry, a file inventory is enough.';

export const STEPS = [
  { title: 'Tell us the task', body: 'Deadline, draft and the records you have.' },
  { title: 'Agree the scope', body: 'Written outputs, price and dates.' },
  { title: 'We sprint', body: 'One consolidated review from you.' },
  { title: 'Receive your files', body: 'Editable outputs and a gap list.' },
];

export const FAQS: { q: string; a: string }[] = [
  {
    q: 'Can you meet our deadline?',
    a: "We confirm a realistic delivery date in writing after reviewing the scope, your files and team availability. Your team's review time is part of the schedule.",
  },
  {
    q: 'Can we use an unspent grant balance?',
    a: 'Your finance or grants team must confirm that the service, budget line, procurement route and delivery period are permitted under your award. We can provide a clear scope to support that decision. An unspent balance on its own is not confirmation.',
  },
  {
    q: 'What if our records are incomplete?',
    a: 'We identify the gaps and agree what can be delivered from the evidence available. If substantial reconstruction or new data collection is needed, we will discuss a different scope.',
  },
  {
    q: 'Is a sprint an audit or an evaluation?',
    a: 'No. The sprints cover programme reporting, existing evidence and management actions. Financial audits, financial certifications, full evaluations and major new systems need separate scopes.',
  },
  {
    q: 'How do we pay?',
    a: 'By invoice and bank transfer. Standard terms are 50% at booking and 50% after delivery and acceptance, with the balance due within 10 calendar days. Established institutions can ask to start on a purchase order accepted in writing.',
  },
  {
    q: 'How is our data protected?',
    a: `Please do not send beneficiary or staff records with your first request. Once we agree to proceed we send a private upload link. We agree who can access your files and retention arrangements. ${TOOLS_STATEMENT}`,
  },
];

export const TERMS: { title: string; body: string }[] = [
  {
    title: 'Payment',
    body: '50% at booking and 50% after delivery and acceptance, the balance due within 10 calendar days of the invoice. Payment is by invoice and bank transfer.',
  },
  {
    title: 'Purchase orders',
    body: 'Work may start on a purchase order accepted by RML in writing, for established institutions.',
  },
  {
    title: 'Taxes',
    body: TAX_STATEMENT,
  },
  {
    title: 'Dates',
    body: 'Delivery dates are confirmed in writing once the scope is agreed, payment terms are met and your files are usable. If files arrive late or are unusable, the sprint moves to the next window in writing and your deposit carries over.',
  },
  {
    title: 'Revisions and acceptance',
    body: 'Each sprint includes the revision round stated in its scope. Work is deemed accepted five business days after delivery unless you list specific defects in that time.',
  },
  {
    title: 'Moving or cancelling',
    body: 'After booking, your deposit may be moved once to a later agreed date.',
  },
  {
    title: 'Upgrading',
    body: 'If you upgrade from Report Finish within five business days of kickoff, the Report Finish fee is credited against the larger sprint.',
  },
  {
    title: 'After delivery',
    body: 'A free 14-day check-in call follows every sprint.',
  },
];

export const SENSITIVE_WARNING =
  'Please do not send beneficiary or staff records through this form. We send a private upload link once we agree to proceed.';

export const DRAFT_OPTIONS = ['Yes', 'Partly', 'No, structured content only', 'No'];
export const FUNDING_OPTIONS = [
  'Funding confirmed',
  'Needs grant officer approval',
  'Waiting for a budget decision',
  'Not sure yet',
];
