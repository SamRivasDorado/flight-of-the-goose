import { useState } from 'react';
import { flyOne, flyV } from '../lib/geese';
import { resetDemo } from './client';
import { t } from '../lib/i18n';

/** Prototype only: a small goose button with what this page is and a way to start again. */
export function DemoBadge() {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  if (!open) return (
    <button className="demobtn" title={t('Prototype: sample data')} aria-label={t('About this prototype')} onClick={() => setOpen(true)}>
      <img src={`${import.meta.env.BASE_URL}goose.png`} alt="" /></button>);
  return (
    <div className="demobox" role="dialog" aria-label={t('About this prototype')}>
      <div className="demohead"><b>{t('Prototype')}</b><button className="iconbtn" aria-label={t('Close')} onClick={() => { setOpen(false); setConfirm(false); }}>×</button></div>
      <p className="hint">{t('The same Goose as the live app, with sample data kept in this browser. Nothing you do here reaches the live Goose.')}</p>
      <div className="demorow"><button className="btn sm" onClick={flyOne}>{t('One goose')}</button><button className="btn sm" onClick={flyV}>{t('The V')}</button></div>
      {confirm
        ? <div className="demorow"><span className="hint">{t('Start again from the sample data?')}</span>
            <button className="btn sm danger" onClick={resetDemo}>{t('Reset')}</button><button className="btn sm ghost" onClick={() => setConfirm(false)}>{t('Keep')}</button></div>
        : <button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setConfirm(true)}>{t('Reset sample data')}</button>}
    </div>);
}
