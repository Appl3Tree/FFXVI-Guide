import { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import {
  CRITICAL_CUTOFF_WATCHLIST,
  STORY_ACT_META,
  VALISTHEA_PRIMER_GUIDE,
} from '../../data/actMeta';
import {
  getPlaystyleStepIds,
  getProgressSummary,
  isActInPlaystyle,
} from '../../data/progressIds';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { parseRouteBookmark } from '../../lib/storage';
import type { ActiveView, GuidePlatform } from '../../types/guide';
import { IlluminatedProgressRule } from '../svg/IlluminatedProgressRule';
import { TimeskipAndDlcFlowSvg } from '../svg/TimeskipAndDlcFlowSvg';
import { ValistheaTitleLockup } from '../ui/GameEmblem';
import { PlaystyleSelector } from '../ui/PlaystyleSelector';
import { RecoveryBadge } from '../ui/RecoveryBadge';
import {
  ActiveTimeLoreTomeIcon,
  BestiaryEikonCrestIcon,
  CORE_EIGHT_EIKONS,
  ChronolithObeliskIcon,
  EikonSigilMedallion,
  ValistheaCompassIcon,
  ValistheaKnotGlyph,
  WaxSealAlertIcon,
} from '../ui/GameIcons';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerRevealTitle, SpoilerText } from '../ui/SpoilerText';
import { XviCheckbox } from '../ui/XviCheckbox';
import { handleTabListKeyDown } from '../ui/tabListNav';

interface CodexHubViewProps {
  onNavigateView: (view: ActiveView) => void;
  onOpenStory: (act: number, stepId?: string) => void;
}

type PrimerKey = keyof typeof VALISTHEA_PRIMER_GUIDE;
const PRIMER_KEYS: readonly PrimerKey[] = ['combat', 'timeskip', 'crafting', 'ngPlus'];

const PLATFORM_OPTIONS: readonly { id: GuidePlatform; label: string; badge: string }[] = [
  { id: 'ps5', label: 'PlayStation 5', badge: 'PS5' },
  { id: 'steam', label: 'PC (Steam)', badge: 'Steam' },
  { id: 'epic', label: 'Epic Games', badge: 'Epic' },
  { id: 'xbox', label: 'Xbox Series X|S', badge: 'Xbox' },
];

const ACT_SHORT_LABELS = new Map(STORY_ACT_META.map((meta) => [meta.act, meta.shortLabel]));

