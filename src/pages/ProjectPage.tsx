import { useEffect, useRef, useState } from 'react';
import { useSolo } from '../lib/solo';
import { useWorkspace } from '../auth/session';
import { addNote, createTask, deleteNote, listMembers, listNoteDates, listNotes, listOpenTaskIds, listProjectsFull, listTasks, setProjectDone, todayISO, updateNote, useLoad } from '../lib/data';
import { canEdit, canManage, NOTE_KINDS, type Member, type Note, type NoteKind, type ProjectFull, type TaskFull } from '../lib/types';
import { useLocalPref, useUI } from '../lib/ui';
import { byDue, dueLabel, parseISO } from '../lib/format';
import { fmtDate, health } from '../lib/projects';
import { Avatar, Icon, type IconName } from '../components/Logo';
import { ProjectIcon } from '../components/ProjectChip';
import { ProjectDialog } from '../components/ProjectDialog';
import { TaskViews, useTaskViews } from './Tasks';
import { Stops } from '../components/Geese';
import { legOf, projectStops } from '../lib/legs';
import { CommentThread, MentionArea, MentionText, mentionedIds } from '../components/Comments';
import { countNoteComments, recordMentions } from '../lib/data';
import { AvStack, KindBadge, ProjectDims, ProjectProgress, projectPeople } from './Projects';
import { t as tr, tn } from '../lib/i18n';

type PTab = 'notebook' | 'list' | 'board' | 'calendar';

