/**
 * Browser behaviour for the year-end page: the request form, the sprint buttons that pick a
 * sprint in it, and the check that closes a delivery date once it has passed.
 */
import { splitName, submitForm } from './hubspot';
import { mountTurnstile } from './turnstile';
import { composeRequestMessage } from './year-end';

const MAIL =
  '<a href="mailto:info@resultsmatrix.com?subject=CLOSEOUT%20-%20Year%20End%20Sprint" class="font-semibold underline underline-offset-2">info@resultsmatrix.com</a>';

/** Marks each delivery date closed once its cut-off has passed, even on an old build. */
export function closePassedDates(now: Date = new Date()): void {
  document.querySelectorAll<HTMLElement>('[data-date-cell]').forEach((cell) => {
    const cutoff = new Date(cell.dataset.cutoff ?? '');
    if (!Number.isNaN(cutoff.getTime())) cell.dataset.closed = String(now.getTime() > cutoff.getTime());
  });
}

export function initYearEndForm(): void {
  closePassedDates();

  const form = document.getElementById('ye-form') as HTMLFormElement | null;
  if (!form) return;
  const select = form.elements.namedItem('sprint') as HTMLSelectElement;

  // A sprint button chooses that sprint in the form; so does ?sprint=<service id>.
  const choose = (id: string | null | undefined) => {
    if (id && Array.from(select.options).some((o) => o.value === id)) select.value = id;
  };
  document.querySelectorAll<HTMLElement>('[data-pick-sprint]').forEach((link) =>
    link.addEventListener('click', () => choose(link.dataset.pickSprint)),
  );
  choose(new URLSearchParams(window.location.search).get('sprint'));

  // Shown only when JavaScript can send it: without it the form would put the visitor's details
  // in the address. The <noscript> message covers that case.
  form.hidden = false;
  void mountTurnstile(document.getElementById('ye-turnstile') as HTMLElement);

  const button = document.getElementById('ye-submit') as HTMLButtonElement;
  const success = document.getElementById('ye-success') as HTMLElement;
  const error = document.getElementById('ye-error') as HTMLElement;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const value = (field: string) => String(data.get(field) ?? '');

    // Honeypot: take the same success path so a bot learns nothing.
    if (value('website').trim()) {
      form.hidden = true;
      success.hidden = false;
      return;
    }

    error.hidden = true;
    button.disabled = true;
    const label = button.textContent;
    button.textContent = 'Sending…';

    const sprintName = select.selectedOptions[0]?.textContent ?? '';
    const result = await submitForm(
      'consult',
      {
        ...splitName(value('name')),
        email: value('email'),
        company: value('organization'),
        phone: value('phone'),
        message: composeRequestMessage({
          sprintName,
          deadline: value('deadline'),
          draft: value('draft'),
          draftLength: value('draft_length'),
          period: value('period'),
          funding: value('funding'),
          closures: value('closures'),
          output: value('output'),
          country: value('country'),
          notes: value('notes'),
        }),
        service_id: value('sprint'),
        org_type: value('org_type') === 'ngo' ? 'ngo' : 'standard',
        // Sprints are paid by invoice and bank transfer only.
        payment_method: 'Bank transfer/invoice',
      },
      `Year End Sprints: ${sprintName}`,
      { marketingConsent: value('marketing_consent') === 'on' },
    );

    if (result.ok) {
      form.hidden = true;
      success.hidden = false;
      success.focus();
      return;
    }

    button.disabled = false;
    button.textContent = label;
    error.innerHTML =
      result.reason === 'unavailable'
        ? `This sprint has just changed or is no longer available. Please reload the page, or email ${MAIL}.`
        : result.reason === 'rate_limited'
          ? `Too many requests from your connection. Please wait a few minutes and try again, or email ${MAIL}.`
          : `We could not send your request just now. Please try again, or email us directly at ${MAIL}.`;
    error.hidden = false;
  });
}
