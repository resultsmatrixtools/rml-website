/**
 * Year-end sprint logic that needs no environment, network or DOM (tested in year-end.test.ts).
 *
 * The three sprints are matched in the CRM feed by slug. Their names and prices come from the
 * feed. If any one is missing, `findSprints` returns null and the page, the home panel and the
 * menu item are all left out, so the site builds the same before and after the CRM is switched.
 */
import type { Service } from './services';
import type { SprintKey } from './year-end-dates';

/** The slugs the CRM derives from the three sprint names. Keep equal to the PRISM migration. */
export const SPRINT_SLUGS: Record<SprintKey, string> = {
  'report-finish': 'report-finish',
  'report-and-evidence': 'report-and-evidence',
  'closeout-and-next-quarter': 'closeout-and-next-quarter',
};
export const SPRINT_ORDER: readonly SprintKey[] = ['report-finish', 'report-and-evidence', 'closeout-and-next-quarter'];

export type Sprints = Record<SprintKey, Service>;

/** All three sprints with a fixed price, or null when any is missing or quoted. */
export function findSprints(services: readonly Service[]): Sprints | null {
  const found: Partial<Sprints> = {};
  for (const key of SPRINT_ORDER) {
    const service = services.find((s) => s.slug === SPRINT_SLUGS[key]);
    if (!service || service.quoted || service.recurring || !service.price) return null;
    found[key] = service;
  }
  return found as Sprints;
}

/** Lowest NGO price among the Critical Friend Report Review options, or null when none is listed. */
export function criticalFriend(services: readonly Service[]): { slug: string; ngoFrom: number; standardFrom: number } | null {
  const options = services.filter((s) => s.slug.startsWith('critical-friend-report-review') && s.price && !s.quoted);
  if (options.length === 0) return null;
  const cheapest = [...options].sort((a, b) => a.price!.ngo - b.price!.ngo)[0];
  return {
    slug: cheapest.slug,
    ngoFrom: Math.min(...options.map((s) => s.price!.ngo)),
    standardFrom: Math.min(...options.map((s) => s.price!.standard)),
  };
}

/**
 * The close-out service was retitled for the season; its address follows its name. When the new
 * address is in the feed and the old one is not, the old address redirects to the new one.
 */
export const LEGACY_SLUGS: readonly { from: string; to: string }[] = [
  { from: 'close-out-and-knowledge-capture', to: 'project-close-out-and-knowledge-capture' },
];

export function legacyRedirects(services: readonly Service[]): { from: string; to: string }[] {
  const slugs = new Set(services.map((s) => s.slug));
  return LEGACY_SLUGS.filter((l) => slugs.has(l.to) && !slugs.has(l.from));
}

/** True for a slug that must not offer card payment (a deposit cannot be paid by card). */
export function isSprintSlug(slug: string): boolean {
  return (Object.values(SPRINT_SLUGS) as string[]).includes(slug);
}

/**
 * Where a sprint is sold. While the sprint page exists, the sprint's own service address sends
 * visitors there, so they see the sprint terms, dates and questions and not the general booking
 * page. Null for any other service, and when the sprint page is not built.
 */
export function sprintPagePath(services: readonly Service[], slug: string): string | null {
  const sprints = findSprints(services);
  if (!sprints) return null;
  const key = SPRINT_ORDER.find((k) => SPRINT_SLUGS[k] === slug);
  return key ? `/year-end-closeout/?sprint=${encodeURIComponent(sprints[key].id)}` : null;
}

/**
 * The booking address, if it is a usable https link. Anything else (unset, relative, a
 * javascript: link) falls back to the contact page with the subject filled in.
 */
export const FIT_CALL_FALLBACK = '/contact/?subject=CLOSEOUT%20fit%20call';

export function fitCallUrl(configured: string | undefined): string {
  const value = (configured ?? '').trim();
  if (!value) return FIT_CALL_FALLBACK;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.href : FIT_CALL_FALLBACK;
  } catch {
    return FIT_CALL_FALLBACK;
  }
}

// ── the request message ──────────────────────────────────────────────────────

/** lead-capture accepts 5,000 characters in `message`; stay well inside it. */
export const MESSAGE_LIMIT = 4_800;
const FIELD_LIMIT = 400;

export interface SprintRequest {
  sprintName: string;
  deadline: string;
  draft: string;
  draftLength: string;
  period: string;
  funding: string;
  closures: string;
  output: string;
  country: string;
  notes: string;
}

const clean = (v: string, max = FIELD_LIMIT) => v.replace(/\s+/g, ' ').trim().slice(0, max);

/**
 * One block of text for the CRM's existing message field. Empty answers are left out. Free-text
 * notes go last and are cut first if the whole would be too long.
 */
export function composeRequestMessage(r: SprintRequest): string {
  const lines: [string, string][] = [
    ['Sprint', clean(r.sprintName)],
    ['Country', clean(r.country)],
    ['Submission deadline', clean(r.deadline, 40)],
    ['Draft available', [clean(r.draft, 80), clean(r.draftLength, 80)].filter(Boolean).join(', ')],
    ['Reporting period and template', clean(r.period)],
    ['Funding for this work', clean(r.funding, 120)],
    ['Office closures', clean(r.closures)],
    ['Output and reader', clean(r.output)],
  ];
  const body = ['Year-end sprint request (from the website form)']
    .concat(lines.filter(([, v]) => v !== '').map(([k, v]) => `${k}: ${v}`))
    .join('\n');
  const notes = r.notes.replace(/\r\n/g, '\n').trim();
  if (!notes) return body.slice(0, MESSAGE_LIMIT);
  const room = MESSAGE_LIMIT - body.length - '\n\nNotes: '.length;
  return room > 0 ? `${body}\n\nNotes: ${notes.slice(0, room)}` : body.slice(0, MESSAGE_LIMIT);
}
