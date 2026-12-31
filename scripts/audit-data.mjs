import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { audit, loadGuide, sourceRoot } from './audit-support.mjs';

const { check, equal, finish } = audit('audit-data');

const guide = await loadGuide([
  'data/storyWalkthrough',
  'data/actMeta',
  'data/sideQuests',
  'data/notoriousMarks',
  'data/chronolithsAndKairos',
  'data/wallAndRolls',
  'data/bestiaryAndEikons',
  'data/fullBestiaryAndShops',
  'data/forgeAndTrophies',
  'data/fullInventory',
  'data/progressIds',
  'data/progressLabels',
  'lib/storage',
  'lib/cutoffGates',
  'lib/companionMirror',
]);

function uniqueIds(label, list) {
  const set = new Set();
  for (const item of list) {
    check(Boolean(item?.id), `${label}: missing id`);
    check(!set.has(item.id), `${label}: duplicate id "${item.id}"`);
    set.add(item.id);
  }
  return set;
}

// 1. Bundle-splitting AST guards (static + dynamic imports & re-exports)
const dataDir = fileURLToPath(new URL('./data/', sourceRoot));
function collectImports(fileName, sourceText) {
  const sf = ts.createSourceFile(fileName, sourceText, ts.ScriptTarget.ES2022, true);
  const refs = [];
  function visit(node) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      refs.push({ spec: node.moduleSpecifier.text, typeOnly: Boolean(node.importClause?.isTypeOnly) });
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      refs.push({ spec: node.moduleSpecifier.text, typeOnly: Boolean(node.isTypeOnly) });
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const arg = node.arguments[0];
      refs.push({ spec: arg && ts.isStringLiteral(arg) ? arg.text : '<dynamic>', typeOnly: false });
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);
  return refs;
}

const progressIdsSource = await fs.readFile(path.join(dataDir, 'progressIds.ts'), 'utf8');
const progressImports = collectImports('progressIds.ts', progressIdsSource);
check(
  progressImports.length === 0,
  `src/data/progressIds.ts MUST have ZERO imports, found: ${JSON.stringify(progressImports)}`,
);

const actMetaSource = await fs.readFile(path.join(dataDir, 'actMeta.ts'), 'utf8');
const actMetaImports = collectImports('actMeta.ts', actMetaSource);
check(
  actMetaImports.every((ref) => ref.typeOnly),
  `src/data/actMeta.ts MUST only use type-only imports, found: ${JSON.stringify(actMetaImports)}`,
);

const appSource = await fs.readFile(fileURLToPath(new URL('./App.tsx', sourceRoot)), 'utf8');
const hubSource = await fs.readFile(fileURLToPath(new URL('./components/views/CodexHubView.tsx', sourceRoot)), 'utf8');
for (const [label, src] of [
  ['App.tsx', appSource],
  ['CodexHubView.tsx', hubSource],
]) {
  const refs = collectImports(label, src).filter((r) => !r.typeOnly);
  check(
    !refs.some((r) => /fullInventory|wallAndRolls|fullBestiaryAndShops/.test(r.spec)),
    `${label} MUST NEVER eagerly import fullInventory, wallAndRolls, or fullBestiaryAndShops: ${JSON.stringify(refs)}`,
  );
}

const entryBodiesSource = await fs.readFile(
  fileURLToPath(new URL('./components/views/entryBodies.tsx', sourceRoot)),
  'utf8',
);
const entryBodiesImports = collectImports('entryBodies.tsx', entryBodiesSource).filter(
  (r) => !r.typeOnly,
);
check(
  !entryBodiesImports.some((r) => /catalogMaps|fullBestiaryAndShops/.test(r.spec)),
  `entryBodies.tsx MUST NEVER import catalogMaps or fullBestiaryAndShops: ${JSON.stringify(entryBodiesImports)}`,
);

// 2. 7 Acts & STORY_ACT_META 1:1 parity
const acts = guide.STORY_WALKTHROUGH;
check(acts.length === 7, `Expected 7 story acts, got ${acts.length}`);
const allSteps = acts.flatMap((a) => a.steps);
check(allSteps.length >= 38 && allSteps.length <= 44, `Expected 38-44 story steps, got ${allSteps.length}`);
const stepIds = uniqueIds('Story Steps', allSteps);
equal(allSteps.map((s) => s.id), guide.ALL_STORY_STEP_IDS, 'ALL_STORY_STEP_IDS parity');

