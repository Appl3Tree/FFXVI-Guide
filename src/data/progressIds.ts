// Pure ID arrays & progress summary calculator — ZERO imports for optimal bundle splitting.

export type ProgressPlatform = 'ps5' | 'steam' | 'epic' | 'xbox';
export type ProgressPlaystyle = 'story' | 'platinum' | '100%';

function numberedIds(prefix: string, total: number, width: number): string[] {
  return Array.from({ length: total }, (_, i) => `${prefix}-${String(i + 1).padStart(width, '0')}`);
}

export const ALL_STORY_STEP_IDS: string[] = [
  'act1-01',
  'act1-02',
  'act1-03',
  'act1-04',
  'act2-01',
  'act2-02',
  'act2-03',
  'act2-04',
  'act2-05',
  'act2-06',
  'act2-07',
  'act2-08',
  'act3-01',
  'act3-02',
  'act3-03',
  'act3-04',
  'act3-05',
  'act3-06',
  'act3-07',
  'act3-08',
  'act3-09',
  'act4-01',
  'act4-02',
  'act4-03',
  'act4-04',
  'act4-05',
  'act4-06',
  'act4-07',
  'act4-08',
  'act4-09',
  'act5-01',
  'act5-02',
  'act5-03',
  'act5-04',
  'act6-01',
  'act6-02',
  'act6-03',
  'act6-04',
  'act7-01',
  'act7-02',
  'act7-03',
  'act7-04',
];

export const BASE_STORY_STEP_IDS: string[] = ALL_STORY_STEP_IDS.filter(
  (id) => !id.startsWith('act5-') && !id.startsWith('act6-') && !id.startsWith('act7-'),
);
// Platinum requires Base Acts I–IV plus NG+ Final Fantasy Mode & Base AP Masterclass (excludes DLC acts 5-6 & Kairos act7-03).
export const PLATINUM_STORY_STEP_IDS: string[] = [
  ...BASE_STORY_STEP_IDS,
  'act7-01',
  'act7-02',
  'act7-04',
];

export const ALL_SIDE_QUEST_IDS: string[] = numberedIds('sq', 87, 2);
export const ALL_PRE_TIMESKIP_QUEST_IDS: string[] = ALL_SIDE_QUEST_IDS.slice(0, 18);
export const MYSIDIA_SIDE_QUEST_IDS: string[] = ALL_SIDE_QUEST_IDS.slice(38, 49);
export const BASE_SIDE_QUEST_IDS: string[] = ALL_SIDE_QUEST_IDS.filter(
  (id) => !MYSIDIA_SIDE_QUEST_IDS.includes(id),
);

export const ALL_HUNT_IDS: string[] = numberedIds('hunt', 32, 2);
export const ALL_CHRONOLITH_IDS: string[] = numberedIds('trial', 8, 2);
export const BASE_CHRONOLITH_IDS: string[] = ALL_CHRONOLITH_IDS.slice(0, 7);
export const ALL_CURIOSITY_IDS: string[] = numberedIds('cur', 25, 2);
export const BASE_CURIOSITY_IDS: string[] = ALL_CURIOSITY_IDS.slice(0, 22);
export const ALL_ORCHESTRION_ROLL_IDS: string[] = numberedIds('roll', 77, 2);

export const CHRONICLER_ID = 'ach-16-01';
export const ALL_ACHIEVEMENT_IDS: string[] = numberedIds('ach-16', 69, 2);
export const BASE_ACHIEVEMENT_IDS: string[] = ALL_ACHIEVEMENT_IDS.slice(0, 50);
export const BASE_CORE_ACHIEVEMENT_IDS: string[] = BASE_ACHIEVEMENT_IDS.filter(
  (id) => id !== CHRONICLER_ID,
);
export const CORE_ACHIEVEMENT_IDS: string[] = ALL_ACHIEVEMENT_IDS.filter(
  (id) => id !== CHRONICLER_ID,
);

