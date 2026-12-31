import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Clock, Eye, EyeOff, Search } from 'lucide-react';
import {
  ARCADE_ULTIMANIAC_NOTE,
  CHRONOLITH_ADDITIONAL_BONUSES,
  CHRONOLITH_SHARED_RULES,
  CHRONOLITH_TRIALS,
  KAIROS_GATE_GUIDE,
  MEDALS_OF_VALOR,
} from '../../data/chronolithsAndKairos';
import { isIdInPlaystyle } from '../../data/progressIds';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { ALL_SCOPES } from '../../lib/storage';
import {
  BestiaryEikonCrestIcon,
  ChronolithObeliskIcon,
  EikonPhoenixIcon,
  EikonSigilMedallion,
  KairosGateSigilIcon,
  PatronRenownSealIcon,
  ValistheaKnotGlyph,
  WaxSealAlertIcon,
} from '../ui/GameIcons';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerRevealTitle, SpoilerText } from '../ui/SpoilerText';
import { XviCheckbox } from '../ui/XviCheckbox';
import { cleanDisplayText } from '../ui/prose';
import { ScopeFilterBar } from '../ui/scopeFilter';
import { matchesScope } from '../ui/scopeUtils';
import {
  handleTabListKeyDown,
  scheduleAnchorFocus,
  type NavigationRequest,
} from '../ui/tabListNav';
import { TrialEntryBody } from './entryBodies';

interface ChronolithsKairosViewProps {
  navigationRequest: NavigationRequest | null;
  onNavigationConsumed: (nonce: number) => void;
}

type TrialsTab = 'chronoliths' | 'kairos' | 'medals';
const TRIALS_TAB_IDS: readonly TrialsTab[] = ['chronoliths', 'kairos', 'medals'];

const BASE_MEDAL_COUNT = MEDALS_OF_VALOR.filter((m) => !m.isDlc).length;
const DLC_MEDAL_COUNT = MEDALS_OF_VALOR.length - BASE_MEDAL_COUNT;

