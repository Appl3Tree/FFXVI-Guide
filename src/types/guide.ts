export type ScopeTag =
  | 'base'
  | 'missable'
  | 'postgame'
  | 'dlc'
  | 'ng-plus'
  | 'platform-specific';

export type GuidePlatform = 'ps5' | 'steam' | 'epic' | 'xbox';

export type PlaystyleMode = 'story' | 'platinum' | '100%';

export type RecoveryStatus =
  | 'permanent'
  | 'permanent-crafting-run'
  | 'recoverable-replay'
  | 'recoverable-postgame'
  | 'recoverable-migration';

export type ActiveView =
  | 'hub'
  | 'story'
  | 'quests'
  | 'hunts'
  | 'trials'
  | 'collectibles'
  | 'bestiary'
  | 'forge-trophies';

export type ValistheaRealm =
  | 'Rosaria'
  | 'Sanbreque'
  | 'Dhalmekia'
  | 'Iron Kingdom'
  | 'Waloed'
  | 'The Hideaway'
  | 'The Sagespire'
  | 'Mysidia'
  | 'Arete Stone'
  | 'Global';

export type StoryStepKind = 'main' | 'cutoff' | 'boss' | 'side' | 'dlc' | 'ng-plus';

export interface StagePickupEntry {
  item: string;
  location: string;
  category?: string;
  recoveryStatus?: RecoveryStatus;
  /** The original pickup key, when an existing pickup is renamed or moved. */
  progressId?: string;
}

export interface BossQuickCard {
  bossId: string;
  name: string;
  spoilerSafeName?: string;
  weakness: string;
  immuneResist: string;
  keyDropOrSteal: string;
  staggerBreak: string;
  killMoveWarning: string;
}

export interface StepShopUnlock {
  trigger: string;
  recommendation?: string;
  merchants: {
    shopId: string;
    vendor: string;
    items: (ShopStockRow & {
      recommended: boolean;
      migrates: boolean;
      availabilityNote?: string;
    })[];
  }[];
}

export interface StepForgeUnlock {
  crafter: string;
  trigger: string;
  recommendation: string;
}

export interface StoryStep {
  id: string;
  title: string;
  safeTitle?: string;
  realm: ValistheaRealm;
  questRange: string;
  kind: StoryStepKind;
  details: string;
  tactics?: string[];
  bossQuickCards?: BossQuickCard[];
  shopUnlocks?: StepShopUnlock[];
  forgeUnlocks?: StepForgeUnlock[];
  stagePickups?: StagePickupEntry[];
  areaEncounters?: string[];
  recoveryStatus?: RecoveryStatus;
  recoveryNote?: string;
  checkIds?: string[];
  missable?: boolean;
  linkedEnemyIds?: string[];
  linkedQuestIds?: string[];
  linkedHuntIds?: string[];
  linkedGearIds?: string[];
  linkedTrialIds?: string[];
  linkedCuriosityIds?: string[];
}

export type WalkthroughStep = StoryStep;

export interface StoryActEntry {
  act: number;
  actCode: string;
  shortLabel: string;
  safeTitle: string;
  realTitle: string;
  realms: string;
  questSpan: string;
  summary: string;
  cutoffWarning?: string;
  steps: StoryStep[];
}

export interface StoryActMeta {
  act: number;
  actCode: string;
  shortLabel: string;
  safeTitle: string;
  realTitle: string;
  realms: string;
  questSpan: string;
  summary: string;
  cutoffWarning?: string;
  stepCount: number;
  stepIds: string[];
  hasCutoff: boolean;
}

export interface SideQuestEntry {
  id: string;
  order?: number;
  title: string;
  phase: 'Pre-Timeskip (Missable!)' | 'Post-Timeskip (Base Game)' | 'Mysidia (Rising Tide DLC)';
  realm: ValistheaRealm;
  location: string;
  giver: string;
  unlockGate: string;
  objectives?: string;
  rewards: string;
  missable?: boolean;
  cutoffNote?: string;
  curiosityReward?: string;
  linkedHuntId?: string;
  tags: ScopeTag[];
}

