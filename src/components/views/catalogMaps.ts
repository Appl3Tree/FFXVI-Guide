// Lazy catalog lookup maps — strictly outside the landing bundle graph.
// NEVER import this module from App.tsx, CodexHubView.tsx, or eager UI shells.
import { COMBAT_ENEMIES } from '../../data/bestiaryAndEikons';
import { CHRONOLITH_TRIALS, KAIROS_GATE_GUIDE, type KairosGateGuide } from '../../data/chronolithsAndKairos';
import { FFXVI_ACHIEVEMENTS, FFXVI_GEAR } from '../../data/forgeAndTrophies';
import { NOTORIOUS_MARKS } from '../../data/notoriousMarks';
import { SIDE_QUESTS } from '../../data/sideQuests';
import { ORCHESTRION_ROLLS, WALL_CURIOSITIES } from '../../data/wallAndRolls';
import type {
  AchievementEntry,
  ChronolithTrialEntry,
  CombatEnemyEntry,
  CuriosityEntry,
  GearEntry,
  NotoriousMarkEntry,
  OrchestrionRollEntry,
  SideQuestEntry,
} from '../../types/guide';

let enemyMap: Map<string, CombatEnemyEntry> | undefined;
let questMap: Map<string, SideQuestEntry> | undefined;
let huntMap: Map<string, NotoriousMarkEntry> | undefined;
let gearMap: Map<string, GearEntry> | undefined;
let trialMap: Map<string, ChronolithTrialEntry> | undefined;
let curiosityMap: Map<string, CuriosityEntry> | undefined;
let achievementMap: Map<string, AchievementEntry> | undefined;
let rollMap: Map<string, OrchestrionRollEntry> | undefined;
let idToNameMap: Map<string, string> | undefined;
let preTimeskipQuestsCache: SideQuestEntry[] | undefined;

export function getEnemyMap(): ReadonlyMap<string, CombatEnemyEntry> {
  return (enemyMap ??= new Map(COMBAT_ENEMIES.map((e) => [e.id, e])));
}

export function getQuestMap(): ReadonlyMap<string, SideQuestEntry> {
  return (questMap ??= new Map(SIDE_QUESTS.map((q) => [q.id, q])));
}

export function getHuntMap(): ReadonlyMap<string, NotoriousMarkEntry> {
  return (huntMap ??= new Map(NOTORIOUS_MARKS.map((m) => [m.id, m])));
}

export function getGearMap(): ReadonlyMap<string, GearEntry> {
  return (gearMap ??= new Map(FFXVI_GEAR.map((g) => [g.id, g])));
}

export function getTrialMap(): ReadonlyMap<string, ChronolithTrialEntry> {
  return (trialMap ??= new Map(CHRONOLITH_TRIALS.map((t) => [t.id, t])));
}

export function getKairosGateGuide(): KairosGateGuide {
  return KAIROS_GATE_GUIDE;
}

export function getCuriosityMap(): ReadonlyMap<string, CuriosityEntry> {
  return (curiosityMap ??= new Map(WALL_CURIOSITIES.map((c) => [c.id, c])));
}

export function getAchievementMap(): ReadonlyMap<string, AchievementEntry> {
  return (achievementMap ??= new Map(FFXVI_ACHIEVEMENTS.map((a) => [a.id, a])));
}

export function getRollMap(): ReadonlyMap<string, OrchestrionRollEntry> {
  return (rollMap ??= new Map(ORCHESTRION_ROLLS.map((r) => [r.id, r])));
}

export function getPreTimeskipQuests(): readonly SideQuestEntry[] {
  return (preTimeskipQuestsCache ??= SIDE_QUESTS.filter((q) => Boolean(q.missable)));
}

export function getIdToDisplayNameMap(): ReadonlyMap<string, string> {
  if (idToNameMap) return idToNameMap;
  const map = new Map<string, string>();
  for (const q of SIDE_QUESTS) map.set(q.id, q.title);
  for (const m of NOTORIOUS_MARKS) map.set(m.id, m.name);
  for (const c of WALL_CURIOSITIES) map.set(c.id, c.name);
  for (const r of ORCHESTRION_ROLLS) map.set(r.id, r.title);
  for (const t of CHRONOLITH_TRIALS) map.set(t.id, t.chronolithName);
  for (const g of FFXVI_GEAR) map.set(g.id, g.name);
  for (const e of COMBAT_ENEMIES) map.set(e.id, e.name);
  for (const a of FFXVI_ACHIEVEMENTS) map.set(a.id, a.name);
  idToNameMap = map;
  return map;
}
