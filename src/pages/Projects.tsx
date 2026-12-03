import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useSolo } from '../lib/solo';
import { useWorkspace } from '../auth/session';
import { listMembers, listNoteDates, listProjectsFull, listTasks, useLoad } from '../lib/data';
import { canManage, type Member, type ProjectFull, type Task } from '../lib/types';
import { useLocalPref, useUI } from '../lib/ui';
import { useLens } from '../lib/lens';
import { GoalTag } from '../components/GoalTag';
import { goalTree } from '../lib/goaltag';
import { OptPill } from '../components/Lens';
import { byDue, diffDays, dueLabel, firstName, hrs } from '../lib/format';
import { elapsed, fmtDate, health, lastActivity, type Health } from '../lib/projects';
import { STATUS } from '../lib/status';
import { Avatar, Icon } from '../components/Logo';
import { ProjectIcon } from '../components/ProjectChip';
import { ProjectRoute } from '../components/Geese';
import { projectLeg } from '../lib/legs';
import { ProjectDialog } from '../components/ProjectDialog';
import { t as tr, tn } from '../lib/i18n';

export const projectHref = (id: string) => `#/project/${id}`;

export function Projects() {
  const ws = useWorkspace();
  const ui = useUI();
  const lens = useLens();
  const { data, error, reload } = useLoad(async () => {
    const [projects, tasks, members, noteDates] = await Promise.all([
      listProjectsFull(ws.workspace_id), listTasks(ws.workspace_id), listMembers(ws.workspace_id), listNoteDates(ws.workspace_id)]);
    return { projects, tasks, members, noteDates };
  }, [ws.workspace_id, ui.version]);
  const [dialog, setDialog] = useState<null | { kind?: 'fixed' | 'ongoing' }>(null);
  const manager = canManage(ws.access);
  const [showDone, setShowDone] = useLocalPref('showDoneProjects', false);
  const [view, setView] = useLocalPref<'cards' | 'list'>('projectsView', 'cards');
  const [hidden, setHidden] = useLocalPref<string[]>('projectsHiddenCols', []);

  const ps = (data?.projects ?? []).filter(p => lens.project(p, data!.tasks));
  const hp = (p: ProjectFull) => health(p, data!.tasks, data!.noteDates);
  const live = ps.filter(p => p.status !== 'closed'), closed = ps.filter(p => p.status === 'closed');
  const fixed = live.filter(p => p.kind === 'fixed'), ongoing = live.filter(p => p.kind !== 'fixed');
  const tally = { on_track: 0, at_risk: 0, off_track: 0, quiet: 0, paused: 0, done: 0 };
  if (data) ps.forEach(p => tally[hp(p).id]++);
  const card = (p: ProjectFull) => <ProjectCard key={p.id} p={p} h={hp(p)} tasks={data!.tasks} members={data!.members} noteDates={data!.noteDates} />;

  return (
    <>
      <div className="ph"><h1>{tr('Projects')}</h1>{data && <span className="sub">{tr('{live} live · {done} done', { live: live.length, done: closed.length })}</span>}<span className="grow" />
        {manager && <button className="btn primary" onClick={() => setDialog({})}><Icon name="plus" />{tr('New project')}</button>}</div>
      {error && <div className="err">{error}</div>}
      {data && (
        <>
          <div className="tabs">
            <button className={`tab ${view === 'cards' ? 'on' : ''}`} onClick={() => setView('cards')}><Icon name="wall" />{tr('Cards')}</button>
            <button className={`tab ${view === 'list' ? 'on' : ''}`} onClick={() => setView('list')}><Icon name="list" />{tr('List')}</button></div>
          <div className="statusbar">
            {(['on_track', 'at_risk', 'off_track', 'quiet', 'paused', 'done'] as const).map(k =>
              <span key={k} className={`tonedot tone-${STATUS[k].tone}`}><b>{tally[k]}</b> {STATUS[k].label.toLowerCase()}</span>)}
            <span style={{ marginLeft: 'auto' }} />
            {view === 'list' && <ColumnsPicker hidden={hidden} setHidden={setHidden} />}
            <label className="chk"><input type="checkbox" checked={showDone} onChange={e => setShowDone(e.target.checked)} />{tr('Show completed|projects')}</label>
          </div>
          {ps.length === 0 && !manager && <div className="empty">{tr('You are not part of any project yet.')}</div>}
          {view === 'list' ? <ProjectList groups={[['Fixed term', fixed], ['Ongoing', ongoing], ...(showDone ? [['Completed|projects', closed] as [string, ProjectFull[]]] : [])]}
            hp={hp} tasks={data.tasks} members={data.members} noteDates={data.noteDates} hidden={hidden} />
          : <>
          <div className="sech" style={{ marginTop: 4 }}>{tr('Fixed term')} <span className="muted" style={{ fontSize: 13 }}>{tr('· the bar shows tasks done, the tick shows time elapsed')}</span></div>
          <div className="wall">{fixed.map(card)}
            {manager && <button className="newcard" onClick={() => setDialog({ kind: 'fixed' })}><Icon name="plus" />{tr('New fixed-term project')}</button>}</div>
          <div className="sech">{tr('Ongoing')} <span className="muted" style={{ fontSize: 13 }}>{tr('· support, internal work and anything without an end date')}</span></div>
          <div className="wall">{ongoing.map(card)}
            {manager && <button className="newcard" onClick={() => setDialog({ kind: 'ongoing' })}><Icon name="plus" />{tr('New ongoing project')}</button>}</div>
          </>}
          {closed.length > 0 && (showDone
            ? view === 'list' ? null : <><div className="sech">{tr('Completed|projects')}</div><div className="wall">{closed.map(card)}</div></>
            : <p className="hint" style={{ marginTop: 18 }}>{tn(closed.length, '{n} completed project is hidden. Tick “Show completed” to see it.', '{n} completed projects are hidden. Tick “Show completed” to see them.')}</p>)}
        </>
      )}
      {dialog && <ProjectDialog project={null} kind={dialog.kind} count={ps.length} onClose={() => setDialog(null)}
        onSaved={id => { setDialog(null); ui.changed(); void reload(); location.hash = projectHref(id); }} />}
    </>
  );
}