export interface NotoriousMarkEntry {
  id: string;
  number: number;
  name: string;
  billTitle?: string;
  rank: 'S' | 'A' | 'B' | 'C';
  baseLevel: number;
  ffLevel: number;
  realm: ValistheaRealm;
  location: string;
  unlockCondition: string;
  renown: number;
  baseGil: number;
  baseExp?: number;
  baseAp?: number;
  keyDrops: string;
  tactics: string;
  craftingCritical?: boolean;
  tags: ScopeTag[];
}

export interface ChronolithTimeBonusRow {
  technique: string;
  trigger: string;
  seconds: number;
  kind: 'Universal' | 'Feat' | 'Ability';
  stages: string;
  trapNote?: string;
}

export interface ChronolithStageLoadout {
  stage: number;
  label: string;
  abilities: string[];
  actionWaves?: string;
  ffWaves?: string;
  bossNote?: string;
  ffBossNote?: string;
}

export interface ChronolithAdditionalBonus {
  bonus: string;
  condition: string;
  seconds: number;
}

export interface ChronolithTrialEntry {
  id: string;
  number: number;
  chronolithName: string;
  trialName: string;
  eikon: string;
  realm: ValistheaRealm;
  location: string;
  finalBoss: string;
  rewardAccessory: string;
  rewardEffect: string;
  ffRewardEffect?: string;
  isDlc?: boolean;
  tips: string;
  trapWarning?: string;
  stageLoadouts: ChronolithStageLoadout[];
  timeBonuses: ChronolithTimeBonusRow[];
  tags: ScopeTag[];
}

export interface KairosFixedAttributes {
  mode: 'Action Mode' | 'Final Fantasy Mode';
  level: number;
  hp: number;
  atkStg: number;
  def: number;
  strVitWil: string;
  lockedGear: string;
}

export interface KairosEnhancementPriority {
  priority: number;
  enhancement: string;
  targetRank: string;
  epCost: string;
  reason: string;
}

export interface KairosBoonPriority {
  tier: 'Core S-Rank (Keep Active)' | 'Spare BP S-Rank Order' | 'Standard Clear / Survival';
  boon: string;
  costBp: number;
  duration: string;
  effect: string;
}

export interface KairosCircleRow {
  circle: number;
  isBoss?: boolean;
  isSecret?: boolean;
  actionTime: string;
  ffTime: string;
  keyWalls: string;
  firstTimeReward: string;
  subsequentReward: string;
}

export interface CuriosityEntry {
  id: string;
  number: number;
  name: string;
  category: 'Base Story' | 'Base Signboard (6)' | 'Base Side Quest' | 'Base Chronoliths' | 'Echoes of the Fallen' | 'The Rising Tide';
  unlockCondition: string;
  countsForHoard: boolean;
  tags: ScopeTag[];
}

export interface RenownMilestoneEntry {
  id: string;
  tier: number;
  renown: number;
  donationName: string;
  rewards: string;
  highlight?: boolean;
}

export interface OrchestrionCategoryEntry {
  id: string;
  releaseGroup: string;
  count: number;
  summary: string;
  keyLocations: string;
}

export type OrchestrionReleaseGroup =
  | 'Base Game Launch'
  | 'Free Update v1.21'
  | 'Echoes of the Fallen DLC'
  | 'Free Update v1.31'
  | 'The Rising Tide DLC';

export type OrchestrionAcquisitionType =
  | 'Story / Automatic'
  | 'Merchant'
  | 'Chest'
  | 'Patron’s Whisper'
  | 'Redeemable';

export interface OrchestrionRollEntry {
  id: string;
  number: number;
  title: string;
  releaseGroup: OrchestrionReleaseGroup;
  acquisitionType: OrchestrionAcquisitionType;
  price?: string;
  location: string;
  unlockCondition: string;
  tags: ScopeTag[];
}

export type InventoryCategory =
  | 'Weapon'
  | 'Belt'
  | 'Vambraces'
  | 'Accessory'
  | 'Consumable'
  | 'Material';

export interface InventoryItemEntry {
  id: string;
  name: string;
  category: InventoryCategory;
  baseStatsOrEffect: string;
  ffModeStatsOrEffect?: string;
  buySell?: string;
  source: string;
  notes?: string;
  tags: ScopeTag[];
}

