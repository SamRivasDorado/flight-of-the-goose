import { useState, type FormEvent } from 'react';
import { db, landingLinkError } from '../lib/supabase';
import { APP_NAME } from '../config';
import { Logo } from '../components/Logo';
import { useSession } from './session';
import { LANGS, lang, setLang, t, tx } from '../lib/i18n';

type Mode = 'signin' | 'signup' | 'forgot' | 'link';
const MIN_PASSWORD = 8;
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
/** Where emailed links bring the person back to. */
const backTo = () => window.location.origin + import.meta.env.BASE_URL;
/** The public website sits one level above the app (only when the app is served under /app/). */
const websiteHref = import.meta.env.BASE_URL === '/' ? null : '/';

/** Links in the approval and invitation emails open the "Create account" form with the address filled in: /app/?join=1&email=... */
const joinParams = (() => {
  try { const q = new URLSearchParams(window.location.search); return q.get('join') ? { email: q.get('email') ?? '' } : null; } catch { return null; }
})();

function friendly(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login')) return t('That email and password do not match. If you signed in before with an email link, use “Forgot password?” to choose a password.');
  if (m.includes('email not confirmed')) return t('Please confirm your email first: open the confirmation email we sent you, then sign in.');
  if (m.includes('database error saving new user') || m.includes('invite-only'))
    return t('Goose is invite-only for now. This address has not been approved yet: ask for access at flightofthegoose.com, or use the address your invitation went to.');
  if (m.includes('rate limit') || m.includes('too many')) return t('Too many attempts. Please wait a few minutes and try again.');
  if (m.includes('password should be') || m.includes('weak')) return t('Choose a longer password (at least {n} characters).', { n: MIN_PASSWORD });
  return message;
}

/** A password box with a Show / Hide button, so people can check what they typed. */
function PasswordField({ id, label, value, onChange, autoComplete, hint }: {
  id: string; label: string; value: string; onChange: (v: string) => void; autoComplete: string; hint?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="lbl" htmlFor={id}>{label}</label>
      <div className="pwrow">
        <input id={id} className="field-in" type={show ? 'text' : 'password'} value={value} autoComplete={autoComplete}
               autoCapitalize="none" spellCheck={false} onChange={e => onChange(e.target.value)} />
        <button type="button" className="pwshow" onClick={() => setShow(v => !v)} aria-pressed={show}>{show ? t('Hide') : t('Show')}</button>
      </div>
      {hint && <div className="hint" style={{ marginTop: 4 }}>{hint}</div>}
    </div>
  );
}

