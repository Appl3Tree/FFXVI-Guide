import type { RecoveryStatus, StoryActMeta } from '../types/guide';
import type { ValidCutoffId } from '../lib/storage';

// Lightweight summary counts — ZERO imports of heavy datasets for fast Hub/Shell chunking.
export const BESTIARY_TOTAL_COUNT = 32;
export const HUNT_TOTAL_COUNT = 32;
export const CHRONOLITH_TOTAL_COUNT = 8;
export const CURIOSITY_TOTAL_COUNT = 25;
export const ORCHESTRION_TOTAL_COUNT = 77;
export const TROPHY_TOTAL_COUNT = 69;

export interface PrimerSection {
  id: 'combat' | 'timeskip' | 'crafting' | 'ngPlus';
  label: string;
  headline: string;
  summary: string;
  bullets: string[];
  warning?: string;
}

export const VALISTHEA_PRIMER_GUIDE: Record<
  'combat' | 'timeskip' | 'crafting' | 'ngPlus',
  PrimerSection
> = {
  combat: {
    id: 'combat',
    label: 'Combat & Stagger (No Elements)',
    headline: 'Will Gauge, 50% Deadly Takedown & 2.0x Stagger Mastery',
    summary:
      'Final Fantasy XVI has ZERO elemental damage weaknesses or resistances — fire spells never deal extra damage to ice foes. Every encounter revolves around breaking the yellow Will Gauge, pulling 50% Partial Staggers with Garuda, and multiplying stagger burst.',
    bullets: [
      '50% Partial Stagger: The moment an enemy’s Will Gauge hits halfway, yank them down with Garuda’s Deadly Embrace (Deadly Takedown) for a long free setup window.',
      'Stagger Multiplier: Full Stagger ramps damage up to 1.5x (or 2.0x with Echoes of the Fallen’s Assailment Bit!). Open every stagger with Shiva’s Diamond Dust to cap the multiplier almost instantly.',
      'High-Value Counters: Heatwave (-66% CD on projectiles), Rook’s Gambit (-50% CD on evade), Raging Fists (-50% CD on block), Titanic Block (Limit Break gain), and Cold Snap Permafrost (boss freeze) shred Will Gauges safely.',
      'Timely Rings (Evasion, Focus, Strikes, Healing, Assistance) NEVER disable ANY of the 69 Trophies / Achievements, including Final Fantasy Mode!',
    ],
    warning:
      'Never waste cooldowns right before scripted boss HP phase transitions (e.g., Odin or Omega Phase 2 Pantokrator) — build Lv. 5 Zantetsuken with Lightning Rod + Dancing Steel and unleash everything inside real stagger windows.',
  },
  timeskip: {
    id: 'timeskip',
    label: 'Pre-Timeskip & Stage Replay',
    headline: 'The #26 Pivotal Moment (18 Expiring Quests) & Arete Stone Safety Net',
    summary:
      'Exactly ONE Point of No Return exists in Final Fantasy XVI: departing for Drake’s Head in Main Quest #26 The Crystals’ Curse triggers a five-year timeskip that permanently locks 18 early side quests.',
    bullets: [
      'All 18 Pre-Timeskip Quests (6 Old Hideaway + 5 Rosaria + 7 Sanbreque) expire permanently after #26 The Crystals’ Curse — clear sq-01 through sq-18 beforehand for a complete 87/87 Quest Log.',
      'Zero Trophy Panic: None of those 18 expiring quests grant Renown, Wall of Memories Curiosities, Orchestrion Rolls, or Trophies.',
      'Zero Missable Shop Rolls: Whenever a regional town closes mid-story (Lostwing, Eastpool, Moore, Amber), its Orchestrion Roll automatically migrates to Charon’s Toll in The Hideaway.',
      'Arete Stone Stage Replay lets you revisit completed story dungeons anytime for missed chests, Fallen Bits, AP farming, or Medals of Valor.',
    ],
    warning:
      'To unlock BOTH DLCs (Echoes of the Fallen & The Rising Tide), you MUST reach #67 Back to Their Origin AND complete both Where There’s a Will (req. Phoenix, Heal Thyself) and Priceless (req. Where There’s a Will + reading ‘Concern for Jill’).',
  },
  crafting: {
    id: 'crafting',
    label: 'Crafting Traps & Orichalcum',
    headline: 'Protect Unique Materials, Ragnarok & the 7-Sword Eikon Chain',
    summary:
      'A handful of legendary crafting materials and swords exist in strictly limited quantities per playthrough — selling even one can lock Gotterdammerung, Omega Weapon, Ultima Weapon, or Original Sin until another full run.',
    bullets: [
      'NEVER SELL: Ragnarok (1/run), Darksteel (2/run — Thanatos & Prince of Death), Primitive Battlehorn (1/run — Gobermouch), Electrum (1/run — Severian), or ANY Eikon sword (Stormcry through Everdark + Tidestrike).',
      'Orichalcum Budget: 6 in Base Game (4 S-Rank Marks: Atlas, Svarog, Gorgimera, Behemoth King + 2 Side Quests: Duty Undying II, Under New Management II) + 2 in Rising Tide (Reign of Pain, Lost in the Woods) = 8 total. Forge Gotterdammerung (3×) BEFORE Tonberry Knife (2×) or Ouroboros armor (2×)!',
      'Echoes of the Fallen Trap: Keep Fallen Enforcer, Omega Nodule, Living Tissue, and Aqueous Humours — upgrading Fallen armor consumes 2 of each, leaving exact counts for Omega Weapon.',
      'Rising Tide Trap: Tonberry King’s Notched Tang (2×) and Thalaos’s Aqueous Membrane (2×) split 1/1 between Tonberry Knife and Eludium Armor with zero surplus.',
    ],
    warning:
      'Only sell items whose in-game description explicitly reads "Valuable. Can be traded for Gil." (Gil Bugs, Black Blood, Goblin Coins, Empty Shards, Amber, Fallen Enigmas, Silver/Gold Pennings, Rhema).',
  },
  ngPlus: {
    id: 'ngPlus',
    label: 'NG+ Final Fantasy Mode',
    headline: 'Lv. 110 Scaling, +1 Accessory Fusion, Ultima Weapon & Original Sin',
    summary:
      'Loading your Clear Save into New Game+ Final Fantasy Mode raises the level cap to 110 (with DLC), remixes dungeon encounters, hides QTE button icons behind screen colors, and unlocks the strongest weapons and accessories.',
    bullets: [
      'Pre-NG+ Checklist: Claim Genji Gloves (2,365 Renown), The Pull of Darkness (#66), Shiva’s Kiss, Bahamut’s Mercy, all 7+1 Chronolith rings, and buy The Wages of Warcraft + On Fortune and the Heavens BEFORE starting NG+ so you can fuse +1 copies!',
      'Color-Coded Cinematic QTEs: FF Mode hides button glyphs — Blue flash = Strike (Attack), Red flash = Evasion (Dodge), Orange flash = Clash (Mash Attack).',
      'Ultima Weapon (700/700): Requires Utterance of Creation (auto on NG+ start) + Gotterdammerung Reforged + Everdark Reforged (requires reforging ALL 7 Eikon swords sequentially!).',
      'Original Sin (750/750): Combines Ultima Weapon + Tidestrike Reforged + Opportunity (FF Mode Kairos Gate Circle 20) + Flawless Water Shard (FF Mode Leviathan).',
    ],
    warning:
      'Patch 1.31 Masterclass Trophy Fix: If Masterclass fails to pop after mastering all 118,400 Base AP abilities with DLC installed, Hold Touch Pad ("Forget all upgrades") then press L3 ("Learn all recommended abilities")!',
  },
};

