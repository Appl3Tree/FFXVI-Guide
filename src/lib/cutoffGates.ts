import { ALL_PRE_TIMESKIP_QUEST_IDS, isIdInPlaystyle } from '../data/progressIds';
import type {
  OrchestrionRollEntry,
  PlaystyleMode,
  RecoveryStatus,
  StagePickupEntry,
  StoryActEntry,
} from '../types/guide';

interface DepartureCheckpoint {
  title: string;
  note: string;
  safeLabel?: string;
  untrackedWarning?: string;
  recovery: RecoveryStatus;
  includesCurrentStep?: boolean;
}

const CHECKPOINTS: Readonly<Record<string, DepartureCheckpoint>> = {
  'act1-04': {
    title: 'Before You Leave the Prologue',
    note: 'There are no expiring quests here. Use Stage Replay for missed dungeon pickups.',
    recovery: 'recoverable-replay',
  },
  'act2-07': {
    title: 'Before You Leave Act I — Drake’s Head (#26)',
    note: 'The 18 early side quests and Old Hideaway itself expire permanently at #26 The Crystals’ Curse. Dungeon stage coffers can be replayed at the Arete Stone, and rolls from closed town merchants migrate to Charon’s Toll.',
    safeLabel: 'Safe to Advance — All 18 Expiring Quests Recorded',
    untrackedWarning:
      'Untracked Coffer Check: Confirm you opened the wooden chest beside Kenneth in the Old Hideaway Ale Hall (spawned by Food for Thought) for Badge of Mettle — completing the quest unlocks the chest without looting it, and Old Hideaway vanishes after #26.',
    recovery: 'permanent',
  },
  'act3-09': {
    title: 'Before You Leave Act II',
    note: 'This is a cleanup stop, not a point of no return. Keep Electrum and Orichalcum for crafting; the chapter’s quests and pickups remain available afterward.',
    recovery: 'recoverable-replay',
    includesCurrentStep: true,
  },
  'act4-08': {
    title: 'Before You Leave Act III — Origin and NG+',
    note: 'Reload the Clear Save to finish open quests after Origin. Before starting NG+, collect any one-per-run accessories you want to fuse; the checklist cannot verify your inventory.',
    recovery: 'recoverable-postgame',
  },
  'act5-04': {
    title: 'Before Leaving the Sagespire',
    note: 'Use Stage Replay for missed coffers. Retain the Fallen Enforcer and boss materials for the forge; the checklist cannot verify that you still have them.',
    recovery: 'recoverable-replay',
  },
  'act6-04': {
    title: 'Before Leaving Mysidia',
    note: 'Mysidia’s quests and coffers remain available. Keep both copies of Notched Tang and Aqueous Membrane if crafting all of Haven’s endgame gear.',
    recovery: 'recoverable-postgame',
    includesCurrentStep: true,
  },
  'act7-02': {
    title: 'Before Advancing in Final Fantasy Mode',
    note: 'The forge chain is an inventory safeguard, not a chapter lockout. Check that each Reforged sword is still in your inventory before crafting the next one.',
    recovery: 'permanent-crafting-run',
  },
  'act7-04': {
    title: 'Before Closing the Chronicle',
    note: 'Final Fantasy Mode, Stage Replay and Kairos Gate remain available from your save. There are no more expiring quests.',
    recovery: 'recoverable-postgame',
  },
};

const CRAFTING_DROPS: Readonly<Record<string, string>> = {
  'hunt-06': 'Electrum — Severian',
  'hunt-12': 'Orichalcum — Atlas',
  'hunt-16': 'Orichalcum — Svarog',
  'hunt-21': 'Orichalcum — Gorgimera',
  'hunt-23': 'Primitive Battlehorn — Gobermouch',
  'hunt-26': 'Darksteel — Thanatos',
  'hunt-30': 'Orichalcum — Behemoth King',
  'hunt-32': 'Darksteel — Prince of Death',
};

