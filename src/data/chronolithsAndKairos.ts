import type { ChronolithTrialEntry, MedalOfValorEntry } from '../types/guide';

export const CHRONOLITH_TRIALS: ChronolithTrialEntry[] = [
  {
    id: 'trial-01',
    number: 1,
    chronolithName: 'The Hand of Hyperion',
    trialName: 'Trial by Fire',
    eikon: 'Phoenix',
    realm: 'Rosaria',
    location: 'Southern dead-end clearing of The Greensheaves (north of Martha’s Rest)',
    finalBoss: 'Firebound Plague',
    rewardAccessory: 'The Favor of Fire (Flames of Rebirth)',
    rewardEffect: 'Flames of Rebirth damage +8% (+16% at +1 in NG+)',
    tips: 'Farm +12s time bonuses on every wave with Rising Flames airborne kills, Collateral Cyclone (2+ foes), and Heatwave Counters against ranged mages. Save Flames of Rebirth for staggered bosses (+15s) and to recover green HP regain since potions are disabled.',
    tags: ['base'],
  },
  {
    id: 'trial-02',
    number: 2,
    chronolithName: 'The Hand of Dione',
    trialName: 'Trial by Wind',
    eikon: 'Garuda',
    realm: 'Dhalmekia',
    location: 'Drakos Deep gorge (fastest route: southwest from Laetny’s Cleft via Abandoned Fishing Village)',
    finalBoss: 'Windbound Coeurl',
    rewardAccessory: 'The Will of Wind (Aerial Blast)',
    rewardEffect: 'Aerial Blast Will damage +12% (+24% at +1 in NG+)',
    tips: 'Stack +12s bonuses by mashing Full Gouge to max duration, launching with Wicked Wheel into 3 aerial hits, and landing Precision Rook’s Gambit counters. Always pull partially staggered heavy foes down with Deadly Takedown (+8s).',
    tags: ['base'],
  },
  {
    id: 'trial-03',
    number: 3,
    chronolithName: 'The Hand of Iapetus',
    trialName: 'Trial by Thunder',
    eikon: 'Ramuh',
    realm: 'Sanbreque',
    location: 'Northern hillside alcove of Norvent Valley (east of Lostwing)',
    finalBoss: 'Thunderbound Griffon',
    rewardAccessory: 'The Favor of Lightning (Judgment Bolt)',
    rewardEffect: 'Judgment Bolt damage +6% (+12% at +1 in NG+)',
    tips: 'Use Patch 1.31 Blind Justice (faster lock-on + detonate via Feat button) for +8s 4-target discharges, lure enemies into hitting Lightning Rod 3 times (+12s), and knock foes down before dropping Thunderstorm (+12s).',
    tags: ['base'],
  },
  {
    id: 'trial-04',
    number: 4,
    chronolithName: 'The Hand of Titan',
    trialName: 'Trial by Earth',
    eikon: 'Titan',
    realm: 'Dhalmekia',
    location: 'Northwestern ruin plateau of The Northern Velkroy Desert (northwest of Dalimil Inn)',
    finalBoss: 'Earthbound Giant',
    rewardAccessory: 'The Favor of Earth (Earthen Fury)',
    rewardEffect: 'Earthen Fury damage +7% (+14% at +1 in NG+)',
    tips: 'Release Windup and Upheaval strictly inside the red sweet spot (+12s each) and fish for Raging Fists counters (+12s) plus 3 Precision Titanic Blocks (+8s). Save Earthen Fury to cleave 2+ enemies simultaneously (+15s).',
    tags: ['base'],
  },
  {
    id: 'trial-05',
    number: 5,
    chronolithName: 'The Hand of Mimas',
    trialName: 'Trial by Light',
    eikon: 'Bahamut',
    realm: 'Sanbreque',
    location: 'Western cliffside ruins of Cape Orsiere (northwest of Northreach)',
    finalBoss: 'Lightbound Warlord',
    rewardAccessory: 'The Favor of Light (Gigaflare)',
    rewardEffect: 'Gigaflare damage +5% (+10% at +1 in NG+)',
    tips: 'Keep Satellite active constantly (+12s at 60 shots) — you can fire Satellite shots while charging Wings of Light! Trigger Megaflare Dodges to hit Lv. 4 fast (+8s), sweep Flare Breath for 120 hits (+12s), and detonate orange-glowing Impulse spheres.',
    tags: ['base'],
  },
  {
    id: 'trial-06',
    number: 6,
    chronolithName: 'The Hand of Rhea',
    trialName: 'Trial by Ice',
    eikon: 'Shiva',
    realm: 'Waloed',
    location: 'Western chasm inlet of The Angry Gap (east from Eistla or north/east from The Shadow Coast, beside Masamune)',
    finalBoss: 'Icebound Necrophobe',
    rewardAccessory: 'The Will of Ice (Diamond Dust)',
    rewardEffect: 'Diamond Dust Will damage +10% (+20% at +1 in NG+)',
    tips: 'Bait melee strikes into Cold Snap Permafrost (+8s), pull packs into Rime (+12s) with Mesmerize (+12s), release Ice Age in the red zone (+12s), and shatter frozen enemies (+8s) before nuking the boss Will Gauge with Diamond Dust.',
    tags: ['base'],
  },
  {
    id: 'trial-07',
    number: 7,
    chronolithName: 'The Hand of Enceladus',
    trialName: 'Trial by Darkness',
    eikon: 'Odin',
    realm: 'Waloed',
    location: 'The Badbach Conservatory offshoot in southeastern Vidargraes (head south from Vidargraes obelisk through Beldam Boughs)',
    finalBoss: 'Darkbound Chimera',
    rewardAccessory: 'The Will of Darkness (Dancing Steel)',
    rewardEffect: 'Dancing Steel Will damage +20% (+40% at +1 in NG+)',
    tips: 'Mash Gungnir and Heaven’s Cloud to max hits (+12s each) and weave Rift Slip cancels (+8s) into full-hit Dancing Steel (+15s) to unleash Lv. 5 Zantetsuken (+15s). Completing all 7 Base Chronoliths unlocks The Circle of Malius Curiosity on the Wall of Memories!',
    tags: ['base'],
  },
  {
    id: 'trial-08',
    number: 8,
    chronolithName: 'The Hand of Tethys',
    trialName: 'Trial by Water',
    eikon: 'Leviathan',
    realm: 'Mysidia',
    location: 'Languor Falls (southwest via Riversmeet -> Sunken Ruins after Roles of Honor)',
    finalBoss: 'Waterbound King',
    rewardAccessory: 'The Favor of Water (Tsunami)',
    rewardEffect: 'Tsunami damage +7% (+14% at +1 in NG+)',
    isDlc: true,
    tips: 'Open every wave with Abyssal Tear to charge Lv. 4 Vent (+12s), group foes with Cross Swell (+12s), spam Serpent’s Cry Tidal Torrent (+6s) and Deluge (+12s) to shred Will Gauges, and claim the Still Breathing DLC Trophy upon clearing.',
    tags: ['dlc'],
  },
];