export interface CutoffWatchItem {
  id: ValidCutoffId;
  act: number;
  stepId: string;
  title: string;
  cutoffPoint: string;
  summary: string;
  recoveryStatus: RecoveryStatus;
  recoveryNote: string;
}

// Synced 1:1 (exact IDs and order) with src/lib/storage.ts VALID_CUTOFF_IDS
export const CRITICAL_CUTOFF_WATCHLIST: CutoffWatchItem[] = [
  {
    id: 'cutoff-pre-timeskip-18',
    act: 2,
    stepId: 'act2-07',
    title: 'All 18 Pre-Timeskip Expiring Quests',
    cutoffPoint: 'Before departing for Drake’s Head (#26 The Crystals’ Curse)',
    summary: 'All 18 early quests (6 Old Hideaway + 5 Rosaria + 7 Sanbreque) vanish permanently after #26 (0 Renown/Trophies lost, required for 87/87 Quest Log).',
    recoveryStatus: 'permanent',
    recoveryNote: 'Permanent — Gone Forever on this playthrough once #26 completes.',
  },
  {
    id: 'cutoff-ragnarok-darksteel',
    act: 4,
    stepId: 'act4-07',
    title: 'Never Sell Ragnarok, Darksteel (2) or Primitive Battlehorn (1)',
    cutoffPoint: 'Throughout Act III (#62–#67 Gotterdammerung Forge)',
    summary: 'Ragnarok (Blacksmith’s Blues IV), Darksteel (Thanatos & Prince of Death), and Primitive Battlehorn (Gobermouch) have zero spares per run.',
    recoveryStatus: 'permanent-crafting-run',
    recoveryNote: 'Permanent per run if sold — requires a new playthrough / NG+ to re-earn.',
  },
  {
    id: 'cutoff-orichalcum-priority',
    act: 4,
    stepId: 'act4-07',
    title: 'Orichalcum Crafting Order (6 Base / 8 w/ Rising Tide)',
    cutoffPoint: 'Before crafting Ouroboros Armor or Tonberry Knife',
    summary: 'Forge Gotterdammerung (3× Orichalcum) FIRST before spending Orichalcum on Ouroboros/Sons (2×) or Tonberry Knife (2×).',
    recoveryStatus: 'permanent-crafting-run',
    recoveryNote: 'Permanent per run if misspent — craft Gotterdammerung first or wait for NG+.',
  },
  {
    id: 'cutoff-ng-plus-accessories',
    act: 4,
    stepId: 'act4-08',
    title: 'Grab All Unique 1/Run Accessories Before Starting NG+',
    cutoffPoint: 'Before creating Clear Save -> New Game+ Final Fantasy Mode',
    summary: 'Collect Genji Gloves, Pull of Darkness, Shiva’s Kiss, Bahamut’s Mercy, all Chronolith rings, and Wages of Warcraft so you can fuse +1 in NG+.',
    recoveryStatus: 'permanent-crafting-run',
    recoveryNote: 'Permanent per run for +1 fusion — missing a first-run copy requires a third run.',
  },
  {
    id: 'cutoff-sagespire-mats',
    act: 5,
    stepId: 'act5-04',
    title: 'Keep Fallen Enforcer & Sagespire Boss Materials',
    cutoffPoint: 'Echoes of the Fallen (Before reinforcing Fallen Armor)',
    summary: 'Reserve Fallen Enforcer, Omega Nodule (1), Living Tissue (1), and Aqueous Humours (1) for Omega Weapon before spending extras on Fallen +2 armor.',
    recoveryStatus: 'permanent-crafting-run',
    recoveryNote: 'Permanent per run if sold — zero surplus across Omega Weapon + Fallen +2 armor.',
  },
  {
    id: 'cutoff-dlc-prereqs',
    act: 4,
    stepId: 'act4-08',
    title: 'Mandatory DLC Unlock Gate (#67 + 2 Companion Chains)',
    cutoffPoint: 'At #67 Back to Their Origin (Base & again in NG+ FF Mode!)',
    summary: 'Complete Where There’s a Will (req. Phoenix, Heal Thyself) and Priceless (req. Where There’s a Will + ‘Concern for Jill’) to unlock BOTH DLCs.',
    recoveryStatus: 'recoverable-postgame',
    recoveryNote: 'Recoverable — clearable anytime on your Clear Save before or after Origin.',
  },
  {
    id: 'cutoff-eikon-chain-ngp',
    act: 7,
    stepId: 'act7-02',
    title: 'Sequential 7-Sword Eikon Reforged Chain & Tidestrike Reforged',
    cutoffPoint: 'Throughout NG+ Final Fantasy Mode (Ultima Weapon & Original Sin)',
    summary: 'Never sell or skip any Reforged Eikon sword (Stormcry -> ... -> Everdark Reforged) or Tidestrike Reforged needed for Ultima Weapon and Original Sin.',
    recoveryStatus: 'permanent-crafting-run',
    recoveryNote: 'Permanent per run if sold — requires another FF Mode playthrough to re-forge.',
  },
  {
    id: 'cutoff-kairos-no-save',
    act: 7,
    stepId: 'act7-03',
    title: 'Kairos Gate Zero Mid-Run Saves & All-S-Rank Circle 21 Rule',
    cutoffPoint: 'Entering Kairos Gate at the Hideaway Arete Stone',
    summary: 'All 20 Circles must be cleared in one sitting (no mid-run saves); FF Mode Circle 21 requires S-Rank on all 20 Circles without over-buying early ATK EP.',
    recoveryStatus: 'recoverable-postgame',
    recoveryNote: 'Recoverable — unlimited retries at the Arete Stone anytime on your Clear Save.',
  },
];

