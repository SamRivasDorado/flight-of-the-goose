import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSession } from '../auth/session';
import { useSolo } from '../lib/solo';
import { useMe } from '../lib/me';
import { ACCESS_LABEL, type Member } from '../lib/types';
import { db } from '../lib/supabase';
import { useLocalPref } from '../lib/ui';
import { flyOne, GEESE_KEY } from '../lib/geese';
import { PERSON_COLORS, APP_NAME } from '../config';
import { Avatar, Icon, Logo } from './Logo';
import { EmailSetting } from './EmailSettings';
import { LANGS, lang, t, tn, type Lang } from '../lib/i18n';
import { chooseLang } from '../lib/language';

/** Turns any picture into a 256 × 256 square (centre crop), small enough to load fast. */
async function squareWebp(file: File): Promise<ArrayBuffer> {
  const img = await createImageBitmap(file);
  const side = Math.min(img.width, img.height), size = 256;
  const c = document.createElement('canvas'); c.width = size; c.height = size;
  c.getContext('2d')!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
  const blob = await new Promise<Blob | null>(r => c.toBlob(r, 'image/webp', 0.86));
  if (!blob) throw new Error(t('This picture could not be read. Try a PNG or JPG.'));
  return blob.arrayBuffer();
}

interface Draft { name: string; title: string; color: string; avatar_url: string | null }