export interface KairosGateGuide {
  unlockCondition: string;
  coreRules: string[];
  bossCircles: { circle: number; boss: string; reward: string }[];
  epAndBpStrategy: string[];
  timelyBoonsNote: string;
  circle21SecretBoss: {
    unlockCondition: string;
    bossName: string;
    spoilerSafeName: string;
    reward: string;
    strategyNote: string;
  };
}

export const KAIROS_GATE_GUIDE: KairosGateGuide = {
  unlockCondition:
    'Interact with the Arete Stone in The Hideaway on a Clear Save File after completing The Rising Tide DLC (also unlocks the 9th Equippable Eikon and the Deus Ex Trophy).',
  coreRules: [
    '20-Circle battle gauntlet (3 waves per standard circle; solo boss every 5th circle) with ZERO mid-run manual saves — exiting forfeits your active run.',
    'Clive’s Level, stats, and equipment are strictly fixed (Lv. 40 / 420 ATK in Action Mode; Lv. 80 / 785 ATK in Final Fantasy Mode) and normal Accessories + healing items are disabled.',
    'You MAY freely customize your Eikons and Mastered Abilities between every Circle.',
    'First-time Circle rewards include 4× Eludium (Circles 1, 6, 11, 16 — required for Eludium Belt & Eludium Wristlets), 8 Creator Accessories (Circles 2, 4, 7, 9, 12, 14, 17, 19), 7 Radiant Eikon weapon skins, Emblem of the Dark Season (Circle 20), and Opportunity (FF Mode Circle 20 — mandatory for Original Sin!).',
  ],
  bossCircles: [
    { circle: 5, boss: 'Infernal Ifrit', reward: 'Radiant Flametongue' },
    { circle: 10, boss: 'Warden of Wind (Garuda / Benedikta)', reward: 'Radiant Stormcry' },
    { circle: 15, boss: 'Warden of Stone (Titan / Hugo)', reward: 'Radiant Grindstone' },
    {
      circle: 20,
      boss: 'Warden of Darkness (Odin / Barnabas)',
      reward: 'Radiant Everdark + Emblem of the Dark Season (+ Opportunity on FF Mode)',
    },
  ],
  epAndBpStrategy: [
    'Standard Clear (Occasio Calva Trophy / Opportunity): Prioritize Eikonic Ability Potency and Attack Potency with EP, plus Damage Boost, Stagger Score Bonus, Recast Timer Reduction, and Post-Battle HP Recovery with BP. Use Cross Swell -> Ignition + Lightning Rod -> Dancing Steel -> Lv. 5 Zantetsuken to melt waves fast.',
    'All-S-Rank FF Mode Run (Circle 21): DO NOT buy Attack/Ability Potency early — killing enemies too fast starves your Technical Gauge! Max Boon Potency (Rank 2) and Boon Duration (Rank 1) first, then Max HP & Defense.',
    'Keep Score Bonus (+20%+, scaled by Boon Potency), Technical Combos, and Aerial Attack Improvement active on every Circle, adding Stagger Score Bonus and Eikonic Ability Score Bonus as BP permits.',
    'Build the Technical Multiplier to 2.0x–3.0x with basic aerial combos, Abyssal Tear (Lv. 4 Vent), Aerial Blast, Thunderstorm, Deluge, and Satellite before unleashing big finishers; finish inside Target Time for the 1.5x Lv. 3 Time Bonus.',
  ],
  timelyBoonsNote:
    '0-BP Timely Boons (Timely Evasion, Timely Focus, Timely Strikes, Timely Assistance) NEVER disable the Occasio Calva Trophy or Opportunity drop! They only reduce your battle performance score (preventing S-Ranks for Circle 21).',
  circle21SecretBoss: {
    unlockCondition:
      'Achieve an S-Rank on ALL 20 Circles in a single Final Fantasy Mode Kairos Gate run.',
    bossName: 'The Shadow Within',
    spoilerSafeName: 'Hidden 21st Circle Boss',
    reward: 'Emblem of Proof Curiosity (ultimate prestige token; not required for any trophy)',
    strategyNote:
      'Fierce Lv. 100 mirror duel mirroring Infernal Shadow’s fastest multi-phase fire combos. Keep Will-o’-the-Wykes active, lean on Cold Snap Permafrost + Deluge / Diamond Dust for safe staggers, and punish openings with Rift Slip + Dancing Steel -> Lv. 5 Zantetsuken.',
  },
};

