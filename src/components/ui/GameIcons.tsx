import { memo } from 'react';

export interface GameIconProps {
  className?: string;
  size?: number;
}

/* =========================================================================
   VALISTHEAN HERALDIC FILIGREE & MENU CHROME GLYPHS
   Inspired directly by FFXVI's in-game Journal / Gear & Eikons / System UI
   ========================================================================= */

/** Interlaced Valisthean diamond knotwork flourish seen beside in-game menu headings. */
export const ValistheaKnotGlyph = memo(function ValistheaKnotGlyph({
  className = 'h-4 w-7 shrink-0',
}: GameIconProps) {
  return (
    <svg viewBox="0 0 36 18" fill="none" aria-hidden="true" className={className}>
      <path
        d="M2 9 L9 4 L15 9 L9 14 Z"
        stroke="var(--accent-gold)"
        strokeWidth="1.25"
      />
      <path
        d="M11 9 L19 2.5 L27 9 L19 15.5 Z"
        stroke="var(--accent-gold-strong)"
        strokeWidth="1.35"
      />
      <path
        d="M15.5 9 L19 6 L22.5 9 L19 12 Z"
        fill="var(--accent-ember)"
        stroke="var(--accent-gold-strong)"
        strokeWidth="0.9"
      />
      <path
        d="M25 9 L30 5.5 L34 9 L30 12.5 Z"
        stroke="var(--accent-gold)"
        strokeWidth="1.1"
      />
      <line x1="0" y1="9" x2="3.5" y2="9" stroke="var(--border-gilded)" strokeWidth="1" />
      <line x1="32.5" y1="9" x2="36" y2="9" stroke="var(--border-gilded)" strokeWidth="1" />
    </svg>
  );
});

/** Stamped Rosarian crimson wax-seal alert crest for Point of No Return & Crafting Traps. */
export const WaxSealAlertIcon = memo(function WaxSealAlertIcon({
  className = 'h-5 w-5 shrink-0',
}: GameIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 2 L15 4 L18.5 3.8 L19.5 7.2 L22 10 L20.5 13.5 L21.2 17 L17.8 18.5 L15.5 21.5 L12 20.5 L8.5 21.5 L6.2 18.5 L2.8 17 L3.5 13.5 L2 10 L4.5 7.2 L5.5 3.8 L9 4 Z"
        fill="var(--accent-ember-soft)"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="6.8" stroke="currentColor" strokeWidth="1" opacity="0.65" />
      <polygon points="12,6.8 13.3,12.5 12,14 10.7,12.5" fill="currentColor" />
      <polygon points="12,15.5 13.2,16.8 12,18.1 10.8,16.8" fill="currentColor" />
    </svg>
  );
});

/* =========================================================================
   FFXVI-NATIVE HERALDIC NAV & SECTION ICONS
   ========================================================================= */

/** Harpocrates' Active-Time-Lore illuminated tome with Mothercrystal clasp & ribbon. */
export const ActiveTimeLoreTomeIcon = memo(function ActiveTimeLoreTomeIcon({
  className = 'h-4 w-4 shrink-0',
}: GameIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M3 5.5 C6 4.2 9.5 4.4 12 6.5 C14.5 4.4 18 4.2 21 5.5 V18.5 C18 17.3 14.5 17.5 12 19.5 C9.5 17.5 6 17.3 3 18.5 Z"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
      <line x1="12" y1="6.5" x2="12" y2="19.5" stroke="currentColor" strokeWidth="1.35" />
      <path d="M5.8 9.2 H9.6 M5.8 12.2 H9.4 M14.4 9.2 H18.2 M14.4 12.2 H18" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" opacity="0.78" />
      <polygon points="12,2.2 14,4.2 12,6.2 10,4.2" fill="currentColor" />
      <path d="M15.2 18.2 V22 L16.8 20.6 L18.4 22 V17.9" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
});