/** Sign in with email and password, create an account, reset a password, or get a one-time email link. */
export function Login() {
  const [mode, setMode] = useState<Mode>(joinParams ? 'signup' : 'signin');
  const [email, setEmail] = useState(joinParams?.email ?? '');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(landingLinkError);
  const [sent, setSent] = useState<null | 'link' | 'confirm' | 'reset'>(null);

  function go(m: Mode) { setMode(m); setError(null); setSent(null); setPassword(''); setPassword2(''); }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!isEmail(email)) { setError(t('Enter a valid email address.')); return; }
    const addr = email.trim();
    const auth = db().auth;
    if ((mode === 'signin' || mode === 'signup') && password.length < (mode === 'signup' ? MIN_PASSWORD : 1)) {
      setError(mode === 'signup' ? t('Choose a password of at least {n} characters.', { n: MIN_PASSWORD }) : t('Enter your password.')); return;
    }
    if (mode === 'signup' && password !== password2) { setError(t('The two passwords are not the same.')); return; }
    setBusy(true); setError(null);
    let err: string | null = null;
    if (mode === 'signin') {
      err = (await auth.signInWithPassword({ email: addr, password })).error?.message ?? null;
    } else if (mode === 'signup') {
      const { data, error } = await auth.signUp({ email: addr, password, options: { emailRedirectTo: backTo() } });
      err = error?.message ?? null;
      if (!err && !data.session) setSent('confirm');
    } else if (mode === 'forgot') {
      err = (await auth.resetPasswordForEmail(addr, { redirectTo: backTo() })).error?.message ?? null;
      if (!err) setSent('reset');
    } else {
      err = (await auth.signInWithOtp({ email: addr, options: { emailRedirectTo: backTo() } })).error?.message ?? null;
      if (!err) setSent('link');
    }
    setBusy(false);
    if (err) setError(friendly(err));
  }

  const title = t({ signin: 'Sign in', signup: 'Create your account', forgot: 'Reset your password', link: 'Sign in with an email link' }[mode]);
  const action = t({ signin: 'Sign in', signup: 'Create account', forgot: 'Email me a reset link', link: 'Email me a sign-in link' }[mode]);

  return (
    <div className="auth">
      <form className="authbox" onSubmit={submit}>
        <div className="row"><Logo variant="plain" size={52} /><h1>{APP_NAME}</h1></div>
        {sent ? (
          <>
            <p>
              {sent === 'confirm' && tx('We sent a confirmation link to {email}. Open it to finish creating your account. If you already have an account with this address, sign in instead.', { email: <b>{email.trim()}</b> })}
              {sent === 'reset' && tx('If an account exists for {email}, we sent a link to choose a new password. Open it on this device.', { email: <b>{email.trim()}</b> })}
              {sent === 'link' && tx('We sent a sign-in link to {email}. Open it on this device to continue. If you have not confirmed your email address yet, the email will be the confirmation link instead; opening it signs you in just the same.', { email: <b>{email.trim()}</b> })}
            </p>
            <button type="button" className="btn ghost sm" onClick={() => go('signin')}>{t('Back to sign in')}</button>
          </>
        ) : (
          <>
            <p className="muted" style={{ margin: 0 }}>
              <b style={{ color: 'var(--fg)' }}>{title}.</b>{' '}
              {(mode === 'signin' || mode === 'signup') && t('If someone invited you, use the address the invitation went to.')}
              {mode === 'forgot' && t('Enter your email and we will send you a link to choose a new password.')}
              {mode === 'link' && t('We will email you a one-time link, no password needed.')}
            </p>
            <div>
              <label className="lbl" htmlFor="email">{t('Email')}</label>
              <input id="email" className="field-in" type="email" autoComplete="email" value={email}
                     onChange={e => setEmail(e.target.value)} placeholder={t('name@company.com')} />
            </div>
            {(mode === 'signin' || mode === 'signup') && (
              <PasswordField id="password" label={t('Password')} value={password} onChange={setPassword}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                hint={mode === 'signup' ? t('At least {n} characters.', { n: MIN_PASSWORD }) : undefined} />
            )}
            {mode === 'signup' && <PasswordField id="password2" label={t('Repeat the password')} value={password2} onChange={setPassword2} autoComplete="new-password" />}
            {error && <div className="err">{error}</div>}
            <button className="btn primary" disabled={busy}>{busy ? t('Please wait…') : action}</button>
            <div className="authlinks">
              {mode === 'signin' && <>
                <button type="button" className="btn ghost sm" onClick={() => go('forgot')}>{t('Forgot password?')}</button>
                <button type="button" className="btn ghost sm" onClick={() => go('link')}>{t('Email me a link instead')}</button>
                <button type="button" className="btn ghost sm" onClick={() => go('signup')}>{t('Create an account')}</button>
                {websiteHref && <a className="btn ghost sm" href={websiteHref + '#request'}>{t('Request access')}</a>}
              </>}
              {mode !== 'signin' && <button type="button" className="btn ghost sm" onClick={() => go('signin')}>{t('Back to sign in')}</button>}
            </div>
          </>
        )}
        <LangSwitch />
        {websiteHref && <a className="authback" href={websiteHref}>{t('← Back to flightofthegoose.com')}</a>}
      </form>
    </div>
  );
}

/** Español · English on the sign-in page, before anyone is signed in (kept in this browser). */
function LangSwitch() {
  return <div className="authlang" role="group" aria-label={t('Language')}>
    {LANGS.map(([l, name], i) => <span key={l}>{i > 0 && ' · '}{l === lang() ? <b lang={l}>{name}</b>
      : <button type="button" className="linkbtn" lang={l} onClick={() => setLang(l)}>{name}</button>}</span>)}</div>;
}

/** Shown after someone opens a password-reset link: choose the new password, then carry on signed in. */
export function SetNewPassword() {
  const { doneRecovering, signOut } = useSession();
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (pw.length < MIN_PASSWORD) { setError(t('Choose a password of at least {n} characters.', { n: MIN_PASSWORD })); return; }
    if (pw !== pw2) { setError(t('The two passwords are not the same.')); return; }
    setBusy(true); setError(null);
    const { error } = await db().auth.updateUser({ password: pw });
    setBusy(false);
    if (error) setError(friendly(error.message)); else doneRecovering();
  }

  return (
    <div className="auth">
      <form className="authbox" onSubmit={submit}>
        <div className="row"><Logo variant="plain" size={52} /><h1>{APP_NAME}</h1></div>
        <p className="muted" style={{ margin: 0 }}><b style={{ color: 'var(--fg)' }}>{t('Choose a new password.')}</b> {t('You will stay signed in afterwards.')}</p>
        <PasswordField id="pw" label={t('New password')} value={pw} onChange={setPw} autoComplete="new-password" hint={t('At least {n} characters.', { n: MIN_PASSWORD })} />
        <PasswordField id="pw2" label={t('Repeat it')} value={pw2} onChange={setPw2} autoComplete="new-password" />
        {error && <div className="err">{error}</div>}
        <button className="btn primary" disabled={busy}>{busy ? t('Saving…') : t('Save password')}</button>
        <div className="authlinks"><button type="button" className="btn ghost sm" onClick={() => void signOut()}>{t('Cancel and sign out')}</button></div>
      </form>
    </div>
  );
}
