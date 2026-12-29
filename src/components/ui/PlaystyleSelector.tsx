import { useId } from 'react';
import { Award, Compass, Crown } from 'lucide-react';
import type { PlaystyleMode } from '../../types/guide';

const OPTIONS = [
  { id: 'story', label: 'Story / Casual', short: 'Story', hint: 'Zero Missables', Icon: Compass },
  { id: 'platinum', label: 'Platinum / Trophies', short: 'Platinum', hint: 'Base game + FF Mode', Icon: Award },
  { id: '100%', label: 'True 100%', short: 'True 100%', hint: 'Complete Edition', Icon: Crown },
] as const;

const DESCRIPTIONS: Record<PlaystyleMode, string> = {
  story: 'Base story plus all 18 permanently expiring pre-timeskip quests.',
  platinum: 'Base game trophy route, including quests, hunts, Chronoliths, Curiosities and the Final Fantasy Mode clear.',
  '100%': 'The base game, both expansions, all Orchestrion Rolls and trophies, and the NG+ and Kairos Gate routes.',
};

interface PlaystyleSelectorProps {
  value: PlaystyleMode;
  onChange: (next: PlaystyleMode) => void;
  compact?: boolean;
  showDescription?: boolean;
}

export function PlaystyleSelector({ value, onChange, compact = false, showDescription }: PlaystyleSelectorProps) {
  const groupId = useId();
  return (
    <fieldset className="min-w-0" aria-describedby={showDescription ? `${groupId}-description` : undefined}>
      <legend className="sr-only">Playstyle Mode</legend>
      <div className={compact
        ? 'inline-flex rounded-[2px] border border-[var(--border-gilded)] bg-[var(--bg-inset)] p-0.5'
        : 'grid gap-1.5 sm:grid-cols-3'}>
        {OPTIONS.map(({ id, label, short, hint, Icon }) => (
          <label key={id} className="relative min-w-0 cursor-pointer">
            <input className="peer sr-only" type="radio" name={groupId} checked={id === value} onChange={() => onChange(id)} />
            <span className={`xvi-touch-target flex items-center gap-2 rounded-[2px] border px-2.5 py-1.5 text-left font-crest font-bold tracking-wide peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--accent-gold)] ${
              id === value
                ? 'xvi-menu-beam-active'
                : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}>
              {!compact && <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}
              <span className="text-[11px]">
                {compact ? <><span aria-hidden="true">{short}</span><span className="sr-only">{label}</span></> : label}
                {!compact && <span className="block font-sans text-xs font-normal leading-tight">{hint}</span>}
              </span>
            </span>
          </label>
        ))}
      </div>
      {showDescription && <p id={`${groupId}-description`} className="mt-2 text-xs text-[var(--text-muted)]">{DESCRIPTIONS[value]}</p>}
    </fieldset>
  );
}
