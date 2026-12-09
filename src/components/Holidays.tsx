import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useWorkspace } from '../auth/session';
import { useLocalPref } from '../lib/ui';
import { canManage, type Member } from '../lib/types';
import { allowanceFor, balance, CAL_COLORS, calendarsOf, countDays, eachDay, fmtDays, HOLIDAYS_NEED_UPDATE, holidaysIn, isoToday, isWeekend, kindOf, OFF_KINDS, PRESETS, presetName,
  saveCalendars, saveDaysOff, saveLeave, type Allowance, type Balance, type CalendarDraft, type DayOff, type DaysOffData, type Holiday, type HolidayMark, type OffKind } from '../lib/holidays';
import { Avatar, Icon } from './Logo';
import { loc, t, tn, tx } from '../lib/i18n';

/** Weekday and month short names in the chosen language. */
const short = (x: Date, o: Intl.DateTimeFormatOptions) => x.toLocaleDateString(loc(), o).replace('.', '');
const parts = (d: string) => { const x = new Date(`${d}T12:00:00`); return { wd: short(x, { weekday: 'short' }), d: x.getDate(), m: short(x, { month: 'short' }), y: x.getFullYear() }; };
/** "Fri 25 Dec 2026", or a period: "Mon 21 – Thu 24 Dec 2026", "Mon 28 Dec 2026 – Fri 1 Jan 2027". */
function span(a: string, b: string | null, year = true) {
  const p = parts(a), q = b && b !== a ? parts(b) : null, y = (x: { y: number }) => (year ? ` ${x.y}` : '');
  if (!q) return `${p.wd} ${p.d} ${p.m}${y(p)}`;
  if (p.y !== q.y) return `${p.wd} ${p.d} ${p.m} ${p.y} – ${q.wd} ${q.d} ${q.m} ${q.y}`;
  return p.m === q.m ? `${p.wd} ${p.d} – ${q.wd} ${q.d} ${q.m}${y(q)}` : `${p.wd} ${p.d} ${p.m} – ${q.wd} ${q.d} ${q.m}${y(q)}`;
}

/** Calendars this person has switched off in their own Calendar and Timeline (shared by both). */
export const useHiddenCalendars = () => useLocalPref<string[]>('hiddenCals', []);

function Modal({ title, wide, onClose, children, foot }: { title: string; wide?: boolean | number; onClose: () => void; children: React.ReactNode; foot: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    addEventListener('keydown', onKey); return () => removeEventListener('keydown', onKey);
  }, [onClose]);
  return createPortal(
    <div className="scrim" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-label={title} style={wide ? { width: `min(${typeof wide === 'number' ? wide : 760}px,100%)` } : undefined}><h2>{title}</h2>
        <div className="mbody">{children}</div>
        <div className="mfoot">{foot}</div>
      </div>
    </div>, document.body);
}