export const ALL_TRACKABLE_IDS: string[] = [
  ...ALL_STORY_STEP_IDS,
  ...ALL_SIDE_QUEST_IDS,
  ...ALL_HUNT_IDS,
  ...ALL_CHRONOLITH_IDS,
  ...ALL_CURIOSITY_IDS,
  ...ALL_ORCHESTRION_ROLL_IDS,
  ...ALL_ACHIEVEMENT_IDS,
];

const STORY_MODE_ID_SET: Record<string, true> = Object.create(null);
for (const id of [...BASE_STORY_STEP_IDS, ...ALL_PRE_TIMESKIP_QUEST_IDS]) {
  STORY_MODE_ID_SET[id] = true;
}

const PLATINUM_MODE_ID_SET: Record<string, true> = Object.create(null);
for (const id of [
  ...PLATINUM_STORY_STEP_IDS,
  ...BASE_SIDE_QUEST_IDS,
  ...ALL_HUNT_IDS,
  ...BASE_CHRONOLITH_IDS,
  ...BASE_CURIOSITY_IDS,
  ...BASE_ACHIEVEMENT_IDS,
]) {
  PLATINUM_MODE_ID_SET[id] = true;
}

export function isIdInPlaystyle(id: string, playstyle: ProgressPlaystyle): boolean {
  if (playstyle === '100%') return true;
  if (playstyle === 'story') {
    return Object.prototype.hasOwnProperty.call(STORY_MODE_ID_SET, id);
  }
  return Object.prototype.hasOwnProperty.call(PLATINUM_MODE_ID_SET, id);
}

export function isActInPlaystyle(act: number, playstyle: ProgressPlaystyle): boolean {
  if (playstyle === '100%') return true;
  if (playstyle === 'story') return act >= 1 && act <= 4;
  return (act >= 1 && act <= 4) || act === 7;
}

export function getPlaystyleStepIds(playstyle: ProgressPlaystyle): string[] {
  if (playstyle === 'story') return BASE_STORY_STEP_IDS;
  if (playstyle === 'platinum') return PLATINUM_STORY_STEP_IDS;
  return ALL_STORY_STEP_IDS;
}

export interface ProgressSummary {
  platform: ProgressPlatform;
  playstyle: ProgressPlaystyle;
  storyDone: number;
  storyTotal: number;
  storyPercent: number;
  preTimeskipDone: number;
  preTimeskipTotal: number;
  preTimeskipPercent: number;
  questsDone: number;
  questsTotal: number;
  questsPercent: number;
  huntsDone: number;
  huntsTotal: number;
  huntsPercent: number;
  chronolithsDone: number;
  chronolithsTotal: number;
  chronolithsPercent: number;
  curiositiesDone: number;
  curiositiesTotal: number;
  curiositiesPercent: number;
  baseCuriositiesDone: number;
  baseCuriositiesTotal: number;
  rollsDone: number;
  rollsTotal: number;
  rollsPercent: number;
  achievementsDone: number;
  achievementsTotal: number;
  achievementsPercent: number;
  chroniclerDone: boolean;
  allAchievementsDone: number;
  allAchievementsTotal: number;
  overallDone: number;
  overallTotal: number;
  overallPercent: number;
}

function countChecked(ids: string[], checked: Record<string, true>): number {
  let count = 0;
  for (const id of ids) {
    if (Object.prototype.hasOwnProperty.call(checked, id)) count += 1;
  }
  return count;
}

function toPercent(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.floor((done * 100) / total);
}