export function ProjectPage({ id }: { id: string }) {
  const { solo } = useSolo();
  const ws = useWorkspace();
  const ui = useUI();
  const { data, error, reload } = useLoad(async () => {
    const [projects, members, noteDates, tasks] = await Promise.all([listProjectsFull(ws.workspace_id), listMembers(ws.workspace_id), listNoteDates(ws.workspace_id), listTasks(ws.workspace_id)]);
    return { project: projects.find(p => p.id === id) ?? null, count: projects.length, members, noteDates, tasks };
  }, [ws.workspace_id, id, ui.version]);
  const v = useTaskViews(id);
  const [tab, setTab] = useLocalPref<PTab>('projectTab', 'notebook');
  const [settings, setSettings] = useState(false);
  const [showLog, setShowLog] = useLocalPref('showProjectFlightLog', true);
  const [doneErr, setDoneErr] = useState<string | null>(null);
  const [doneBusy, setDoneBusy] = useState(false);
  const [askTasks, setAskTasks] = useState<string[] | null>(null);

  if (error) return <div className="err">{error}</div>;
  if (!data) return <span className="muted">{tr('Loading…')}</span>;
  const p = data.project;
  if (!p) return <div className="empty">{tr('This project does not exist or is not visible to you.')} <a href="#/projects">{tr('Back to Projects')}</a></div>;

  const h = health(p, data.tasks, data.noteDates);
  const stops = projectStops(p, data.tasks);
  const owner = data.members.find(m => m.id === p.owner_member_id);
  const canSettings = canManage(ws.access) || p.owner_member_id === ws.member_id;
  const long = { day: 'numeric', month: 'short', year: 'numeric' } as const;
  const dates = p.kind === 'fixed'
    ? (p.start_date || p.end_date ? `${p.start_date ? fmtDate(p.start_date, long) : '?'} – ${p.end_date ? fmtDate(p.end_date, long) : '?'}` : tr('No dates set'))
    : (p.start_date ? tr('Running since {date}', { date: fmtDate(p.start_date, { month: 'long', year: 'numeric' }) }) : tr('Ongoing'));
  /** Mark complete: asks first when tasks are still open. */
  async function startComplete() {
    setDoneErr(null);
    try { const open = await listOpenTaskIds(p!.id); if (open.length) setAskTasks(open); else await markDone(true); }
    catch (e) { setDoneErr(e instanceof Error ? e.message : String(e)); }
  }
  async function markDone(done: boolean, alsoTasks: string[] = []) {
    setDoneBusy(true); setDoneErr(null);
    try { await setProjectDone(p!, done, alsoTasks); setAskTasks(null); ui.changed(); await reload(); }
    catch (e) { setDoneErr(e instanceof Error ? e.message : String(e)); }
    finally { setDoneBusy(false); }
  }
  const tabBtn = (t: PTab, ic: IconName, label: string) =>
    <button className={`tab ${tab === t ? 'on' : ''}`} onClick={() => setTab(t)}><Icon name={ic} />{tr(label)}</button>;

  return (
    <>
      <div style={{ marginBottom: 8 }}><a href="#/projects" className="muted" style={{ fontSize: 13 }}>{tr('← All projects')}</a></div>
      <div className="phead">
        <ProjectIcon p={p} size="lg" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}><h1>{p.name}</h1>
          <div className="meta"><KindBadge p={p} /><span>{dates}</span>{p.status !== 'closed' && <span className="pill" style={{ ['--c' as string]: h.color }} title={`${h.label}: ${h.why}`}>{h.label}</span>}<ProjectDims id={p.id} /></div></div>
        <span style={{ flex: 1 }} />
        {!solo && <div className="pagepeople"><span className="who">{owner && <Avatar m={owner} />}<span><b>{owner?.display_name ?? tr('No owner')}</b><br /><span className="muted">{tr('Owner')}</span></span></span>
          <AvStack list={projectPeople(p, data.members)} max={7} /></div>}
        {canSettings && (p.status === 'closed'
          ? <span className="donebadge"><Icon name="check" />{tr('Completed|project')}{p.completed_at ? ` · ${fmtDate(p.completed_at, long)}` : ''}
              <button className="btn sm ghost" disabled={doneBusy} onClick={() => void markDone(false)}>{tr('Reopen')}</button></span>
          : <button className="btn sm" disabled={doneBusy} onClick={() => void startComplete()}><Icon name="check" />{tr('Mark complete')}</button>)}
        {canSettings && <button className="btn sm" onClick={() => setSettings(true)}><Icon name="gear" />{tr('Project settings')}</button>}
      </div>
      {askTasks && p.status !== 'closed' && <div className="confirm askdone" role="alert">
        <span>{tn(askTasks.length, 'One task in this project is still open.', '{n} tasks in this project are still open.')}</span><span className="grow" />
        <button className="btn sm primary" disabled={doneBusy} onClick={() => void markDone(true, askTasks)}><Icon name="check" />{tn(askTasks.length, 'Complete the project and that task', 'Complete the project and its {n} open tasks')}</button>
        <button className="btn sm" disabled={doneBusy} onClick={() => void markDone(true)}>{tr('Complete the project only')}</button>
        <button className="btn sm ghost" disabled={doneBusy} onClick={() => setAskTasks(null)}>{tr('Cancel')}</button></div>}
      {doneErr && <div className="err" style={{ marginBottom: 8 }}>{doneErr}</div>}
      {/* same place as on Strategy: a status line with the switch on the right */}
      <div className="statusbar" style={{ marginBottom: 8 }}>
        <label className="chk" style={{ marginLeft: 'auto' }}><input type="checkbox" checked={showLog} onChange={e => setShowLog(e.target.checked)} />{tr('Show flight log')}</label></div>
      <ProjectProgress p={p} tasks={data.tasks} members={data.members} wide />
      {showLog && (stops.length >= 2
        ? <div className="pflog"><Stops stops={stops} flags={false} /></div>
        : <p className="hint pflog-wait">{tr('The flight log starts when the project reaches its second quarter ({date} is the end of this one).', { date: fmtDate(legOf(new Date()).end, { day: 'numeric', month: 'short' }) })}</p>)}
      <div className="tabs">{tabBtn('notebook', 'note', 'Notebook')}{tabBtn('list', 'list', 'List')}{tabBtn('board', 'board', 'Board')}{tabBtn('calendar', 'calendar', 'Calendar')}
</div>
      {tab === 'notebook'
        ? <Notebook p={p} tasks={v.c.tasks} members={data.members} onTasks={() => setTab('list')} />
        : <TaskViews tab={tab} v={v} />}
      {settings && <ProjectDialog project={p} count={data.count} onClose={() => setSettings(false)}
        onSaved={() => { setSettings(false); ui.changed(); void reload(); }}
        onDeleted={() => { setSettings(false); ui.changed(); location.hash = '#/projects'; }} />}
    </>
  );
}

/* ---------- notebook ---------- */

