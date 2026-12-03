import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { ES } from '../i18n/es';

/**
 * Goose in two languages. Texts stay written in English in the components and go
 * through t(): in Spanish, t() looks the English text up in src/i18n/es.ts (the
 * approved glossary, 3 Dec 2026, decides the words) and falls back to the English
 * when a text has no Spanish yet, so nothing ever shows blank.
 *
 *   t('New task')                          → 'Nueva tarea'
 *   t('Add task on {date}', { date })      → 'Añadir tarea el {date}'
 *   tn(n, '{n} task', '{n} tasks')         → '1 tarea' / '3 tareas'
 *   t('Done|goal')                         → 'Terminado' (English shows the part before |; the
 *                                            rest tells apart words that differ in Spanish)
 *   tl({ label: 'On track' }, 'label')     → label reads in the chosen language each time
 *
 * Dates and numbers: loc() is 'es-ES' or 'en-GB', for every toLocaleDateString and Intl call.
 *
 * Each person chooses the language (picture menu or Your profile); it is kept in this
 * browser (goose.lang) and in profiles.language (migration 20261203100000_language.sql,
 * so emails can follow it too). The first time, Goose follows the browser's language.
 * Switching redraws the whole app (LangRoot), so texts worked out once per screen update too.
 * Texts in module-level constants are read once: wrap them in t() where they are SHOWN.
 */
export type Lang = 'en' | 'es';
export const LANGS: [Lang, string][] = [['es', 'Español'], ['en', 'English']];   // each in its own language
const KEY = 'goose.lang';

function detect(): Lang {
  // links in Goose's invitation and approval emails say which language to open in (?lang=es)
  try {
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q === 'en' || q === 'es') { try { localStorage.setItem(KEY, q); } catch { /* private mode */ } return q; }
  } catch { /* no window */ }
  try { const s = localStorage.getItem(KEY); if (s === 'en' || s === 'es') return s; } catch { /* private mode */ }
  const prefs = typeof navigator === 'undefined' ? [] : navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const p of prefs) { const l = (p ?? '').slice(0, 2).toLowerCase(); if (l === 'es') return 'es'; if (l === 'en') return 'en'; }
  return 'en';
}

let current: Lang = detect();
if (typeof document !== 'undefined') document.documentElement.lang = current;
const listeners = new Set<(l: Lang) => void>();

export const lang = () => current;
/** The locale for dates and numbers. */
export const loc = () => (current === 'es' ? 'es-ES' : 'en-GB');

const fill = (s: string, vars?: Record<string, string | number>) =>
  vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s;

const pick = (en: string) => (current === 'es' ? ES[en] : undefined) ?? en.split('|')[0];

/** The text in the chosen language; {name} places are filled from vars. */
export function t(en: string, vars?: Record<string, string | number>): string {
  return fill(pick(en), vars);
}

/** Makes some text fields of a constant read in the chosen language whenever they are read. */
export function tl<T extends object>(o: T, ...keys: (keyof T & string)[]): T {
  for (const k of keys) {
    const en = o[k] as unknown as string;
    Object.defineProperty(o, k, { get: () => t(en), enumerable: true, configurable: true });
  }
  return o;
}

/** Like t(), with pieces of page in the places: tx('We sent a link to {email}.', { email: <b>{addr}</b> }). */
export function tx(en: string, parts: Record<string, ReactNode>): ReactNode {
  return pick(en).split(/(\{\w+\})/).map((bit, i) => {
    const k = bit.match(/^\{(\w+)\}$/)?.[1];
    return <Fragment key={i}>{k && k in parts ? parts[k] : bit}</Fragment>;
  });
}

/** One or many: tn(3, '{n} task', '{n} tasks'). {n} is written with the language's digits and separators. */
export function tn(n: number, one: string, other: string, vars?: Record<string, string | number>): string {
  return t(n === 1 ? one : other, { n: num(n), ...vars });
}

/** A number as people write it in the chosen language: 1,250.5 / 1.250,5. */
export const num = (n: number, maxDecimals = 2) => new Intl.NumberFormat(loc(), { maximumFractionDigits: maxDecimals }).format(n);

/** Changes the language at once (this browser), and tells the rest of the app to redraw. */
export function setLang(l: Lang) {
  if (l === current) return;
  current = l;
  try { localStorage.setItem(KEY, l); } catch { /* private mode */ }
  document.documentElement.lang = l;
  listeners.forEach(f => f(l));
}

/** Runs fn whenever the language changes (the prototype reloads its sample data in the new language). */
export function onLangChange(fn: (l: Lang) => void) { listeners.add(fn); return () => { listeners.delete(fn); }; }

/** Redraws everything under it when the language changes. */
export function LangRoot({ children }: { children: ReactNode }) {
  const [l, setL] = useState(current);
  useEffect(() => { listeners.add(setL); return () => { listeners.delete(setL); }; }, []);
  return <Fragment key={l}>{children}</Fragment>;
}
