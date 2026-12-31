import type { CombatEnemyEntry, EikonCodexEntry } from '../types/guide';

// Combat philosophy: Final Fantasy XVI has ZERO elemental weaknesses or resistances.
// Every dossier focuses on Will Gauge shredding, 50% Partial Stagger Deadly Takedown,
// Stagger multiplier (1.5x / 2.0x with Assailment Bit), Precision Dodge/Parry/Block/Permafrost,
// and counter windows.
export const COMBAT_ENEMIES: CombatEnemyEntry[] = [
  // =========================================================================
  // DOMINANT / EIKON BOSSES (enemy-01 .. enemy-09)
  // =========================================================================
  {
    id: 'enemy-01',
    name: 'Benedikta Harman & Garuda',
    spoilerSafeName: 'Waloeder Intelligencer & Wind Eikon',
    category: 'Dominant / Eikon Boss',
    realm: 'Sanbreque',
    questOrLocation: 'Caer Norvent (#12 Headwind) & The Eye of the Tempest (#14 Awakening)',
    medalOfValor: true,
    keyDrops: 'Wind Shard, The Will of Fire (Rising Flames)',
    telegraphs:
      'Benedikta’s claws flash bright white with a sharp audio chime just before dash-slashes and Ramuh-like aerial dives; Tornado creates swirling ground vacuums. As Garuda, watch her diving talons and sweeping wind sickles across the canyon.',
    staggerAndCounterTips:
      'Reflect Benedikta’s ranged wind sickles with Heatwave (66% cooldown reduction + heavy Will Gauge break) and weave Torgal’s Sic/Ravage continuously. In the Phase 2 Eikon clash against Garuda, stay mobile, punish landed dives with combos into Pummel, or pepper Charged Fireballs safely for her Medal of Valor.',
    tags: ['base'],
  },
  {
    id: 'enemy-02',
    name: 'Infernal Eikon & Infernal Shadow',
    spoilerSafeName: 'Flame Giant & Flame Doppelganger Boss',
    category: 'Dominant / Eikon Boss',
    realm: 'Rosaria',
    questOrLocation: 'Phoenix Gate Ruins — The Apodytery (#22 Buried Memories)',
    medalOfValor: true,
    keyDrops: 'Fire Shard (unlocks Flametongue & Limit Break)',
    telegraphs:
      'Infernal Eikon launches sudden untelegraphed Flame Toss mortar volleys alongside Scorched Earth waves. Infernal Shadow mirrors Clive’s own sword combos, Fira projectiles, and dashing flame lunges.',
    staggerAndCounterTips:
      'Counter Scorched Earth and Infernal Shadow’s Fira orbs with Heatwave to shred Will Gauges fast; use Phoenix Shift sideways instead of ground dodging against Flame Toss. Pull down partial staggers with Deadly Takedown and unleash newly unlocked Limit Break strictly inside stagger windows.',
    tags: ['base'],
  },
  {
    id: 'enemy-03',
    name: 'Typhon & Typhon the Transgressor',
    spoilerSafeName: 'Drake’s Head Boss (Both Phases)',
    category: 'Dominant / Eikon Boss',
    realm: 'Sanbreque',
    questOrLocation: 'Drake’s Head Mothercrystal (#26 The Crystals’ Curse)',
    medalOfValor: true,
    keyDrops: 'The Breath of Fire (Flames of Rebirth)',
    telegraphs:
      'Deceptively slow sweeping energy punches and laser beams in Phase 1; Phase 2 introduces Demon Wall (advancing energy barriers with narrow safe cutouts) and sweeping purple beams.',
    staggerAndCounterTips:
      'Delay your dodge timing by a half-beat so early rolls do not get clipped by his slow swings. During Demon Wall, keep mid-distance so Wildfire lines up cleanly through each gap, and chain 4-hit melee combos into Fireball Burst + Backdraft during every stagger.',
    tags: ['base'],
  },
  {
    id: 'enemy-04',
    name: 'Hugo Kupka & Titan / Titan Lost',
    spoilerSafeName: 'Dhalmekian Adviser & Earth Eikon',
    category: 'Dominant / Eikon Boss',
    realm: 'Dhalmekia',
    questOrLocation: 'Rosalith Castle (#38 Capital Punishment) & Drake’s Fang (#43 Into the Darkness)',
    medalOfValor: true,
    keyDrops: 'Earth Shard, Earthen Fury material',
    telegraphs:
      'Hugo chains heavy haymakers into Voice of the Land ground ripples, Upheaval shockwave rings, and the multi-stage Torment barrage. Titan / Titan Lost spans four massive Eikon phases culminating in floating melee arcs and boulder-tunnel sprints.',
    staggerAndCounterTips:
      'Counter Hugo’s punches with Rook’s Gambit and use Deadly Leap to jump over Voice of the Land. Against Titan, keep firing Fireball through the boulder tunnel. Release Brimstone in the red zone to block Stone’s Throw or deal damage during stagger, and watch for the Cinematic Clash and Evasion prompts.',
    tags: ['base'],
  },
  {
    id: 'enemy-05',
    name: 'Bahamut',
    spoilerSafeName: 'Crystalline Dominion Light Eikon',
    category: 'Dominant / Eikon Boss',
    realm: 'Sanbreque',
    questOrLocation: 'Crystalline Dominion — Twinside (#51 Fire in the Sky)',
    medalOfValor: true,
    keyDrops: 'Light Shard (unlocks Brightburn & Wings of Light)',
    telegraphs:
      'Spams Gigaflare sweep beams, Megaflare orbital rain rings, Flare Star homing barrages, and rapid teleport-dash slashes across an extended four-phase spectacle ending in space.',
    staggerAndCounterTips:
      'Four-phase pure Eikon duel (Ifrit -> Phoenix & Ifrit -> Ifrit Risen -> Orbital Phase 4). In Phoenix sections, lock multiple wing targets with Volley and fire Charged Flame; in Phase 4 (the only phase checked for his Medal of Valor!), close distance with Lightspeed and loop 3-hit combos into Fireball Burst + Backdraft while saving Brimstone for tricky beam sweeps.',
    tags: ['base'],
  },
  {
    id: 'enemy-06',
    name: 'Sleipnir Harbard',
    category: 'Dominant / Eikon Boss',
    realm: 'Waloed',
    questOrLocation: 'The Free Cities of Kanver (#57 Evenfall) & Naldia Narrow',
    medalOfValor: true,
    keyDrops: 'Sanguine Insignia (for Rune Blade & Rune Crescents)',
    telegraphs:
      'Rapid thrust combos, charging mounted lance dashes, and Dead Man’s Bier (three vertical beams spawning expanding energy rings across the plaza).',
    staggerAndCounterTips:
      'Unequip Berserker Ring if aiming for a clean no-hit clear — its time-slow throws off Dead Man’s Bier ring dodges. Tilt the camera up on the outer perimeter during Dead Man’s Bier, counter his lance lunges with Raging Fists or Rook’s Gambit, and pull his 50% partial stagger with Deadly Takedown.',
    tags: ['base'],
  },
  {
    id: 'enemy-07',
    name: 'Barnabas Tharmr & Odin',
    spoilerSafeName: 'King of Waloed & Dark Eikon',
    category: 'Dominant / Eikon Boss',
    realm: 'Waloed',
    questOrLocation: 'The Naldia Narrow (#61 Through the Maelstrom) & Reverie (#64 The Last King)',
    medalOfValor: true,
    keyDrops: 'Dark Shard, The Will of Light (Impulse)',
    telegraphs:
      'Relentless swordsmanship: Blinding Steel (massive frontal cleave — sprint BEHIND him!), Gungnir spear impacts with residual ground waves, Great Divide full-arena slashes, Circle of Malius, and Gathering Darkness DPS check.',
    staggerAndCounterTips:
      'Cold Snap Permafrost shuts down his fastest dash-slashes cleanly. Do not waste ultimates right before his scripted HP phase transitions; go all-out during Gathering Darkness because his Will Gauge resets completely afterward anyway.',
    tags: ['base'],
  },
  {
    id: 'enemy-08',
    name: 'Ultima',
    spoilerSafeName: 'True Antagonist (Drake’s Spine)',
    category: 'Dominant / Eikon Boss',
    realm: 'Waloed',
    questOrLocation: 'Drake’s Spine (#66 Streets of Madness)',
    medalOfValor: true,
    keyDrops: 'The Pull of Darkness (Dancing Steel — +25% Zantetsuken gain!)',
    telegraphs:
      'Chains Event Horizon gravity wells with Neutron Flare ground waves, sweeping laser volleys, and Phase 3 Deliverance (erratic back-and-forth sword thrashing).',
    staggerAndCounterTips:
      'Deadly Leap cleanly lifts Clive over Neutron Flare shockwaves. Permafrost his physical lunges to set up Lightning Rod + Dancing Steel -> Lv. 5 Zantetsuken, and claim The Pull of Darkness afterward — one of the single strongest accessories in the entire game.',
    tags: ['base'],
  },
  {
    id: 'enemy-09',
    name: 'Ultimalius',
    spoilerSafeName: 'Final Origin Boss',
    category: 'Dominant / Eikon Boss',
    realm: 'Global',
    questOrLocation: 'Origin (#68 Of Gods and Men)',
    medalOfValor: true,
    keyDrops: 'Unlocks Clear Save Data, Falling Star Trophy & Final Fantasy Mode',
    telegraphs:
      'Four-phase climax cycling every Eikonic signature (Flames of Rebirth, Aerial Blast, Judgment Bolt, Earthen Fury, Megaflare, Diamond Dust, Severance) plus an aerial Eikon duel and final Clive showdown.',
    staggerAndCounterTips:
      'Pack Diamond Dust + Judgment Bolt + Gigaflare + Dancing Steel + Lightning Rod + Will-o’-the-Wykes. Trigger Cold Snap Permafrost on his melee dashes, raise the stagger multiplier immediately with Diamond Dust (up to 2.0x with Assailment Bit), and respect every color-coded Cinematic prompt in NG+ FF Mode.',
    tags: ['base', 'ng-plus'],
  },

  // =========================================================================
  // STORY BOSSES (enemy-10 .. enemy-13)
  // =========================================================================
  {
    id: 'enemy-10',
    name: 'Midnight Raven',
    category: 'Story Boss',
    realm: 'Rosaria',
    questOrLocation: 'The Greatwood (#9 Fanning Embers)',
    medalOfValor: true,
    keyDrops: 'Badge of Might (+7 ATK), Meteorite',
    telegraphs:
      'Agile dual-blade assassin opening with leaping dash-cleaves, smoke-step feints, and rapid 3-hit flurry slashes.',
    staggerAndCounterTips:
      'Best Stage Replay target for the You’re Not the Boss of Me no-damage trophy. Precision Dodge his leaping opener for easy Precision Strikes, or freeze him with Cold Snap in endgame Stage Replay for an effortless one-stagger kill.',
    tags: ['base'],
  },
  {
    id: 'enemy-11',
    name: 'The Knight of the Dying Sun',
    category: 'Story Boss',
    realm: 'Sanbreque',
    questOrLocation: 'The Kingsfall (#16 The Hunter and the Hunted)',
    medalOfValor: true,
    keyDrops: 'Imperial Link, Meteorite',
    telegraphs:
      'Sanbreque Dragoon Champion using leaping Mirage Dive slams, straight spear thrusts, and sweeping halberd spins.',
    staggerAndCounterTips:
      'Wait for the crisp lance flash right before Mirage Dive touches down to execute Precision Dodge or Rook’s Gambit. Pull him down at 50% Will Gauge with Deadly Takedown and punish with Gouge + Rising Flames.',
    tags: ['base'],
  },
  {
    id: 'enemy-12',
    name: 'Republican War Panther',
    category: 'Story Boss',
    realm: 'Dhalmekia',
    questOrLocation: 'Kostnice (#27 Cid the Outlaw)',
    medalOfValor: true,
    keyDrops: 'Lightning Shard (unlocks Levinbolt)',
    telegraphs:
      'Coeurl-family beast using twin whisker whips, lunging bites, and crackling electrical arcs across the stone yard.',
    staggerAndCounterTips:
      'Try Ramuh’s Blind Justice and Pile Drive here. Dodge both whip swipes, then use Deadly Takedown when its Will Gauge is halfway down. Save Limit Break for the full stagger.',
    tags: ['base'],
  },
  {
    id: 'enemy-13',
    name: 'Liquid Flame',
    category: 'Story Boss',
    realm: 'Iron Kingdom',
    questOrLocation: 'Drake’s Breath Mothercrystal (#36 Fire and Ice)',
    medalOfValor: true,
    keyDrops: 'Liquid Flame material (for Platinum Sword & Platinum Belt)',
    telegraphs:
      'Shapeshifts between humanoid fire-blade forms, charging flame hounds, and swooping wyverns while culminating in Phase 3’s Eleventh Hour spinning laser-and-dash barrage.',
    staggerAndCounterTips:
      'Stay near the center of the arena — the outer lava rim deals tick damage! Immediately re-lock after every form shift, cancel your starting semi-primed Limit Break to save it for the first stagger, and counter fireballs with Heatwave.',
    tags: ['base'],
  },

  // =========================================================================
  // DLC BOSSES — ECHOES OF THE FALLEN & THE RISING TIDE (enemy-14 .. enemy-23)
  // =========================================================================
  {
    id: 'enemy-14',
    name: 'Sigma',
    category: 'DLC Boss',
    realm: 'The Sagespire',
    questOrLocation: 'The Sagespire — Initial entry/ground section before lift to Lower Ring (Echoes of the Fallen DLC)',
    keyDrops: 'Fallen Enforcer (390/390 | FF 650/650), Living Tissue ×3 (DO NOT SELL!)',
    telegraphs:
      'Opens with Assault Mode -> Ballistic Kick (backflip dive followed immediately by Energy Blast), Colossal Blow ground lines, and Fulmination (~60% HP: expanding orb spirals + triple Colossal Blow + flying torpedo orb). Hard HP lock: Sigma cannot die before casting Fulmination!',
    staggerAndCounterTips:
      'Dodge backwards with Cold Snap Permafrost on Ballistic Kick and drop Lightning Rod + Dancing Steel so his follow-up Energy Blast hits your rod. Do not blow finishing burst before Fulmination finishes; aim at his head (+20% damage) when staggered.',
    tags: ['dlc'],
  },
  {
    id: 'enemy-15',
    name: 'Omicron',
    category: 'DLC Boss',
    realm: 'The Sagespire',
    questOrLocation: 'The Sagespire — Mid Ring & Upper Approach (Echoes of the Fallen DLC)',
    keyDrops: 'Bombardment Bit (aerial Will damage +20% & Stomp cap up to 6)',
    telegraphs:
      'Agile Fallen samurai automaton opening with a rapid Flying Slash, blinking cross-cuts, and sweeping blade shockwaves.',
    staggerAndCounterTips:
      'Parry or Permafrost his opening Flying Slash, shred to 50% with Diamond Dust, pull down with Deadly Takedown, and chain Lightning Rod + Dancing Steel into Gigaflare + Lv. 5 Zantetsuken.',
    tags: ['dlc'],
  },
  {
    id: 'enemy-16',
    name: 'Assault Unit OGR',
    category: 'DLC Boss',
    realm: 'The Sagespire',
    questOrLocation: 'The Sagespire — Landing Sector (Echoes of the Fallen DLC)',
    keyDrops: 'Unlocks Disengagement Bit chest directly ahead',
    telegraphs:
      'Heavy Fallen shield-juggernaut chaining Shield Wave projectile ripples into Downward Slash, Stomp shockwaves, and 720-degree Spinning Slashes.',
    staggerAndCounterTips:
      'Counter Shield Wave with Heatwave or dodge behind its shield arm — watch for its Backhand punish when flanking. Focus attacks on its head (+20% damage) during stagger and loot Disengagement Bit immediately after.',
    tags: ['dlc'],
  },
  {
    id: 'enemy-17',
    name: 'Angra Mainyu',
    category: 'DLC Boss',
    realm: 'The Sagespire',
    questOrLocation: 'The Sagespire — Landing Boss Chamber (Echoes of the Fallen DLC)',
    keyDrops: 'Aqueous Humours ×3 (DO NOT SELL — mandatory for Omega Weapon!)',
    telegraphs:
      'Watch the clones’ lasers during All Eyes and the lanes that light up during Aka Manah. The lit wedge during Roulette kills you instantly; the second Roulette adds 4 sweeping clones and homing orbs. You can only finish Angra Mainyu after it casts Roulette twice.',
    staggerAndCounterTips:
      'Rook’s Gambit excels here — counter its frequent close-range Bite for massive Will damage. After every Roulette finishes, Angra Mainyu slumps to the ground (+5% damage taken) — Lunge in immediately for a free Lightning Rod + Dancing Steel setup, holding your kill finisher past the 2nd Roulette.',
    tags: ['dlc'],
  },
  {
    id: 'enemy-18',
    name: 'Asterios',
    category: 'DLC Boss',
    realm: 'The Sagespire',
    questOrLocation: 'The Sagespire — Upper Ring (Echoes of the Fallen DLC)',
    keyDrops: 'Revivement Bit (auto-Limit Break fatal-hit save + enhanced LB regen)',
    telegraphs:
      'Supercharged Minotaur variant whose club Smashes launch straight shockwaves and whose Deadly Swing spins far faster than standard Gigas swings.',
    staggerAndCounterTips:
      'Equip the Assailment Bit you looted just before this room! Dodge sideways through his shockwave Smash, farm Raging Fists counters on his heavy overheads, and melt his huge HP pool at 2.0x stagger multiplier.',
    tags: ['dlc'],
  },
  {
    id: 'enemy-19',
    name: 'Omega & Omega Aionios',
    spoilerSafeName: 'Sagespire Final Boss (Both Phases)',
    category: 'DLC Boss',
    realm: 'The Sagespire',
    questOrLocation: 'The Sagespire — Hall of Elicitation (Echoes of the Fallen DLC)',
    medalOfValor: true,
    keyDrops: 'Omega Nodule (mandatory for Omega Weapon; FF Mode kill awards OMG Trophy!)',
    telegraphs:
      'Three-phase superboss (face takes +20% DMG): Delta Attack tracking triangles, Wave Cannon, Phase 2 opening Maximum Overdrive (8-hit aerial frenzy), Ion Efflux falling orbs, Pantokrator -> Atomic Ray (~60–50% HP — RESETS ITS WILL GAUGE!), High Maneuvers ceiling dive, and Phase 3 Dimensional Compression (shrinking arena wipe timer with NO Will Gauge — un-staggerable!).',
    staggerAndCounterTips:
      'Dump all cooldowns in Phase 1 (the Phase 2 cutscene resets them). Permafrost hit #5 (vertical slam) of Maximum Overdrive, and do NOT over-burn cooldowns right before 60% HP since Pantokrator resets its Will Gauge. In un-staggerable Phase 3, weave Rift Slip time-slow into Lightning Rod + Dancing Steel -> Lv. 5 Zantetsuken with Assailment Bit equipped.',
    tags: ['dlc', 'ng-plus'],
  },
  {
    id: 'enemy-20',
    name: 'Perykos',
    category: 'DLC Boss',
    realm: 'Mysidia',
    questOrLocation: 'The Surge (The Rising Tide DLC — First Surge Trial)',
    keyDrops: 'Aqueous Orb (for Tidestrike — KEEP for Original Sin in FF Mode!)',
    telegraphs:
      'Aquatic siren summoning Eddys via Summon Seas, sweeping Water Walls with narrow lane gaps, and rapid fin lunges.',
    staggerAndCounterTips:
      'Fought solo with newly awakened Leviathan! Sweep Eddys immediately with Cross Swell, hold Serpent’s Cry and spam Tidal Torrent + Quick Refill to shred her Will Gauge without waiting on cooldowns, then unleash Limit Break + Deluge on stagger.',
    tags: ['dlc'],
  },
  {
    id: 'enemy-21',
    name: 'Hreidmar',
    category: 'DLC Boss',
    realm: 'Mysidia',
    questOrLocation: 'The Aire of Hours Exterior Gate (The Rising Tide DLC)',
    keyDrops: 'Reflection of Lightning (Blind Justice), Bilious Scales ×3 (Minwu / Eludium Wristlets)',
    telegraphs:
      'Toxic cousin of Fafnir: opens with Rampage double slams, enters Outbreak around 60% HP to coat the floor in slowing toxic ooze, and spirals across the arena during Toxic Spin.',
    staggerAndCounterTips:
      'Move to the arena edge when Toxic Spin starts and dodge LEFT through his first pass (he spirals right toward center, leaving a clean safe lane beside the first puddle). Target his head (+20% damage) with Diamond Dust and Abyssal Tear Lv. 4 Vent.',
    tags: ['dlc'],
  },
  {
    id: 'enemy-22',
    name: 'Timekeeper',
    category: 'DLC Boss',
    realm: 'Mysidia',
    questOrLocation: 'The Aire of Hours — Inner Sanctum (The Rising Tide DLC)',
    keyDrops: 'Reflection of Ice (Cold Snap), Timeless Gardbrace ×3 (Minwu / Eludium Belt)',
    telegraphs:
      'Modular frost-weapon martial artist mixing Sword, Hammer, Lance, and Discus combos, Phase 2 Flash Freeze counter trap (repeated melee triggers a time-freeze counter that CANCELS Diamond Dust and wastes its cooldown!), Phase 3 Frozen in Time -> Frozen Arsenal (center-first lance rows + hammer rings) -> Immortal Order -> Final Oath -> Oathkeeper.',
    staggerAndCounterTips:
      'Bring Cold Snap for mobility! In Phase 2, parry Lance Extender first or bait Flash Freeze BEFORE casting Diamond Dust so your cooldown is never canceled. On Frozen Arsenal, sidestep center ice lances then Cold Snap back center; Cold Snap on unfreeze during Immortal Order; activate Limit Break to break free if launched by Oathkeeper’s 2nd running slash, then burst his post-Oathkeeper incapacitated state.',
    tags: ['dlc'],
  },
  {
    id: 'enemy-23',
    name: 'Leviathan',
    spoilerSafeName: 'The Lost Eikon of Water',
    category: 'DLC Boss',
    realm: 'Mysidia',
    questOrLocation: 'The Surge (The Rising Tide DLC Finale)',
    medalOfValor: true,
    keyDrops: 'Water Shard ×2 (Eludium Armor & Original Sin; FF Mode kill awards Thou Brakest the Head!)',
    telegraphs:
      'Hardest Eikon fight in the game across 4 phases: Spinning Dive, Riptide shrinking rings, Breach pop-up geysers, Phase 3 Troubled Waters (infamous tight DPS check before instant-KO Tsunami!), Maelstrom gravity pull + converging waves, Phase 4 Waterspout chasing whirlpool, and Angry Seas medley.',
    staggerAndCounterTips:
      'The head takes +5% damage. For the Troubled Waters shield, open with Spitflare, close with Wildfire, use Brimstone, and loop Burst Finish (□□□△△) while both abilities recharge. Jump into an Aerial Combo over Maelstrom’s shockwaves. When phase 4 Waterspout begins, use Wildfire repeatedly to the left edge — being caught is fatal regardless of heals.',
    tags: ['dlc', 'ng-plus'],
  },

  // =========================================================================
  // KAIROS GATE SECRET BOSS (enemy-24)
  // =========================================================================
  {
    id: 'enemy-24',
    name: 'The Shadow Within',
    spoilerSafeName: 'Hidden 21st Circle Boss',
    category: 'Kairos Gate Boss',
    realm: 'Arete Stone',
    questOrLocation: 'Kairos Gate Circle 21 (Final Fantasy Mode — requires S-Rank on all 20 Circles!)',
    keyDrops: 'Emblem of Proof Curiosity',
    telegraphs:
      'Lv. 100 hyper-aggressive mirror boss wielding blistering rapid flame combos, teleporting dashes, explosive AoE slams, and chained Eikonic counters with zero potion refills.',
    staggerAndCounterTips:
      'Keep Will-o’-the-Wykes active at all times as hit insurance, fish for Cold Snap Permafrost + Deluge / Diamond Dust staggers, and use your accumulated Kairos Gate HP/Defense/Attack Enhancements to finish cleanly with Rift Slip + Dancing Steel -> Lv. 5 Zantetsuken.',
    tags: ['dlc', 'ng-plus', 'postgame'],
  },

  // =========================================================================
  // ENEMY ARCHETYPES (enemy-25 .. enemy-32)
  // =========================================================================
  {
    id: 'enemy-25',
    name: 'Minotaurs & Gigas',
    category: 'Enemy Archetype',
    realm: 'Global',
    questOrLocation: 'Rosaria, Sanbreque, Dhalmekia & Waloed (e.g., Sekhret, Hill Gigas, Ogres)',
    keyDrops: 'Minotaur Mane, Bone Necklace',
    telegraphs:
      'Heavy two-handed overhead smashes, sweeping Big Swing spins, and bull-rush charges with intentionally delayed wind-ups.',
    staggerAndCounterTips:
      'Never dodge early on their slow backswing — wait for the weapon glint to land effortless Precision Dodges, Titanic Blocks, or Raging Fists counters, then Deadly Takedown at 50% Will Gauge.',
    tags: ['base'],
  },
  {
    id: 'enemy-26',
    name: 'Coeurls & Toramas',
    category: 'Enemy Archetype',
    realm: 'Global',
    questOrLocation: 'Dhalmekia, Waloed & Mysidia (e.g., Bygul, Temple Coeurl, Torama)',
    keyDrops: 'Coeurl Whisker',
    telegraphs:
      'High-speed bounding pounces, double whisker whip-slashes, and Mysidian Blaster dark-laser cones that fan outward.',
    staggerAndCounterTips:
      'Stay glued to their flanks during Blaster cones for free Will damage, use Cold Snap Permafrost or Rook’s Gambit on their double-whip lunge, and burst with Deluge or Diamond Dust.',
    tags: ['base', 'dlc'],
  },
  {
    id: 'enemy-27',
    name: 'Behemoths',
    category: 'Enemy Archetype',
    realm: 'Waloed',
    questOrLocation: 'Waloed & Drake’s Spine (Kuza Beast, Behemoth King, Kairos Circle 19)',
    keyDrops: 'Behemoth Shackle',
    telegraphs:
      'Horn charges, colossal paw slams, Maelstrom wind-bursts, and Meteor / Extinction / Apocalypse barrages. Drake’s Spine Behemoth has a HARD 1 HP LOCK: it cannot die until casting Meteor (~10–15% HP) followed by Extinction self-destruct!',
    staggerAndCounterTips:
      'Head takes +20% damage. On Drake’s Spine Behemoth, Will Gauge carries across Phase 1 -> Phase 2 (~60% HP) — pull down at 50% in Phase 1 then fire Judgment Bolt immediately in Phase 2 to instant-stagger! Sprint or Cold Snap out of meteor rings before re-engaging.',
    tags: ['base'],
  },
  {
    id: 'enemy-28',
    name: 'Iron & Aurum Giants',
    category: 'Enemy Archetype',
    realm: 'Global',
    questOrLocation: 'Fallen Ruins, Reverie & Cressida (e.g., Atlas, Aurum Giant)',
    keyDrops: 'Fallen Iron',
    telegraphs:
      'Colossal broadsword arcs, sweeping ground beams, and spinning multi-hit Sabre Dance combos.',
    staggerAndCounterTips:
      'Every blade swing has wide, readable timing tailor-made for Titanic Block Counters, Raging Fists, and Cold Snap Permafrost. Aim aerial combos or ultimates at their head (+20% damage) once staggered.',
    tags: ['base'],
  },
  {
    id: 'enemy-29',
    name: 'Fallen Constructs (Guardians & Control Nodes)',
    category: 'Enemy Archetype',
    realm: 'Global',
    questOrLocation: 'Fallen Ruins, Drake’s Fang, The Sagespire & Mysidia (e.g., Severian, Terminus)',
    keyDrops: 'Wyrrite, Fallen Iron, Electrum (Severian)',
    telegraphs:
      'Crisscrossing red laser lines, sweeping plasma arcs, homing missile salvos, and expanding shockwave domes.',
    staggerAndCounterTips:
      'Reflect energy spheres with Heatwave, use Garuda’s Deadly Leap to stay above ground laser grids, and melt their stationary Will Gauges with Gouge, Deluge, or Diamond Dust.',
    tags: ['base', 'dlc'],
  },
  {
    id: 'enemy-30',
    name: 'Akashic Champions & Dragoons',
    category: 'Enemy Archetype',
    realm: 'Global',
    questOrLocation: 'Act II–III Dungeons, Waloed & Endgame Quests (e.g., Knight of the Splendent Heart)',
    keyDrops: 'Imperial Link, Wyrrite, Magicked Ash',
    telegraphs:
      'Leaping Mirage Dive plunges, charging spear thrusts, and hyper-armored multi-hit greatsword combos (Akashic Champions & Sveithvaldrs).',
    staggerAndCounterTips:
      'Dragoons telegraph Mirage Dive with an audio/visual flash right before landing — Permafrost or Raging Fists breaks half their Will Gauge on the spot. Clear ranged Akashic Astrologers first so they never heal champions mid-fight.',
    tags: ['base'],
  },
  {
    id: 'enemy-31',
    name: 'Dragons & Wyverns',
    category: 'Enemy Archetype',
    realm: 'Global',
    questOrLocation: 'Rosaria, Sanbreque, Crystalline Dominion & Mysidia (Belphegor, Svarog, Guivre)',
    keyDrops: 'Dragon Talon, Whitewyrm Bone',
    telegraphs:
      'Sweeping fiery breath beams, diving talon slams, 4-hit claw swipes (Guivre), and tail whips when standing behind.',
    staggerAndCounterTips:
      'Their heads take +20% bonus HP and Will damage — lock onto the head during stagger! Counter aerial fireballs with Heatwave and pull down 50% partial staggers immediately with Deadly Takedown.',
    tags: ['base', 'dlc'],
  },
  {
    id: 'enemy-32',
    name: 'Morbols & Tonberries',
    category: 'Enemy Archetype',
    realm: 'Global',
    questOrLocation: 'Stillwind, Whispering Waters (Carrot) & Mysidia (Master Tonberry, Tonberry King)',
    keyDrops: 'Carrot drops a Morbol Flower. The Stillwind Morbol drops no items. Master Tonberry drops Fool’s Gold; Tonberry King drops a Notched Tang.',
    telegraphs:
      'Morbols sweep Bad Breath cones and tentacle slams. Mysidian Tonberries sharpen red-glowing Chef’s Knives for lethal lunges; Tonberry King teleports into Reaper Combo and Everyone’s Grudge adds.',
    staggerAndCounterTips:
      'Circle behind Morbols during Bad Breath. Against Tonberry Creepers, sprint out of red Knife lunges and clear packs with Cross Swell -> Ignition; against Tonberry King, avoid staggering him mid-teleport and snipe Everyone’s Grudge Shadowers at range with Charged Magic.',
    tags: ['base', 'dlc'],
  },
];