export function getProgressSummary(
  checked: Record<string, true>,
  platform: ProgressPlatform = 'ps5',
  playstyle: ProgressPlaystyle = '100%',
): ProgressSummary {
  const storyIds = getPlaystyleStepIds(playstyle);
  const questIds =
    playstyle === 'story'
      ? ALL_PRE_TIMESKIP_QUEST_IDS
      : playstyle === 'platinum'
        ? BASE_SIDE_QUEST_IDS
        : ALL_SIDE_QUEST_IDS;
  const huntIds = playstyle === 'story' ? [] : ALL_HUNT_IDS;
  const chronolithIds =
    playstyle === 'story'
      ? []
      : playstyle === 'platinum'
        ? BASE_CHRONOLITH_IDS
        : ALL_CHRONOLITH_IDS;
  const curiosityIds =
    playstyle === 'story'
      ? []
      : playstyle === 'platinum'
        ? BASE_CURIOSITY_IDS
        : ALL_CURIOSITY_IDS;
  const rollIds = playstyle === '100%' ? ALL_ORCHESTRION_ROLL_IDS : [];
  const coreAchievementIds =
    playstyle === 'story'
      ? []
      : playstyle === 'platinum'
        ? BASE_CORE_ACHIEVEMENT_IDS
        : CORE_ACHIEVEMENT_IDS;
  const allAchievementIds =
    playstyle === 'story'
      ? []
      : playstyle === 'platinum'
        ? BASE_ACHIEVEMENT_IDS
        : ALL_ACHIEVEMENT_IDS;

  const storyDone = countChecked(storyIds, checked);
  const preTimeskipDone = countChecked(ALL_PRE_TIMESKIP_QUEST_IDS, checked);
  const questsDone = countChecked(questIds, checked);
  const huntsDone = countChecked(huntIds, checked);
  const chronolithsDone = countChecked(chronolithIds, checked);
  const curiositiesDone = countChecked(curiosityIds, checked);
  const baseCuriositiesDone = countChecked(BASE_CURIOSITY_IDS, checked);
  const rollsDone = countChecked(rollIds, checked);
  const achievementsDone = countChecked(coreAchievementIds, checked);
  const chroniclerDone = Object.prototype.hasOwnProperty.call(checked, CHRONICLER_ID);
  const allAchievementsDone =
    playstyle === 'story' ? 0 : achievementsDone + (chroniclerDone ? 1 : 0);

  // Core denominator excludes ach-16-01 (The Chronicler Platinum meta-trophy)
  // so completing all concrete achievements + guide items in the active playstyle reaches 100%.
  const overallDone =
    storyDone +
    questsDone +
    huntsDone +
    chronolithsDone +
    curiositiesDone +
    rollsDone +
    achievementsDone;

  const overallTotal =
    storyIds.length +
    questIds.length +
    huntIds.length +
    chronolithIds.length +
    curiosityIds.length +
    rollIds.length +
    coreAchievementIds.length;

  return {
    platform,
    playstyle,
    storyDone,
    storyTotal: storyIds.length,
    storyPercent: toPercent(storyDone, storyIds.length),
    preTimeskipDone,
    preTimeskipTotal: ALL_PRE_TIMESKIP_QUEST_IDS.length,
    preTimeskipPercent: toPercent(preTimeskipDone, ALL_PRE_TIMESKIP_QUEST_IDS.length),
    questsDone,
    questsTotal: questIds.length,
    questsPercent: toPercent(questsDone, questIds.length),
    huntsDone,
    huntsTotal: huntIds.length,
    huntsPercent: toPercent(huntsDone, huntIds.length),
    chronolithsDone,
    chronolithsTotal: chronolithIds.length,
    chronolithsPercent: toPercent(chronolithsDone, chronolithIds.length),
    curiositiesDone,
    curiositiesTotal: curiosityIds.length,
    curiositiesPercent: toPercent(curiositiesDone, curiosityIds.length),
    baseCuriositiesDone,
    baseCuriositiesTotal: BASE_CURIOSITY_IDS.length,
    rollsDone,
    rollsTotal: rollIds.length,
    rollsPercent: toPercent(rollsDone, rollIds.length),
    achievementsDone,
    achievementsTotal: coreAchievementIds.length,
    achievementsPercent: toPercent(achievementsDone, coreAchievementIds.length),
    chroniclerDone,
    allAchievementsDone,
    allAchievementsTotal: allAchievementIds.length,
    overallDone,
    overallTotal,
    overallPercent: toPercent(overallDone, overallTotal),
  };
}
