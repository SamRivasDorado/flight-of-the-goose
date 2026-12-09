/**
 * Holidays (per workspace, in one or more calendars kept by admins) and personal days off.
 * Tables from supabase/migrations/20261111200000_holidays.sql. Until that update is run,
 * everything here quietly returns nothing (ready: false).
 * Allowances (20261209100000_leave.sql): the kind of each day off, the calendars each person
 * follows and their holiday days per year. Until that update is run, leaveReady is false and
 * the windows simply leave the counting out.
 */
import { db } from './supabase';
import { COUNTRIES, type RuleDay } from './holidayRules';
import { loc, t, tl } from './i18n';

export interface HolidayCalendar { id: string; workspace_id: string; name: string; color: string }
export interface Holiday { id: string; workspace_id: string; calendar_id: string; day: string; end_day: string | null; name: string }
/** holiday: uses up the allowance. away: conference, work trip. other: other leave. */
export type OffKind = 'holiday' | 'away' | 'other';
export const OFF_KINDS: OffKind[] = ['holiday', 'away', 'other'];
export interface DayOff { id: string; workspace_id: string; member_id: string; start_day: string; end_day: string; note: string; kind?: OffKind }
export interface Follow { member_id: string; calendar_id: string; workspace_id: string }
export interface Allowance { member_id: string; workspace_id: string; year: number; days: number; carried: number }
export interface DaysOffData {
  ready: boolean; calendars: HolidayCalendar[]; holidays: Holiday[]; off: DayOff[];
  /** the allowance tables exist (the 9 Dec 2026 update was run) */
  leaveReady?: boolean; follows?: Follow[]; allowances?: Allowance[];
}
export const NO_DAYS_OFF: DaysOffData = { ready: false, calendars: [], holidays: [], off: [] };
export const kindOf = (o: DayOff): OffKind => o.kind ?? 'holiday';

export const HOLIDAYS_NEED_UPDATE = 'Holidays and days off need a one-time database update first.';
const missing = (m: string) => /(holiday|days_off)/.test(m) && /(does not exist|schema cache|not find)/i.test(m);
const leaveMissing = (m: string) => /(member_calendars|leave_allowances)/.test(m) && /(does not exist|schema cache|not find)/i.test(m);

export async function loadDaysOff(ws: string): Promise<DaysOffData> {
  const [c, h, o, f, a] = await Promise.all([
    db().from('holiday_calendars').select('*').eq('workspace_id', ws).order('created_at'),
    db().from('holidays').select('*').eq('workspace_id', ws).order('day'),
    db().from('days_off').select('*').eq('workspace_id', ws).order('start_day'),
    db().from('member_calendars').select('*').eq('workspace_id', ws),
    db().from('leave_allowances').select('*').eq('workspace_id', ws).order('year'),
  ]);
  const err = c.error ?? h.error ?? o.error;
  if (err) { if (missing(err.message)) return NO_DAYS_OFF; throw new Error(err.message); }
  const lerr = f.error ?? a.error;
  if (lerr && !leaveMissing(lerr.message)) throw new Error(lerr.message);
  const off = (o.data as DayOff[]).map(x => ({ ...x, kind: x.kind ?? 'holiday' }));
  return { ready: true, calendars: c.data as HolidayCalendar[], holidays: h.data as Holiday[], off,
    leaveReady: !lerr, follows: lerr ? [] : f.data as Follow[],
    allowances: lerr ? [] : (a.data as Allowance[]).map(x => ({ ...x, days: Number(x.days), carried: Number(x.carried) })) };
}

// ---------------------------------------------------------------- days

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** Every day from a to b (inclusive), as YYYY-MM-DD. */
export function eachDay(a: string, b: string): string[] {
  const out: string[] = [], d = new Date(`${a}T12:00:00`), e = new Date(`${b}T12:00:00`);
  for (let i = 0; d <= e && i < 400; i++) { out.push(iso(d)); d.setDate(d.getDate() + 1); }
  return out;
}

