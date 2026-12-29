import { memo, useId } from 'react';

interface IlluminatedProgressRuleProps {
  value: number;
  max: number;
  ariaLabel: string;
  variant?: 'gilded' | 'ember';
  compact?: boolean;
  className?: string;
}

const FULL_MILESTONES = [0, 25, 50, 75, 100] as const;
const COMPACT_MILESTONES = [0, 50, 100] as const;

/**
 * Illuminated Valisthean manuscript progress rule with Eikonic diamond milestones.
 * Uses pure SVG geometric attributes with zero inline CSS style attributes.
 */
export const IlluminatedProgressRule = memo(function IlluminatedProgressRule({
  value,
  max,
  ariaLabel,
  variant = 'gilded',
  compact = false,
  className = '',
}: IlluminatedProgressRuleProps) {
  const gradId = useId();
  const safeMax = max > 0 ? max : 1;
  const clamped = Math.max(0, Math.min(value, safeMax));
  const rawPercent = max > 0 ? (clamped / safeMax) * 100 : 0;
  const pct = Math.round(rawPercent * 10) / 10;
  const milestones = compact ? COMPACT_MILESTONES : FULL_MILESTONES;

  const isEmber = variant === 'ember';
  const startColor = isEmber ? 'var(--progress-ember-start)' : 'var(--progress-gilded-start)';
  const midColor = isEmber ? 'var(--progress-ember-mid)' : 'var(--progress-gilded-mid)';
  const endColor = isEmber ? 'var(--progress-ember-end)' : 'var(--progress-gilded-end)';
  const activeDiamondFill = isEmber ? 'var(--accent-ember)' : 'var(--accent-gold)';
  const activeDiamondStroke = isEmber ? 'var(--accent-ember-strong)' : 'var(--border-gilded)';

  return (
    <div
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      className={`xvi-progress-rule relative flex w-full items-center ${
        compact ? 'h-[14px] px-[5px]' : 'h-[18px] px-[7px]'
      } ${className}`}
    >
      <svg
        aria-hidden="true"
        className={`block w-full overflow-visible ${compact ? 'h-[14px]' : 'h-[18px]'}`}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={startColor} />
            <stop offset="55%" stopColor={midColor} />
            <stop offset="100%" stopColor={endColor} />
          </linearGradient>
        </defs>

        {/* Engraved recessed vellum track */}
        <rect
          x="0"
          y={compact ? 4 : 6}
          width="100%"
          height={compact ? 6 : 6}
          rx="1"
          fill="var(--bg-inset)"
        />

        {/* Illuminated fill bar */}
        {pct > 0 && (
          <>
            <rect
              x="0"
              y={compact ? 4.5 : 6.5}
              width={`${pct}%`}
              height={compact ? 5 : 5}
              fill={`url(#${gradId})`}
              className="xvi-progress-fill"
            />
            <rect
              x="0"
              y={compact ? 6 : 8}
              width={`${pct}%`}
              height="1"
              fill="var(--progress-sheen)"
            />
          </>
        )}

        {/* Antique ironwork outer ruling */}
        <rect
          x="0"
          y={compact ? 4 : 6}
          width="100%"
          height={compact ? 6 : 6}
          rx="1"
          fill="none"
          stroke="var(--border-control)"
          strokeWidth="1"
        />

        {/* Eikonic diamond milestones (1:1 pixel ratio at every width) */}
        {milestones.map((m) => {
          const isEnd = m === 0 || m === 100;
          const reached =
            m === 0
              ? clamped > 0
              : m === 100
                ? max > 0 && clamped >= safeMax
                : rawPercent >= m;
          const outerR = compact ? (isEnd ? 4.5 : 3.8) : isEnd ? 6 : 4.8;
          const innerR = compact ? 1.8 : isEnd ? 2.4 : 1.9;
          const cy = compact ? 7 : 9;

          return (
            <svg key={m} x={`${m}%`} y={cy} width="1" height="1" overflow="visible">
              <polygon
                points={`0,-${outerR} ${outerR},0 0,${outerR} -${outerR},0`}
                fill={reached ? activeDiamondFill : 'var(--bg-surface)'}
                stroke={reached ? activeDiamondStroke : 'var(--border-control)'}
                strokeWidth="1.2"
                className={reached ? 'xvi-progress-diamond-lit' : undefined}
              />
              {reached && (
                <polygon
                  points={`0,-${innerR} ${innerR},0 0,${innerR} -${innerR},0`}
                  fill="var(--progress-core)"
                />
              )}
            </svg>
          );
        })}
      </svg>
    </div>
  );
});