/** Ornate Valisthean World-Map astrolabe compass rose. */
export const ValistheaCompassIcon = memo(function ValistheaCompassIcon({
  className = 'h-4 w-4 shrink-0',
}: GameIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="12" cy="12" r="6.3" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 2.5" opacity="0.7" />
      <polygon points="12,2.5 13.9,10.1 21.5,12 13.9,13.9 12,21.5 10.1,13.9 2.5,12 10.1,10.1" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
      <polygon points="12,5 13.3,12 12,13.5 10.7,12" fill="currentColor" />
      <circle cx="12" cy="12" r="1.4" fill="var(--bg-surface)" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
});

/** FFXVI's elongated kite-shield quest marker with heraldic knotwork (from Journal/Map UI). */
export const RosarianQuestShieldIcon = memo(function RosarianQuestShieldIcon({
  className = 'h-4 w-4 shrink-0',
}: GameIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 2.5 L19 5.5 V13.5 C19 17.2 15.8 19.8 12 21.8 C8.2 19.8 5 17.2 5 13.5 V5.5 Z"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
      <path
        d="M12 5.4 L16.2 7.2 V13 C16.2 15.5 14.3 17.4 12 18.8 C9.7 17.4 7.8 15.5 7.8 13 V7.2 Z"
        stroke="currentColor"
        strokeWidth="0.95"
        opacity="0.65"
      />
      <polygon points="12,7.5 13.2,12.5 12,14 10.8,12.5" fill="currentColor" />
      <polygon points="12,15 13.1,16.1 12,17.2 10.9,16.1" fill="currentColor" />
    </svg>
  );
});

/** Nektar's Hunt Board wax-seal horned beast skull. */
export const HuntBoardSkullSealIcon = memo(function HuntBoardSkullSealIcon({
  className = 'h-4 w-4 shrink-0',
}: GameIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      {/* Notched wax-seal medallion disc */}
      <path
        d="M12 1.8 L14.8 3.2 L18 3 L19.2 6 L21.8 8.4 L20.8 11.8 L21.8 15.2 L19.2 17.6 L18 20.6 L14.8 20.4 L12 22 L9.2 20.4 L6 20.6 L4.8 17.6 L2.2 15.2 L3.2 11.8 L2.2 8.4 L4.8 6 L6 3 L9.2 3.2 Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
        opacity="0.72"
      />
      {/* Sweeping beast horns */}
      <path
        d="M8.5 9.8 C6.2 9.1 5.2 7.4 5.8 5.6 C7 6.8 8.3 7.5 9.8 7.8 M15.5 9.8 C17.8 9.1 18.8 7.4 18.2 5.6 C17 6.8 15.7 7.5 14.2 7.8"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Beast skull cranium & jaw */}
      <path
        d="M8.4 9.5 C8.4 7.7 9.9 6.8 12 6.8 C14.1 6.8 15.6 7.7 15.6 9.5 L15.1 13.8 L13.8 15.5 V17.8 L12 18.8 L10.2 17.8 V15.5 L8.9 13.8 Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      {/* Fierce angled eye sockets & nasal slit */}
      <polygon points="9.6,11.2 11.2,12 9.9,12.9" fill="currentColor" />
      <polygon points="14.4,11.2 12.8,12 14.1,12.9" fill="currentColor" />
      <polygon points="12,13.4 12.7,14.8 11.3,14.8" fill="currentColor" />
    </svg>
  );
});

/** Carved ancient Fallen Chronolith monolith obelisk with glowing diamond Eikon core. */
export const ChronolithObeliskIcon = memo(function ChronolithObeliskIcon({
  className = 'h-4 w-4 shrink-0',
}: GameIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      {/* Obelisk monolith spire */}
      <path
        d="M12 2 L16 6.5 L15 19 H9 L8 6.5 Z"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
      {/* Stepped stone plinth */}
      <path d="M5.5 21.5 H18.5 M7 19 H17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      {/* Carved runes & glowing diamond Eikon core */}
      <polygon points="12,7.2 14.2,11 12,14.8 9.8,11" fill="currentColor" />
      <line x1="12" y1="15.8" x2="12" y2="18.4" stroke="currentColor" strokeWidth="1.2" />
      {/* Floating outer Fallen ring arcs */}
      <path d="M4.2 10.5 A 8.2 8.2 0 0 1 6.2 6.2 M19.8 10.5 A 8.2 8.2 0 0 0 17.8 6.2" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" opacity="0.72" />
    </svg>
  );
});

