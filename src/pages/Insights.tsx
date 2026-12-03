import { useEffect, useRef, useState } from 'react';
import type { Chart as ChartT } from 'chart.js';
import { useWorkspace } from '../auth/session';
import { getMySettings, listProjects, listTasks, saveMySettings, useLoad } from '../lib/data';
import { STATUSES, type Project, type Task } from '../lib/types';
import { useLocalPref, useUI } from '../lib/ui';
import { buckets, byWeek, inRange, periodName, range, rangeLabel, taskDay, type Period } from '../lib/period';
import { PeriodPicker } from '../components/PeriodPicker';
import { useLens } from '../lib/lens';
import { colorOf, tagOf, taskGoals } from '../lib/goaltag';
import { diffDays, hrs, parseISO } from '../lib/format';
import { Icon } from '../components/Logo';
import { NO_PROJECT_COLOR } from '../components/ProjectChip';
import { openDrill } from '../lib/drill';
import { loc, t as tr, tn } from '../lib/i18n';

type By = string; // 'project' | 'status' | 'month' | a dimension id
type ChartType = 'doughnut' | 'pie' | 'bar' | 'hbar';
interface Cfg { id?: string; by: By; filter: 'all' | 'open' | 'done'; measure: 'count' | 'hours'; scope: string; type: ChartType }
/** One slice or bar; ids = the tasks behind it (for the click-through to Tasks). */
interface Datum { label: string; color: string; value: number; order?: string; ids?: string[] }

const GROUPS_EN: [By, string][] = [['goal', 'Goal'], ['project', 'Project'], ['status', 'Status'], ['month', 'Due month']];
/** The groupings, named in the chosen language (read each time, since the language can change). */
const groupsNow = (): [By, string][] => GROUPS_EN.map(([k, l]) => [k, tr(l)]);
const DEFAULT: Cfg = { by: 'project', filter: 'all', measure: 'hours', scope: 'all', type: 'doughnut' };

function aggregate(cfg: Cfg, tasks: Task[], projects: Project[], lens: ReturnType<typeof useLens>): Datum[] {
  let ts = tasks.filter(t => cfg.scope === 'all' || t.project_id === cfg.scope);
  if (cfg.filter === 'open') ts = ts.filter(t => t.status !== 'done'); else if (cfg.filter === 'done') ts = ts.filter(t => t.status === 'done');
  const val = (t: Task) => cfg.measure === 'count' ? 1 : Number(t.hours) || 0;
  const m = new Map<string, Datum>();
  const add = (k: string, label: string, color: string, t: Task, order?: string) => { if (!m.has(k)) m.set(k, { label, color, value: 0, order, ids: [] }); const d = m.get(k)!; d.value += val(t); if (val(t) > 0) d.ids!.push(t.id); };
  ts.forEach(t => {
    if (cfg.by === 'project') { const p = projects.find(x => x.id === t.project_id); add(p ? p.id : '_', p ? p.name : tr('No project'), p ? p.color : NO_PROJECT_COLOR, t); }
    // each task counts once: under its own goal, or else the first goal of its project (as in the task list)
    else if (cfg.by === 'goal') { const g = taskGoals(t, lens.goals)[0]?.goal; add(g ? g.id : '_', g ? `${tagOf(g)} · ${g.title}` : tr('No goal'), g ? colorOf(g, lens.goals) : NO_PROJECT_COLOR, t); }
    else if (cfg.by === 'status') { const s = STATUSES.find(x => x.id === t.status)!; add(s.id, s.label, s.color, t); }
    else if (cfg.by !== 'month') { const d = lens.dims.find(x => x.id === cfg.by); if (!d) return; const o = d.options.find(x => x.id === lens.eff(t, d.id).option); add(o ? o.id : '_', o ? o.label : tr('Not set'), o ? o.color : NO_PROJECT_COLOR, t); }
    else if (!t.due_date) add('_', tr('No date'), NO_PROJECT_COLOR, t, '9999');
    else { const k = t.due_date.slice(0, 7); add(k, parseISO(`${k}-01`).toLocaleDateString(loc(), { month: 'short', year: '2-digit' }), '#6B9160', t, k); }
  });
  const out = [...m.values()].filter(d => d.value > 0);
  out.sort(cfg.by === 'month' ? (a, b) => (a.order! < b.order! ? -1 : 1) : (a, b) => b.value - a.value);
  return out;
}
function title(c: Cfg, groups: [string, string][] = groupsNow()) {
  const what = tr(c.measure === 'count' ? { all: 'Tasks', open: 'Open tasks', done: 'Completed tasks' }[c.filter]
    : { all: 'Hours logged', open: 'Hours logged on open tasks', done: 'Hours logged on completed tasks' }[c.filter]);
  return tr('{what} by {group}', { what, group: (groups.find(g => g[0] === c.by)?.[1] ?? tr('a removed dimension')).toLowerCase() });
}