export interface HolidayMark { name: string; color: string; calendar: string }
/** Holidays by day, for the calendars this person shows. */
export function holidayMap(data: DaysOffData | null, hiddenCals: string[] = []): Map<string, HolidayMark[]> {
  const m = new Map<string, HolidayMark[]>();
  if (!data) return m;
  for (const h of data.holidays) {
    const cal = data.calendars.find(c => c.id === h.calendar_id);
    if (!cal || hiddenCals.includes(cal.id)) continue;
    for (const d of eachDay(h.day, h.end_day ?? h.day)) m.set(d, [...(m.get(d) ?? []), { name: h.name || cal.name, color: cal.color, calendar: cal.name }]);
  }
  return m;
}
/** Who is off on each day (member ids). */
export function offMap(data: DaysOffData | null): Map<string, DayOff[]> {
  const m = new Map<string, DayOff[]>();
  for (const o of data?.off ?? []) for (const d of eachDay(o.start_day, o.end_day)) m.set(d, [...(m.get(d) ?? []), o]);
  return m;
}

// ---------------------------------------------------------------- counting holiday days

/** The calendars a person follows (where they are based). */
export const calendarsOf = (data: DaysOffData, member: string) =>
  data.calendars.filter(c => (data.follows ?? []).some(f => f.member_id === member && f.calendar_id === c.id));

/** The public holidays of the given calendars, by day. */
export function holidaysIn(data: DaysOffData, calendarIds: string[]): Map<string, HolidayMark[]> {
  const m = new Map<string, HolidayMark[]>();
  for (const h of data.holidays) {
    const cal = data.calendars.find(c => c.id === h.calendar_id);
    if (!cal || !calendarIds.includes(cal.id)) continue;
    for (const d of eachDay(h.day, h.end_day ?? h.day)) m.set(d, [...(m.get(d) ?? []), { name: h.name || cal.name, color: cal.color, calendar: cal.name }]);
  }
  return m;
}
export const isWeekend = (d: string) => { const w = new Date(`${d}T12:00:00`).getDay(); return w === 0 || w === 6; };

/** How a period counts: its working days (Monday to Friday, not a public holiday), optionally only those in one year. */
export function countDays(a: string, b: string, hol: Map<string, unknown>, year?: number) {
  let work = 0, weekend = 0, holidays = 0;
  for (const d of eachDay(a, b)) {
    if (year != null && !d.startsWith(String(year))) continue;
    if (isWeekend(d)) weekend++; else if (hol.has(d)) holidays++; else work++;
  }
  return { work, weekend, holidays };
}

/** A person's holiday days for a year: its own row, or else the days of the latest earlier year (nothing carried). */
export function allowanceFor(data: DaysOffData, member: string, year: number): { days: number; carried: number; from: number } | null {
  const rows = (data.allowances ?? []).filter(a => a.member_id === member && a.year <= year).sort((a, b) => b.year - a.year);
  const r = rows[0];
  if (!r) return null;
  return r.year === year ? { days: r.days, carried: r.carried, from: year } : { days: r.days, carried: 0, from: r.year };
}

export interface Balance {
  year: number; allowance: { days: number; carried: number; from: number } | null;
  /** holiday days used before today, and booked from today on */
  taken: number; booked: number; total: number | null; left: number | null; noCalendar: boolean;
}
/** Where a person stands for a year. Only holidays count, never "away" or "other". */
export function balance(data: DaysOffData, member: string, year: number, today = isoToday(), list?: DayOff[]): Balance {
  const cals = calendarsOf(data, member).map(c => c.id), hol = holidaysIn(data, cals);
  let taken = 0, booked = 0;
  for (const o of (list ?? data.off).filter(x => x.member_id === member && kindOf(x) === 'holiday')) {
    if (o.end_day < `${year}-01-01` || o.start_day > `${year}-12-31`) continue;
    for (const d of eachDay(o.start_day, o.end_day)) {
      if (!d.startsWith(String(year)) || isWeekend(d) || hol.has(d)) continue;
      if (d < today) taken++; else booked++;
    }
  }
  const allowance = allowanceFor(data, member, year);
  const total = allowance ? allowance.days + allowance.carried : null;
  return { year, allowance, taken, booked, total, left: total == null ? null : total - taken - booked, noCalendar: !cals.length };
}
export const isoToday = () => iso(new Date());
/** A number of days as people write it: 23, 22.5. */
export const fmtDays = (n: number) => (Math.round(n * 10) / 10).toLocaleString(loc(), { maximumFractionDigits: 1 });