const actMeta = guide.STORY_ACT_META;
check(actMeta.length === acts.length, `STORY_ACT_META length mismatch (${actMeta.length} vs ${acts.length})`);
for (let i = 0; i < acts.length; i += 1) {
  const act = acts[i];
  const meta = actMeta[i];
  check(act.act === i + 1, `Act index ${i}: expected act=${i + 1}, got ${act.act}`);
  check(act.steps.length >= 4, `Act ${act.act}: expected >=4 steps, got ${act.steps.length}`);
  equal(
    {
      act: meta.act,
      actCode: meta.actCode,
      shortLabel: meta.shortLabel,
      safeTitle: meta.safeTitle,
      realTitle: meta.realTitle,
      realms: meta.realms,
      questSpan: meta.questSpan,
      summary: meta.summary,
      cutoffWarning: meta.cutoffWarning,
      stepCount: meta.stepCount,
      stepIds: meta.stepIds,
      hasCutoff: meta.hasCutoff,
    },
    {
      act: act.act,
      actCode: act.actCode,
      shortLabel: act.shortLabel,
      safeTitle: act.safeTitle,
      realTitle: act.realTitle,
      realms: act.realms,
      questSpan: act.questSpan,
      summary: act.summary,
      cutoffWarning: act.cutoffWarning,
      stepCount: act.steps.length,
      stepIds: act.steps.map((s) => s.id),
      hasCutoff: Boolean(act.cutoffWarning),
    },
    `STORY_ACT_META[${i}] parity`,
  );
  for (const step of act.steps) {
    const bookmark = `act-${act.act}:${step.id}`;
    check(guide.ROUTE_BOOKMARK_PATTERN.test(bookmark), `Bookmark "${bookmark}" fails ROUTE_BOOKMARK_PATTERN`);
  }
}

