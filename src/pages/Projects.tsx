import { useState, type ReactNode } from 'react';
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
import { plural, projectLeg } from '../lib/legs';
import { ProjectDialog } from '../components/ProjectDialog';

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

  const ps = (data?.projects ?? []).filter(p => lens.project(p, data!.tasks));
  const hp = (p: ProjectFull) => health(p, data!.tasks, data!.noteDates);
  const live = ps.filter(p => p.status !== 'closed'), closed = ps.filter(p => p.status === 'closed');
  const fixed = live.filter(p => p.kind === 'fixed'), ongoing = live.filter(p => p.kind !== 'fixed');
  const tally = { on_track: 0, at_risk: 0, off_track: 0, quiet: 0, paused: 0, done: 0 };
  if (data) ps.forEach(p => tally[hp(p).id]++);
  const card = (p: ProjectFull) => <ProjectCard key={p.id} p={p} h={hp(p)} tasks={data!.tasks} members={data!.members} noteDates={data!.noteDates} />;

  return (
    <>
      <div className="ph"><h1>Projects</h1>{data && <span className="sub">{live.length} live · {closed.length} done</span>}<span className="grow" />
        {manager && <button className="btn primary" onClick={() => setDialog({})}><Icon name="plus" />New project</button>}</div>
      {error && <div className="err">{error}</div>}
      {data && (
        <>
          <div className="tabs">
            <button className={`tab ${view === 'cards' ? 'on' : ''}`} onClick={() => setView('cards')}><Icon name="wall" />Cards</button>
            <button className={`tab ${view === 'list' ? 'on' : ''}`} onClick={() => setView('list')}><Icon name="list" />List</button></div>
          <div className="statusbar">
            {(['on_track', 'at_risk', 'off_track', 'quiet', 'paused', 'done'] as const).map(k =>
              <span key={k} className={`tonedot tone-${STATUS[k].tone}`}><b>{tally[k]}</b> {STATUS[k].label.toLowerCase()}</span>)}
            <label className="chk" style={{ marginLeft: 'auto' }}><input type="checkbox" checked={showDone} onChange={e => setShowDone(e.target.checked)} />Show completed</label>
          </div>
          {ps.length === 0 && !manager && <div className="empty">You are not part of any project yet.</div>}
          {view === 'list' ? <ProjectList groups={[['Fixed term', fixed], ['Ongoing', ongoing], ...(showDone ? [['Completed', closed] as [string, ProjectFull[]]] : [])]}
            hp={hp} tasks={data.tasks} members={data.members} noteDates={data.noteDates} />
          : <>
          <div className="sech" style={{ marginTop: 4 }}>Fixed term <span className="muted" style={{ fontSize: 13 }}>· the bar shows tasks done, the tick shows time elapsed</span></div>
          <div className="wall">{fixed.map(card)}
            {manager && <button className="newcard" onClick={() => setDialog({ kind: 'fixed' })}><Icon name="plus" />New fixed-term project</button>}</div>
          <div className="sech">Ongoing <span className="muted" style={{ fontSize: 13 }}>· support, internal work and anything without an end date</span></div>
          <div className="wall">{ongoing.map(card)}
            {manager && <button className="newcard" onClick={() => setDialog({ kind: 'ongoing' })}><Icon name="plus" />New ongoing project</button>}</div>
          </>}
          {closed.length > 0 && (showDone
            ? <><div className="sech">Completed</div><div className="wall">{closed.map(card)}</div></>
            : <p className="hint" style={{ marginTop: 18 }}>{closed.length === 1 ? '1 completed project is' : `${closed.length} completed projects are`} hidden. Tick “Show completed” to see {closed.length === 1 ? 'it' : 'them'}.</p>)}
        </>
      )}
      {dialog && <ProjectDialog project={null} kind={dialog.kind} count={ps.length} onClose={() => setDialog(null)}
        onSaved={id => { setDialog(null); ui.changed(); void reload(); location.hash = projectHref(id); }} />}
    </>
  );
}