interface OpenGateItem {
  id: string;
  label: string;
  category: 'Expiring Quest' | 'Quest' | 'Coffer' | 'Key Pickup';
}

export interface PreCutoffGateStatus {
  title: string;
  note: string;
  safeLabel: string;
  untrackedWarning?: string;
  recovery: RecoveryStatus;
  totalAudited: number;
  remainingItems: OpenGateItem[];
  safeToAdvance: boolean;
  cutoffPassed: boolean;
}

export function getStagePickupId(
  stepId: string,
  pickup: Pick<StagePickupEntry, 'item' | 'location' | 'progressId'>,
): string {
  if (pickup.progressId) return pickup.progressId;
  const text = `${pickup.item}|${pickup.location}`;
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `pickup:${stepId}:${(hash >>> 0).toString(16)}`;
}

export function isStagePickupId(id: string): boolean {
  return id.startsWith('pickup:');
}

export function hasPreCutoffGate(stepId: string): boolean {
  return Object.hasOwn(CHECKPOINTS, stepId);
}

export function computePreCutoffGate(
  act: StoryActEntry,
  stepId: string,
  checked: Readonly<Record<string, true>>,
  playstyle: PlaystyleMode,
  labelLookup: (id: string) => string,
  rolls: ReadonlyMap<string, OrchestrionRollEntry>,
  checkedPickups: Readonly<Record<string, true>> = {},
): PreCutoffGateStatus | null {
  if (!hasPreCutoffGate(stepId)) return null;
  const checkpoint = CHECKPOINTS[stepId]!;
  const remainingItems: OpenGateItem[] = [];
  let totalAudited = 0;
  const add = (
    id: string,
    category: OpenGateItem['category'],
    label?: string,
    source: Readonly<Record<string, true>> = checked,
  ) => {
    totalAudited += 1;
    if (source[id] !== true) remainingItems.push({ id, label: label ?? labelLookup(id), category });
  };

  const permanent = stepId === 'act2-07';
  if (permanent) {
    for (const id of ALL_PRE_TIMESKIP_QUEST_IDS) add(id, 'Expiring Quest');
  } else {
    for (const step of act.steps) {
      if (step.id === stepId && !checkpoint.includesCurrentStep) break;
      for (const id of step.checkIds ?? []) {
        if (!isIdInPlaystyle(id, playstyle)) continue;
        if (id.startsWith('sq-')) add(id, 'Quest');
        else if (id.startsWith('cur-')) add(id, 'Key Pickup');
        else if (rolls.get(id)?.acquisitionType === 'Chest') add(id, 'Coffer');
        else if (Object.hasOwn(CRAFTING_DROPS, id)) add(id, 'Key Pickup', CRAFTING_DROPS[id]);
        else if (id === 'ach-16-55') add(id, 'Key Pickup', 'Collect all six Fallen Bits (Bit Fit)');
      }
      if (playstyle === '100%' && step.stagePickups?.length) {
        for (let i = 0; i < step.stagePickups.length; i += 1) {
          const pickup = step.stagePickups[i]!;
          if (pickup.category === 'Orchestrion Roll') continue;
          const cat: OpenGateItem['category'] =
            pickup.category === 'Boss Drop' ||
            pickup.category === 'Fallen Bit' ||
            pickup.category === 'Reflection'
              ? 'Key Pickup'
              : 'Coffer';
          add(
            getStagePickupId(step.id, pickup),
            cat,
            `${pickup.item} — ${pickup.location}`,
            checkedPickups,
          );
        }
      }
      if (step.id === stepId) break;
    }
  }
  return {
    title: checkpoint.title,
    note: checkpoint.note,
    safeLabel: checkpoint.safeLabel ?? 'Safe to Advance — 0 open tracked items',
    untrackedWarning: checkpoint.untrackedWarning,
    recovery: checkpoint.recovery,
    totalAudited,
    remainingItems,
    safeToAdvance: remainingItems.length === 0,
    cutoffPassed: permanent && checked['act2-08'] === true,
  };
}
