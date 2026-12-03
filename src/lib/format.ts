import { todayISO } from './data';
import { loc, num, t } from './i18n';

/** Turns YYYY-MM-DD into a local Date at midnight. */
export const parseISO = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

/** Whole days from today to the date (negative = in the past). */
export const diffDays = (s: string) => Math.round((parseISO(s).getTime() - parseISO(todayISO()).getTime()) / 864e5);

/** First letter upper case, for a weekday or month standing alone (Spanish writes them in lower case). */
export const cap = (s: string) => s.charAt(0).toLocaleUpperCase(loc()) + s.slice(1);

/** How a due date reads in lists: Today, Tomorrow, Friday, 3 Nov… and the colour class to use. */
export function dueLabel(s: string | null, done = false): { text: string; cls: string } {
  if (!s) return { text: '', cls: '' };
  const d = diffDays(s), dt = parseISO(s), now = new Date();
  let text: string;
  if (d === 0) text = t('Today'); else if (d === 1) text = t('Tomorrow'); else if (d === -1) text = t('Yesterday');
  else if (d > 1 && d < 7) text = cap(dt.toLocaleDateString(loc(), { weekday: 'long' }));
  else text = dt.toLocaleDateString(loc(), { day: 'numeric', month: 'short', ...(dt.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}) });
  const cls = done ? 'muted' : d < 0 ? 'overdue' : d <= 1 ? 'soon' : '';
  return { text, cls };
}

/** Hours as people write them in the chosen language: 2.5 / 2,5. */
export const hrs = (h: number) => num(Math.round(h * 100) / 100);
export const firstName = (name: string) => name.split(/\s+/)[0] ?? name;
export const byDue = (a: { due_date: string | null }, b: { due_date: string | null }) =>
  (a.due_date ?? '9999') < (b.due_date ?? '9999') ? -1 : (a.due_date ?? '9999') > (b.due_date ?? '9999') ? 1 : 0;