export function ChronolithsKairosView({
  navigationRequest,
  onNavigationConsumed,
}: ChronolithsKairosViewProps) {
  const {
    state,
    playstyle,
    isChecked,
    toggleChecked,
    setHideCompleted,
    toggleScope,
    updatePreferences,
  } = useGuideProgress();

  const [activeTab, setActiveTab] = useState<TrialsTab>('chronoliths');
  const [query, setQuery] = useState('');
  const [editionFilter, setEditionFilter] = useState<'all' | 'base' | 'dlc'>('all');
  const [showOutOfPlaystyle, setShowOutOfPlaystyle] = useState(false);
  const [highlightedAnchorId, setHighlightedAnchorId] = useState<string | null>(null);

  const spoilerSafe = state.preferences.spoilerSafe;
  const hideCompleted = state.preferences.hideCompleted;
  const activeScopes = state.preferences.activeScopes;

  const baseTrials = useMemo(
    () => CHRONOLITH_TRIALS.filter((t) => !t.isDlc),
    [],
  );
  const dlcTrials = useMemo(
    () => CHRONOLITH_TRIALS.filter((t) => Boolean(t.isDlc)),
    [],
  );
  const trialsDone = useMemo(
    () => CHRONOLITH_TRIALS.reduce((sum, t) => sum + (isChecked(t.id) ? 1 : 0), 0),
    [isChecked],
  );
  const medalsDone = useMemo(
    () => MEDALS_OF_VALOR.reduce((sum, m) => sum + (isChecked(m.id) ? 1 : 0), 0),
    [isChecked],
  );

  // Route search anchors to the exact tab and focus target
  useEffect(() => {
    if (!navigationRequest || navigationRequest.view !== 'trials') return;
    const anchorId = navigationRequest.anchorId;
    if (!anchorId) {
      onNavigationConsumed(navigationRequest.nonce);
      return undefined;
    }

    const targetTab: TrialsTab =
      anchorId === 'kairos-gate'
        ? 'kairos'
        : anchorId === 'arcade-ultimaniac' || anchorId.startsWith('medal-')
          ? 'medals'
          : 'chronoliths';

    setQuery('');
    setEditionFilter('all');
    setHighlightedAnchorId(anchorId);

    if (activeTab !== targetTab) {
      setActiveTab(targetTab);
      return undefined;
    }

    return scheduleAnchorFocus(anchorId, () =>
      onNavigationConsumed(navigationRequest.nonce),
    );
  }, [navigationRequest, activeTab, onNavigationConsumed]);

  const filteredTrials = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHRONOLITH_TRIALS.filter((trial) => {
      if (trial.id === highlightedAnchorId) return true;
      if (
        playstyle === 'platinum' &&
        !showOutOfPlaystyle &&
        !isIdInPlaystyle(trial.id, playstyle)
      ) {
        return false;
      }
      if (!matchesScope(trial.tags, activeScopes)) return false;
      if (hideCompleted && isChecked(trial.id)) return false;
      if (editionFilter === 'base' && trial.isDlc) return false;
      if (editionFilter === 'dlc' && !trial.isDlc) return false;
      if (q) {
        const eikonName =
          spoilerSafe && trial.isDlc ? 'Lost Water Eikon (DLC)' : trial.eikon;
        const stageText = trial.stageLoadouts
          .map((s) => `${s.abilities.join(' ')} ${s.actionWaves ?? ''} ${s.ffWaves ?? ''}`)
          .join(' ');
        const bonusText = trial.timeBonuses
          .map((b) => `${b.technique} ${b.trigger} ${b.trapNote ?? ''}`)
          .join(' ');
        const hay = cleanDisplayText(
          `${trial.chronolithName} ${trial.trialName} ${eikonName} ${trial.location} ${trial.realm} ${trial.finalBoss} ${trial.rewardAccessory} ${trial.tips} ${trial.trapWarning ?? ''} ${stageText} ${bonusText}`,
          spoilerSafe,
        ).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    query,
    editionFilter,
    playstyle,
    showOutOfPlaystyle,
    activeScopes,
    hideCompleted,
    isChecked,
    highlightedAnchorId,
    spoilerSafe,
  ]);

  const filteredMedals = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MEDALS_OF_VALOR.filter((medal) => {
      if (medal.id === highlightedAnchorId) return true;
      const tags = medal.isDlc ? (['dlc'] as const) : (['base'] as const);
      if (!matchesScope(tags, activeScopes)) return false;
      if (hideCompleted && isChecked(medal.id)) return false;
      if (editionFilter === 'base' && medal.isDlc) return false;
      if (editionFilter === 'dlc' && !medal.isDlc) return false;
      if (q) {
        const bossLabel = spoilerSafe
          ? (medal.spoilerSafeName ?? medal.bossName)
          : `${medal.bossName} ${medal.spoilerSafeName ?? ''}`;
        const hay = cleanDisplayText(
          `${bossLabel} ${medal.stage} ${medal.tip}`,
          spoilerSafe,
        ).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, editionFilter, activeScopes, hideCompleted, isChecked, highlightedAnchorId, spoilerSafe]);

  const tabs: readonly { id: TrialsTab; label: string }[] = [
    { id: 'chronoliths', label: `Chronolith Trials (${CHRONOLITH_TRIALS.length})` },
    { id: 'kairos', label: 'Kairos Gate (20 Circles)' },
    { id: 'medals', label: `Medals of Valor (${MEDALS_OF_VALOR.length}) & Ultimaniac` },
  ];

  return (
    <div className="space-y-5">
      {playstyle !== '100%' && (
        <div className="xvi-marginalia flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs text-[var(--text-secondary)]">
          <span>
            {playstyle === 'story'
              ? 'Story / Casual Mode: Chronolith Trials & Kairos Gate are optional (shown below for reference).'
              : 'Platinum Mode: filtering Chronoliths to the 7 Base Trials required for For the Hoard.'}
          </span>
          {playstyle === 'platinum' && (
            <button
              type="button"
              aria-pressed={showOutOfPlaystyle}
              onClick={() => setShowOutOfPlaystyle((prev) => !prev)}
              className="xvi-btn-ghost xvi-touch-target px-3 py-1.5 text-xs font-semibold text-[var(--accent-gold-strong)]"
            >
              {showOutOfPlaystyle ? 'Base 7 Trials Only' : 'Show DLC Trial (#8)'}
            </button>
          )}
        </div>
      )}
      {/* Header & Separately Usable Reference Tablist */}
      <header className="xvi-grimoire xvi-ember-rule space-y-4 p-4 sm:p-5">
        <div className="xvi-rubric-divider flex flex-wrap items-baseline justify-between gap-2 pb-3">
          <div>
            <h2 className="inline-flex flex-wrap items-center gap-2 font-crest text-xl font-bold tracking-[0.04em] text-[var(--text-primary)] sm:text-2xl">
              <ValistheaKnotGlyph className="h-4 w-7 shrink-0" />
              <ChronolithObeliskIcon className="h-5 w-5 shrink-0 text-[var(--accent-gold-strong)]" />
              <span>Chronolith Trials, Kairos Gate &amp; Medals of Valor</span>
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              {baseTrials.length} Base + {dlcTrials.length} Rising Tide Chronoliths · 20-Circle
              Kairos Gauntlet · {MEDALS_OF_VALOR.length} No-Damage Boss Medals
            </p>
          </div>
          <div className="xvi-num flex flex-wrap gap-2 text-xs">
            <span className="xvi-badge-gold px-2 py-0.5">
              Trials: {trialsDone}/{CHRONOLITH_TRIALS.length}
            </span>
            <span className="xvi-badge-aether px-2 py-0.5">
              Medals: {medalsDone}/{MEDALS_OF_VALOR.length}
            </span>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Trials and Kairos Gate sections"
          onKeyDown={(e) =>
            handleTabListKeyDown(e, TRIALS_TAB_IDS, activeTab, setActiveTab, 'trials')
          }
          className="flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-3"
        >
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`trials-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`trials-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                className={`xvi-touch-target rounded-[2px] border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  selected
                    ? 'xvi-btn-active'
                    : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* TAB 1: CHRONOLITH TRIALS */}
      {activeTab === 'chronoliths' && (
        <div
          id="trials-panel-chronoliths"
          role="tabpanel"
          aria-labelledby="trials-tab-chronoliths"
          className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[276px_minmax(0,1fr)]"
        >
          <aside aria-label="Chronolith filters" className="min-w-0">
            <div className="xvi-grimoire space-y-3.5 p-4 lg:sticky lg:top-[116px]">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter Chronolith, Eikon, reward…"
                  aria-label="Filter Chronolith Trials"
                  className="xvi-control w-full py-2 pl-9 pr-3 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="trials-edition-select"
                  className="mb-1 block font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Edition
                </label>
                <select
                  id="trials-edition-select"
                  value={editionFilter}
                  onChange={(e) =>
                    setEditionFilter(e.target.value as 'all' | 'base' | 'dlc')
                  }
                  className="xvi-control w-full px-3 py-2 text-xs font-medium"
                >
                  <option value="all">All Chronoliths ({CHRONOLITH_TRIALS.length})</option>
                  <option value="base">Base Game ({baseTrials.length})</option>
                  <option value="dlc">The Rising Tide DLC ({dlcTrials.length})</option>
                </select>
              </div>

              <button
                type="button"
                aria-pressed={hideCompleted}
                onClick={() => setHideCompleted(!hideCompleted)}
                className={`xvi-touch-target flex w-full items-center justify-center gap-2 rounded-[2px] border px-3 py-2 text-xs font-semibold ${
                  hideCompleted
                    ? 'xvi-btn-active'
                    : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                }`}
              >
                {hideCompleted ? (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{hideCompleted ? 'Unfinished Only' : 'Hide Completed'}</span>
              </button>

              <div className="border-t border-[var(--border-subtle)] pt-3">
                <ScopeFilterBar
                  activeScopes={activeScopes}
                  onToggleScope={toggleScope}
                  onResetScopes={() => updatePreferences({ activeScopes: [...ALL_SCOPES] })}
                  compact
                />
              </div>
            </div>
          </aside>

          <div className="min-w-0 space-y-4">
            {/* Shared Chronolith Rules & 6 Additional Milestone Time Bonuses */}
            <section className="xvi-grimoire xvi-ember-rule space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                <div className="flex items-center gap-2">
                  <Clock
                    className="h-4 w-4 shrink-0 text-[var(--accent-gold-strong)]"
                    aria-hidden="true"
                  />
                  <h3 className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-strong)] sm:text-sm">
                    Chronolith Trial Rules &amp; Stage Milestone Bonuses
                  </h3>
                </div>
                <span className="xvi-badge-gold xvi-num px-2 py-0.5 text-[11px] font-bold">
                  Start {CHRONOLITH_SHARED_RULES.startingTime} · Clear +20s
                </span>
              </div>

              <div className="grid gap-2.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:grid-cols-2">
                <p>
                  <strong className="font-semibold text-[var(--text-primary)]">
                    Preset Abilities:{' '}
                  </strong>
                  {CHRONOLITH_SHARED_RULES.abilityRule}
                </p>
                <p>
                  <strong className="font-semibold text-[var(--text-primary)]">
                    Healing:{' '}
                  </strong>
                  {CHRONOLITH_SHARED_RULES.healingRule}
                </p>
              </div>

              <div className="overflow-x-auto rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-inset)]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-gilded)] bg-[var(--bg-elevated)] font-crest text-[10px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                      <th scope="col" className="px-3 py-1.5">Additional Milestone Bonus</th>
                      <th scope="col" className="px-3 py-1.5">How It Triggers (Stages 1–3)</th>
                      <th scope="col" className="px-3 py-1.5 text-right">Time Gained</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]">
                    {CHRONOLITH_ADDITIONAL_BONUSES.map((ab) => (
                      <tr key={ab.bonus}>
                        <th
                          scope="row"
                          className="whitespace-nowrap px-3 py-1.5 font-semibold text-[var(--text-primary)]"
                        >
                          {ab.bonus}
                        </th>
                        <td className="px-3 py-1.5 text-[var(--text-secondary)]">
                          {ab.condition}
                        </td>
                        <td className="whitespace-nowrap px-3 py-1.5 text-right">
                          <span
                            className={`${
                              ab.seconds >= 20 ? 'xvi-badge-ember' : 'xvi-badge-gold'
                            } xvi-num inline-block px-2 py-0.5 text-[11px] font-bold`}
                          >
                            +{ab.seconds}s
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="callout-ember flex items-start gap-2.5 p-3 text-xs leading-relaxed text-[var(--text-primary)]">
                <WaxSealAlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-ember-strong)]" />
                <p>{CHRONOLITH_SHARED_RULES.timelyStrikesRule}</p>
              </div>

              <div className="callout-gold flex items-start gap-2.5 p-3 text-xs leading-relaxed text-[var(--text-primary)]">
                <ChronolithObeliskIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold-strong)]" />
                <p>
                  <strong>Circle of Malius &amp; NG+ +1 Fusion:</strong> Clearing all{' '}
                  {baseTrials.length} Base Chronoliths grants{' '}
                  <strong>The Circle of Malius</strong> Curiosity for <em>For the Hoard</em>, and
                  collecting all {CHRONOLITH_TRIALS.length} Chronolith accessories before NG+ lets
                  you fuse +1 upgrades in Final Fantasy Mode.
                </p>
              </div>
            </section>

            {filteredTrials.length === 0 ? (
              <div className="xvi-grimoire p-6 text-center text-sm text-[var(--text-secondary)]">
                No Chronolith Trials match your current filters.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredTrials.map((trial) => {
                  const done = isChecked(trial.id);
                  return (
                    <article
                      key={trial.id}
                      id={trial.id}
                      tabIndex={-1}
                      className={`xvi-grimoire p-4 ${
                        highlightedAnchorId === trial.id ? 'xvi-target-highlight' : ''
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <XviCheckbox
                          checked={done}
                          onChange={() => toggleChecked(trial.id)}
                          ariaLabel={`Mark Chronolith trial complete: ${trial.chronolithName}`}
                        />
                        <div className="min-w-0 flex-1 pt-1.5 space-y-2">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <EikonSigilMedallion
                              eikon={trial.eikon}
                              spoilerMasked={spoilerSafe && Boolean(trial.isDlc)}
                              size={38}
                            />
                            <h3
                              className={`font-grimoire text-xl font-bold leading-snug ${
                                done
                                  ? 'text-[var(--text-muted)] line-through'
                                  : 'text-[var(--text-primary)]'
                              }`}
                            >
                              #{trial.number} {trial.chronolithName} — {trial.trialName}
                            </h3>
                            {trial.isDlc && (
                              <span className="xvi-badge-aether rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                                Rising Tide DLC
                              </span>
                            )}
                          </div>
                          <TrialEntryBody trial={trial} defaultOpenBonuses />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: KAIROS GATE */}
      {activeTab === 'kairos' && (
        <div
          id="trials-panel-kairos"
          role="tabpanel"
          aria-labelledby="trials-tab-kairos"
          className="space-y-5"
        >
          <section
            id="kairos-gate"
            tabIndex={-1}
            className={`xvi-grimoire xvi-ember-rule min-w-0 max-w-full overflow-x-hidden space-y-5 p-4 sm:p-6 ${
              highlightedAnchorId === 'kairos-gate' ? 'xvi-target-highlight' : ''
            }`}
          >
            <div className="border-b border-[var(--border-subtle)] pb-3">
              <p className="inline-flex items-center gap-1.5 font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-aether-strong)]">
                <KairosGateSigilIcon className="h-4 w-4 shrink-0" />
                <span>Arete Stone · 20-Circle Endgame Gauntlet + Secret Circle 21</span>
              </p>
              <h3 className="mt-0.5 font-grimoire text-2xl font-bold text-[var(--text-primary)]">
                Kairos Gate: Rules, S-Rank Tips &amp; Circle Guide
              </h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                <SpoilerText text={KAIROS_GATE_GUIDE.unlockCondition} /> The game doesn’t show the
                exact score needed for S Rank in each Circle. Use the tested Circle 1 targets below
                as a guide, not a guaranteed cutoff.
              </p>
            </div>

            <div className="callout-ember flex items-start gap-2.5 p-3.5 text-sm leading-relaxed text-[var(--text-primary)]">
              <WaxSealAlertIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-ember-strong)]" />
              <p>
                <strong>Zero Mid-Run Saves:</strong> All 20 Circles must be cleared in one sitting
                (exiting forfeits your run). Normal gear &amp; healing items are disabled, but you
                may swap Eikons and Mastered Abilities freely between every Circle.
              </p>
            </div>

            {/* Fixed Clive Attributes (Action vs Final Fantasy Mode) */}
            <div className="grid gap-3.5 md:grid-cols-2">
              {KAIROS_GATE_GUIDE.fixedAttributes.map((attr) => (
                <div
                  key={attr.mode}
                  className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                      Fixed Stats — {attr.mode}
                    </h4>
                    <span className="xvi-badge-gold xvi-num px-2 py-0.5 text-[11px] font-bold">
                      Lv. {attr.level}
                    </span>
                  </div>
                  <p className="xvi-num text-xs font-semibold text-[var(--text-primary)]">
                    {attr.hp.toLocaleString()} HP · {attr.atkStg} ATK / {attr.atkStg} STG ·{' '}
                    {attr.def} DEF ({attr.strVitWil})
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {attr.lockedGear}
                  </p>
                </div>
              ))}
            </div>

            {/* Core Rules + Boss Circles */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2">
                <h4 className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                  Core Rules &amp; Milestones
                </h4>
                <ul className="space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {KAIROS_GATE_GUIDE.coreRules.map((rule, idx) => (
                    <li key={idx}>
                      • <SpoilerText text={rule} />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2">
                <h4 className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-ember-strong)]">
                  Boss Circles (5 / 10 / 15 / 20)
                </h4>
                <dl className="divide-y divide-[var(--border-subtle)] text-sm">
                  {KAIROS_GATE_GUIDE.bossCircles.map((bc) => (
                    <div key={bc.circle} className="py-2 first:pt-0 last:pb-0">
                      <dt className="font-semibold text-[var(--text-primary)]">
                        <span className="xvi-num text-xs text-[var(--accent-ember-strong)]">
                          Circle {bc.circle}:
                        </span>{' '}
                        <SpoilerText text={bc.boss} />
                      </dt>
                      <dd className="text-[var(--accent-gold-strong)]">{bc.reward}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* CRITICAL: Circle 1 S-Rank Bottleneck (5 BP vs 6 BP Score Bonus) */}
            <div className="callout-ember space-y-2 p-4">
              <div className="flex items-center gap-2">
                <EikonPhoenixIcon size={24} />
                <h4 className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-ember-strong)] sm:text-sm">
                  {KAIROS_GATE_GUIDE.circle1Bottleneck.headline}
                </h4>
              </div>
              <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                {KAIROS_GATE_GUIDE.circle1Bottleneck.summary}
              </p>
              <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                {KAIROS_GATE_GUIDE.circle1Bottleneck.steps.map((st, idx) => (
                  <li key={idx}>
                    • <SpoilerText text={st} />
                  </li>
                ))}
              </ul>
            </div>

            {/* EP Enhancement Priority Order & BP Boon Priorities */}
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 space-y-2.5">
                <h4 className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                  Which Enhancements to Buy for S Ranks
                </h4>
                <ol className="space-y-2.5 text-xs leading-relaxed">
                  {KAIROS_GATE_GUIDE.epPriorities.map((ep) => (
                    <li
                      key={ep.enhancement}
                      className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="font-semibold text-[var(--text-primary)]">
                          <span className="xvi-num mr-1 text-[var(--accent-gold-strong)]">
                            #{ep.priority}
                          </span>
                          {ep.enhancement} — {ep.targetRank}
                        </span>
                        <span className="xvi-badge-gold xvi-num px-1.5 py-0.5 text-[10px] font-bold">
                          <SpoilerText text={ep.epCost} />
                        </span>
                      </div>
                      <p className="mt-1 text-[var(--text-secondary)]">
                        <SpoilerText text={ep.reason} />
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 space-y-2.5">
                <h4 className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-aether-strong)]">
                  Which Boons to Buy First
                </h4>
                <div className="overflow-x-auto rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border-gilded)] bg-[var(--bg-elevated)] font-crest text-[10px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                        <th scope="col" className="px-2.5 py-2">Boon</th>
                        <th scope="col" className="px-2.5 py-2">Cost / Duration</th>
                        <th scope="col" className="px-2.5 py-2">Effect</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {KAIROS_GATE_GUIDE.boonPriorities.map((bp) => {
                        const badgeClass =
                          bp.tier === 'Core S-Rank (Keep Active)'
                            ? 'xvi-badge-ember'
                            : bp.tier === 'Spare BP S-Rank Order'
                              ? 'xvi-badge-gold'
                              : 'xvi-badge-neutral';
                        return (
                          <tr key={bp.boon}>
                            <th
                              scope="row"
                              className="px-2.5 py-2 font-semibold text-[var(--text-primary)]"
                            >
                              <span
                                className={`${badgeClass} mb-1 inline-block rounded-[1px] px-1.5 py-0.5 font-crest text-[9px] font-bold uppercase tracking-wider`}
                              >
                                {bp.tier}
                              </span>
                              <div className="mt-0.5">{bp.boon}</div>
                            </th>
                            <td className="whitespace-nowrap px-2.5 py-2 xvi-num text-[11px] text-[var(--accent-gold-strong)]">
                              {bp.costBp} BP · {bp.duration}
                            </td>
                            <td className="px-2.5 py-2 leading-snug text-[var(--text-secondary)]">
                              <SpoilerText text={bp.effect} />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Point-Farming Wave Rotation & Standard vs S-Rank Summary */}
            <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <KairosGateSigilIcon className="h-4 w-4 shrink-0 text-[var(--accent-gold-strong)]" />
                <h4 className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                  How to Build a 2.0×–3.0× Score Multiplier
                </h4>
              </div>
              <ol className="space-y-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {KAIROS_GATE_GUIDE.pointFarmingRotation.map((stepText, idx) => (
                  <li key={idx}>
                    <span className="xvi-num mr-1.5 font-bold text-[var(--accent-gold-strong)]">
                      {idx + 1}.
                    </span>
                    <SpoilerText text={stepText} />
                  </li>
                ))}
              </ol>
              <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2">
                <h5 className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-aether-strong)]">
                  {KAIROS_GATE_GUIDE.standardClearBlueprint.headline}
                </h5>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  {KAIROS_GATE_GUIDE.standardClearBlueprint.loadout.map((slot, idx) => (
                    <span
                      key={idx}
                      className="xvi-badge-aether rounded-[2px] px-2 py-0.5 font-semibold"
                    >
                      <SpoilerText text={slot} />
                    </span>
                  ))}
                </div>
                <ul className="space-y-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {KAIROS_GATE_GUIDE.standardClearBlueprint.steps.map((st, idx) => (
                    <li key={idx}>
                      • <SpoilerText text={st} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <details className="xvi-disclosure">
              <summary className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                <span>
                  Complete Kairos Gate Boons Reference ({KAIROS_GATE_GUIDE.allBoonsCatalog.length}{' '}
                  Boons — Cost, Duration &amp; Exact Effects)
                </span>
                <ChevronDown className="xvi-chevron h-4 w-4 shrink-0" aria-hidden="true" />
              </summary>
              <div className="overflow-x-auto border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-gilded)] bg-[var(--bg-elevated)] font-crest text-[10px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                      <th scope="col" className="px-3 py-2">Boon</th>
                      <th scope="col" className="px-3 py-2">Category</th>
                      <th scope="col" className="px-3 py-2">Cost / Duration</th>
                      <th scope="col" className="px-3 py-2">Effect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {KAIROS_GATE_GUIDE.allBoonsCatalog.map((b) => (
                      <tr key={b.boon}>
                        <th
                          scope="row"
                          className="whitespace-nowrap px-3 py-1.5 font-semibold text-[var(--text-primary)]"
                        >
                          {b.boon}
                        </th>
                        <td className="whitespace-nowrap px-3 py-1.5 text-[11px] text-[var(--text-muted)]">
                          {b.type}
                        </td>
                        <td className="whitespace-nowrap px-3 py-1.5 xvi-num text-[11px] text-[var(--accent-gold-strong)]">
                          {b.costBp} BP · {b.duration}
                        </td>
                        <td className="px-3 py-1.5 leading-snug text-[var(--text-secondary)]">
                          <SpoilerText text={b.effect} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>

            <div className="callout-gold flex items-start gap-2.5 p-3.5 text-xs leading-relaxed text-[var(--text-primary)]">
              <WaxSealAlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold-strong)]" />
              <p>
                <SpoilerText text={KAIROS_GATE_GUIDE.timelyBoonsNote} />
              </p>
            </div>

            {/* Complete Circles 1–21 Lv. 3 Time Bonus Targets, Boss Walls & First-Time Rewards */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-strong)] sm:text-sm">
                  All 20 Circles (+ Secret Circle 21) — Lv. 3 Time Targets, Waves &amp; Rewards
                </h4>
                <span className="text-xs text-[var(--text-muted)]">
                  Lv. 3 Time Bonus = 1.5× Final Score + 3 BP
                </span>
              </div>

              <div className="overflow-x-auto rounded-[2px] border border-[var(--folio-outer-rule)] bg-[var(--bg-surface)]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-gilded)] bg-[var(--bg-elevated)] font-crest text-[10px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                      <th scope="col" className="px-3 py-2">Circle</th>
                      <th scope="col" className="px-3 py-2">Lv. 3 Time (Action / Final Fantasy)</th>
                      <th scope="col" className="px-3 py-2">Enemy Waves by Mode</th>
                      <th scope="col" className="px-3 py-2">First-Time Reward (Repeat)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {KAIROS_GATE_GUIDE.circles.map((row) => (
                      <tr
                        key={row.circle}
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
                          className="whitespace-nowrap px-3 py-2 font-semibold text-[var(--text-primary)]"
                        >
                          <span className="xvi-num">C{String(row.circle).padStart(2, '0')}</span>
                          {row.isSecret ? (
                            <span className="xvi-badge-aether ml-1.5 inline-block px-1.5 py-0.5 font-crest text-[9px] font-bold uppercase">
                              Secret
                            </span>
                          ) : row.isBoss ? (
                            <span className="xvi-badge-ember ml-1.5 inline-block px-1.5 py-0.5 font-crest text-[9px] font-bold uppercase">
                              Boss
                            </span>
                          ) : null}
                        </th>
                        <td className="whitespace-nowrap px-3 py-2 xvi-num text-[var(--text-primary)]">
                          {row.isSecret ? row.ffTime : `${row.actionTime} / ${row.ffTime}`}
                        </td>
                        <td className="px-3 py-2 leading-snug text-[var(--text-secondary)]">
                          <SpoilerText text={row.keyWalls} />
                        </td>
                        <td className="px-3 py-2 leading-snug">
                          <span className="font-semibold text-[var(--accent-gold-strong)]">
                            <SpoilerText text={row.firstTimeReward} />
                          </span>
                          {row.subsequentReward !== '—' && (
                            <span className="ml-1.5 text-[11px] text-[var(--text-muted)]">
                              ({row.subsequentReward})
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Circle 21 Secret Boss */}
            <div className="callout-aether space-y-2 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <BestiaryEikonCrestIcon className="h-4 w-4 text-[var(--accent-aether-strong)]" />
                <h4 className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-aether-strong)]">
                  Circle 21 Secret Boss —{' '}
                  <SpoilerRevealTitle
                    safeText={KAIROS_GATE_GUIDE.circle21SecretBoss.spoilerSafeName}
                    realText={KAIROS_GATE_GUIDE.circle21SecretBoss.bossName}
                    itemLabel="Circle 21 Secret Boss"
                  />
                </h4>
              </div>
              <p className="text-sm text-[var(--text-primary)]">
                <strong>Unlock:</strong> {KAIROS_GATE_GUIDE.circle21SecretBoss.unlockCondition}
              </p>
              <p className="text-sm text-[var(--accent-gold-strong)]">
                <strong>Reward:</strong> {KAIROS_GATE_GUIDE.circle21SecretBoss.reward}
              </p>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                <SpoilerText text={KAIROS_GATE_GUIDE.circle21SecretBoss.strategyNote} />
              </p>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: MEDALS OF VALOR & ULTIMANIAC */}
      {activeTab === 'medals' && (
        <div
          id="trials-panel-medals"
          role="tabpanel"
          aria-labelledby="trials-tab-medals"
          className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[276px_minmax(0,1fr)]"
        >
          <aside aria-label="Medals of Valor filters" className="min-w-0">
            <div className="xvi-grimoire space-y-3.5 p-4 lg:sticky lg:top-[116px]">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter boss or stage…"
                  aria-label="Filter Medals of Valor"
                  className="xvi-control w-full py-2 pl-9 pr-3 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="medals-edition-select"
                  className="mb-1 block font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Edition
                </label>
                <select
                  id="medals-edition-select"
                  value={editionFilter}
                  onChange={(e) =>
                    setEditionFilter(e.target.value as 'all' | 'base' | 'dlc')
                  }
                  className="xvi-control w-full px-3 py-2 text-xs font-medium"
                >
                  <option value="all">All Medals ({MEDALS_OF_VALOR.length})</option>
                  <option value="base">Base Game ({BASE_MEDAL_COUNT})</option>
                  <option value="dlc">DLC ({DLC_MEDAL_COUNT})</option>
                </select>
              </div>

              <button
                type="button"
                aria-pressed={hideCompleted}
                onClick={() => setHideCompleted(!hideCompleted)}
                className={`xvi-touch-target flex w-full items-center justify-center gap-2 rounded-[2px] border px-3 py-2 text-xs font-semibold ${
                  hideCompleted
                    ? 'xvi-btn-active'
                    : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                }`}
              >
                {hideCompleted ? (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{hideCompleted ? 'Unfinished Only' : 'Hide Completed'}</span>
              </button>

              <div className="border-t border-[var(--border-subtle)] pt-3">
                <ScopeFilterBar
                  activeScopes={activeScopes}
                  onToggleScope={toggleScope}
                  onResetScopes={() => updatePreferences({ activeScopes: [...ALL_SCOPES] })}
                  compact
                />
              </div>
            </div>
          </aside>

          <div className="min-w-0 space-y-4">
            {/* Arcade / Ultimaniac Reference */}
            <section
              id="arcade-ultimaniac"
              tabIndex={-1}
              className={`callout-aether space-y-2 p-4 ${
                highlightedAnchorId === 'arcade-ultimaniac' ? 'xvi-target-highlight' : ''
              }`}
            >
              <div className="flex items-center gap-2">
                <PatronRenownSealIcon className="h-4 w-4 text-[var(--accent-aether-strong)]" />
                <h3 className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-aether-strong)]">
                  {ARCADE_ULTIMANIAC_NOTE.headline}
                </h3>
              </div>
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                Unlock: {ARCADE_ULTIMANIAC_NOTE.unlockCondition}
              </p>
              <ul className="space-y-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {ARCADE_ULTIMANIAC_NOTE.details.map((line, i) => (
                  <li key={i}>• {line}</li>
                ))}
              </ul>
            </section>

            {/* 18 Boss Medals of Valor */}
            {filteredMedals.length === 0 ? (
              <div className="xvi-grimoire p-6 text-center text-sm text-[var(--text-secondary)]">
                No Medals of Valor match your current filters.
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredMedals.map((medal) => {
                  const done = isChecked(medal.id);
                  return (
                    <article
                      key={medal.id}
                      id={medal.id}
                      tabIndex={-1}
                      className={`xvi-grimoire p-3.5 sm:p-4 ${
                        highlightedAnchorId === medal.id ? 'xvi-target-highlight' : ''
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <XviCheckbox
                          checked={done}
                          onChange={() => toggleChecked(medal.id)}
                          ariaLabel={`Mark Medal of Valor earned: Medal #${medal.number}`}
                        />
                        <div className="min-w-0 flex-1 pt-1.5 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="xvi-badge-gold xvi-num px-1.5 py-0.5 text-[10px] uppercase">
                              Medal #{String(medal.number).padStart(2, '0')}
                            </span>
                            <h4
                              className={`font-grimoire text-lg font-bold leading-snug ${
                                done
                                  ? 'text-[var(--text-muted)] line-through'
                                  : 'text-[var(--text-primary)]'
                              }`}
                            >
                              <SpoilerRevealTitle
                                safeText={medal.spoilerSafeName ?? medal.bossName}
                                realText={medal.bossName}
                                itemLabel={`Medal #${medal.number}`}
                              />
                            </h4>
                            {medal.isDlc && (
                              <span className="xvi-badge-aether rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase">
                                DLC
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-medium text-[var(--text-muted)]">
                            Stage: {medal.stage}
                          </p>
                          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                            <SpoilerText text={medal.tip} />
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      <ScratchpadBox
        noteKey="trials-notes"
        label="Trials & Endgame Notes"
        placeholder="Write down your favorite abilities, which Boons to buy, or which Medal of Valor to try next…"
      />
    </div>
  );
}

export default ChronolithsKairosView;