/** Heraldic Wall of Memories shield-plaque relic crest. */
export const WallOfMemoriesCrestIcon = memo(function WallOfMemoriesCrestIcon({
  className = 'h-4 w-4 shrink-0',
}: GameIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      {/* Arch-topped display plaque frame */}
      <path
        d="M4.5 6.5 C4.5 4.2 8 2.8 12 2.8 C16 2.8 19.5 4.2 19.5 6.5 V18.5 L12 21.5 L4.5 18.5 Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Recessed inner heraldic medallion */}
      <polygon
        points="12,6.2 16.2,11.2 12,16.2 7.8,11.2"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <polygon points="12,8.8 13.8,11.2 12,13.6 10.2,11.2" fill="currentColor" />
      {/* Corner brass mounting pins */}
      <circle cx="7.2" cy="6.8" r="0.9" fill="currentColor" />
      <circle cx="16.8" cy="6.8" r="0.9" fill="currentColor" />
      <line x1="8.5" y1="18.2" x2="15.5" y2="18.2" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
    </svg>
  );
});

/** Bestiary & Eikon Codex icon: Valisthean greatsword behind diamond Eikon sigil shield. */
export const BestiaryEikonCrestIcon = memo(function BestiaryEikonCrestIcon({
  className = 'h-4 w-4 shrink-0',
}: GameIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      {/* Crossed twin greatswords */}
      <path
        d="M4.5 4.5 L19.5 19.5 M19.5 4.5 L4.5 19.5"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
      {/* Sword crossguards */}
      <path d="M5.5 15.5 L8.5 18.5 M18.5 15.5 L15.5 18.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      {/* Central diamond Eikon sigil */}
      <polygon
        points="12,5.5 17.2,12 12,18.5 6.8,12"
        fill="var(--bg-surface)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <polygon points="12,8.5 14.5,12 12,15.5 9.5,12" fill="currentColor" />
    </svg>
  );
});

/** Blackthorne's Forge anvil with tempered Valisthean greatsword. */
export const BlackthorneAnvilSwordIcon = memo(function BlackthorneAnvilSwordIcon({
  className = 'h-4 w-4 shrink-0',
}: GameIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      {/* Upright tempered greatsword */}
      <path
        d="M12 2.2 L13.8 5.2 V13.5 H10.2 V5.2 Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <line x1="8.2" y1="11.5" x2="15.8" y2="11.5" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" />
      {/* Blackthorne's heavy iron anvil */}
      <path
        d="M3 14.2 H19.5 L21 15.8 C19.4 17.5 17.5 18 15.8 18 L17.2 21 H6.8 L8.2 18 H5.5 L3 15.8 Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Forge sparks */}
      <polygon points="5.5,7.2 6.5,8.2 5.5,9.2 4.5,8.2" fill="currentColor" />
      <polygon points="18.6,6.4 19.6,7.4 18.6,8.4 17.6,7.4" fill="currentColor" />
    </svg>
  );
});

/** Brass-capped Orchestrion music cylinder scroll. */
export const OrchestrionRollIcon = memo(function OrchestrionRollIcon({
  className = 'h-4 w-4 shrink-0',
}: GameIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <rect x="4" y="6.5" width="16" height="11" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <line x1="7.5" y1="6.5" x2="7.5" y2="17.5" stroke="currentColor" strokeWidth="1.35" />
      <line x1="16.5" y1="6.5" x2="16.5" y2="17.5" stroke="currentColor" strokeWidth="1.35" />
      <line x1="2" y1="12" x2="4" y2="12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="20" y1="12" x2="22" y2="12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="10.4" cy="13.8" r="1.3" fill="currentColor" />
      <path d="M11.6 13.8 V9.2 L14.5 8.5 V12.6" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="13.5" cy="12.8" r="1.15" fill="currentColor" />
    </svg>
  );
});

