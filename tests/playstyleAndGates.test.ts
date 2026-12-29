import { describe, expect, it } from 'vitest';
import {
  ALL_ACHIEVEMENT_IDS,
  ALL_CHRONOLITH_IDS,
  ALL_CURIOSITY_IDS,
  ALL_HUNT_IDS,
  ALL_ORCHESTRION_ROLL_IDS,
  ALL_PRE_TIMESKIP_QUEST_IDS,
  ALL_SIDE_QUEST_IDS,
  ALL_STORY_STEP_IDS,
  ALL_TRACKABLE_IDS,
  BASE_CHRONOLITH_IDS,
  BASE_CORE_ACHIEVEMENT_IDS,
  BASE_CURIOSITY_IDS,
  BASE_SIDE_QUEST_IDS,
  BASE_STORY_STEP_IDS,
  CHRONICLER_ID,
  MYSIDIA_SIDE_QUEST_IDS,
  PLATINUM_STORY_STEP_IDS,
  getProgressSummary,
  isActInPlaystyle,
  isIdInPlaystyle,
} from '../src/data/progressIds';
import { getProgressLabel } from '../src/data/progressLabels';
import { VALISTHEA_SHOPS } from '../src/data/fullBestiaryAndShops';
import { STORY_WALKTHROUGH } from '../src/data/storyWalkthrough';
import { ORCHESTRION_ROLLS } from '../src/data/wallAndRolls';
import {
  COMPANION_MIRROR_KEY,
  buildCompanionMirrorPayload,
  getCompanionStepId,
  getNextMissableCutoffInfo,
  readCompanionSettings,
  sanitizeCompanionSettings,
  writeCompanionMirror,
} from '../src/lib/companionMirror';
import { computePreCutoffGate, getStagePickupId, hasPreCutoffGate } from '../src/lib/cutoffGates';
import {
  createDefaultState,
  hashPersistedState,
  parsePersistedState,
  toCloudPreferences,
} from '../src/lib/storage';
import { GuideSyncEngine } from '../src/lib/syncEngine';
import type { GuidePersistedState } from '../src/types/guide';

function toChecked(ids: readonly string[]): Record<string, true> {
  const out: Record<string, true> = {};
  for (const id of ids) out[id] = true;
  return out;
}

const ROLL_MAP = new Map(ORCHESTRION_ROLLS.map((r) => [r.id, r]));

