import { audit, loadGuide } from './audit-support.mjs';

const { check, finish } = audit('audit-search');

const guide = await loadGuide([
  'lib/search',
  'data/storyWalkthrough',
  'data/sideQuests',
  'data/notoriousMarks',
  'data/chronolithsAndKairos',
  'data/wallAndRolls',
  'data/bestiaryAndEikons',
  'data/fullBestiaryAndShops',
  'data/forgeAndTrophies',
  'data/fullInventory',
]);

const safe = guide.buildSearchIndex(true);
const full = guide.buildSearchIndex(false);

const validViews = new Set([
  'story',
  'quests',
  'hunts',
  'trials',
  'collectibles',
  'bestiary',
  'forge-trophies',
]);

const validAnchorsByView = {
  story: new Set([
    ...guide.STORY_WALKTHROUGH.map((a) => `act-${a.act}`),
    ...guide.STORY_WALKTHROUGH.flatMap((a) => a.steps.map((s) => s.id)),
  ]),
  quests: new Set(guide.SIDE_QUESTS.map((q) => q.id)),
  hunts: new Set(guide.NOTORIOUS_MARKS.map((m) => m.id)),
  trials: new Set([
    ...guide.CHRONOLITH_TRIALS.map((t) => t.id),
    ...guide.MEDALS_OF_VALOR.map((m) => m.id),
    'kairos-gate',
    'arcade-ultimaniac',
  ]),
  collectibles: new Set([
    ...guide.WALL_CURIOSITIES.map((c) => c.id),
    ...guide.PATRON_RENOWN_MILESTONES.map((r) => r.id),
    ...guide.ORCHESTRION_GROUPS.map((o) => o.id),
    ...guide.ORCHESTRION_ROLLS.map((r) => r.id),
  ]),
  bestiary: new Set([
    ...guide.COMBAT_ENEMIES.map((e) => e.id),
    ...guide.FULL_BESTIARY.map((f) => f.id),
    ...guide.EIKON_CODEX.map((e) => e.id),
    'ap-farming',
  ]),
  'forge-trophies': new Set([
    ...guide.FFXVI_GEAR.map((g) => g.id),
    ...guide.LIMITED_MATERIALS_AND_SHOPS.map((m) => m.id),
    ...guide.VALISTHEA_SHOPS.map((s) => s.id),
    ...guide.FULL_INVENTORY.map((i) => i.id),
    ...guide.FFXVI_ACHIEVEMENTS.map((a) => a.id),
    'ng-plus',
  ]),
};

// 1. Structure, unique IDs, all 7 views covered, and valid anchors
for (const [mode, index] of [
  ['safe', safe],
  ['full', full],
]) {
  check(index.length >= 1390, `[${mode}] Expected 1390+ search items, got ${index.length}`);
  check(
    index.filter((i) => i.targetAnchorId?.startsWith('sq-')).length === 87,
    `[${mode}] Expected 87 side quest search items`,
  );
  check(
    index.filter((i) => i.targetAnchorId?.startsWith('roll-')).length === 77,
    `[${mode}] Expected 77 Orchestrion Roll search items`,
  );
  check(
    index.filter((i) => i.targetAnchorId?.startsWith('inv-')).length === 284,
    `[${mode}] Expected 284 Full Inventory search items`,
  );
  check(
    index.filter((i) => i.targetAnchorId?.startsWith('foe-')).length === 638,
    `[${mode}] Expected 638 Full Bestiary search items`,
  );
  check(
    index.filter((i) => i.targetAnchorId?.startsWith('shop-')).length === 17,
    `[${mode}] Expected 17 Valisthea Shop search items`,
  );
  const seen = new Set();
  const coveredViews = new Set();
  for (const item of index) {
    check(Boolean(item.id && item.title && item.subtitle && item.searchText), `[${mode}] Incomplete item ${item.id}`);
    check(validViews.has(item.targetView), `[${mode}] Invalid targetView "${item.targetView}" on ${item.id}`);
    check(!seen.has(item.id), `[${mode}] Duplicate search ID "${item.id}"`);
    seen.add(item.id);
    coveredViews.add(item.targetView);
    if (item.targetAnchorId) {
      check(
        validAnchorsByView[item.targetView]?.has(item.targetAnchorId),
        `[${mode}] Invalid anchor "${item.targetAnchorId}" for view "${item.targetView}" on ${item.id}`,
      );
    }
  }
  for (const v of validViews) {
    check(coveredViews.has(v), `[${mode}] Missing search coverage for view "${v}"`);
  }
}

// 2. ZERO spoiler leaks in buildSearchIndex(true)
const normalize = (value) => String(value ?? '').normalize('NFC').replace(/[’‘]/g, "'").replace(/[‐‑–—]/g, '-');

