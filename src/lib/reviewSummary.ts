/**
 * The written summary on the Review page: Goose puts the period's facts into a few plain sentences
 * itself (no AI, nothing leaves the browser). The plain list is still offered next to it.
 */
import { hrs } from './format';
import { t, tn } from './i18n';

export interface SummaryFacts {
  period: string;                 // "This week"
  range: string;                  // "9 – 15 Nov 2026"
  done: { title: string; project?: string }[];
  hours: number;
  time: { label: string; h: number; n: number }[];          // by project, most first
  moved: { name: string; from: number; to: number }[];      // goals (and projects) that moved in the period
  worried: { name: string; label: string }[];               // goals at risk / off track
  slipped: { title: string; project?: string }[];
  quiet: string[];
  paused: { name: string; pct: number }[];                // paused projects and how far they got
  upcoming: { title: string; project?: string; when: string }[] | null;
  upRange: string;
}

const list = (xs: string[], max = 3) => {
  const shown = xs.slice(0, max), more = xs.length - shown.length;
  const body = shown.length <= 1 ? shown.join('') : `${shown.slice(0, -1).join(', ')}${more ? ', ' : ` ${t('and')} `}${shown[shown.length - 1]}`;
  return more ? t('{list} and {n} more', { list: body, n: more }) : body;
};
const withProject = (t: { title: string; project?: string }) => (t.project ? `${t.title} (${t.project})` : t.title);

export function writeSummary(f: SummaryFacts): string {
  const out: string[] = [];

  // what was done, and where the time went
  let p = `${f.period} (${f.range}): `;
  if (!f.done.length) p += t('no tasks were completed.');
  else {
    p += (f.hours ? tn(f.done.length, '{n} task completed, {h} h logged.', '{n} tasks completed, {h} h logged.', { h: hrs(f.hours) })
      : tn(f.done.length, '{n} task completed.', '{n} tasks completed.'));
    const top = f.time.filter(r => r.label !== t('No project'));
    if (f.hours && top[0]?.h) {
      if (top[0].h >= f.hours) p += ` ${t('All of it went to {name}.', { name: top[0].label })}`;
      else {
        p += ` ${t('Most of the time went to {name} ({h} of {total} h)', { name: top[0].label, h: hrs(top[0].h), total: hrs(f.hours) })}`;
        p += top[1]?.h ? t(', then {name} ({h} h).', { name: top[1].label, h: hrs(top[1].h) }) : '.';
      }
    } else if (top.length) p += ` ${t('Most of the work was on {list}.', { list: list(top.slice(0, 2).map(r => r.label)) })}`;
    p += ` ${t('Done: {list}.', { list: list(f.done.map(withProject), 4) })}`;
  }
  out.push(p);

  // progress
  const reached = f.moved.filter(m => m.to >= 100), grew = f.moved.filter(m => m.to < 100);
  const prog = [
    ...reached.map(m => t('{name} reached 100%', { name: m.name })),
    ...grew.map(m => t('{name} moved from {from}% to {to}%', { name: m.name, from: m.from, to: m.to })),
  ];
  if (prog.length) out.push(t('Progress: {list}.', { list: list(prog, 4) }));
  if (f.paused.length) out.push(t('Paused: {list}.', { list: list(f.paused.map(x => t('{name} ({pct}% done)', { name: x.name, pct: x.pct })), 4) }));

  // what needs attention
  const watch: string[] = [];
  if (f.slipped.length) watch.push(f.slipped.length === 1 ? t('1 task is overdue: {task}.', { task: withProject(f.slipped[0]) })
    : t('{n} tasks are overdue, including {list}.', { n: f.slipped.length, list: f.slipped.slice(0, 3).map(withProject).join(', ') }));
  const byLabel = new Map<string, string[]>();
  f.worried.forEach(w => byLabel.set(w.label, [...(byLabel.get(w.label) ?? []), w.name]));
  byLabel.forEach((names, label) => watch.push(`${label}: ${list(names, 4)}.`));
  if (f.quiet.length) watch.push(t('No activity on {list}.', { list: list(f.quiet) }));
  out.push(watch.length ? `${t('Needs attention.')} ${watch.join(' ')}` : t('Nothing needs attention: no task is overdue.'));

  // what is next
  if (f.upcoming) {
    if (!f.upcoming.length) out.push(t('Nothing is scheduled for {range}.', { range: f.upRange }));
    else {   // by day: "Mon 16 Nov: A, B; Tue 17 Nov: C"
      const shown = f.upcoming.slice(0, 6), days = new Map<string, string[]>();
      shown.forEach(t => days.set(t.when, [...(days.get(t.when) ?? []), t.title]));
      const more = f.upcoming.length - shown.length;
      out.push(`${t('Coming up ({range}):', { range: f.upRange })} ${[...days].map(([d, ts]) => `${d}: ${ts.join(', ')}`).join('; ')}${more ? `; ${t('and {n} more', { n: more })}` : ''}.`);
    }
  }

  return out.join('\n\n');
}