// Verify all 68 Base Main Quests (#1..#68) appear across Acts 1-4 questRange fields
const baseQuestNums = new Set();
for (const act of acts.slice(0, 4)) {
  for (const step of act.steps) {
    for (const m of step.questRange.matchAll(/#(\d+)/g)) {
      baseQuestNums.add(Number(m[1]));
    }
  }
}
for (let q = 1; q <= 68; q += 1) {
  check(baseQuestNums.has(q), `Base Main Quest #${q} missing from Acts 1-4 questRange coverage`);
}

equal(
  guide.CRITICAL_CUTOFF_WATCHLIST.map((c) => c.id),
  [...guide.VALID_CUTOFF_IDS],
  'CRITICAL_CUTOFF_WATCHLIST vs storage.VALID_CUTOFF_IDS',
);
for (const cutoff of guide.CRITICAL_CUTOFF_WATCHLIST) {
  const targetMeta = actMeta.find((m) => m.act === cutoff.act);
  check(
    Boolean(targetMeta && targetMeta.stepIds.includes(cutoff.stepId)),
    `Cutoff "${cutoff.id}" stepId "${cutoff.stepId}" must exist in Act ${cutoff.act}`,
  );
}
equal(
  Object.keys(guide.VALISTHEA_PRIMER_GUIDE),
  ['combat', 'timeskip', 'crafting', 'ngPlus'],
  'VALISTHEA_PRIMER_GUIDE 4 tabs',
);

// 3. Side Quests (18 Pre-Timeskip + 58 Post-Timeskip + 11 Mysidia = 87)
const quests = guide.SIDE_QUESTS;
check(quests.length === 87, `Expected 87 side quests, got ${quests.length}`);
const questIds = uniqueIds('Side Quests', quests);
equal(quests.map((q) => q.id), guide.ALL_SIDE_QUEST_IDS, 'ALL_SIDE_QUEST_IDS parity');
const preTimeskip = quests.filter((q) => q.phase === 'Pre-Timeskip (Missable!)');
const postTimeskip = quests.filter((q) => q.phase === 'Post-Timeskip (Base Game)');
const mysidiaQuests = quests.filter((q) => q.phase === 'Mysidia (Rising Tide DLC)');
check(preTimeskip.length === 18, `Expected 18 pre-timeskip quests, got ${preTimeskip.length}`);
check(preTimeskip.every((q) => q.missable === true), 'Every pre-timeskip quest must set missable: true');
equal(preTimeskip.map((q) => q.id), guide.ALL_PRE_TIMESKIP_QUEST_IDS, 'ALL_PRE_TIMESKIP_QUEST_IDS parity');
check(postTimeskip.length === 58, `Expected 58 post-timeskip base quests, got ${postTimeskip.length}`);
check(mysidiaQuests.length === 11, `Expected 11 Mysidia quests, got ${mysidiaQuests.length}`);

// 4. Notorious Marks (32 total: 5 S, 13 A, 9 B, 5 C; unbuffed Base Gil)
const marks = guide.NOTORIOUS_MARKS;
check(marks.length === 32 && guide.HUNT_TOTAL_COUNT === 32, `Expected 32 Notorious Marks, got ${marks.length}`);
const huntIds = uniqueIds('Notorious Marks', marks);
equal(marks.map((m) => m.id), guide.ALL_HUNT_IDS, 'ALL_HUNT_IDS parity');
const rankCounts = { S: 0, A: 0, B: 0, C: 0 };
for (const m of marks) {
  rankCounts[m.rank] += 1;
  check(m.ffLevel > m.baseLevel, `Hunt ${m.id}: ffLevel (${m.ffLevel}) must exceed baseLevel (${m.baseLevel})`);
  check(Number.isInteger(m.baseExp) && m.baseExp > 0, `Hunt ${m.id}: missing base EXP reward`);
  check(Number.isInteger(m.baseAp) && m.baseAp > 0, `Hunt ${m.id}: missing base AP reward`);
}
equal(rankCounts, { S: 5, A: 13, B: 9, C: 5 }, 'Notorious Marks rank distribution');
check(marks.find((m) => m.id === 'hunt-04')?.baseGil === 8500, 'Dozmare unbuffed base Gil must be 8500');
check(marks.find((m) => m.id === 'hunt-12')?.baseGil === 20000, 'Atlas unbuffed base Gil must be 20000');
check(marks.find((m) => m.id === 'hunt-16')?.baseGil === 30000, 'Svarog unbuffed base Gil must be 30000');
const criticalNames = marks.filter((m) => m.craftingCritical).map((m) => m.name).sort();
equal(
  criticalNames,
  ['Atlas', 'Behemoth King', 'Gobermouch', 'Gorgimera', 'Prince of Death', 'Severian', 'Svarog', 'Thanatos'],
  'craftingCritical marks',
);

for (const q of quests) {
  if (q.linkedHuntId) {
    check(huntIds.has(q.linkedHuntId), `Side quest ${q.id}: invalid linkedHuntId "${q.linkedHuntId}"`);
  }
}

// 5. Chronolith Trials (8), Kairos Gate (20+1 Circles), 18 Medals of Valor
const trials = guide.CHRONOLITH_TRIALS;
check(trials.length === 8 && guide.CHRONOLITH_TOTAL_COUNT === 8, `Expected 8 Chronolith Trials, got ${trials.length}`);
const trialIds = uniqueIds('Chronolith Trials', trials);
equal(trials.map((t) => t.id), guide.ALL_CHRONOLITH_IDS, 'ALL_CHRONOLITH_IDS parity');
check(trials.filter((t) => !t.isDlc).length === 7, 'Expected 7 Base Chronolith Trials');
check(trials.find((t) => t.isDlc)?.chronolithName === 'The Hand of Tethys', 'DLC Chronolith must be The Hand of Tethys');
check(
  guide.CHRONOLITH_ADDITIONAL_BONUSES.length === 7,
  `Expected 7 Chronolith Additional/Clear Bonuses, got ${guide.CHRONOLITH_ADDITIONAL_BONUSES.length}`,
);
for (const trial of trials) {
  check(
    trial.stageLoadouts?.length === 4,
    `Trial ${trial.id}: expected 4 stageLoadouts, got ${trial.stageLoadouts?.length}`,
  );
  check(
    trial.timeBonuses?.length === 10,
    `Trial ${trial.id}: expected 10 timeBonuses, got ${trial.timeBonuses?.length}`,
  );
  for (const stage of trial.stageLoadouts ?? []) {
    if (stage.stage <= 3) {
      check(Boolean(stage.actionWaves && stage.ffWaves), `Trial ${trial.id}: missing wave lineup for stage ${stage.stage}`);
    }
  }
}

const medals = guide.MEDALS_OF_VALOR;
check(medals.length === 18, `Expected 18 Medals of Valor, got ${medals.length}`);
const medalIds = uniqueIds('Medals of Valor', medals);
equal(guide.KAIROS_GATE_GUIDE.bossCircles.map((b) => b.circle), [5, 10, 15, 20], 'Kairos Boss Circles');
equal(
  guide.KAIROS_GATE_GUIDE.circles.map((c) => c.circle),
  Array.from({ length: 21 }, (_, idx) => idx + 1),
  'Kairos Gate Circles 1–21 coverage',
);
check(
  guide.KAIROS_GATE_GUIDE.fixedAttributes.length === 2,
  'Expected Action + Final Fantasy Mode fixedAttributes',
);

// 6. Wall of Memories (25 = 22 Base + 3 DLC), Patron's Whisper (16 to 2,850), Orchestrion Rolls (77)
const curiosities = guide.WALL_CURIOSITIES;
check(curiosities.length === 25 && guide.CURIOSITY_TOTAL_COUNT === 25, `Expected 25 Curiosities, got ${curiosities.length}`);
const curiosityIds = uniqueIds('Wall Curiosities', curiosities);
equal(curiosities.map((c) => c.id), guide.ALL_CURIOSITY_IDS, 'ALL_CURIOSITY_IDS parity');
const baseCuriosities = curiosities.filter((c) => c.countsForHoard);
check(baseCuriosities.length === 22, `Expected 22 Base Curiosities for For the Hoard, got ${baseCuriosities.length}`);
equal(baseCuriosities.map((c) => c.id), guide.BASE_CURIOSITY_IDS, 'BASE_CURIOSITY_IDS parity');
check(curiosities.filter((c) => c.category === 'Base Signboard (6)').length === 6, 'Expected 6 Base Signboards');

const renownTiers = guide.PATRON_RENOWN_MILESTONES;
check(renownTiers.length === 16, `Expected 16 Patron Renown milestones, got ${renownTiers.length}`);
const renownIds = uniqueIds('Patron Renown', renownTiers);
check(renownTiers[0].renown === 15 && renownTiers[15].renown === 2850, 'Renown tiers must span 15 to 2,850');
for (let i = 1; i < renownTiers.length; i += 1) {
  check(renownTiers[i].renown > renownTiers[i - 1].renown, `Renown tier ${i + 1} must strictly ascend`);
}

const orchGroups = guide.ORCHESTRION_GROUPS;
const orchIds = uniqueIds('Orchestrion Groups', orchGroups);
const orchSum = orchGroups.reduce((sum, g) => sum + g.count, 0);
check(orchSum === 77 && guide.ORCHESTRION_TOTAL_COUNT === 77, `Expected 77 Orchestrion Rolls, got ${orchSum}`);
equal(orchGroups.map((g) => g.count), [24, 5, 3, 39, 6], 'Orchestrion group counts (24+5+3+39+6=77)');

const orchRolls = guide.ORCHESTRION_ROLLS;
check(orchRolls.length === 77, `Expected 77 individual ORCHESTRION_ROLLS, got ${orchRolls.length}`);
const rollIds = uniqueIds('Orchestrion Rolls', orchRolls);
equal(orchRolls.map((r) => r.id), guide.ALL_ORCHESTRION_ROLL_IDS, 'ALL_ORCHESTRION_ROLL_IDS parity');
equal(
  [
    orchRolls.filter((r) => r.releaseGroup === 'Base Game Launch').length,
    orchRolls.filter((r) => r.releaseGroup === 'Free Update v1.21').length,
    orchRolls.filter((r) => r.releaseGroup === 'Echoes of the Fallen DLC').length,
    orchRolls.filter((r) => r.releaseGroup === 'Free Update v1.31').length,
    orchRolls.filter((r) => r.releaseGroup === 'The Rising Tide DLC').length,
  ],
  [24, 5, 3, 39, 6],
  'ORCHESTRION_ROLLS release group split (24+5+3+39+6=77)',
);

// 7. Bestiary (32) & Eikon Codex (10, exact AP sum 118,400 + 32,500 = 150,900)
const enemies = guide.COMBAT_ENEMIES;
check(enemies.length === 32 && guide.BESTIARY_TOTAL_COUNT === 32, `Expected 32 Combat Enemies, got ${enemies.length}`);
const enemyIds = uniqueIds('Combat Enemies', enemies);

const fullBestiary = guide.FULL_BESTIARY;
check(fullBestiary.length === 638, `Expected 638 FULL_BESTIARY entries, got ${fullBestiary.length}`);
const foeIds = uniqueIds('Full Bestiary', fullBestiary);
const speciesCounts = {};
for (const sp of guide.BESTIARY_SPECIES) speciesCounts[sp] = 0;
for (const foe of fullBestiary) {
  check(guide.BESTIARY_SPECIES.includes(foe.species), `Invalid species "${foe.species}" on ${foe.id}`);
  speciesCounts[foe.species] += 1;
}
equal(
  speciesCounts,
  {
    Humanoid: 138,
    Goblin: 34,
    Beast: 115,
    Plant: 18,
    Insect: 37,
    Avian: 27,
    Aquatic: 34,
    Dragon: 39,
    Demon: 127,
    'Fallen Automaton': 55,
    Eikon: 14,
  },
  'FULL_BESTIARY 11-species distribution (total 638)',
);

const valistheaShops = guide.VALISTHEA_SHOPS;
check(valistheaShops.length === 17, `Expected 17 VALISTHEA_SHOPS entries, got ${valistheaShops.length}`);
const shopIds = uniqueIds('Valisthea Shops', valistheaShops);
const totalShopRows = valistheaShops.reduce((sum, s) => sum + s.items.length, 0);
check(totalShopRows === 422, `Expected 422 total shop stock rows, got ${totalShopRows}`);

const eikons = guide.EIKON_CODEX;
check(eikons.length === 10, `Expected 10 Eikon Codex entries, got ${eikons.length}`);
const eikonIds = uniqueIds('Eikon Codex', eikons);
const baseApSum = eikons.filter((e) => !e.isDlc).reduce((sum, e) => sum + e.apToMaster, 0);
const dlcApSum = eikons.filter((e) => e.isDlc).reduce((sum, e) => sum + e.apToMaster, 0);
check(baseApSum === 118400, `Expected 118,400 Base AP, got ${baseApSum}`);
check(dlcApSum === 32500, `Expected 32,500 Rising Tide AP, got ${dlcApSum}`);
check(baseApSum + dlcApSum === 150900, `Expected 150,900 total AP, got ${baseApSum + dlcApSum}`);
check(
  guide.AP_FARMING_GUIDE.baseTotalAp === 118400 &&
    guide.AP_FARMING_GUIDE.risingTideTotalAp === 32500 &&
    guide.AP_FARMING_GUIDE.grandTotalAp === 150900,
  'AP_FARMING_GUIDE totals mismatch',
);

// 8. Gear (48), Limited Materials & Shops (18), Platform Matrix (4x69), Achievements (69)
const gear = guide.FFXVI_GEAR;
const gearIds = uniqueIds('Gear', gear);
check(gear.filter((g) => g.slot === 'Weapon').length === 16, 'Expected 16 Weapons');
check(gear.filter((g) => g.slot === 'Belt' || g.slot === 'Vambraces').length === 8, 'Expected 8 Belts & Vambraces');
check(gear.filter((g) => g.slot === 'Accessory').length === 11, 'Expected 11 Key Accessories');
check(gear.filter((g) => g.slot === 'Fallen Bit').length === 6, 'Expected 6 Fallen Bits');
check(gear.filter((g) => g.slot === 'Reflection').length === 7, 'Expected 7 Rising Tide Reflections');

const mats = guide.LIMITED_MATERIALS_AND_SHOPS;
check(mats.length === 18, `Expected 18 Limited Materials & Shops, got ${mats.length}`);
const matIds = uniqueIds('Limited Materials & Shops', mats);

const fullInv = guide.FULL_INVENTORY;
check(fullInv.length === 284, `Expected 284 FULL_INVENTORY entries, got ${fullInv.length}`);
const invIds = uniqueIds('Full Inventory', fullInv);
equal(
  {
    Weapon: fullInv.filter((i) => i.category === 'Weapon').length,
    Belt: fullInv.filter((i) => i.category === 'Belt').length,
    Vambraces: fullInv.filter((i) => i.category === 'Vambraces').length,
    Accessory: fullInv.filter((i) => i.category === 'Accessory').length,
    Consumable: fullInv.filter((i) => i.category === 'Consumable').length,
    Material: fullInv.filter((i) => i.category === 'Material').length,
  },
  { Weapon: 38, Belt: 21, Vambraces: 22, Accessory: 124, Consumable: 7, Material: 72 },
  'FULL_INVENTORY category distribution (38+21+22+124+7+72=284)',
);
check(
  fullInv.filter((i) => !i.tags.includes('base')).length === 62,
  `Expected exactly 62 DLC-exclusive FULL_INVENTORY items without 'base', got ${fullInv.filter((i) => !i.tags.includes('base')).length}`,
);

check(
  guide.PLATFORM_EDITION_MATRIX.length === 4 &&
    guide.PLATFORM_EDITION_MATRIX.every((row) => row.totalTrophies === 69),
  'All 4 platforms in PLATFORM_EDITION_MATRIX must show 69 total trophies/achievements',
);

const achs = guide.FFXVI_ACHIEVEMENTS;
check(achs.length === 69 && guide.TROPHY_TOTAL_COUNT === 69, `Expected 69 Achievements, got ${achs.length}`);
const achIds = uniqueIds('Achievements', achs);
equal(achs.map((a) => a.id), guide.ALL_ACHIEVEMENT_IDS, 'ALL_ACHIEVEMENT_IDS parity');
check(achs.filter((a) => a.pack === 'Base Game').length === 50, 'Expected 50 Base Game achievements');
check(achs.filter((a) => a.pack === 'Echoes of the Fallen').length === 6, 'Expected 6 Echoes achievements');
check(achs.filter((a) => a.pack === 'The Rising Tide').length === 13, 'Expected 13 Rising Tide achievements');
check(achs[0].id === guide.CHRONICLER_ID && achs[0].grade === 'Platinum', 'ach-16-01 must be The Chronicler Platinum');
check(achs.filter((a) => a.grade === 'Gold').length === 3, 'Expected 3 Gold achievements');
check(achs.filter((a) => a.grade === 'Silver').length === 6, 'Expected 6 Silver achievements');
check(achs.filter((a) => a.grade === 'Bronze').length === 59, 'Expected 59 Bronze achievements');

// 9. Walkthrough cross-link integrity, 100% side-quest coverage, & unique terminal checkIds
const validTrackable = new Set(guide.ALL_TRACKABLE_IDS);
const seenCheckIds = new Map();
const seenLinkedQuestIds = new Set();
for (const step of allSteps) {
  for (const id of step.linkedEnemyIds ?? []) check(enemyIds.has(id), `Step ${step.id}: invalid linkedEnemyId "${id}"`);
  for (const id of step.linkedQuestIds ?? []) {
    check(questIds.has(id), `Step ${step.id}: invalid linkedQuestId "${id}"`);
    seenLinkedQuestIds.add(id);
  }
  for (const id of step.linkedHuntIds ?? []) check(huntIds.has(id), `Step ${step.id}: invalid linkedHuntId "${id}"`);
  for (const id of step.linkedGearIds ?? []) check(gearIds.has(id), `Step ${step.id}: invalid linkedGearId "${id}"`);
  for (const id of step.linkedTrialIds ?? []) check(trialIds.has(id), `Step ${step.id}: invalid linkedTrialId "${id}"`);
  for (const id of step.linkedCuriosityIds ?? []) check(curiosityIds.has(id), `Step ${step.id}: invalid linkedCuriosityId "${id}"`);
  for (const cid of step.checkIds ?? []) {
    check(validTrackable.has(cid), `Step ${step.id}: checkId "${cid}" missing from ALL_TRACKABLE_IDS`);
    check(!seenCheckIds.has(cid), `Duplicate terminal checkId "${cid}" in ${seenCheckIds.get(cid)} and ${step.id}`);
    seenCheckIds.set(cid, step.id);
  }
}

for (const q of quests) {
  check(seenCheckIds.has(q.id), `Side Quest "${q.id}" (${q.title}) missing from STORY_WALKTHROUGH checkIds`);
  check(seenLinkedQuestIds.has(q.id), `Side Quest "${q.id}" (${q.title}) missing from STORY_WALKTHROUGH linkedQuestIds`);
}
for (const r of orchRolls) {
  check(seenCheckIds.has(r.id), `Orchestrion Roll "${r.id}" (${r.title}) missing from STORY_WALKTHROUGH checkIds`);
}

let stepsWithPickups = 0;
let totalStagePickups = 0;
const pickupProgress = {};
for (const step of allSteps) {
  if (step.stagePickups && step.stagePickups.length > 0) {
    stepsWithPickups += 1;
    totalStagePickups += step.stagePickups.length;
    for (const pickup of step.stagePickups) {
      check(Boolean(pickup.item && pickup.location), `Step ${step.id}: incomplete stagePickup`);
      const id = guide.getStagePickupId(step.id, pickup);
      check(!Object.hasOwn(pickupProgress, id), `Step ${step.id}: duplicate pickup ID ${id}`);
      pickupProgress[id] = true;
    }
  }
}
check(stepsWithPickups >= 22, `Expected stagePickups across >=22 walkthrough steps, got ${stepsWithPickups}`);
check(totalStagePickups >= 140, `Expected >=140 notable stagePickups across STORY_WALKTHROUGH, got ${totalStagePickups}`);
const savedPickups = guide.sanitizeCheckedPickups(pickupProgress);
check(
  Object.keys(savedPickups).length === Object.keys(pickupProgress).length,
  'Every stage pickup ID must survive the progress sanitizer and its storage limit',
);

check(
  guide.ALL_TRACKABLE_IDS.length === 340,
  `Expected 340 ALL_TRACKABLE_IDS (263 + 77 rolls), got ${guide.ALL_TRACKABLE_IDS.length}`,
);
const expectedTerminalCheckCount = guide.ALL_TRACKABLE_IDS.length - guide.ALL_STORY_STEP_IDS.length;
check(
  seenCheckIds.size === expectedTerminalCheckCount,
  `STORY_WALKTHROUGH checkIds coverage (${seenCheckIds.size}) must equal all non-step trackables (${expectedTerminalCheckCount})`,
);

// 10. Global ID uniqueness, storage ceiling & 100% progress summary + labels
const globalIds = new Set();
for (const [label, set] of [
  ['Steps', stepIds],
  ['Quests', questIds],
  ['Hunts', huntIds],
  ['Trials', trialIds],
  ['Medals', medalIds],
  ['Curiosities', curiosityIds],
  ['Renown', renownIds],
  ['Orchestrion Groups', orchIds],
  ['Orchestrion Rolls', rollIds],
  ['Enemies', enemyIds],
  ['Full Bestiary', foeIds],
  ['Eikons', eikonIds],
  ['Gear', gearIds],
  ['Materials/Shops', matIds],
  ['Valisthea Shops', shopIds],
  ['Full Inventory', invIds],
  ['Achievements', achIds],
]) {
  for (const id of set) {
    check(!globalIds.has(id), `Global ID collision across catalogs: "${id}" (${label})`);
    globalIds.add(id);
  }
}

check(
  guide.ALL_TRACKABLE_IDS.length <= guide.MAX_CHECKED_KEYS,
  `ALL_TRACKABLE_IDS (${guide.ALL_TRACKABLE_IDS.length}) exceeds MAX_CHECKED_KEYS (${guide.MAX_CHECKED_KEYS})`,
);

const allCoreChecked = Object.fromEntries(
  guide.ALL_TRACKABLE_IDS.filter((id) => id !== guide.CHRONICLER_ID).map((id) => [id, true]),
);
const summary = guide.getProgressSummary(allCoreChecked, 'ps5');
check(
  summary.overallDone === summary.overallTotal &&
    summary.overallPercent === 100 &&
    summary.rollsDone === 77 &&
    summary.rollsTotal === 77 &&
    summary.rollsPercent === 100 &&
    summary.achievementsTotal === 68 &&
    summary.huntsTotal === 32 &&
    summary.chronolithsTotal === 8 &&
    summary.curiositiesTotal === 25,
  `100% progress summary mismatch: ${JSON.stringify(summary)}`,
);

const allCheckableLabelIds = [
  ...guide.ALL_TRACKABLE_IDS,
  ...medals.map((m) => m.id),
  ...renownTiers.map((r) => r.id),
  ...orchRolls.map((r) => r.id),
];
for (const id of allCheckableLabelIds) {
  check(guide.isSafeStorageKey(id), `Checkable ID "${id}" fails shared storage/Firestore key contract`);
  const safeLabel = guide.getProgressLabel(id, true);
  const fullLabel = guide.getProgressLabel(id, false);
  check(safeLabel !== id && fullLabel !== id, `Missing progress label for "${id}"`);
}

const firestoreRulesRaw = await fs.readFile(
  fileURLToPath(new URL('../firestore.rules', sourceRoot)),
  'utf8',
);
const keyAtom = guide.SAFE_STORAGE_KEY_PATTERN.source.slice(1, -1);
check(
  firestoreRulesRaw.includes(`joined.matches('^${keyAtom}(,${keyAtom})*$')`) &&
    firestoreRulesRaw.includes(`c.size() <= ${guide.MAX_CHECKED_KEYS}`),
  'firestore.rules validChecked contract drifted from src/lib/storage.ts SAFE_STORAGE_KEY_PATTERN / MAX_CHECKED_KEYS',
);

// 11. Zero forbidden jargon across src/data/*.ts & src/components/**/*.tsx, and zero fabricated elemental weaknesses
const dataFiles = (await fs.readdir(dataDir)).filter((f) => f.endsWith('.ts'));
const forbiddenJargon = [
  [/\bVerified\b/i, 'Verified'],
  [/\bTODO\b/, 'TODO'],
  [/\bTBD\b/, 'TBD'],
  [/\bFIXME\b/, 'FIXME'],
  [/\bFirebase\b/i, 'Firebase'],
  [/\bFirestore\b/i, 'Firestore'],
  [/(?<!\.)\bJSON\b/i, 'JSON'],
];
const fabricatedElementalPatterns = [
  /\bweak\s+to\s+(?:fire|ice|wind|lightning|earth|light|dark(?:ness)?|water)\b/i,
  /\bweakness(?:es)?:\s*(?:fire|ice|wind|lightning|earth|light|dark(?:ness)?|water)\b/i,
  /\bresists?\s+(?:fire|ice|wind|lightning|earth|light|dark(?:ness)?|water)\b/i,
];

for (const file of dataFiles) {
  const raw = await fs.readFile(path.join(dataDir, file), 'utf8');
  for (const [pat, label] of forbiddenJargon) {
    check(!pat.test(raw), `src/data/${file}: contains forbidden jargon "${label}"`);
  }
  for (const pat of fabricatedElementalPatterns) {
    check(!pat.test(raw), `src/data/${file}: contains fabricated elemental weakness pattern ${pat}`);
  }
}

async function collectTsxFiles(dir) {
  const out = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...(await collectTsxFiles(fullPath)));
    } else if (entry.name.endsWith('.tsx')) {
      out.push(fullPath);
    }
  }
  return out;
}

