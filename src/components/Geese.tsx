import { gooseMarkup } from '../lib/geese';
import { goalProgress, goalRange, goalStatus, goalTasks } from '../lib/goals';
import { fmtDate } from '../lib/projects';
import { todayISO } from '../lib/data';
import { firstName } from '../lib/format';
import { legProgress, stopsOf, type Stop } from '../lib/legs';
import type { Goal, HelpOffer, Member, Project, Task } from '../lib/types';
import { HelpPanel as OfferPanel } from './OfferHelp';
import { useState } from 'react';
import { Avatar, Icon } from './Logo';
import { Scene, iconOf, sceneOf, weatherOf } from './Scene';
import { GoalTag } from './GoalTag';
import { colorOf } from '../lib/goaltag';
import { t as tr, tn } from '../lib/i18n';

/** A goose in flight, drawn from the shared markup (static, no user content). */
export function Goose({ delay = 0, still = false }: { delay?: number; still?: boolean }) {
  return <span className={`gwrap ${still ? 'still' : ''}`} dangerouslySetInnerHTML={{ __html: gooseMarkup(delay) }} />;
}

/** A goal's symbol on its colour, like a project's icon. */
export function GoalIcon({ g, goals, size = '' }: { g: Goal; goals: Goal[]; size?: '' | 'lg' }) {
  return <span className={`gicon ${size}`} style={{ ['--c' as string]: colorOf(g, goals) }} aria-hidden="true"><Icon name={iconOf(g)} /></span>;
}

/** The flag at the end of a goal's progress bar; ticked when the goal is reached. */
export function GoalFlag({ color, reached, small = false }: { color: string; reached: boolean; small?: boolean }) {
  const h = small ? 13 : 17;
  return (
    <svg className="goalflag" width={h * 0.75} height={h} viewBox="0 0 12 16" aria-hidden="true">
      <path d="M2 15.2V1" className="gf-pole" />
      <path d="M2.6 1.4c3-1.4 5 1.2 8.4 0v6.4c-3.4 1.2-5.4-1.4-8.4 0Z" style={{ fill: color }} className="gf-cloth" />
      {reached && <path d="M4.6 4.7l1.5 1.5 2.8-3" className="gf-tick" />}
    </svg>);
}

/** A project's progress as a route: the flown part is the share of tasks done, the dashed mark is where the calendar
    says it should be, the flag is the end date, and the project's people fly at the tip of the flown part. */
export function ProjectRoute({ pct, elapsed, color, people, title }: { pct: number; elapsed: number | null; color: string; people: Member[]; title: string }) {
  const shown = people.slice(0, 3), more = people.length - shown.length;
  const tip = people.length ? `${people.map(m => m.display_name).join(', ')}: ${title}` : title;
  return (
    <div className="proute" title={tip} style={{ ['--c' as string]: color }}>
      <span className="pr-line" />
      <span className="pr-flown" style={{ width: `${pct}%` }} />
      {elapsed != null && <span className="pr-today" style={{ left: `${elapsed}%` }} />}
      <span className="pr-nest" />
      <svg className="pr-flag" viewBox="0 0 12 16" aria-hidden="true"><path d="M2 15V1" /><path d="M2.6 1.4c3-1.4 5 1.2 8.4 0v6.4c-3.4 1.2-5.4-1.4-8.4 0Z" /></svg>
      <span className="pr-flock" style={{ left: `clamp(16px, ${pct}%, calc(100% - 22px))` }}>
        {shown.map((m, i) => { const k = Math.ceil(i / 2), side = i === 0 ? 0 : (i % 2 ? -1 : 1);
          return <span key={m.id} className="pr-goose" style={{ left: -(k * 24), top: side * k * 9 }}><Goose still /></span>; })}
        {more > 0 && <span className="pr-more">+{more}</span>}
      </span>
    </div>);
}