/** Gilded Patron's Whisper / Trophy heraldic crown seal. */
export const PatronRenownSealIcon = memo(function PatronRenownSealIcon({
  className = 'h-4 w-4 shrink-0',
}: GameIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="9.2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="6.8" stroke="currentColor" strokeWidth="0.9" opacity="0.65" />
      <path
        d="M7.5 14.8 L6.8 9.8 L10 11.8 L12 8.2 L14 11.8 L17.2 9.8 L16.5 14.8 Z"
        fill="currentColor"
      />
      <line x1="8" y1="16.4" x2="16" y2="16.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
});

/** Arete Stone / 20-Circle Kairos Gate concentric portal sigil. */
export const KairosGateSigilIcon = memo(function KairosGateSigilIcon({
  className = 'h-4 w-4 shrink-0',
}: GameIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="9.2" stroke="currentColor" strokeWidth="1.45" />
      <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="1.15" strokeDasharray="3 2" />
      <polygon points="12,4.5 16.5,12 12,19.5 7.5,12" stroke="currentColor" strokeWidth="1.3" />
      <polygon points="12,9 14,12 12,15 10,12" fill="currentColor" />
    </svg>
  );
});

/* =========================================================================
   8 ICONIC EIKON SIGIL MEDALLIONS (+ IFRIT, ULTIMA & VEILED DLC SEAL)
   Diamond-rotated heraldic enamel medallions modeled directly on FFXVI's
   in-game Gear & Eikons / Abilities menu sigils.
   ========================================================================= */

interface MedallionFrameProps {
  bg: string;
  rim: string;
  ink: string;
  size: number;
  className?: string;
  children: React.ReactNode;
}

function EikonMedallionFrame({
  bg,
  rim,
  ink,
  size,
  className = '',
  children,
}: MedallionFrameProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {/* Outer beveled diamond medallion */}
      <polygon
        points="20,2 38,20 20,38 2,20"
        fill={bg}
        stroke={rim}
        strokeWidth="1.8"
        strokeLinejoin="miter"
      />
      {/* Inner hairline filigree lozenge */}
      <polygon
        points="20,5.2 34.8,20 20,34.8 5.2,20"
        fill="none"
        stroke={ink}
        strokeWidth="0.75"
        opacity="0.48"
      />
      {/* Cardinal corner rivet ticks */}
      <circle cx="20" cy="4.2" r="0.9" fill={ink} opacity="0.75" />
      <circle cx="35.8" cy="20" r="0.9" fill={ink} opacity="0.75" />
      <circle cx="20" cy="35.8" r="0.9" fill={ink} opacity="0.75" />
      <circle cx="4.2" cy="20" r="0.9" fill={ink} opacity="0.75" />
      <g color={ink}>{children}</g>
    </svg>
  );
}

/** 1. Phoenix — Fire: Crimson-gold twin feathered wing arcs & solar flame ring. */
export const EikonPhoenixIcon = memo(function EikonPhoenixIcon({
  size = 34,
  className = '',
}: GameIconProps) {
  return (
    <EikonMedallionFrame
      bg="var(--eikon-phoenix-bg)"
      rim="var(--eikon-phoenix-rim)"
      ink="var(--eikon-phoenix-ink)"
      size={size}
      className={className}
    >
      <circle cx="20" cy="21" r="6.2" stroke="currentColor" strokeWidth="1.35" opacity="0.82" />
      <path
        d="M20 9.5 C22.5 13 24 15.5 23 19.5 C25.5 17 28 15 29.5 12.5 C29.5 18 27 22.8 22.5 25.5 L20 30 L17.5 25.5 C13 22.8 10.5 18 10.5 12.5 C12 15 14.5 17 17 19.5 C16 15.5 17.5 13 20 9.5 Z"
        fill="currentColor"
      />
      <circle cx="20" cy="20.5" r="2.2" fill="var(--eikon-phoenix-bg)" />
    </EikonMedallionFrame>
  );
});

