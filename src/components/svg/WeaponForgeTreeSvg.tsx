import { memo, useId } from 'react';

export const WeaponForgeTreeSvg = memo(function WeaponForgeTreeSvg() {
  const titleId = useId();
  const descId = useId();

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Scrollable Gotterdammerung, Omega Weapon, Ultima Weapon, and Original Sin Forge Tree"
      className="overflow-x-auto rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3"
    >
      <svg
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        viewBox="0 0 1160 288"
        className="block h-auto min-w-[760px] w-full"
      >
        <title id={titleId}>
          Blackthorne’s Ultimate Weapon Forge Tree (Base, DLCs &amp; NG+ Final Fantasy Mode)
        </title>
        <desc id={descId}>
          Complete crafting lineage from Blacksmiths Blues I–IV Ragnarok into Gotterdammerung (375/375; 625/625 Reforged), combined in NG+ Final Fantasy Mode with Utterance of Creation and the 7-sword Eikon Reforged chain (Stormcry to Everdark Reforged) to forge Ultima Weapon (700/700), and upgraded with Rising Tide Tidestrike Reforged, Flawless Water Shard, and Kairos Gate Opportunity into Original Sin (750/750), alongside Echoes of the Fallen Omega Weapon (410/410; 700/700 Reforged).
        </desc>

        <g aria-hidden="true">
          <text
            x="18"
            y="24"
            fill="var(--accent-gold-strong)"
            fontFamily="Cinzel, Georgia, serif"
            fontSize="12.5"
            fontWeight="700"
            letterSpacing="1.2"
          >
            BLACKTHORNE’S ULTIMATE WEAPON LINEAGE (BASE → ECHOES → NG+ FF MODE → RISING TIDE)
          </text>

          {/* Node 1: Ragnarok + Hunt Mats -> Gotterdammerung */}
          <rect x="16" y="40" width="272" height="134" rx="2" fill="var(--bg-surface)" stroke="var(--border-gilded)" strokeWidth="1.6" />
          <rect x="16" y="40" width="272" height="26" fill="var(--bg-elevated)" />
          <text x="152" y="57" textAnchor="middle" fill="var(--accent-gold-strong)" fontFamily="Cinzel, Georgia, serif" fontSize="10.8" fontWeight="700">
            GOTTERDAMMERUNG (375 / NG+ 625)
          </text>
          <text x="28" y="84" fill="var(--text-primary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12.5" fontWeight="700">
            Blacksmith’s Blues I–IV Draft:
          </text>
          <text x="28" y="103" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12">
            • 1× Ragnarok (Blacksmith’s Blues IV)
          </text>
          <text x="28" y="121" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12">
            • 3× Orichalcum (S-rank hunts or quests)
          </text>
          <text x="28" y="139" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12">
            • 2× Darksteel (Thanatos + Prince of Death)
          </text>
          <text x="28" y="158" fill="var(--accent-ember-strong)" fontFamily="EB Garamond, Georgia, serif" fontSize="12" fontWeight="600">
            • 1× Primitive Battlehorn (Gobermouch)
          </text>

          {/* Node 2: 7-Sword Eikon Reforged Chain */}
          <rect x="308" y="40" width="274" height="134" rx="2" fill="var(--bg-surface)" stroke="var(--border-control)" strokeWidth="1.5" />
          <rect x="308" y="40" width="274" height="26" fill="var(--bg-elevated)" />
          <text x="445" y="57" textAnchor="middle" fill="var(--text-primary)" fontFamily="Cinzel, Georgia, serif" fontSize="10.8" fontWeight="700">
            7-EIKON REFORGED CHAIN (NG+)
          </text>
          <text x="320" y="84" fill="var(--text-primary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12.5" fontWeight="700">
            Sequential Flawless Shards:
          </text>
          <text x="320" y="103" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12">
            1. Stormcry → 2. Flametongue → 3. Levinbolt
          </text>
          <text x="320" y="121" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12">
            4. Grindstone → 5. Brightburn → 6. Icebrand
          </text>
          <text x="320" y="139" fill="var(--accent-aether-strong)" fontFamily="EB Garamond, Georgia, serif" fontSize="12" fontWeight="600">
            7. Everdark Reforged (565 / 565)
          </text>
          <text x="320" y="158" fill="var(--text-muted)" fontFamily="EB Garamond, Georgia, serif" fontSize="12">
            + 1× Utterance of Creation (NG+ start)
          </text>

          {/* Arrow -> Ultima Weapon */}
          <line x1="582" y1="107" x2="604" y2="107" stroke="var(--accent-gold)" strokeWidth="2" />
          <polygon points="604,102 614,107 604,112" fill="var(--accent-gold)" />

          {/* Node 3: Ultima Weapon */}
          <rect x="616" y="40" width="246" height="134" rx="2" fill="var(--bg-surface)" stroke="var(--accent-aether)" strokeWidth="2" />
          <rect x="616" y="40" width="246" height="26" fill="var(--accent-aether)" />
          <text x="739" y="57" textAnchor="middle" fill="var(--accent-aether-ink)" fontFamily="Cinzel, Georgia, serif" fontSize="10.8" fontWeight="700">
            ULTIMA WEAPON (700 / 700)
          </text>
          <text x="628" y="84" fill="var(--text-primary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12.5" fontWeight="700">
            NG+ Final Fantasy Mode Only:
          </text>
          <text x="628" y="103" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12">
            • Gotterdammerung Reforged
          </text>
          <text x="628" y="121" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12">
            • Everdark Reforged
          </text>
          <text x="628" y="139" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12">
            • Utterance of Creation
          </text>
          <text x="628" y="158" fill="var(--accent-gold-strong)" fontFamily="EB Garamond, Georgia, serif" fontSize="12" fontWeight="600">
            Best Base NG+ Sword (Ties Omega)
          </text>

          {/* Arrow -> Original Sin */}
          <line x1="862" y1="107" x2="884" y2="107" stroke="var(--accent-gold)" strokeWidth="2" />
          <polygon points="884,102 894,107 884,112" fill="var(--accent-gold)" />

          {/* Node 4: Original Sin */}
          <rect x="896" y="40" width="248" height="134" rx="2" fill="var(--bg-surface)" stroke="var(--accent-gold)" strokeWidth="2.2" />
          <rect x="896" y="40" width="248" height="26" fill="var(--accent-gold)" />
          <text x="1020" y="57" textAnchor="middle" fill="var(--accent-gold-ink)" fontFamily="Cinzel, Georgia, serif" fontSize="10.8" fontWeight="700">
            ORIGINAL SIN (750 / 750)
          </text>
          <text x="908" y="84" fill="var(--text-primary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12.5" fontWeight="700">
            Strongest Sword (The Rising Tide):
          </text>
          <text x="908" y="103" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12">
            • 1× Ultima Weapon
          </text>
          <text x="908" y="121" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12">
            • 1× Tidestrike Reforged
          </text>
          <text x="908" y="139" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12">
            • 1× Flawless Water Shard
          </text>
          <text x="908" y="158" fill="var(--accent-ember-strong)" fontFamily="EB Garamond, Georgia, serif" fontSize="12" fontWeight="600">
            • 1× Opportunity (Kairos Gate Circle 20)
          </text>

          {/* Bottom Strip: DLC Parallel Weapons */}
          <rect x="16" y="192" width="554" height="80" rx="2" fill="var(--bg-surface)" stroke="var(--border-control)" strokeWidth="1.4" />
          <text x="30" y="214" fill="var(--accent-aether-strong)" fontFamily="Cinzel, Georgia, serif" fontSize="10.8" fontWeight="700">
            OMEGA WEAPON — ECHOES OF THE FALLEN (410 / 410 · NG+ 700 / 700)
          </text>
          <text x="30" y="235" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12">
            Recipe: Fallen Enforcer + Living Tissue + Aqueous Humours + Omega Nodule.
          </text>
          <text x="30" y="255" fill="var(--accent-ember-strong)" fontFamily="EB Garamond, Georgia, serif" fontSize="12" fontWeight="600">
            Unlocks “My Reward Is with Me” trophy — never sell Sagespire boss drops.
          </text>

          <rect x="586" y="192" width="558" height="80" rx="2" fill="var(--bg-surface)" stroke="var(--border-control)" strokeWidth="1.4" />
          <text x="600" y="214" fill="var(--accent-gold-strong)" fontFamily="Cinzel, Georgia, serif" fontSize="10.8" fontWeight="700">
            TONBERRY KNIFE — RISING TIDE STAGGER KING (350/700 · NG+ 500/1,000)
          </text>
          <text x="600" y="235" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12">
            Recipe: Notched Tang + Aqueous Membrane + 2× Orichalcum + 2× Fool’s Gold.
          </text>
          <text x="600" y="255" fill="var(--text-muted)" fontFamily="EB Garamond, Georgia, serif" fontSize="12">
            Orichalcum budget: 6 Base (+2 Mysidia = 8). Always forge Gotterdammerung first.
          </text>
        </g>
      </svg>
    </div>
  );
});