// The route is a curve from the nest (60,120) to the flag (940,112) on a 1000 × 190 map.
const P0 = [60, 120], P1 = [300, 40], P2 = [700, 40], P3 = [940, 112];
const at = (t: number) => { const u = 1 - t; return [0, 1].map(k => u * u * u * P0[k] + 3 * u * u * t * P1[k] + 3 * u * t * t * P2[k] + t * t * t * P3[k]); };
const part = (t: number) => {
  const L = (a: number[], b: number[]) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const a = L(P0, P1), b = L(P1, P2), c = L(P2, P3), d = L(a, b), e = L(b, c), f = L(d, e);
  return `M${P0} C${a} ${d} ${f}`;
};
const ROUTE = 'M60 120 C 300 40, 700 40, 940 112';

/**
 * One goal as a journey: a route from a nest (its start) to a flag (its end), the people on it
 * flying as a V at the goal's progress. The dashed line is where the calendar says the flock
 * should be. Whoever finished the most this week leads; people with overdue tasks trail.
 */
export function Journey({ g, goals, tasks, projects, people, solo, onEdit, showLog = true, offers = [], members = people, onHelp }: {
  g: Goal; goals: Goal[]; tasks: Task[]; projects: Project[]; people: Member[]; solo: boolean; onEdit?: (g: Goal) => void; showLog?: boolean;
  /** offers of help in the workspace, all people (helpers may be outside the goal), and a reload after a change */
  offers?: HelpOffer[]; members?: Member[]; onHelp?: () => void;
}) {
  const [helpFor, setHelpFor] = useState<string | null>(null);
  const today = todayISO();
  const weekAgo = todayISO(new Date(Date.now() - 7 * 864e5));
  // An open-ended goal flies one leg per quarter; its flag is reaching last quarter's pace.
  const open = !g.end_date && g.status !== 'achieved';
  const lp = open ? legProgress(g, goals, tasks, projects, today) : null;
  const firstLeg = !!lp && lp.target == null;
  const st = goalStatus(g.status), ts = goalTasks(g, tasks), gc = colorOf(g, goals);
  const pg = lp ? lp.pg : goalProgress(g, goals, tasks);
  const rows = people.map(x => ({
    x,
    done: ts.filter(t => t.assignee_member_id === x.id && t.status === 'done' && t.completed_at && t.completed_at >= weekAgo).length,
    late: ts.filter(t => t.assignee_member_id === x.id && t.status !== 'done' && t.due_date && t.due_date < today).length,
    // no goose flies alone: who offered to help (or is helping) with this person's overdue tasks here
    helpers: [...new Map(offers.filter(o => (o.status === 'offered' || o.status === 'accepted') && o.helped_member_id === x.id
      && ts.some(t => t.id === o.task_id && t.status !== 'done' && t.due_date && t.due_date < today))
      .sort((a, b) => (a.status === 'accepted' ? 0 : 1) - (b.status === 'accepted' ? 0 : 1))
      .map(o => [o.helper_member_id, { m: members.find(m => m.id === o.helper_member_id), accepted: o.status === 'accepted' }] as const)).values()],
  }));
  const order = [...rows.filter(r => !r.late).sort((a, b) => b.done - a.done || a.x.display_name.localeCompare(b.x.display_name)),
    ...rows.filter(r => r.late).sort((a, b) => a.late - b.late)];
  const lead = order[0] && order[0].done && !order[0].late ? order[0] : null;
  const shown = solo ? order.slice(0, 1) : order.slice(0, 9);
  const D = (s: string) => new Date(`${s}T00:00:00`).getTime();
  let elapsed: number | null = null;
  if (lp) elapsed = firstLeg ? null : lp.elapsed;
  else if (g.end_date) elapsed = Math.max(0, Math.min(100, (Date.now() - D(g.start_date)) / (D(g.end_date) - D(g.start_date)) * 100));
  // on a first leg there is no pace to compare with yet: the flock flies with the calendar
  const tf = Math.max(0, Math.min(1, (firstLeg ? lp!.elapsed : pg) / 100)), [fx, fy] = at(tf);
  const arms = Math.min(4, Math.ceil((shown.length - 1) / 2));
  const behind = elapsed != null && pg < elapsed - 8, ahead = elapsed != null && pg > elapsed + 8;
  const late = order.filter(r => r.late);
  const verdict = lp ? (firstLeg
      ? <><b>{tr('First leg: setting the pace.')}</b> {tn(lp.done, '{n} task done this quarter; next quarter is measured against it.', '{n} tasks done this quarter; next quarter is measured against it.')}</>
      : pg >= 100 ? <><b>{tr('Last quarter’s pace reached')}</b> {tr('({done} of {target} tasks). Anything more is extra.', { done: lp.done, target: lp.target! })}</>
      : behind ? <><b>{tr('Slower than last quarter')}</b> {tr('so far: {done} of {target} tasks, and the flock is short of the dashed line.', { done: lp.done, target: lp.target! })}</>
      : ahead ? <><b>{tr('Faster than last quarter')}</b> {tr('so far: {done} of {target} tasks already.', { done: lp.done, target: lp.target! })}</>
      : <><b>{tr('Same pace as last quarter:')}</b> {tr('{done} of {target} tasks.', { done: lp.done, target: lp.target! })}</>)
    : pg >= 100 ? <><b>{tr('Arrived.')}</b> {tr('The goal is reached.')}</>
    : behind ? <><b>{tr('Behind the calendar.')}</b> {tr('The flock is short of the dashed line, where it should be by now.')}</>
    : ahead ? <><b>{tr('Ahead of the calendar.')}</b> {tr('The flock has flown past the dashed line.')}</>
    : elapsed === 0 ? <><b>{tr('Not started yet')}</b> {tr('by the calendar.')}</>
    : <><b>{tr('On pace')}</b> {tr('with the calendar.')}</>;

  return (
    <article className="jlane" style={{ ['--gc' as string]: gc }}>
      <div className="jhead">
        <GoalIcon g={g} goals={goals} />
        <h3>{onEdit ? <button onClick={() => onEdit(g)}>{g.title}</button> : g.title}</h3><GoalTag g={g} goals={goals} />
        <span className="pill" style={{ ['--c' as string]: st.color }} title={g.status_auto === false ? tr('Status set by hand') : tr('Status set automatically: {why}', { why: g.auto_why ?? tr('from progress against the calendar') })}>{st.label}</span><span className="tag">{goalRange(g)}</span>
        <span className="grow" />{lp && <span className="tag">{tr('{leg} leg', { leg: lp.leg.label })}</span>}<span className="mono muted">{firstLeg ? '–' : `${pg}%`}</span></div>
      <div className="jmap">
        <Scene scene={sceneOf(g, goals)} weather={weatherOf(g.status)} />
        <svg className="land" viewBox="0 0 1000 190" preserveAspectRatio="none" aria-hidden="true">
          <path className="route" d={ROUTE} />
          {pg > 0 && <path className="flown" d={part(tf)} />}
        </svg>
        <div className="jpin jstart">
          <svg width="40" height="22" viewBox="0 0 40 22" aria-hidden="true"><ellipse cx="20" cy="15" rx="17" ry="6" fill="#B08452" />
            <path d="M5 13 C 12 18, 28 18, 35 13 M8 11 L32 17 M10 17 L30 11" stroke="#7A5530" strokeWidth="1.6" fill="none" />
            <ellipse cx="17" cy="11" rx="4" ry="3" fill="#fff" stroke="#1b1b1b" strokeWidth="1" /><ellipse cx="23" cy="11.5" rx="4" ry="3" fill="#fff" stroke="#1b1b1b" strokeWidth="1" /></svg>
          <span>{lp ? fmtDate(lp.leg.start, { day: 'numeric', month: 'short' }) : fmtDate(g.start_date, { month: 'short', year: 'numeric' })}</span></div>
        <div className="jpin jdest">
          <svg width="34" height="44" viewBox="0 0 34 44" aria-hidden="true"><path d="M8 4 V42" stroke="var(--fg)" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M9 5 C 16 2, 22 9, 31 6 V 20 C 22 23, 16 16, 9 19 Z" fill={gc} stroke="var(--fg)" strokeWidth="1.6" strokeLinejoin="round" />
            {pg >= 100 && <path d="M14 12 l4 4 l7 -8" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />}</svg>
          <span title={lp ? fmtDate(lp.leg.end, { day: 'numeric', month: 'long', year: 'numeric' }) : undefined}>{lp ? tr('End of {leg}', { leg: lp.leg.short }) : g.end_date ? fmtDate(g.end_date, { month: 'short', year: 'numeric' }) : tr('Done|goal')}</span></div>
        {elapsed != null && elapsed > 0 && elapsed < 100 && pg < 100 &&
          <div className="jtoday" style={{ left: `${at(elapsed / 100)[0] / 10}%` }}><span>{lp ? tr('Last quarter’s pace, today') : tr('Today, by the calendar')}</span></div>}
        <div className="jflock" style={{ left: `max(${fx / 10}%, ${arms * 34 + 50}px)`, top: fy - 22 - (pg >= 100 ? 16 : 0) }}>
          {(shown.length ? shown : [null]).map((r, i) => {
            const k = Math.ceil(i / 2), side = i === 0 ? 0 : (i % 2 ? -1 : 1), lag = r?.late ? 16 : 0;
            const week = (r: { done: number }) => r.done ? tn(r.done, '{n} task done this week', '{n} tasks done this week') : tr('nothing finished this week');
            const helpers = (r: { helpers: { m?: Member | null; accepted: boolean }[] }) => r.helpers.map(h => tr(h.accepted ? '{name} helping' : '{name} offered help', { name: h.m?.display_name ?? tr('someone') })).join(', ');
            const tip = !r ? g.title : solo ? `${week(r)}${r.late ? `, ${tr('{n} overdue', { n: r.late })}` : ''}`
              : `${r.x.display_name}: ${week(r)}${r.late ? `, ${tr('{n} overdue', { n: r.late })}` : ''}${r === lead ? ` · ${tr('leading the flock')}` : ''}`
                + (r.helpers.length ? ` · ${helpers(r)}` : r.late ? ` · ${tr('click to offer help')}` : '');
            const helped = !!r && r.helpers.some(h => h.accepted);
            const bird = <>
              <div className="bob" style={{ animationDelay: `-${(i * 0.37 % 1.6).toFixed(2)}s` }}><Goose delay={-(i * 0.13 % 0.6)} /></div>
              {r && !solo && <Avatar m={r.x} />}
              {r && r.late > 0 && !solo && <span className={`latemark ${helped ? 'helped' : ''}`} aria-hidden="true">{helped ? '♥' : '!'}</span>}
              {/* two companions drop back to fly with a goose that is behind */}
              {r && !solo && r.helpers.slice(0, 2).map((h, j) => (
                <span key={j} className={`companion ${h.accepted ? '' : 'pending'}`} style={{ left: -14, top: j ? 20 : -20 }}>
                  <span className="bob" style={{ animationDelay: `-${(j * 0.5 + i * 0.2).toFixed(2)}s` }}><Goose delay={-(j * 0.2)} /></span>{h.m && <Avatar m={h.m} />}</span>))}
            </>;
            const cls = `bird ${r && r === lead && !solo ? 'lead' : ''} ${r?.late && !solo ? (helped ? 'late helped' : 'late') : ''}`;
            const pos = { left: -(k * 34 + lag), top: side * k * 15 };
            return r && r.late && !solo
              ? <button key={r.x.id} className={`${cls} birdbtn`} style={pos} title={tip} aria-label={tip} onClick={() => setHelpFor(helpFor === r.x.id ? null : r.x.id)}>{bird}</button>
              : <div key={r?.x.id ?? 'g'} className={cls} style={pos} title={tip}>{bird}</div>;
          })}
          {!solo && order.length > 9 && <span className="more" style={{ left: -(5 * 34 + 30), top: 0 }}>+{order.length - 9}</span>}
        </div>
      </div>
      <div className="jsay">
        <span>{verdict}</span>
        {!solo && (lead ? <span>{tr('{name} leads this week ({n} done).', { name: firstName(lead.x.display_name), n: lead.done })}</span> : order.length ? <span>{tr('No tasks finished this week yet.')}</span> : null)}
        {!solo && late.length > 0 && <span>{tr('Trailing:')} {late.map(r => `${firstName(r.x.display_name)} (${tr('{n} overdue', { n: r.late })}${r.helpers.length ? `, ${r.helpers.map(h => tr(h.accepted ? '{name} helping' : '{name} offered help', { name: firstName(h.m?.display_name ?? tr('someone')) })).join(', ')}` : ''})`).join(', ')}. <button className="linkbtn inline" onClick={() => setHelpFor(late[0].x.id)}>{tr('Offer help')}</button></span>}
        {solo && late.length > 0 && <span>{tn(late[0].late, '{n} overdue task on this goal.', '{n} overdue tasks on this goal.')}</span>}
      </div>
      {helpFor && !solo && (() => { const r = rows.find(x => x.x.id === helpFor); return r && (
        <OfferPanel person={r.x} tasks={ts.filter(t => t.assignee_member_id === r.x.id && t.status !== 'done' && !!t.due_date && t.due_date < today)}
          offers={offers} members={members} onClose={() => setHelpFor(null)} onChange={() => onHelp?.()} others={late.filter(x => x.x.id !== r.x.id).map(x => x.x)} onSwitch={setHelpFor} />); })()}
      {showLog && <Stops stops={stopsOf(g, goals, tasks, projects, today)} />}
    </article>);
}