// ---------------------------------------------------------------- saving (from the Save button of each window)

export interface CalendarDraft { id: string; isNew?: boolean; name: string; color: string; days: Holiday[] }

/** Writes the changes between the calendars as loaded and as edited. */
export async function saveCalendars(ws: string, before: CalendarDraft[], after: CalendarDraft[]) {
  const fail = (e: { message: string } | null) => { if (e) throw new Error(missing(e.message) ? HOLIDAYS_NEED_UPDATE : e.message); };
  for (const c of before.filter(b => !after.some(a => a.id === b.id))) fail((await db().from('holiday_calendars').delete().eq('id', c.id)).error);
  for (const c of after) {
    if (c.isNew) fail((await db().from('holiday_calendars').insert({ id: c.id, workspace_id: ws, name: c.name.trim(), color: c.color })).error);
    else {
      const b = before.find(x => x.id === c.id);
      if (b && (b.name !== c.name || b.color !== c.color)) fail((await db().from('holiday_calendars').update({ name: c.name.trim(), color: c.color }).eq('id', c.id)).error);
    }
    const old = before.find(x => x.id === c.id)?.days ?? [];
    const gone = old.filter(o => !c.days.some(d => d.id === o.id)).map(o => o.id);
    if (gone.length) fail((await db().from('holidays').delete().in('id', gone)).error);
    const added = c.days.filter(d => !old.some(o => o.id === d.id));
    if (added.length) fail((await db().from('holidays').insert(added.map(d => ({ id: d.id, workspace_id: ws, calendar_id: c.id, day: d.day, end_day: d.end_day, name: d.name.trim() })))).error);
  }
}

export async function saveDaysOff(ws: string, member: string, before: DayOff[], after: DayOff[], withKind = false) {
  const fail = (e: { message: string } | null) => { if (e) throw new Error(missing(e.message) ? HOLIDAYS_NEED_UPDATE : e.message); };
  const gone = before.filter(b => !after.some(a => a.id === b.id)).map(b => b.id);
  if (gone.length) fail((await db().from('days_off').delete().in('id', gone)).error);
  const added = after.filter(a => !before.some(b => b.id === a.id));
  if (added.length) fail((await db().from('days_off').insert(added.map(a => ({ id: a.id, workspace_id: ws, member_id: member, start_day: a.start_day, end_day: a.end_day, note: a.note.trim(),
    ...(withKind ? { kind: kindOf(a) } : {}) })))).error);
  // a changed kind on an existing day off
  if (withKind) for (const a of after) {
    const b = before.find(x => x.id === a.id);
    if (b && kindOf(b) !== kindOf(a)) fail((await db().from('days_off').update({ kind: kindOf(a) }).eq('id', a.id)).error);
  }
}

/** The calendars a person follows and their allowances (admins and managers). */
export async function saveLeave(ws: string, member: string, cals: { before: string[]; after: string[] }, allow: { before: Allowance[]; after: Allowance[] }) {
  const fail = (e: { message: string } | null) => { if (e) throw new Error(e.message); };
  const drop = cals.before.filter(c => !cals.after.includes(c)), add = cals.after.filter(c => !cals.before.includes(c));
  if (drop.length) fail((await db().from('member_calendars').delete().eq('member_id', member).in('calendar_id', drop)).error);
  if (add.length) fail((await db().from('member_calendars').insert(add.map(c => ({ member_id: member, calendar_id: c, workspace_id: ws })))).error);
  for (const b of allow.before.filter(b => !allow.after.some(a => a.year === b.year)))
    fail((await db().from('leave_allowances').delete().eq('member_id', member).eq('year', b.year)).error);
  const changed = allow.after.filter(a => { const b = allow.before.find(x => x.year === a.year); return !b || b.days !== a.days || b.carried !== a.carried; });
  if (changed.length) fail((await db().from('leave_allowances').upsert(changed.map(a => ({ member_id: member, workspace_id: ws, year: a.year, days: a.days, carried: a.carried, updated_at: new Date().toISOString() })),
    { onConflict: 'member_id,year' })).error);
}

