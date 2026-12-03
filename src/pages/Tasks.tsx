import { useEffect, useLayoutEffect, useRef, useState, type DragEvent, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { useSolo } from '../lib/solo';
import { useWorkspace } from '../auth/session';
import { copyTask, createTask, listMembers, listProjects, listTasksFull, setTaskValue, todayISO, updateTask, useLoad } from '../lib/data';
import { canEdit, STATUSES, type Member, type Project, type Task, type TaskFull } from '../lib/types';
import { useLocalPref, useUI } from '../lib/ui';
import { useLens } from '../lib/lens';
import { forgetDrill, peekDrill, type Drill } from '../lib/drill';
import { OptPill } from '../components/Lens';
import { byDue, cap, diffDays, dueLabel, firstName, hrs, parseISO } from '../lib/format';
import { Avatar, Icon, type IconName } from '../components/Logo';
import { NO_PROJECT_COLOR, ProjectChip } from '../components/ProjectChip';
import { GoalTag } from '../components/GoalTag';
import { describe, nextDue } from '../lib/repeat';
import { goalOption, goalTree, tagOf, taskGoals } from '../lib/goaltag';
import { holidayMap, loadDaysOff, offMap, type DaysOffData } from '../lib/holidays';
import { HolidaysDialog, useHiddenCalendars } from '../components/Holidays';
import { loc, t as tr, tx } from '../lib/i18n';

type Tab = 'list' | 'board' | 'calendar';
type Group = string; // 'due' | 'project' | a dimension id

interface Ctx {
  tasks: TaskFull[];
  projects: Project[];
  members: Member[];
  editable: boolean;
  me: string;
  showDone: boolean;
  /** Set on a project page: the views show only this project's tasks. */
  projectId: string | null;
  lens: ReturnType<typeof useLens>;
  /** Solo mode: no assignee column or avatars. */
  solo: boolean;
  /** Showing the tasks behind a chart in Insights: no quick add (a new task would not be in the list). */
  drilled?: boolean;
  open: (id: string) => void;
  save: (id: string, patch: Partial<Task>) => Promise<void>;
  /** Sets a task's own value for a dimension (null: back to the project's default). */
  setDim: (id: string, fieldId: string, optionId: string | null) => Promise<void>;
  add: (extra: Partial<Task>, openIt?: boolean) => Promise<void>;
}

/** Loads tasks (optionally for one project), applies the top-bar search, and builds what the views need. */
export function useTaskViews(projectId: string | null = null, drill: Drill | null = null) {
  const ws = useWorkspace();
  const ui = useUI();
  const lens = useLens();
  const { solo } = useSolo();
  const editable = canEdit(ws.access);
  const { data, error, reload } = useLoad(async () => {
    const [tasks, projects, members] = await Promise.all([listTasksFull(ws.workspace_id), listProjects(ws.workspace_id), listMembers(ws.workspace_id)]);
    return { tasks, projects, members };
  }, [ws.workspace_id, ui.version]);
  const [showDone, setShowDone] = useLocalPref('showDone', false);
  const [msg, setMsg] = useState<string | null>(null);
  const q = ui.q.trim().toLowerCase();
  // from a chart in Insights: exactly the tasks behind that slice (the Lens and search are set aside, so the list matches the chart)
  const drillIds = drill ? new Set(drill.ids) : null;
  const tasks = (data?.tasks ?? []).filter(t => drillIds ? drillIds.has(t.id)
    : (!projectId || t.project_id === projectId) && (!q || t.title.toLowerCase().includes(q)) && lens.task(t));
  const c: Ctx = {
    tasks, projects: data?.projects ?? [], members: data?.members ?? [], editable, me: ws.member_id, showDone: showDone || !!drill, projectId, lens, solo, drilled: !!drill,
    open: id => ui.openTask(id),
    save: async (id, patch) => {
      try { setMsg(null); await updateTask(id, patch); await reload(); ui.changed(); }
      catch (e) { setMsg(e instanceof Error ? e.message : String(e)); }
    },
    setDim: async (id, fieldId, optionId) => {
      try { setMsg(null); await setTaskValue(id, fieldId, optionId); await lens.reload(); ui.changed(); }
      catch (e) { setMsg(e instanceof Error ? e.message : String(e)); }
    },
    add: async (extra, openIt = true) => {
      // new tasks follow the Lens: its project, and its person as assignee
      const lp = lens.filt.project && lens.filt.project !== 'none' ? lens.filt.project : null;
      const full = { ...(projectId || lp ? { project_id: projectId ?? lp } : {}), ...(lens.filt.person ? { assignee_member_id: lens.filt.person } : {}), ...extra };
      if (openIt) { ui.newTask(full); return; }
      try { setMsg(null); await createTask(ws.workspace_id, ws.member_id, full); ui.changed(); }
      catch (e) { setMsg(e instanceof Error ? e.message : String(e)); }
    },
  };
  const toggle = drill ? null : <label className="chk"><input type="checkbox" checked={showDone} onChange={e => setShowDone(e.target.checked)} />{tr('Show completed')}</label>;
  return { c, loaded: !!data, error: error || msg, toggle, q: ui.q };
}

/** List, Board or Calendar for the tasks from useTaskViews. */
export function TaskViews({ tab, v }: { tab: 'list' | 'board' | 'calendar'; v: ReturnType<typeof useTaskViews> }) {
  return (
    <>
      {v.error && <div className="err" style={{ marginBottom: 10 }}>{v.error}</div>}
      {tab === 'list' && <ListView c={v.c} tools={v.toggle} />}
      {tab === 'board' && <BoardView c={v.c} tools={v.toggle} />}
      {tab === 'calendar' && <CalendarView c={v.c} tools={v.toggle} />}
    </>
  );
}

export function Tasks() {
  // tasks handed over by a chart in Insights; taken once, so the next visit shows all tasks again
  const [drill, setDrill] = useState<Drill | null>(() => peekDrill());
  useEffect(() => { forgetDrill(); }, []);
  const v = useTaskViews(null, drill);
  const [tabPref, setTab] = useLocalPref<Tab>('tasksTab', 'list');
  const tab = drill ? 'list' : tabPref;
  const open = v.c.tasks.filter(t => t.status !== 'done');
  const tabBtn = (id: Tab, ic: IconName, label: string) =>
    <button className={`tab ${tab === id ? 'on' : ''}`} onClick={() => setTab(id)}><Icon name={ic} />{tr(label)}</button>;
  return (
    <>
      <div className="ph"><h1>{tr('Tasks')}</h1>{v.loaded && <span className="sub mono">{tr('{open} open · {done} done', { open: open.length, done: v.c.tasks.length - open.length })}</span>}
        {v.q.trim() && <span className="tag">{tr('Search: {q}', { q: v.q })}</span>}</div>
      {drill ? <div className="drillbar"><Icon name="chart" /><div className="grow"><b>{tr('From Insights: {title}', { title: drill.title })}</b>
          <span className="muted">{drill.sub} · {drill.total}</span></div>
          <button className="btn sm" onClick={() => { window.location.hash = '#/insights'; }}>{tr('Back to Insights')}</button>
          <button className="btn sm" onClick={() => setDrill(null)}>{tr('Show all tasks')}</button></div>
        : <div className="tabs">{tabBtn('list', 'list', 'List')}{tabBtn('board', 'board', 'Board')}{tabBtn('calendar', 'calendar', 'Calendar')}</div>}
      <TaskViews tab={tab} v={v} />
    </>
  );
}

/* ---------- list ---------- */

function ListView({ c, tools }: { c: Ctx; tools: React.ReactNode }) {
  const [group, setGroup] = useLocalPref<Group>('tasksGroup', 'due');
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState('');
  const shown = c.tasks.filter(t => c.showDone || t.status !== 'done');
  const openT = shown.filter(t => t.status !== 'done');

  let groups: { k: string; label: string; items: TaskFull[] }[];
  const groupDim = c.lens.dims.find(d => d.id === group);
  if (groupDim) {
    const val = (t: Task) => c.lens.eff(t, groupDim.id).option;
    groups = [...groupDim.options.map(o => ({ k: o.id, label: groupDim.builtin ? tr('{level} priority', { level: tr(o.label) }) : o.label, items: openT.filter(t => val(t) === o.id) })),
      { k: 'nodim', label: tr('No {dimension}', { dimension: (groupDim.builtin ? tr(groupDim.name) : groupDim.name).toLowerCase() }), items: openT.filter(t => !val(t)) }];
  } else if (group === 'goal' && c.lens.goals.length) {
    // each task sits under its own goal, or else the first goal of its project
    const first = (t: Task) => taskGoals(t, c.lens.goals)[0]?.goal.id ?? null;
    groups = [...goalTree(c.lens.goals).map(g => ({ k: g.id, label: `${tagOf(g)} · ${g.title}`, items: openT.filter(t => first(t) === g.id) })),
      { k: 'nogoal', label: tr('No goal'), items: openT.filter(t => !first(t)) }];
  } else if (group === 'project' && !c.projectId) {
    groups = [...c.projects.map(p => ({ k: p.id, label: p.name, items: openT.filter(t => t.project_id === p.id) })),
      { k: 'none', label: tr('No project'), items: openT.filter(t => !c.projects.some(p => p.id === t.project_id)) }];
  } else {
    const b = (t: Task) => !t.due_date ? 'nodate' : diffDays(t.due_date) < 0 ? 'overdue' : diffDays(t.due_date) === 0 ? 'today' : diffDays(t.due_date) <= 7 ? 'week' : 'later';
    groups = [['overdue', tr('Overdue|group')], ['today', tr('Today')], ['week', tr('Next 7 days')], ['later', tr('Later')], ['nodate', tr('No due date')]]
      .map(([k, label]) => ({ k, label, items: openT.filter(t => b(t) === k) }));
  }
  const showGoal = c.lens.goals.length > 0;
  const cols = (c.projectId ? 4 : 5) - (c.solo ? 1 : 0) + (showGoal ? 1 : 0) + c.lens.dims.length;
  groups = groups.filter(g => g.items.length);
  if (c.showDone) groups.push({ k: 'done', label: 'Completed', items: shown.filter(t => t.status === 'done') });

  async function quickAdd(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter' || !draft.trim()) return;
    const title = draft.trim(); setDraft('');
    await c.add({ title }, false);
  }

  return (
    <>
      <div className="tools"><span className="grow" />
        <label className="chk">{tr('Group by')} <select className="field-in" value={group} onChange={e => setGroup(e.target.value as Group)}>
          <option value="due">{tr('Due date')}</option>{showGoal && <option value="goal">{tr('Goal')}</option>}{!c.projectId && <option value="project">{tr('Project')}</option>}
          {c.lens.dims.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>{tools}</div>
      {c.lens.dims.length > 0 && <div className="legend" style={{ marginBottom: 8 }}>
        <span><span className="pill" style={{ ['--c' as string]: 'var(--accent)' }}>{tr('Filled')}</span> {tr('value set on the task itself')}</span>
        <span><span className="pill inh" style={{ ['--c' as string]: 'var(--accent)' }}>{tr('Dashed')}</span> {tr('inherited from the project’s default; set a value on the task to override it')}</span></div>}
      <div className="tbl-wrap">
        <table className="tl2">
          <thead><tr><th>{tr('Name')}</th><th>{tr('Due date')}</th>{!c.solo && <th>{tr('Assignee')}</th>}{showGoal && <th>{tr('Goal')}</th>}{!c.projectId && <th>{tr('Project')}</th>}<th>{tr('Time')}</th>{c.lens.dims.map(d => <th key={d.id}>{d.name}</th>)}</tr></thead>
          <tbody>
            {groups.map(g => {
              const isClosed = !!closed[g.k];
              return [
                <tr key={`s-${g.k}`} className={`sec ${isClosed ? 'closed' : ''}`} onClick={() => setClosed({ ...closed, [g.k]: !isClosed })}>
                  <td colSpan={cols}><Icon name="down" /> {g.label}<span className="n mono">{g.items.length}</span></td></tr>,
                ...(isClosed ? [] : [...g.items].sort(byDue).map(t => <Row key={t.id} t={t} c={c} />)),
              ];
            })}
            {groups.length === 0 && <tr><td colSpan={cols} className="muted" style={{ padding: 20 }}>{c.tasks.length ? tr('No open tasks match.') : tr('No tasks yet. Add one below.')}</td></tr>}
          </tbody>
        </table>
        {c.editable && !c.drilled && <div className="quick"><Icon name="plus" /><input placeholder={tr('Add a task and press Enter')} aria-label={tr('Quick add task')}
          value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={quickAdd} /></div>}
      </div>
    </>
  );
}

function Row({ t, c }: { t: TaskFull; c: Ctx }) {
  const done = t.status === 'done';
  const due = dueLabel(t.due_date, done);
  const who = c.members.find(m => m.id === t.assignee_member_id);
  const subDone = t.subtasks.filter(s => s.done).length;
  return (
    <tr className={`trow ${done ? 'done' : ''}`} onClick={() => c.open(t.id)}>
      <td className="name"><div className="namewrap">
        <button className={`circ ${done ? 'on' : ''}`} disabled={!c.editable} aria-label={done ? tr('Mark incomplete') : tr('Mark complete|task')}
          onClick={e => { e.stopPropagation(); void c.save(t.id, { status: done ? 'todo' : 'done' }); }}><Icon name="check" /></button>
        <span className="ttl">{t.title || <span className="muted">{tr('Untitled task')}</span>}</span>
        {t.subtasks.length > 0 && <span className="subn mono">{subDone}/{t.subtasks.length}<Icon name="sub" /></span>}
        {t.repeat && t.status !== 'done' && <span className="subn" title={describe(t.repeat, t.due_date)}><Icon name="repeat" /></span>}
      </div></td>
      <td className="mono"><span className={due.cls}>{due.text}</span></td>
      {!c.solo && <td>{who ? <span className="who"><Avatar m={who} size="sm" />{firstName(who.display_name)}
        {t.collaborator_ids.length > 0 && <span className="muted"> +{t.collaborator_ids.length}</span>}</span> : <span className="muted">—</span>}</td>}
      {c.lens.goals.length > 0 && (() => {
        const gs = taskGoals(t, c.lens.goals), fromProject = gs.find(x => x.inherited);
        return <td><CellPick on={c.editable} label={tr('Goal of {task}', { task: t.title || tr('this task') })} value={t.goal_id ?? ''}
          onPick={v => void c.save(t.id, { goal_id: v || null })}
          options={[['', fromProject ? `${tagOf(fromProject.goal)} ${tr('(from project)')}` : '—'], ...goalTree(c.lens.goals).map(g => [g.id, goalOption(g)] as [string, string])]}>
          <GoalTag g={gs[0]?.goal} goals={c.lens.goals} inherited={gs[0]?.inherited} more={gs.length - 1} /></CellPick></td>;
      })()}
      {!c.projectId && <td><CellPick on={c.editable} label={tr('Project of {task}', { task: t.title || tr('this task') })} value={t.project_id ?? ''}
        onPick={v => void c.save(t.id, { project_id: v || null })}
        options={[['', tr('No project')], ...c.projects.filter(p => p.status !== 'closed' || p.id === t.project_id).map(p => [p.id, p.name] as [string, string])]}>
        <ProjectChip p={c.projects.find(p => p.id === t.project_id)} /></CellPick></td>}
      <td className="mono">{t.hours ? `${hrs(t.hours)} ${tr('h')}` : ''}</td>
      {c.lens.dims.map(d => {
        const v = c.lens.eff(t, d.id), own = c.lens.taskOwn(t.id, d.id);
        const inh = t.project_id ? d.options.find(o => o.id === c.lens.projectDefault(t.project_id!, d.id)) : undefined;
        return <td key={d.id}><CellPick on={c.editable} label={tr('{dimension} of {task}', { dimension: d.builtin ? tr(d.name) : d.name, task: t.title || tr('this task') })} value={own ?? ''}
          onPick={o => void c.setDim(t.id, d.id, o || null)}
          options={[['', inh ? `${d.builtin ? tr(inh.label) : inh.label} ${tr('(from project)')}` : '—'], ...d.options.map(o => [o.id, d.builtin ? tr(o.label) : o.label] as [string, string])]}>
          {v.option ? <OptPill dim={d} option={v.option} inherited={v.inherited} /> : <span className="muted">—</span>}</CellPick></td>;
      })}
    </tr>
  );
}

/** A cell in the list that shows its chip and opens a drop-down to change it, without opening the task. */
function CellPick({ on, label, value, options, onPick, children }: {
  on: boolean; label: string; value: string; options: [string, string][]; onPick: (v: string) => void; children: React.ReactNode }) {
  if (!on) return <>{children}</>;
  return (
    <span className="cellpick" onClick={e => e.stopPropagation()} title={tr('Click to change')}>
      {children}<Icon name="down" />
      <select aria-label={label} value={value} onChange={e => { if (e.target.value !== value) onPick(e.target.value); }}>
        {options.map(([v, l]) => <option key={v || 'none'} value={v}>{l}</option>)}</select>
    </span>);
}

/* ---------- board ---------- */

function useDrop(onDrop: (taskId: string, target: string, e: DragEvent) => void) {
  const [over, setOver] = useState<string | null>(null);
  return {
    over,
    props: (target: string) => ({
      onDragOver: (e: DragEvent) => { e.preventDefault(); setOver(target); },
      onDragLeave: () => setOver(o => (o === target ? null : o)),
      onDrop: (e: DragEvent) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData('text/task'); if (id) onDrop(id, target, e); },
    }),
  };
}
const dragProps = (id: string, editable: boolean) => editable ? {
  draggable: true,
  onDragStart: (e: DragEvent) => { e.dataTransfer.setData('text/task', id); e.dataTransfer.effectAllowed = 'copyMove'; (e.currentTarget as HTMLElement).classList.add('dragging'); },
  onDragEnd: (e: DragEvent) => (e.currentTarget as HTMLElement).classList.remove('dragging'),
} : {};

function BoardView({ c, tools }: { c: Ctx; tools: React.ReactNode }) {
  const drop = useDrop((id, st) => { const t = c.tasks.find(x => x.id === id); if (t && t.status !== st) void c.save(id, { status: st as Task['status'] }); });
  return (
    <>
      <div className="tools"><span className="grow" />{tools}</div>
      <div className="board">{STATUSES.map(st => {
        const items = c.tasks.filter(t => t.status === st.id && (c.showDone || t.status !== 'done')).sort(byDue);
        return (
          <div key={st.id} className={`col ${drop.over === st.id ? 'over' : ''}`} {...(c.editable ? drop.props(st.id) : {})}>
            <h3><i className="dot" style={{ ['--c' as string]: st.color }} />{st.id === 'done' ? tr('Done|column') : st.label}<span className="mono">{items.length}</span></h3>
            {st.id === 'done' && !c.showDone && <span className="muted" style={{ fontSize: 12, margin: '0 4px' }}>{tr('Tick “Show completed” to see finished tasks.')}</span>}
            {items.map(t => {
              const who = c.members.find(m => m.id === t.assignee_member_id), due = dueLabel(t.due_date, t.status === 'done');
              const p = c.projects.find(x => x.id === t.project_id);
              return (
                <button key={t.id} className={`card ${t.status === 'done' ? 'done' : ''}`} onClick={() => c.open(t.id)} {...dragProps(t.id, c.editable)}>
                  <span className="t">{t.title || tr('Untitled task')}</span>
                  <span className="meta">{who && !c.solo && <Avatar m={who} size="sm" />}{p && !c.projectId && <ProjectChip p={p} />}{c.lens.dims[0] && (() => { const v = c.lens.eff(t, c.lens.dims[0].id); return <OptPill dim={c.lens.dims[0]} option={v.option} inherited={v.inherited} />; })()}
                    {due.text && <span className={`mono ${due.cls}`}>{due.text}</span>}{t.hours ? <span className="mono muted">{hrs(t.hours)} {tr('h')}</span> : null}</span>
                </button>);
            })}
            {c.editable && <button className="btn ghost sm" onClick={() => void c.add({ status: st.id })}><Icon name="plus" />{tr('Add task')}</button>}
          </div>);
      })}</div>
    </>
  );
}

/* ---------- calendar ---------- */

function CalendarView({ c, tools }: { c: Ctx; tools: React.ReactNode }) {
  const { solo } = useSolo();   // holidays live on the Team page; without it, they open from here
  const [weekStart, setWeekStart] = useLocalPref<0 | 1>('weekStart', 1);
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [askOn, setAskOn] = useLocalPref('dropAsk', true);
  const [ask, setAsk] = useState<{ t: TaskFull; date: string; x: number; y: number; warn: string[] } | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [more, setMore] = useState<{ k: string; el: HTMLElement } | null>(null);
  const ws = useWorkspace(), ui = useUI();
  // holidays and people's days off (nothing until their database update is run)
  const away = useLoad(() => loadDaysOff(ws.workspace_id).catch((): DaysOffData => ({ ready: false, calendars: [], holidays: [], off: [] })), [ws.workspace_id, ui.version]);
  const [hiddenCals] = useHiddenCalendars();
  const [holOpen, setHolOpen] = useState(false);
  const hol = holidayMap(away.data, hiddenCals), offs = offMap(away.data);
  /** Why a day may be a poor choice for this task: a holiday, or its assignee is away. */
  const warnFor = (t: TaskFull, k: string) => [
    ...(hol.get(k) ?? []).map(h => `${h.name} (${h.calendar})`),
    ...(offs.get(k) ?? []).filter(o => o.member_id === t.assignee_member_id).map(() => tr('{name} is away', { name: c.members.find(m => m.id === t.assignee_member_id)?.display_name ?? tr('The assignee') }))];
  const dayName = (k: string) => parseISO(k).toLocaleDateString(loc(), { weekday: 'short', day: 'numeric', month: 'short' });
  async function copyTo(t: TaskFull, k: string) {
    try { await copyTask(ws.workspace_id, ws.member_id, t, k); setNote(tr('Copied “{task}” to {day}.', { task: t.title || tr('Untitled task'), day: dayName(k) })); ui.changed(); }
    catch (e) { setNote(e instanceof Error ? e.message : String(e)); }
  }
  const drop = useDrop((id, k, e) => {
    const t = c.tasks.find(x => x.id === id);
    if (!t) return;
    if (e.altKey) { void copyTo(t, k); return; } // Alt while dropping: copy straight away
    if (t.due_date === k) return;
    const warn = warnFor(t, k);
    if (askOn || warn.length) setAsk({ t, date: k, x: e.clientX, y: e.clientY, warn });
    else void c.save(id, { due_date: k });
  });

  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const start = new Date(month); start.setDate(1 - ((month.getDay() - weekStart + 7) % 7));
  const end = new Date(last); end.setDate(last.getDate() + ((weekStart + 6 - last.getDay() + 7) % 7));
  // Sun…Sat in the chosen language (4 Jan 2026 was a Sunday)
  const names = Array.from({ length: 7 }, (_, i) => cap(new Date(2026, 0, 4 + i).toLocaleDateString(loc(), { weekday: 'short' }).replace('.', '')));
  const today = todayISO();
  const days: Date[] = [];
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) days.push(new Date(d));
  // repeating tasks on a fixed schedule: show the coming ones faintly (each is created when the one before it is done)
  const ghosts = new Map<string, TaskFull[]>();
  const gFirst = todayISO(start), gLast = todayISO(end);
  for (const t of c.tasks) {
    if (!t.repeat || t.status === 'done' || t.repeat.from !== 'due' || !t.due_date) continue;
    let d = t.due_date, r = { ...t.repeat };
    for (let i = 0; i < 62; i++) {
      const n = nextDue(r, d, d); if (!n || n > gLast) break;
      if (n >= gFirst) ghosts.set(n, [...(ghosts.get(n) ?? []), t]);
      d = n; if (r.left != null) r = { ...r, left: r.left - 1 };
    }
  }
  /** A task on a day; `done` closes the day's full list after a click or a drag. */
  const chipOf = (t: TaskFull, done?: () => void) => {
    const p = c.projects.find(x => x.id === t.project_id), who = c.members.find(m => m.id === t.assignee_member_id);
    const drag = dragProps(t.id, c.editable);
    return (
      <button key={t.id} className={`chip ${t.status === 'done' ? 'done' : ''}`} style={{ ['--c' as string]: p ? p.color : NO_PROJECT_COLOR }}
        title={p ? p.name : tr('No project')} onClick={() => { done?.(); c.open(t.id); }} {...drag}
        {...(done && 'onDragEnd' in drag ? { onDragEnd: (e: DragEvent) => { drag.onDragEnd?.(e); done(); } } : {})}>
        <span className="t">{t.title || tr('Untitled task')}</span>
        {who && who.id !== c.me && <Avatar m={who} size="xs" />}
      </button>);
  };
  const ghostOf = (t: TaskFull, done?: () => void) => { const p = c.projects.find(x => x.id === t.project_id); return (
    <button key={`g${t.id}`} className="chip ghost" style={{ ['--c' as string]: p ? p.color : NO_PROJECT_COLOR }}
      title={tr('{rule}. This one is created when the one before it is done.', { rule: describe(t.repeat!, t.due_date) })} onClick={() => { done?.(); c.open(t.id); }}>
      <Icon name="repeat" /><span className="t">{t.title || tr('Untitled task')}</span></button>); };
  const shift = (n: number) => setMonth(n === 0 ? (() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); })() : new Date(month.getFullYear(), month.getMonth() + n, 1));

  return (
    <>
      <div className="tools">
        <button className="iconbtn" onClick={() => shift(-1)} aria-label={tr('Previous month')}><Icon name="left" /></button>
        <button className="btn sm" onClick={() => shift(0)}>{tr('Today')}</button>
        <button className="iconbtn" onClick={() => shift(1)} aria-label={tr('Next month')}><Icon name="right" /></button>
        <span className="month">{cap(month.toLocaleDateString(loc(), { month: 'long', year: 'numeric' }))}</span><span className="grow" />
        {solo && <button className="btn sm ghost" onClick={() => setHolOpen(true)} title={tr('Holidays shown in the calendar')}><Icon name="calendar" />{tr('Holidays')}</button>}
        <label className="chk" title={tr('When you drag a task to another day')}><input type="checkbox" checked={askOn} onChange={e => setAskOn(e.target.checked)} />{tr('Ask to move or copy')}</label>
        <span className="seg" role="group" aria-label={tr('Week starts on')}>
          <button className={weekStart === 0 ? 'on' : ''} onClick={() => setWeekStart(0)}>{names[0]}</button>
          <button className={weekStart === 1 ? 'on' : ''} onClick={() => setWeekStart(1)}>{names[1]}</button></span>
        {tools}
      </div>
      {note && <div className="note" style={{ marginBottom: 10 }}>{note}</div>}
      {ask && <DropAsk a={ask} onClose={() => setAsk(null)}
        onMove={() => { setAsk(null); void c.save(ask.t.id, { due_date: ask.date }); setNote(tr('Moved “{task}” to {day}.', { task: ask.t.title || tr('Untitled task'), day: dayName(ask.date) })); }}
        onCopy={() => { setAsk(null); void copyTo(ask.t, ask.date); }} />}
      <div className="cal-wrap"><div className="cal">
        {Array.from({ length: 7 }, (_, i) => <div key={`h${i}`} className="dow">{names[(i + weekStart) % 7]}</div>)}
        {days.map(d => {
          const k = todayISO(d);
          // open tasks first, then done ones, then the coming repeats; a full day keeps its size and offers "+N more"
          const items = c.tasks.filter(t => t.due_date === k && (c.showDone || t.status !== 'done'))
            .sort((a, b) => Number(a.status === 'done') - Number(b.status === 'done'));
          const all = [...items.map(t => chipOf(t)), ...(ghosts.get(k) ?? []).map(t => ghostOf(t))];
          const hd = hol.get(k), od = (offs.get(k) ?? []).map(o => c.members.find(m => m.id === o.member_id)).filter((m): m is Member => !!m);
          const max = hd ? DAY_MAX - 1 : DAY_MAX;   // the holiday's name takes a line
          const shown = all.length > max ? all.slice(0, max - 1) : all;
          return (
            <div key={k} className={`day ${d.getMonth() !== month.getMonth() ? 'out' : ''} ${k === today ? 'today' : ''} ${drop.over === k ? 'over' : ''} ${hd ? 'hol' : ''}`}
              style={hd ? { ['--hc' as string]: new Set(hd.map(h => h.calendar)).size > 1 ? HOL_CLASH : hd[0].color } : undefined} {...(c.editable ? drop.props(k) : {})}>
              <div className="dn"><b>{d.getDate() === 1 ? `${d.toLocaleDateString(loc(), { month: 'short' })} ` : ''}{d.getDate()}</b>
                {od.length > 0 && <span className="offav" title={tr('Away: {names}', { names: od.map(m => m.display_name).join(', ') })}>{od.slice(0, 3).map(m => <Avatar key={m.id} m={m} size="xs" />)}{od.length > 3 && <i>+{od.length - 3}</i>}</span>}
                {c.editable && <button className="add" aria-label={tr('Add task on {date}', { date: parseISO(k).toLocaleDateString(loc()) })} onClick={() => void c.add({ due_date: k })}><Icon name="plus" /></button>}</div>
              {hd && <div className="holname" title={hd.map(h => `${h.name} (${h.calendar})`).join('\n')}>{hd[0].name}{hd.length > 1 ? ` +${hd.length - 1}` : ''}</div>}
              {shown}
              {shown.length < all.length && <button className="daymore" aria-haspopup="dialog"
                onClick={e => setMore({ k, el: e.currentTarget.closest('.day') as HTMLElement })}>{tr('+{n} more', { n: all.length - shown.length })}</button>}
            </div>);
        })}
      </div></div>
      {holOpen && away.data && <HolidaysDialog data={away.data} onClose={() => setHolOpen(false)} onSaved={() => { setHolOpen(false); ui.changed(); }} />}
      {more && <DayMore el={more.el} title={parseISO(more.k).toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' })} onClose={() => setMore(null)}>
        {[...c.tasks.filter(t => t.due_date === more.k && (c.showDone || t.status !== 'done')).sort((a, b) => Number(a.status === 'done') - Number(b.status === 'done')).map(t => chipOf(t, () => setMore(null))),
          ...(ghosts.get(more.k) ?? []).map(t => ghostOf(t, () => setMore(null)))]}
      </DayMore>}
    </>
  );
}

