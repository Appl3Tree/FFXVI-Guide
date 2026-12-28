// Pure ID arrays & progress summary calculator — ZERO imports for optimal bundle splitting.

export type ProgressPlatform = 'ps5' | 'steam' | 'epic' | 'xbox';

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

export const ALL_SIDE_QUEST_IDS: string[] = numberedIds('sq', 87, 2);
export const ALL_PRE_TIMESKIP_QUEST_IDS: string[] = ALL_SIDE_QUEST_IDS.slice(0, 18);
export const ALL_HUNT_IDS: string[] = numberedIds('hunt', 32, 2);
export const ALL_CHRONOLITH_IDS: string[] = numberedIds('trial', 8, 2);
export const ALL_CURIOSITY_IDS: string[] = numberedIds('cur', 25, 2);
export const BASE_CURIOSITY_IDS: string[] = ALL_CURIOSITY_IDS.slice(0, 22);
export const ALL_ORCHESTRION_ROLL_IDS: string[] = numberedIds('roll', 77, 2);

export const CHRONICLER_ID = 'ach-16-01';
export const ALL_ACHIEVEMENT_IDS: string[] = numberedIds('ach-16', 69, 2);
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

export interface ProgressSummary {
  platform: ProgressPlatform;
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
): ProgressSummary {
  const storyDone = countChecked(ALL_STORY_STEP_IDS, checked);
  const preTimeskipDone = countChecked(ALL_PRE_TIMESKIP_QUEST_IDS, checked);
  const questsDone = countChecked(ALL_SIDE_QUEST_IDS, checked);
  const huntsDone = countChecked(ALL_HUNT_IDS, checked);
  const chronolithsDone = countChecked(ALL_CHRONOLITH_IDS, checked);
  const curiositiesDone = countChecked(ALL_CURIOSITY_IDS, checked);
  const baseCuriositiesDone = countChecked(BASE_CURIOSITY_IDS, checked);
  const rollsDone = countChecked(ALL_ORCHESTRION_ROLL_IDS, checked);
  const achievementsDone = countChecked(CORE_ACHIEVEMENT_IDS, checked);
  const chroniclerDone = Object.prototype.hasOwnProperty.call(checked, CHRONICLER_ID);
  const allAchievementsDone = achievementsDone + (chroniclerDone ? 1 : 0);

  // Core 100% denominator excludes ach-16-01 (The Chronicler Platinum meta-trophy)
  // so completing all 68 concrete achievements + all guide items reaches an exact 100%.
  const overallDone =
    storyDone +
    questsDone +
    huntsDone +
    chronolithsDone +
    curiositiesDone +
    rollsDone +
    achievementsDone;

  const overallTotal =
    ALL_STORY_STEP_IDS.length +
    ALL_SIDE_QUEST_IDS.length +
    ALL_HUNT_IDS.length +
    ALL_CHRONOLITH_IDS.length +
    ALL_CURIOSITY_IDS.length +
    ALL_ORCHESTRION_ROLL_IDS.length +
    CORE_ACHIEVEMENT_IDS.length;

  return {
    platform,
    storyDone,
    storyTotal: ALL_STORY_STEP_IDS.length,
    storyPercent: toPercent(storyDone, ALL_STORY_STEP_IDS.length),
    preTimeskipDone,
    preTimeskipTotal: ALL_PRE_TIMESKIP_QUEST_IDS.length,
    preTimeskipPercent: toPercent(preTimeskipDone, ALL_PRE_TIMESKIP_QUEST_IDS.length),
    questsDone,
    questsTotal: ALL_SIDE_QUEST_IDS.length,
    questsPercent: toPercent(questsDone, ALL_SIDE_QUEST_IDS.length),
    huntsDone,
    huntsTotal: ALL_HUNT_IDS.length,
    huntsPercent: toPercent(huntsDone, ALL_HUNT_IDS.length),
    chronolithsDone,
    chronolithsTotal: ALL_CHRONOLITH_IDS.length,
    chronolithsPercent: toPercent(chronolithsDone, ALL_CHRONOLITH_IDS.length),
    curiositiesDone,
    curiositiesTotal: ALL_CURIOSITY_IDS.length,
    curiositiesPercent: toPercent(curiositiesDone, ALL_CURIOSITY_IDS.length),
    baseCuriositiesDone,
    baseCuriositiesTotal: BASE_CURIOSITY_IDS.length,
    rollsDone,
    rollsTotal: ALL_ORCHESTRION_ROLL_IDS.length,
    rollsPercent: toPercent(rollsDone, ALL_ORCHESTRION_ROLL_IDS.length),
    achievementsDone,
    achievementsTotal: CORE_ACHIEVEMENT_IDS.length,
    achievementsPercent: toPercent(achievementsDone, CORE_ACHIEVEMENT_IDS.length),
    chroniclerDone,
    allAchievementsDone,
    allAchievementsTotal: ALL_ACHIEVEMENT_IDS.length,
    overallDone,
    overallTotal,
    overallPercent: toPercent(overallDone, overallTotal),
  };
}