/** 2. Garuda — Wind: Emerald-jade ascending wind-talon chevron & twin crescent plumes. */
export const EikonGarudaIcon = memo(function EikonGarudaIcon({
  size = 34,
  className = '',
}: GameIconProps) {
  return (
    <EikonMedallionFrame
      bg="var(--eikon-garuda-bg)"
      rim="var(--eikon-garuda-rim)"
      ink="var(--eikon-garuda-ink)"
      size={size}
      className={className}
    >
      <path
        d="M11 23.5 C11.5 16.5 15.5 11.5 20 10 C24.5 11.5 28.5 16.5 29 23.5 C26.2 19.2 23.4 16.8 20 15.8 C16.6 16.8 13.8 19.2 11 23.5 Z"
        fill="currentColor"
      />
      <path
        d="M13.5 27 C15.8 23.2 17.8 21.2 20 20.4 C22.2 21.2 24.2 23.2 26.5 27"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <polygon points="20,17.2 22.2,23.5 20,29.5 17.8,23.5" fill="currentColor" />
    </EikonMedallionFrame>
  );
});

/** 3. Ramuh — Lightning: Amethyst Judgment staff finial & crackling thunder bolt. */
export const EikonRamuhIcon = memo(function EikonRamuhIcon({
  size = 34,
  className = '',
}: GameIconProps) {
  return (
    <EikonMedallionFrame
      bg="var(--eikon-ramuh-bg)"
      rim="var(--eikon-ramuh-rim)"
      ink="var(--eikon-ramuh-ink)"
      size={size}
      className={className}
    >
      <polygon
        points="22.2,9 14.5,20.2 19.4,20.2 17.2,31 25.8,18.6 20.8,18.6"
        fill="currentColor"
      />
      <path
        d="M11.5 16.5 C10.5 19.2 10.8 21.8 12.4 24 M28.5 16.5 C29.5 19.2 29.2 21.8 27.6 24"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.82"
      />
    </EikonMedallionFrame>
  );
});

/** 4. Titan — Earth: Burnished ochre-amber mountain monolith & twin earthen pillars. */
export const EikonTitanIcon = memo(function EikonTitanIcon({
  size = 34,
  className = '',
}: GameIconProps) {
  return (
    <EikonMedallionFrame
      bg="var(--eikon-titan-bg)"
      rim="var(--eikon-titan-rim)"
      ink="var(--eikon-titan-ink)"
      size={size}
      className={className}
    >
      <polygon points="20,9.5 28.5,24.5 11.5,24.5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="miter" />
      <polygon points="20,13.5 24.8,24.5 15.2,24.5" fill="currentColor" />
      <path d="M12 27.2 H28 M15 29.8 H25" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
    </EikonMedallionFrame>
  );
});

/** 5. Bahamut — Light: Radiant pale-gold Megaflare halo & soaring draconic wings. */
export const EikonBahamutIcon = memo(function EikonBahamutIcon({
  size = 34,
  className = '',
}: GameIconProps) {
  return (
    <EikonMedallionFrame
      bg="var(--eikon-bahamut-bg)"
      rim="var(--eikon-bahamut-rim)"
      ink="var(--eikon-bahamut-ink)"
      size={size}
      className={className}
    >
      <circle cx="20" cy="18.5" r="4.8" stroke="currentColor" strokeWidth="1.3" />
      <path
        d="M20 9 L21.6 15.2 L29.5 13.5 L24.5 20 L28 24.5 L21.8 22.8 L20 30.5 L18.2 22.8 L12 24.5 L15.5 20 L10.5 13.5 L18.4 15.2 Z"
        fill="currentColor"
      />
      <circle cx="20" cy="19.2" r="2" fill="var(--eikon-bahamut-bg)" />
    </EikonMedallionFrame>
  );
});

