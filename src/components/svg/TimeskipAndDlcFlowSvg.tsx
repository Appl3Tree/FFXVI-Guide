import { memo, useId } from 'react';

export const TimeskipAndDlcFlowSvg = memo(function TimeskipAndDlcFlowSvg() {
  const titleId = useId();
  const descId = useId();

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Scrollable Valisthea Timeskip, DLC, and NG+ Progression Schematic"
      className="overflow-x-auto rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3"
    >
      <svg
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        viewBox="0 0 1160 272"
        className="block h-auto min-w-[760px] w-full"
      >
        <title id={titleId}>
          Valisthea Complete Edition Progression, Pre-Timeskip Cutoff & DLC Flow Schematic
        </title>
        <desc id={descId}>
          Chronological flow from Prologue and Act I (18 expiring Pre-Timeskip Side Quests) into Main Quest 26 The Crystals Curse 5-Year Timeskip cutoff, followed by Acts II and III (58 Side Quests, 32 Hunts, 7 Base Chronoliths, 22 Base Curiosities), Main Quest 67 Back to Their Origin unlocking Echoes of the Fallen and The Rising Tide, and Clear Save unlocking the 9th Eikon, Kairos Gate, and NG+ Final Fantasy Mode (Level 110, Ultima Weapon, Original Sin).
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
            VALISTHEA PROGRESSION, PRE-TIMESKIP CUTOFF &amp; COMPLETE EDITION UNLOCK FLOW
          </text>

          {/* Box 1: Prologue & Act I */}
          <rect x="16" y="40" width="260" height="128" rx="2" fill="var(--bg-surface)" stroke="var(--accent-ember-strong)" strokeWidth="2" />
          <rect x="16" y="40" width="260" height="28" fill="var(--accent-ember)" />
          <text x="146" y="58" textAnchor="middle" fill="var(--accent-ember-ink)" fontFamily="Cinzel, Georgia, serif" fontSize="11" fontWeight="700">
            ACT I · PRE-TIMESKIP (#1–#25)
          </text>
          <text x="28" y="88" fill="var(--text-primary)" fontFamily="EB Garamond, Georgia, serif" fontSize="13" fontWeight="700">
            HARD CUTOFF BEFORE #26
          </text>
          <text x="28" y="108" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12.5">
            • All 18 Pre-Timeskip Side Quests
          </text>
          <text x="28" y="126" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12.5">
            • 6 Hideaway, 5 Rosaria, 7 Sanbreque
          </text>
          <text x="28" y="148" fill="var(--accent-ember-strong)" fontFamily="EB Garamond, Georgia, serif" fontSize="12" fontWeight="600">
            Expire at #26 The Crystals’ Curse
          </text>

          {/* Arrow 1->2 */}
          <line x1="276" y1="104" x2="296" y2="104" stroke="var(--accent-gold)" strokeWidth="2" />
          <polygon points="296,99 306,104 296,109" fill="var(--accent-gold)" />

          {/* Box 2: Acts II & III */}
          <rect x="308" y="40" width="272" height="128" rx="2" fill="var(--bg-surface)" stroke="var(--border-gilded)" strokeWidth="1.6" />
          <rect x="308" y="40" width="272" height="28" fill="var(--bg-elevated)" />
          <text x="444" y="58" textAnchor="middle" fill="var(--accent-gold-strong)" fontFamily="Cinzel, Georgia, serif" fontSize="11" fontWeight="700">
            ACTS II–III · POST-TIMESKIP (#27–#67)
          </text>
          <text x="320" y="88" fill="var(--text-primary)" fontFamily="EB Garamond, Georgia, serif" fontSize="13" fontWeight="700">
            No Quest Cutoffs (Watch Sell Traps)
          </text>
          <text x="320" y="108" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12.5">
            • 58 Side Quests · 32 Marks · 7 Trials
          </text>
          <text x="320" y="126" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12.5">
            • 22 Curiosities · 2,850 Renown Cap
          </text>
          <text x="320" y="148" fill="var(--accent-gold-strong)" fontFamily="EB Garamond, Georgia, serif" fontSize="12" fontWeight="600">
            Forge Gotterdammerung FIRST (3 Ori.)
          </text>

          {/* Arrow 2->3 */}
          <line x1="580" y1="104" x2="600" y2="104" stroke="var(--accent-gold)" strokeWidth="2" />
          <polygon points="600,99 610,104 600,109" fill="var(--accent-gold)" />

          {/* Box 3: DLC Gate (#67 Back to Their Origin) */}
          <rect x="612" y="40" width="268" height="128" rx="2" fill="var(--bg-surface)" stroke="var(--accent-aether)" strokeWidth="1.8" />
          <rect x="612" y="40" width="268" height="28" fill="var(--accent-aether)" />
          <text x="746" y="58" textAnchor="middle" fill="var(--accent-aether-ink)" fontFamily="Cinzel, Georgia, serif" fontSize="11" fontWeight="700">
            #67 ORIGIN GATE · EXPANSIONS
          </text>
          <text x="624" y="88" fill="var(--text-primary)" fontFamily="EB Garamond, Georgia, serif" fontSize="13" fontWeight="700">
            Req: Where There’s a Will + Priceless
          </text>
          <text x="624" y="108" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12.5">
            • Echoes: 6 Fallen Bits + Omega Weapon
          </text>
          <text x="624" y="126" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12.5">
            • Rising Tide: 11 Quests + 8th Trial
          </text>
          <text x="624" y="148" fill="var(--accent-aether-strong)" fontFamily="EB Garamond, Georgia, serif" fontSize="12" fontWeight="600">
            Lv. Cap: 50 → 55 (Echoes) → 60 (Tide)
          </text>

          {/* Arrow 3->4 */}
          <line x1="880" y1="104" x2="900" y2="104" stroke="var(--accent-gold)" strokeWidth="2" />
          <polygon points="900,99 910,104 900,109" fill="var(--accent-gold)" />

          {/* Box 4: Clear Save & NG+ FF Mode */}
          <rect x="912" y="40" width="232" height="128" rx="2" fill="var(--bg-surface)" stroke="var(--accent-gold)" strokeWidth="2" />
          <rect x="912" y="40" width="232" height="28" fill="var(--accent-gold)" />
          <text x="1028" y="58" textAnchor="middle" fill="var(--accent-gold-ink)" fontFamily="Cinzel, Georgia, serif" fontSize="11" fontWeight="700">
            CLEAR SAVE &amp; NG+ FF MODE
          </text>
          <text x="924" y="88" fill="var(--text-primary)" fontFamily="EB Garamond, Georgia, serif" fontSize="13" fontWeight="700">
            Lv. 110 · Kairos Gate · 69/69
          </text>
          <text x="924" y="108" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12.5">
            • Arete Stone: 9th Eikon &amp; Kairos
          </text>
          <text x="924" y="126" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12.5">
            • +1 Relics &amp; Ultima Weapon
          </text>
          <text x="924" y="148" fill="var(--accent-gold-strong)" fontFamily="EB Garamond, Georgia, serif" fontSize="12" fontWeight="600">
            Original Sin (750 ATK / 750 STG)
          </text>

          {/* Bottom Anti-Trap Bar */}
          <rect x="16" y="186" width="554" height="70" rx="2" fill="var(--bg-surface)" stroke="var(--border-control)" strokeWidth="1.3" />
          <text x="30" y="208" fill="var(--accent-gold-strong)" fontFamily="Cinzel, Georgia, serif" fontSize="11" fontWeight="700">
            STAGE REPLAY &amp; CHARON SAFETY NET
          </text>
          <text x="30" y="228" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12.5">
            Missed stage coffers (incl. all 6 Sagespire Fallen Bits) stay recoverable via Stage Replay.
          </text>
          <text x="30" y="246" fill="var(--text-muted)" fontFamily="EB Garamond, Georgia, serif" fontSize="12">
            Orchestrion Rolls from closed town shops automatically move to Charon’s Toll.
          </text>

          <rect x="586" y="186" width="558" height="70" rx="2" fill="var(--accent-ember-soft)" stroke="var(--accent-ember-strong)" strokeWidth="1.4" />
          <text x="600" y="208" fill="var(--accent-ember-strong)" fontFamily="Cinzel, Georgia, serif" fontSize="11" fontWeight="700">
            FATAL SELL TRAPS — NEVER SELL UNIQUE FORGE ITEMS
          </text>
          <text x="600" y="228" fill="var(--text-primary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12.5">
            Keep Ragnarok, Orichalcum (6 Base / 8 w/ Tide), Darksteel (2), Primitive Battlehorn (1),
          </text>
          <text x="600" y="246" fill="var(--text-secondary)" fontFamily="EB Garamond, Georgia, serif" fontSize="12">
            Fallen Enforcer, Omega Nodule, all Eikon Swords, Utterance of Creation &amp; Opportunity.
          </text>
        </g>
      </svg>
    </div>
  );
});
