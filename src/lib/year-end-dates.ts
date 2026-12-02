/**
 * Delivery dates for the year-end sprints: the one file to edit when a date moves.
 *
 * Dates are plain calendar days (YYYY-MM-DD). A row is open until the end of its
 * `kickoffBy` day in Jamaica (UTC-5, no daylight saving). The page re-checks this in
 * the visitor's browser, so a date that has passed never shows as available, even if
 * the site has not been rebuilt since.
 *
 * A sprint with no row in a window is simply not offered for that window.
 * No count of places is shown anywhere.
 */

export type SprintKey = 'report-finish' | 'report-and-evidence' | 'closeout-and-next-quarter';
export type WindowKey = 'december' | 'january';

export interface DateRow {
  sprint: SprintKey;
  window: WindowKey;
  /** Last day to kick off (signed scope, payment terms met, usable files). */
  kickoffBy: string;
  /** Day the finished work is delivered. */
  deliveryBy: string;
}

export const WINDOWS: readonly { key: WindowKey; label: string; note: string; passed: string }[] = [
  {
    key: 'december',
    label: 'Delivery by Friday 18 December',
    note: 'Kick off by the date shown.',
    passed: 'This date has passed. Ask about the next available date.',
  },
  {
    key: 'january',
    label: 'January window, starting Monday 4 January 2027',
    note: 'Kickoff from 4 January.',
    // The season runs to 31 January, so after the window opens there is still work to book.
    passed: 'Ask us for the next available date.',
  },
];

/** Shown where a sprint has no December date but its January date is still to come. */
export const LATER_WINDOW_NOTE = 'Available from the January window';

export const DATE_ROWS: readonly DateRow[] = [
  { sprint: 'report-finish', window: 'december', kickoffBy: '2026-12-11', deliveryBy: '2026-12-18' },
  { sprint: 'report-and-evidence', window: 'december', kickoffBy: '2026-12-09', deliveryBy: '2026-12-18' },
  // Closeout and Next Quarter is sold for January only.
  { sprint: 'report-finish', window: 'january', kickoffBy: '2027-01-04', deliveryBy: '2027-01-11' },
  { sprint: 'report-and-evidence', window: 'january', kickoffBy: '2027-01-04', deliveryBy: '2027-01-13' },
  { sprint: 'closeout-and-next-quarter', window: 'january', kickoffBy: '2027-01-04', deliveryBy: '2027-01-18' },
];

/** Jamaica has no daylight saving, so this offset is fixed. */
const JAMAICA_OFFSET = '-05:00';

/** The last instant a kickoff date is still open. */
export function cutoffInstant(kickoffBy: string): Date {
  return new Date(`${kickoffBy}T23:59:59${JAMAICA_OFFSET}`);
}

export function isOpen(row: Pick<DateRow, 'kickoffBy'>, now: Date): boolean {
  const cutoff = cutoffInstant(row.kickoffBy);
  return !Number.isNaN(cutoff.getTime()) && now.getTime() <= cutoff.getTime();
}

/** "Fri 11 Dec" from "2026-12-11". Calendar arithmetic only, no time zone drift. */
export function formatShortDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
}

export function rowFor(sprint: SprintKey, window: WindowKey, rows: readonly DateRow[] = DATE_ROWS): DateRow | undefined {
  return rows.find((r) => r.sprint === sprint && r.window === window);
}

/** The first date still open for a sprint, or undefined when every window has passed. */
export function nextOpenRow(sprint: SprintKey, now: Date, rows: readonly DateRow[] = DATE_ROWS): DateRow | undefined {
  return rows
    .filter((r) => r.sprint === sprint && isOpen(r, now))
    .sort((a, b) => a.kickoffBy.localeCompare(b.kickoffBy))[0];
}