export function KindBadge({ p }: { p: Pick<ProjectFull, 'status' | 'kind'> }) {
  return <span className="tag">{p.status === 'closed' ? tr('Done|goal') : p.status === 'paused' ? tr('Paused') : p.kind === 'fixed' ? tr('Fixed term') : tr('Ongoing')}</span>;
}

export function AvStack({ list, max = 5 }: { list: Member[]; max?: number }) {
  return <span className="avstack">{list.slice(0, max).map(m => <Avatar key={m.id} m={m} />)}{list.length > max && <span className="av more">+{list.length - max}</span>}</span>;
}

/** Owner first, then members (the people a project card shows). */
export const projectPeople = (p: ProjectFull, members: Member[]) =>
  members.filter(m => m.id !== p.owner_member_id && p.member_ids.includes(m.id));

function ProjectCard({ p, h, tasks, members, noteDates }: { p: ProjectFull; h: Health; tasks: Task[]; members: Member[]; noteDates: { project_id: string; entry_date: string }[] }) {
  const { solo } = useSolo();
  const open = tasks.filter(t => t.project_id === p.id && t.status !== 'done');
  const next = open.filter(t => t.due_date).sort(byDue)[0];
  const last = lastActivity(p, tasks, noteDates);
  const owner = members.find(m => m.id === p.owner_member_id);
  const nextDue = next ? dueLabel(next.due_date) : null;
  return (
    <a className={`pcard tone-${h.tone}`} style={{ ['--c' as string]: p.color, textDecoration: 'none', color: 'inherit' }} href={projectHref(p.id)}>
      <div className="top"><ProjectIcon p={p} size="lg" /><b>{p.name}</b><KindBadge p={p} /></div>
      {!solo && <div className="ppl-row"><span className="who">{owner && <Avatar m={owner} size="sm" />}<span>{owner ? firstName(owner.display_name) : tr('No owner')}</span><span className="muted">{tr('owner')}</span></span>
        <AvStack list={projectPeople(p, members)} /></div>}
      <div className="body">
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><span className="pill" style={{ ['--c' as string]: h.color }} title={`${h.label}: ${h.why}`}>{h.label}</span><ProjectDims id={p.id} /></div>
        <ProjectProgress p={p} tasks={tasks} members={members} />
        <div className="next">{next ? <>{tr('Next:')} <b>{next.title || tr('Untitled task')}</b> · <span className={nextDue!.cls}>{nextDue!.text}</span></> : tr('No upcoming dated tasks')}</div>
        <div className="next">{last ? tr('Last activity: {when}', { when: dueLabel(last, true).text }) : tr('No activity yet')}</div>
      </div>
    </a>);
}

/** A project's progress, as on its card: fixed term = tasks done against time elapsed; ongoing = finished per week.
    Then open, overdue and hours logged. Used on the Projects wall and on the project's own page. */