export function KindBadge({ p }: { p: Pick<ProjectFull, 'status' | 'kind'> }) {
  return <span className="tag">{p.status === 'closed' ? 'Done' : p.status === 'paused' ? 'Paused' : p.kind === 'fixed' ? 'Fixed term' : 'Ongoing'}</span>;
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
      {!solo && <div className="ppl-row"><span className="who">{owner && <Avatar m={owner} size="sm" />}<span>{owner ? firstName(owner.display_name) : 'No owner'}</span><span className="muted">owner</span></span>
        <AvStack list={projectPeople(p, members)} /></div>}
      <div className="body">
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><span className="pill" style={{ ['--c' as string]: h.color }} title={`${h.label}: ${h.why}`}>{h.label}</span><ProjectDims id={p.id} /></div>
        <ProjectProgress p={p} tasks={tasks} members={members} />
        <div className="next">{next ? <>Next: <b>{next.title || 'Untitled task'}</b> · <span className={nextDue!.cls}>{nextDue!.text}</span></> : 'No upcoming dated tasks'}</div>
        <div className="next">{last ? `Last activity: ${dueLabel(last, true).text}` : 'No activity yet'}</div>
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
        title={`${pct}% of tasks done; the dashed mark is where the calendar says it should be (${el}% of the time has passed)`} />
      <div className="pmeta"><span>{pct}% of tasks done</span>
        <span>{p.end_date ? (left! >= 0 ? `${left} days left · ends ${fmtDate(p.end_date)}` : `ended ${fmtDate(p.end_date, { day: 'numeric', month: 'short', year: 'numeric' })}`) : 'No end date set'}</span></div></>;
  } else {
    // ongoing: one leg per quarter, against last quarter's pace (like goals with no end date)
    const l = projectLeg(p, tasks), first = l.target == null;
    mid = <>
      <ProjectRoute pct={first ? Math.round(l.elapsed) : l.pg} elapsed={first || p.status !== 'active' ? null : Math.round(l.elapsed)} color={p.color} people={people}
        title={first ? `${l.leg.label}: ${plural(l.done, 'task')} finished so far. This first leg sets the pace for the next quarter.`
          : `${l.leg.label}: ${l.done} of ${plural(l.target!, 'task')} finished last quarter. The dashed mark is where last quarter's pace would be today.`} />
      <div className="pmeta"><span>{first ? `${l.leg.short}: ${plural(l.done, 'task')} done, setting the pace` : `${l.leg.short}: ${l.done} of ${l.target} (last quarter's pace)`}</span>
        <span>{p.start_date ? `since ${fmtDate(p.start_date, { month: 'short', year: 'numeric' })}` : ''}</span></div></>;
  }
  const stats = <div className="stats"><div><b>{open.length}</b><span>open</span></div><div><b style={overdue ? { color: 'var(--danger)' } : undefined}>{overdue}</b><span>overdue</span></div>
    <div><b>{hrs(time)}</b><span>hours logged</span></div></div>;
  return wide ? <div className="pprog"><div className="pprogbar">{mid}</div>{stats}</div> : <>{mid}{stats}</>;
}

/** The project's default dimension values as pills (Priority, Region, …). */
export function ProjectDims({ id }: { id: string }) {
  const lens = useLens();
  const goals = goalTree(lens.goals).filter(g => g.project_ids.includes(id));
  return <>{goals.map(g => <GoalTag key={g.id} g={g} goals={lens.goals} />)}{lens.dims.map(d => <OptPill key={d.id} dim={d} option={lens.projectDefault(id, d.id)} />)}</>;
}

/* ---------- list view: every project on one line, full names, sortable columns ---------- */

type SortKey = 'name' | 'status' | 'owner' | 'progress' | 'open' | 'overdue' | 'hours' | 'ends' | 'next' | 'last';
const STATUS_ORDER: Record<Health['id'], number> = { off_track: 0, at_risk: 1, quiet: 2, on_track: 3, paused: 4, done: 5 };

