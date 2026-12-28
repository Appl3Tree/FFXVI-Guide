import { memo } from 'react';

interface ValistheaEikonCrestProps {
  size?: number;
  className?: string;
}

export const ValistheaEikonCrest = memo(function ValistheaEikonCrest({
  size = 36,
  className = '',
}: ValistheaEikonCrestProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Outer Heraldic Shield */}
      <path
        d="M32 4 L56 14 L53 41 L32 60 L11 41 L8 14 Z"
        fill="var(--bg-surface)"
        stroke="var(--accent-gold)"
        strokeWidth="2.2"
      />
      {/* Inner Engraved Border */}
      <path
        d="M32 9 L51 17 L48.5 39.5 L32 55 L15.5 39.5 L13 17 Z"
        fill="var(--bg-inset)"
        stroke="var(--border-control)"
        strokeWidth="1"
      />
      {/* Left Phoenix Wing */}
      <path
        d="M31 46 C23 41 18 33 19 22 C22 25 25 28 27 33 C25 26 27 19 31 14 Z"
        fill="var(--accent-ember)"
        opacity="0.88"
      />
      {/* Right Ifrit Horned Flame */}
      <path
        d="M33 46 C41 41 46 33 45 22 C42 25 39 28 37 33 C39 26 37 19 33 14 Z"
        fill="var(--accent-aether)"
        opacity="0.82"
      />
      {/* Central Gilded Mothercrystal Spire */}
      <polygon
        points="32,12 36,29 32,50 28,29"
        fill="var(--accent-gold)"
        stroke="var(--bg-surface)"
        strokeWidth="0.9"
      />
      <circle
        cx="32"
        cy="29"
        r="3"
        fill="var(--accent-ember-strong)"
        stroke="var(--bg-surface)"
        strokeWidth="0.8"
      />
    </svg>
  );
});