/** Name, job title, colour and picture. Used on the welcome screen and in "Your profile". */
function ProfileFields({ d, set, busy, setBusy, setErr }: {
  d: Draft; set: (p: Partial<Draft>) => void; busy: boolean; setBusy: (b: boolean) => void; setErr: (e: string | null) => void;
}) {
  const { session } = useSession();
  const file = useRef<HTMLInputElement>(null);

  async function upload(f: File | undefined) {
    if (!f || !session) return;
    if (!/^image\//.test(f.type)) { setErr(t('Choose a picture file (PNG, JPG or WebP).')); return; }
    setBusy(true); setErr(null);
    try {
      const body = await squareWebp(f);
      const path = `${session.user.id}/${Date.now()}.webp`;
      const { error } = await db().storage.from('avatars').upload(path, body, { contentType: 'image/webp', upsert: false });
      if (error) throw new Error(error.message);
      set({ avatar_url: db().storage.from('avatars').getPublicUrl(path).data.publicUrl });
    } catch (e) { setErr(t('The picture could not be uploaded: {reason}', { reason: e instanceof Error ? e.message : String(e) })); }
    finally { setBusy(false); if (file.current) file.current.value = ''; }
  }

  return (
    <>
      <div className="row" style={{ gap: 14, flexWrap: 'nowrap' }}>
        <Avatar m={{ display_name: d.name || '?', color: d.color, title: d.title, avatar_url: d.avatar_url }} size="xl" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div className="row">
            <label className="btn sm"><Icon name="plus" />{d.avatar_url ? t('Change picture') : t('Add a picture')}
              <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" hidden disabled={busy} onChange={e => void upload(e.target.files?.[0])} /></label>
            {d.avatar_url && <button type="button" className="btn sm ghost" onClick={() => set({ avatar_url: null })}>{t('Use initials instead')}</button>}
          </div>
          <span className="hint">{busy ? t('Uploading…') : t('Optional. Without a picture, your initials show on your colour.')}</span>
        </div>
      </div>
      <div className="row2">
        <div><label className="lbl" htmlFor="pf-name">{t('Your name')}</label>
          <input id="pf-name" className="field-in" style={{ width: '100%' }} value={d.name} autoFocus placeholder={t('First and last name')}
            onChange={e => { set({ name: e.target.value }); setErr(null); }} /></div>
        <div><label className="lbl" htmlFor="pf-title">{t('Job title')} <span className="muted">· {t('optional')}</span></label>
          <input id="pf-title" className="field-in" style={{ width: '100%' }} value={d.title} placeholder={t('e.g. Senior Geoscientist')}
            onChange={e => set({ title: e.target.value })} /></div>
      </div>
      <div><span className="lbl">{t('Your colour')}</span><div className="swatches">
        {PERSON_COLORS.map(c => <button key={c} type="button" className={`swt ${d.color.toLowerCase() === c.toLowerCase() ? 'on' : ''}`} style={{ ['--c' as string]: c }}
          aria-label={t('Colour {c}', { c })} onClick={() => set({ color: c })} />)}</div>
        <div className="hint" style={{ marginTop: 6 }}>{t('Used for your initials and your marks on shared screens.')}</div></div>
    </>);
}

function useProfileDraft() {
  const { profile, session } = useSession();
  const [d, setD] = useState<Draft>(() => ({
    name: profile?.full_name ?? '', title: profile?.title ?? '',
    color: profile?.color ?? PERSON_COLORS[0], avatar_url: profile?.avatar_url ?? null,
  }));
  // Invited people: start from the name the admin typed rather than the first part of the email.
  useEffect(() => {
    if (!profile || profile.setup_done || !session) return;
    if (profile.full_name !== (session.user.email ?? '').split('@')[0]) return;
    void db().from('workspace_members').select('display_name').eq('user_id', session.user.id).neq('display_name', profile.full_name).limit(1)
      .then(({ data }) => { const n = data?.[0]?.display_name; if (n) setD(cur => (cur.name === profile.full_name ? { ...cur, name: n } : cur)); });
  }, [profile, session]);
  return [d, (p: Partial<Draft>) => setD(cur => ({ ...cur, ...p }))] as const;
}

async function save(d: Draft) {
  const { error } = await db().rpc('save_my_profile', { p_name: d.name.trim(), p_title: d.title.trim(), p_color: d.color, p_avatar_url: d.avatar_url });
  if (error) throw new Error(error.message);
}

/** First sign-in: "Welcome to Goose", before the app opens. */
export function Welcome() {
  const { refreshProfile, signOut } = useSession();
  const [d, set] = useProfileDraft();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  async function go() {
    if (!d.name.trim()) { setErr(t('Add your name.')); return; }
    setBusy(true);
    try { await save(d); await refreshProfile(); }
    catch (e) { setErr(e instanceof Error ? e.message : String(e)); setBusy(false); }
  }
  return (
    <div className="auth">
      <form className="authbox" style={{ width: 'min(560px,100%)' }} onSubmit={e => { e.preventDefault(); void go(); }}>
        <div className="row"><Logo variant="plain" size={52} /><h1>{t('Welcome to {app}', { app: APP_NAME })}</h1></div>
        <p className="hint" style={{ margin: 0 }}>{t('Tell your teammates who you are. You can change this any time from your picture at the top right.')}</p>
        <ProfileFields d={d} set={set} busy={busy} setBusy={setBusy} setErr={setErr} />
        {err && <div className="err">{err}</div>}
        <div className="row"><button type="button" className="btn ghost sm" onClick={() => void signOut()}>{t('Sign out')}</button><span className="grow" />
          <button className="btn primary" disabled={busy}>{t('Continue')} <Icon name="arrow" /></button></div>
      </form>
    </div>);
}

/** "Your profile", opened from the picture in the top bar. */
export function ProfileDialog({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const me = useMe();
  if (!me) return null;
  return <ProfileDialogInner me={me} onClose={onClose} onSaved={onSaved} />;
}

function ProfileDialogInner({ me, onClose, onSaved }: { me: Member; onClose: () => void; onSaved: () => void }) {
  const { refreshProfile, session, workspaces, current } = useSession();
  // start from what people see in THIS workspace
  const [d, setD] = useState<Draft>({ name: me.display_name, title: me.title ?? '', color: me.color, avatar_url: me.avatar_url ?? null });
  const set = (p: Partial<Draft>) => setD(cur => ({ ...cur, ...p }));
  const several = workspaces.length > 1;
  // With several workspaces, a change stays in this one unless you choose otherwise:
  // overwriting the others without noticing is the surprise to avoid.
  const [scope, setScope] = useState<'all' | 'here'>(several ? 'here' : 'all');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [language, setLanguage] = useState<Lang>(lang);   // applied with Save: the whole app redraws in it
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    addEventListener('keydown', onKey); return () => removeEventListener('keydown', onKey);
  }, [onClose]);
  async function submit() {
    if (!d.name.trim()) { setErr(t('Add your name.')); return; }
    setBusy(true);
    try {
      if (scope === 'here') {
        const { error } = await db().rpc('save_my_membership', { p_ws: current!.workspace_id, p_name: d.name.trim(), p_title: d.title.trim(), p_color: d.color, p_avatar_url: d.avatar_url });
        if (error) throw new Error(/function .*save_my_membership/i.test(error.message) ? t('Different names per workspace need a one-time database update first.') : error.message);
      } else await save(d);
      await refreshProfile(); onSaved();
      if (language !== lang()) void chooseLang(language);
    }
    catch (e) { setErr(e instanceof Error ? e.message : String(e)); setBusy(false); }
  }
  return createPortal(
    <div className="scrim" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-label={t('Your profile')}><h2>{t('Your profile')}</h2>
        <div className="mbody">
          {several
            ? <div><span className="lbl">{t('Change your name, job title and picture in')}</span>
                <div className="kindpick">
                  <label className={scope === 'all' ? 'on' : ''}><input type="radio" name="pf-scope" checked={scope === 'all'} onChange={() => setScope('all')} />
                    <span><b>{t('All my workspaces')}</b>{t('The same in all {n}, replacing what you use in the others.', { n: workspaces.length })}</span></label>
                  <label className={scope === 'here' ? 'on' : ''}><input type="radio" name="pf-scope" checked={scope === 'here'} onChange={() => setScope('here')} />
                    <span><b>{t('Only in {workspace}', { workspace: current?.workspace_name ?? '' })}</b>{t('Your other workspaces keep their own.')}</span></label>
                </div></div>
            : null}
          <ProfileFields d={d} set={set} busy={busy} setBusy={setBusy} setErr={setErr} />
          <div className="hint">{t('Signed in as {email}.', { email: session?.user.email ?? '' })} {t('Your role in {workspace} is', { workspace: current?.workspace_name ?? '' })} <b>{t(ACCESS_LABEL[current!.access])}</b>{current?.access === 'admin' ? '.' : t('; the workspace’s admins set it.')}</div>
          <div style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}>
            <span className="lbl">{t('Language')} <span className="muted">· {t('all your workspaces')}</span></span>
            <div className="seg" role="radiogroup" aria-label={t('Language')}>
              {LANGS.map(([l, name]) => <button key={l} type="button" role="radio" aria-checked={language === l} lang={l} className={language === l ? 'on' : ''} onClick={() => setLanguage(l)}>{name}</button>)}</div>
            <div className="hint" style={{ marginTop: 4 }}>{t('Goose shows its screens, dates and numbers in this language. You can also switch from your picture at the top right.')}</div></div>
          <SoloSetting onError={setErr} />
          <GeeseSetting />
          <EmailSetting onError={setErr} />
        </div>
        <div className="mfoot">{err && <span className="err">{err}</span>}<span className="grow" />
          <button className="btn" onClick={onClose}>{t('Cancel')}</button>
          <button className="btn primary" disabled={busy} onClick={() => void submit()}><Icon name="check" />{t('Save')}</button></div>
      </div>
    </div>, document.body);
}