/** 6. Shiva — Ice: Glacial sapphire six-pointed permafrost crystal star & ice crown. */
export const EikonShivaIcon = memo(function EikonShivaIcon({
  size = 34,
  className = '',
}: GameIconProps) {
  return (
    <EikonMedallionFrame
      bg="var(--eikon-shiva-bg)"
      rim="var(--eikon-shiva-rim)"
      ink="var(--eikon-shiva-ink)"
      size={size}
      className={className}
    >
      <path
        d="M20 9 V31 M10.5 14.5 L29.5 25.5 M29.5 14.5 L10.5 25.5"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
      <path
        d="M17.5 11.8 L20 14 L22.5 11.8 M17.5 28.2 L20 26 L22.5 28.2"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon
        points="20,15.5 24,20 20,24.5 16,20"
        fill="var(--eikon-shiva-bg)"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <circle cx="20" cy="20" r="1.4" fill="currentColor" />
    </EikonMedallionFrame>
  );
});

/** 7. Odin — Darkness: Abyssal steel-indigo Zantetsuken vertical blade & horned crescent. */
export const EikonOdinIcon = memo(function EikonOdinIcon({
  size = 34,
  className = '',
}: GameIconProps) {
  return (
    <EikonMedallionFrame
      bg="var(--eikon-odin-bg)"
      rim="var(--eikon-odin-rim)"
      ink="var(--eikon-odin-ink)"
      size={size}
      className={className}
    >
      {/* Horned Sleipnir crescent */}
      <path
        d="M11.5 15 C11.8 21.2 15.2 25 20 25 C24.8 25 28.2 21.2 28.5 15 C26.2 19 23.4 21 20 21 C16.6 21 13.8 19 11.5 15 Z"
        fill="currentColor"
      />
      {/* Vertical Zantetsuken greatsword */}
      <polygon points="20,8.2 21.8,14 21.2,27.5 20,31.2 18.8,27.5 18.2,14" fill="currentColor" />
      <line x1="15.2" y1="26.5" x2="24.8" y2="26.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </EikonMedallionFrame>
  );
});

/** 8. Leviathan — Water: Cerulean-teal coiling tidal wave & crested serpent spiral. */
export const EikonLeviathanIcon = memo(function EikonLeviathanIcon({
  size = 34,
  className = '',
}: GameIconProps) {
  return (
    <EikonMedallionFrame
      bg="var(--eikon-leviathan-bg)"
      rim="var(--eikon-leviathan-rim)"
      ink="var(--eikon-leviathan-ink)"
      size={size}
      className={className}
    >
      <path
        d="M11 24 C11 16.2 15.2 11 21.8 11 C26 11 28.8 13.8 28.8 17.4 C28.8 20.6 26.2 22.8 23.2 22.8 C20.6 22.8 19 21.2 19 19 C19 17.2 20.4 16 22 16"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M11.5 26.2 C15 24.4 18 27.6 21.5 26.2 C24.5 25 26.8 26.8 28.8 25.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
      <polygon points="15.5,12.5 18,10.5 17.5,14" fill="currentColor" />
    </EikonMedallionFrame>
  );
});

/** Bonus Eikon 9: Ifrit — Core/Flame: Obsidian-crimson twin jagged volcanic horns & flame core. */
export const EikonIfritIcon = memo(function EikonIfritIcon({
  size = 34,
  className = '',
}: GameIconProps) {
  return (
    <EikonMedallionFrame
      bg="var(--eikon-ifrit-bg)"
      rim="var(--eikon-ifrit-rim)"
      ink="var(--eikon-ifrit-ink)"
      size={size}
      className={className}
    >
      <path
        d="M13 11.5 C10.5 16 11.5 21.5 15.5 24.8 L14 19.5 C15.8 21.5 17.6 22.6 20 22.8 C22.4 22.6 24.2 21.5 26 19.5 L24.5 24.8 C28.5 21.5 29.5 16 27 11.5 C26.2 15.2 23.8 17.8 20 18.2 C16.2 17.8 13.8 15.2 13 11.5 Z"
        fill="currentColor"
      />
      <polygon points="20,13.2 23.2,22.2 20,30.2 16.8,22.2" fill="currentColor" />
      <polygon points="20,19.2 21.5,22.5 20,25.8 18.5,22.5" fill="var(--eikon-ifrit-bg)" />
    </EikonMedallionFrame>
  );
});

