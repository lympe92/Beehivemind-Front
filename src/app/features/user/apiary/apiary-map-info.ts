import { Apiary } from '../../../core/models/apiary.model';

/**
 * The content of a marker's info window, built as DOM nodes.
 *
 * Google Maps renders a string as HTML, outside Angular's sanitizer, and the
 * name and the location are whatever any member of the team typed: as a string
 * they ran as markup in the browser of whoever clicked the marker. Every value
 * goes in through `textContent`, so it can only ever be text.
 *
 * "Open apiary" is a real link to the apiary's own page (a new tab and the
 * keyboard work as on any link); a plain click is handed to `open`, so the app
 * navigates without loading again.
 */
export function apiaryInfoContent(apiary: Apiary, doc: Document, open?: (apiary: Apiary) => void): HTMLElement {
  const root = doc.createElement('div');
  root.className = 'am-info';

  const line = (className: string, text: string): void => {
    const el = doc.createElement('div');
    el.className = className;
    el.textContent = text;
    root.appendChild(el);
  };

  line('am-info__name', apiary.name);
  line('am-info__hives', `${apiary.hivesNumber} hive${apiary.hivesNumber !== 1 ? 's' : ''}`);
  if (apiary.location) line('am-info__location', apiary.location);
  if (apiary.dateEstablished) line('am-info__date', `Est. ${apiary.dateEstablished}`);

  const link = doc.createElement('a');
  link.className = 'app-btn app-btn--primary app-btn--sm am-info__open';
  link.href = `/user/apiary/${apiary.id}`;
  link.textContent = 'Open apiary';
  link.addEventListener('click', event => {
    if (!open || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    open(apiary);
  });
  root.appendChild(link);

  return root;
}