// Synced 1:1 with STORY_WALKTHROUGH in src/data/storyWalkthrough.ts
export const STORY_ACT_META: StoryActMeta[] = [
  {
    act: 1,
    actCode: 'Tome I · Prologue',
    shortLabel: 'Prologue',
    safeTitle: 'Prologue — Rosaria & Phoenix Gate',
    realTitle: 'Prologue — Rosaria & Phoenix Gate',
    realms: 'Rosaria (Rosalith, Stillwind, Phoenix Gate)',
    questSpan: 'Main Quests #1–#6',
    summary:
      'Master Precision Dodge, Magic Burst, and Will-Gauge fundamentals across Rosalith and Stillwind before the fateful night at Phoenix Gate (optional skip in NG+ FF Mode).',
    stepCount: 4,
    stepIds: ['act1-01', 'act1-02', 'act1-03', 'act1-04'],
    hasCutoff: false,
  },
  {
    act: 2,
    actCode: 'Tome II · Pre-Timeskip',
    shortLabel: 'Act I',
    safeTitle: 'Act I — The Branded Bearer & Drake’s Head',
    realTitle: 'Act I — Benedikta, Phoenix Gate Truth & Drake’s Head',
    realms: 'Old Hideaway, Rosaria & Sanbreque',
    questSpan: 'Main Quests #7–#26 (Cutoff)',
    summary:
      'Claim Garuda and Limit Break, collect early chest Orchestrion Rolls, sweep ALL 18 permanently expiring Pre-Timeskip Side Quests before #26 The Crystals’ Curse, and shatter Drake’s Head.',
    cutoffWarning:
      'HARD POINT OF NO RETURN BEFORE #26 THE CRYSTALS’ CURSE: Complete ALL 18 Pre-Timeskip Side Quests (sq-01 through sq-18) before departing for Drake’s Head!',
    stepCount: 8,
    stepIds: [
      'act2-01',
      'act2-02',
      'act2-03',
      'act2-04',
      'act2-05',
      'act2-06',
      'act2-07',
      'act2-08',
    ],
    hasCutoff: true,
  },
  {
    act: 3,
    actCode: 'Tome III · Post-Timeskip',
    shortLabel: 'Act II',
    safeTitle: 'Act II — New Hideaway, Iron Kingdom, Dhalmekia & Twinside',
    realTitle: 'Act II — New Hideaway, Titan Lost, Bahamut & Chronoliths',
    realms: 'The Hideaway, Rosaria, Iron Kingdom, Dhalmekia & Sanbreque',
    questSpan: 'Main Quests #27–#52',
    summary:
      'Unlock the Hunt Board, Ambrosia Chocobo, Patron’s Whisper Renown, and Blacksmith’s Blues; conquer Drake’s Breath, Drake’s Fang, and Twinside; unlock Chronolith Trials and S-Rank Marks Atlas & Svarog.',
    cutoffWarning:
      'CRAFTING TRAP GUARD: Never sell Electrum (Severian), Orichalcum (Atlas/Svarog), or any unique boss/mark crafting material!',
    stepCount: 9,
    stepIds: [
      'act3-01',
      'act3-02',
      'act3-03',
      'act3-04',
      'act3-05',
      'act3-06',
      'act3-07',
      'act3-08',
      'act3-09',
    ],
    hasCutoff: true,
  },
  {
    act: 4,
    actCode: 'Tome IV · Waloed & Origin',
    shortLabel: 'Act III',
    safeTitle: 'Act III — Ash, Origin & Base Endgame Sweep',
    realTitle: 'Act III — Shiva, Odin, Gotterdammerung, DLC Gate & Ultimalius',
    realms: 'Waloed, The Hideaway & Origin',
    questSpan: 'Main Quests #53–#68',
    summary:
      'Claim Shiva and Odin, sweep all 6 Signboards, 22 Base Curiosities, 32 Notorious Marks, and 2,850 Renown, forge Gotterdammerung, satisfy the #67 DLC prerequisites, and conquer Origin.',
    cutoffWarning:
      'ENDGAME & PRE-NG+ CHECKLIST: Forge Gotterdammerung BEFORE selling mats, unlock both DLCs via Where There’s a Will + Priceless, and collect every 1-per-run accessory before starting NG+!',
    stepCount: 9,
    stepIds: [
      'act4-01',
      'act4-02',
      'act4-03',
      'act4-04',
      'act4-05',
      'act4-06',
      'act4-07',
      'act4-08',
      'act4-09',
    ],
    hasCutoff: true,
  },
  {
    act: 5,
    actCode: 'Tome V · DLC 1',
    shortLabel: 'Echoes DLC',
    safeTitle: 'DLC 1 — Echoes of the Fallen (The Sagespire)',
    realTitle: 'DLC 1 — Echoes of the Fallen (Sagespire, Fallen Bits & Omega)',
    realms: 'Rosaria & The Sagespire',
    questSpan: 'Echoes of the Fallen (Lv. Cap 55 / 105)',
    summary:
      'Ascend The Sagespire, collect all 6 Fallen Bits (including the game-changing 2.0x Assailment Bit!), survive the tower’s guardian superboss, and forge the 410/410 Omega Weapon.',
    cutoffWarning:
      'SAGESPIRE FORGE GUARD: Never sell Fallen Enforcer, Living Tissue, Aqueous Humours, or Omega Nodule before crafting Omega Weapon!',
    stepCount: 4,
    stepIds: ['act5-01', 'act5-02', 'act5-03', 'act5-04'],
    hasCutoff: true,
  },
  {
    act: 6,
    actCode: 'Tome VI · DLC 2',
    shortLabel: 'Rising Tide',
    safeTitle: 'DLC 2 — The Rising Tide (Mysidia & The Surge)',
    realTitle: 'DLC 2 — The Rising Tide (Mysidia, Leviathan, 11 Quests & Ultima Eikon)',
    realms: 'Mysidia & The Hideaway',
    questSpan: 'The Rising Tide (Lv. Cap 60 / 110)',
    summary:
      'Explore Mysidia, clear all 11 regional quests, claim all 7 Reflections and Hand of Tethys Chronolith, defeat Timekeeper and the Lost Eikon of Water, forge Tonberry Knife, and unlock the 9th Eikon.',
    cutoffWarning:
      'SUPERSOAKER & MATERIAL GUARD: Supersoaker requires DEFEATING 3+ foes during one Quick Refill (♾️); reserve Tonberry King & Thalaos drops (zero surplus!) for Tonberry Knife + Eludium Armor!',
    stepCount: 4,
    stepIds: ['act6-01', 'act6-02', 'act6-03', 'act6-04'],
    hasCutoff: true,
  },
  {
    act: 7,
    actCode: 'Tome VII · NG+ & Kairos',
    shortLabel: 'NG+ & Kairos',
    safeTitle: 'NG+ Final Fantasy Mode, Kairos Gate & 100% Mastery',
    realTitle: 'NG+ Final Fantasy Mode, Ultima Weapon, Original Sin & The Shadow Within',
    realms: 'Global & Arete Stone (Kairos Gate)',
    questSpan: 'NG+ FF Mode (Lv. 110) + Kairos Gate 20–21 Circles',
    summary:
      'Conquer Final Fantasy Mode with +1 accessories, complete the 7-sword Eikon Reforged chain for Ultima Weapon (700/700), clear FF Kairos Gate for Original Sin (750/750) & Circle 21, and finish all 150,900 AP & 69 Trophies.',
    cutoffWarning:
      'FF MODE FORGE & KAIROS GUARD: Reforge every Eikon sword in sequence (Stormcry -> Everdark Reforged) + Tidestrike Reforged; Kairos Gate allows ZERO mid-run saves across 20 Circles!',
    stepCount: 4,
    stepIds: ['act7-01', 'act7-02', 'act7-03', 'act7-04'],
    hasCutoff: true,
  },
];