// Exact 10-entry Eikon Codex (Clive Base & Ifrit + 7 Base Eikons + 2 Rising Tide DLC Eikons).
// Exact Patch 1.31 cooldowns & AP totals:
// Base (8 entries, !isDlc) = 8,260 + 13,425 + 12,875 + 16,320 + 14,625 + 17,580 + 16,800 + 18,515 = 118,400 AP
// Rising Tide (2 entries, isDlc) = 11,900 + 20,600 = 32,500 AP
// Grand Total = 150,900 AP
export const EIKON_CODEX: EikonCodexEntry[] = [
  {
    id: 'eikon-01',
    name: 'Clive Base & Ifrit',
    spoilerSafeName: 'Clive Core & Limit Break',
    element: 'Core / Flame',
    feat: 'Limit Break (L3+R3 — 4 bars mastered; +10% ATK/DEF/Abilities, HP regen, KO immunity)',
    abilities: [
      'Core Clive (1,915 AP): Magic Burst (300), Precision Dodge (500), Charged Magic (270), Lunge (225), Stomp (185), Downthrust (180), Swift Recovery (10), Burning Blade (205), Taunt (40)',
      'Limit Break (3,000 AP — Patch 1.31 lifts lighter foes instead of knocking back)',
      'Will-o’-the-Wykes (1,700 AP, 35s CD — 4-hit damage-nullifying flame shield!)',
      'Ignition (1,645 AP, 22s CD — steerable crowd-grouping charge)',
    ],
    ultimate: 'Limit Break (Semi-Primed Surge — 3,000 AP)',
    apToMaster: 8260,
    unlockNote: 'Clive starts with his basic moves. Limit Break first becomes usable during the Infernal Shadow fight in #22 Buried Memories. Will-o’-the-Wykes and Ignition become available after the quest.',
    comboNote:
      'Will-o’-the-Wykes is mandatory S-tier hit insurance for Medals of Valor, Kairos Gate, and safe Dancing Steel setups; Ignition sweeps packs cleanly into AoE nukes.',
    tags: ['base'],
  },
  {
    id: 'eikon-02',
    name: 'Phoenix',
    element: 'Fire',
    feat: 'Phoenix Shift (375 AP — instant ground/air gap-closer into Shift Strike / Shift Shot)',
    abilities: [
      'Rising Flames (1,500 AP, 20s CD — fast recovery launcher & staple early burst)',
      'Scarlet Cyclone (1,475 AP, 30s CD — 360° stagger spin; -66% CD if cast out of hitstun)',
      'Heatwave (1,740 AP, 25s CD — dispels projectiles for double waves & -66% CD!)',
    ],
    ultimate: 'Flames of Rebirth (8,335 AP, 120s CD — massive AoE + restores green HP regain)',
    apToMaster: 13425,
    unlockNote: 'Unlocked from the start of the game (13,425 AP to master; second cheapest Eikon behind Garuda).',
    comboNote:
      'Heatwave turns projectile-heavy bosses (Benedikta, Svarog, Flan Prince, Liquid Flame) into effortless Will Gauge breaks with an 8.5s counter cooldown.',
    tags: ['base'],
  },
  {
    id: 'eikon-03',
    name: 'Garuda',
    element: 'Wind',
    feat: 'Deadly Embrace (450 AP — pulls light foes, Deadly Leap on heavies, 50% Partial Stagger Deadly Takedown!)',
    abilities: [
      'Gouge (1,575 AP, 20s CD in Patch 1.31 [buffed from 30s] — rapid mash Will shredder)',
      'Wicked Wheel (1,525 AP, 27s CD — rising cyclone launcher; pairs with Downthrust/Upheaval)',
      'Rook’s Gambit (1,780 AP, 25s CD — built-in Precision Dodge counter; -50% CD on evade)',
    ],
    ultimate: 'Aerial Blast (7,545 AP, 110s CD — roaming Will-shredding tornado; Patch 1.31 blocks projectiles)',
    apToMaster: 12875,
    unlockNote: 'Unlocked after #12 Headwind (Benedikta); cheapest single Base Eikon to master at 12,875 AP for the Yes, Eikon Trophy.',
    comboNote:
      'Deadly Embrace stays S-tier from Act I through Kairos Gate Circle 21 solely for 50% Partial Stagger Deadly Takedown, giving massive free setup time for Dancing Steel or Deluge.',
    tags: ['base'],
  },
  {
    id: 'eikon-04',
    name: 'Ramuh',
    element: 'Lightning',
    feat: 'Blind Justice (500 AP — Patch 1.31 fires 2× lock-on orbs, moves faster, & detonates via Feat button)',
    abilities: [
      'Pile Drive (1,660 AP, 38s CD — wide shockwave extending enemy recovery)',
      'Thunderstorm (1,575 AP, 27s CD — concentrated multi-hit lightning barrage; great Kairos score)',
      'Lightning Rod (1,645 AP, 55s CD — placeable discharge pillar; multiplies hits on stagger!)',
    ],
    ultimate: 'Judgment Bolt (10,940 AP, 90s CD — huge single-target damage & solid Will shred)',
    apToMaster: 16320,
    unlockNote: 'Unlocked after #26 The Crystals’ Curse (Drake’s Head).',
    comboNote:
      'Lightning Rod is the cornerstone of FFXVI’s highest-DPS endgame combo: drop Lightning Rod beside a staggered or frozen boss, then cast Dancing Steel to double-hit both boss and rod for an instant Lv. 5 Zantetsuken!',
    tags: ['base'],
  },
  {
    id: 'eikon-05',
    name: 'Titan',
    element: 'Earth',
    feat: 'Titanic Block (800 AP — hold to guard indefinitely; Precision Block triggers 3-hit Titanic Counter + Limit Break)',
    abilities: [
      'Windup (1,660 AP, 30s CD — Precision red-zone haymaker; widened AoE in Patch 1.31)',
      'Upheaval (1,525 AP, 35s CD — charged ground slam; scales with aerial height)',
      'Raging Fists (1,720 AP, 32s CD — Precision Block flurry counter; -50% CD & huge Will damage)',
    ],
    ultimate: 'Earthen Fury (8,920 AP, 95s CD in Patch 1.31 [buffed from 135s] — forward seismic cone)',
    apToMaster: 14625,
    unlockNote: 'Unlocked after #38 Capital Punishment (Rosalith Castle).',
    comboNote:
      'Raging Fists is one of the easiest, highest-value Will breakers against melee bosses (Atlas, Hugo, Sleipnir, Asterios), returning every 16 seconds on a clean counter.',
    tags: ['base'],
  },
  {
    id: 'eikon-06',
    name: 'Bahamut',
    element: 'Light',
    feat: 'Wings of Light (750 AP — Lv. 4 Megaflare; Patch 1.31 adds startup dodge & keeps charge when moving)',
    abilities: [
      'Impulse (1,450 AP, 25s CD — homing Will-shredding spheres; detonate manually when glowing orange)',
      'Flare Breath (1,600 AP, 27s CD — steerable beam; Patch 1.31 blocks projectiles & jump-launches)',
      'Satellite (1,800 AP, 48s CD in Patch 1.31 [buffed from 55s] — magic follow-up drones usable during Megaflare!)',
    ],
    ultimate: 'Gigaflare (11,980 AP, 60s CD — time-slowing mega-beam; best damage-per-cooldown ultimate)',
    apToMaster: 17580,
    unlockNote: 'Unlocked after #51 Fire in the Sky (Crystalline Dominion).',
    comboNote:
      'Gigaflare’s 60-second cooldown and built-in time slow make it mandatory in every endgame stagger rotation alongside Diamond Dust, Judgment Bolt, and Lv. 5 Zantetsuken.',
    tags: ['base'],
  },
  {
    id: 'eikon-07',
    name: 'Shiva',
    element: 'Ice',
    feat: 'Cold Snap (3,000 AP — omni-directional frost glide; Precision Dodge freezes all nearby foes in Permafrost!)',
    abilities: [
      'Ice Age (1,600 AP, 15s CD — Precision red-zone frost wave; buffed power & Will in Patch 1.31)',
      'Mesmerize (1,525 AP, 12s CD — rapid 360° ice shard pull; fastest cooldown in the game)',
      'Rime (1,660 AP, 20s CD — lingering vortex crystal; Patch 1.31 boosts stagger & suction)',
    ],
    ultimate: 'Diamond Dust (9,015 AP, 75s CD — highest Will damage in the game & instant +0.5x Stagger multiplier boost!)',
    apToMaster: 16800,
    unlockNote: 'Unlocked after #61 Through the Maelstrom (Naldia Narrow).',
    comboNote:
      'Shiva is the #1 utility Eikon in FFXVI: Cold Snap Permafrost creates huge safe windows on superbosses, and opening any stagger with Diamond Dust spikes the damage multiplier straight to 1.5x (or 2.0x with Assailment Bit)!',
    tags: ['base'],
  },
  {
    id: 'eikon-08',
    name: 'Odin',
    element: 'Darkness',
    feat: 'Arm of Darkness (5,000 AP — Lv. 5 Zantetsuken; Flash of Steel & Steel Counter fill gauge; does not charge Limit Break)',
    abilities: [
      'Gungnir (1,625 AP, 16s CD in Patch 1.31 [buffed from 20s] — rapid mash Zantetsuken charger)',
      'Heaven’s Cloud (1,575 AP, 21s CD in Patch 1.31 [buffed from 25s] — lock-on focused chain slashes)',
      'Rift Slip (1,800 AP, 15s CD — recovery cancel + massive time slow; -50% CD on active cancel!)',
    ],
    ultimate: 'Dancing Steel (8,515 AP, 45s CD — multi-hit flurry charging Lv. 4–5 Zantetsuken in one cast)',
    apToMaster: 18515,
    unlockNote: 'Unlocked after #64 The Last King (Reverie).',
    comboNote:
      'Pairing Dancing Steel with Lightning Rod (or The Pull of Darkness +1) guarantees an instant Lv. 5 Zantetsuken; weaving Rift Slip between stagger ultimates stretches 2.0x stagger windows past 250,000+ damage!',
    tags: ['base'],
  },
  {
    id: 'eikon-09',
    name: 'Leviathan',
    spoilerSafeName: 'Water Eikon (DLC)',
    element: 'Water',
    feat: 'Serpent’s Cry (1,000 AP — Tidal Torrent / Tidal Stream ranged stance; timed Quick Refill grants unlimited ammo ♾️)',
    abilities: [
      'Deluge (1,210 AP, 15s CD — long-range rapid water salvo; absurd Will Gauge shred for a 15s CD!)',
      'Cross Swell (1,240 AP, 20s CD — converging twin waves grouping whole arenas into one point)',
      'Abyssal Tear (1,400 AP, 20s CD — background orb charging to Lv. 4 Vent; Precision Dodges speed charge & Vent stops time!)',
    ],
    ultimate: 'Tsunami (7,050 AP, 85s CD — colossal front-and-back tidal wave; Kairos Gate score powerhouse)',
    apToMaster: 11900,
    unlockNote: 'Unlocked after defeating Perykos in The Surge during The Rising Tide DLC.',
    isDlc: true,
    comboNote:
      'Deluge (15s CD) rivals counter abilities as a boss Will-Gauge shredder when paired with Permafrost, while Cross Swell -> Ignition clears mob packs effortlessly and Abyssal Tear Lv. 4 Vent dominates Kairos Gate S-Rank scoring.',
    tags: ['dlc'],
  },
  {
    id: 'eikon-10',
    name: 'Ultima',
    spoilerSafeName: 'True Antagonist (9th Eikon)',
    element: 'Aether',
    feat: 'Ascension (2,500 AP — unblockable Divine Combo wings, 5-shot Rampant Ruin, Advent dash & Rise levitation)',
    abilities: [
      'Proselytize (1,980 AP, 17s CD — fast time-slowing aether river launcher & pull; usable mid-air)',
      'Dominion (2,020 AP, 18s CD — 360° shockwave + 8 spectral blades; heavy AoE Will damage)',
      'Voice of God (2,100 AP, 20s CD — steerable heavenly laser pillar after brief charge; usable mid-air)',
    ],
    ultimate: 'Ultimate Demise (12,000 AP, 100s CD — colossal gravity-pull AoE nuke; #2 Will shredder after Diamond Dust)',
    apToMaster: 20600,
    unlockNote: 'Touch the Arete Stone in The Hideaway on a Clear Save File after completing The Rising Tide DLC (awards Deus Ex Trophy).',
    isDlc: true,
    comboNote:
      'Abilities do not build Limit Break (like Odin), so manage Limit Bars carefully. Ultimate Demise wipes entire Kairos Gate waves and chunks boss Will Gauges, while Proselytize and Dominion provide fast, high-stagger neutral tools.',
    tags: ['dlc', 'postgame'],
  },
];

