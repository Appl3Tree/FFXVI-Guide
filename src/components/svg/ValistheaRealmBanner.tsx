import { memo } from 'react';

interface ValistheaRealmBannerProps {
  act: number;
}

export const ValistheaRealmBanner = memo(function ValistheaRealmBanner({
  act,
}: ValistheaRealmBannerProps) {
  return (
    <svg
      viewBox="0 0 960 150"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="h-full w-full block"
    >
      <rect width="960" height="150" fill="var(--bg-inset)" />

      {/* Engraved manuscript hairline ruling & corner compass ticks */}
      <rect x="10" y="8" width="940" height="134" fill="none" stroke="var(--folio-inner-rule)" strokeWidth="1" />
      <line x1="0" y1="36" x2="960" y2="36" stroke="var(--border-subtle)" strokeWidth="0.7" strokeDasharray="4 6" />
      <line x1="0" y1="118" x2="960" y2="118" stroke="var(--border-gilded)" strokeWidth="1" />
      <polygon points="480,113 485,118 480,123 475,118" fill="var(--accent-gold)" />

      {/* Act-specific Valisthean horizon woodcut */}
      {act <= 2 && (
        <g>
          {/* Phoenix Gate & Drake's Head Mothercrystal Spire */}
          <circle cx="770" cy="44" r="24" fill="var(--accent-ember-soft)" stroke="var(--accent-ember-strong)" strokeWidth="1.5" />
          <path d="M0 118 L120 82 L210 98 L320 62 L430 96 L560 74 L680 92 L820 56 L960 94 L960 150 L0 150 Z" fill="var(--bg-elevated)" stroke="var(--border-control)" strokeWidth="1.2" />
          {/* Phoenix Gate Twin Towers */}
          <rect x="288" y="42" width="18" height="60" fill="var(--bg-surface)" stroke="var(--accent-gold)" strokeWidth="1.4" />
          <rect x="334" y="42" width="18" height="60" fill="var(--bg-surface)" stroke="var(--accent-gold)" strokeWidth="1.4" />
          <path d="M306 68 Q320 52 334 68" stroke="var(--accent-ember-strong)" strokeWidth="2" fill="none" />
          {/* Mothercrystal Crystalline Spire */}
          <polygon points="810,18 828,68 818,118 796,118 790,68" fill="var(--accent-aether-soft)" stroke="var(--accent-aether-strong)" strokeWidth="1.5" />
        </g>
      )}

      {act === 3 && (
        <g>
          {/* Dhalmekia Drake's Fang & Twinside Spire */}
          <path d="M0 118 L150 92 L290 48 L410 88 L560 96 L710 34 L830 88 L960 102 L960 150 L0 150 Z" fill="var(--bg-elevated)" stroke="var(--border-control)" strokeWidth="1.2" />
          <polygon points="710,16 734,76 722,118 698,118 686,76" fill="var(--accent-gold-soft)" stroke="var(--accent-gold)" strokeWidth="1.6" />
          <circle cx="290" cy="48" r="18" fill="var(--accent-ember-soft)" stroke="var(--accent-ember-strong)" strokeWidth="1.3" />
        </g>
      )}

      {act === 4 && (
        <g>
          {/* Waloed Ash Continent & Origin Sky Fortress */}
          <circle cx="480" cy="48" r="32" fill="var(--accent-aether-soft)" stroke="var(--accent-aether-strong)" strokeWidth="1.6" />
          <polygon points="480,14 510,54 480,92 450,54" fill="var(--bg-surface)" stroke="var(--accent-gold)" strokeWidth="1.5" />
          <path d="M0 118 L160 84 L300 100 L480 86 L650 100 L800 72 L960 96 L960 150 L0 150 Z" fill="var(--bg-elevated)" stroke="var(--border-control)" strokeWidth="1.2" />
        </g>
      )}

      {act === 5 && (
        <g>
          {/* Echoes of the Fallen — The Sagespire */}
          <path d="M0 118 L240 96 L420 88 L540 88 L720 96 L960 118 L960 150 L0 150 Z" fill="var(--bg-elevated)" stroke="var(--border-control)" strokeWidth="1.2" />
          <rect x="454" y="14" width="52" height="104" fill="var(--bg-surface)" stroke="var(--accent-aether-strong)" strokeWidth="1.8" />
          <line x1="468" y1="24" x2="468" y2="110" stroke="var(--accent-gold)" strokeWidth="1" />
          <line x1="492" y1="24" x2="492" y2="110" stroke="var(--accent-gold)" strokeWidth="1" />
          <circle cx="480" cy="42" r="9" fill="var(--accent-ember-soft)" stroke="var(--accent-ember-strong)" strokeWidth="1.5" />
        </g>
      )}

      {act >= 6 && (
        <g>
          {/* The Rising Tide Frozen Wave & Kairos Gate */}
          <path d="M0 118 L180 96 L350 86 L540 94 L680 32 C740 16 810 26 830 58 C800 54 765 68 755 118 L960 118 L960 150 L0 150 Z" fill="var(--bg-elevated)" stroke="var(--accent-aether-strong)" strokeWidth="1.6" />
          <circle cx="240" cy="52" r="24" fill="var(--accent-gold-soft)" stroke="var(--accent-gold)" strokeWidth="1.6" />
          <polygon points="240,28 258,52 240,76 222,52" fill="var(--bg-surface)" stroke="var(--accent-ember-strong)" strokeWidth="1.3" />
        </g>
      )}
    </svg>
  );
});