export function ProjectProgress({ p, tasks, members = [], wide = false }: { p: ProjectFull; tasks: Task[]; members?: Member[]; wide?: boolean }) {
  const { solo } = useSolo();
  const ts = tasks.filter(t => t.project_id === p.id), open = ts.filter(t => t.status !== 'done');
  const overdue = open.filter(t => t.due_date && diffDays(t.due_date) < 0).length;
  const time = ts.reduce((s, t) => s + (Number(t.hours) || 0), 0);
  // the flock: the owner first, then the members (only you in solo mode)
  const owner = members.filter(m => m.id === p.owner_member_id);
  const people = solo ? owner : [...owner, ...projectPeople(p, members)];
  let mid;
  if (p.kind === 'fixed') {
    const pct = ts.length ? Math.round(ts.filter(t => t.status === 'done').length / ts.length * 100) : 0, el = Math.round(elapsed(p) * 100);
    const left = p.end_date ? diffDays(p.end_date) : null;
    mid = <>
      <ProjectRoute pct={pct} elapsed={p.start_date && p.end_date && p.status !== 'closed' ? el : null} color={p.color} people={people}
        title={tr('{pct}% of tasks done; the dashed mark is where the calendar says it should be ({el}% of the time has passed)', { pct, el })} />
      <div className="pmeta"><span>{tr('{pct}% of tasks done', { pct })}</span>
        <span>{p.end_date ? (left! >= 0 ? `${tn(left!, '{n} day left', '{n} days left')} · ${tr('ends {date}', { date: fmtDate(p.end_date) })}` : tr('ended {date}', { date: fmtDate(p.end_date, { day: 'numeric', month: 'short', year: 'numeric' }) })) : tr('No end date set')}</span></div></>;
  } else {
    // ongoing: one leg per quarter, against last quarter's pace (like goals with no end date)
    const l = projectLeg(p, tasks), first = l.target == null;
    mid = <>
      <ProjectRoute pct={first ? Math.round(l.elapsed) : l.pg} elapsed={first || p.status !== 'active' ? null : Math.round(l.elapsed)} color={p.color} people={people}
        title={first ? tn(l.done, '{leg}: {n} task finished so far. This first leg sets the pace for the next quarter.', '{leg}: {n} tasks finished so far. This first leg sets the pace for the next quarter.', { leg: l.leg.label })
          : tr('{leg}: {done} of {target} tasks finished last quarter. The dashed mark is where last quarter’s pace would be today.', { leg: l.leg.label, done: l.done, target: l.target! })} />
      <div className="pmeta"><span>{first ? tn(l.done, '{leg}: {n} task done, setting the pace', '{leg}: {n} tasks done, setting the pace', { leg: l.leg.short }) : tr('{leg}: {done} of {target} (last quarter’s pace)', { leg: l.leg.short, done: l.done, target: l.target! })}</span>
        <span>{p.start_date ? tr('since {date}', { date: fmtDate(p.start_date, { month: 'short', year: 'numeric' }) }) : ''}</span></div></>;
  }
  const stats = <div className="stats"><div><b>{open.length}</b><span>{tr('open')}</span></div><div><b style={overdue ? { color: 'var(--danger)' } : undefined}>{overdue}</b><span>{tr('overdue')}</span></div>
    <div><b>{hrs(time)}</b><span>{tr('hours logged')}</span></div></div>;
  return wide ? <div className="pprog"><div className="pprogbar">{mid}</div>{stats}</div> : <>{mid}{stats}</>;
}

/** The project's default dimension values as pills (Priority, Region, …). */
export function ProjectDims({ id }: { id: string }) {
  const lens = useLens();
  const goals = goalTree(lens.goals).filter(g => g.project_ids.includes(id));
  return <>{goals.map(g => <GoalTag key={g.id} g={g} goals={lens.goals} />)}{lens.dims.map(d => <OptPill key={d.id} dim={d} option={lens.projectDefault(id, d.id)} />)}</>;
}

/* ---------- list view: every project on one line, full names, sortable columns, columns to choose ---------- */

type SortKey = 'name' | 'status' | 'owner' | 'progress' | 'open' | 'overdue' | 'hours' | 'ends' | 'next' | 'last';
const STATUS_ORDER: Record<Health['id'], number> = { off_track: 0, at_risk: 1, quiet: 2, on_track: 3, paused: 4, done: 5 };

/** The columns of the Projects list a person can show or hide (the project name always shows). */
export function projectColumns(dims: { id: string; name: string }[], solo: boolean): { id: string; label: string }[] {
  return [
    { id: 'status', label: tr('Status') }, { id: 'goal', label: tr('Goal') },
    ...(solo ? [] : [{ id: 'owner', label: tr('Owner') }, { id: 'people', label: tr('People') }]),
    { id: 'progress', label: tr('Tasks done') }, { id: 'open', label: tr('Open') }, { id: 'overdue', label: tr('Overdue|count') }, { id: 'hours', label: tr('Hours') },
    { id: 'ends', label: tr('Ends') }, { id: 'next', label: tr('Next due') }, { id: 'last', label: tr('Last activity') },
    ...dims.map(d => ({ id: `dim:${d.id}`, label: d.name })),
  ];
}

