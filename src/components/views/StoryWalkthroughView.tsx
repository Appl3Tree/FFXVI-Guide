import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Focus,
  ListChecks,
  Package,
  Smartphone,
  Swords,
} from 'lucide-react';
import {
  getProgressSummary,
  isActInPlaystyle,
  isIdInPlaystyle,
} from '../../data/progressIds';
import { getProgressLabel } from '../../data/progressLabels';
import { STORY_WALKTHROUGH } from '../../data/storyWalkthrough';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { useWakeLock } from '../../hooks/useWakeLock';
import { getCompanionStepId, getNextMissableCutoffInfo, isCompanionStepPending } from '../../lib/companionMirror';
import { computePreCutoffGate, getStagePickupId, isStagePickupId } from '../../lib/cutoffGates';
import { scrollAndFocusElement } from '../../lib/spoiler';
import { ALL_SCOPES, type ValidNoteKey } from '../../lib/storage';
import type {
  AchievementEntry,
  ChronolithTrialEntry,
  CombatEnemyEntry,
  CuriosityEntry,
  GearEntry,
  NotoriousMarkEntry,
  OrchestrionRollEntry,
  SideQuestEntry,
  StoryStep,
} from '../../types/guide';
import { IlluminatedProgressRule } from '../svg/IlluminatedProgressRule';
import {
  BestiaryEikonCrestIcon,
  ChronolithObeliskIcon,
  EikonSigilMedallion,
  HuntBoardSkullSealIcon,
  KairosGateSigilIcon,
  OrchestrionRollIcon,
  RosarianQuestShieldIcon,
  ValistheaCompassIcon,
  ValistheaKnotGlyph,
  WallOfMemoriesCrestIcon,
  WaxSealAlertIcon,
} from '../ui/GameIcons';
import { BossQuickCard } from '../ui/BossQuickCard';
import { PlaystyleSelector } from '../ui/PlaystyleSelector';
import { PreCutoffGate } from '../ui/PreCutoffGate';
import { RecoveryBadge } from '../ui/RecoveryBadge';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerRevealTitle, SpoilerText } from '../ui/SpoilerText';
import { XviCheckbox } from '../ui/XviCheckbox';
import { cleanDisplayText, hasSpoilerDiff } from '../ui/prose';
import { ScopeFilterBar } from '../ui/scopeFilter';
import { matchesScope } from '../ui/scopeUtils';
import { scheduleAnchorFocus, type NavigationRequest } from '../ui/tabListNav';
import {
  getAchievementMap,
  getCuriosityMap,
  getEnemyMap,
  getGearMap,
  getHuntMap,
  getIdToDisplayNameMap,
  getKairosGateGuide,
  getPreTimeskipQuests,
  getQuestMap,
  getRollMap,
  getTrialMap,
} from './catalogMaps';
import {
  AchievementEntryBody,
  CuriosityEntryBody,
  EnemyEntryBody,
  GearEntryBody,
  HuntEntryBody,
  SideQuestEntryBody,
  TrialEntryBody,
} from './entryBodies';
import { StoryShopStock } from './StoryShopStock';

interface StoryWalkthroughViewProps {
  navigationRequest: NavigationRequest | null;
  onNavigationConsumed: (nonce: number) => void;
}

const STEP_KIND_META: Record<
  StoryStep['kind'],
  { label: string; badgeClass: string }
> = {
  main: { label: 'Main Story', badgeClass: 'xvi-badge-neutral' },
  boss: { label: 'Boss & Eikon', badgeClass: 'xvi-badge-ember' },
  cutoff: { label: 'Route Watchpoint', badgeClass: 'xvi-badge-ember' },
  side: { label: 'Side Quests', badgeClass: 'xvi-badge-gold' },
  dlc: { label: 'DLC Chronicle', badgeClass: 'xvi-badge-aether' },
  'ng-plus': { label: 'NG+ FF Mode', badgeClass: 'xvi-badge-aether' },
};

const ALL_STORY_POSITIONS = STORY_WALKTHROUGH.flatMap((act) =>
  act.steps.map((step) => ({ act, step })),
);

function dedupeIds(...lists: (readonly string[] | undefined)[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const list of lists) {
    if (!list) continue;
    for (const id of list) {
      if (!seen.has(id)) {
        seen.add(id);
        out.push(id);
      }
    }
  }
  return out;
}

/**
 * Renders an inline boss/enemy disclosure with strictly non-interactive <summary>
 * text (avoiding nested-interactive <button> inside <summary>) while exposing a
 * 44px-reachable per-item plot reveal toggle in the expanded dossier header.
 */
function StoryEnemyDisclosure({
  enemy,
  defaultOpen,
  idLookup,
}: {
  enemy: CombatEnemyEntry;
  defaultOpen: boolean;
  idLookup: ReadonlyMap<string, string>;
}) {
  const { state } = useGuideProgress();
  const [revealed, setRevealed] = useState(false);

  const safeName = cleanDisplayText(enemy.spoilerSafeName ?? enemy.name, true, idLookup);
  const realName = cleanDisplayText(enemy.name, false, idLookup);
  const canToggle = state.preferences.spoilerSafe && hasSpoilerDiff(safeName, realName);
  const showingReal = !state.preferences.spoilerSafe || revealed;

  return (
    <details open={defaultOpen} className="xvi-disclosure">
      <summary className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-semibold text-[var(--text-primary)]">
        <span className="inline-flex flex-wrap items-center gap-2">
          <BestiaryEikonCrestIcon className="h-4 w-4 shrink-0 text-[var(--accent-ember-strong)]" />
          <span className="xvi-badge-ember rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
            {enemy.category}
          </span>
          <span>{showingReal ? realName : safeName}</span>
        </span>
        <ChevronDown
          className="xvi-chevron h-4 w-4 shrink-0 text-[var(--text-muted)]"
          aria-hidden="true"
        />
      </summary>
      <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
        {canToggle && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
            <span className="font-grimoire text-base font-bold text-[var(--text-primary)]">
              {showingReal ? realName : safeName}
            </span>
            <button
              type="button"
              aria-pressed={revealed}
              aria-label={
                revealed
                  ? `Hide plot spoiler for ${enemy.category}`
                  : `Reveal plot spoiler for ${enemy.category}`
              }
              onClick={() => setRevealed((prev) => !prev)}
              className="xvi-btn-ghost xvi-touch-target inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-2 font-sans text-xs font-semibold text-[var(--accent-aether-strong)]"
            >
              {revealed ? (
                <>
                  <EyeOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Hide plot</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Reveal plot</span>
                </>
              )}
            </button>
          </div>
        )}
        <EnemyEntryBody enemy={enemy} compact revealed={revealed} idLookup={idLookup} />
      </div>
    </details>
  );
}

