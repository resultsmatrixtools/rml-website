// Run with: npm test   (Node's built-in test runner; no extra dependencies)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  composeRequestMessage, criticalFriend, findSprints, fitCallUrl, FIT_CALL_FALLBACK, isSprintSlug,
  legacyRedirects, MESSAGE_LIMIT, sprintPagePath, type SprintRequest,
} from './year-end.ts';
import { cutoffInstant, DATE_ROWS, formatShortDate, isOpen, nextOpenRow, rowFor, WINDOWS } from './year-end-dates.ts';
import type { Service } from './services.ts';

const svc = (slug: string, over: Partial<Service> = {}): Service => ({
  id: slug, slug, name: slug, summary: '', description: [], deliveryDays: 5, quoted: false, recurring: false,
  price: { standard: 1500, ngo: 1350 }, addons: [], deliverables: [], bring: [], ...over,
});
const three = () => [svc('report-finish'), svc('report-and-evidence'), svc('closeout-and-next-quarter')];

describe('findSprints (feed gating)', () => {
  it('returns all three when the feed has them', () => {
    const found = findSprints([svc('other'), ...three()]);
    assert.ok(found);
    assert.equal(found['report-finish'].slug, 'report-finish');
  });
  it('returns null when any one is missing, so the page is left out', () => {
    assert.equal(findSprints(three().slice(0, 2)), null);
    assert.equal(findSprints([]), null);
    assert.equal(findSprints([svc('other')]), null);
  });
  it('returns null when one is quoted or has no price', () => {
    const list = three();
    list[1] = svc('report-and-evidence', { quoted: true, price: null });
    assert.equal(findSprints(list), null);
  });
});

describe('sprintPagePath', () => {
  it('sends a sprint to the sprint page with that sprint chosen', () => {
    assert.equal(sprintPagePath(three(), 'report-and-evidence'), '/year-end-closeout/?sprint=report-and-evidence');
  });
  it('leaves other services where they are', () => assert.equal(sprintPagePath([svc('other'), ...three()], 'other'), null));
  it('does nothing while the sprint page is not built', () => {
    assert.equal(sprintPagePath(three().slice(0, 2), 'report-finish'), null);
  });
});

describe('passed-date wording', () => {
  it('does not tell January visitors that the window has gone', () => {
    const january = WINDOWS.find((w) => w.key === 'january')!;
    assert.equal(january.passed, 'Ask us for the next available date.');
  });
});

describe('criticalFriend', () => {
  it('takes the lowest NGO price across its options', () => {
    const found = criticalFriend([
      svc('critical-friend-report-review-3-days', { price: { standard: 1300, ngo: 1150 } }),
      svc('critical-friend-report-review-48-hours', { price: { standard: 1600, ngo: 1450 } }),
    ]);
    assert.equal(found?.ngoFrom, 1150);
    assert.equal(found?.slug, 'critical-friend-report-review-3-days');
  });
  it('is null when it is not in the feed', () => assert.equal(criticalFriend(three()), null));
});

describe('retitled close-out service', () => {
  const NEW = 'project-close-out-and-knowledge-capture';
  it('redirects the old address once the new one exists', () => {
    assert.deepEqual(legacyRedirects([svc(NEW)]), [{ from: 'close-out-and-knowledge-capture', to: NEW }]);
  });
  it('does nothing while the old page is still the live one', () => {
    assert.deepEqual(legacyRedirects([svc('close-out-and-knowledge-capture')]), []);
    assert.deepEqual(legacyRedirects([]), []);
  });
});

describe('sprint slugs', () => {
  it('recognises only the three sprints', () => {
    assert.equal(isSprintSlug('report-finish'), true);
    assert.equal(isSprintSlug('critical-friend-report-review-3-days'), false);
  });
});