const componentsDir = fileURLToPath(new URL('./components/', sourceRoot));
const componentFiles = await collectTsxFiles(componentsDir);
for (const fullPath of componentFiles) {
  const rel = path.relative(fileURLToPath(sourceRoot), fullPath).replace(/\\/g, '/');
  const raw = await fs.readFile(fullPath, 'utf8');
  for (const [pat, label] of forbiddenJargon) {
    check(!pat.test(raw), `src/${rel}: contains forbidden jargon "${label}"`);
  }
}

finish(
  `${acts.length} acts, ${allSteps.length} steps (${totalStagePickups} stage pickups across ${stepsWithPickups} steps), ${quests.length} quests (18/58/11), ${marks.length} marks, ${trials.length} trials, ${curiosities.length} curiosities, ${orchRolls.length} rolls, ${enemies.length} combat dossiers, ${fullBestiary.length} full bestiary foes (11 species), ${eikons.length} Eikons (${baseApSum}+${dlcApSum}=${baseApSum + dlcApSum} AP), ${gear.length} gear, ${valistheaShops.length} shops (${totalShopRows} rows), ${fullInv.length} inventory, ${achs.length} trophies, ${guide.ALL_TRACKABLE_IDS.length}/${guide.MAX_CHECKED_KEYS} trackable IDs`,
);