/** Workspace section of "Your profile": the solo mode switch (admins only). */
function SoloSetting({ onError }: { onError: (e: string | null) => void }) {
  const { current } = useSession();
  const { solo, available, others, setSolo } = useSolo();
  const [busy, setBusy] = useState(false);
  /** Ticks at once; goes back if saving fails. */
  const [shown, setShown] = useState<boolean | null>(null);
  const on = shown ?? solo;
  if (current?.access !== 'admin' || !available) return null;
  const blocked = !on && others > 0;
  async function flip(next: boolean) {
    setShown(next); setBusy(true); onError(null);
    try { await setSolo(next); } catch (e) { setShown(null); onError(e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  }
  return (
    <div style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}>
      <span className="lbl">{t('Workspace')} · {current.workspace_name} <span className="muted">· {t('applies straight away')}</span></span>
      <label className="chk" style={{ color: 'var(--fg)', fontSize: 14 }}>
        <input type="checkbox" checked={on} disabled={busy || blocked} onChange={e => void flip(e.target.checked)} />
        {t('I work on my own (solo mode)')}</label>
      <div className="hint" style={{ marginTop: 4 }}>
        {blocked
          ? `${t('Solo mode is available while you are the only person in this workspace.')} ${tn(others, '{n} other person is in it now; remove them from the Team page first.', '{n} other people are in it now; remove them from the Team page first.')}`
          : on
            ? t('Team, people and sharing options are hidden. Untick this to invite people and work together again; nothing is lost.')
            : t('Hides the Team page and every option about other people and teams, for a simpler Goose when you work alone. You can switch it off at any time.')}
      </div>
      {busy && <span className="hint">{t('Saving…')}</span>}
    </div>);
}

/** Personal: the geese that fly when work is done. Remembered in this browser, applies straight away. */
function GeeseSetting() {
  const [on, setOn] = useLocalPref<boolean>(GEESE_KEY, true);
  return (
    <div style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}>
      <span className="lbl">{t('On this computer')} <span className="muted">· {t('applies straight away')}</span></span>
      <label className="chk" style={{ color: 'var(--fg)', fontSize: 14 }}>
        <input type="checkbox" checked={on} onChange={e => { setOn(e.target.checked); if (e.target.checked) setTimeout(flyOne, 50); }} />
        {t('Geese fly when work is done')}</label>
      <div className="hint" style={{ marginTop: 4 }}>{t('One goose crosses the screen when you finish a task, and a V of geese when a project is done or a goal is reached.')}</div>
    </div>);
}