export const MEDALS_OF_VALOR: MedalOfValorEntry[] = [
  {
    id: 'medal-01',
    number: 1,
    bossName: 'Midnight Raven',
    stage: 'The Greatwood (#9 Fanning Embers)',
    tip: 'Easiest stage to unlock You’re Not the Boss of Me via Arete Stone Stage Replay — Permafrost his opening dash and delete him in one endgame stagger.',
  },
  {
    id: 'medal-02',
    number: 2,
    bossName: 'Benedikta',
    spoilerSafeName: 'Waloeder Intelligencer',
    stage: 'Caer Norvent (#12 Headwind)',
    tip: 'Watch her claws flash white with an audio chime right before lunges, reflect wind projectiles with Heatwave, and keep Will-o’-the-Wykes up for Tornado.',
  },
  {
    id: 'medal-03',
    number: 3,
    bossName: 'Garuda',
    stage: 'The Eye of the Tempest (#14 Awakening)',
    tip: 'Only the Phase 2 Eikon clash counts for the Medal — keep distance and pepper her with Charged Fireballs while dodging her telegraphed aerial dives.',
  },
  {
    id: 'medal-04',
    number: 4,
    bossName: 'The Knight of the Dying Sun',
    stage: 'The Kingsfall (#16 The Hunter and the Hunted)',
    tip: 'Clean Dragoon moveset — wait for the glint before Mirage Dive lands to Precision Dodge or Permafrost, then burst down in one stagger.',
  },
  {
    id: 'medal-05',
    number: 5,
    bossName: 'Infernal Eikon & Infernal Shadow',
    spoilerSafeName: 'Flame Giant & Flame Doppelganger Boss',
    stage: 'Phoenix Gate Ruins / Apodytery (#22 Buried Memories)',
    tip: 'Both phases must be no-hit. Use Phoenix Shift sideways against untelegraphed Flame Toss barrages and Heatwave against Scorched Earth and Fira.',
  },
  {
    id: 'medal-06',
    number: 6,
    bossName: 'Typhon & Typhon the Transgressor',
    spoilerSafeName: 'Drake’s Head Boss (Both Phases)',
    stage: 'Drake’s Head (#26 The Crystals’ Curse)',
    tip: 'His swings are deceptively slow — delay dodges slightly, and stay near mid-range during Demon Wall so Wildfire lines up cleanly with the safe gaps.',
  },
  {
    id: 'medal-07',
    number: 7,
    bossName: 'Republican War Panther',
    stage: 'Kostnice (#27 Cid the Outlaw)',
    tip: 'Short Coeurl-style skirmish immediately after the timeskip; stay patient on its whip swipes and freeze it with Cold Snap on Stage Replay.',
  },
  {
    id: 'medal-08',
    number: 8,
    bossName: 'Liquid Flame',
    stage: 'Drake’s Breath (#36 Fire and Ice)',
    tip: 'Stay near the arena center — stepping into the outer lava ring counts as damage! Re-lock immediately after each beast transformation and respect Eleventh Hour.',
  },
  {
    id: 'medal-09',
    number: 9,
    bossName: 'Hugo Kupka',
    spoilerSafeName: 'Dhalmekian Adviser',
    stage: 'Rosalith Castle (#38 Capital Punishment)',
    tip: 'Counter his heavy punch chains with Rook’s Gambit or Raging Fists, jump/Deadly Leap over Voice of the Land ground ripples, and dodge laterally through Upheaval shockwaves.',
  },
  {
    id: 'medal-10',
    number: 10,
    bossName: 'Titan / Titan Lost',
    spoilerSafeName: 'Earth Eikon & Enraged Earth Eikon',
    stage: 'Drake’s Fang (#43 Into the Darkness)',
    tip: '20-minute multi-phase gauntlet where Phase 3 floating melee arcs are the chief run-ender; spam Fireball through the Phase 2 boulder tunnel and hit every Cinematic Clash/Evasion prompt.',
  },
  {
    id: 'medal-11',
    number: 11,
    bossName: 'Bahamut',
    stage: 'Twinside / Crystalline Dominion (#51 Fire in the Sky)',
    tip: 'Only the final Phase 4 orbital duel counts for the Medal! Stay aggressive with 3-hit combos into Backdraft bursts and watch the laser sweep timings closely.',
  },
  {
    id: 'medal-12',
    number: 12,
    bossName: 'Sleipnir',
    stage: 'The Free Cities of Kanver (#57 Evenfall)',
    tip: 'UNEQUIP Berserker Ring here — its dodge slowdown disrupts the rhythm of Dead Man’s Bier’s falling energy rings. Tilt camera upward and skirt the outer edge.',
  },
  {
    id: 'medal-13',
    number: 13,
    bossName: 'Barnabas',
    spoilerSafeName: 'King of Waloed (First Duel)',
    stage: 'The Naldia Narrow (#61 Through the Maelstrom)',
    tip: 'Brief encounter with a much simpler moveset than Reverie; dodge his telegraphed thrusts and end it quickly with Will-o’-the-Wykes insurance.',
  },
  {
    id: 'medal-14',
    number: 14,
    bossName: 'Odin',
    spoilerSafeName: 'King of Waloed & Dark Eikon',
    stage: 'Reverie (#64 The Last King)',
    tip: 'One of the hardest Medals: sprint behind him immediately on Blinding Steel, dodge Gungnir’s impact then back off from residual shockwaves, and conserve cooldowns around HP phase locks.',
  },
  {
    id: 'medal-15',
    number: 15,
    bossName: 'Ultima',
    spoilerSafeName: 'True Antagonist (Drake’s Spine)',
    stage: 'Drake’s Spine (#66 Streets of Madness)',
    tip: 'Use Garuda’s Deadly Leap to rise above Neutron Flare ground waves and drill Phase 3 Deliverance’s irregular thrashing sword timings in Stage Replay.',
  },
  {
    id: 'medal-16',
    number: 16,
    bossName: 'Ultimalius',
    spoilerSafeName: 'Final Origin Boss',
    stage: 'Origin (#68 Of Gods and Men)',
    tip: 'Four-phase marathon mixing Clive and Eikon combat. Bring Will-o’-the-Wykes + Cold Snap for Clive phases and save Brimstone invulnerability for tricky Eikon AoEs.',
  },
  {
    id: 'medal-17',
    number: 17,
    bossName: 'Omega & Omega Aionios',
    spoilerSafeName: 'Sagespire Final Boss (Both Phases)',
    stage: 'The Sagespire (Echoes of the Fallen DLC)',
    tip: 'Tilt camera upward during Ion Efflux, Permafrost the 5th hit of Maximum Overdrive, dodge the instant High Maneuvers launches off the ceiling, and stay calm during Dimensional Compression.',
    isDlc: true,
  },
  {
    id: 'medal-18',
    number: 18,
    bossName: 'Leviathan',
    spoilerSafeName: 'The Lost Eikon of Water',
    stage: 'The Surge (The Rising Tide DLC)',
    tip: 'Pure Eikon endurance test: Wildfire laterally out of Breach, Jump + Aerial Combo over Maelstrom’s explosion and waves, Wildfire 4–5 times bottom-right on Waterspout, and weave 3× Spitflare + Brimstone to break Troubled Waters.',
    isDlc: true,
  },
];

export const ARCADE_ULTIMANIAC_NOTE = {
  headline: 'Arete Stone Arcade Mode & Ultimaniac Difficulty',
  unlockCondition:
    'Complete a story stage on Final Fantasy Mode (NG+) to unlock its Ultimaniac difficulty in Arcade Mode at the Arete Stone.',
  details: [
    'Ultimaniac removes checkpoints, sharply restricts potion refills, raises enemy aggression and damage well above Final Fantasy Mode, and disables Timely Rings for global leaderboard runs.',
    'Neither Ultimaniac Mode nor the 18 Boss Medals of Valor (except 1 no-hit boss for You’re Not the Boss of Me) are required for the 69 Trophies / Achievements — treat them as prestige endgame mastery challenges.',
  ],
};
