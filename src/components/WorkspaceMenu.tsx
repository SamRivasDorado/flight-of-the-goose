import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSession } from '../auth/session';
import { db } from '../lib/supabase';
import { useMe } from '../lib/me';
import { useUI } from '../lib/ui';
import { ACCESS_LABEL } from '../lib/types';
import { Avatar, Icon } from './Logo';
import { ProfileDialog } from './ProfileForm';
import { LANGS, lang, t } from '../lib/i18n';
import { chooseLang } from '../lib/language';

/** Your picture in the top bar: who you are here, your workspaces, and your profile. */
export function WorkspaceMenu() {
  const { profile, session, workspaces, current, switchWorkspace } = useSession();
  const me = useMe();
  const ui = useUI();
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState<null | 'profile' | 'new' | 'rename'>(null);
  const box = useRef<HTMLDivElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  // Place the menu under your picture, but always inside the window: the top bar wraps
  // in narrow windows, so the picture is not always at the right-hand edge.
  useLayoutEffect(() => {
    if (!open) { setPos(null); return; }
    const place = () => {
      const b = box.current?.getBoundingClientRect(), w = pop.current?.offsetWidth ?? 300;
      if (!b) return;
      const left = Math.max(8, Math.min(b.right - w, innerWidth - w - 8));
      setPos({ left, top: b.bottom + 8 });
    };
    place(); addEventListener('resize', place); addEventListener('scroll', place, true);
    return () => { removeEventListener('resize', place); removeEventListener('scroll', place, true); };
  }, [open]);

  // the link at the bottom of Goose's emails opens Your profile at its Emails section
  useEffect(() => {
    const f = () => { setOpen(false); setDialog('profile'); };
    addEventListener('goose:open-profile', f); return () => removeEventListener('goose:open-profile', f);
  }, []);
  useEffect(() => {
    if (!open) return;
    const click = (e: MouseEvent) => { const t = e.target as Node; if (!box.current?.contains(t) && !pop.current?.contains(t)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('mousedown', click); addEventListener('keydown', key);
    return () => { removeEventListener('mousedown', click); removeEventListener('keydown', key); };
  }, [open]);

  if (!profile || !current) return null;
  const who = me ?? { display_name: profile.full_name || '?', color: profile.color ?? '#5B83B5', title: profile.title, avatar_url: profile.avatar_url };
  const go = (id: string) => {
    setOpen(false);
    if (id === current.workspace_id) return;
    ui.openTask(null);
    switchWorkspace(id);
    location.hash = '#/timeline'; // pages of the old workspace do not exist in the new one
  };

  return (
    <div className="wsmenu" ref={box}>
      <button className="mebtn" aria-haspopup="menu" aria-expanded={open} aria-label={t('You and your workspaces')}
        title={`${who.display_name} · ${current.workspace_name}`} onClick={() => setOpen(o => !o)}>
        <Avatar m={who} size="lg" /></button>
      {open && (
        createPortal(<div className="wspop" role="menu" ref={pop} style={pos ?? { visibility: 'hidden', left: 0, top: 0 }}>
          <div className="wshead"><Avatar m={who} size="xl" />
            <div style={{ minWidth: 0 }}><b>{who.display_name}</b>
              <div className="muted" style={{ fontSize: 12 }}>{t('{role} in {workspace}', { role: t(ACCESS_LABEL[current.access]), workspace: current.workspace_name })}</div>
              <div className="muted" style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis' }}>{session?.user.email}</div></div></div>
          <button className="wsitem" role="menuitem" onClick={() => { setOpen(false); setDialog('profile'); }}><Icon name="edit" />{workspaces.length > 1 ? t('Your profile and name here') : t('Your profile')}</button>
          <div className="wssep">{t('Workspaces')}</div>
          {workspaces.map(w => (
            <button key={w.workspace_id} className={`wsitem ${w.workspace_id === current.workspace_id ? 'on' : ''}`} role="menuitemradio"
              aria-checked={w.workspace_id === current.workspace_id} onClick={() => go(w.workspace_id)}>
              <span className="wscheck">{w.workspace_id === current.workspace_id && <Icon name="check" />}</span>
              <span className="tn">{w.workspace_name}</span><span className="tag">{t(ACCESS_LABEL[w.access])}</span></button>))}
          <button className="wsitem" role="menuitem" onClick={() => { setOpen(false); setDialog('new'); }}><Icon name="plus" />{t('New workspace')}</button>
          {current.access === 'admin' && <button className="wsitem" role="menuitem" onClick={() => { setOpen(false); setDialog('rename'); }}><Icon name="gear" />{t('Rename this workspace')}</button>}
          <div className="wssep">{t('Language')}</div>
          {LANGS.map(([l, name]) => (
            <button key={l} className={`wsitem ${l === lang() ? 'on' : ''}`} role="menuitemradio" aria-checked={l === lang()} lang={l}
              onClick={() => { setOpen(false); void chooseLang(l); }}>
              <span className="wscheck">{l === lang() && <Icon name="check" />}</span><span className="tn">{name}</span></button>))}
        </div>, document.body))}
      {dialog === 'profile' && <ProfileDialog onClose={() => setDialog(null)} onSaved={() => { setDialog(null); ui.changed(); }} />}
      {(dialog === 'new' || dialog === 'rename') && <NameDialog mode={dialog} onClose={() => setDialog(null)} onDone={id => { setDialog(null); if (id) go(id); }} />}
    </div>);
}

/** New workspace, or rename the current one (admins). */
function NameDialog({ mode, onClose, onDone }: { mode: 'new' | 'rename'; onClose: () => void; onDone: (newId: string | null) => void }) {
  const { current, reloadWorkspaces } = useSession();
  const [name, setName] = useState(mode === 'rename' ? current?.workspace_name ?? '' : '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, [onClose]);
  async function submit() {
    if (busy) return;   // one workspace per click or Enter
    const n = name.trim();
    if (!n) { setErr(t('Give the workspace a name.')); return; }
    setBusy(true); setErr(null);
    try {
      if (mode === 'new') {
        const { data, error } = await db().rpc('create_workspace', { p_name: n });
        if (error) throw new Error(/function .*create_workspace/i.test(error.message) ? t('New workspaces need a one-time database update first.') : error.message);
        await reloadWorkspaces(); onDone(data as string);
      } else {
        const { error } = await db().from('workspaces').update({ name: n }).eq('id', current!.workspace_id).select('id').single();
        if (error) throw new Error(error.message);
        await reloadWorkspaces(); onDone(null);
      }
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); setBusy(false); }
  }
  return createPortal(
    <div className="scrim" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-label={mode === 'new' ? t('New workspace') : t('Rename workspace')} style={{ width: 'min(480px,100%)' }}>
        <h2>{mode === 'new' ? t('New workspace') : t('Rename workspace')}</h2>
        <div className="mbody">
          {mode === 'new' && <div className="hint">{t('A separate space with its own projects, goals, tasks and people, for example one for your company and one for an association. You are its admin, and you can use a different name and picture in it.')}</div>}
          <div><label className="lbl" htmlFor="ws-name">{t('Name')}</label>
            <input id="ws-name" className="field-in" style={{ width: '100%' }} value={name} autoFocus maxLength={80} placeholder={t('e.g. Heritage association')}
              onChange={e => { setName(e.target.value); setErr(null); }} onKeyDown={e => { if (e.key === 'Enter' && !e.repeat) void submit(); }} /></div>
        </div>
        <div className="mfoot">{err && <span className="err">{err}</span>}<span className="grow" />
          <button className="btn" onClick={onClose}>{t('Cancel')}</button>
          <button className="btn primary" disabled={busy} onClick={() => void submit()}>{busy ? t('Saving…') : mode === 'new' ? <><Icon name="plus" />{t('Create workspace')}</> : <><Icon name="check" />{t('Save')}</>}</button></div>
      </div>
    </div>, document.body);
}
