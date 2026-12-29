import { CheckCircle2 } from 'lucide-react';
import { useId } from 'react';
import type { PreCutoffGateStatus } from '../../lib/cutoffGates';
import { WaxSealAlertIcon } from './GameIcons';
import { RecoveryBadge } from './RecoveryBadge';
import { SpoilerText } from './SpoilerText';
import { XviCheckbox } from './XviCheckbox';

interface PreCutoffGateProps {
  gate: PreCutoffGateStatus;
  onToggleItem: (id: string) => void;
  idLookup?: ReadonlyMap<string, string>;
}

export function PreCutoffGate({ gate, onToggleItem, idLookup }: PreCutoffGateProps) {
  const titleId = useId();
  const { remainingItems, safeToAdvance, cutoffPassed, totalAudited } = gate;
  const count = remainingItems.length;
  const permanent = gate.recovery === 'permanent';
  const callout = safeToAdvance ? 'callout-emerald' : permanent ? 'callout-ember' : 'callout-gold';
  const ink = safeToAdvance ? 'text-[var(--accent-emerald-strong)]' : permanent ? 'text-[var(--accent-ember-strong)]' : 'text-[var(--accent-gold-strong)]';
  return (
    <section aria-labelledby={titleId} className={`${callout} space-y-2.5 p-3.5 sm:p-4`}>
      <header className={`flex items-center gap-2 ${ink}`}>
        {safeToAdvance ? <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" /> : <WaxSealAlertIcon />}
        <h4 id={titleId} className="font-crest text-xs font-bold uppercase tracking-wider sm:text-sm">
          <SpoilerText text={gate.title} />
        </h4>
      </header>
      <div className="flex flex-wrap items-center gap-2">
        <p role="status" className={`xvi-num text-xs font-bold ${ink}`}>
          {safeToAdvance
            ? gate.safeLabel
            : cutoffPassed
              ? `Cutoff passed — ${count} quest${count === 1 ? '' : 's'} not recorded`
              : `${count} open · ${totalAudited - count}/${totalAudited} done`}
        </p>
        <RecoveryBadge status={gate.recovery} compact />
      </div>
      <p className="text-xs leading-relaxed text-[var(--text-primary)]">
        <SpoilerText text={gate.note} idLookup={idLookup} />
      </p>
      {gate.untrackedWarning && !cutoffPassed && (
        <div className="callout-gold flex items-start gap-2 p-2.5 text-xs leading-relaxed text-[var(--text-primary)]">
          <WaxSealAlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold-strong)]" />
          <p>
            <SpoilerText text={gate.untrackedWarning} idLookup={idLookup} />
          </p>
        </div>
      )}
      {cutoffPassed && count > 0 && (
        <p className="text-xs text-[var(--text-primary)]">Only check these off if you actually completed them before leaving. They cannot be recovered by replaying Drake’s Head.</p>
      )}
      {count > 0 && (
        <ul className="divide-y divide-[var(--border-subtle)] rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5">
          {remainingItems.map(({ id, label, category }) => (
            <li key={id} className="flex items-center gap-1.5">
              <XviCheckbox checked={false} onChange={() => onToggleItem(id)} ariaLabel={`Mark complete: ${label}`} />
              <span className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                <span className={`${permanent ? 'xvi-badge-ember' : 'xvi-badge-neutral'} px-1.5 py-0.5 font-crest text-[10px] uppercase`}>{category}</span>
                <SpoilerText text={label} idLookup={idLookup} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
