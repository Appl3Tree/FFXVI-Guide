import { memo, useId } from 'react';

interface GameEmblemProps {
  variant?: 'lockup' | 'crest' | 'compact';
  size?: number;
  className?: string;
}

/**
 * Hand-crafted original Final Fantasy XVI emblem:
 * Opposing Phoenix (golden-ember feathered wings & diving crest) and
 * Ifrit (jagged volcanic obsidian-crimson horns, roaring mane & barbed tail)
 * clashing around a central faceted Mothercrystal and Valisthean astrolabe rings.
 *
 * Uses theme-aware CSS variables with zero inline style= attributes.
 */
export const GameEmblem = memo(function GameEmblem({
  variant = 'crest',
  size = 40,
  className = '',
}: GameEmblemProps) {
  const uid = useId();
  const phoenixGrad = `${uid}-phx`;
  const phoenixPlumeGrad = `${uid}-phx-plume`;
  const ifritGrad = `${uid}-ifr`;
  const ifritFlareGrad = `${uid}-ifr-flare`;
  const crystalGrad = `${uid}-cry`;
  const auraLeftGrad = `${uid}-aura-l`;
  const auraRightGrad = `${uid}-aura-r`;

  if (variant === 'lockup') {
    return (
      <svg
        viewBox="0 0 680 280"
        fill="none"
        aria-hidden="true"
        className={`block h-auto w-full select-none ${className}`}
      >
        <defs>
          <radialGradient id={auraLeftGrad} cx="28%" cy="40%" r="42%">
            <stop offset="0%" stopColor="var(--emblem-phoenix-gold)" stopOpacity="var(--emblem-aura-opacity)" />
            <stop offset="55%" stopColor="var(--emblem-phoenix-ember)" stopOpacity="0.05" />
            <stop offset="100%" stopColor="var(--emblem-phoenix-ember)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={auraRightGrad} cx="68%" cy="62%" r="40%">
            <stop offset="0%" stopColor="var(--emblem-ifrit-crimson)" stopOpacity="var(--emblem-aura-opacity)" />
            <stop offset="58%" stopColor="var(--emblem-ifrit-twilight)" stopOpacity="0.06" />
            <stop offset="100%" stopColor="var(--emblem-ifrit-twilight)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={phoenixGrad} x1="12%" y1="6%" x2="54%" y2="82%">
            <stop offset="0%" stopColor="var(--emblem-phoenix-tip)" />
            <stop offset="44%" stopColor="var(--emblem-phoenix-gold)" />
            <stop offset="100%" stopColor="var(--emblem-phoenix-ember)" />
          </linearGradient>
          <linearGradient id={phoenixPlumeGrad} x1="30%" y1="45%" x2="52%" y2="96%">
            <stop offset="0%" stopColor="var(--emblem-phoenix-ember)" stopOpacity="0.9" />
            <stop offset="65%" stopColor="var(--emblem-ifrit-twilight)" stopOpacity="0.58" />
            <stop offset="100%" stopColor="var(--emblem-ifrit-twilight)" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id={ifritGrad} x1="42%" y1="42%" x2="88%" y2="94%">
            <stop offset="0%" stopColor="var(--emblem-ifrit-flare)" />
            <stop offset="36%" stopColor="var(--emblem-ifrit-crimson)" />
            <stop offset="76%" stopColor="var(--emblem-ifrit-twilight)" />
            <stop offset="100%" stopColor="var(--emblem-ifrit-dark)" />
          </linearGradient>
          <linearGradient id={ifritFlareGrad} x1="44%" y1="50%" x2="78%" y2="42%">
            <stop offset="0%" stopColor="var(--emblem-phoenix-tip)" />
            <stop offset="45%" stopColor="var(--emblem-ifrit-flare)" />
            <stop offset="100%" stopColor="var(--emblem-ifrit-crimson)" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id={crystalGrad} x1="50%" y1="12%" x2="50%" y2="88%">
            <stop offset="0%" stopColor="var(--emblem-crystal-top)" />
            <stop offset="48%" stopColor="var(--emblem-crystal-mid)" />
            <stop offset="100%" stopColor="var(--emblem-crystal-edge)" />
          </linearGradient>
        </defs>

        {/* Soft atmospheric ember & volcanic twilight glow — open, unboxed */}
        <ellipse cx="215" cy="118" rx="195" ry="112" fill={`url(#${auraLeftGrad})`} />
        <ellipse cx="458" cy="166" rx="190" ry="108" fill={`url(#${auraRightGrad})`} />

        {/* Delicate Valisthean celestial astrolabe orbital arcs */}
        <g stroke="var(--astrolabe-ring)" fill="none">
          <circle cx="336" cy="142" r="126" strokeWidth="0.85" />
          <circle cx="336" cy="142" r="108" strokeWidth="0.65" strokeDasharray="3 5" />
          <path d="M52 248 A 330 330 0 0 1 624 38" strokeWidth="0.8" />
          <path d="M74 34 A 360 360 0 0 1 612 246" strokeWidth="0.65" opacity="0.7" />
          {/* Cardinal filigree ticks on astrolabe ring */}
          <line x1="336" y1="8" x2="336" y2="24" strokeWidth="1" stroke="var(--emblem-ring)" />
          <line x1="336" y1="260" x2="336" y2="274" strokeWidth="1" stroke="var(--emblem-ring)" />
          <polygon points="336,12 340,16 336,20 332,16" fill="var(--emblem-ring)" />
        </g>

        {/* ================================================================
            CENTRAL MOTHERCRYSTAL SPIRE & HERALDIC CLASH CREST
           ================================================================ */}
        <g opacity="0.92">
          {/* Outer antique-gold diamond frame around Mothercrystal */}
          <polygon
            points="336,34 388,142 336,246 284,142"
            fill="none"
            stroke="var(--emblem-ring)"
            strokeWidth="1.05"
            opacity="0.58"
          />
          <polygon
            points="336,48 378,142 336,232 294,142"
            fill="none"
            stroke="var(--emblem-ring)"
            strokeWidth="0.7"
            opacity="0.38"
          />
          {/* Main faceted Mothercrystal spire */}
          <polygon
            points="336,38 358,128 336,226 314,128"
            fill={`url(#${crystalGrad})`}
            opacity="0.72"
            stroke="var(--emblem-ring)"
            strokeWidth="1.1"
          />
          {/* Left bright crystal facet */}
          <polygon
            points="336,38 336,226 314,128"
            fill="var(--emblem-crystal-top)"
            opacity="0.36"
          />
          {/* Flanking crystalline shards */}
          <polygon
            points="304,88 318,136 306,174 294,132"
            fill={`url(#${crystalGrad})`}
            opacity="0.44"
          />
          <polygon
            points="368,94 378,136 364,178 354,138"
            fill={`url(#${crystalGrad})`}
            opacity="0.42"
          />
          {/* Central clash diamond spark */}
          <polygon
            points="336,120 347,138 336,156 325,138"
            fill="var(--emblem-phoenix-tip)"
            opacity="0.76"
          />
        </g>

        {/* ================================================================
            LEFT — PHOENIX (Golden-Ember Feathered Wing, Diving Crest & Tail)
            Sweeps high over upper-left behind "FINAL", diving toward center
           ================================================================ */}
        <g>
          {/* Trailing flame-plume tail sweeping down-left beneath "FINAL" */}
          <path
            d="M254 146 C230 182 222 216 250 248 C236 220 244 196 266 178 C256 208 264 238 298 262 C278 232 280 202 296 176 C294 206 306 232 338 250 C318 220 314 192 316 164 Z"
            fill={`url(#${phoenixPlumeGrad})`}
          />
          <path
            d="M242 154 C214 186 200 220 218 250 C212 222 222 198 242 178 Z"
            fill={`url(#${phoenixPlumeGrad})`}
            opacity="0.72"
          />

          {/* Main sweeping arched Phoenix Wing (upper-left to mid-left) */}
          <path
            d="M294 94 C264 58 238 24 198 18 C156 12 114 38 94 78 C78 110 78 152 104 192 C114 208 130 222 148 232 C126 206 112 178 112 146 C118 172 132 194 154 210 C138 182 132 154 138 128 C146 154 162 176 184 190 C168 164 164 138 174 114 C186 138 202 154 224 164 C212 140 212 116 228 100 C248 116 266 124 294 128 Z"
            fill={`url(#${phoenixGrad})`}
          />

          {/* Secondary layered golden pinion feathers (fine engraved Amano-inspired arcs) */}
          <path
            d="M254 62 C226 36 188 28 152 44 C122 58 100 90 96 128 C108 98 128 74 156 62 C186 50 216 54 244 74 Z"
            fill="var(--emblem-phoenix-tip)"
            opacity="0.65"
          />
          <path
            d="M232 82 C202 64 166 64 138 84 C118 98 106 124 108 154 C118 128 134 106 158 94 C184 82 210 82 232 94 Z"
            fill="var(--emblem-phoenix-tip)"
            opacity="0.48"
          />
          {/* Wing-tip crimson pinion barbs */}
          <path
            d="M96 126 C88 160 98 196 126 224 C108 194 104 164 110 134 Z"
            fill="var(--emblem-phoenix-ember)"
            opacity="0.82"
          />
          <path
            d="M124 118 C116 150 124 182 148 208 C134 180 130 152 136 126 Z"
            fill="var(--emblem-phoenix-ember)"
            opacity="0.72"
          />

          {/* Phoenix Crowned Head & Crest diving downward-right toward Ifrit */}
          <path
            d="M242 74 C258 58 278 44 294 26 C292 44 282 58 272 68 C286 58 302 52 314 48 C302 62 292 74 286 86 C300 94 314 108 324 126 C310 120 298 116 286 116 C294 126 300 136 304 148 C288 138 276 126 266 112 C254 104 244 92 242 74 Z"
            fill={`url(#${phoenixGrad})`}
            stroke="var(--emblem-phoenix-tip)"
            strokeWidth="0.7"
          />
          {/* Phoenix fierce eye glint */}
          <polygon points="292,100 299,104 293,107 288,103" fill="var(--emblem-phoenix-tip)" />
        </g>

        {/* ================================================================
            RIGHT — IFRIT (Jagged Volcanic Horns, Flame Wing & Curving Tail)
            Surges upward-left from lower-right behind "FANTASY XVI"
           ================================================================ */}
        <g>
          {/* Main surging volcanic body & jagged flame-ridge wing */}
          <path
            d="M342 152 C362 144 384 148 408 162 C432 174 456 178 480 172 C494 192 510 214 534 232 C516 244 502 256 490 268 C474 252 456 236 436 226 C446 244 452 256 454 268 C430 250 406 238 380 232 C356 226 334 214 322 194 C314 180 322 162 342 152 Z"
            fill={`url(#${ifritGrad})`}
          />

          {/* Jagged volcanic flame-back spines surging along Ifrit's shoulder */}
          <path
            d="M388 158 L412 132 L416 156 L444 138 L442 164 L472 152 L462 178 L420 182 Z"
            fill={`url(#${ifritGrad})`}
          />

          {/* Ifrit's iconic barbed volcanic tail curling dramatically upward-right */}
          <path
            d="M474 186 C514 176 548 152 558 118 C566 90 554 64 528 50 C542 68 544 92 534 114 C522 138 498 154 466 164 Z"
            fill={`url(#${ifritGrad})`}
          />
          {/* Jagged tail barbs along outer curve */}
          <path
            d="M554 128 L572 118 L556 112 L570 96 L552 94 L560 76 L544 80"
            fill="var(--emblem-ifrit-crimson)"
            opacity="0.88"
          />

          {/* Ifrit Roaring Head & Sweeping Curved Volcanic Horns lunging at Phoenix */}
          <path
            d="M326 158 C338 142 356 136 376 142 C394 146 412 142 432 126 C420 144 406 156 390 162 C412 160 434 152 454 138 C436 162 414 174 388 178 C368 182 346 184 328 174 Z"
            fill={`url(#${ifritGrad})`}
            stroke="var(--emblem-ifrit-flare)"
            strokeWidth="0.75"
          />
          {/* Twin curved obsidian-crimson infernal horns sweeping upward */}
          <path
            d="M362 142 C384 124 412 106 436 86 C424 108 408 126 388 142 Z"
            fill="var(--emblem-ifrit-crimson)"
          />
          <path
            d="M376 148 C402 134 432 122 462 108 C444 126 420 140 394 152 Z"
            fill="var(--emblem-ifrit-flare)"
            opacity="0.86"
          />

          {/* Glowing volcanic magma veins & roaring ember jaws */}
          <path
            d="M332 162 C354 154 380 160 404 176 C428 192 456 204 486 208"
            stroke={`url(#${ifritFlareGrad})`}
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M352 178 C378 182 404 196 428 216"
            stroke="var(--emblem-ifrit-flare)"
            strokeWidth="1.15"
            strokeLinecap="round"
            opacity="0.8"
            fill="none"
          />
          {/* Ifrit molten eye spark */}
          <polygon points="348,151 355,154 349,157 344,154" fill="var(--emblem-phoenix-tip)" />
        </g>

        {/* Fine floating Valisthean ember sparks (top-left & clash core) */}
        <g fill="var(--emblem-phoenix-gold)">
          <polygon points="84,48 87,51 84,54 81,51" opacity="0.85" />
          <polygon points="124,26 126.5,28.5 124,31 121.5,28.5" opacity="0.7" />
          <polygon points="66,94 68.5,96.5 66,99 63.5,96.5" opacity="0.65" />
          <polygon points="318,72 321,75 318,78 315,75" opacity="0.8" />
          <polygon points="362,64 364.5,66.5 362,69 359.5,66.5" opacity="0.65" />
          <polygon points="586,92 589,95 586,98 583,95" opacity="0.75" fill="var(--emblem-ifrit-flare)" />
          <polygon points="552,188 554.5,190.5 552,193 549.5,190.5" opacity="0.7" fill="var(--emblem-ifrit-crimson)" />
          <polygon points="168,236 170.5,238.5 168,241 165.5,238.5" opacity="0.6" />
        </g>
      </svg>
    );
  }

  // Crest / Compact Heraldic Emblem (Masthead & Mobile Drawer)
  const resolvedSize = variant === 'compact' ? Math.min(size, 30) : size;
  return (
    <svg
      width={resolvedSize}
      height={resolvedSize}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={phoenixGrad} x1="12%" y1="10%" x2="48%" y2="85%">
          <stop offset="0%" stopColor="var(--emblem-phoenix-tip)" />
          <stop offset="50%" stopColor="var(--emblem-phoenix-gold)" />
          <stop offset="100%" stopColor="var(--emblem-phoenix-ember)" />
        </linearGradient>
        <linearGradient id={ifritGrad} x1="52%" y1="14%" x2="88%" y2="88%">
          <stop offset="0%" stopColor="var(--emblem-ifrit-flare)" />
          <stop offset="52%" stopColor="var(--emblem-ifrit-crimson)" />
          <stop offset="100%" stopColor="var(--emblem-ifrit-twilight)" />
        </linearGradient>
        <linearGradient id={crystalGrad} x1="50%" y1="10%" x2="50%" y2="90%">
          <stop offset="0%" stopColor="var(--emblem-crystal-top)" />
          <stop offset="52%" stopColor="var(--emblem-crystal-mid)" />
          <stop offset="100%" stopColor="var(--emblem-crystal-edge)" />
        </linearGradient>
      </defs>

      {/* Outer Valisthean Heraldic Diamond-Shield Frame */}
      <path
        d="M32 3 L57 14 L54 43 L32 61 L10 43 L7 14 Z"
        fill="var(--bg-surface)"
        stroke="var(--emblem-ring)"
        strokeWidth="1.9"
      />
      <path
        d="M32 7.5 L52.5 16.5 L50 40.5 L32 56.5 L14 40.5 L11.5 16.5 Z"
        fill="var(--bg-inset)"
        stroke="var(--folio-inner-rule)"
        strokeWidth="1"
      />
      {/* Delicate Astrolabe Ring */}
      <circle
        cx="32"
        cy="32"
        r="19"
        stroke="var(--astrolabe-ring)"
        strokeWidth="0.9"
      />

      {/* Left: Phoenix Feathered Golden-Ember Wing */}
      <path
        d="M29.5 47 C21 43 15 35 14.5 23 C14 16 18 12 24 12.5 C20.5 16 20 20 22 24 C20 21 19 26 22.5 31 C20.5 30 22 36 27 40 L29.5 24 Z"
        fill={`url(#${phoenixGrad})`}
      />
      <path
        d="M28 19 C24 15 19.5 15 17 19 C19.5 18 22.5 19 25 22 Z"
        fill="var(--emblem-phoenix-tip)"
        opacity="0.82"
      />

      {/* Right: Ifrit Jagged Volcanic Horn & Flame Wing */}
      <path
        d="M34.5 47 C43 43 49 35 49.5 23 C50 16 46 12 40 12.5 C43.5 16 44 20 42 24 L47 20 L43.5 30 L48 31 C45.5 36.5 41 40.5 34.5 43 Z"
        fill={`url(#${ifritGrad})`}
      />
      <path
        d="M36 21 C40 16.5 44.5 15.5 47.5 18.5 C44.5 18.5 41 20 38 24 Z"
        fill="var(--emblem-ifrit-flare)"
        opacity="0.9"
      />

      {/* Central Faceted Mothercrystal Spire */}
      <polygon
        points="32,11 36.8,30 32,52 27.2,30"
        fill={`url(#${crystalGrad})`}
        stroke="var(--emblem-ring)"
        strokeWidth="0.9"
      />
      <polygon
        points="32,11 32,52 27.2,30"
        fill="var(--emblem-crystal-top)"
        opacity="0.4"
      />
      <polygon
        points="32,26 35,30 32,34 29,30"
        fill="var(--emblem-phoenix-tip)"
      />
    </svg>
  );
});

