import { db, isDemo } from './supabase';
import { lang, setLang, type Lang } from './i18n';

/**
 * The language each person chose, kept with their profile (profiles.language) so it follows
 * them to any computer and Goose's emails can be written in it. Until the migration
 * 20261203100000_language.sql has run, the choice simply stays in this browser.
 */

/** Switch now, and remember it for the person. */
export async function chooseLang(l: Lang) {
  setLang(l);
  try { await db().rpc('set_my_language', { p_lang: l }); } catch { /* not there yet: this browser remembers it */ }
}

/** After sign-in: take the person's saved language; if none is saved yet, save the one in use. */
export async function syncLang(uid: string) {
  if (isDemo) return;   // the prototype keeps the language in this browser only
  try {
    const { data, error } = await db().from('profiles').select('language').eq('id', uid).maybeSingle();
    if (error) return;   // no language column yet
    const saved = (data as { language?: string | null } | null)?.language;
    if (saved === 'en' || saved === 'es') setLang(saved);
    else await db().rpc('set_my_language', { p_lang: lang() });
  } catch { /* keep the browser's choice */ }
}
