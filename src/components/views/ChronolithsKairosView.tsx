import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Eye,
  EyeOff,
  Flame,
  Search,
  ShieldAlert,
  Swords,
} from 'lucide-react';
import {
  ARCADE_ULTIMANIAC_NOTE,
  CHRONOLITH_TRIALS,
  KAIROS_GATE_GUIDE,
  MEDALS_OF_VALOR,
} from '../../data/chronolithsAndKairos';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { ALL_SCOPES } from '../../lib/storage';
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
    isChecked,
    toggleChecked,
    setHideCompleted,
    toggleScope,
    updatePreferences,
  } = useGuideProgress();

  const [activeTab, setActiveTab] = useState<TrialsTab>('chronoliths');
  const [query, setQuery] = useState('');
  const [editionFilter, setEditionFilter] = useState<'all' | 'base' | 'dlc'>('all');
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
      if (!matchesScope(trial.tags, activeScopes)) return false;
      if (hideCompleted && isChecked(trial.id)) return false;
      if (editionFilter === 'base' && trial.isDlc) return false;
      if (editionFilter === 'dlc' && !trial.isDlc) return false;
      if (q) {
        const eikonName =
          spoilerSafe && trial.isDlc ? 'Lost Water Eikon (DLC)' : trial.eikon;
        const hay = cleanDisplayText(
          `${trial.chronolithName} ${trial.trialName} ${eikonName} ${trial.location} ${trial.realm} ${trial.finalBoss} ${trial.rewardAccessory} ${trial.tips}`,
          spoilerSafe,
        ).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, editionFilter, activeScopes, hideCompleted, isChecked, highlightedAnchorId, spoilerSafe]);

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
      {/* Header & Separately Usable Reference Tablist */}
      <header className="xvi-grimoire xvi-ember-rule space-y-4 p-4 sm:p-5">
        <div className="xvi-rubric-divider flex flex-wrap items-baseline justify-between gap-2 pb-3">
          <div>
            <h2 className="xvi-rubric-kicker font-crest text-xl font-bold tracking-[0.04em] text-[var(--text-primary)] sm:text-2xl">
              Chronolith Trials, Kairos Gate &amp; Medals of Valor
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
          className="grid gap-6 lg:grid-cols-[276px_minmax(0,1fr)]"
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
            <div className="callout-gold flex items-start gap-2.5 p-3.5 text-xs leading-relaxed text-[var(--text-primary)]">
              <Flame
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold-strong)]"
                aria-hidden="true"
              />
              <p>
                <strong>Circle of Malius &amp; NG+ Fusion:</strong> Potions are disabled inside
                Chronolith Trials — farm +8s / +12s / +15s Technique Bonuses aggressively and use
                Limit Break regen when needed. Clearing all {baseTrials.length} Base Chronoliths
                grants <strong>The Circle of Malius</strong> Curiosity for{' '}
                <em>For the Hoard</em>, and collecting every Chronolith ring before NG+ enables +1
                upgrades in Final Fantasy Mode.
              </p>
            </div>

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
                          <div className="flex flex-wrap items-center gap-2">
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
                          <TrialEntryBody trial={trial} />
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
            className={`xvi-grimoire space-y-4 p-4 sm:p-6 ${
              highlightedAnchorId === 'kairos-gate' ? 'xvi-target-highlight' : ''
            }`}
          >
            <div className="border-b border-[var(--border-subtle)] pb-3">
              <p className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-aether-strong)]">
                Arete Stone · 20-Circle Endgame Gauntlet
              </p>
              <h3 className="mt-0.5 font-grimoire text-2xl font-bold text-[var(--text-primary)]">
                Kairos Gate Rules, Boss Circles &amp; S-Rank Strategy
              </h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                <SpoilerText text={KAIROS_GATE_GUIDE.unlockCondition} />
              </p>
            </div>

            <div className="callout-ember flex items-start gap-2.5 p-3.5 text-sm leading-relaxed text-[var(--text-primary)]">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-ember-strong)]"
                aria-hidden="true"
              />
              <p>
                <strong>Zero Mid-Run Saves:</strong> All 20 Circles must be cleared in one sitting
                (exiting forfeits your run). Normal gear &amp; healing items are disabled, but you
                may swap Eikons and Mastered Abilities freely between every Circle.
              </p>
            </div>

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

            <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 space-y-2">
              <h4 className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-aether-strong)]">
                EP &amp; BP Strategy (Standard Clear vs. All-S-Rank FF Mode)
              </h4>
              <ul className="space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {KAIROS_GATE_GUIDE.epAndBpStrategy.map((tip, idx) => (
                  <li key={idx}>
                    • <SpoilerText text={tip} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="callout-gold flex items-start gap-2.5 p-3.5 text-xs leading-relaxed text-[var(--text-primary)]">
              <ShieldAlert
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold-strong)]"
                aria-hidden="true"
              />
              <p>
                <SpoilerText text={KAIROS_GATE_GUIDE.timelyBoonsNote} />
              </p>
            </div>

            {/* Circle 21 Secret Boss */}
            <div className="callout-aether space-y-2 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Swords
                  className="h-4 w-4 text-[var(--accent-aether-strong)]"
                  aria-hidden="true"
                />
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
          className="grid gap-6 lg:grid-cols-[276px_minmax(0,1fr)]"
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
                <Award
                  className="h-4 w-4 text-[var(--accent-aether-strong)]"
                  aria-hidden="true"
                />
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
        label="Trials & Kairos Marginal Notes"
        placeholder="Note your Kairos Gate Eikon loadout, Boon rotation, or next Medal of Valor stage…"
      />
    </div>
  );
}

export default ChronolithsKairosView;