interface Look { fg: string; grid: string; surf: string }
/** The Chart.js settings for a chart, in the given colours (the page's, or light ones for a copied picture). */
function chartConfig(data: Datum[], type: ChartType, look: Look, still = false, onPick?: (i: number) => void) {
  const pie = type === 'pie' || type === 'doughnut', tot = data.reduce((s, d) => s + d.value, 0) || 1;
  return {
    type: type === 'hbar' ? 'bar' : type,
    data: { labels: data.map(d => d.label), datasets: [{ data: data.map(d => d.value), backgroundColor: data.map(d => d.color), borderColor: pie ? look.surf : 'transparent', borderWidth: pie ? 2 : 0, borderRadius: pie ? 0 : 5, maxBarThickness: 42 }] },
    options: {
      ...(onPick ? {
        onClick: (_e: unknown, els: { index: number }[]) => { if (els.length) onPick(els[0].index); },
        onHover: (e: { native?: { target?: HTMLElement } }, els: unknown[]) => { if (e.native?.target) e.native.target.style.cursor = els.length ? 'pointer' : 'default'; },
      } : {}),
      indexAxis: type === 'hbar' ? 'y' : 'x', maintainAspectRatio: false, animation: still ? false : { duration: 300 }, ...(still ? { responsive: false, devicePixelRatio: 2 } : {}),
      ...(type === 'doughnut' ? { cutout: '58%' } : {}),
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c: { raw: unknown }) => ` ${hrs(Number(c.raw))} (${Math.round(Number(c.raw) / tot * 100)}%)` } } },
      scales: pie ? {} : {
        x: { ticks: { color: look.fg }, grid: { display: type === 'hbar', color: look.grid }, border: { color: look.grid }, beginAtZero: true },
        y: { ticks: { color: look.fg, precision: 0 }, grid: { display: type !== 'hbar', color: look.grid }, border: { color: look.grid }, beginAtZero: true } },
    },
  } as never;
}