/** A day that is a holiday in more than one calendar is simply red. */
const HOL_CLASH = '#D32F2F';

/** Most tasks a calendar day shows before "+N more". */
const DAY_MAX = 4;

/** All the tasks of a busy day, over its box in the calendar. Tasks open with a click or can be dragged to another day. */
function DayMore({ el, title, onClose, children }: { el: HTMLElement; title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number; width: number } | null>(null);
  useLayoutEffect(() => {
    const place = () => {
      const r = el.getBoundingClientRect(), width = Math.max(r.width + 24, 260), h = ref.current?.offsetHeight ?? 200;
      setPos({ width, left: Math.max(8, Math.min(r.left - 12, innerWidth - width - 8)), top: Math.max(8, Math.min(r.top - 8, innerHeight - h - 8)) });
    };
    place(); addEventListener('resize', place); addEventListener('scroll', place, true);
    return () => { removeEventListener('resize', place); removeEventListener('scroll', place, true); };
  }, [el]);
  useEffect(() => {
    const key = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    const click = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) onClose(); };
    addEventListener('keydown', key); addEventListener('mousedown', click);
    return () => { removeEventListener('keydown', key); removeEventListener('mousedown', click); };
  }, [onClose]);
  return createPortal(
    <div ref={ref} className="daypop" role="dialog" aria-label={title} style={pos ?? { visibility: 'hidden', left: 0, top: 0 }}>
      <div className="dph"><b>{title}</b><button className="iconbtn" onClick={onClose} aria-label={tr('Close')}><Icon name="x" /></button></div>
      <div className="dpl">{children}</div>
    </div>, document.body);
}