const spoilerLeakPatterns = [
  [/\bUltimalius\b/i, 'Ultimalius'],
  [/\bUltima(?!\s+Weapon)\b/i, 'Ultima (unguarded)'],
  [/\bThe\s+Shadow\s+Within\b/i, 'The Shadow Within'],
  [/\bInfernal\s+Shadow\b/i, 'Infernal Shadow'],
  [/\bTitan\s+Lost\b/i, 'Titan Lost'],
  [/\bOmega\s+Aionios\b/i, 'Omega Aionios'],
  [/\bOmega(?!\s+(?:Weapon|Nodule))\b/i, 'Omega (unguarded)'],
  [/\bWaljas\b/i, 'Waljas'],
  [/\bLeviathan\b/i, 'Leviathan'],
  [/\bTyphon\b/i, 'Typhon'],
  [/\bBarnabas\b/i, 'Barnabas'],
  [/\bDion\b/i, 'Dion'],
  [/\bHugo\b/i, 'Hugo'],
  [/\bKupka\b/i, 'Kupka'],
  [/\bBenedikta\b/i, 'Benedikta'],
  [/\bCid's\s+death\b/i, "Cid's death"],
  [/\bMythos\b/i, 'Mythos'],
  [/\bAnabella(?:'s)?\s+(?:betrayal|suicide)\b/i, 'Anabella twist'],
  [/\bJoshua\b/i, 'Joshua (post-Prologue survival leak)'],
];

for (const item of safe) {
  const combined = normalize(`${item.title} ${item.subtitle} ${item.badge} ${item.searchText}`);
  for (const [pat, label] of spoilerLeakPatterns) {
    check(!pat.test(combined), `Spoiler leak (${label}) in safe item "${item.id}" (${item.title})`);
  }
}

// 3. Guarded non-spoiler terms MUST be preserved intact in buildSearchIndex(true)
const safeAll = normalize(safe.map((i) => `${i.title} ${i.subtitle} ${i.searchText}`).join('\n'));
for (const preserved of ['Ultima Weapon', 'Omega Weapon', 'Omega Nodule', 'Ultimaniac']) {
  check(safeAll.includes(preserved), `Safe search index MUST preserve "${preserved}"`);
}

// 4. Full search index MUST retain unredacted boss/character names
const fullAll = normalize(full.map((i) => `${i.title} ${i.subtitle} ${i.searchText}`).join('\n'));
for (const expected of [
  'Ultima',
  'Ultimalius',
  'Omega',
  'Leviathan',
  'Barnabas',
  'Hugo',
  'Benedikta',
  'Typhon',
  'Titan Lost',
  'Infernal Shadow',
  'The Shadow Within',
]) {
  check(fullAll.includes(expected), `Full search index missing unredacted term "${expected}"`);
}

// 5. Practical runSearch relevance smoke checks
for (const [query, expectedView, expectedTitlePart] of [
  ['Gotterdammerung', 'forge-trophies', 'Gotterdammerung'],
  ['Ultima Weapon', 'forge-trophies', 'Ultima Weapon'],
  ['Omega Weapon', 'forge-trophies', 'Omega Weapon'],
  ['Assailment Bit', 'forge-trophies', 'Assailment Bit'],
  ['Svarog', 'hunts', 'Svarog'],
  ['Hand of Tethys', 'trials', 'Hand of Tethys'],
  ['Supersoaker', 'forge-trophies', 'Supersoaker'],
  ['Kairos Gate', 'trials', 'Kairos Gate'],
  ['Ultimaniac', 'trials', 'Ultimaniac'],
  ['Ravenwit Walls', 'bestiary', 'AP'],
  ['Find the Flame', 'collectibles', 'Find the Flame'],
  ['Cascade', 'collectibles', 'Cascade'],
  ['Carved in Stone', 'quests', 'Carved in Stone'],
  ['Masamune', 'forge-trophies', 'Masamune'],
  ['Eludium Belt', 'forge-trophies', 'Eludium Belt'],
  ['Last Elixir', 'forge-trophies', 'Last Elixir'],
  ["One Man's Treasure", 'forge-trophies', 'One Man'],
  ['Master Tonberry', 'bestiary', 'Master Tonberry'],
  ['Tonberry King', 'bestiary', 'Tonberry King'],
  ['Nadena', 'forge-trophies', 'Nadena'],
  ['Charon', 'forge-trophies', 'Charon'],
]) {
  const results = guide.runSearch(safe, query, 10);
  check(
    results.some((r) => r.targetView === expectedView && r.title.toLowerCase().includes(expectedTitlePart.toLowerCase())),
    `runSearch(safe, "${query}") failed to match "${expectedTitlePart}" in view "${expectedView}"`,
  );
}

finish(`safe=${safe.length} items (0 leaks, guarded terms intact), full=${full.length} items, 7 views & relevance verified`);
