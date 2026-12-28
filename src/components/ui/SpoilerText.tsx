import { memo, useMemo, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { cleanDisplayText, hasSpoilerDiff } from './prose';

interface SpoilerTextProps {
  text?: string;
  safeText?: string;
  realText?: string;
  revealed?: boolean;
  idLookup?: ReadonlyMap<string, string>;
  className?: string;
}

export const SpoilerText = memo(function SpoilerText({
  text,
  safeText,
  realText,
  revealed = false,
  idLookup,
  className,
}: SpoilerTextProps) {
  const { state } = useGuideProgress();
  const effectiveSafe = state.preferences.spoilerSafe && !revealed;

  const resolved = useMemo(() => {
    if (safeText !== undefined && realText !== undefined) {
      return effectiveSafe
        ? cleanDisplayText(safeText, true, idLookup)
        : cleanDisplayText(realText, false, idLookup);
    }
    return cleanDisplayText(text ?? safeText ?? realText ?? '', effectiveSafe, idLookup);
  }, [text, safeText, realText, effectiveSafe, idLookup]);

  return <span className={className}>{resolved}</span>;
});

interface SpoilerRevealTitleProps {
  safeText: string;
  realText: string;
  itemLabel?: string;
  idLookup?: ReadonlyMap<string, string>;
  className?: string;
}

/**
 * Displays spoiler-safe text by default when global Spoiler-Safe is ON, alongside an
 * optional 44px-reachable per-item reveal button whenever the unredacted plot title/copy differs.
 * Never obscures exact pickup or trigger instructions.
 */
export const SpoilerRevealTitle = memo(function SpoilerRevealTitle({
  safeText,
  realText,
  itemLabel,
  idLookup,
  className = '',
}: SpoilerRevealTitleProps) {
  const { state } = useGuideProgress();
  const [revealed, setRevealed] = useState(false);

  const safeClean = useMemo(
    () => cleanDisplayText(safeText, true, idLookup),
    [safeText, idLookup],
  );
  const realClean = useMemo(
    () => cleanDisplayText(realText, false, idLookup),
    [realText, idLookup],
  );
  const canToggle = state.preferences.spoilerSafe && hasSpoilerDiff(safeClean, realClean);
  const showingReal = !state.preferences.spoilerSafe || revealed;

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span className={className}>{showingReal ? realClean : safeClean}</span>
      {canToggle && (
        <button
          type="button"
          aria-pressed={revealed}
          aria-label={
            revealed
              ? `Hide plot spoiler for ${itemLabel ?? safeClean}`
              : `Reveal plot spoiler for ${itemLabel ?? safeClean}`
          }
          onClick={(e) => {
            e.stopPropagation();
            setRevealed((prev) => !prev);
          }}
          className="xvi-btn-ghost xvi-touch-target inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-2 font-sans text-xs font-semibold text-[var(--accent-aether-strong)]"
        >
          {revealed ? (
            <>
              <EyeOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Hide plot</span>
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Reveal plot</span>
            </>
          )}
        </button>
      )}
    </span>
  );
});