describe('dates', () => {
  it('formats a calendar day without drifting', () => {
    assert.equal(formatShortDate('2026-12-11'), 'Fri 11 Dec');
    assert.equal(formatShortDate('2027-01-04'), 'Mon 4 Jan');
    assert.equal(formatShortDate('not a date'), 'not a date');
  });
  it('keeps a kickoff date open to the end of that day in Jamaica', () => {
    const row = { kickoffBy: '2026-12-11' };
    assert.equal(isOpen(row, new Date('2026-12-11T23:00:00-05:00')), true);
    assert.equal(isOpen(row, new Date('2026-12-12T00:00:01-05:00')), false);
    assert.equal(cutoffInstant('2026-12-11').toISOString(), '2026-12-12T04:59:59.000Z');
  });
  it('never shows a passed date as available', () => {
    const after = new Date('2026-12-10T12:00:00-05:00');
    assert.equal(isOpen(rowFor('report-and-evidence', 'december')!, after), false);
    assert.equal(isOpen(rowFor('report-finish', 'december')!, after), true);
    assert.equal(nextOpenRow('report-and-evidence', after)?.window, 'january');
  });
  it('offers Closeout for January only', () => {
    assert.equal(rowFor('closeout-and-next-quarter', 'december'), undefined);
    assert.equal(rowFor('closeout-and-next-quarter', 'january')?.deliveryBy, '2027-01-18');
  });
  it('has no open date once everything has passed', () => {
    assert.equal(nextOpenRow('report-finish', new Date('2027-02-01T00:00:00Z')), undefined);
  });
  it('delivers after it kicks off', () => {
    for (const r of DATE_ROWS) assert.ok(r.deliveryBy > r.kickoffBy, `${r.sprint} ${r.window}`);
  });
});

describe('fitCallUrl', () => {
  it('uses a configured https address', () => {
    assert.equal(fitCallUrl('https://cal.example.com/rml'), 'https://cal.example.com/rml');
  });
  it('falls back to the contact page when unset or unusable', () => {
    for (const v of [undefined, '', '  ', 'javascript:alert(1)', 'http://insecure.example', '/relative', 'nonsense'])
      assert.equal(fitCallUrl(v), FIT_CALL_FALLBACK);
  });
});

describe('composeRequestMessage', () => {
  const base: SprintRequest = {
    sprintName: 'Report and Evidence', deadline: '2026-12-22', draft: 'Yes', draftLength: 'about 18 pages',
    period: 'Jan–Dec 2026, donor template', funding: 'Needs grant officer approval', closures: '21 Dec – 4 Jan',
    output: 'Annual report to a foundation', country: 'Jamaica', notes: 'Please call after 2pm.',
  };
  it('puts every answer on its own labelled line, notes last', () => {
    const m = composeRequestMessage(base);
    assert.match(m, /^Year-end sprint request/);
    assert.match(m, /Sprint: Report and Evidence/);
    assert.match(m, /Draft available: Yes, about 18 pages/);
    assert.ok(m.endsWith('Notes: Please call after 2pm.'));
  });
  it('leaves out empty answers', () => {
    const m = composeRequestMessage({ ...base, closures: '', notes: '' });
    assert.doesNotMatch(m, /Office closures/);
    assert.doesNotMatch(m, /Notes/);
  });
  it('stays inside the limit, cutting the notes first', () => {
    const m = composeRequestMessage({ ...base, notes: 'x'.repeat(20_000) });
    assert.ok(m.length <= MESSAGE_LIMIT);
    assert.match(m, /Sprint: Report and Evidence/);
  });
  it('stays inside the limit even with every field at its cap', () => {
    const long = 'y'.repeat(5_000);
    const m = composeRequestMessage({
      sprintName: long, deadline: long, draft: long, draftLength: long, period: long,
      funding: long, closures: long, output: long, country: long, notes: long,
    });
    assert.ok(m.length <= MESSAGE_LIMIT);
  });
  it('flattens line breaks inside a single answer', () => {
    assert.match(composeRequestMessage({ ...base, output: 'a\nb\n\nc' }), /Output and reader: a b c/);
  });
});