function Notebook({ p, tasks, members, onTasks }: { p: ProjectFull; tasks: TaskFull[]; members: Member[]; onTasks: () => void }) {
  const { solo } = useSolo();
  const ws = useWorkspace();
  const ui = useUI();
  const editable = canEdit(ws.access);
  const { data: notes, error, reload } = useLoad(() => listNotes(p.id), [p.id, ui.version]);
  const [text, setText] = useState('');
  const [date, setDate] = useState(todayISO());
  const [kind, setKind] = useState<NoteKind>('note');
  const [editing, setEditing] = useState<Note | null>(null);
  const [delId, setDelId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // comments under each entry: counts for all, the thread for the ones opened
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [threads, setThreads] = useState<Set<string>>(new Set());
  const noteKey = (notes ?? []).map(n => n.id).join(',');
  useEffect(() => {
    if (!notes?.length) return;
    countNoteComments(notes.map(n => n.id)).then(setCounts).catch(() => setCounts({}));
    // coming from the inbox: open that entry's comments and scroll to it
    const w = window as unknown as { __gooseOpenNote?: string };
    const openPending = () => {
      const id = w.__gooseOpenNote;
      if (!id || !notes.some(n => n.id === id)) return;
      w.__gooseOpenNote = undefined;
      setThreads(s => new Set(s).add(id));
      setTimeout(() => document.getElementById(`entry-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
    };
    openPending();
    addEventListener('goose:open-note', openPending);
    return () => removeEventListener('goose:open-note', openPending);
  }, [noteKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const toggleThread = (id: string) => setThreads(s => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  async function run(fn: () => Promise<unknown>) {
    try { setMsg(null); setBusy(true); await fn(); await reload(); ui.changed(); return true; }
    catch (e) { setMsg(e instanceof Error ? e.message : String(e)); return false; }
    finally { setBusy(false); }
  }
  /** People newly @mentioned in an entry get it in their bell. */
  const notify = (noteId: string, before: string, after: string) => {
    const was = new Set(mentionedIds(before, members, ws.member_id));
    const now = members.filter(m => mentionedIds(after, members, ws.member_id).includes(m.id) && !was.has(m.id));
    void recordMentions(ws.workspace_id, ws.member_id, { note_id: noteId }, now, after).catch(() => undefined);
  };
  // one entry per save: Ctrl+Enter held down repeats the key, and each repeat used to add the entry again
  const adding = useRef(false);
  async function add() {
    if (adding.current) return;
    if (!text.trim()) { setMsg(tr('Write something first.')); return; }
    const body = text.trim();
    adding.current = true;
    try {
      if (await run(async () => { const n = await addNote(ws.workspace_id, ws.member_id, { project_id: p.id, entry_date: date || todayISO(), kind, body }); notify(n.id, '', body); })) {
        setText(''); setKind('note'); setDate(todayISO()); }
    } finally { adding.current = false; }
  }
  const lineTask = (n: Note, i: number, line: string) =>
    run(() => createTask(ws.workspace_id, ws.member_id, { title: line.trim().replace(/^[-*•]\s*/, ''), project_id: p.id, source_note_id: n.id, source_line: i }));

  const q = ui.q.trim().toLowerCase();
  const entries = (notes ?? []).filter(n => !q || n.body.toLowerCase().includes(q));
  const open = tasks.filter(t => t.status !== 'done').sort(byDue).slice(0, 6);
  const decisions = (notes ?? []).filter(n => n.kind === 'decision').slice(0, 5);

  return (
    <div className="nb">
      <div>
        {editable && (
          <div className="composer">
            <MentionArea value={text} onChange={setText} aria-label={tr('New notebook entry')} members={members} me={ws.member_id} solo={solo}
              placeholder={tr('What happened? Meeting notes, decisions, parameters, links. Each line can become a task later. Type @ to mention someone.')}
              onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); if (!e.repeat) void add(); } }} />
            <div className="row">
              <input type="date" className="field-in" value={date} onChange={e => setDate(e.target.value)} aria-label={tr('Entry date')} />
              <span className="seg" role="group" aria-label={tr('Entry type')}>{NOTE_KINDS.map(k =>
                <button key={k.id} className={kind === k.id ? 'on' : ''} onClick={() => setKind(k.id)}>{k.label}</button>)}</span>
              <span className="grow" />
              <button className="btn primary sm" disabled={busy} onClick={() => void add()}><Icon name="plus" />{tr('Add entry')}</button>
            </div>
          </div>)}
        {(error || msg) && <div className="err" style={{ margin: '8px 0' }}>{error || msg}</div>}
        <div className="entries">
          {entries.map(n => {
            if (editing?.id === n.id) return (
              <div className="entry" key={n.id}>
                <div className="when"><input type="date" className="field-in" style={{ width: '100%' }} value={editing.entry_date} onChange={e => setEditing({ ...editing, entry_date: e.target.value })} /></div>
                <div><MentionArea className="notes" style={{ minHeight: 120 }} value={editing.body} onChange={v => setEditing({ ...editing, body: v })} aria-label={tr('Entry text')}
                  members={members} me={ws.member_id} solo={solo} />
                  <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                    <select className="field-in" value={editing.kind} onChange={e => setEditing({ ...editing, kind: e.target.value as NoteKind })}>
                      {NOTE_KINDS.map(k => <option key={k.id} value={k.id}>{k.label}</option>)}</select>
                    <span style={{ flex: 1 }} />
                    <button className="btn sm" onClick={() => setEditing(null)}>{tr('Cancel')}</button>
                    <button className="btn sm primary" disabled={busy || !editing.body.trim()}
                      onClick={async () => { const body = editing.body.trim(); if (await run(() => updateNote(n.id, { entry_date: editing.entry_date, kind: editing.kind, body }))) { notify(n.id, n.body, body); setEditing(null); } }}>{tr('Save entry')}</button>
                  </div></div>
              </div>);
            const k = NOTE_KINDS.find(x => x.id === n.kind)!;
            const author = members.find(m => m.id === n.created_by_member);
            return (
              <div className="entry" key={n.id} id={`entry-${n.id}`}>
                <div className="when"><b>{parseISO(n.entry_date).getDate()}</b>{fmtDate(n.entry_date, { month: 'short', year: 'numeric' })}</div>
                <div>
                  <div className="eh">{n.kind !== 'note' && <span className="pill" style={{ ['--c' as string]: n.kind === 'decision' ? '#C8634A' : '#5B83B5' }}>{k.label}</span>}
                    {author && !solo && <span className="muted" style={{ fontSize: 12 }}>{author.display_name}</span>}<span className="grow" />
                    {editable && <><button className="iconbtn" onClick={() => setEditing(n)} aria-label={tr('Edit entry')}><Icon name="edit" /></button>
                      <button className="iconbtn" onClick={() => setDelId(n.id)} aria-label={tr('Delete entry')}><Icon name="trash" /></button></>}</div>
                  {delId === n.id && (
                    <div className="confirm" style={{ marginBottom: 8 }}>{tr('Delete this entry? Tasks made from it stay.')}<span style={{ flex: 1 }} />
                      <button className="btn sm" onClick={() => setDelId(null)}>{tr('Keep')}</button>
                      <button className="btn sm danger" onClick={() => void run(async () => { await deleteNote(n.id); setDelId(null); })}>{tr('Delete entry')}</button></div>)}
                  {n.body.split('\n').map((line, i) => {
                    if (!line.trim()) return <div key={i} style={{ height: '.6em' }} />;
                    const t = tasks.find(x => x.source_note_id === n.id && x.source_line === i);
                    return (
                      <div className="nline" key={i}><span className="tx"><MentionText text={line} members={members} /></span>
                        {t ? <button className={`linked ${t.status === 'done' ? 'done' : ''}`} onClick={() => ui.openTask(t.id)}><Icon name="check" />{t.status === 'done' ? tr('Task done') : tr('Task')}</button>
                          : editable && <button className="mkt" onClick={() => void lineTask(n, i, line)}><Icon name="arrow" />{tr('Make task')}</button>}
                      </div>);
                  })}
                  <div className="ecomm">
                    <button className="linkbtn" aria-expanded={threads.has(n.id)} onClick={() => toggleThread(n.id)}><Icon name="chat" />
                      {counts[n.id] ? tn(counts[n.id], '{n} comment', '{n} comments') : tr('Comment')}{threads.has(n.id) ? ` · ${tr('hide')}` : ''}</button>
                    {threads.has(n.id) && <CommentThread target={{ note_id: n.id }} autoFocus={!counts[n.id]} onCount={c => setCounts(s => ({ ...s, [n.id]: c }))} />}
                  </div>
                </div>
              </div>);
          })}
          {notes && entries.length === 0 && <div className="empty">{q ? tr('No entries match the search.') : tr('No entries yet. The notebook keeps the story of the project: what was discussed, what was decided and why.')}</div>}
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="side-card"><h3>{tr('Open tasks')}</h3>
          {open.map(t => { const d = dueLabel(t.due_date); return (
            <button key={t.id} className="mini" onClick={() => ui.openTask(t.id)}><span className="t">{t.title || tr('Untitled task')}</span>
              <span className={`mono ${d.cls}`} style={{ fontSize: 12 }}>{d.text}</span></button>); })}
          {open.length === 0 && <span className="muted">{tr('None')}</span>}
          <button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={onTasks}>{tr('All tasks')} <Icon name="arrow" /></button></div>
        <div className="side-card"><h3>{tr('Decisions')}</h3>
          {decisions.map(n => (
            <button key={n.id} className="mini" onClick={() => document.getElementById(`entry-${n.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}><span className="t">{n.body.split('\n').filter(Boolean).slice(-1)[0] ?? ''}</span>
              <span className="mono muted" style={{ fontSize: 12 }}>{fmtDate(n.entry_date)}</span></button>))}
          {decisions.length === 0 && <span className="muted">{tr('Entries labelled Decision collect here.')}</span>}</div>
      </div>
    </div>
  );
}