export const AP_FARMING_GUIDE = {
  baseTotalAp: 118400,
  risingTideTotalAp: 32500,
  grandTotalAp: 150900,
  bestSpot: {
    name: 'Waloed Akashic Hyenas (East of Ravenwit Walls Obelisk)',
    payout:
      '5 Akashic Hyenas drop 400 Base AP in Action Mode or 800 Base AP in Final Fantasy Mode -> scales to 1,280 AP every ~20 seconds in FF Mode when stacking The Wages of Warcraft (+20%) + The Wages of Warcraft +1 (+40%) = +60% AP!',
    route: [
      'Fast-travel to the Ravenwit Walls Obelisk in Waloed (unlocked during #65 Brotherhood).',
      'Equip BOTH The Wages of Warcraft (+20%) and The Wages of Warcraft +1 (+40%, fused in NG+) for +60% AP in normal encounters.',
      'Sprint east down the rocky trail to the 5 Akashic Hyenas, trigger Cross Swell or Ignition to cluster them, and erase all 5 instantly with Lv. 5 Zantetsuken, Flames of Rebirth, or Ultimate Demise.',
      'Fast-travel right back to Ravenwit Walls to respawn the pack immediately (~180,000+ AP/hour!).',
    ],
  },
  kanverAlternative:
    'Earlier in Act III (before reaching Ravenwit Walls), replaying the opening docks corridor of The Free Cities of Kanver (#57 Evenfall) via Arete Stone Stage Replay with The Wages of Warcraft provides a strong mid-endgame AP farm.',
  masterclassPatch131Workaround:
    'PATCH 1.31 BUG WORKAROUND (Masterclass Trophy): Owning Patch 1.31 / The Rising Tide can prevent the Base Game Masterclass Trophy from popping even with all 118,400 Base AP spent. Fix: open the Abilities menu -> 1) Hold Touch Pad (or Reset All button) to "Forget all upgrades" -> 2) Press L3 to "Learn all recommended abilities" (or re-master all Base trees) to force the trophy check immediately!',
};