interface ValistheaTitleLockupProps {
  subtitle?: string;
  editionNote?: string;
}

/**
 * Open, unboxed asymmetric Valisthean title-screen lockup:
 * Sculpted FINAL FANTASY XVI Cinzel capitals physically overlap and intersect
 * the opposing Phoenix (golden-ember) & Ifrit (volcanic crimson) artwork
 * with FFXVI's signature razor-sharp baseline rule. Zero enclosing box/card.
 */
export const ValistheaTitleLockup = memo(function ValistheaTitleLockup({
  subtitle = 'Harpocrates’ Thousand Tomes · Complete 100% Grimoire',
  editionNote = 'Base Game · Echoes of the Fallen · The Rising Tide · NG+ Final Fantasy Mode',
}: ValistheaTitleLockupProps) {
  return (
    <div className="xvi-title-stage space-y-2">
      {/* Open emblem + overlapping FINAL FANTASY XVI sculpted Cinzel capitals */}
      <div className="grid items-center">
        <div className="xvi-title-art pointer-events-none col-start-1 row-start-1 mx-auto w-full max-w-[540px] lg:mx-0">
          <GameEmblem variant="lockup" />
        </div>

        <div className="col-start-1 row-start-1 z-10 mx-auto w-full max-w-[580px] px-2 text-center sm:px-4 lg:mx-0 lg:pl-2 lg:text-left">
          <p
            aria-label="Final Fantasy XVI"
            className="xvi-title-wordmark whitespace-nowrap font-crest text-[1.35rem] font-bold uppercase leading-[1.05] tracking-[0.11em] text-[var(--text-primary)] sm:text-[2.05rem] md:text-[2.3rem] md:tracking-[0.13em] xl:text-[2.55rem]"
          >
            FINAL FANTASY{' '}
            <span className="text-[var(--accent-gold-strong)]">XVI</span>
          </p>
          {/* FFXVI's iconic crisp full-width baseline rule beneath the letters */}
          <div aria-hidden="true" className="xvi-title-rule mt-2" />
        </div>
      </div>

      {/* Subtitle & edition ledger cleanly below artwork on unoccluded ground */}
      <div className="mx-auto max-w-[580px] px-2 text-center sm:px-4 lg:mx-0 lg:pl-2 lg:text-left">
        <p className="font-crest text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent-gold-strong)]">
          {subtitle}
        </p>
        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
          {editionNote}
        </p>
      </div>
    </div>
  );
});