export type FfxviEnemyCategory =
  | 'Dominant / Eikon Boss'
  | 'Story Boss'
  | 'DLC Boss'
  | 'Kairos Gate Boss'
  | 'Enemy Archetype';

export interface CombatEnemyEntry {
  id: string;
  name: string;
  spoilerSafeName?: string;
  category: FfxviEnemyCategory;
  realm: ValistheaRealm;
  questOrLocation: string;
  medalOfValor?: boolean;
  keyDrops?: string;
  telegraphs: string;
  staggerAndCounterTips: string;
  tags: ScopeTag[];
}

export type BestiarySpecies =
  | 'Humanoid'
  | 'Goblin'
  | 'Beast'
  | 'Plant'
  | 'Insect'
  | 'Avian'
  | 'Aquatic'
  | 'Dragon'
  | 'Demon'
  | 'Fallen Automaton'
  | 'Eikon';

export interface FullBestiaryEntry {
  id: string;
  name: string;
  species: BestiarySpecies;
  staggerable: boolean;
  notoriousMark: boolean;
  quests: string;
  drops: string;
  dropEnemies?: string[];
  actionSummary: string;
  ffSummary: string;
  abilities: string[];
  notes: string;
  spoilerName?: string;
  tags: ScopeTag[];
}

export interface ShopStockRow {
  item: string;
  type: string;
  cost: string;
  available: string;
}

export interface ShopEntry {
  id: string;
  name: string;
  location: string;
  notes: string;
  items: ShopStockRow[];
}

export interface EikonCodexEntry {
  id: string;
  name: string;
  spoilerSafeName?: string;
  element: string;
  feat: string;
  abilities: string[];
  ultimate: string;
  apToMaster: number;
  unlockNote: string;
  comboNote: string;
  isDlc?: boolean;
  tags: ScopeTag[];
}

export interface GearEntry {
  id: string;
  name: string;
  slot: 'Weapon' | 'Belt' | 'Vambraces' | 'Accessory' | 'Fallen Bit' | 'Reflection';
  baseStats: string;
  ngPlusStats?: string;
  source: string;
  craftTrapWarning?: string;
  notes: string;
  endgameNotes?: string;
  tags: ScopeTag[];
}

export interface MaterialShopEntry {
  id: string;
  name: string;
  kind: 'Limited Material' | 'Crafting Hub / Merchant';
  supplyOrRealm: string;
  sourcesOrStock: string;
  warningOrTip: string;
  tags: ScopeTag[];
}

export interface MedalOfValorEntry {
  id: string;
  number: number;
  bossName: string;
  spoilerSafeName?: string;
  stage: string;
  tip: string;
  isDlc?: boolean;
}

export interface AchievementEntry {
  id: string;
  name: string;
  pack: 'Base Game' | 'Echoes of the Fallen' | 'The Rising Tide';
  grade: 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
  conditionSafe: string;
  conditionReal?: string;
  guideTip: string;
  missable?: boolean;
  ffModeRequired?: boolean;
  tags: ScopeTag[];
}

export interface GuidePreferences {
  spoilerSafe: boolean;
  theme: 'dark' | 'light';
  platform: GuidePlatform;
  reviewedCutoffs: string[];
  activeAct: number;
  routeBookmark: string;
  hideCompleted: boolean;
  activeScopes: ScopeTag[];
}

export interface GuidePersistedState {
  schemaVersion: 2;
  guideSlug: 'ff16';
  checked: Record<string, true>;
  notes: Record<string, string>;
  preferences: GuidePreferences;
}

export type SyncStatus =
  | 'local-only'
  | 'loading-cloud'
  | 'saved'
  | 'saving'
  | 'conflict'
  | 'error';

export interface SyncConflict {
  localState: GuidePersistedState;
  cloudState: GuidePersistedState;
  addedLocalIds: string[];
  addedCloudIds: string[];
  differingNoteKeys: string[];
  differingCutoffIds: string[];
}

export interface SearchResultItem {
  id: string;
  title: string;
  foldedTitle: string;
  subtitle: string;
  badge: string;
  targetView: ActiveView;
  targetAct?: number;
  targetAnchorId?: string;
  searchText: string;
  tags: ScopeTag[];
}