// ---------------------------------------------------------------- official lists to fill in

export interface Preset { id: string; label: string; years: number[]; days: (y: number) => RuleDay[] }
const list = (byYear: Record<number, [string, string][]>) => (y: number): RuleDay[] => (byYear[y] ?? []).map(([day, name]) => ({ day, name }));

/** What a calendar can be filled in with. Madrid: official lists from the Comunidad de Madrid decrees 75/2025
    (BOCM 25 Sep 2025) and 82/2026 (BOCM 1 Oct 2026) and the Ayuntamiento's two local days. Countries: national
    holidays worked out in holidayRules.ts. */
export const PRESETS: Preset[] = [
  { id: 'es-md', label: 'Comunidad de Madrid (Spain)', years: [2026, 2027], days: list({
    2026: [['2026-01-01', 'Año Nuevo'], ['2026-01-06', 'Epifanía del Señor'], ['2026-04-02', 'Jueves Santo'], ['2026-04-03', 'Viernes Santo'],
      ['2026-05-01', 'Fiesta del Trabajo'], ['2026-05-02', 'Fiesta de la Comunidad de Madrid'], ['2026-08-15', 'Asunción de la Virgen'],
      ['2026-10-12', 'Fiesta Nacional de España'], ['2026-11-02', 'Todos los Santos (traslado)'], ['2026-12-07', 'Día de la Constitución (traslado)'],
      ['2026-12-08', 'Inmaculada Concepción'], ['2026-12-25', 'Natividad del Señor']],
    2027: [['2027-01-01', 'Año Nuevo'], ['2027-01-06', 'Epifanía del Señor'], ['2027-03-19', 'San José'], ['2027-03-25', 'Jueves Santo'],
      ['2027-03-26', 'Viernes Santo'], ['2027-05-01', 'Fiesta del Trabajo'], ['2027-08-16', 'Asunción de la Virgen (traslado)'],
      ['2027-10-12', 'Fiesta Nacional de España'], ['2027-11-01', 'Todos los Santos'], ['2027-12-06', 'Día de la Constitución'],
      ['2027-12-08', 'Inmaculada Concepción'], ['2027-12-25', 'Natividad del Señor']],
  }) },
  { id: 'madrid-city', label: 'Madrid city (two local days)', years: [2026, 2027], days: list({
    2026: [['2026-05-15', 'San Isidro Labrador'], ['2026-11-09', 'Nuestra Señora de la Almudena']],
    2027: [['2027-05-15', 'San Isidro Labrador'], ['2027-11-09', 'Nuestra Señora de la Almudena']],
  }) },
  ...COUNTRIES,
].map(p => tl({ ...p, days: (y: number) => p.days(y).map(d => ({ ...d, name: holidayName(d.name) })) }, 'label'));

/** A holiday's name in the chosen language, with its "(expected)", "(substitute)" or "(observed)" note. Spanish names stay as they are. */
function holidayName(name: string) {
  const m = name.match(/^(.*?)((?: \((?:expected|substitute|observed)\))*)$/);
  const base = m ? m[1] : name, notes = m ? m[2].match(/\((\w+)\)/g) ?? [] : [];
  return [t(base), ...notes.map(n => `(${t(n.slice(1, -1))})`)].join(' ');
}
/** The calendar name a preset suggests: "Germany (nationwide)" → "Germany". */
export const presetName = (p: Preset) => p.label.replace(/ \(.*\)$/, '');

export const CAL_COLORS = ['#D0453A', '#E08A2E', '#C9A227', '#5D8C4A', '#2F8F83', '#4A7FC1', '#8E5CC2', '#B5527A'];