/** A Chart.js chart that redraws when its data or type changes (the library loads on first use). */
function ChartBox({ data, type, label, onPick }: { data: Datum[]; type: ChartType; label: string; onPick?: (i: number) => void }) {
  const pick = useRef(onPick); pick.current = onPick;
  const ref = useRef<HTMLCanvasElement>(null);
  const key = JSON.stringify([data, type]) + (document.documentElement.dataset.palette ?? '');
  useEffect(() => {
    let chart: ChartT | null = null, live = true;
    void import('chart.js/auto').then(({ default: Chart }) => {
      if (!live || !ref.current) return;
      const css = getComputedStyle(document.documentElement);
      const fg = css.getPropertyValue('--muted').trim(), grid = css.getPropertyValue('--line').trim(), surf = css.getPropertyValue('--surface').trim();
      Chart.defaults.font.family = css.getPropertyValue('--f-content');
      chart = new Chart(ref.current, chartConfig(data, type, { fg, grid, surf }, false, onPick ? i => pick.current?.(i) : undefined));
    });
    return () => { live = false; chart?.destroy(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return <div className="canv"><canvas ref={ref} aria-label={label} /></div>;
}

function ChartCard({ c, tasks, projects, onRemove, plain, when }: { c: Cfg; tasks: Task[]; projects: Project[]; onRemove?: () => void; plain?: boolean; when: string }) {
  const lens = useLens(), groups: [string, string][] = [...groupsNow(), ...lens.dims.map(d => [d.id, d.name] as [string, string])];
  const data = aggregate(c, tasks, projects, lens), tot = data.reduce((s, d) => s + d.value, 0) || 1, unit = c.measure === 'hours' ? ` ${tr('h')}` : '';
  const scope = c.scope === 'all' ? tr('All projects') : projects.find(p => p.id === c.scope)?.name ?? tr('Deleted project');
  // click a slice, bar or legend row: see exactly those tasks on the Tasks page
  const drill = (d: Datum) => { const n = d.ids?.length ?? 0;
    openDrill({ ids: d.ids ?? [], title: `${title(c, groups)} · ${d.label}`, sub: `${scope} · ${when}`, total: `${tn(n, '{n} task', '{n} tasks')}${c.measure === 'hours' ? `, ${hrs(d.value)} ${tr('h')}` : ''}` }); };
  return (
    <div className="ccard" style={plain ? { border: 0, padding: 0 } : undefined}>
      <h3><span>{title(c, groups)}</span>{data.length > 0 && <CopyChart title={title(c, groups)} sub={`${scope} · ${when}`} data={data} type={c.type} unit={unit} legend />}
        {onRemove && <button className="iconbtn" onClick={onRemove} aria-label={tr('Remove chart')} title={tr('Remove chart')}><Icon name="x" /></button>}</h3>
      <div className="sub2">{scope} · {when}</div>
      {data.length ? <div className="cbody">
        <ChartBox data={data} type={c.type} label={title(c, groups)} onPick={i => drill(data[i])} />
        <table className="ltab"><tbody>{data.map(d => <tr key={d.label} className="ltpick" onClick={() => drill(d)} title={tr('See these tasks')}><td><button className="ltname" onClick={e => { e.stopPropagation(); drill(d); }}><span className="sw2" style={{ ['--c' as string]: d.color }} />{d.label}</button></td>
          <td>{hrs(d.value)}{unit}</td><td>{Math.round(d.value / tot * 100)}%</td></tr>)}</tbody></table>
      </div> : <div className="empty">{c.measure === 'hours' ? tr('No hours logged on matching tasks yet.') : tr('No matching tasks.')}</div>}
    </div>);
}

/** "Tasks completed per week/month" over the period. */
function OverTime({ data, name, when }: { data: Datum[]; name: string; when: string }) {
  const drill = (d: Datum) => { const n = d.ids?.length ?? 0; openDrill({ ids: d.ids ?? [], title: `${name} · ${d.label}`, sub: when, total: tn(n, '{n} task', '{n} tasks') }); };
  return (
    <div className="ccard">
      <h3><span>{name}</span><CopyChart title={name} sub={when} data={data} type="bar" unit="" legend={false} /></h3><div className="sub2">{when}</div>
      <div className="cbody fill"><ChartBox data={data} type="bar" label={name} onPick={i => drill(data[i])} /></div></div>);
}

/** Copies a chart to the clipboard as a picture for documents, slides and emails: drawn afresh on white, whatever the
    app's theme, with its title, dates and (for grouped charts) the legend. */
function CopyChart({ title, sub, data, type, unit, legend }: { title: string; sub: string; data: Datum[]; type: ChartType; unit: string; legend: boolean }) {
  const [state, setState] = useState<'idle' | 'done' | 'fail'>('idle');
  async function picture(): Promise<Blob> {
    const { default: Chart } = await import('chart.js/auto');
    const font = getComputedStyle(document.documentElement).getPropertyValue('--f-content').trim() || 'sans-serif';
    const ink = '#1E2519', soft = '#5E6A58', line = '#E2E6DC', pie = type === 'pie' || type === 'doughnut';
    const W = 760, pad = 32, cw = W - pad * 2, ch = pie ? 300 : 340;
    // draw the chart off screen, still and at double resolution
    const off = document.createElement('canvas'); off.width = cw; off.height = ch;
    off.style.cssText = `position:fixed;left:-10000px;top:0;width:${cw}px;height:${ch}px`;
    document.body.appendChild(off);
    Chart.defaults.font.family = font;
    const chart = new Chart(off, chartConfig(data, type, { fg: soft, grid: line, surf: '#ffffff' }, true));
    try {
      const rows = legend ? data : [], tot = data.reduce((s, d) => s + d.value, 0) || 1, rowH = 28;
      const H = pad + 30 + 24 + 16 + ch + (rows.length ? 18 + rows.length * rowH : 0) + pad, k = 2;
      const cv = document.createElement('canvas'); cv.width = W * k; cv.height = H * k;
      const g = cv.getContext('2d')!; g.scale(k, k);
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
      g.textBaseline = 'top'; g.fillStyle = ink; g.font = `600 21px ${font}`; g.fillText(title, pad, pad);
      g.fillStyle = soft; g.font = `14px ${font}`; g.fillText(sub, pad, pad + 32);
      let y = pad + 30 + 24 + 16;
      g.drawImage(off, pad, y, cw, ch); y += ch + 18;
      g.font = `15px ${font}`; g.textBaseline = 'middle';
      for (const d of rows) {
        g.strokeStyle = line; g.lineWidth = 1; g.beginPath(); g.moveTo(pad, y + 0.5); g.lineTo(W - pad, y + 0.5); g.stroke();
        g.fillStyle = d.color; g.beginPath(); g.roundRect(pad, y + rowH / 2 - 5, 10, 10, 3); g.fill();
        g.fillStyle = ink; g.textAlign = 'left'; g.fillText(d.label, pad + 20, y + rowH / 2);
        g.textAlign = 'right'; g.fillText(`${hrs(d.value)}${unit}`, W - pad - 72, y + rowH / 2); g.fillStyle = soft; g.fillText(`${Math.round(d.value / tot * 100)}%`, W - pad, y + rowH / 2);
        y += rowH;
      }
      return await new Promise<Blob>((ok, fail) => cv.toBlob(b => (b ? ok(b) : fail(new Error(tr('no picture')))), 'image/png'));
    } finally { chart.destroy(); off.remove(); }
  }
  async function copy() {
    try {
      // the picture is passed as a promise so Safari keeps the click's permission to write to the clipboard
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': picture() })]);
      setState('done');
    } catch { setState('fail'); }
    setTimeout(() => setState('idle'), 2500);
  }
  const tip = state === 'done' ? tr('Copied: paste it into a document, slide or email') : state === 'fail' ? tr('This browser did not allow copying the picture') : tr('Copy chart as a picture');
  return <button className={`iconbtn ${state === 'done' ? 'okc' : state === 'fail' ? 'failc' : ''}`} onClick={() => void copy()} aria-label={tip} title={tip}>
    <Icon name={state === 'done' ? 'check' : state === 'fail' ? 'x' : 'copy'} /></button>;
}

export function Insights() {
  const ws = useWorkspace();
  const ui = useUI();
  const lens = useLens();
  const { data, error } = useLoad(async () => {
    const [tasks, projects, settings] = await Promise.all([listTasks(ws.workspace_id), listProjects(ws.workspace_id), getMySettings(ws.member_id)]);
    return { tasks, projects, dash: (settings.dash as Cfg[] | undefined) ?? [] };
  }, [ws.workspace_id, ui.version]);
  const [cfg, setCfg] = useLocalPref<Cfg>('insightsChart', DEFAULT);
  const [dash, setDash] = useState<Cfg[] | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [period, setPeriod] = useLocalPref<Period>('insightsPeriod', { kind: 'last30' });
  useEffect(() => { if (data) setDash(data.dash); }, [data]);

  if (error) return <div className="err">{error}</div>;
  if (!data || !dash) return <span className="muted">{tr('Loading…')}</span>;
  const self = ws.access === 'member' || ws.access === 'guest';
  const q = ui.q.trim().toLowerCase();
  const base = data.tasks.filter(t => (!q || t.title.toLowerCase().includes(q)) && lens.task(t, self ? ws.member_id : null));
  // the period: finished tasks count on the day they were completed, open ones on their due date (or creation day)
  const days = base.map(taskDay).filter(Boolean).sort();
  const r = range(period, days[0], days[days.length - 1]), when = period.kind === 'custom' || period.kind === 'all' ? rangeLabel(r) : `${periodName(period)} (${rangeLabel(r)})`;
  const all = base.filter(t => inRange(taskDay(t), r));
  const open = base.filter(t => t.status !== 'done');
  const overdue = open.filter(t => t.due_date && diffDays(t.due_date) < 0).length;
  const doneIn = all.filter(t => t.status === 'done');
  const hours = all.reduce((s, t) => s + (Number(t.hours) || 0), 0);
  const dueIn = base.filter(t => t.due_date && inRange(t.due_date, r)), dueDone = dueIn.filter(t => t.status === 'done').length;

  async function store(next: Cfg[], note: string) {
    const before = dash; setDash(next);
    try { await saveMySettings(ws.member_id, { dash: next }); setMsg(note); }
    catch (e) { setDash(before); setMsg(e instanceof Error ? e.message : String(e)); }
  }
  const sel = <K extends keyof Cfg>(k: K, opts: [string, string][]) => (
    <select className="field-in" value={cfg[k] as string} onChange={e => setCfg({ ...cfg, [k]: e.target.value })}>
      {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>);
  const bs = buckets(r), perWeek = byWeek(r);
  const overTime = bs.map(b => { const ts = doneIn.filter(t => inRange(taskDay(t), b)); return { label: b.label, value: ts.length, color: '#6B9160', ids: ts.map(t => t.id) }; });


  return (
    <>
      <div className="ph"><h1>{tr('Insights')}</h1><span className="sub">{self ? tr('Your own tasks in this period: {n}', { n: all.length }) : tr('{n} tasks across {p} projects in this period', { n: all.length, p: data.projects.length })}{q ? ` · ${tr('search: {q}', { q: ui.q })}` : ''}</span></div>
      <PeriodPicker p={period} r={r} onChange={setPeriod} />
      <div className="kpis">
        <div className="kpi"><div className="k">{tr('Completed in the period')}</div><div className="v">{doneIn.length}</div></div>
        <div className="kpi"><div className="k">{tr('Hours logged in the period')}</div><div className="v">{hrs(hours)}</div></div>
        <div className="kpi" title={tr('Of the tasks due in this period, how many are done')}><div className="k">{tr('Due in the period: done')}</div><div className="v">{dueIn.length ? `${Math.round(dueDone / dueIn.length * 100)}%` : '–'}</div>
          {dueIn.length > 0 && <div className="muted" style={{ fontSize: 12 }}>{tr('{n} of {m}', { n: dueDone, m: dueIn.length })}</div>}</div>
        <div className="kpi"><div className="k">{tr('Open now')}</div><div className="v">{open.length}</div></div>
        <div className="kpi"><div className="k">{tr('Overdue now')}</div><div className="v" style={{ color: overdue ? 'var(--danger)' : 'inherit' }}>{overdue}</div></div>
      </div>
      <div className="insgrid">
      <section><h2 className="sech">{tr('New chart')}</h2>
      <div className="builder">
        <div className="ctrls">
          <label>{tr('Group by')} {sel('by', [...groupsNow(), ...lens.dims.map(d => [d.id, d.name] as [string, string])])}</label>
          <label>{tr('Tasks')} {sel('filter', [['all', tr('All tasks')], ['open', tr('Open only')], ['done', tr('Completed only')]])}</label>
          <label>{tr('Measure')} {sel('measure', [['count', tr('Number of tasks')], ['hours', tr('Hours logged')]])}</label>
          <label>{tr('Projects')} {sel('scope', [['all', tr('All projects')], ...data.projects.map(p => [p.id, p.name] as [string, string])])}</label>
          <label>{tr('Chart')} {sel('type', [['doughnut', tr('Doughnut')], ['pie', tr('Pie')], ['bar', tr('Columns')], ['hbar', tr('Bars')]])}</label>
          <button className="btn primary" onClick={() => void store([...dash, { ...cfg, id: crypto.randomUUID() }], tr('Added to your dashboard.'))}><Icon name="plus" />{tr('Save to dashboard')}</button>
        </div>
        <div className="preview">
          <ChartCard c={cfg} tasks={all} projects={data.projects} plain when={when} />
        </div>
      </div></section>
      <section><h2 className="sech">{tr('Dashboard')}</h2>
      {msg && <div className="note" style={{ marginBottom: 10 }}>{msg}</div>}
      <div className="dash">
        <OverTime data={overTime} name={perWeek ? tr('Tasks completed per week') : tr('Tasks completed per month')} when={when} />
        {dash.map((c, i) => <ChartCard key={c.id ?? i} c={c} tasks={all} projects={data.projects} when={when}
          onRemove={() => void store(dash.filter((_, j) => j !== i), tr('Chart removed.'))} />)}
      </div></section>
      </div>
    </>
  );
}