describe('Phase 5 Playstyle Modes, Pre-Cutoff Safe-to-Advance Gates & Companion Mirror', () => {
  it('recalculates completion % accurately across Story, Platinum, and True 100% while NEVER excluding permanent missables', () => {
    const storyEmpty = getProgressSummary({}, 'ps5', 'story');
    expect(storyEmpty.playstyle).toBe('story');
    expect(storyEmpty.storyTotal).toBe(30);
    expect(storyEmpty.questsTotal).toBe(18);
    expect(storyEmpty.huntsTotal).toBe(0);
    expect(storyEmpty.chronolithsTotal).toBe(0);
    expect(storyEmpty.curiositiesTotal).toBe(0);
    expect(storyEmpty.rollsTotal).toBe(0);
    expect(storyEmpty.achievementsTotal).toBe(0);
    expect(storyEmpty.overallTotal).toBe(48);
    expect(storyEmpty.overallPercent).toBe(0);

    for (const qId of ALL_PRE_TIMESKIP_QUEST_IDS) {
      expect(isIdInPlaystyle(qId, 'story')).toBe(true);
      expect(isIdInPlaystyle(qId, 'platinum')).toBe(true);
      expect(isIdInPlaystyle(qId, '100%')).toBe(true);
    }
    expect(isActInPlaystyle(2, 'story')).toBe(true);
    expect(isActInPlaystyle(5, 'story')).toBe(false);
    expect(isActInPlaystyle(6, 'story')).toBe(false);
    expect(isActInPlaystyle(7, 'story')).toBe(false);

    const storyComplete = getProgressSummary(
      toChecked([...BASE_STORY_STEP_IDS, ...ALL_PRE_TIMESKIP_QUEST_IDS]),
      'ps5',
      'story',
    );
    expect(storyComplete.overallDone).toBe(48);
    expect(storyComplete.overallTotal).toBe(48);
    expect(storyComplete.overallPercent).toBe(100);

    expect(BASE_SIDE_QUEST_IDS.length).toBe(76);
    expect(MYSIDIA_SIDE_QUEST_IDS.length).toBe(11);
    expect(PLATINUM_STORY_STEP_IDS.length).toBe(33);
    expect(BASE_CHRONOLITH_IDS.length).toBe(7);
    expect(BASE_CURIOSITY_IDS.length).toBe(22);
    expect(BASE_CORE_ACHIEVEMENT_IDS.length).toBe(49);
    expect(isActInPlaystyle(7, 'platinum')).toBe(true);
    expect(isActInPlaystyle(5, 'platinum')).toBe(false);
    expect(isIdInPlaystyle('trial-08', 'platinum')).toBe(false);
    expect(isIdInPlaystyle('sq-39', 'platinum')).toBe(false);
    expect(isIdInPlaystyle('roll-01', 'platinum')).toBe(false);
    expect(isIdInPlaystyle('ach-16-51', 'platinum')).toBe(false);
    expect(isIdInPlaystyle('ach-16-50', 'platinum')).toBe(true);

    const platinumAllIds = [
      ...PLATINUM_STORY_STEP_IDS,
      ...BASE_SIDE_QUEST_IDS,
      ...ALL_HUNT_IDS,
      ...BASE_CHRONOLITH_IDS,
      ...BASE_CURIOSITY_IDS,
      ...BASE_CORE_ACHIEVEMENT_IDS,
    ];
    const platComplete = getProgressSummary(toChecked(platinumAllIds), 'ps5', 'platinum');
    expect(platComplete.overallTotal).toBe(219);
    expect(platComplete.overallDone).toBe(219);
    expect(platComplete.overallPercent).toBe(100);
    expect(platComplete.rollsTotal).toBe(0);
    expect(platComplete.allAchievementsTotal).toBe(50);

    const fullComplete = getProgressSummary(
      toChecked(ALL_TRACKABLE_IDS.filter((id) => id !== CHRONICLER_ID)),
      'ps5',
      '100%',
    );
    expect(fullComplete.overallTotal).toBe(339);
    expect(fullComplete.overallDone).toBe(339);
    expect(fullComplete.overallPercent).toBe(100);
    expect(fullComplete.storyTotal).toBe(ALL_STORY_STEP_IDS.length);
    expect(fullComplete.questsTotal).toBe(ALL_SIDE_QUEST_IDS.length);
    expect(fullComplete.chronolithsTotal).toBe(ALL_CHRONOLITH_IDS.length);
    expect(fullComplete.curiositiesTotal).toBe(ALL_CURIOSITY_IDS.length);
    expect(fullComplete.rollsTotal).toBe(ALL_ORCHESTRION_ROLL_IDS.length);
    expect(fullComplete.allAchievementsTotal).toBe(ALL_ACHIEVEMENT_IDS.length);
  });

  it('auto-computes live Pre-Cutoff Safe-to-Advance gate on Act I Pre-Drake’s-Head PONR (act2-07) across all playstyles', () => {
    const act2 = STORY_WALKTHROUGH.find((a) => a.act === 2)!;
    expect(hasPreCutoffGate('act2-07')).toBe(true);

    for (const mode of ['story', 'platinum', '100%'] as const) {
      const initialGate = computePreCutoffGate(
        act2,
        'act2-07',
        {},
        mode,
        (id) => getProgressLabel(id, true),
        ROLL_MAP,
      );
      expect(initialGate).not.toBeNull();
      expect(initialGate!.safeToAdvance).toBe(false);
      expect(initialGate!.cutoffPassed).toBe(false);
      expect(initialGate!.recovery).toBe('permanent');
      expect(initialGate!.totalAudited).toBe(18);
      expect(initialGate!.remainingItems.length).toBe(18);
    }

    // Checking 17 of 18 leaves strictly the 1 unchecked quest
    const seventeenChecked = toChecked(ALL_PRE_TIMESKIP_QUEST_IDS.slice(0, 17));
    const oneLeftGate = computePreCutoffGate(
      act2,
      'act2-07',
      seventeenChecked,
      'story',
      (id) => getProgressLabel(id, true),
      ROLL_MAP,
    );
    expect(oneLeftGate!.safeToAdvance).toBe(false);
    expect(oneLeftGate!.remainingItems.map((i) => i.id)).toEqual(['sq-18']);

    // If act2-08 (Drake's Head) is already completed with sq-18 open, cutoffPassed flags truthfully
    const passedGate = computePreCutoffGate(
      act2,
      'act2-07',
      { ...seventeenChecked, 'act2-08': true },
      'story',
      (id) => getProgressLabel(id, true),
      ROLL_MAP,
    );
    expect(passedGate!.cutoffPassed).toBe(true);
    expect(passedGate!.safeToAdvance).toBe(false);

    // Checking all 18 flips the gate to green Safe to Advance, scoped to quests while preserving the Badge of Mettle coffer warning!
    const allEighteenChecked = toChecked(ALL_PRE_TIMESKIP_QUEST_IDS);
    const clearGate = computePreCutoffGate(
      act2,
      'act2-07',
      allEighteenChecked,
      'story',
      (id) => getProgressLabel(id, true),
      ROLL_MAP,
    );
    expect(clearGate!.safeToAdvance).toBe(true);
    expect(clearGate!.remainingItems).toEqual([]);
    expect(clearGate!.safeLabel).toContain('18 Expiring Quests');
    expect(clearGate!.untrackedWarning).toContain('Badge of Mettle');
  });

  it('scopes Act III & Sagespire gates strictly to open quests, coffers, and key pickups (no future post-boss unlocks)', () => {
    const act4 = STORY_WALKTHROUGH.find((a) => a.act === 4)!;
    const gate = computePreCutoffGate(
      act4,
      'act4-08',
      {},
      'platinum',
      (id) => getProgressLabel(id, true),
      ROLL_MAP,
    );
    expect(gate).not.toBeNull();
    expect(gate!.safeToAdvance).toBe(false);
    const remainingIds = gate!.remainingItems.map((i) => i.id);
    // Mandatory DLC prereqs + Gotterdammerung crafting hunts + Base curiosities appear
    expect(remainingIds).toContain('sq-82');
    expect(remainingIds).toContain('sq-33');
    expect(remainingIds).toContain('hunt-23');
    expect(remainingIds).toContain('hunt-26');
    expect(remainingIds).toContain('hunt-32');
    expect(remainingIds).toContain('cur-22');
    // Orchestrion rolls & trophies do not pollute Platinum gate
    expect(remainingIds.some((id) => id.startsWith('roll-'))).toBe(false);
    expect(remainingIds.some((id) => id.startsWith('ach-'))).toBe(false);

    const cleared = computePreCutoffGate(
      act4,
      'act4-08',
      toChecked(remainingIds),
      'platinum',
      (id) => getProgressLabel(id, true),
      ROLL_MAP,
    );
    expect(cleared!.safeToAdvance).toBe(true);

    // Sagespire gate at act5-04 only checks pre-boss Sagespire pickups (Bit Fit + Worm Mounts chest roll), NOT post-clear Eikonoklasm (roll-69)
    const act5 = STORY_WALKTHROUGH.find((a) => a.act === 5)!;
    const echoesGate = computePreCutoffGate(
      act5,
      'act5-04',
      {},
      '100%',
      (id) => getProgressLabel(id, true),
      ROLL_MAP,
    );
    expect(echoesGate).not.toBeNull();
    const echoesIds = echoesGate!.remainingItems.map((i) => i.id);
    expect(echoesIds).toContain('roll-68');
    expect(echoesIds).toContain('ach-16-55');
    expect(echoesIds).not.toContain('roll-69');
  });

  it('keeps Act II departure gate OPEN in True 100% when a single Drake’s Breath wooden chest is skipped', () => {
    const act3 = STORY_WALKTHROUGH.find((a) => a.act === 3)!;
    const fullInitial = computePreCutoffGate(
      act3,
      'act3-09',
      {},
      '100%',
      (id) => getProgressLabel(id, true),
      ROLL_MAP,
      {},
    );
    expect(fullInitial).not.toBeNull();
    expect(fullInitial!.safeToAdvance).toBe(false);

    const drakesBreathStep = act3.steps.find((s) => s.id === 'act3-03')!;
    const drakesBreathWooden = drakesBreathStep.stagePickups!.find(
      (p) => p.category === 'Stage Coffer' && p.location.includes('Drake’s Breath') && p.location.includes('Wooden Chest'),
    );
    expect(drakesBreathWooden).toBeDefined();
    const skippedChestId = getStagePickupId('act3-03', drakesBreathWooden!);

    const allTrackedCheckIds = fullInitial!.remainingItems
      .map((i) => i.id)
      .filter((id) => !id.startsWith('pickup:'));
    const allPickupIds = fullInitial!.remainingItems
      .map((i) => i.id)
      .filter((id) => id.startsWith('pickup:'));
    expect(allPickupIds).toContain(skippedChestId);

    // Check every Act II tracked checkId AND every stage pickup EXCEPT the one Drake's Breath wooden chest
    const pickupsMinusOne = toChecked(allPickupIds.filter((id) => id !== skippedChestId));
    const oneChestSkipped = computePreCutoffGate(
      act3,
      'act3-09',
      toChecked(allTrackedCheckIds),
      '100%',
      (id) => getProgressLabel(id, true),
      ROLL_MAP,
      pickupsMinusOne,
    );
    expect(oneChestSkipped!.safeToAdvance).toBe(false);
    expect(oneChestSkipped!.remainingItems.map((i) => i.id)).toEqual([skippedChestId]);

    // Checking that final wooden chest clears the True 100% departure gate
    const allCleared = computePreCutoffGate(
      act3,
      'act3-09',
      toChecked(allTrackedCheckIds),
      '100%',
      (id) => getProgressLabel(id, true),
      ROLL_MAP,
      { ...pickupsMinusOne, [skippedChestId]: true },
    );
    expect(allCleared!.safeToAdvance).toBe(true);
    expect(allCleared!.remainingItems).toEqual([]);

    // Platinum mode does NOT block on minor wooden chests
    const platGate = computePreCutoffGate(
      act3,
      'act3-09',
      toChecked(allTrackedCheckIds),
      'platinum',
      (id) => getProgressLabel(id, true),
      ROLL_MAP,
      {},
    );
    expect(platGate!.safeToAdvance).toBe(true);
  });

  it('prevents Focus / Companion step routing from bypassing act2-07 while expiring pre-timeskip quests remain open', () => {
    // Even with a bookmark past act2-07 (e.g., act3-01), if act2-08 is not checked and expiring quests are open,
    // getCompanionStepId routes safely to the first pending step instead of bypassing the PONR.
    const checkedUpToPonr = toChecked([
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
      'act2-07', // even if step card itself was checked, quests are still open!
    ]);
    expect(getCompanionStepId(checkedUpToPonr, 'act-3:act3-01', 'story')).toBe('act2-07');

    // Once all 18 expiring quests are checked, routing advances cleanly to act3-01 bookmark
    const allClear = { ...checkedUpToPonr, ...toChecked(ALL_PRE_TIMESKIP_QUEST_IDS) };
    expect(getCompanionStepId(allClear, 'act-3:act3-01', 'story')).toBe('act3-01');
  });

  it('persists companion settings outside GuideSyncEngine so cloud state adoption NEVER overwrites playstyle or focusMode', async () => {
    const store = new Map<string, string>();
    const prevWindow = globalThis.window;
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: {
        localStorage: {
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => {
            store.set(k, v);
          },
          removeItem: (k: string) => {
            store.delete(k);
          },
        },
      },
    });

    try {
      const localCompanion = { playstyle: 'platinum' as const, focusMode: true };
      const initialState = createDefaultState();
      expect(writeCompanionMirror(initialState.checked, initialState.preferences.routeBookmark, localCompanion)).toBe(true);

      const rawMirror = store.get(COMPANION_MIRROR_KEY);
      expect(rawMirror).toBeTruthy();
      const parsedMirror = JSON.parse(rawMirror!);
      expect(parsedMirror).toMatchObject({
        playstyle: 'platinum',
        focusMode: true,
        currentLabel: 'Prologue · Step 1/4',
      });
      expect(parsedMirror.nextCutoff).toContain('#26');
      expect(typeof parsedMirror.updatedAt).toBe('string');
      expect(readCompanionSettings()).toEqual(localCompanion);

      // Verify cloud preferences stay 100% untouched (no playstyle/focusMode keys sent to Firestore!)
      const cloudPrefs = toCloudPreferences(initialState.preferences);
      expect(cloudPrefs).not.toHaveProperty('playstyle');
      expect(cloudPrefs).not.toHaveProperty('focusMode');

      // Simulate signed-in GuideSyncEngine adopting a cloud document from another device
      const cloudSave = parsePersistedState({
        checked: { 'act1-01': true, 'act1-02': true },
        preferences: { theme: 'light', platform: 'steam', activeAct: 2 },
      });
      let syncedState: GuidePersistedState = initialState;
      const engine = new GuideSyncEngine(
        initialState,
        {
          readCloud: async () => cloudSave,
          writeCloudConditional: async (_u, next) => ({
            status: 'saved',
            hash: hashPersistedState(next),
          }),
          readLocal: () => initialState,
          hasLocalRecord: () => false,
          writeLocal: () => true,
        },
        {
          onStateChange: (next) => {
            syncedState = next;
          },
          onStatusChange: () => {},
          onErrorChange: () => {},
          onConflictChange: () => {},
        },
      );

      await engine.handleAuthChange('user-cloud-1');
      expect(syncedState.checked['act1-01']).toBe(true);

      // Local playstyle & focusMode remain untouched after cloud adoption!
      const afterSettings = readCompanionSettings();
      expect(afterSettings).toEqual({ playstyle: 'platinum', focusMode: true });
      const updatedPayload = buildCompanionMirrorPayload(
        syncedState.checked,
        syncedState.preferences.routeBookmark,
        afterSettings,
      );
      expect(updatedPayload.playstyle).toBe('platinum');
      expect(updatedPayload.focusMode).toBe(true);
      expect(updatedPayload.currentLabel).toBe('Prologue · Step 3/4');

      // Explicit focusStepId overrides currentLabel while focusMode is active
      const focusedPayload = buildCompanionMirrorPayload(
        syncedState.checked,
        syncedState.preferences.routeBookmark,
        afterSettings,
        'act2-07',
      );
      expect(focusedPayload.currentLabel).toBe('Act I · Step 7/8');

      // Private browsing / quota-error resilience: writeCompanionMirror never throws
      Object.defineProperty(globalThis, 'window', {
        configurable: true,
        value: {
          localStorage: {
            getItem: () => {
              throw new Error('SecurityError');
            },
            setItem: () => {
              throw new Error('QuotaExceededError');
            },
          },
        },
      });
      expect(() =>
        writeCompanionMirror(syncedState.checked, syncedState.preferences.routeBookmark, afterSettings),
      ).not.toThrow();
      expect(
        writeCompanionMirror(syncedState.checked, syncedState.preferences.routeBookmark, afterSettings),
      ).toBe(false);
      expect(readCompanionSettings()).toEqual({ playstyle: '100%', focusMode: false });
      expect(sanitizeCompanionSettings({ playstyle: 'invalid', focusMode: 'yes' })).toEqual({
        playstyle: '100%',
        focusMode: false,
      });
    } finally {
      Object.defineProperty(globalThis, 'window', {
        configurable: true,
        value: prevWindow,
      });
    }
  });

  it('tracks Next Missable Cutoff accurately before and after Drake’s Head (#26)', () => {
    const startCutoff = getNextMissableCutoffInfo({});
    expect(startCutoff.passed).toBe(false);
    expect(startCutoff.remaining).toBe(18);

    const passedWithMissed = getNextMissableCutoffInfo({ 'act2-08': true });
    expect(passedWithMissed.passed).toBe(true);
    expect(passedWithMissed.remaining).toBe(18);
    expect(passedWithMissed.label).toContain('not recorded');

    const postAct2AllClear = getNextMissableCutoffInfo(
      toChecked([...ALL_PRE_TIMESKIP_QUEST_IDS, 'act2-08']),
    );
    expect(postAct2AllClear.passed).toBe(true);
    expect(postAct2AllClear.remaining).toBe(0);
    expect(postAct2AllClear.label).toContain('No upcoming permanent missable cutoffs');
  });

  it('verifies every inline shopUnlock maps 1:1 to VALISTHEA_SHOPS (all 422 stock rows) and every bossQuickCard respects FFXVI zero-elements', () => {
    const validShopIds = new Set(VALISTHEA_SHOPS.map((s) => s.id));
    const coveredShopIds = new Set<string>();
    let totalShopWaves = 0;
    let totalInlineStockRows = 0;
    let totalForgeUnlocks = 0;
    let totalBossQuickCards = 0;

    for (const act of STORY_WALKTHROUGH) {
      for (const step of act.steps) {
        for (const wave of step.shopUnlocks ?? []) {
          totalShopWaves += 1;
          expect(wave.merchants.length, `Empty merchantWave "${wave.trigger}" in ${step.id}`).toBeGreaterThan(0);
          for (const m of wave.merchants) {
            expect(validShopIds.has(m.shopId), `Invalid shopId ${m.shopId} in ${step.id}`).toBe(true);
            coveredShopIds.add(m.shopId);
            expect(m.items.length).toBeGreaterThan(0);
            totalInlineStockRows += m.items.length;
          }
        }
        totalForgeUnlocks += step.forgeUnlocks?.length ?? 0;
        for (const card of step.bossQuickCards ?? []) {
          totalBossQuickCards += 1;
          expect(card.weakness.toLowerCase()).toContain('none');
          expect(card.immuneResist.toLowerCase()).toContain('none');
          expect(card.staggerBreak.length).toBeGreaterThan(10);
          expect(card.killMoveWarning.length).toBeGreaterThan(10);
          expect(card.keyDropOrSteal.length).toBeGreaterThan(5);
        }
      }
    }

    expect(totalShopWaves).toBe(30);
    expect(coveredShopIds.size).toBe(17);
    expect(totalInlineStockRows).toBe(422);
    expect(totalForgeUnlocks).toBeGreaterThanOrEqual(12);
    expect(totalBossQuickCards).toBeGreaterThanOrEqual(27);
  });
});