export function CodexHubView({ onNavigateView, onOpenStory }: CodexHubViewProps) {
  const { state, playstyle, setPlatform, setPlaystyle, toggleReviewedCutoff } =
    useGuideProgress();
  const [activePrimer, setActivePrimer] = useState<PrimerKey>('combat');

  const summary = useMemo(
    () => getProgressSummary(state.checked, state.preferences.platform, playstyle),
    [state.checked, state.preferences.platform, playstyle],
  );

  const resumeTarget = useMemo(() => {
    const parsed = parseRouteBookmark(state.preferences.routeBookmark);
    if (parsed) {
      const meta = STORY_ACT_META.find((a) => a.act === parsed.act);
      if (meta && meta.stepIds.includes(parsed.stepId)) {
        const idx = meta.stepIds.indexOf(parsed.stepId);
        return {
          mode: 'bookmark' as const,
          act: meta.act,
          stepId: parsed.stepId,
          stepIndex: idx + 1,
          meta,
        };
      }
    }

    const activeStepIds = getPlaystyleStepIds(playstyle);
    if (summary.storyDone > 0) {
      const nextStepId = activeStepIds.find(
        (id) => !Object.prototype.hasOwnProperty.call(state.checked, id),
      );
      if (nextStepId) {
        const meta = STORY_ACT_META.find((a) => a.stepIds.includes(nextStepId));
        if (meta) {
          return {
            mode: 'continue' as const,
            act: meta.act,
            stepId: nextStepId,
            stepIndex: meta.stepIds.indexOf(nextStepId) + 1,
            meta,
          };
        }
      }
      const lastId = activeStepIds[activeStepIds.length - 1] ?? 'act4-09';
      const lastMeta =
        STORY_ACT_META.find((a) => a.stepIds.includes(lastId)) ??
        STORY_ACT_META[STORY_ACT_META.length - 1]!;
      return {
        mode: 'continue' as const,
        act: lastMeta.act,
        stepId: lastId,
        stepIndex: lastMeta.stepIds.indexOf(lastId) + 1,
        meta: lastMeta,
      };
    }

    const first = STORY_ACT_META[0]!;
    return {
      mode: 'begin' as const,
      act: first.act,
      stepId: first.stepIds[0]!,
      stepIndex: 1,
      meta: first,
    };
  }, [state.preferences.routeBookmark, state.checked, summary.storyDone, playstyle]);

  const primer = VALISTHEA_PRIMER_GUIDE[activePrimer];
  const spoilerSafe = state.preferences.spoilerSafe;
  const reviewedCount = state.preferences.reviewedCutoffs.length;
  const preTimeskipRemaining = summary.preTimeskipTotal - summary.preTimeskipDone;
  const playstyleLabel =
    playstyle === 'story'
      ? 'Story / Casual'
      : playstyle === 'platinum'
        ? 'Platinum'
        : 'True 100%';

  const ledgerRows: readonly {
    label: string;
    value: string;
    note?: string;
    view: ActiveView;
  }[] = [
    {
      label: `Overall (${playstyleLabel})`,
      value: `${summary.overallPercent}%`,
      note: `${summary.overallDone} / ${summary.overallTotal}`,
      view: 'story',
    },
    {
      label: 'Walkthrough Steps',
      value: `${summary.storyDone} / ${summary.storyTotal}`,
      note:
        playstyle === 'story'
          ? 'Prologue – Act III'
          : playstyle === 'platinum'
            ? 'Base + NG+ FF'
            : 'All 7 Tomes',
      view: 'story',
    },
    {
      label: 'Pre-Timeskip Quests',
      value: `${summary.preTimeskipDone} / ${summary.preTimeskipTotal}`,
      note: preTimeskipRemaining > 0 ? 'Permanent — Before #26' : 'All 18 cleared',
      view: 'quests',
    },
    {
      label: 'Tracked Side Quests',
      value: `${summary.questsDone} / ${summary.questsTotal}`,
      note:
        playstyle === 'story'
          ? 'Expiring only'
          : playstyle === 'platinum'
            ? 'Base 76'
            : 'Base + Mysidia',
      view: 'quests',
    },
    {
      label: 'Notorious Marks',
      value:
        summary.huntsTotal > 0 ? `${summary.huntsDone} / ${summary.huntsTotal}` : 'Optional',
      note: summary.huntsTotal === 0 ? 'Included in Platinum / 100%' : undefined,
      view: 'hunts',
    },
    {
      label: 'Chronolith Trials',
      value:
        summary.chronolithsTotal > 0
          ? `${summary.chronolithsDone} / ${summary.chronolithsTotal}`
          : 'Optional',
      note:
        playstyle === 'platinum'
          ? '7 Base trials'
          : summary.chronolithsTotal === 0
            ? 'Included in Platinum / 100%'
            : '7 Base + Tethys',
      view: 'trials',
    },
    {
      label: 'Wall of Memories',
      value:
        summary.curiositiesTotal > 0
          ? `${summary.curiositiesDone} / ${summary.curiositiesTotal}`
          : 'Optional',
      note:
        summary.curiositiesTotal > 0
          ? `${summary.baseCuriositiesDone}/${summary.baseCuriositiesTotal} Base`
          : 'Included in Platinum / 100%',
      view: 'collectibles',
    },
    {
      label: 'Orchestrion Rolls',
      value:
        summary.rollsTotal > 0 ? `${summary.rollsDone} / ${summary.rollsTotal}` : 'Optional',
      note: summary.rollsTotal > 0 ? 'Zero missable' : 'True 100% only',
      view: 'collectibles',
    },
    {
      label: 'Trophies / Achievements',
      value:
        summary.allAchievementsTotal > 0
          ? `${summary.allAchievementsDone} / ${summary.allAchievementsTotal}`
          : 'Optional',
      note:
        summary.allAchievementsTotal === 0
          ? 'Included in Platinum / 100%'
          : summary.chroniclerDone
            ? 'Chronicler unlocked'
            : `${summary.achievementsDone}/${summary.achievementsTotal} core`,
      view: 'forge-trophies',
    },
  ];

  return (
    <div className="space-y-6">
      {/* =================================================================
          OPEN, UNBOXED ASYMMETRIC VALISTHEAN TITLE-SCREEN LOCKUP
          Sculpted FINAL FANTASY XVI capitals intersecting opposing Phoenix &
          Ifrit artwork, flowing directly into Active-Time-Lore play-along entry
          and the Pre-Drake's-Head Point of No Return alert (AHEAD of stats).
         ================================================================= */}
      <section
        aria-label="Final Fantasy XVI Title Banner and Reading Position"
        className="space-y-5"
      >
        <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          {/* Open Unboxed Title-Screen Emblem + Overlapping Wordmark */}
          <ValistheaTitleLockup />

          {/* Asymmetric Active-Time-Lore Play-Along Dispatch (Unboxed, ruled only) */}
          <div className="space-y-3.5 border-t border-[var(--folio-inner-rule)] pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="xvi-section-ribbon font-crest text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                <span aria-hidden="true" className="text-[var(--accent-ember-strong)]">
                  ›
                </span>
                <span>
                  {resumeTarget.meta.actCode} · {resumeTarget.meta.questSpan}
                </span>
              </span>
              <span className="text-xs font-medium text-[var(--text-muted)]">
                {resumeTarget.meta.realms}
              </span>
            </div>

            <div className="space-y-1">
              <p className="font-crest text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent-gold-strong)]">
                {resumeTarget.mode === 'begin'
                  ? 'Start the Chronicle'
                  : resumeTarget.mode === 'bookmark'
                    ? `Bookmarked Reading Position · Step ${resumeTarget.stepIndex} of ${resumeTarget.meta.stepCount}`
                    : `Continue Your Playthrough · Step ${resumeTarget.stepIndex} of ${resumeTarget.meta.stepCount}`}
              </p>
              <h2 className="font-crest text-xl font-bold leading-snug tracking-[0.04em] text-[var(--text-primary)] sm:text-2xl">
                <SpoilerRevealTitle
                  safeText={resumeTarget.meta.safeTitle}
                  realText={resumeTarget.meta.realTitle}
                  itemLabel={resumeTarget.meta.actCode}
                />
              </h2>
            </div>

            <p className="text-base leading-relaxed text-[var(--text-secondary)]">
              <SpoilerText text={resumeTarget.meta.summary} />
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
              <button
                type="button"
                onClick={() => onOpenStory(resumeTarget.act, resumeTarget.stepId)}
                className="xvi-menu-beam-active xvi-touch-target inline-flex items-center gap-2 rounded-[2px] border px-5 py-2.5 font-crest text-xs font-bold uppercase tracking-[0.09em] transition-all hover:brightness-110"
              >
                <ActiveTimeLoreTomeIcon className="h-4 w-4 shrink-0" />
                <span>
                  {resumeTarget.mode === 'begin'
                    ? 'Begin Walkthrough'
                    : 'Continue Walkthrough'}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateView('bestiary')}
                className="xvi-btn-ghost xvi-touch-target inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium"
              >
                <BestiaryEikonCrestIcon className="h-4 w-4 text-[var(--accent-gold-strong)]" />
                <span>Bestiary &amp; Eikons</span>
              </button>
            </div>

            {/* 8 Eikon Medallion Heraldic Frieze */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--folio-inner-rule)] pt-3">
              <div
                aria-label="Eight Eikonic Trials of Valisthea"
                className="flex flex-wrap items-center gap-1"
              >
                {CORE_EIGHT_EIKONS.map((eikon) => (
                  <EikonSigilMedallion
                    key={eikon.id}
                    eikon={eikon.name}
                    spoilerMasked={spoilerSafe && eikon.isDlc}
                    size={26}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => onNavigateView('trials')}
                className="xvi-touch-target inline-flex items-center gap-1.5 px-2 py-1 font-crest text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--accent-gold-strong)] hover:text-[var(--text-primary)]"
              >
                <ChronolithObeliskIcon className="h-3.5 w-3.5" />
                <span>8 Chronoliths →</span>
              </button>
            </div>
          </div>
        </div>

        <div aria-hidden="true" className="xvi-open-horizon-rule" />

        {/* Playstyle Mode Bar — Native Valisthean 3-Way Playstyle Selector */}
        <section
          aria-label="Playstyle Mode Selection"
          className="xvi-grimoire p-4 sm:px-5"
        >
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-2 font-crest text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-gold-strong)]">
              <ValistheaKnotGlyph className="h-3.5 w-6 shrink-0" />
              <span>Playstyle Mode · Active Completion Target</span>
            </p>
            <span className="xvi-badge-gold xvi-num px-2 py-0.5 text-xs font-bold">
              {playstyleLabel}: {summary.overallPercent}% ({summary.overallDone}/
              {summary.overallTotal})
            </span>
          </div>
          <PlaystyleSelector
            value={playstyle}
            onChange={setPlaystyle}
            showDescription
          />
        </section>

        {/* Pre-Drake's-Head Point of No Return Alert — Positioned strictly AHEAD of stats */}
        <aside
          aria-label="Pre-Drake's-Head Point of No Return Warning"
          className="callout-ember grid gap-4 p-4 sm:px-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center"
        >
          <div className="flex items-start gap-3">
            <WaxSealAlertIcon className="mt-0.5 h-6 w-6 shrink-0 text-[var(--accent-ember-strong)]" />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-ember-strong)]">
                  Only Point of No Return — Before Drake’s Head (#26)
                </p>
                <RecoveryBadge status="permanent" compact />
              </div>
              <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                Departing for Drake’s Head in{' '}
                <strong>#26 The Crystals’ Curse</strong> triggers a five-year timeskip that
                permanently expires{' '}
                <strong>all {summary.preTimeskipTotal} Pre-Timeskip Side Quests</strong> (0
                Renown, 0 Curiosities, and 0 Trophies lost if skipped; required for a 100% Quest
                Log).
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-primary)]">
                <span>Pre-Timeskip Expiring Quests</span>
                <span className="xvi-num text-xs text-[var(--accent-ember-strong)]">
                  {summary.preTimeskipDone} / {summary.preTimeskipTotal} cleared
                </span>
              </div>
              <IlluminatedProgressRule
                value={summary.preTimeskipDone}
                max={summary.preTimeskipTotal}
                variant="ember"
                ariaLabel={`Pre-Timeskip expiring quests completed: ${summary.preTimeskipDone} of ${summary.preTimeskipTotal}`}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onOpenStory(2, 'act2-07')}
                className="xvi-btn-active xvi-touch-target inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold"
              >
                <span>Open #26 Cutoff Audit</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateView('quests')}
                className="xvi-btn-ghost xvi-touch-target inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold"
              >
                <span>View Pre-Timeskip Quests</span>
              </button>
            </div>
          </div>
        </aside>
      </section>

      {/* =================================================================
          TWO-COLUMN BOUND FIELD GUIDE SPREAD
          Left Folio: Seven-Act Chronicle Index + Tabbed Field Primer + Flow SVG
          Right Marginalia: Codex Ledger Table + Platform + Cutoff Watchlist + Notes
         ================================================================= */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* MAIN READING FOLIO */}
        <div className="min-w-0 space-y-6">
          {/* Seven-Act Illuminated Chronicle Ledger */}
          <section className="xvi-grimoire p-4 sm:p-5" aria-labelledby="hub-acts-heading">
            <div className="xvi-rubric-divider mb-3.5 flex flex-wrap items-center justify-between gap-2 pb-2.5">
              <h2
                id="hub-acts-heading"
                className="inline-flex items-center gap-2 font-crest text-lg font-bold tracking-[0.04em] text-[var(--text-primary)] sm:text-xl"
              >
                <ValistheaKnotGlyph className="h-4 w-7 shrink-0" />
                <span>Seven-Act Play-Along Chronicle</span>
              </h2>
              <span className="font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                Base + Echoes + Rising Tide + NG+ FF
              </span>
            </div>

            <ol className="divide-y divide-[var(--border-subtle)]">
              {STORY_ACT_META.map((meta) => {
                const done = meta.stepIds.reduce(
                  (acc, id) => acc + (Object.prototype.hasOwnProperty.call(state.checked, id) ? 1 : 0),
                  0,
                );
                const isCurrent = state.preferences.activeAct === meta.act;
                const inPlaystyle = isActInPlaystyle(meta.act, playstyle);
                return (
                  <li key={meta.act} className="py-3 first:pt-1 last:pb-1">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                            {meta.actCode}
                          </span>
                          <span className="text-xs text-[var(--text-muted)]">
                            {meta.questSpan}
                          </span>
                          {meta.hasCutoff && (
                            <span className="xvi-badge-ember rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                              {meta.act === 2 ? 'Point of No Return' : 'Trap Guard'}
                            </span>
                          )}
                          {!inPlaystyle && (
                            <span className="xvi-badge-neutral rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                              Optional in {playstyleLabel}
                            </span>
                          )}
                          {isCurrent && (
                            <span className="xvi-badge-aether rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="font-grimoire text-lg font-bold leading-snug text-[var(--text-primary)]">
                          <SpoilerRevealTitle
                            safeText={meta.safeTitle}
                            realText={meta.realTitle}
                            itemLabel={meta.actCode}
                          />
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">{meta.realms}</p>
                      </div>

                      <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end sm:gap-1.5">
                        <div className="flex items-center gap-2">
                          <span className="xvi-num text-xs text-[var(--text-secondary)]">
                            {done} / {meta.stepCount} steps
                          </span>
                        </div>
                        <div className="w-28">
                          <IlluminatedProgressRule
                            value={done}
                            max={meta.stepCount}
                            compact
                            ariaLabel={`${meta.actCode} completion: ${done} of ${meta.stepCount} steps`}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenStory(meta.act)}
                          aria-label={`Open ${meta.actCode} walkthrough`}
                          className="xvi-btn-ghost xvi-touch-target inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold"
                        >
                          <span>Read Act</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Valisthea Field Primer (WAI-ARIA Tablist) */}
          <section className="xvi-grimoire p-4 sm:p-5" aria-labelledby="hub-primer-heading">
            <div className="xvi-rubric-divider mb-3.5 pb-2.5">
              <h2
                id="hub-primer-heading"
                className="inline-flex items-center gap-2 font-crest text-lg font-bold tracking-[0.04em] text-[var(--text-primary)] sm:text-xl"
              >
                <ValistheaKnotGlyph className="h-4 w-7 shrink-0" />
                <span>Harpocrates’ Field Primer</span>
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Essential mechanics, zero-element combat rules, crafting traps, and NG+ preparation.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Valisthea Field Primer topics"
              onKeyDown={(e) =>
                handleTabListKeyDown(e, PRIMER_KEYS, activePrimer, setActivePrimer, 'primer')
              }
              className="mb-4 flex flex-wrap gap-1.5 border-b border-[var(--border-subtle)] pb-3"
            >
              {PRIMER_KEYS.map((key) => {
                const section = VALISTHEA_PRIMER_GUIDE[key];
                const selected = activePrimer === key;
                return (
                  <button
                    key={key}
                    id={`primer-tab-${key}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`primer-panel-${key}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActivePrimer(key)}
                    className={`xvi-touch-target rounded-[2px] border px-3 py-2 text-xs font-semibold transition-colors ${
                      selected
                        ? 'xvi-btn-active'
                        : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {section.label}
                  </button>
                );
              })}
            </div>

            <div
              id={`primer-panel-${primer.id}`}
              role="tabpanel"
              aria-labelledby={`primer-tab-${primer.id}`}
              className="space-y-3"
            >
              <h3 className="font-grimoire text-xl font-bold text-[var(--accent-gold-strong)]">
                <SpoilerText text={primer.headline} />
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                <SpoilerText text={primer.summary} />
              </p>
              <ul className="space-y-2 border-l-2 border-[var(--border-gilded)] pl-3.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {primer.bullets.map((bullet, idx) => (
                  <li key={idx}>
                    <SpoilerText text={bullet} />
                  </li>
                ))}
              </ul>
              {primer.warning && (
                <div className="callout-gold flex items-start gap-2.5 p-3.5 text-sm leading-relaxed text-[var(--text-primary)]">
                  <WaxSealAlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold-strong)]" />
                  <p>
                    <SpoilerText text={primer.warning} />
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Collapsible Progression & Cutoff Schematic SVG */}
          <details className="xvi-disclosure">
            <summary className="flex items-center justify-between gap-3 px-4 py-3 font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
              <span className="inline-flex items-center gap-2">
                <ValistheaCompassIcon className="h-4 w-4 shrink-0" />
                <span>Valisthea Timeskip, DLC Unlock &amp; NG+ Flow Schematic</span>
              </span>
              <ChevronDown className="xvi-chevron h-4 w-4 shrink-0" aria-hidden="true" />
            </summary>
            <div className="border-t border-[var(--border-subtle)] p-3 sm:p-4">
              <TimeskipAndDlcFlowSvg />
            </div>
          </details>
        </div>

        {/* RIGHT INKED MARGINALIA SPINE */}
        <aside aria-label="Codex Ledger, Platform, and Watchlist" className="min-w-0 space-y-5">
          {/* Codex Ledger (compact ruled table — zero duplicate stat grids!) */}
          <section className="xvi-grimoire p-4" aria-labelledby="hub-ledger-heading">
            <div className="xvi-rubric-divider mb-3 flex items-center justify-between pb-2">
              <h2
                id="hub-ledger-heading"
                className="inline-flex items-center gap-1.5 font-crest text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent-gold-strong)]"
              >
                <ValistheaKnotGlyph className="h-3.5 w-6 shrink-0" />
                <span>Codex Ledger</span>
              </h2>
              <span className="xvi-num text-sm text-[var(--text-primary)]">
                {summary.overallPercent}%
              </span>
            </div>
            <IlluminatedProgressRule
              value={summary.overallDone}
              max={summary.overallTotal}
              ariaLabel={`Overall guide completion: ${summary.overallPercent} percent`}
              className="mb-3"
            />
            <ul className="divide-y divide-[var(--border-subtle)] text-xs">
              {ledgerRows.map((row) => (
                <li key={row.label}>
                  <button
                    type="button"
                    onClick={() => onNavigateView(row.view)}
                    className="xvi-touch-target flex w-full items-center justify-between gap-2 rounded-[2px] px-1.5 py-2 text-left transition-colors hover:bg-[var(--bg-elevated)]"
                  >
                    <span className="min-w-0 font-medium text-[var(--text-secondary)]">
                      {row.label}
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="xvi-num text-[12px] text-[var(--text-primary)]">
                        {row.value}
                      </span>
                      {row.note && (
                        <span className="block text-[11px] text-[var(--text-muted)]">
                          {row.note}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {/* Platform Edition Selector */}
          <fieldset className="xvi-grimoire p-4">
            <legend className="px-1 font-crest text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-gold-strong)]">
              Platform Edition
            </legend>
            <p className="mb-2.5 text-xs text-[var(--text-muted)]">
              All {summary.allAchievementsTotal} Trophies / Achievements are unified 1:1 across
              every platform.
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {PLATFORM_OPTIONS.map((opt) => {
                const active = state.preferences.platform === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPlatform(opt.id)}
                    className={`xvi-touch-target rounded-[2px] border px-2.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'xvi-btn-active'
                        : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Critical Cutoff & Crafting-Trap Watchlist */}
          <section className="xvi-grimoire p-4" aria-labelledby="hub-watchlist-heading">
            <div className="xvi-rubric-divider mb-3 flex items-center justify-between gap-2 pb-2">
              <h2
                id="hub-watchlist-heading"
                className="inline-flex items-center gap-1.5 font-crest text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent-ember-strong)]"
              >
                <WaxSealAlertIcon className="h-4 w-4 shrink-0" />
                <span>Cutoff &amp; Trap Watchlist</span>
              </h2>
              <span className="xvi-num text-[11px] text-[var(--text-muted)]">
                {reviewedCount} / {CRITICAL_CUTOFF_WATCHLIST.length}
              </span>
            </div>
            <ul className="divide-y divide-[var(--border-subtle)]">
              {CRITICAL_CUTOFF_WATCHLIST.map((item) => {
                const reviewed = state.preferences.reviewedCutoffs.includes(item.id);
                const actShortLabel = ACT_SHORT_LABELS.get(item.act) ?? `Tome ${item.act}`;
                return (
                  <li key={item.id} className="py-2.5 first:pt-1 last:pb-0">
                    <div className="flex items-start gap-1.5">
                      <XviCheckbox
                        checked={reviewed}
                        onChange={() => toggleReviewedCutoff(item.id)}
                        ariaLabel={`Mark cutoff warning reviewed: ${item.title}`}
                      />
                      <div className="min-w-0 flex-1 pt-2">
                        <p
                          className={`text-xs font-semibold leading-snug ${
                            reviewed
                              ? 'text-[var(--text-muted)] line-through'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          <SpoilerText text={item.title} />
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium text-[var(--accent-gold-strong)]">
                          <SpoilerText text={item.cutoffPoint} />
                        </p>
                        <div className="mt-1.5">
                          <RecoveryBadge status={item.recoveryStatus} compact />
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                          <SpoilerText text={item.summary} />
                          {' '}<SpoilerText text={item.recoveryNote} />
                        </p>
                        <button
                          type="button"
                          onClick={() => onOpenStory(item.act, item.stepId)}
                          className="xvi-btn-ghost xvi-touch-target mt-2 inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-[var(--accent-aether-strong)]"
                        >
                          Open in {actShortLabel} Walkthrough →
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Inked Marginal Notes */}
          <ScratchpadBox
            noteKey="hub-notes"
            label="Codex Marginal Notes"
            placeholder="Record your active Eikon loadout, Orichalcum count, or goals before rolling into NG+ Final Fantasy Mode…"
          />
        </aside>
      </div>
    </div>
  );
}