/** Bonus Eikon 10: Ultima — Aether: Divine pale-violet six-winged halo rings & star. */
export const EikonUltimaIcon = memo(function EikonUltimaIcon({
  size = 34,
  className = '',
}: GameIconProps) {
  return (
    <EikonMedallionFrame
      bg="var(--eikon-ultima-bg)"
      rim="var(--eikon-ultima-rim)"
      ink="var(--eikon-ultima-ink)"
      size={size}
      className={className}
    >
      <circle cx="20" cy="20" r="7.5" stroke="currentColor" strokeWidth="1.2" opacity="0.78" />
      <path
        d="M20 9 L22 17.5 L30.5 20 L22 22.5 L20 31 L18 22.5 L9.5 20 L18 17.5 Z"
        fill="currentColor"
      />
      <circle cx="20" cy="20" r="2.2" fill="var(--eikon-ultima-bg)" />
    </EikonMedallionFrame>
  );
});

/** Spoiler-safe veiled Eikon diamond seal (used when DLC/late-game Eikon names are masked). */
export const EikonVeiledSealIcon = memo(function EikonVeiledSealIcon({
  size = 34,
  className = '',
}: GameIconProps) {
  return (
    <EikonMedallionFrame
      bg="var(--bg-elevated)"
      rim="var(--border-gilded)"
      ink="var(--accent-gold-strong)"
      size={size}
      className={className}
    >
      <polygon points="20,11.5 26.5,20 20,28.5 13.5,20" stroke="currentColor" strokeWidth="1.35" />
      <polygon points="20,15.8 23.2,20 20,24.2 16.8,20" fill="currentColor" opacity="0.85" />
    </EikonMedallionFrame>
  );
});

export const CORE_EIGHT_EIKONS = [
  { id: 'phoenix', name: 'Phoenix', isDlc: false },
  { id: 'garuda', name: 'Garuda', isDlc: false },
  { id: 'ramuh', name: 'Ramuh', isDlc: false },
  { id: 'titan', name: 'Titan', isDlc: false },
  { id: 'bahamut', name: 'Bahamut', isDlc: false },
  { id: 'shiva', name: 'Shiva', isDlc: false },
  { id: 'odin', name: 'Odin', isDlc: false },
  { id: 'leviathan', name: 'Leviathan', isDlc: true },
] as const;

interface EikonSigilMedallionProps {
  eikon: string;
  size?: number;
  spoilerMasked?: boolean;
  className?: string;
}

/** Unified resolver rendering the matching FFXVI diamond Eikon Sigil Medallion. */
export const EikonSigilMedallion = memo(function EikonSigilMedallion({
  eikon,
  size = 36,
  spoilerMasked = false,
  className = '',
}: EikonSigilMedallionProps) {
  if (spoilerMasked) {
    return <EikonVeiledSealIcon size={size} className={className} />;
  }
  const key = eikon.toLowerCase();
  if (key.includes('phoenix')) return <EikonPhoenixIcon size={size} className={className} />;
  if (key.includes('garuda')) return <EikonGarudaIcon size={size} className={className} />;
  if (key.includes('ramuh')) return <EikonRamuhIcon size={size} className={className} />;
  if (key.includes('titan')) return <EikonTitanIcon size={size} className={className} />;
  if (key.includes('bahamut')) return <EikonBahamutIcon size={size} className={className} />;
  if (key.includes('shiva')) return <EikonShivaIcon size={size} className={className} />;
  if (key.includes('odin')) return <EikonOdinIcon size={size} className={className} />;
  if (key.includes('leviathan') || key.includes('water')) {
    return <EikonLeviathanIcon size={size} className={className} />;
  }
  if (key.includes('ifrit') || key.includes('infernal')) {
    return <EikonIfritIcon size={size} className={className} />;
  }
  if (key.includes('ultima')) return <EikonUltimaIcon size={size} className={className} />;
  return <EikonVeiledSealIcon size={size} className={className} />;
});
