import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSession, useWorkspace } from '../auth/session';
import { useLens } from '../lib/lens';
import { useLocalPref, useUI } from '../lib/ui';
import {
  downloadBackup, exportCsv, exportXlsx, loadWorkspaceData, readBackup, readImportFiles, restoreBackup, runImport,
  type Backup, type BackupSummary, type ImportResult, type ReadResult, type Tables, type WsData,
} from '../lib/transfer';
import { Icon } from './Logo';
import { loc, t as tr, tn, tx } from '../lib/i18n';


/** Data: export to Excel or CSV, import from them, and a full backup that restores as a new workspace. */
export function DataDialog({ onClose }: { onClose: () => void }) {
  const ws = useWorkspace();
  const { session, reloadWorkspaces, switchWorkspace } = useSession();
  const lens = useLens();
  const ui = useUI();
  const [data, setData] = useState<WsData | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [sep, setSep] = useLocalPref<string>('csvSep', ',');
  const [imp, setImp] = useState<null | { read: ReadResult; preview: ImportResult }>(null);
  const [impDone, setImpDone] = useState<ImportResult | null>(null);
  const [rest, setRest] = useState<null | { backup: Backup; summary: BackupSummary; name: string }>(null);
  const impInput = useRef<HTMLInputElement>(null), bkInput = useRef<HTMLInputElement>(null);

  async function load() { setData(await loadWorkspaceData(ws.workspace_id)); }
  useEffect(() => { load().catch(e => setErr(e instanceof Error ? e.message : String(e))); }, [ws.workspace_id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !busy) onClose(); };
    addEventListener('keydown', onKey); return () => removeEventListener('keydown', onKey);
  }, [onClose, busy]);

  async function run(label: string, fn: () => Promise<unknown>) {
    setErr(null); setBusy(label);
    try { await fn(); } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(null); }
  }
  const ctx = { ws: ws.workspace_id, me: ws.member_id };

  async function chooseImport(files: File[]) {
    if (!data || !files.length) return;
    setImp(null); setImpDone(null);
    await run(tr('Reading…'), async () => {
      const read = await readImportFiles(files, data.dims);
      const { goals, projects, tasks } = read.tables;
      if (!goals.length && !projects.length && !tasks.length)
        throw new Error([...read.warn, tr('No goals, projects or tasks were found in the chosen files. Check that the header row is the first filled row.')].join(' '));
      setImp({ read, preview: await runImport(read.tables, data, ctx, false) });
    });
  }
  async function applyImport() {
    if (!imp || !data) return;
    await run(tr('Importing…'), async () => {
      const res = await runImport(imp.read.tables, data, ctx, true, (n, total) => setBusy(`Importing… ${n} of ${total}`));
      setImp(null); setImpDone(res);
      await lens.reload(); ui.changed(); await load();
    });
  }
  async function chooseBackup(f: File | undefined) {
    if (!f) return;
    setRest(null);
    await run(tr('Reading…'), async () => {
      const { backup, summary } = readBackup(await f.text());
      setRest({ backup, summary, name: tr('{name} (restored)', { name: summary.name }) });
    });
  }
  async function applyRestore() {
    if (!rest) return;
    const name = rest.name.trim();
    if (!name) { setErr(tr('Give the new workspace a name.')); return; }
    await run(tr('Restoring…'), async () => {
      const { wsId, notAdded } = await restoreBackup(rest.backup, name, { uid: session!.user.id, email: session?.user.email ?? '' }, step => setBusy(`${tr('Restoring…')} ${step}`));
      await reloadWorkspaces();
      ui.openTask(null); switchWorkspace(wsId); location.hash = '#/timeline';
      onClose();
      if (notAdded.length) setTimeout(() => alertBox(`${tr('Restored as “{name}”.', { name })} ${tn(notAdded.length, '{n} person from the backup was not added: {names}.', '{n} people from the backup were not added: {names}.', { names: notAdded.join(', ') })} ${tr('Invite them from the Team page if you want them here; their tasks are unassigned for now.')}`), 300);
    });
  }

  const cnt = (c: { add: number; upd: number; same: number }) => [c.add ? tr('{n} new', { n: c.add }) : '', c.upd ? tr('{n} updated', { n: c.upd }) : '', c.same ? tr('{n} unchanged', { n: c.same }) : ''].filter(Boolean).join(', ') || tr('no changes');
  const notes = imp ? [...imp.read.warn, ...imp.preview.W] : [];

  return createPortal(
    <div className="scrim" onMouseDown={e => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <div className="modal" role="dialog" aria-label={tr('Data')} style={{ width: 'min(680px,100%)' }}>
        <h2>{tr('Data')}</h2>
        <div className="mbody">
          <p className="hint" style={{ margin: 0 }}>{tr('Everything in {workspace} is saved as you work. Use this window to take a copy out, or to bring goals, projects and tasks in from Excel.', { workspace: ws.workspace_name })}</p>

          <section className="dsec"><h3>{tr('Export goals, projects and tasks')}</h3>
            <p className="hint">{tr('One table each. Edit them in Excel and import them back: every row keeps its ID, so your changes update the right items. Columns marked “calculated” are for reading only.')}</p>
            <div className="drow">
              <button className="btn primary sm" disabled={!data || !!busy} onClick={() => void run(tr('Saving…'), () => exportXlsx(data!, ws.workspace_name))}><Icon name="save" />{tr('Excel workbook (.xlsx)')}</button>
              <span className="muted">{tr('Goals, Projects and Tasks sheets, plus a Read me')}</span></div>
            <div className="drow"><span className="muted">{tr('CSV files:')}</span>
              {(['goals', 'projects', 'tasks'] as (keyof Tables)[]).map(k =>
                <button key={k} className="btn sm" disabled={!data || !!busy} onClick={() => exportCsv(data!, ws.workspace_name, k, sep)}>{tr(k[0].toUpperCase() + k.slice(1))}.csv</button>)}
              <span className="seg" role="group" aria-label={tr('CSV separator')}>
                <button className={sep === ',' ? 'on' : ''} aria-pressed={sep === ','} onClick={() => setSep(',')}>{tr('Comma')}</button>
                <button className={sep === ';' ? 'on' : ''} aria-pressed={sep === ';'} onClick={() => setSep(';')}>{tr('Semicolon')}</button></span></div>
            <p className="hint" style={{ fontSize: 12 }}>{tr('Use Semicolon if Excel opens the CSV with everything in one column (common when Excel is set to Spanish or another European format).')}</p>
          </section>

          <section className="dsec"><h3>{tr('Import from Excel or CSV')}</h3>
            <p className="hint">{tr('Choose an exported workbook, or one to three CSV files. You see what will change first; nothing is saved until you press Import. Importing adds and updates; it never deletes.')}</p>
            <div className="drow">
              <button className="btn sm" disabled={!data || !!busy} onClick={() => impInput.current?.click()}><Icon name="plus" />{tr('Choose files')}</button>
              <input ref={impInput} type="file" multiple hidden accept=".xlsx,.csv,.txt,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                onChange={e => { const f = [...(e.target.files ?? [])]; e.target.value = ''; void chooseImport(f); }} />
              {imp && <span className="muted">{imp.read.files.join(', ')}</span>}</div>
            {imp && <div className="impbox">
              <table className="imptab"><tbody>
                <tr><td>{tr('Goals')}</td><td>{imp.read.tables.goals.length ? cnt(imp.preview.C.goals) : <span className="muted">{tr('not in the file')}</span>}</td></tr>
                <tr><td>{tr('Projects')}</td><td>{imp.read.tables.projects.length || imp.preview.C.projects.add ? cnt(imp.preview.C.projects) : <span className="muted">{tr('not in the file')}</span>}</td></tr>
                <tr><td>{tr('Tasks')}</td><td>{imp.read.tables.tasks.length ? cnt(imp.preview.C.tasks) : <span className="muted">{tr('not in the file')}</span>}</td></tr></tbody></table>
              {notes.length > 0 && <details open={notes.length <= 4}><summary>{tn(notes.length, '{n} note about this file', '{n} notes about this file')}</summary>
                <ul className="implist">{notes.slice(0, 40).map((w, i) => <li key={i}>{w}</li>)}</ul></details>}
              <div className="drow"><button className="btn primary sm" disabled={!!busy} onClick={() => void applyImport()}><Icon name="check" />{tr('Import')}</button>
                <button className="btn sm ghost" disabled={!!busy} onClick={() => setImp(null)}>{tr('Cancel')}</button></div></div>}
            {impDone && <div className="impbox" role="status">
              <b>{tr('Imported.')}</b>
              <span className="hint">{tr('Goals: {goals} · Projects: {projects} · Tasks: {tasks}', { goals: cnt(impDone.C.goals), projects: cnt(impDone.C.projects), tasks: cnt(impDone.C.tasks) })}</span>
              {impDone.failed > 0 && <span className="err">{tn(impDone.failed, '{n} row could not be saved; see the notes below.', '{n} rows could not be saved; see the notes below.')}</span>}
              {impDone.W.length > 0 && <details open={impDone.failed > 0}><summary>{tn(impDone.W.length, '{n} note', '{n} notes')}</summary>
                <ul className="implist">{impDone.W.slice(0, 60).map((w, i) => <li key={i}>{w}</li>)}</ul></details>}</div>}
          </section>

          <section className="dsec"><h3>{tr('Full backup')}</h3>
            <p className="hint">{tr('Everything in {workspace} as one file: goals, projects, tasks, subtasks, notebooks, dimensions, teams and who is in them. Keep it somewhere safe. A backup is restored as a new workspace, so it never overwrites anything.', { workspace: ws.workspace_name })}</p>
            <div className="drow">
              <button className="btn sm" disabled={!!busy} onClick={() => void run(tr('Saving…'), () => downloadBackup(ws.workspace_id, ws.workspace_name))}><Icon name="save" />{tr('Download backup (.json)')}</button>
              <button className="btn sm" disabled={!!busy} onClick={() => bkInput.current?.click()}>{tr('Restore a backup…')}</button>
              <input ref={bkInput} type="file" hidden accept=".json,application/json" onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; void chooseBackup(f); }} /></div>
            {rest && <div className="impbox">
              <span>{tx('Backup of {name}, saved {date}:', { name: <b>{rest.summary.name}</b>, date: new Date(rest.summary.exported).toLocaleDateString(loc(), { day: 'numeric', month: 'long', year: 'numeric' }) })}
                {' '}{rest.summary.counts.filter(([, n]) => n).map(([w, n]) => `${n} ${tr(w)}`).join(', ') || tr('empty')}.</span>
              <div><label className="lbl" htmlFor="rs-name">{tr('Name of the new workspace')}</label>
                <input id="rs-name" className="field-in" style={{ width: '100%' }} value={rest.name} maxLength={80} onChange={e => setRest({ ...rest, name: e.target.value })} /></div>
              <span className="hint">{tr('You will be its admin.')} {rest.summary.people.length > 1 ? tr('Other people in the backup are not added, because adding them would invite them; their projects and goals become yours and their tasks are left unassigned.') : ''}</span>
              <div className="drow"><button className="btn primary sm" disabled={!!busy} onClick={() => void applyRestore()}><Icon name="check" />{tr('Restore as a new workspace')}</button>
                <button className="btn sm ghost" disabled={!!busy} onClick={() => setRest(null)}>{tr('Cancel')}</button></div></div>}
          </section>
        </div>
        <div className="mfoot">{err ? <span className="err">{err}</span> : busy ? <span className="hint" role="status">{busy}</span> : !data ? <span className="hint">{tr('Loading…')}</span> : null}
          <span className="grow" /><button className="btn" disabled={!!busy && /^(Restoring|Importing)/.test(busy)} onClick={onClose}>{tr('Done')}</button></div>
      </div>
    </div>, document.body);
}

/** A small message box after a restore (the Data window has closed by then). */
function alertBox(msg: string) {
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.style.maxWidth = 'min(560px, calc(100vw - 32px))';
  t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 9000);
}