/** The Projects page as a table (same sections as the cards: Fixed term, Ongoing, Completed). Click a row to open the project. */
function ProjectList({ groups, hp, tasks, members, noteDates }: {
  groups: [string, ProjectFull[]][]; hp: (p: ProjectFull) => Health; tasks: Task[]; members: Member[];
  noteDates: { project_id: string; entry_date: string }[];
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
  const head = (key: SortKey, label: string, cls = '') =>
    <th className={cls} aria-sort={sort.key === key ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
      <button className="plsort" onClick={() => setSort(sort.key === key ? { key, dir: sort.dir === 1 ? -1 : 1 } : { key, dir: key === 'name' || key === 'owner' || key === 'ends' || key === 'next' ? 1 : -1 })}>
        {label}{sort.key === key && <span className="plarrow">{sort.dir === 1 ? '▲' : '▼'}</span>}</button></th>;
  const cols = 9 + (solo ? 0 : 2) + lens.dims.length;
  const body: ReactNode[] = [];
  for (const [label, list] of groups) {
    if (!list.length) continue;
    const isFolded = folded[label];
    body.push(<tr key={`s-${label}`} className={`sec ${isFolded ? 'closed' : ''}`} onClick={() => setFolded({ ...folded, [label]: !isFolded })}>
      <td colSpan={cols}><Icon name="down" /> {label}<span className="n mono">{list.length}</span></td></tr>);
    if (isFolded) continue;
    for (const r of list.map(row).sort(cmp)) {
      const { p, h } = r, nextDue = r.next ? dueLabel(r.next.due_date) : null;
      const goals = goalTree(lens.goals).filter(g => g.project_ids.includes(p.id));
      body.push(
        <tr key={p.id} className="trow prow" onClick={() => { location.hash = projectHref(p.id); }}>
          <td className="plname"><a href={projectHref(p.id)} onClick={e => e.stopPropagation()} style={{ ['--c' as string]: p.color }}>
            <ProjectIcon p={p} /><span>{p.name}</span></a></td>
          <td><span className="pill" style={{ ['--c' as string]: h.color }} title={`${h.label}: ${h.why}`}>{h.label}</span></td>
          <td><span className="plgoals">{goals.length ? goals.map(g => <GoalTag key={g.id} g={g} goals={lens.goals} />) : <span className="muted">—</span>}</span></td>
          {!solo && <td>{r.owner ? <span className="who"><Avatar m={r.owner} size="sm" /><span>{firstName(r.owner.display_name)}</span></span> : <span className="muted">—</span>}</td>}
          {!solo && <td>{r.people.length ? <AvStack list={r.people} max={4} /> : <span className="muted">—</span>}</td>}
          <td title={`${r.total - r.open} of ${plural(r.total, 'task')} done${p.status === 'paused' ? ' when it was paused' : ''}`}><span className="plprog"><span className={`plbar ${p.status === 'paused' ? 'paused' : ''}`} style={{ ['--c' as string]: p.color }}><i style={{ width: `${r.pct}%` }} /></span>
            <span className="mono">{r.pct}%</span></span></td>
          <td className="num">{r.open}</td>
          <td className="num" style={r.overdue ? { color: 'var(--danger)' } : undefined}>{r.overdue}</td>
          <td className="num">{r.hours ? hrs(r.hours) : '–'}</td>
          <td className="date">{p.kind === 'fixed' && p.end_date ? fmtDate(p.end_date) : <span className="muted">—</span>}</td>
          <td className="date">{nextDue ? <span className={nextDue.cls} title={r.next!.title}>{nextDue.text}</span> : <span className="muted">—</span>}</td>
          <td className="date">{r.last ? dueLabel(r.last, true).text : <span className="muted">—</span>}</td>
          {lens.dims.map(d => <td key={d.id}><OptPill dim={d} option={lens.projectDefault(p.id, d.id)} /></td>)}
        </tr>);
    }
  }
  return (
    <div className="tbl-wrap"><table className="tl2 pl3">
      <thead><tr>
        {head('name', 'Project', 'plname')}{head('status', 'Status')}<th>Goal</th>
        {!solo && head('owner', 'Owner')}{!solo && <th>People</th>}
        {head('progress', 'Tasks done')}{head('open', 'Open', 'num')}{head('overdue', 'Overdue', 'num')}{head('hours', 'Hours', 'num')}
        {head('ends', 'Ends', 'date')}{head('next', 'Next due', 'date')}{head('last', 'Last activity', 'date')}
        {lens.dims.map(d => <th key={d.id}>{d.name}</th>)}
      </tr></thead>
      <tbody>{body.length ? body : <tr><td colSpan={cols} className="muted" style={{ padding: 20 }}>No projects match.</td></tr>}</tbody>
    </table></div>);
}
