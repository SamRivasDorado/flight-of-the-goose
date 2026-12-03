import { useState } from 'react';
import { useSolo } from '../lib/solo';
import { createPortal } from 'react-dom';
import { useWorkspace } from '../auth/session';
import { useLens } from '../lib/lens';
import { goalOption, goalTree, tagOf } from '../lib/goaltag';
import { canManage, type Dim } from '../lib/types';
import { Icon } from './Logo';
import { DimensionsDialog } from './DimensionsDialog';
import { t as tr } from '../lib/i18n';

/** A coloured label for a dimension value. Dashed when the task inherits it from its project. */
export function OptPill({ dim, option, inherited }: { dim: Dim | undefined; option: string | null; inherited?: boolean }) {
  const o = dim?.options.find(x => x.id === option);
  if (!o) return null;
  return <span className={`pill ${inherited ? 'inh' : ''}`} style={{ ['--c' as string]: o.color }} title={inherited ? tr('{dimension}: from the project', { dimension: dim!.name }) : dim!.name}>{o.label}</span>;
}

/** The Lens bar under the top bar: filters every screen at once. */
export function LensBar({ page, self }: { page: string; self: boolean }) {
  const ws = useWorkspace();
  const lens = useLens();
  const [dimsOpen, setDimsOpen] = useState(false);
  if (page === 'strategy' || page === 'team') return null;
  const sel = (key: string, label: string, opts: [string, string][]) => {
    const v = lens.filt[key] ?? '';
    return (
      <select key={key} className={`fsel ${v ? 'on' : ''}`} aria-label={tr('Filter by {name}', { name: label })} value={v} onChange={e => lens.setFilt(key, e.target.value)}>
        <option value="">{tr('{name}: any', { name: label })}</option>
        {opts.map(([id, l]) => <option key={id} value={id}>{label}: {l}</option>)}</select>);
  };
  const { solo } = useSolo();
  const lockedSelf = self && (page === 'review' || page === 'insights');
  return (
    <div className="fbar gut">
      <span className="lab" title={tr('The lens filters every screen at once')}><Icon name="filter" />{tr('Lens')}</span>
      {solo ? null : lockedSelf
        ? <span className="fsel on" title={tr('Members see their own work in Review and Insights. Managers and admins can see anyone\'s.')}>{tr('Person: me')}</span>
        : sel('person', tr('Person'), lens.members.map(m => [m.id, m.id === ws.member_id ? tr('{name} (me)', { name: m.display_name }) : m.display_name]))}
      {!solo && lens.teams.length > 0 && sel('team', tr('Team'), lens.teams.map(t => [t.id, t.name]))}
      {lens.goals.length > 0 && (() => {
        // the chosen goal shows as its short tag, so the bar stays short; the list shows tag and full title
        const v = lens.filt.goal ?? '';
        return <select className={`fsel ${v ? 'on' : ''}`} aria-label={tr('Filter by Goal')} value={v} onChange={e => lens.setFilt('goal', e.target.value)}
          title={v && v !== 'none' ? lens.goals.find(g => g.id === v)?.title : undefined}>
          <option value="">{tr('Goal: any')}</option>
          {goalTree(lens.goals).map(g => <option key={g.id} value={g.id}>{g.id === v ? tr('Goal: {tag}', { tag: tagOf(g) }) : goalOption(g)}</option>)}
          <option value="none">{v === 'none' ? tr('Goal: none') : tr('No goal')}</option></select>;
      })()}
      {page !== 'project' && sel('project', tr('Project'), [...lens.projects.map(p => [p.id, p.name] as [string, string]), ['none', tr('No project')]])}
      {lens.dims.map(d => sel(d.id, d.name, d.options.map(o => [o.id, o.label])))}
      {lens.any && <button className="btn sm ghost" onClick={lens.clear}><Icon name="x" />{tr('Clear')}</button>}
      <span style={{ flex: 1 }} />
      {canManage(ws.access) && <button className="btn sm ghost" onClick={() => setDimsOpen(true)}><Icon name="gear" />{tr('Dimensions')}</button>}
      {dimsOpen && createPortal(<DimensionsDialog onClose={() => setDimsOpen(false)} />, document.body)}
    </div>);
}