/** "Columns" button: tick the columns to show in the Projects list. */
export function ColumnsPicker({ hidden, setHidden }: { hidden: string[]; setHidden: (h: string[]) => void }) {
  const { solo } = useSolo();
  const lens = useLens();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', away); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  const cols = projectColumns(lens.dims, solo), shown = cols.filter(c => !hidden.includes(c.id)).length;
  return (
    <div className="colpick" ref={box}>
      <button className={`btn sm ghost ${hidden.length ? 'on' : ''}`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="eye" />{tr('Columns')}{hidden.length > 0 && <span className="muted"> · {tr('{n} of {m}', { n: shown, m: cols.length })}</span>}</button>
      {open && <div className="colmenu" role="menu">
        <div className="colmenu-h"><span className="hint">{tr('Project name always shows')}</span><span className="grow" />
          {hidden.length > 0 && <button className="linkbtn" onClick={() => setHidden([])}>{tr('Show all')}</button>}</div>
        {cols.map(c => <label key={c.id} className="chk"><input type="checkbox" checked={!hidden.includes(c.id)}
          onChange={e => setHidden(e.target.checked ? hidden.filter(x => x !== c.id) : [...hidden, c.id])} />{c.label}</label>)}
      </div>}
    </div>);
}

/** The Projects page as a table (same sections as the cards: Fixed term, Ongoing, Completed). Click a row to open the project. */
function ProjectList({ groups, hp, tasks, members, noteDates, hidden }: {
  groups: [string, ProjectFull[]][]; hp: (p: ProjectFull) => Health; tasks: Task[]; members: Member[];
  noteDates: { project_id: string; entry_date: string }[]; hidden: string[];
}) {
  const { solo } = useSolo();
  const lens = useLens();
  const [sort, setSort] = useLocalPref<{ key: SortKey; dir: 1 | -1 }>('projectsSort', { key: 'name', dir: 1 });
  const [folded, setFolded] = useState<Record<string, boolean>>({});
  // one row's numbers, worked out once
  const row = (p: ProjectFull) => {
    const ts = tasks.filter(t => t.project_id === p.id), open = ts.filter(t => t.status !== 'done');
    const next = open.filter(t => t.due_date).sort(byDue)[0];
    return {
      p, h: hp(p), owner: members.find(m => m.id === p.owner_member_id), people: projectPeople(p, members),
      pct: ts.length ? Math.round((ts.length - open.length) / ts.length * 100) : 0, total: ts.length,
      open: open.length, overdue: open.filter(t => t.due_date && diffDays(t.due_date) < 0).length,
      hours: ts.reduce((s, t) => s + (Number(t.hours) || 0), 0), next, last: lastActivity(p, tasks, noteDates),
      goals: goalTree(lens.goals).filter(g => g.project_ids.includes(p.id)),
    };
  };
  type Row = ReturnType<typeof row>;
  const val = (r: Row): string | number => {
    switch (sort.key) {
      case 'name': return r.p.name.toLowerCase();
      case 'status': return STATUS_ORDER[r.h.id];
      case 'owner': return r.owner?.display_name.toLowerCase() ?? '~';
      case 'progress': return r.pct;
      case 'open': return r.open;
      case 'overdue': return r.overdue;
      case 'hours': return r.hours;
      case 'ends': return r.p.kind === 'fixed' && r.p.end_date ? r.p.end_date : '9999';
      case 'next': return r.next?.due_date ?? '9999';
      case 'last': return r.last ?? '0000';
    }
  };
  const cmp = (a: Row, b: Row) => { const x = val(a), y = val(b); return (x < y ? -1 : x > y ? 1 : a.p.name.localeCompare(b.p.name)) * sort.dir; };
  const none = <span className="muted">—</span>;
  // every column: its title (sortable or not) and its cell; the chosen ones show, in this order
  type Col = { id: string; label: string; sort?: SortKey; cls?: string; cell: (r: Row) => ReactNode };
  const all: Col[] = [
    { id: 'status', label: tr('Status'), sort: 'status', cell: r => <span className="pill" style={{ ['--c' as string]: r.h.color }} title={`${r.h.label}: ${r.h.why}`}>{r.h.label}</span> },
    { id: 'goal', label: tr('Goal'), cell: r => r.goals.length ? <span className="plgoals">{r.goals.map(g => <GoalTag key={g.id} g={g} goals={lens.goals} />)}</span> : none },
    { id: 'owner', label: tr('Owner'), sort: 'owner', cell: r => r.owner ? <span className="who"><Avatar m={r.owner} size="sm" /><span>{firstName(r.owner.display_name)}</span></span> : none },
    { id: 'people', label: tr('People'), cell: r => r.people.length ? <AvStack list={r.people} max={4} /> : none },
    { id: 'progress', label: tr('Tasks done'), sort: 'progress', cell: r =>
      <span className="plprog" title={r.p.status === 'paused' ? tr('{done} of {total} tasks done when it was paused', { done: r.total - r.open, total: r.total }) : tr('{done} of {total} tasks done', { done: r.total - r.open, total: r.total })}>
        <span className={`plbar ${r.p.status === 'paused' ? 'paused' : ''}`} style={{ ['--c' as string]: r.p.color }}><i style={{ width: `${r.pct}%` }} /></span>
        <span className="mono">{r.pct}%</span></span> },
    { id: 'open', label: tr('Open'), sort: 'open', cls: 'num', cell: r => r.open },
    { id: 'overdue', label: tr('Overdue|count'), sort: 'overdue', cls: 'num', cell: r => <span style={r.overdue ? { color: 'var(--danger)' } : undefined}>{r.overdue}</span> },
    { id: 'hours', label: tr('Hours'), sort: 'hours', cls: 'num', cell: r => r.hours ? hrs(r.hours) : '–' },
    { id: 'ends', label: tr('Ends'), sort: 'ends', cls: 'date', cell: r => r.p.kind === 'fixed' && r.p.end_date ? fmtDate(r.p.end_date) : none },
    { id: 'next', label: tr('Next due'), sort: 'next', cls: 'date', cell: r => { const d = r.next ? dueLabel(r.next.due_date) : null; return d ? <span className={d.cls} title={r.next!.title}>{d.text}</span> : none; } },
    { id: 'last', label: tr('Last activity'), sort: 'last', cls: 'date', cell: r => r.last ? dueLabel(r.last, true).text : none },
    ...lens.dims.map(d => ({ id: `dim:${d.id}`, label: d.name, cell: (r: Row) => <OptPill dim={d} option={lens.projectDefault(r.p.id, d.id)} /> })),
  ];
  const shown = all.filter(c => !hidden.includes(c.id) && !(solo && (c.id === 'owner' || c.id === 'people')));
  const head = (key: SortKey, label: string, cls = '') =>
    <th key={key} className={cls} aria-sort={sort.key === key ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
      <button className="plsort" onClick={() => setSort(sort.key === key ? { key, dir: sort.dir === 1 ? -1 : 1 } : { key, dir: key === 'name' || key === 'owner' || key === 'ends' || key === 'next' ? 1 : -1 })}>
        {label}{sort.key === key && <span className="plarrow">{sort.dir === 1 ? '▲' : '▼'}</span>}</button></th>;
  const cols = 1 + shown.length;
  const body: ReactNode[] = [];
  for (const [label, list] of groups) {
    if (!list.length) continue;
    const isFolded = folded[label];
    body.push(<tr key={`s-${label}`} className={`sec ${isFolded ? 'closed' : ''}`} onClick={() => setFolded({ ...folded, [label]: !isFolded })}>
      <td colSpan={cols}><Icon name="down" /> {tr(label)}<span className="n mono">{list.length}</span></td></tr>);
    if (isFolded) continue;
    for (const r of list.map(row).sort(cmp)) {
      body.push(
        <tr key={r.p.id} className="trow prow" onClick={() => { location.hash = projectHref(r.p.id); }}>
          <td className="plname"><a href={projectHref(r.p.id)} onClick={e => e.stopPropagation()}><ProjectIcon p={r.p} /><span>{r.p.name}</span></a></td>
          {shown.map(c => <td key={c.id} className={c.cls}>{c.cell(r)}</td>)}
        </tr>);
    }
  }
  return (
    <div className="tbl-wrap"><table className="tl2 pl3" style={{ minWidth: Math.max(560, 260 + shown.length * 95) }}>
      <thead><tr>{head('name', tr('Project'), 'plname')}{shown.map(c => c.sort ? head(c.sort, c.label, c.cls) : <th key={c.id} className={c.cls}>{c.label}</th>)}</tr></thead>
      <tbody>{body.length ? body : <tr><td colSpan={cols} className="muted" style={{ padding: 20 }}>{tr('No projects match.')}</td></tr>}</tbody>
    </table></div>);
}