export function StoryWalkthroughView({
  navigationRequest,
  onNavigationConsumed,
}: StoryWalkthroughViewProps) {
  const {
    state,
    playstyle,
    focusMode,
    checkedPickups,
    isPickupChecked,
    togglePickupChecked,
    focusStepId,
    setFocusStepId,
    isChecked,
    toggleChecked,
    setPlaystyle,
    setFocusMode,
    setActiveAct,
    setRouteBookmark,
    setHideCompleted,
    toggleScope,
    updatePreferences,
  } = useGuideProgress();

  const [wakeLockEnabled, setWakeLockEnabled] = useState(false);
  const wakeLock = useWakeLock(wakeLockEnabled);

  const [highlightedAnchorId, setHighlightedAnchorId] = useState<string | null>(null);
  const [stepIndexOpen, setStepIndexOpen] = useState(false);
  const [revealedScopedSteps, setRevealedScopedSteps] = useState<Record<string, boolean>>({});
  const [showOptionalActs, setShowOptionalActs] = useState(false);

  const activeActNum = state.preferences.activeAct;
  const spoilerSafe = state.preferences.spoilerSafe;
  const hideCompleted = state.preferences.hideCompleted;
  const activeScopes = state.preferences.activeScopes;
  const routeBookmark = state.preferences.routeBookmark;

  const summary = useMemo(
    () => getProgressSummary(state.checked, state.preferences.platform, playstyle),
    [state.checked, state.preferences.platform, playstyle],
  );

  const nextCutoff = useMemo(() => getNextMissableCutoffInfo(state.checked), [state.checked]);

  const playstyleLabel =
    playstyle === 'story'
      ? 'Story / Casual'
      : playstyle === 'platinum'
        ? 'Platinum'
        : 'True 100%';

  const enemyMap = getEnemyMap();
  const questMap = getQuestMap();
  const huntMap = getHuntMap();
  const gearMap = getGearMap();
  const trialMap = getTrialMap();
  const curiosityMap = getCuriosityMap();
  const rollMap = getRollMap();
  const achievementMap = getAchievementMap();
  const idLookup = getIdToDisplayNameMap();
  const preTimeskipQuests = getPreTimeskipQuests();
  const kairosGate = getKairosGateGuide();

  const routePositions = useMemo(
    () => ALL_STORY_POSITIONS.filter(({ step }) => isIdInPlaystyle(step.id, playstyle)),
    [playstyle],
  );
  const currentFocusId = focusMode
    ? focusStepId ?? getCompanionStepId(state.checked, routeBookmark, playstyle)
    : null;
  const focusPosition = focusMode
    ? ALL_STORY_POSITIONS.find(({ step }) => step.id === currentFocusId) ?? routePositions.at(-1)!
    : null;
  const currentAct = focusPosition?.act ?? STORY_WALKTHROUGH[activeActNum - 1]!;
  const routeActs = useMemo(
    () => STORY_WALKTHROUGH.filter((act) => showOptionalActs || isActInPlaystyle(act.act, playstyle)),
    [showOptionalActs, playstyle],
  );
  const availableActs = routeActs.includes(currentAct) ? routeActs : STORY_WALKTHROUGH.filter(
    (act) => routeActs.includes(act) || act === currentAct,
  );
  const actSteps = useMemo(() => currentAct.steps.filter((step) =>
    showOptionalActs || !isActInPlaystyle(currentAct.act, playstyle) ||
    isIdInPlaystyle(step.id, playstyle) || step.kind === 'cutoff' || step.id === highlightedAnchorId,
  ), [currentAct, highlightedAnchorId, playstyle, showOptionalActs]);

  // Consume navigation requests from Global Search or Hub jumps
  useEffect(() => {
    if (!navigationRequest || navigationRequest.view !== 'story') return;
    if (navigationRequest.act && navigationRequest.act !== activeActNum) {
      setActiveAct(navigationRequest.act);
      return;
    }

    const anchorId = navigationRequest.anchorId;
    if (anchorId) {
      setHighlightedAnchorId(anchorId);
      if (focusMode) {
        const selected = ALL_STORY_POSITIONS.find(({ step }) => step.id === anchorId);
        const entry = selected ?? routePositions.find(({ act }) => act.act === activeActNum) ??
          ALL_STORY_POSITIONS.find(({ act }) => act.act === activeActNum);
        if (entry) setFocusStepId(entry.step.id);
      }
      return scheduleAnchorFocus(anchorId, () =>
        onNavigationConsumed(navigationRequest.nonce),
      );
    }

    onNavigationConsumed(navigationRequest.nonce);
    return undefined;
  }, [navigationRequest, activeActNum, focusMode, routePositions, setActiveAct, setFocusStepId, onNavigationConsumed]);

  const preTimeskipGrouped = useMemo(() => {
    const groups = new Map<string, SideQuestEntry[]>();
    for (const q of preTimeskipQuests) {
      const list = groups.get(q.realm) ?? [];
      list.push(q);
      groups.set(q.realm, list);
    }
    return Array.from(groups.entries());
  }, [preTimeskipQuests]);

  const preTimeskipDoneCount = useMemo(
    () => preTimeskipQuests.reduce((sum, q) => sum + (isChecked(q.id) ? 1 : 0), 0),
    [preTimeskipQuests, isChecked],
  );

  const actNoteKey = `act-${currentAct.act}-notes` as ValidNoteKey;

  const stepUnfinishedMissables = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const step of currentAct.steps) {
      const missing: string[] = [];
      if (step.id === 'act2-07') {
        for (const q of preTimeskipQuests) {
          if (!isChecked(q.id)) missing.push(q.id);
        }
      } else if (step.checkIds) {
        for (const id of step.checkIds) {
          if (isChecked(id)) continue;
          const q = questMap.get(id);
          if (q?.missable) {
            missing.push(id);
            continue;
          }
          const a = achievementMap.get(id);
          if (a?.missable) {
            missing.push(id);
          }
        }
      }
      map.set(step.id, missing);
    }
    return map;
  }, [currentAct, preTimeskipQuests, isChecked, questMap, achievementMap]);

  const visibleSteps = useMemo(() => {
    return actSteps.filter((step) => {
      if (step.kind === 'cutoff' || step.recoveryStatus === 'permanent-crafting-run' || step.id === highlightedAnchorId) return true;
      if (hideCompleted && isChecked(step.id)) {
        const unfinishedMissables = stepUnfinishedMissables.get(step.id) ?? [];
        const hasOpenTasks = step.checkIds?.some((id) => isIdInPlaystyle(id, playstyle) && !isChecked(id));
        return unfinishedMissables.length > 0 || hasOpenTasks;
      }
      return true;
    });
  }, [actSteps, highlightedAnchorId, hideCompleted, isChecked, playstyle, stepUnfinishedMissables]);

  const hiddenCompletedStepCount = actSteps.length - visibleSteps.length;

  const handleToggleBookmark = (actNum: number, stepId: string) => {
    const target = `act-${actNum}:${stepId}`;
    setRouteBookmark(routeBookmark === target ? '' : target);
  };

  const focusNavTrack = focusPosition && !routePositions.includes(focusPosition) ? ALL_STORY_POSITIONS : routePositions;
  const focusTrackIndex = focusPosition ? focusNavTrack.indexOf(focusPosition) : -1;
  const prevFocusEntry = focusNavTrack[focusTrackIndex - 1];
  const nextFocusIndex = focusPosition
    ? focusNavTrack.findIndex(({ step }, index) => index > focusTrackIndex && isCompanionStepPending(step.id, state.checked))
    : -1;
  const nextFocusEntry = focusPosition && (nextFocusIndex >= 0 ? focusNavTrack[nextFocusIndex] :
    focusNavTrack.find(({ step }) => step !== focusPosition.step && isCompanionStepPending(step.id, state.checked)));
  const departureBlocked = focusPosition?.step.id === 'act2-07' && !nextCutoff.passed && nextCutoff.remaining > 0;

  const openStep = (act: number, stepId: string) => {
    if (focusMode) setFocusStepId(stepId);
    setHighlightedAnchorId(stepId);
    setActiveAct(act);
    setStepIndexOpen(false);
    window.requestAnimationFrame(() => scrollAndFocusElement(stepId));
  };

  const handleToggleFocusMode = () => {
    if (focusMode) {
      setActiveAct(currentAct.act);
      setFocusStepId(null);
      setFocusMode(false);
      return;
    }
    const stepId = getCompanionStepId(state.checked, routeBookmark, playstyle);
    setFocusStepId(null);
    setFocusMode(true);
    if (stepId) window.requestAnimationFrame(() => scrollAndFocusElement(stepId));
  };

  const handleCompleteAndAdvance = () => {
    if (!focusPosition || departureBlocked) return;
    if (!isChecked(focusPosition.step.id)) toggleChecked(focusPosition.step.id);
    if (nextFocusEntry) openStep(nextFocusEntry.act.act, nextFocusEntry.step.id);
  };

  const stepsToRender = focusPosition ? [focusPosition.step] : visibleSteps;
  const pastMainStory = currentAct.act > 4;
  const actDoneCount = actSteps.reduce((sum, step) => sum + (isChecked(step.id) ? 1 : 0), 0);
  const actIndex = availableActs.indexOf(currentAct);
  const prevAct = availableActs[actIndex - 1];
  const nextAct = availableActs[actIndex + 1];

  return (
    <div className="space-y-4">
      {/* =================================================================
          MOBILE & TABLET (<lg): NATIVE ACT SELECTOR + STEP DISCLOSURE
         ================================================================= */}
      <div className={focusMode ? 'hidden' : 'space-y-2.5 lg:hidden'}>
        <div className="xvi-grimoire p-3.5">
          <label
            htmlFor="xvi-mobile-act-select"
            className="mb-1.5 block font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]"
          >
            Story Act
          </label>
          <select
            id="xvi-mobile-act-select"
            aria-label="Select Story Act"
            value={currentAct.act}
            onChange={(e) => setActiveAct(Number(e.target.value))}
            className="xvi-control w-full px-3 py-2 text-sm font-medium"
          >
            {availableActs.map((act) => {
              const done = act.steps.reduce((s, st) => s + (isChecked(st.id) ? 1 : 0), 0);
              const label = cleanDisplayText(
                spoilerSafe ? act.safeTitle : act.realTitle,
                spoilerSafe,
                idLookup,
              );
              return (
                <option key={act.act} value={act.act}>
                  {act.actCode}: {label} ({done}/{act.steps.length})
                </option>
              );
            })}
          </select>
        </div>

        <details
          open={stepIndexOpen}
          onToggle={(e) => setStepIndexOpen((e.currentTarget as HTMLDetailsElement).open)}
          className="xvi-disclosure"
        >
          <summary className="flex items-center justify-between gap-2 px-3.5 py-2.5 font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
            <span>
              Step Index · {currentAct.shortLabel} ({actDoneCount}/{actSteps.length})
            </span>
            <ChevronDown className="xvi-chevron h-4 w-4 shrink-0" aria-hidden="true" />
          </summary>
          <ol className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] px-3 py-1.5">
            {actSteps.map((step, idx) => {
              const done = isChecked(step.id);
              const missablesLeft = (stepUnfinishedMissables.get(step.id) ?? []).length;
              const isBookmarked = routeBookmark === `act-${currentAct.act}:${step.id}`;
              return (
                <li key={step.id} className="py-1">
                  <button
                    type="button"
                    onClick={() => openStep(currentAct.act, step.id)}
                    className="xvi-touch-target flex w-full items-center justify-between gap-2 rounded-[2px] px-2 py-1.5 text-left text-xs hover:bg-[var(--bg-inset)]"
                  >
                    <span className="min-w-0 flex-1 truncate">
                      <span className="mr-1.5 font-crest font-bold text-[var(--accent-gold-strong)]">
                        {idx + 1}.
                      </span>
                      <span
                        className={
                          done
                            ? 'text-[var(--text-muted)] line-through'
                            : 'font-medium text-[var(--text-primary)]'
                        }
                      >
                        <SpoilerText
                          safeText={step.safeTitle ?? step.title}
                          realText={step.title}
                          idLookup={idLookup}
                        />
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1">
                      {isBookmarked && (
                        <>
                          <Bookmark
                            className="h-3.5 w-3.5 text-[var(--accent-gold-strong)]"
                            aria-hidden="true"
                          />
                          <span className="sr-only"> (Bookmarked)</span>
                        </>
                      )}
                      {missablesLeft > 0 && (
                        <span className="xvi-badge-ember rounded-[2px] px-1.5 py-0.5 text-[10px] font-bold">
                          {missablesLeft} exp.
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </details>
      </div>

      {/* =================================================================
          TWO-COLUMN BOUND READING SPREAD (lg+)
          Left Sticky Spine: Persistent In-View Act & Step Index
          Right Illuminated Folio: Active Act Spread & Inline Dossiers
         ================================================================= */}
      <div className={focusMode ? 'mx-auto max-w-3xl' : 'grid gap-6 lg:grid-cols-[276px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)]'}>
        {/* PERSISTENT IN-VIEW ACT & STEP INDEX (lg+) */}
        <aside
          aria-label="Act and Step Index"
          className={focusMode ? 'hidden' : 'hidden lg:block'}
        >
          <div className="xvi-grimoire sticky top-[118px] flex max-h-[calc(100vh-136px)] flex-col overflow-hidden">
            <div className="xvi-rubric-divider bg-[var(--bg-elevated)] px-3.5 py-2.5">
              <p className="inline-flex items-center gap-1.5 font-crest text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-gold-strong)]">
                <ValistheaCompassIcon className="h-3.5 w-3.5 shrink-0" />
                <span>Chronicle Index</span>
              </p>
            </div>

            <div className="overflow-y-auto p-3 space-y-4">
              {/* All 7 Acts */}
              <nav aria-label="Story Acts">
                <ul className="space-y-1">
                  {availableActs.map((act) => {
                    const selected = act.act === currentAct.act;
                    const done = act.steps.reduce(
                      (sum, st) => sum + (isChecked(st.id) ? 1 : 0),
                      0,
                    );
                    return (
                      <li key={act.act}>
                        <button
                          type="button"
                          aria-current={selected ? 'true' : undefined}
                          onClick={() => setActiveAct(act.act)}
                          className={`xvi-touch-target flex w-full items-center justify-between gap-2 rounded-[2px] border px-2.5 py-2 text-left text-xs transition-colors ${
                            selected
                              ? 'border-[var(--accent-ember-strong)] bg-[var(--accent-ember-soft)] font-semibold text-[var(--text-primary)]'
                              : 'border-transparent text-[var(--text-secondary)] hover:border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <span className="min-w-0 truncate">
                            <span className="font-crest text-[11px] font-bold text-[var(--accent-gold-strong)]">
                              {act.act}.
                            </span>{' '}
                            {act.shortLabel}
                            {act.act === 2 && (
                              <span className="ml-1.5 font-crest text-[11px] font-bold text-[var(--accent-ember-strong)]">
                                Cutoff
                              </span>
                            )}
                            {!isActInPlaystyle(act.act, playstyle) && (
                              <span className="ml-1 font-crest text-[11px] font-semibold uppercase text-[var(--text-muted)]">
                                · Opt
                              </span>
                            )}
                          </span>
                          <span className="shrink-0 tabular-nums text-[11px] text-[var(--text-muted)]">
                            {done}/{act.steps.length}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* Current Act Step Jump Index */}
              <div className="border-t border-[var(--border-subtle)] pt-3">
                <p className="mb-2 font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  {currentAct.shortLabel} Steps
                </p>
                <ol className="space-y-1">
                  {actSteps.map((step, idx) => {
                    const done = isChecked(step.id);
                    const missablesLeft = (stepUnfinishedMissables.get(step.id) ?? []).length;
                    const isBookmarked = routeBookmark === `act-${currentAct.act}:${step.id}`;
                    const isCutoff = step.kind === 'cutoff';
                    return (
                      <li key={step.id}>
                        <button
                          type="button"
                          onClick={() => openStep(currentAct.act, step.id)}
                          className={`xvi-touch-target flex w-full items-start gap-2 rounded-[2px] border px-2 py-2 text-left text-xs leading-snug transition-colors ${
                            isCutoff
                              ? 'border-[var(--accent-ember-strong)] bg-[var(--accent-ember-soft)] text-[var(--text-primary)]'
                              : 'border-transparent text-[var(--text-secondary)] hover:border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <span className="mt-0.5 shrink-0 font-crest text-[10px] font-bold text-[var(--accent-gold-strong)]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className={done ? 'text-[var(--text-muted)] line-through' : ''}>
                              <SpoilerText
                                safeText={step.safeTitle ?? step.title}
                                realText={step.title}
                                idLookup={idLookup}
                              />
                            </span>
                            {(isBookmarked || missablesLeft > 0) && (
                              <span className="mt-1 flex flex-wrap items-center gap-1.5">
                                {isBookmarked && (
                                  <span className="xvi-badge-gold rounded-[2px] px-1 py-0.5 text-[10px] font-semibold">
                                    Bookmark
                                  </span>
                                )}
                                {missablesLeft > 0 && (
                                  <span className="xvi-badge-ember rounded-[2px] px-1 py-0.5 text-[10px] font-semibold">
                                    {missablesLeft} missable left
                                  </span>
                                )}
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </div>
        </aside>

        {/* MAIN WALKTHROUGH READING FOLIO */}
        <div className="min-w-0 space-y-5">
          {/* Act Header Folio */}
          <header
            id={`act-${currentAct.act}`}
            tabIndex={-1}
            className={`xvi-grimoire xvi-ember-rule space-y-3 p-4 sm:p-6 ${
              highlightedAnchorId === `act-${currentAct.act}` ? 'xvi-target-highlight' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="xvi-badge-gold px-2.5 py-0.5 font-crest text-[11px] font-bold uppercase tracking-wider">
                  {currentAct.actCode}
                </span>
                <span className="xvi-num text-xs text-[var(--text-muted)]">
                  {currentAct.questSpan}
                </span>
              </div>
              <span className="xvi-num text-xs text-[var(--accent-gold-strong)]">
                {actDoneCount} / {actSteps.length} Steps
              </span>
            </div>

            <h2 className="xvi-rubric-divider flex flex-wrap items-center gap-2 pb-2.5 font-crest text-xl font-bold leading-snug tracking-[0.04em] text-[var(--text-primary)] sm:text-2xl">
              <ValistheaKnotGlyph className="h-4 w-7 shrink-0" />
              <span>
                <SpoilerRevealTitle
                  safeText={currentAct.safeTitle}
                  realText={currentAct.realTitle}
                  itemLabel={currentAct.actCode}
                  idLookup={idLookup}
                />
              </span>
            </h2>

            <p className="text-xs font-medium italic text-[var(--text-muted)]">
              Realms: {currentAct.realms}
            </p>
            <p className="text-base leading-relaxed text-[var(--text-secondary)]">
              <SpoilerText text={currentAct.summary} idLookup={idLookup} />
            </p>

            <IlluminatedProgressRule
              value={actDoneCount}
              max={actSteps.length}
              ariaLabel={`${currentAct.actCode} step completion: ${actDoneCount} of ${actSteps.length}`}
            />

            {/* ALWAYS-VISIBLE Act Cutoff / Crafting Guard Warning (never hidden by filters!) */}
            {currentAct.cutoffWarning && (
              <div
                role="note"
                className="callout-ember flex items-start gap-2.5 p-3.5 text-sm leading-relaxed text-[var(--text-primary)]"
              >
                <WaxSealAlertIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-ember-strong)]" />
                <p className="font-medium">
                  <SpoilerText text={currentAct.cutoffWarning} idLookup={idLookup} />
                </p>
              </div>
            )}

            {/* Playstyle Mode & Couch / Phone Side-by-Side Companion Toolbar */}
            <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                    Playstyle Mode
                  </span>
                  <span className="xvi-badge-gold xvi-num px-2 py-0.5 text-[11px] font-bold">
                    {playstyleLabel}: {summary.overallPercent}% ({summary.overallDone}/
                    {summary.overallTotal})
                  </span>
                </div>
                <PlaystyleSelector
                  value={playstyle}
                  onChange={setPlaystyle}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={focusMode}
                    onClick={handleToggleFocusMode}
                    className={`xvi-touch-target inline-flex items-center gap-2 rounded-[2px] border px-3 py-2 text-xs font-semibold transition-colors ${
                      focusMode
                        ? 'xvi-menu-beam-active'
                        : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-gold)]'
                    }`}
                  >
                    <Focus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{focusMode ? 'Focus Mode: Active Step' : 'Focus / Current Step'}</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={wakeLockEnabled}
                    disabled={!wakeLock.supported}
                    title={
                      wakeLock.supported
                        ? 'Keep phone or tablet screen awake while following along'
                        : 'Screen Wake Lock is not supported in this browser'
                    }
                    onClick={() => setWakeLockEnabled((prev) => !prev)}
                    className={`xvi-touch-target inline-flex items-center gap-2 rounded-[2px] border px-3 py-2 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                      wakeLock.active
                        ? 'xvi-badge-emerald'
                        : wakeLockEnabled
                          ? 'xvi-badge-gold'
                          : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-gold)]'
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {!wakeLock.supported
                        ? 'Wake Lock Unavailable'
                        : wakeLock.active
                          ? 'Screen Awake: On'
                          : wakeLockEnabled
                            ? 'Wake Lock Standby'
                            : 'Keep Screen Awake'}
                    </span>
                  </button>

                  {!focusMode && (
                    <button
                      type="button"
                      aria-pressed={hideCompleted}
                      onClick={() => setHideCompleted(!hideCompleted)}
                      className={`xvi-touch-target inline-flex items-center gap-2 rounded-[2px] border px-3 py-2 text-xs font-semibold transition-colors ${
                        hideCompleted
                          ? 'xvi-btn-active'
                          : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-gold)]'
                      }`}
                    >
                      {hideCompleted ? (
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {hideCompleted ? 'Showing Unfinished Only' : 'Hide Completed Steps'}
                      </span>
                    </button>
                  )}
                </div>

                {!focusMode && <div className="flex flex-wrap items-center gap-2">
                  {playstyle !== '100%' && (
                    <button type="button" aria-pressed={showOptionalActs} onClick={() => setShowOptionalActs((show) => !show)}
                      className="xvi-btn-ghost xvi-touch-target px-3 py-1.5 text-xs font-semibold">
                      {showOptionalActs ? 'Hide Optional Acts & Steps' : 'Show Optional Acts & Steps'}
                    </button>
                  )}
                  {prevAct && (
                    <button
                      type="button"
                      onClick={() => setActiveAct(prevAct.act)}
                      className="xvi-btn-ghost xvi-touch-target inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{prevAct.shortLabel}</span>
                    </button>
                  )}
                  {nextAct && (
                    <button
                      type="button"
                      onClick={() => setActiveAct(nextAct.act)}
                      className="xvi-btn-ghost xvi-touch-target inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <span>{nextAct.shortLabel}</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>}
              </div>

              {wakeLock.error && (
                <p role="status" className="text-xs text-[var(--accent-gold-strong)]">
                  Screen wake lock was declined by the browser (e.g., power-saver mode).
                </p>
              )}

              {/* Live Next Missable Cutoff Callout (always visible in Focus Mode or while permanent missables are open) */}
              {(focusMode || !nextCutoff.passed || nextCutoff.remaining > 0) && (
                <div
                  className={`${nextCutoff.remaining > 0 ? 'callout-ember' : 'callout-emerald'} flex flex-wrap items-center justify-between gap-2 p-3 text-xs`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    {nextCutoff.remaining === 0 ? (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-[var(--accent-emerald-strong)]"
                        aria-hidden="true"
                      />
                    ) : (
                      <WaxSealAlertIcon className="h-4 w-4 shrink-0 text-[var(--accent-ember-strong)]" />
                    )}
                    <p role="status" className="text-[var(--text-primary)]">
                      <strong className="font-crest uppercase tracking-wider">
                        Next Missable Cutoff:{' '}
                      </strong>
                      <SpoilerText text={nextCutoff.label} idLookup={idLookup} />
                    </p>
                  </div>
                  {(!nextCutoff.passed || nextCutoff.remaining > 0) && (
                    <button
                      type="button"
                      onClick={() => openStep(2, 'act2-07')}
                      className="xvi-btn-ghost xvi-touch-target shrink-0 px-2.5 py-1.5 text-xs font-semibold"
                    >
                      Open Cutoff →
                    </button>
                  )}
                </div>
              )}

              {!focusMode && (
                <ScopeFilterBar
                  activeScopes={activeScopes}
                  onToggleScope={toggleScope}
                  onResetScopes={() => updatePreferences({ activeScopes: [...ALL_SCOPES] })}
                  compact
                  hideEndgameScopes={!pastMainStory}
                  caption="Walkthrough directions, Boss Quick-Cards, cutoff/crafting warnings, shop unlocks, and permanent missables always remain visible."
                />
              )}
            </div>
          </header>

          {focusMode && (
            <div className="xvi-marginalia flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-[var(--text-primary)]">
                <span className="xvi-badge-gold xvi-num px-2 py-0.5 font-bold">
                  Companion Focus · Step {focusTrackIndex + 1} / {focusNavTrack.length}
                </span>
                <span className="text-[var(--text-secondary)]">
                  Isolating strictly your current step for couch / phone side-by-side play.
                </span>
              </div>
              <button
                type="button"
                onClick={handleToggleFocusMode}
                className="xvi-btn-ghost xvi-touch-target px-3 py-1.5 text-xs font-semibold text-[var(--accent-gold-strong)]"
              >
                Show Full Act
              </button>
            </div>
          )}

          {!focusMode && hiddenCompletedStepCount > 0 && (
            <div className="xvi-marginalia flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs text-[var(--text-secondary)]">
              <span>
                {hiddenCompletedStepCount} completed{' '}
                {hiddenCompletedStepCount === 1 ? 'step' : 'steps'} hidden (steps with any
                unchecked checklist tasks, unfinished missables, and Point of No Return audits stay
                visible).
              </span>
              <button
                type="button"
                onClick={() => setHideCompleted(false)}
                className="xvi-btn-ghost xvi-touch-target px-3 py-2 text-xs font-semibold text-[var(--accent-gold-strong)]"
              >
                Show all steps
              </button>
            </div>
          )}

          {/* CHRONOLOGICAL STORY STEPS */}
          <div className="space-y-4">
            {stepsToRender.map((step) => {
              const stepIdx = currentAct.steps.indexOf(step) + 1;
              const checked = isChecked(step.id);
              const isBookmarked = routeBookmark === `act-${currentAct.act}:${step.id}`;
              const kindMeta = STEP_KIND_META[step.kind];
              const unfinishedMissables = stepUnfinishedMissables.get(step.id) ?? [];
              const isPreTimeskipPonr = step.id === 'act2-07';

              // Deduplicated inline entities (ZERO duplicates, ZERO redirects!)
              const enemyItems: CombatEnemyEntry[] = dedupeIds(step.linkedEnemyIds)
                .map((id) => enemyMap.get(id))
                .filter((e): e is CombatEnemyEntry => Boolean(e));

              const allQuestIds = isPreTimeskipPonr
                ? []
                : dedupeIds(
                    step.checkIds?.filter((id) => id.startsWith('sq-')),
                    step.linkedQuestIds,
                  );
              const allQuests: SideQuestEntry[] = allQuestIds
                .map((id) => questMap.get(id))
                .filter((q): q is SideQuestEntry => Boolean(q));

              const allHuntIds = dedupeIds(
                step.checkIds?.filter((id) => id.startsWith('hunt-')),
                step.linkedHuntIds,
              );
              const allHunts: NotoriousMarkEntry[] = allHuntIds
                .map((id) => huntMap.get(id))
                .filter((h): h is NotoriousMarkEntry => Boolean(h));

              const allTrialIds = dedupeIds(
                step.checkIds?.filter((id) => id.startsWith('trial-')),
                step.linkedTrialIds,
              );
              const allTrials: ChronolithTrialEntry[] = allTrialIds
                .map((id) => trialMap.get(id))
                .filter((t): t is ChronolithTrialEntry => Boolean(t));

              const allCuriosityIds = dedupeIds(
                step.checkIds?.filter((id) => id.startsWith('cur-')),
                step.linkedCuriosityIds,
              );
              const allCuriosities: CuriosityEntry[] = allCuriosityIds
                .map((id) => curiosityMap.get(id))
                .filter((c): c is CuriosityEntry => Boolean(c));

              const allRolls: OrchestrionRollEntry[] = dedupeIds(
                step.checkIds?.filter((id) => id.startsWith('roll-')),
              )
                .map((id) => rollMap.get(id))
                .filter((r): r is OrchestrionRollEntry => Boolean(r));

              const allGear: GearEntry[] = dedupeIds(step.linkedGearIds)
                .map((id) => gearMap.get(id))
                .filter((g): g is GearEntry => Boolean(g));

              const allAchievements: AchievementEntry[] = dedupeIds(
                step.checkIds?.filter((id) => id.startsWith('ach-')),
              )
                .map((id) => achievementMap.get(id))
                .filter((a): a is AchievementEntry => Boolean(a));

              const unfinishedCheckCount =
                step.checkIds?.reduce(
                  (sum, id) =>
                    sum + (isIdInPlaystyle(id, playstyle) && !isChecked(id) ? 1 : 0),
                  0,
                ) ?? 0;
              const stepScopeExpanded = Boolean(revealedScopedSteps[step.id]);

              // Filter safety: NEVER hide permanent missables, Points of No Return, crafting traps,
              // Boss Quick-Cards, shop unlocks, or stage pickups! Optional items outside active
              // playstyle or scope filters fold behind a one-click inline step reveal button.
              let filteredOutOptionalCount = 0;

              const visibleQuests = allQuests.filter((q) => {
                if (q.missable) return true;
                const inMode = isIdInPlaystyle(q.id, playstyle);
                const keep = inMode && (!isChecked(q.id) || matchesScope(q.tags, activeScopes));
                if (!keep) {
                  filteredOutOptionalCount += 1;
                  return stepScopeExpanded;
                }
                return true;
              });

              const visibleHunts = allHunts.filter((h) => {
                if (h.craftingCritical && playstyle !== 'story') return true;
                const inMode = isIdInPlaystyle(h.id, playstyle);
                const keep = inMode && (!isChecked(h.id) || matchesScope(h.tags, activeScopes));
                if (!keep) {
                  filteredOutOptionalCount += 1;
                  return stepScopeExpanded;
                }
                return true;
              });

              const visibleTrials = allTrials.filter((t) => {
                const inMode = isIdInPlaystyle(t.id, playstyle);
                const keep = inMode && (!isChecked(t.id) || matchesScope(t.tags, activeScopes));
                if (!keep) {
                  filteredOutOptionalCount += 1;
                  return stepScopeExpanded;
                }
                return true;
              });

              const visibleCuriosities = allCuriosities.filter((c) => {
                const inMode = isIdInPlaystyle(c.id, playstyle);
                const keep = inMode && (!isChecked(c.id) || matchesScope(c.tags, activeScopes));
                if (!keep) {
                  filteredOutOptionalCount += 1;
                  return stepScopeExpanded;
                }
                return true;
              });

              const visibleRolls = allRolls.filter((r) => {
                const inMode = isIdInPlaystyle(r.id, playstyle);
                const keep = inMode && (!isChecked(r.id) || matchesScope(r.tags, activeScopes));
                if (!keep) {
                  filteredOutOptionalCount += 1;
                  return stepScopeExpanded;
                }
                return true;
              });

              const visibleGear = allGear.filter((g) => {
                if (g.craftTrapWarning) return true;
                const keep = matchesScope(g.tags, activeScopes);
                if (!keep) {
                  filteredOutOptionalCount += 1;
                  return stepScopeExpanded;
                }
                return true;
              });

              const visibleAchievements = allAchievements.filter((a) => {
                if (a.missable) return true;
                const inMode = isIdInPlaystyle(a.id, playstyle);
                const keep = inMode && (!isChecked(a.id) || matchesScope(a.tags, activeScopes));
                if (!keep) {
                  filteredOutOptionalCount += 1;
                  return stepScopeExpanded;
                }
                return true;
              });

              const cutoffGate = computePreCutoffGate(
                currentAct,
                step.id,
                state.checked,
                playstyle,
                (id) => cleanDisplayText(getProgressLabel(id, spoilerSafe), spoilerSafe, idLookup),
                rollMap,
                checkedPickups,
              );

              const safeStepTitle = cleanDisplayText(
                step.safeTitle ?? step.title,
                true,
                idLookup,
              );

              return (
                <article
                  key={step.id}
                  id={step.id}
                  tabIndex={-1}
                  className={`xvi-grimoire p-4 sm:p-5 ${
                    step.kind === 'cutoff'
                      ? 'xvi-grimoire-cutoff border-[var(--accent-ember-strong)]'
                      : ''
                  } ${highlightedAnchorId === step.id ? 'xvi-target-highlight' : ''}`}
                >
                  {/* Step Header */}
                  <div className="flex items-start gap-2">
                    <XviCheckbox
                      checked={checked}
                      onChange={() => toggleChecked(step.id)}
                      ariaLabel={`Mark step ${stepIdx} complete: ${safeStepTitle}`}
                    />
                    <div className="min-w-0 flex-1 pt-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-crest text-xs font-bold text-[var(--accent-gold-strong)]">
                            Step {stepIdx}
                          </span>
                          <span
                            className={`rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider ${kindMeta.badgeClass}`}
                          >
                            {isPreTimeskipPonr
                              ? 'Point of No Return'
                              : step.kind === 'side' && allHunts.length > 0
                                ? 'Side Quests & Hunts'
                                : kindMeta.label}
                          </span>
                          {step.missable && (
                            <span className="xvi-badge-ember rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                              Expiring Window
                            </span>
                          )}
                          {step.recoveryStatus && (
                            <RecoveryBadge status={step.recoveryStatus} compact />
                          )}
                          <span className="text-xs text-[var(--text-muted)]">
                            {step.realm} · {step.questRange}
                          </span>
                        </div>

                        <button
                          type="button"
                          aria-pressed={isBookmarked}
                          aria-label={
                            isBookmarked
                              ? `Remove reading bookmark from step ${stepIdx}`
                              : `Bookmark step ${stepIdx} as reading position`
                          }
                          onClick={() => handleToggleBookmark(currentAct.act, step.id)}
                          className={`xvi-touch-target inline-flex items-center gap-1 rounded-[2px] border px-2.5 py-1 text-xs font-semibold transition-colors ${
                            isBookmarked
                              ? 'xvi-badge-gold'
                              : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
                        </button>
                      </div>

                      <h3
                        className={`mt-1.5 font-grimoire text-xl font-bold leading-snug sm:text-2xl ${
                          checked ? 'text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                        }`}
                      >
                        <SpoilerRevealTitle
                          safeText={step.safeTitle ?? step.title}
                          realText={step.title}
                          itemLabel={`Step ${stepIdx}`}
                          idLookup={idLookup}
                        />
                      </h3>
                    </div>
                  </div>

                  {/* Checked-step Unfinished Missable Guard */}
                  {checked && unfinishedMissables.length > 0 && (
                    <div
                      role="status"
                      className="callout-ember mt-3 flex items-start gap-2 p-3 text-xs font-medium text-[var(--text-primary)]"
                    >
                      <WaxSealAlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-ember-strong)]" />
                      <p>
                        Step checked, but{' '}
                        <strong>
                          {unfinishedMissables.length} unfinished missable{' '}
                          {unfinishedMissables.length === 1 ? 'task remains' : 'tasks remain'}
                        </strong>{' '}
                        visible below so nothing expires by accident.
                      </p>
                    </div>
                  )}
                  {checked && unfinishedMissables.length === 0 && unfinishedCheckCount > 0 && (
                    <div
                      role="status"
                      className="callout-gold mt-3 flex items-start gap-2 p-3 text-xs font-medium text-[var(--text-primary)]"
                    >
                      <ListChecks
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold-strong)]"
                        aria-hidden="true"
                      />
                      <p>
                        Step checked, but{' '}
                        <strong>
                          {unfinishedCheckCount} unchecked{' '}
                          {unfinishedCheckCount === 1 ? 'checklist item remains' : 'checklist items remain'}
                        </strong>{' '}
                        visible below.
                      </p>
                    </div>
                  )}

                  {/* Walkthrough Directions — ALWAYS VISIBLE (never hidden in spoiler-safe or scope filters) */}
                  <div className="mt-3 space-y-3 pl-0 sm:pl-[52px]">
                    {/* Compact Mid-Combat Boss Quick-Cards — Scannable at the top of major boss steps */}
                    {step.bossQuickCards && step.bossQuickCards.length > 0 && (
                      <div className="space-y-2.5">
                        {step.bossQuickCards.map((card, cardIdx) => (
                          <BossQuickCard
                            key={`${step.id}-bqc-${card.bossId}-${cardIdx}`}
                            card={card}
                            idLookup={idLookup}
                          />
                        ))}
                      </div>
                    )}

                    {/* Live "Before You Leave / Safe to Advance?" Pre-Cutoff Gate */}
                    {cutoffGate && (
                      <PreCutoffGate
                        gate={cutoffGate}
                        onToggleItem={(id) =>
                          isStagePickupId(id) ? togglePickupChecked(id) : toggleChecked(id)
                        }
                        idLookup={idLookup}
                      />
                    )}

                    <p className="text-base leading-relaxed text-[var(--text-secondary)]">
                      <SpoilerText text={step.details} idLookup={idLookup} />
                    </p>

                    {step.recoveryNote && (
                      <p className="text-xs text-[var(--text-muted)]">
                        <strong className="font-semibold text-[var(--text-primary)]">
                          Recovery Check:{' '}
                        </strong>
                        <SpoilerText text={step.recoveryNote} idLookup={idLookup} />
                      </p>
                    )}

                    {/* Inline "New Shop Stock & Recommended Buys" + Blackthorne's Forge Disclosure */}
                    <StoryShopStock
                      shopUnlocks={step.shopUnlocks}
                      forgeUnlocks={step.forgeUnlocks}
                    />

                    {/* Combat & Route Instructions — ALWAYS VISIBLE */}
                    {step.tactics && step.tactics.length > 0 && (
                      <div className="callout-gold space-y-1.5 p-3.5">
                        <p className="xvi-rubric-kicker font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                          Route &amp; Combat Guidance
                        </p>
                        <ul className="space-y-1.5 text-sm leading-relaxed text-[var(--text-primary)]">
                          {step.tactics.map((tip, i) => (
                            <li key={i}>
                              • <SpoilerText text={tip} idLookup={idLookup} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* =============================================================
                        FULL 18-QUEST PRE-TIMESKIP REALM LEDGER (act2-07):
                        Companion to the live Pre-Cutoff Gate above — exposes full
                        quest details & completed items grouped by Realm!
                       ============================================================= */}
                    {isPreTimeskipPonr && (
                      <details className="xvi-disclosure">
                        <summary className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-semibold text-[var(--text-primary)]">
                          <span className="inline-flex flex-wrap items-center gap-2">
                            <ListChecks
                              className="h-4 w-4 text-[var(--accent-ember-strong)]"
                              aria-hidden="true"
                            />
                            <span className="font-crest uppercase tracking-wider text-[var(--accent-gold-strong)]">
                              Full {preTimeskipQuests.length}-Quest Pre-Timeskip Realm Checklist (
                              {preTimeskipDoneCount}/{preTimeskipQuests.length} complete)
                            </span>
                          </span>
                          <ChevronDown
                            className="xvi-chevron h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                        </summary>
                        <div className="space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                          <IlluminatedProgressRule
                            value={preTimeskipDoneCount}
                            max={preTimeskipQuests.length}
                            variant="ember"
                            ariaLabel={`Pre-Timeskip departure audit: ${preTimeskipDoneCount} of ${preTimeskipQuests.length} quests complete`}
                          />
                          <div className="space-y-4">
                            {preTimeskipGrouped.map(([realm, quests]) => {
                              const realmDone = quests.reduce(
                                (sum, q) => sum + (isChecked(q.id) ? 1 : 0),
                                0,
                              );
                              return (
                                <div key={realm} className="space-y-1.5">
                                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-1">
                                    <h5 className="font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                                      {realm}
                                    </h5>
                                    <span className="text-[11px] font-semibold tabular-nums text-[var(--text-muted)]">
                                      {realmDone} / {quests.length}
                                    </span>
                                  </div>
                                  <ul className="space-y-1.5">
                                    {quests.map((quest) => {
                                      const qDone = isChecked(quest.id);
                                      return (
                                        <li
                                          key={quest.id}
                                          className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1"
                                        >
                                          <div className="flex items-start gap-1">
                                            <XviCheckbox
                                              checked={qDone}
                                              onChange={() => toggleChecked(quest.id)}
                                              ariaLabel={`Mark Pre-Timeskip quest complete: ${quest.title}`}
                                            />
                                            <details className="xvi-disclosure my-0.5 min-w-0 flex-1 border-0 bg-transparent">
                                              <summary className="flex items-center justify-between gap-2 px-1 py-2 text-xs font-semibold text-[var(--text-primary)]">
                                                <span
                                                  className={
                                                    qDone
                                                      ? 'text-[var(--text-muted)] line-through'
                                                      : ''
                                                  }
                                                >
                                                  {quest.title}{' '}
                                                  <span className="font-normal text-[var(--text-muted)]">
                                                    — {quest.giver}
                                                  </span>
                                                </span>
                                                <ChevronDown
                                                  className="xvi-chevron h-4 w-4 shrink-0 text-[var(--text-muted)]"
                                                  aria-hidden="true"
                                                />
                                              </summary>
                                              <div className="border-t border-[var(--border-subtle)] px-1 pb-2.5 pt-2">
                                                <SideQuestEntryBody quest={quest} idLookup={idLookup} />
                                              </div>
                                            </details>
                                          </div>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </details>
                    )}

                    {/* =============================================================
                        INLINE COLLAPSIBLE DOSSIERS (ZERO REFERENCE REDIRECTS!)
                       ============================================================= */}

                    {/* 1. Boss & Enemy Combat Dossiers */}
                    {enemyItems.length > 0 && (
                      <div className="space-y-2">
                        {enemyItems.map((enemy) => (
                          <StoryEnemyDisclosure
                            key={enemy.id}
                            enemy={enemy}
                            defaultOpen={step.kind === 'boss'}
                            idLookup={idLookup}
                          />
                        ))}
                      </div>
                    )}

                    {/* Stage & Field Coffer Pickups, Area Encounters & Boss Drops — ALWAYS VISIBLE */}
                    {((step.stagePickups && step.stagePickups.length > 0) ||
                      (step.areaEncounters && step.areaEncounters.length > 0)) && (
                      <details className="xvi-disclosure">
                        <summary className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-semibold text-[var(--text-primary)]">
                          <span className="inline-flex flex-wrap items-center gap-2">
                            <Package
                              className="h-4 w-4 shrink-0 text-[var(--accent-gold-strong)]"
                              aria-hidden="true"
                            />
                            <span>
                              Stage Coffers, Field Pickups &amp; Key Drops (
                              {step.stagePickups
                                ? `${step.stagePickups.reduce((acc, p) => acc + (isPickupChecked(getStagePickupId(step.id, p)) ? 1 : 0), 0)}/${step.stagePickups.length}`
                                : 0}
                              )
                            </span>
                          </span>
                          <ChevronDown
                            className="xvi-chevron h-4 w-4 shrink-0 text-[var(--text-muted)]"
                            aria-hidden="true"
                          />
                        </summary>
                        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs">
                          {step.areaEncounters && step.areaEncounters.length > 0 && (
                            <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3.5 py-2.5">
                              <p className="mb-1.5 inline-flex items-center gap-1.5 font-crest text-[10px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                                <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Area Encounter Roster</span>
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {step.areaEncounters.map((enc, eIdx) => (
                                  <span
                                    key={`${step.id}-enc-${eIdx}`}
                                    className="xvi-badge-neutral rounded-[1px] px-2 py-0.5 text-[11px] font-medium"
                                  >
                                    <SpoilerText text={enc} idLookup={idLookup} />
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                          {step.stagePickups && step.stagePickups.length > 0 && (
                            <ul className="divide-y divide-[var(--border-subtle)] px-3.5 py-1.5">
                              {step.stagePickups.map((pickup) => {
                                const pickupId = getStagePickupId(step.id, pickup);
                                const pickupDone = isPickupChecked(pickupId);
                                const catBadgeClass =
                                  pickup.category === 'Boss Drop'
                                    ? 'xvi-badge-ember'
                                    : pickup.category === 'Fallen Bit' ||
                                        pickup.category === 'Reflection' ||
                                        pickup.category === 'Orchestrion Roll'
                                      ? 'xvi-badge-aether'
                                      : pickup.category === 'Field Pickup'
                                        ? 'xvi-badge-neutral'
                                        : 'xvi-badge-gold';
                                return (
                                  <li
                                    key={pickupId}
                                    className="flex items-start gap-1.5 py-2"
                                  >
                                    <XviCheckbox
                                      checked={pickupDone}
                                      onChange={() => togglePickupChecked(pickupId)}
                                      ariaLabel={`Mark pickup looted: ${pickup.item}`}
                                    />
                                    <div className="min-w-0 flex-1 space-y-0.5 pt-1">
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        {pickup.category && (
                                          <span
                                            className={`${catBadgeClass} rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider`}
                                          >
                                            {pickup.category}
                                          </span>
                                        )}
                                        <span
                                          className={`font-semibold ${
                                            pickupDone
                                              ? 'text-[var(--text-muted)] line-through'
                                              : 'text-[var(--text-primary)]'
                                          }`}
                                        >
                                          <SpoilerText text={pickup.item} idLookup={idLookup} />
                                        </span>
                                        {pickup.recoveryStatus && (
                                          <RecoveryBadge status={pickup.recoveryStatus} compact />
                                        )}
                                      </div>
                                      <p className="text-[var(--text-secondary)]">
                                        <SpoilerText text={pickup.location} idLookup={idLookup} />
                                      </p>
                                    </div>
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        </div>
                      </details>
                    )}

                    {/* Inline Kairos Gate Circles 1–21 Ledger on act7-03 (Zero Redirect!) */}
                    {step.id === 'act7-03' && (
                      <details className="xvi-disclosure">
                        <summary className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-semibold text-[var(--text-primary)]">
                          <span className="inline-flex items-center gap-2">
                            <KairosGateSigilIcon className="h-4 w-4 shrink-0 text-[var(--accent-aether-strong)]" />
                            <span className="font-crest uppercase tracking-wider text-[var(--accent-aether-strong)]">
                              Kairos Gate Circles 1–21 — Target Times, Enemy Waves &amp; Rewards
                            </span>
                          </span>
                          <ChevronDown
                            className="xvi-chevron h-4 w-4 shrink-0 text-[var(--text-muted)]"
                            aria-hidden="true"
                          />
                        </summary>
                        <div className="space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-xs">
                          <div className="callout-ember p-3 text-xs leading-relaxed text-[var(--text-primary)]">
                            <strong>{kairosGate.circle1Bottleneck.headline}: </strong>
                            <SpoilerText
                              text={`${kairosGate.circle1Bottleneck.summary} ${kairosGate.circle1Bottleneck.steps.join(' ')}`}
                              idLookup={idLookup}
                            />
                          </div>
                          <div className="overflow-x-auto rounded-[2px] border border-[var(--border-subtle)]">
                            <table className="w-full border-collapse text-left text-xs">
                              <thead>
                                <tr className="border-b border-[var(--border-gilded)] bg-[var(--bg-elevated)] font-crest text-[10px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                                  <th scope="col" className="px-2.5 py-1.5">Circle</th>
                                  <th scope="col" className="px-2.5 py-1.5">Lv. 3 Time (Act / FF)</th>
                                  <th scope="col" className="px-2.5 py-1.5">Enemy Waves by Mode</th>
                                  <th scope="col" className="px-2.5 py-1.5">First-Time Reward</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[var(--border-subtle)]">
                                {kairosGate.circles.map((row) => (
                                  <tr
                                    key={`wt-kg-${row.circle}`}
                                    className={
                                      row.isSecret
                                        ? 'bg-[var(--accent-aether-soft)]'
                                        : row.isBoss
                                          ? 'bg-[var(--accent-ember-soft)]'
                                          : ''
                                    }
                                  >
                                    <th
                                      scope="row"
                                      className="whitespace-nowrap px-2.5 py-1.5 font-semibold text-[var(--text-primary)] xvi-num"
                                    >
                                      C{String(row.circle).padStart(2, '0')}
                                    </th>
                                    <td className="whitespace-nowrap px-2.5 py-1.5 xvi-num text-[var(--text-primary)]">
                                      {row.isSecret
                                        ? row.ffTime
                                        : `${row.actionTime} / ${row.ffTime}`}
                                    </td>
                                    <td className="px-2.5 py-1.5 text-[var(--text-secondary)]">
                                      <SpoilerText text={row.keyWalls} idLookup={idLookup} />
                                    </td>
                                    <td className="px-2.5 py-1.5 font-semibold text-[var(--accent-gold-strong)]">
                                      <SpoilerText text={row.firstTimeReward} idLookup={idLookup} />
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </details>
                    )}

                    {/* 2. Inline Side Quests (deduplicated) */}
                    {visibleQuests.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="inline-flex items-center gap-1.5 font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                          <RosarianQuestShieldIcon className="h-3.5 w-3.5 shrink-0" />
                          <span>Side Quests in This Step ({visibleQuests.length})</span>
                        </p>
                        <ul className="space-y-1.5">
                          {visibleQuests.map((quest) => {
                            const qDone = isChecked(quest.id);
                            return (
                              <li
                                key={quest.id}
                                className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5"
                              >
                                <div className="flex items-start gap-1">
                                  <XviCheckbox
                                    checked={qDone}
                                    onChange={() => toggleChecked(quest.id)}
                                    ariaLabel={`Mark side quest complete: ${quest.title}`}
                                  />
                                  <details className="xvi-disclosure my-1 min-w-0 flex-1 border-0 bg-transparent">
                                    <summary className="flex items-center justify-between gap-2 px-1 py-2 text-xs font-semibold text-[var(--text-primary)]">
                                      <span className="flex flex-wrap items-center gap-1.5">
                                        <span
                                          className={
                                            qDone ? 'text-[var(--text-muted)] line-through' : ''
                                          }
                                        >
                                          {quest.title}
                                        </span>
                                        {quest.missable && (
                                          <span className="xvi-badge-ember rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                                            Expires at #26
                                          </span>
                                        )}
                                        {quest.curiosityReward && (
                                          <span className="xvi-badge-gold rounded-[2px] px-1.5 py-0.5 text-[10px] font-semibold">
                                            Curiosity
                                          </span>
                                        )}
                                      </span>
                                      <ChevronDown
                                        className="xvi-chevron h-4 w-4 shrink-0 text-[var(--text-muted)]"
                                        aria-hidden="true"
                                      />
                                    </summary>
                                    <div className="border-t border-[var(--border-subtle)] px-1 pb-2.5 pt-2">
                                      <SideQuestEntryBody quest={quest} idLookup={idLookup} />
                                    </div>
                                  </details>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}

                    {/* 3. Inline Notorious Marks (deduplicated) */}
                    {visibleHunts.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="inline-flex items-center gap-1.5 font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                          <HuntBoardSkullSealIcon className="h-3.5 w-3.5 shrink-0" />
                          <span>Notorious Marks ({visibleHunts.length})</span>
                        </p>
                        <ul className="space-y-1.5">
                          {visibleHunts.map((mark) => {
                            const hDone = isChecked(mark.id);
                            return (
                              <li
                                key={mark.id}
                                className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5"
                              >
                                <div className="flex items-start gap-1">
                                  <XviCheckbox
                                    checked={hDone}
                                    onChange={() => toggleChecked(mark.id)}
                                    ariaLabel={`Mark hunt complete: Rank ${mark.rank} ${mark.name}`}
                                  />
                                  <details className="xvi-disclosure my-1 min-w-0 flex-1 border-0 bg-transparent">
                                    <summary className="flex items-center justify-between gap-2 px-1 py-2 text-xs font-semibold text-[var(--text-primary)]">
                                      <span className="flex flex-wrap items-center gap-1.5">
                                        <span
                                          className={`rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase ${
                                            mark.rank === 'S'
                                              ? 'xvi-badge-ember'
                                              : mark.rank === 'A'
                                                ? 'xvi-badge-gold'
                                                : 'xvi-badge-neutral'
                                          }`}
                                        >
                                          Rank {mark.rank}
                                        </span>
                                        <span
                                          className={
                                            hDone ? 'text-[var(--text-muted)] line-through' : ''
                                          }
                                        >
                                          #{mark.number} {mark.name}
                                        </span>
                                        {mark.craftingCritical && (
                                          <span className="xvi-badge-gold rounded-[2px] px-1.5 py-0.5 text-[10px] font-semibold">
                                            Crafting Mat
                                          </span>
                                        )}
                                      </span>
                                      <ChevronDown
                                        className="xvi-chevron h-4 w-4 shrink-0 text-[var(--text-muted)]"
                                        aria-hidden="true"
                                      />
                                    </summary>
                                    <div className="border-t border-[var(--border-subtle)] px-1 pb-2.5 pt-2">
                                      <HuntEntryBody
                                        mark={mark}
                                        idLookup={idLookup}
                                        showFinalFantasyMode={pastMainStory}
                                      />
                                    </div>
                                  </details>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}

                    {/* 4. Inline Chronolith Trials (deduplicated) */}
                    {visibleTrials.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="inline-flex items-center gap-1.5 font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-aether-strong)]">
                          <ChronolithObeliskIcon className="h-3.5 w-3.5 shrink-0" />
                          <span>Chronolith Trials ({visibleTrials.length})</span>
                        </p>
                        <ul className="space-y-1.5">
                          {visibleTrials.map((trial) => {
                            const tDone = isChecked(trial.id);
                            return (
                              <li
                                key={trial.id}
                                className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5"
                              >
                                <div className="flex items-start gap-1">
                                  <XviCheckbox
                                    checked={tDone}
                                    onChange={() => toggleChecked(trial.id)}
                                    ariaLabel={`Mark Chronolith trial complete: ${trial.chronolithName}`}
                                  />
                                  <details className="xvi-disclosure my-1 min-w-0 flex-1 border-0 bg-transparent">
                                    <summary className="flex items-center justify-between gap-2 px-1 py-2 text-xs font-semibold text-[var(--text-primary)]">
                                      <span className="inline-flex items-center gap-2">
                                        <EikonSigilMedallion
                                          eikon={trial.eikon}
                                          spoilerMasked={spoilerSafe && Boolean(trial.isDlc)}
                                          size={24}
                                        />
                                        <span
                                          className={
                                            tDone ? 'text-[var(--text-muted)] line-through' : ''
                                          }
                                        >
                                          {trial.chronolithName} — {trial.trialName}
                                        </span>
                                      </span>
                                      <ChevronDown
                                        className="xvi-chevron h-4 w-4 shrink-0 text-[var(--text-muted)]"
                                        aria-hidden="true"
                                      />
                                    </summary>
                                    <div className="border-t border-[var(--border-subtle)] px-1 pb-2.5 pt-2">
                                      <TrialEntryBody
                                        trial={trial}
                                        idLookup={idLookup}
                                        showFinalFantasyMode={pastMainStory}
                                      />
                                    </div>
                                  </details>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}

                    {/* 5. Inline Wall of Memories Curiosities (deduplicated) */}
                    {visibleCuriosities.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="inline-flex items-center gap-1.5 font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                          <WallOfMemoriesCrestIcon className="h-3.5 w-3.5 shrink-0" />
                          <span>Wall of Memories Curiosities ({visibleCuriosities.length})</span>
                        </p>
                        <ul className="space-y-1.5">
                          {visibleCuriosities.map((cur) => {
                            const cDone = isChecked(cur.id);
                            return (
                              <li
                                key={cur.id}
                                className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5"
                              >
                                <div className="flex items-start gap-1">
                                  <XviCheckbox
                                    checked={cDone}
                                    onChange={() => toggleChecked(cur.id)}
                                    ariaLabel={`Mark Curiosity collected: ${cur.name}`}
                                  />
                                  <details className="xvi-disclosure my-1 min-w-0 flex-1 border-0 bg-transparent">
                                    <summary className="flex items-center justify-between gap-2 px-1 py-2 text-xs font-semibold text-[var(--text-primary)]">
                                      <span
                                        className={
                                          cDone ? 'text-[var(--text-muted)] line-through' : ''
                                        }
                                      >
                                        {cur.name}{' '}
                                        <span className="font-normal text-[var(--text-muted)]">
                                          ({cur.category})
                                        </span>
                                      </span>
                                      <ChevronDown
                                        className="xvi-chevron h-4 w-4 shrink-0 text-[var(--text-muted)]"
                                        aria-hidden="true"
                                      />
                                    </summary>
                                    <div className="border-t border-[var(--border-subtle)] px-1 pb-2.5 pt-2">
                                      <CuriosityEntryBody curiosity={cur} idLookup={idLookup} />
                                    </div>
                                  </details>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}

                    {/* 5b. Inline Orchestrion Rolls (checkable in place!) */}
                    {visibleRolls.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                          Orchestrion Rolls in This Step ({visibleRolls.length})
                        </p>
                        <ul className="space-y-1.5">
                          {visibleRolls.map((roll) => {
                            const rDone = isChecked(roll.id);
                            return (
                              <li
                                key={roll.id}
                                className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5"
                              >
                                <div className="flex items-start gap-1">
                                  <XviCheckbox
                                    checked={rDone}
                                    onChange={() => toggleChecked(roll.id)}
                                    ariaLabel={`Mark Orchestrion Roll collected: ${cleanDisplayText(roll.title, spoilerSafe, idLookup)}`}
                                  />
                                  <details className="xvi-disclosure my-1 min-w-0 flex-1 border-0 bg-transparent">
                                    <summary className="flex items-center justify-between gap-2 px-1 py-2 text-xs font-semibold text-[var(--text-primary)]">
                                      <span className="flex flex-wrap items-center gap-1.5">
                                        <OrchestrionRollIcon className="h-3.5 w-3.5 shrink-0 text-[var(--accent-gold-strong)]" />
                                        <span
                                          className={
                                            rDone ? 'text-[var(--text-muted)] line-through' : ''
                                          }
                                        >
                                          #{roll.number} <SpoilerText text={roll.title} idLookup={idLookup} />
                                        </span>
                                        <span className="xvi-badge-neutral rounded-[2px] px-1.5 py-0.5 text-[10px] font-semibold">
                                          {roll.acquisitionType}
                                        </span>
                                        {roll.price && (
                                          <span className="xvi-badge-gold rounded-[2px] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums">
                                            {roll.price}
                                          </span>
                                        )}
                                      </span>
                                      <ChevronDown
                                        className="xvi-chevron h-4 w-4 shrink-0 text-[var(--text-muted)]"
                                        aria-hidden="true"
                                      />
                                    </summary>
                                    <div className="space-y-1 border-t border-[var(--border-subtle)] px-1 pb-2.5 pt-2 text-xs text-[var(--text-secondary)]">
                                      <p>
                                        <strong className="font-semibold text-[var(--text-primary)]">
                                          Location:{' '}
                                        </strong>
                                        <SpoilerText text={roll.location} idLookup={idLookup} />
                                      </p>
                                      <p>
                                        <strong className="font-semibold text-[var(--text-primary)]">
                                          Unlock:{' '}
                                        </strong>
                                        <SpoilerText text={roll.unlockCondition} idLookup={idLookup} />
                                      </p>
                                    </div>
                                  </details>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}

                    {/* 6. Inline Weapons, Armor & Accessories (sell traps expanded by default!) */}
                    {visibleGear.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                          Gear, Relics &amp; Crafting Guards ({visibleGear.length})
                        </p>
                        <div className="space-y-1.5">
                          {visibleGear.map((gear) => (
                            <details
                              key={gear.id}
                              open={Boolean(gear.craftTrapWarning)}
                              className="xvi-disclosure"
                            >
                              <summary className="flex items-center justify-between gap-2 px-3 py-2 text-xs font-semibold text-[var(--text-primary)]">
                                <span className="flex flex-wrap items-center gap-1.5">
                                  <span className="xvi-badge-neutral rounded-[2px] px-1.5 py-0.5 text-[10px] font-bold uppercase">
                                    {gear.slot}
                                  </span>
                                  <span>{gear.name}</span>
                                  {gear.craftTrapWarning && (
                                    <span className="xvi-badge-ember rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                                      Do Not Sell
                                    </span>
                                  )}
                                </span>
                                <ChevronDown
                                  className="xvi-chevron h-4 w-4 shrink-0 text-[var(--text-muted)]"
                                  aria-hidden="true"
                                />
                              </summary>
                              <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                                <GearEntryBody
                                  gear={gear}
                                  idLookup={idLookup}
                                  showFinalFantasyMode={pastMainStory}
                                />
                              </div>
                            </details>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 7. Inline Trophies / Achievements (deduplicated) */}
                    {visibleAchievements.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-aether-strong)]">
                          Trophies / Achievements Earned Here ({visibleAchievements.length})
                        </p>
                        <ul className="space-y-1.5">
                          {visibleAchievements.map((ach) => {
                            const aDone = isChecked(ach.id);
                            return (
                              <li
                                key={ach.id}
                                className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5"
                              >
                                <div className="flex items-start gap-1">
                                  <XviCheckbox
                                    checked={aDone}
                                    onChange={() => toggleChecked(ach.id)}
                                    ariaLabel={`Mark trophy unlocked: ${ach.name}`}
                                  />
                                  <details className="xvi-disclosure my-1 min-w-0 flex-1 border-0 bg-transparent">
                                    <summary className="flex items-center justify-between gap-2 px-1 py-2 text-xs font-semibold text-[var(--text-primary)]">
                                      <span className="flex flex-wrap items-center gap-1.5">
                                        <span className="xvi-badge-aether rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase">
                                          {ach.grade}
                                        </span>
                                        <span
                                          className={
                                            aDone ? 'text-[var(--text-muted)] line-through' : ''
                                          }
                                        >
                                          {ach.name}
                                        </span>
                                      </span>
                                      <ChevronDown
                                        className="xvi-chevron h-4 w-4 shrink-0 text-[var(--text-muted)]"
                                        aria-hidden="true"
                                      />
                                    </summary>
                                    <div className="border-t border-[var(--border-subtle)] px-1 pb-2.5 pt-2">
                                      <AchievementEntryBody achievement={ach} idLookup={idLookup} />
                                    </div>
                                  </details>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}

                    {filteredOutOptionalCount > 0 && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--text-muted)]">
                        <span>
                          {stepScopeExpanded
                            ? `Showing ${filteredOutOptionalCount} optional / filtered step ${
                                filteredOutOptionalCount === 1 ? 'item' : 'items'
                              }.`
                            : `${filteredOutOptionalCount} optional ${
                                playstyle !== '100%' ? `(${playstyleLabel}) ` : ''
                              }${
                                filteredOutOptionalCount === 1 ? 'item' : 'items'
                              } folded (permanent missables, Boss Quick-Cards, shop unlocks & coffer pickups stay visible).`}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            aria-pressed={stepScopeExpanded}
                            onClick={() =>
                              setRevealedScopedSteps((prev) => ({
                                ...prev,
                                [step.id]: !prev[step.id],
                              }))
                            }
                            className="xvi-btn-active xvi-touch-target px-3 py-1.5 text-xs font-semibold"
                          >
                            {stepScopeExpanded
                              ? `Hide ${filteredOutOptionalCount} optional ${
                                  filteredOutOptionalCount === 1 ? 'item' : 'items'
                                }`
                              : `Show ${filteredOutOptionalCount} optional ${
                                  filteredOutOptionalCount === 1 ? 'item' : 'items'
                                }`}
                          </button>
                          {playstyle !== '100%' && (
                            <button
                              type="button"
                              onClick={() => setPlaystyle('100%')}
                              className="xvi-btn-ghost xvi-touch-target px-2.5 py-1.5 text-xs font-semibold text-[var(--accent-gold-strong)]"
                            >
                              Switch to True 100%
                            </button>
                          )}
                          {activeScopes.length < ALL_SCOPES.length && (
                            <button
                              type="button"
                              onClick={() => updatePreferences({ activeScopes: [...ALL_SCOPES] })}
                              className="xvi-btn-ghost xvi-touch-target px-2.5 py-1.5 text-xs font-semibold text-[var(--accent-gold-strong)]"
                            >
                              Show all scopes
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Thumb-Friendly Companion Focus Navigation Bar */}
          {focusPosition && (
            <nav
              aria-label="Focus mode step controls"
              className="xvi-grimoire sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-2.5 p-3 sm:p-4"
            >
              <button
                type="button"
                disabled={!prevFocusEntry}
                onClick={() =>
                  prevFocusEntry &&
                  openStep(prevFocusEntry.act.act, prevFocusEntry.step.id)
                }
                className="xvi-btn-ghost xvi-touch-target inline-flex min-h-[48px] items-center gap-2 px-4 py-2.5 font-crest text-xs font-bold uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>← Prev</span>
              </button>

              <button
                type="button"
                onClick={handleCompleteAndAdvance}
                disabled={departureBlocked || (!nextFocusEntry && isChecked(focusPosition.step.id))}
                className="xvi-menu-beam-active xvi-touch-target inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[2px] border px-5 py-2.5 font-crest text-xs font-bold uppercase tracking-[0.08em] transition-all hover:brightness-110 disabled:opacity-60 sm:flex-initial"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {departureBlocked
                    ? 'Finish Expiring Quests First'
                    : nextFocusEntry
                      ? 'Complete Step & Advance →'
                      : isChecked(focusPosition.step.id)
                        ? 'Route Complete ✓'
                        : 'Complete Final Step ✓'}
                </span>
              </button>
            </nav>
          )}

          {/* Act Marginal Notes & Chapter Navigation */}
          {!focusMode && (
            <>
              <ScratchpadBox
                noteKey={actNoteKey}
                label={`${currentAct.shortLabel} Notes`}
                placeholder={`Write down reminders for ${currentAct.shortLabel} (missed chests, favorite abilities, or items to keep)…`}
              />

              <nav
                aria-label="Act turner"
                className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4"
              >
            {prevAct ? (
              <button
                type="button"
                onClick={() => {
                  setActiveAct(prevAct.act);
                  window.scrollTo({ top: 0 });
                }}
                className="xvi-btn-ghost xvi-touch-target inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous: {prevAct.actCode}</span>
              </button>
            ) : (
              <span />
            )}
                {nextAct && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveAct(nextAct.act);
                      window.scrollTo({ top: 0 });
                    }}
                    className="xvi-seal-cta xvi-touch-target inline-flex items-center gap-2 px-5 py-2.5 text-xs"
                  >
                    <span>Next: {nextAct.actCode}</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </nav>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default StoryWalkthroughView;