/**
 * The flight log: one column per quarter of the goal's life, as tall as the tasks finished in it,
 * with a small flag for every project completed. The current quarter has a dashed outline at
 * last quarter's height: the pace to match. The latest eight quarters show.
 */
export function Stops({ stops, compact = false, flags = true }: { stops: Stop[]; compact?: boolean; flags?: boolean }) {
  if (!stops.length) return null;
  const shown = stops.slice(-8), older = stops.length - shown.length;
  const cur = shown.find(s => s.current), prev = cur ? shown[shown.indexOf(cur) - 1] : undefined;
  const max = Math.max(1, ...shown.map(s => s.tasks));
  const H = compact ? 34 : 56;
  const h = (n: number) => Math.round(n / max * H);
  const tip = (s: Stop) => `${s.leg.label}${s.current ? ` ${tr('so far')}` : ''}: ${tr('{tasks} and {projects} finished', { tasks: tn(s.tasks, '{n} task', '{n} tasks'), projects: tn(s.projects, '{n} project', '{n} projects') })}`;
  return (
    <div className={`flog ${compact ? 'compact' : ''}`} role="img" aria-label={`${tr('Finished per quarter:')} ${shown.map(tip).join('; ')}`}>
      <div className="flogh"><span className="stopslbl">{compact ? tr('Per quarter') : tr('Flight log')}</span>
        {older > 0 && <span className="muted">{tn(older, '{n} earlier quarter not shown', '{n} earlier quarters not shown')}</span>}
        <span className="grow" /><span className="flogkey"><i className="kb" />{tr('tasks done')}{flags && <><FlagMini />{tr('project completed')}</>}</span></div>
      <div className="flogcols" style={{ height: H + 34 }}>
        {shown.map(s => (
          <div key={s.leg.key} className={`fcol ${s.current ? 'now' : ''}`} title={tip(s)}>
            <span className="fflags">{s.projects > 0 && <>{Array.from({ length: Math.min(3, s.projects) }, (_, i) => <FlagMini key={i} />)}{s.projects > 3 && <small>+{s.projects - 3}</small>}</>}</span>
            <span className="fval">{s.tasks}</span>
            <span className="fbarwrap" style={{ height: H }}>
              {s.current && prev && prev.tasks > 0 && <span className="fghost" style={{ height: h(prev.tasks) }} />}
              <span className="fcbar" style={{ height: Math.max(s.tasks ? 3 : 0, h(s.tasks)) }} /></span>
            <span className="flbl">{s.leg.short}{s.current ? ` ${tr('now')}` : ` ’${s.leg.key.slice(2, 4)}`}</span>
          </div>))}
      </div>
    </div>);
}

function FlagMini() {
  return <svg className="fflag" viewBox="0 0 10 12" aria-hidden="true"><path d="M1.5 11.5V1" /><path d="M2 1.2c2-.8 3.5 1 6 .2v4.4c-2.5.8-4-1-6-.2Z" /></svg>;
}