/** Holidays of the workspace: one or more calendars, each with its days. Admins edit; everyone can look. */
export function HolidaysDialog({ data, onClose, onSaved }: { data: DaysOffData; onClose: () => void; onSaved: () => void }) {
  const ws = useWorkspace();
  const admin = ws.access === 'admin';
  const before = useMemo<CalendarDraft[]>(() => data.calendars.map(c => ({ id: c.id, name: c.name, color: c.color, days: data.holidays.filter(h => h.calendar_id === c.id) })), [data]);
  const [cals, setCals] = useState<CalendarDraft[]>(before);
  const [sel, setSel] = useState<string | null>(before[0]?.id ?? null);
  const [hiddenCals, setHiddenCals] = useHiddenCalendars();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [preset, setPreset] = useState(PRESETS[0].id);
  const [year, setYear] = useState(() => String(Math.max(2026, new Date().getFullYear())));
  const pre = PRESETS.find(p => p.id === preset)!;
  const yearOk = pre.years.includes(Number(year)) ? year : String(pre.years[0]);
  const [add, setAdd] = useState({ day: '', end: '', name: '' });
  const cal = cals.find(c => c.id === sel) ?? null;
  const setCal = (p: Partial<CalendarDraft>) => setCals(cs => cs.map(c => (c.id === sel ? { ...c, ...p } : c)));
  const dayRow = (d: string, name: string, end: string | null = null): Holiday => ({ id: crypto.randomUUID(), workspace_id: ws.workspace_id, calendar_id: sel!, day: d, end_day: end, name });

  function newCal() {
    const c: CalendarDraft = { id: crypto.randomUUID(), isNew: true, name: cals.length ? t('New calendar') : t('Holidays'), color: CAL_COLORS[cals.length % CAL_COLORS.length], days: [] };
    setCals(cs => [...cs, c]); setSel(c.id);
  }
  function fill() {
    if (!cal) return;
    const fresh = pre.days(Number(yearOk)).filter(r => !cal.days.some(x => x.day === r.day && x.name === r.name)).map(r => dayRow(r.day, r.name, r.end ?? null));
    // an empty calendar that still has its starting name takes the place's name
    const rename = !cal.days.length && ['New calendar', 'Holidays', t('New calendar'), t('Holidays'), ''].includes(cal.name.trim());
    setCal({ days: [...cal.days, ...fresh], ...(rename ? { name: presetName(pre) } : {}) });
    setErr(fresh.length ? null : t('Those days are already in this calendar.'));
  }
  function addDay() {
    if (!cal || !add.day) { setErr(t('Choose a date first.')); return; }
    if (add.end && add.end < add.day) { setErr(t('The last day comes before the first.')); return; }
    setCal({ days: [...cal.days, dayRow(add.day, add.name.trim(), add.end || null)] }); setAdd({ day: '', end: '', name: '' }); setErr(null);
  }
  async function save() {
    if (cals.some(c => !c.name.trim())) { setErr(t('Give every calendar a name.')); return; }
    setBusy(true); setErr(null);
    try { await saveCalendars(ws.workspace_id, before, cals); onSaved(); }
    catch (e) { setErr(e instanceof Error ? e.message : String(e)); setBusy(false); }
  }

  const years = cal ? [...new Set(cal.days.map(d => d.day.slice(0, 4)))].sort() : [];
  return (
    <Modal title={t('Holidays')} wide onClose={onClose} foot={<>
      {err && <span className="err">{err}</span>}<span className="grow" />
      {admin ? <><button className="btn" onClick={onClose}>{t('Cancel')}</button><button className="btn primary" disabled={busy || !data.ready} onClick={() => void save()}><Icon name="check" />{t('Save')}</button></>
        : <button className="btn" onClick={onClose}>{t('Close')}</button>}</>}>
      {!data.ready ? <span className="hint">{t(HOLIDAYS_NEED_UPDATE)}</span> : <>
        <span className="hint">{t('The holidays of this workspace, tinted in the Calendar and on the Timeline so nobody plans work or meetings on them.')}{admin ? '' : ` ${t('Admins keep them.')}`}</span>
        <div className="calpick">
          {cals.map(c => <button key={c.id} className={`calsel ${c.id === sel ? 'on' : ''}`} onClick={() => setSel(c.id)}>
            <i style={{ background: c.color }} />{c.name || t('Untitled')}<span className="muted">{c.days.length}</span></button>)}
          {admin && <button className="btn sm ghost" onClick={newCal}><Icon name="plus" />{t('New calendar')}</button>}
        </div>
        {!cal && <span className="hint">{admin ? t('No holiday calendar yet. Create one, then fill it in with the official holidays or add your own days.') : t('No holidays yet.')}</span>}
        {cal && <>
          {admin && <div className="row" style={{ alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}><label className="lbl" htmlFor="hc-name">{t('Name')}</label>
              <input id="hc-name" className="field-in" style={{ width: '100%' }} value={cal.name} maxLength={60} onChange={e => setCal({ name: e.target.value })} placeholder={t('Comunidad de Madrid')} /></div>
            <div><span className="lbl">{t('Colour')}</span><div className="swatches">{CAL_COLORS.map(c =>
              <button key={c} type="button" className={`swt ${cal.color.toLowerCase() === c.toLowerCase() ? 'on' : ''}`} style={{ ['--c' as string]: c }} aria-label={t('Colour {c}', { c })} onClick={() => setCal({ color: c })} />)}</div></div>
          </div>}
          <label className="chk"><input type="checkbox" checked={!hiddenCals.includes(cal.id)}
            onChange={e => setHiddenCals(e.target.checked ? hiddenCals.filter(x => x !== cal.id) : [...hiddenCals, cal.id])} />{t('Show in my Calendar and Timeline')}</label>
          {admin && <div className="holfill">
            <span className="lbl">{t('Fill in official holidays')}</span>
            <div className="row">
              <select className="field-in" value={preset} onChange={e => setPreset(e.target.value)}>{PRESETS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}</select>
              <select className="field-in" value={yearOk} onChange={e => setYear(e.target.value)}>{pre.years.map(y => <option key={y}>{y}</option>)}</select>
              <button className="btn sm" onClick={fill}><Icon name="plus" />{t('Fill in')}</button></div>
            <span className="hint">{t('National public holidays (regional ones are not included). Islamic holidays follow the moon: their dates are the expected ones and may move by a day once announced. For other places and years, add the days below.')}</span>
          </div>}
          <div className="hollist">
            {years.map(y => <div key={y}><div className="holyear">{y}</div>
              {cal.days.filter(d => d.day.startsWith(y)).sort((a, b) => a.day.localeCompare(b.day)).map(d => (
                <div key={d.id} className="holrow"><span className="hd">{span(d.day, d.end_day)}</span><span className="hn">{d.name}</span>
                  {admin && <button className="iconbtn" aria-label={t('Remove {name}', { name: d.name || d.day })} onClick={() => setCal({ days: cal.days.filter(x => x.id !== d.id) })}><Icon name="x" /></button>}</div>))}
            </div>)}
            {!cal.days.length && <span className="hint">{t('No days in this calendar yet.')}</span>}
          </div>
          {admin && <div className="holadd">
            <span className="lbl">{t('Add a day or a period')}</span>
            <div className="row">
              <input type="date" className="field-in" aria-label={t('First day')} value={add.day} onChange={e => setAdd(a => ({ ...a, day: e.target.value }))} />
              <span className="muted">{t('to')}</span>
              <input type="date" className="field-in" aria-label={t('Last day (optional)')} value={add.end} min={add.day || undefined} onChange={e => setAdd(a => ({ ...a, end: e.target.value }))} />
              <input className="field-in" style={{ flex: 1, minWidth: 140 }} placeholder={t('Office closed')} value={add.name} maxLength={80} onChange={e => setAdd(a => ({ ...a, name: e.target.value }))}
                onKeyDown={e => { if (e.key === 'Enter' && !e.repeat) addDay(); }} />
              <button className="btn sm" onClick={addDay}><Icon name="plus" />{t('Add')}</button></div>
          </div>}
          {admin && <div><button className="btn sm ghost" onClick={() => { setCals(cs => cs.filter(c => c.id !== sel)); setSel(cals.find(c => c.id !== sel)?.id ?? null); }}>
            <Icon name="trash" />{t('Remove this calendar')}</button></div>}
        </>}
      </>}
    </Modal>);
}

/** The three kinds of time away, in the chosen language. Only holidays come off the allowance. */
const kindLabel = (k: OffKind) => k === 'holiday' ? t('Holiday|kind') : k === 'away' ? t('Away (conference, trip)') : t('Other leave');
const kindShort = (k: OffKind) => k === 'holiday' ? t('Holiday|kind') : k === 'away' ? t('Away|kind') : t('Other leave');

/** Twelve small months: weekends, the person's public holidays, their days off by kind, and the period being picked. */
function YearGrid({ year, hol, offs, from, to, onDay }: {
  year: number; hol: Map<string, HolidayMark[]>; offs: Map<string, DayOff>; from: string; to: string; onDay?: (d: string) => void;
}) {
  const today = isoToday();
  const wd = [...Array(7)].map((_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(loc(), { weekday: 'narrow' }));
  const lo = from && to && to < from ? to : from, hi = from && to ? (to < from ? from : to) : from;
  return (
    <div className="lvyear">
      {[...Array(12)].map((_, m) => {
        const first = new Date(year, m, 1, 12), lead = (first.getDay() + 6) % 7, n = new Date(year, m + 1, 0).getDate();
        return (
          <div key={m} className="lvmonth">
            <div className="lvmname">{first.toLocaleDateString(loc(), { month: 'long' })}</div>
            <div className="lvgrid">
              {wd.map((w, i) => <span key={`h${i}`} className="lvwd">{w}</span>)}
              {[...Array(lead)].map((_, i) => <span key={`b${i}`} />)}
              {[...Array(n)].map((_, i) => {
                const d = `${year}-${String(m + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
                const h = hol.get(d), o = offs.get(d), we = isWeekend(d), sel = lo && d >= lo && d <= (hi || lo);
                const tip = [new Date(`${d}T12:00:00`).toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' }),
                  ...(h ?? []).map(x => `${x.name} (${x.calendar})`), ...(o ? [`${kindShort(kindOf(o))}${o.note ? `: ${o.note}` : ''}`] : [])].join(' · ');
                const cls = ['lvd', we ? 'lvwe' : '', h ? 'lvph' : '', o ? `lvoff lvk-${kindOf(o)}` : '', d === today ? 'lvnow' : '', sel ? 'lvsel' : ''].filter(Boolean).join(' ');
                return onDay
                  ? <button key={d} type="button" className={cls} title={tip} aria-label={tip} style={h ? { ['--hc' as string]: h[0].color } : undefined} onClick={() => onDay(d)}>{i + 1}</button>
                  : <span key={d} className={cls} title={tip} style={h ? { ['--hc' as string]: h[0].color } : undefined}>{i + 1}</span>;
              })}
            </div>
          </div>);
      })}
    </div>);
}

/** Allowance, taken, booked and left for one year. */
function BalanceTiles({ b }: { b: Balance }) {
  const a = b.allowance;
  return (
    <div className="lvtiles">
      <div><span>{t('Allowance')}</span><b>{a ? fmtDays(a.days + a.carried) : '—'}</b>
        <small>{a ? (a.carried ? t('{days} + {carried} carried over', { days: fmtDays(a.days), carried: fmtDays(a.carried) }) : a.from !== b.year ? t('as in {year}', { year: a.from }) : t('set for {year}', { year: b.year })) : t('not set')}</small></div>
      <div><span>{t('Taken')}</span><b>{fmtDays(b.taken)}</b><small>{t('before today')}</small></div>
      <div><span>{t('Booked')}</span><b>{fmtDays(b.booked)}</b><small>{t('from today on')}</small></div>
      <div className={b.left != null && b.left < 0 ? 'lvneg' : 'lvleft'}><span>{t('Left')}</span><b>{b.left == null ? '—' : fmtDays(b.left)}</b>
        <small>{b.left == null ? t('no allowance yet') : b.left < 0 ? t('more than the allowance') : t('to book')}</small></div>
    </div>);
}

/** A person's holidays and days off for a year at a glance. They edit their own days off (admins anyone's);
    admins and managers also set where the person is based (holiday calendars) and their allowance. */
export function DaysOffDialog({ member, data, canEdit, canSet, onClose, onSaved }: {
  member: Member; data: DaysOffData; canEdit: boolean; canSet?: boolean; onClose: () => void; onSaved: () => void;
}) {
  const ws = useWorkspace();
  const lr = !!data.leaveReady, mine = member.id === ws.member_id, setter = lr && !!canSet;
  const seesBalance = lr && (mine || canManage(ws.access));
  const before = useMemo(() => data.off.filter(o => o.member_id === member.id), [data, member.id]);
  const calsBefore = useMemo(() => (data.follows ?? []).filter(f => f.member_id === member.id).map(f => f.calendar_id), [data, member.id]);
  const allowBefore = useMemo(() => (data.allowances ?? []).filter(a => a.member_id === member.id), [data, member.id]);
  const [list, setList] = useState<DayOff[]>(before);
  const [cals, setCals] = useState<string[]>(calsBefore);
  const [allow, setAllow] = useState<Allowance[]>(allowBefore);
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [add, setAdd] = useState<{ from: string; to: string; note: string; kind: OffKind }>({ from: '', to: '', note: '', kind: 'holiday' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const today = isoToday();

  // the window's own copy of the data, so every number follows the changes before they are saved
  const draft: DaysOffData = {
    ...data, off: [...data.off.filter(o => o.member_id !== member.id), ...list],
    follows: [...(data.follows ?? []).filter(f => f.member_id !== member.id), ...cals.map(c => ({ member_id: member.id, calendar_id: c, workspace_id: ws.workspace_id }))],
    allowances: [...(data.allowances ?? []).filter(a => a.member_id !== member.id), ...allow],
  };
  const hol = holidaysIn(draft, cals);
  const bal = balance(draft, member.id, year, today);
  const prevLeft = balance(draft, member.id, year - 1, today).left;
  const offs = new Map<string, DayOff>();
  for (const o of list) for (const d of eachDay(o.start_day, o.end_day)) if (!offs.has(d) || kindOf(o) === 'holiday') offs.set(d, o);
  const lo = add.to && add.to < add.from ? add.to : add.from, hi = add.to && add.to > add.from ? add.to : add.from;
  const count = lo ? countDays(lo, hi || lo, hol) : null;
  const years = [...new Set([new Date().getFullYear() - 1, new Date().getFullYear(), new Date().getFullYear() + 1, ...list.map(o => Number(o.start_day.slice(0, 4))), ...allow.map(a => a.year)])].sort();

  function pickDay(d: string) {
    // first click: the first day; second click: the last day; a third starts again
    if (!add.from || add.to) setAdd(a => ({ ...a, from: d, to: '' }));
    else setAdd(a => (d < a.from ? { ...a, from: d, to: a.from } : { ...a, to: d }));
    setErr(null);
  }
  function addOne() {
    if (!add.from) { setErr(t('Choose the first day.')); return; }
    const to = add.to || add.from;
    if (to < add.from) { setErr(t('The last day comes before the first.')); return; }
    if (list.some(o => o.start_day <= to && o.end_day >= add.from)) { setErr(t('Some of those days are already in the list.')); return; }
    setList(l => [...l, { id: crypto.randomUUID(), workspace_id: ws.workspace_id, member_id: member.id, start_day: add.from, end_day: to, note: add.note.trim(), kind: add.kind }]);
    setAdd(a => ({ from: '', to: '', note: '', kind: a.kind })); setErr(null);
  }
  /** Sets this year's allowance (empty removes this year's own row). */
  function setYearAllow(p: { days?: string; carried?: string }) {
    const cur = allow.find(a => a.year === year), base = allowanceFor(draft, member.id, year);
    const days = p.days != null ? p.days : String(cur?.days ?? base?.days ?? '');
    const carried = p.carried != null ? p.carried : String(cur?.carried ?? 0);
    const others = allow.filter(a => a.year !== year);
    if (days.trim() === '') { setAllow(others); return; }
    const n = Math.max(0, Math.min(366, Number(days.replace(',', '.')) || 0)), c = Math.max(0, Math.min(366, Number(carried.replace(',', '.')) || 0));
    setAllow([...others, { member_id: member.id, workspace_id: ws.workspace_id, year, days: Math.round(n * 2) / 2, carried: Math.round(c * 2) / 2 }]);
  }
  async function save() {
    setBusy(true); setErr(null);
    try {
      await saveDaysOff(ws.workspace_id, member.id, before, list, lr);
      if (setter) await saveLeave(ws.workspace_id, member.id, { before: calsBefore, after: cals }, { before: allowBefore, after: allow });
      onSaved();
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); setBusy(false); }
  }
  const inYear = [...list].filter(o => o.end_day >= `${year}-01-01` && o.start_day <= `${year}-12-31`).sort((a, b) => a.start_day.localeCompare(b.start_day));
  const own = allow.find(a => a.year === year), shown = allowanceFor(draft, member.id, year);
  return (
    <Modal title={mine ? t('Your holidays and days off') : `${t('Holidays and days off')} · ${member.display_name}`} wide={900} onClose={onClose} foot={<>
      {err && <span className="err">{err}</span>}<span className="grow" />
      {canEdit || setter ? <><button className="btn" onClick={onClose}>{t('Cancel')}</button><button className="btn primary" disabled={busy || !data.ready} onClick={() => void save()}><Icon name="check" />{t('Save')}</button></>
        : <button className="btn" onClick={onClose}>{t('Close')}</button>}</>}>
      {!data.ready ? <span className="hint">{t(HOLIDAYS_NEED_UPDATE)}</span> : <>
        <div className="lvhead">
          <div className="lvyearpick">
            <button className="iconbtn" aria-label={t('Previous year')} onClick={() => setYear(y => y - 1)}><Icon name="left" /></button>
            <select className="field-in" aria-label={t('Year')} value={year} onChange={e => setYear(Number(e.target.value))}>{[...new Set([...years, year])].sort().map(y => <option key={y}>{y}</option>)}</select>
            <button className="iconbtn" aria-label={t('Next year')} onClick={() => setYear(y => y + 1)}><Icon name="right" /></button>
          </div>
          {seesBalance && <BalanceTiles b={bal} />}
        </div>
        {!lr && <span className="hint">{t('Counting holiday days needs a one-time database update first.')}</span>}
        {lr && <div className="lvbased">
          <span className="lbl">{t('Based in')}</span>
          <div className="row">
            {setter ? data.calendars.map(c => <button key={c.id} type="button" className={`calsel ${cals.includes(c.id) ? 'on' : ''}`} aria-pressed={cals.includes(c.id)}
                onClick={() => setCals(cs => cs.includes(c.id) ? cs.filter(x => x !== c.id) : [...cs, c.id])}><i style={{ background: c.color }} />{c.name}</button>)
              : calendarsOf(draft, member.id).map(c => <span key={c.id} className="calsel sm"><i style={{ background: c.color }} />{c.name}</span>)}
            {!data.calendars.length && <span className="hint">{t('No holiday calendars in this workspace yet.')}</span>}
          </div>
          {!cals.length && data.calendars.length > 0 && <span className="hint lvwarn">{setter ? (mine ? t('Choose the calendars of the place where you work, so public holidays are not counted as holiday days.') : t('Choose the calendars of the place where {name} works, so public holidays are not counted as holiday days.', { name: member.display_name })) : t('No holiday calendar chosen yet: public holidays are counted as working days. An admin or manager can choose one.')}</span>}
        </div>}
        {setter && <div className="lvallow">
          <div><label className="lbl" htmlFor="lv-days">{t('Holiday days in {year}', { year })}</label>
            <input id="lv-days" className="field-in" type="number" min={0} max={366} step={0.5} style={{ width: 90 }} value={own ? own.days : ''} placeholder={shown && shown.from !== year ? String(shown.days) : ''}
              onChange={e => setYearAllow({ days: e.target.value })} /></div>
          <div><label className="lbl" htmlFor="lv-carried">{t('Carried over from {year}', { year: year - 1 })}</label>
            <div className="row"><input id="lv-carried" className="field-in" type="number" min={0} max={366} step={0.5} style={{ width: 90 }} value={own ? own.carried : ''} disabled={!own && !shown}
              onChange={e => setYearAllow({ carried: e.target.value })} />
              {prevLeft != null && prevLeft > 0 && (own?.carried ?? 0) !== prevLeft && <button type="button" className="btn sm ghost" onClick={() => setYearAllow({ carried: String(prevLeft) })}>
                {t('Bring over the {n} left', { n: fmtDays(prevLeft) })}</button>}</div></div>
        </div>}
        <YearGrid year={year} hol={hol} offs={offs} from={add.from} to={add.to} onDay={canEdit ? pickDay : undefined} />
        <div className="legend lvlegend">
          <span><i className="lvkey lvoff lvk-holiday" /> {t('Holiday|kind')}</span><span><i className="lvkey lvoff lvk-away" /> {t('Away|kind')}</span><span><i className="lvkey lvoff lvk-other" /> {t('Other leave')}</span>
          {calendarsOf(draft, member.id).map(c => <span key={c.id}><i className="lvkey lvph" style={{ ['--hc' as string]: c.color }} /> {c.name}</span>)}
          <span><i className="lvkey lvwe" /> {t('Weekend')}</span></div>
        {canEdit && <div className="holadd"><span className="lbl">{t('Add days off')}</span>
          <div className="row">
            <input type="date" className="field-in" aria-label={t('First day')} value={add.from} onChange={e => setAdd(a => ({ ...a, from: e.target.value }))} />
            <span className="muted">{t('to')}</span>
            <input type="date" className="field-in" aria-label={t('Last day')} value={add.to} min={add.from || undefined} onChange={e => setAdd(a => ({ ...a, to: e.target.value }))} />
            {lr && <select className="field-in" aria-label={t('Kind')} value={add.kind} onChange={e => setAdd(a => ({ ...a, kind: e.target.value as OffKind }))}>
              {OFF_KINDS.map(k => <option key={k} value={k}>{kindLabel(k)}</option>)}</select>}
            <input className="field-in" style={{ flex: 1, minWidth: 140 }} placeholder={t('Note (optional)')} value={add.note} maxLength={120} onChange={e => setAdd(a => ({ ...a, note: e.target.value }))}
              onKeyDown={e => { if (e.key === 'Enter' && !e.repeat) addOne(); }} />
            <button className="btn sm" onClick={addOne}><Icon name="plus" />{t('Add')}</button></div>
          {count && lr && <span className="hint lvcount">{add.kind === 'holiday'
            ? <>{tx('{n} from the allowance', { n: <b>{tn(count.work, '{n} working day', '{n} working days')}</b> })}{count.weekend + count.holidays > 0 ? ` · ${t('not counted: {list}', { list: [count.weekend ? tn(count.weekend, '{n} weekend day', '{n} weekend days') : '', count.holidays ? tn(count.holidays, '{n} public holiday', '{n} public holidays') : ''].filter(Boolean).join(', ') })}` : ''}</>
            : <>{tx('{n} away, not taken from the allowance', { n: <b>{tn(count.work, '{n} working day', '{n} working days')}</b> })}</>}</span>}
        </div>}
        <div className="hollist lvlist">
          {inYear.map(o => { const c = countDays(o.start_day, o.end_day, hol, year), k = kindOf(o); return (
            <div key={o.id} className={`holrow lvrow ${o.end_day < today ? 'past' : ''}`}>
              <span className="hd">{span(o.start_day, o.end_day)}</span>
              {canEdit && lr ? <select className="field-in lvkind" aria-label={t('Kind')} value={k} onChange={e => setList(l => l.map(x => x.id === o.id ? { ...x, kind: e.target.value as OffKind } : x))}>
                  {OFF_KINDS.map(x => <option key={x} value={x}>{kindShort(x)}</option>)}</select>
                : <span className={`lvtag lvk-${k}`}>{kindShort(k)}</span>}
              <span className="hn">{o.note}</span>
              <span className="lvn">{k === 'holiday' ? tn(c.work, '{n} day', '{n} days') : <span className="muted">{tn(c.work, '{n} day away', '{n} days away')}</span>}</span>
              {canEdit ? <button className="iconbtn" aria-label={t('Remove')} onClick={() => setList(l => l.filter(x => x.id !== o.id))}><Icon name="x" /></button> : <span />}
            </div>); })}
          {!inYear.length && <span className="hint">{t('No days off in {year}.', { year })}</span>}
        </div>
      </>}
    </Modal>);
}

/** Team → Holidays: where each person stands this year (only their own row for members and guests). */
function BalanceTable({ data, people, year, onOpen }: { data: DaysOffData; people: Member[]; year: number; onOpen: (m: Member) => void }) {
  const ws = useWorkspace();
  const all = canManage(ws.access);
  const rows = people.filter(m => all || m.id === ws.member_id);
  if (!rows.length) return null;
  return (
    <section className="holsoon lvbal">
      <div className="h3 gsect">{all ? t('Holiday balance {year}', { year }) : t('Your holiday balance {year}', { year })}</div>
      <div className="lvbalwrap"><table className="lvtable">
        <thead><tr><th>{t('Person')}</th><th>{t('Based in')}</th><th className="lvnum">{t('Allowance')}</th><th className="lvnum">{t('Taken')}</th><th className="lvnum">{t('Booked')}</th><th className="lvnum">{t('Left')}</th></tr></thead>
        <tbody>{rows.map(m => { const b = balance(data, m.id, year), cs = calendarsOf(data, m.id); return (
          <tr key={m.id} onClick={() => onOpen(m)} title={t('Open {name}\'s holidays and days off', { name: m.display_name })}>
            <td><span className="who"><Avatar m={m} size="sm" />{m.display_name}</span></td>
            <td>{cs.length ? cs.map(c => <span key={c.id} className="calsel sm"><i style={{ background: c.color }} />{c.name}</span>) : <span className="lvwarn">{t('not chosen')}</span>}</td>
            <td className="lvnum">{b.allowance ? fmtDays(b.allowance.days + b.allowance.carried) : <span className="muted">—</span>}{b.allowance?.carried ? <small className="muted"> ({t('{n} carried', { n: fmtDays(b.allowance.carried) })})</small> : null}</td>
            <td className="lvnum">{fmtDays(b.taken)}</td><td className="lvnum">{fmtDays(b.booked)}</td>
            <td className={`lvnum ${b.left != null && b.left < 0 ? 'lvneg' : ''}`}><b>{b.left == null ? '—' : fmtDays(b.left)}</b></td>
          </tr>); })}</tbody></table></div>
    </section>);
}

/** Team → Holidays: every calendar of the workspace for a year, and what is coming up (holidays and people away). */
export function HolidaysOverview({ data, people, admin, onEdit, onDaysOff }: {
  data: DaysOffData; people: Member[]; admin: boolean; onEdit: () => void; onDaysOff: (m: Member) => void;
}) {
  const [hiddenCals, setHiddenCals] = useHiddenCalendars();
  const now = new Date(), today = now.toISOString().slice(0, 10);
  const soon = new Date(now); soon.setDate(soon.getDate() + 30); const until = soon.toISOString().slice(0, 10);
  const years = [...new Set([now.getFullYear(), ...data.holidays.map(h => Number(h.day.slice(0, 4)))])].sort();
  const [year, setYear] = useState(now.getFullYear());
  if (!data.ready) return <div className="empty">{t(HOLIDAYS_NEED_UPDATE)}</div>;
  const calOf = (id: string) => data.calendars.find(c => c.id === id);
  const coming = data.holidays.filter(h => (h.end_day ?? h.day) >= today && h.day <= until).sort((a, b) => a.day.localeCompare(b.day));
  const away = data.off.filter(o => o.end_day >= today && o.start_day <= until && people.some(m => m.id === o.member_id)).sort((a, b) => a.start_day.localeCompare(b.start_day));
  return (
    <div className="holview">
      <div className="holbar">
        <select className="field-in" aria-label={t('Year')} value={year} onChange={e => setYear(Number(e.target.value))}>{years.map(y => <option key={y}>{y}</option>)}</select>
        <span className="grow" />
        {admin && <button className="btn" onClick={onEdit}><Icon name="edit" />{t('Edit holidays')}</button>}
      </div>
      <section className="holsoon">
        <div className="h3 gsect">{t('Next 30 days')}</div>
        {[...coming.map(h => ({ k: h.id, d: h.day, node: (() => { const c = calOf(h.calendar_id); return (
            <div key={h.id} className="holrow"><span className="hd">{span(h.day, h.end_day)}</span><span className="hn">{h.name}</span>
              {c && <span className="calsel sm"><i style={{ background: c.color }} />{c.name}</span>}</div>); })() })),
          ...away.map(o => ({ k: o.id, d: o.start_day < today ? today : o.start_day, node: (() => { const m = people.find(x => x.id === o.member_id)!; return (
            <div key={o.id} className="holrow"><span className="hd">{span(o.start_day, o.end_day)}</span>
              <span className="hn">{tx('{name} away', { name: <b>{m.display_name}</b> })}{data.leaveReady ? ` · ${kindShort(kindOf(o))}` : ''}{o.note ? ` · ${o.note}` : ''}</span>
              <button className="linkbtn" onClick={() => onDaysOff(m)}>{t('Days off')}</button></div>); })() }))]
          .sort((a, b) => a.d.localeCompare(b.d)).map(x => x.node)}
        {!coming.length && !away.length && <span className="hint">{t('No holidays and nobody away in the next 30 days.')}</span>}
      </section>
      {data.leaveReady && <BalanceTable data={data} people={people} year={year} onOpen={onDaysOff} />}
      <div className="holcards">
        {data.calendars.map(c => { const days = data.holidays.filter(h => h.calendar_id === c.id && h.day.startsWith(String(year))).sort((a, b) => a.day.localeCompare(b.day)); return (
          <article key={c.id} className="holcard" style={{ ['--c' as string]: c.color }}>
            <header><i /><b>{c.name}</b><span className="muted">{days.length}</span><span className="grow" />
              <label className="chk" title={t('Show this calendar\'s holidays in my Calendar')}><input type="checkbox" checked={!hiddenCals.includes(c.id)}
                onChange={e => setHiddenCals(e.target.checked ? hiddenCals.filter(x => x !== c.id) : [...hiddenCals, c.id])} />{t('In my Calendar')}</label></header>
            <div className="hcl">{days.map(d => <div key={d.id} className={`holrow ${(d.end_day ?? d.day) < today ? 'past' : ''}`}>
              <span className="hd">{span(d.day, d.end_day, false)}</span><span className="hn">{d.name}</span></div>)}
              {!days.length && <span className="hint">{t('No days in {year}.', { year })}</span>}</div>
          </article>); })}
      </div>
      {!data.calendars.length && <div className="empty">{admin ? t('No holidays yet. Edit holidays to add a calendar for each place the company works in.') : t('No holidays yet.')}</div>}
    </div>);
}
