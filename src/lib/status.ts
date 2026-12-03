import { t, tl, tn } from './i18n';

/**
 * One status rule and one set of words for goals and projects (explained in Help → "Status: on track or not").
 *
 * Anything with an end date (fixed-term projects, goals with an end date) is also measured against the calendar:
 * how much is done against how much of the time has gone, both in %; the difference is the points behind (or
 * ahead of) the calendar. Anything without one (ongoing projects, open-ended goals) is judged by overdue work and
 * activity only: no deadline, so "behind" does not apply.
 *
 *   Off track  past the end date and not finished · a task more than 14 days overdue · more than 25 points behind
 *   At risk    a task overdue · 11 to 25 points behind
 *   Quiet      none of the above, and nothing has happened for 15 days (information, not a warning)
 *   On track   otherwise
 */
export const ON_TRACK_MAX = 10, AT_RISK_MAX = 25, LATE_DAYS = 14, QUIET_DAYS = 15;

export type Verdict = 'on_track' | 'at_risk' | 'off_track' | 'quiet';
export type Tone = 'good' | 'warn' | 'bad' | 'done' | 'idle' | 'quiet';

/** The words and colours shared by goals and projects. */
const S = (label: string, color: string, tone: Tone) => tl({ label, color, tone }, 'label');
export const STATUS: Record<Verdict | 'done' | 'paused', { label: string; color: string; tone: Tone }> = {
  on_track: S('On track', '#6B9160', 'good'),
  at_risk: S('At risk', '#E39A3E', 'warn'),
  off_track: S('Off track', '#C8634A', 'bad'),
  quiet: S('Quiet', '#9A8566', 'quiet'),
  done: S('Done|goal', '#5B83B5', 'done'),
  paused: S('Paused', '#8A9099', 'idle'),
};

export interface Facts {
  /** Points behind the calendar (negative: ahead); null without an end date. */
  behind: number | null;
  /** Past the end date and not finished. */
  pastEnd?: boolean;
  /** Open tasks past their due date, and of those, how many by more than 14 days. */
  overdue: number;
  late: number;
  /** Days since anything happened (a task created or completed, a notebook entry); null if never. */
  idle: number | null;
}

export const pointsText = (behind: number) => behind > 0 ? tn(behind, '{n} point behind the calendar', '{n} points behind the calendar')
  : behind < 0 ? tn(-behind, '{n} point ahead of the calendar', '{n} points ahead of the calendar') : t('level with the calendar');

/** The status and the reason in words (the most serious reason first). */
export function judge(f: Facts): { status: Verdict; why: string } {
  if (f.pastEnd) return { status: 'off_track', why: t('past its end date and not finished') };
  if (f.late) return { status: 'off_track', why: tn(f.late, '{n} task more than {days} days overdue', '{n} tasks more than {days} days overdue', { days: LATE_DAYS }) };
  if (f.behind != null && f.behind > AT_RISK_MAX) return { status: 'off_track', why: pointsText(f.behind) };
  if (f.overdue) return { status: 'at_risk', why: tn(f.overdue, '{n} overdue task', '{n} overdue tasks') + (f.behind != null ? `, ${pointsText(f.behind)}` : '') };
  if (f.behind != null && f.behind > ON_TRACK_MAX) return { status: 'at_risk', why: pointsText(f.behind) };
  if (f.idle == null || f.idle >= QUIET_DAYS) return { status: 'quiet', why: f.idle == null ? t('nothing has happened yet') : t('nothing has happened for {n} days', { n: f.idle }) };
  return { status: 'on_track', why: f.behind != null ? pointsText(f.behind) : t('work is moving and nothing is overdue') };
}

/** Overdue and late (more than 14 days overdue) counts for some tasks. */
export function overdueOf(tasks: { status: string; due_date: string | null }[], today: string) {
  const lateDay = new Date(`${today}T12:00:00`); lateDay.setDate(lateDay.getDate() - LATE_DAYS);
  const lateIso = `${lateDay.getFullYear()}-${String(lateDay.getMonth() + 1).padStart(2, '0')}-${String(lateDay.getDate()).padStart(2, '0')}`;
  const open = tasks.filter(t => t.status !== 'done' && t.due_date && t.due_date < today);
  return { overdue: open.length, late: open.filter(t => t.due_date! < lateIso).length };
}

/** Whole days between a past day and today; null when there is no day. */
export function daysSince(day: string | null | undefined, today: string): number | null {
  if (!day) return null;
  return Math.max(0, Math.round((new Date(`${today}T12:00:00`).getTime() - new Date(`${day.slice(0, 10)}T12:00:00`).getTime()) / 864e5));
}