/** "Move here / Copy here" after dropping a task on another day (as in the prototype). */
function DropAsk({ a, onMove, onCopy, onClose }: { a: { t: TaskFull; date: string; x: number; y: number; warn: string[] }; onMove: () => void; onCopy: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ left: a.x + 12, top: a.y + 12 });
  useLayoutEffect(() => {
    const r = ref.current!.getBoundingClientRect();
    setPos({ left: Math.max(12, Math.min(a.x + 12, innerWidth - r.width - 12)), top: Math.max(12, Math.min(a.y + 12, innerHeight - r.height - 12)) });
    ref.current!.querySelector<HTMLButtonElement>('.btn.primary')?.focus();
  }, [a]);
  useEffect(() => {
    const key = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    const click = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) onClose(); };
    addEventListener('keydown', key); addEventListener('mousedown', click);
    return () => { removeEventListener('keydown', key); removeEventListener('mousedown', click); };
  }, [onClose]);
  const when = parseISO(a.date).toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' });
  return createPortal(
    <div ref={ref} className="dropask" role="dialog" aria-label={tr('Move or copy task')} style={pos}>
      <div className="dq">{tx('“{task}” to {day}', { task: a.t.title || tr('Untitled task'), day: <b>{when}</b> })}</div>
      {a.warn.length > 0 && <div className="dropwarn"><Icon name="calendar" /><span>{a.warn.join(' · ')}</span></div>}
      <div className="drow"><button className="btn primary sm" onClick={onMove}>{tr('Move here')}</button><button className="btn sm" onClick={onCopy}>{tr('Copy here')}</button>
        <button className="btn sm ghost" onClick={onClose}>{tr('Cancel')}</button></div>
      <div className="hint" style={{ fontSize: 12 }}>{tr('A copy is a new open task with the same project, goal, dimensions and subtasks. Tip: hold Alt while dropping to copy straight away.')}</div>
    </div>, document.body);
}
