import { useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, Search } from 'lucide-react';
import {
  ORCHESTRION_GROUPS,
  ORCHESTRION_ROLLS,
  PATRON_RENOWN_MILESTONES,
  WALL_CURIOSITIES,
} from '../../data/wallAndRolls';
import { isIdInPlaystyle } from '../../data/progressIds';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { ALL_SCOPES } from '../../lib/storage';
import type {
  OrchestrionAcquisitionType,
  OrchestrionReleaseGroup,
} from '../../types/guide';
import { IlluminatedProgressRule } from '../svg/IlluminatedProgressRule';
import {
  OrchestrionRollIcon,
  PatronRenownSealIcon,
  ValistheaKnotGlyph,
  WallOfMemoriesCrestIcon,
} from '../ui/GameIcons';
import { RecoveryBadge } from '../ui/RecoveryBadge';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerText } from '../ui/SpoilerText';
import { XviCheckbox } from '../ui/XviCheckbox';
import { cleanDisplayText } from '../ui/prose';
import { ScopeFilterBar } from '../ui/scopeFilter';
import { matchesScope } from '../ui/scopeUtils';
import {
  handleTabListKeyDown,
  scheduleAnchorFocus,
  type NavigationRequest,
} from '../ui/tabListNav';
import { CuriosityEntryBody } from './entryBodies';

interface WallAndRollsViewProps {
  navigationRequest: NavigationRequest | null;
  onNavigationConsumed: (nonce: number) => void;
}

type CollectiblesTab = 'curiosities' | 'renown' | 'orchestrion';
const COLLECTIBLE_TAB_IDS: readonly CollectiblesTab[] = [
  'curiosities',
  'renown',
  'orchestrion',
];

const ROLL_RELEASE_GROUPS: readonly OrchestrionReleaseGroup[] = [
  'Base Game Launch',
  'Free Update v1.21',
  'Echoes of the Fallen DLC',
  'Free Update v1.31',
  'The Rising Tide DLC',
];

const ROLL_ACQUISITION_TYPES: readonly OrchestrionAcquisitionType[] = [
  'Story / Automatic',
  'Merchant',
  'Chest',
  'Patron’s Whisper',
  'Redeemable',
];

const CURIOSITY_CATEGORY_COUNTS = new Map<string, number>();
for (const c of WALL_CURIOSITIES) {
  CURIOSITY_CATEGORY_COUNTS.set(c.category, (CURIOSITY_CATEGORY_COUNTS.get(c.category) ?? 0) + 1);
}

const ROLL_GROUP_COUNTS: Record<OrchestrionReleaseGroup, number> = {
  'Base Game Launch': ORCHESTRION_ROLLS.filter((r) => r.releaseGroup === 'Base Game Launch').length,
  'Free Update v1.21': ORCHESTRION_ROLLS.filter((r) => r.releaseGroup === 'Free Update v1.21').length,
  'Echoes of the Fallen DLC': ORCHESTRION_ROLLS.filter((r) => r.releaseGroup === 'Echoes of the Fallen DLC').length,
  'Free Update v1.31': ORCHESTRION_ROLLS.filter((r) => r.releaseGroup === 'Free Update v1.31').length,
  'The Rising Tide DLC': ORCHESTRION_ROLLS.filter((r) => r.releaseGroup === 'The Rising Tide DLC').length,
};

const ROLL_ACQ_COUNTS: Record<OrchestrionAcquisitionType, number> = {
  'Story / Automatic': ORCHESTRION_ROLLS.filter((r) => r.acquisitionType === 'Story / Automatic').length,
  Merchant: ORCHESTRION_ROLLS.filter((r) => r.acquisitionType === 'Merchant').length,
  Chest: ORCHESTRION_ROLLS.filter((r) => r.acquisitionType === 'Chest').length,
  'Patron’s Whisper': ORCHESTRION_ROLLS.filter((r) => r.acquisitionType === 'Patron’s Whisper').length,
  Redeemable: ORCHESTRION_ROLLS.filter((r) => r.acquisitionType === 'Redeemable').length,
};

export function WallAndRollsView({
  navigationRequest,
  onNavigationConsumed,
}: WallAndRollsViewProps) {
  const {
    state,
    playstyle,
    isChecked,
    toggleChecked,
    setHideCompleted,
    toggleScope,
    updatePreferences,
  } = useGuideProgress();

  const [activeTab, setActiveTab] = useState<CollectiblesTab>('curiosities');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [rollGroupFilter, setRollGroupFilter] = useState<'all' | OrchestrionReleaseGroup>('all');
  const [rollAcqFilter, setRollAcqFilter] = useState<'all' | OrchestrionAcquisitionType>('all');
  const [showOutOfPlaystyle, setShowOutOfPlaystyle] = useState(false);
  const [highlightedAnchorId, setHighlightedAnchorId] = useState<string | null>(null);

  const spoilerSafe = state.preferences.spoilerSafe;
  const hideCompleted = state.preferences.hideCompleted;
  const activeScopes = state.preferences.activeScopes;

  const rollSearchIndex = useMemo(
    () =>
      ORCHESTRION_ROLLS.map((roll) => ({
        roll,
        hay: cleanDisplayText(
          `${roll.number} ${roll.title} ${roll.releaseGroup} ${roll.acquisitionType} ${roll.price ?? ''} ${roll.location} ${roll.unlockCondition}`,
          spoilerSafe,
        ).toLowerCase(),
      })),
    [spoilerSafe],
  );

  const categories = useMemo(
    () => Array.from(new Set(WALL_CURIOSITIES.map((c) => c.category))),
    [],
  );

  const baseCuriosities = useMemo(
    () => WALL_CURIOSITIES.filter((c) => c.countsForHoard),
    [],
  );
  const signboardCuriosities = useMemo(
    () => WALL_CURIOSITIES.filter((c) => c.category.toLowerCase().includes('signboard')),
    [],
  );

  const curiositiesDone = useMemo(
    () => WALL_CURIOSITIES.reduce((sum, c) => sum + (isChecked(c.id) ? 1 : 0), 0),
    [isChecked],
  );
  const baseCuriositiesDone = useMemo(
    () => baseCuriosities.reduce((sum, c) => sum + (isChecked(c.id) ? 1 : 0), 0),
    [baseCuriosities, isChecked],
  );
  const signboardsDone = useMemo(
    () => signboardCuriosities.reduce((sum, c) => sum + (isChecked(c.id) ? 1 : 0), 0),
    [signboardCuriosities, isChecked],
  );
  const renownDone = useMemo(
    () => PATRON_RENOWN_MILESTONES.reduce((sum, r) => sum + (isChecked(r.id) ? 1 : 0), 0),
    [isChecked],
  );
  const rollsDone = useMemo(
    () => ORCHESTRION_ROLLS.reduce((sum, r) => sum + (isChecked(r.id) ? 1 : 0), 0),
    [isChecked],
  );
  const totalOrchestrionRolls = ORCHESTRION_ROLLS.length;

  // Supports cur-*, renown-*, orch-*, and all 77 individual roll-* search targets
  useEffect(() => {
    if (!navigationRequest || navigationRequest.view !== 'collectibles') return;
    const anchorId = navigationRequest.anchorId;
    if (!anchorId) {
      onNavigationConsumed(navigationRequest.nonce);
      return undefined;
    }

    const targetTab: CollectiblesTab = anchorId.startsWith('renown-')
      ? 'renown'
      : anchorId.startsWith('orch-') || anchorId.startsWith('roll-')
        ? 'orchestrion'
        : 'curiosities';

    setQuery('');
    setCategoryFilter('all');
    setRollGroupFilter('all');
    setRollAcqFilter('all');
    setHighlightedAnchorId(anchorId);

    if (activeTab !== targetTab) {
      setActiveTab(targetTab);
      return undefined;
    }

    return scheduleAnchorFocus(
      anchorId,
      () => onNavigationConsumed(navigationRequest.nonce),
      { fallbackId: 'orchestrion-rolls' },
    );
  }, [navigationRequest, activeTab, onNavigationConsumed]);

  const filteredCuriosities = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WALL_CURIOSITIES.filter((cur) => {
      if (cur.id === highlightedAnchorId) return true;
      if (
        playstyle === 'platinum' &&
        !showOutOfPlaystyle &&
        !isIdInPlaystyle(cur.id, playstyle)
      ) {
        return false;
      }
      if (!matchesScope(cur.tags, activeScopes)) return false;
      if (hideCompleted && isChecked(cur.id)) return false;
      if (categoryFilter !== 'all' && cur.category !== categoryFilter) return false;
      if (q) {
        const hay = cleanDisplayText(
          `${cur.name} ${cur.category} ${cur.unlockCondition}`,
          spoilerSafe,
        ).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    query,
    categoryFilter,
    playstyle,
    showOutOfPlaystyle,
    activeScopes,
    hideCompleted,
    isChecked,
    highlightedAnchorId,
    spoilerSafe,
  ]);

  const filteredRenown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PATRON_RENOWN_MILESTONES.filter((tier) => {
      if (tier.id === highlightedAnchorId) return true;
      if (hideCompleted && isChecked(tier.id)) return false;
      if (q) {
        const hay = cleanDisplayText(
          `${tier.donationName} ${tier.renown} ${tier.rewards}`,
          spoilerSafe,
        ).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, hideCompleted, isChecked, highlightedAnchorId, spoilerSafe]);

  const filteredOrchestrion = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ORCHESTRION_GROUPS.filter((group) => {
      if (group.id === highlightedAnchorId) return true;
      const tags =
        group.id === 'orch-03' || group.id === 'orch-05'
          ? (['dlc'] as const)
          : (['base'] as const);
      if (!matchesScope(tags, activeScopes)) return false;
      if (q) {
        const hay = cleanDisplayText(
          `${group.releaseGroup} ${group.summary} ${group.keyLocations}`,
          spoilerSafe,
        ).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, activeScopes, highlightedAnchorId, spoilerSafe]);

  const filteredRolls = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rollSearchIndex
      .filter(({ roll, hay }) => {
        if (roll.id === highlightedAnchorId) return true;
        if (!matchesScope(roll.tags, activeScopes)) return false;
        if (hideCompleted && isChecked(roll.id)) return false;
        if (rollGroupFilter !== 'all' && roll.releaseGroup !== rollGroupFilter) return false;
        if (rollAcqFilter !== 'all' && roll.acquisitionType !== rollAcqFilter) return false;
        if (q && !hay.includes(q)) return false;
        return true;
      })
      .map(({ roll }) => roll);
  }, [
    rollSearchIndex,
    query,
    rollGroupFilter,
    rollAcqFilter,
    activeScopes,
    hideCompleted,
    isChecked,
    highlightedAnchorId,
  ]);

  const tabs: readonly { id: CollectiblesTab; label: string }[] = [
    { id: 'curiosities', label: `Wall of Memories (${WALL_CURIOSITIES.length})` },
    { id: 'renown', label: `Patron’s Whisper (${PATRON_RENOWN_MILESTONES.length} Tiers)` },
    { id: 'orchestrion', label: `Orchestrion Rolls (${totalOrchestrionRolls})` },
  ];

  return (
    <div className="space-y-5">
      {playstyle !== '100%' && (
        <div className="xvi-marginalia flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs text-[var(--text-secondary)]">
          <div className="flex flex-wrap items-center gap-2">
            <span>
              {playstyle === 'story'
                ? 'Story / Casual Mode: Wall of Memories & Orchestrion Rolls are optional (shown below for reference).'
                : 'Platinum Mode: showing the 22 Base Curiosities required for For the Hoard (Orchestrion Rolls are True 100% optional).'}
            </span>
            <RecoveryBadge status="recoverable-migration" compact />
          </div>
          {playstyle === 'platinum' && (
            <button
              type="button"
              aria-pressed={showOutOfPlaystyle}
              onClick={() => setShowOutOfPlaystyle((prev) => !prev)}
              className="xvi-btn-ghost xvi-touch-target px-3 py-1.5 text-xs font-semibold text-[var(--accent-gold-strong)]"
            >
              {showOutOfPlaystyle ? 'Base 22 Only' : 'Show DLC Curiosities (+3)'}
            </button>
          )}
        </div>
      )}
      <header className="xvi-grimoire xvi-ember-rule space-y-4 p-4 sm:p-5">
        <div className="xvi-rubric-divider flex flex-wrap items-baseline justify-between gap-2 pb-3">
          <div>
            <h2 className="inline-flex flex-wrap items-center gap-2 font-crest text-xl font-bold tracking-[0.04em] text-[var(--text-primary)] sm:text-2xl">
              <ValistheaKnotGlyph className="h-4 w-7 shrink-0" />
              <WallOfMemoriesCrestIcon className="h-5 w-5 shrink-0 text-[var(--accent-gold-strong)]" />
              <span>Wall of Memories, Renown &amp; Orchestrion Rolls</span>
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              {baseCuriosities.length} Base Curiosities (For the Hoard) · {signboardCuriosities.length}{' '}
              Signboards · {PATRON_RENOWN_MILESTONES.length} Renown Tiers · {totalOrchestrionRolls}{' '}
              Orchestrion Rolls
            </p>
          </div>
          <div className="xvi-num flex flex-wrap gap-2 text-xs">
            <span className="xvi-badge-gold px-2 py-0.5">
              Curiosities: {curiositiesDone}/{WALL_CURIOSITIES.length}
            </span>
            <span className="xvi-badge-aether px-2 py-0.5">
              Signboards: {signboardsDone}/{signboardCuriosities.length}
            </span>
            <span className="xvi-badge-neutral px-2 py-0.5">
              Rolls: {rollsDone}/{totalOrchestrionRolls}
            </span>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Collectibles sections"
          onKeyDown={(e) =>
            handleTabListKeyDown(
              e,
              COLLECTIBLE_TAB_IDS,
              activeTab,
              setActiveTab,
              'collectibles',
            )
          }
          className="flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-3"
        >
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`collectibles-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`collectibles-panel-${tab.id}`}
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

      {/* TAB 1: WALL OF MEMORIES */}
      {activeTab === 'curiosities' && (
        <div
          id="collectibles-panel-curiosities"
          role="tabpanel"
          aria-labelledby="collectibles-tab-curiosities"
          className="grid gap-6 lg:grid-cols-[276px_minmax(0,1fr)]"
        >
          <aside aria-label="Wall of Memories filters" className="min-w-0">
            <div className="xvi-grimoire space-y-3.5 p-4 lg:sticky lg:top-[118px]">
              <div className="space-y-1.5 border-b border-[var(--border-subtle)] pb-3 text-xs">
                <div className="flex justify-between font-semibold text-[var(--text-primary)]">
                  <span>Base (For the Hoard)</span>
                  <span className="xvi-num text-[var(--accent-gold-strong)]">
                    {baseCuriositiesDone}/{baseCuriosities.length}
                  </span>
                </div>
                <IlluminatedProgressRule
                  value={baseCuriositiesDone}
                  max={baseCuriosities.length}
                  ariaLabel={`Base curiosities collected: ${baseCuriositiesDone} of ${baseCuriosities.length}`}
                />
              </div>

              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter curiosity or quest…"
                  aria-label="Filter Wall of Memories Curiosities"
                  className="xvi-control w-full py-2 pl-9 pr-3 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="curiosity-category-select"
                  className="mb-1 block font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Category
                </label>
                <select
                  id="curiosity-category-select"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="xvi-control w-full px-3 py-2 text-xs font-medium"
                >
                  <option value="all">All Categories ({WALL_CURIOSITIES.length})</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat} ({CURIOSITY_CATEGORY_COUNTS.get(cat) ?? 0})
                    </option>
                  ))}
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

          <div className="min-w-0 space-y-3">
            {filteredCuriosities.length === 0 ? (
              <div className="xvi-grimoire p-6 text-center text-sm text-[var(--text-secondary)]">
                No Curiosities match your current filters.
              </div>
            ) : (
              filteredCuriosities.map((cur) => {
                const done = isChecked(cur.id);
                return (
                  <article
                    key={cur.id}
                    id={cur.id}
                    tabIndex={-1}
                    className={`xvi-grimoire p-3.5 sm:p-4 ${
                      highlightedAnchorId === cur.id ? 'xvi-target-highlight' : ''
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <XviCheckbox
                        checked={done}
                        onChange={() => toggleChecked(cur.id)}
                        ariaLabel={`Mark Curiosity collected: ${cur.name}`}
                      />
                      <div className="min-w-0 flex-1 pt-1.5 space-y-1.5">
                        <h3
                          className={`font-grimoire text-xl font-bold leading-snug ${
                            done
                              ? 'text-[var(--text-muted)] line-through'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          #{cur.number} {cur.name}
                        </h3>
                        <CuriosityEntryBody curiosity={cur} />
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PATRON'S WHISPER RENOWN */}
      {activeTab === 'renown' && (
        <div
          id="collectibles-panel-renown"
          role="tabpanel"
          aria-labelledby="collectibles-tab-renown"
          className="space-y-4"
        >
          <div className="callout-gold flex items-start gap-2.5 p-3.5 text-xs leading-relaxed text-[var(--text-primary)]">
            <PatronRenownSealIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-gold-strong)]" />
            <p>
              <strong>Pre-NG+ Genji Gloves Rule:</strong> Always reach at least{' '}
              <strong>2,365 Renown</strong> (Tier 15) on your first playthrough to claim{' '}
              <strong>Genji Gloves (+5% all damage)</strong> before starting NG+ Final Fantasy Mode
              — you need both runs’ copies to fuse <strong>Genji Gloves +1 (+10%)</strong>. Tier
              16 (2,850 Renown) awards <em>Careful Whisper</em>. ({renownDone}/
              {PATRON_RENOWN_MILESTONES.length} claimed)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[220px]">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter Renown tier or reward (e.g. Genji Gloves, Berserker Ring)…"
                aria-label="Filter Patron's Whisper Renown milestones"
                className="xvi-control w-full py-2 pl-9 pr-3 text-sm"
              />
            </div>
            <button
              type="button"
              aria-pressed={hideCompleted}
              onClick={() => setHideCompleted(!hideCompleted)}
              className={`xvi-touch-target inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-2 text-xs font-semibold ${
                hideCompleted
                  ? 'xvi-btn-active'
                  : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
              }`}
            >
              <span>{hideCompleted ? 'Unclaimed Only' : 'Hide Claimed'}</span>
            </button>
          </div>

          <div className="space-y-2">
            {filteredRenown.map((tier) => {
              const done = isChecked(tier.id);
              return (
                <article
                  key={tier.id}
                  id={tier.id}
                  tabIndex={-1}
                  className={`xvi-grimoire p-3.5 ${
                    tier.highlight ? 'border-[var(--border-gilded)]' : ''
                  } ${highlightedAnchorId === tier.id ? 'xvi-target-highlight' : ''}`}
                >
                  <div className="flex items-start gap-2">
                    <XviCheckbox
                      checked={done}
                      onChange={() => toggleChecked(tier.id)}
                      ariaLabel={`Mark Renown tier ${tier.tier} claimed: ${tier.donationName}`}
                    />
                    <div className="min-w-0 flex-1 pt-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`xvi-num px-2 py-0.5 text-[11px] uppercase ${
                            tier.highlight ? 'xvi-badge-gold' : 'xvi-badge-neutral'
                          }`}
                        >
                          Tier {tier.tier} · {tier.renown.toLocaleString()} Renown
                        </span>
                        <h3
                          className={`font-grimoire text-lg font-bold ${
                            done
                              ? 'text-[var(--text-muted)] line-through'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {tier.donationName}
                        </h3>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                        <SpoilerText text={tier.rewards} />
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: ORCHESTRION ROLLS */}
      {activeTab === 'orchestrion' && (
        <div
          id="collectibles-panel-orchestrion"
          role="tabpanel"
          aria-labelledby="collectibles-tab-orchestrion"
          className="space-y-4"
        >
          <section
            id="orchestrion-rolls"
            tabIndex={-1}
            className="callout-gold flex items-start gap-2.5 p-4 text-sm leading-relaxed text-[var(--text-primary)]"
          >
            <OrchestrionRollIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-gold-strong)]" />
            <div className="space-y-1">
              <p className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                Zero Missable Shop Rolls — Automatic Charon’s Toll Migration
              </p>
              <p>
                Across all {totalOrchestrionRolls} Orchestrion Rolls, whenever a regional town shop
                closes mid-story (Lostwing, Eastpool, Moore, Amber), its Orchestrion Roll
                automatically migrates to <strong>Charon’s Toll</strong> in The Hideaway.
              </p>
            </div>
          </section>

          <div className="xvi-grimoire space-y-3 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[220px]">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search all 77 Orchestrion Rolls by track, merchant, chest, or quest…"
                  aria-label="Filter Orchestrion Rolls"
                  className="xvi-control w-full py-2 pl-9 pr-3 text-sm"
                />
              </div>

              <select
                aria-label="Filter by release group"
                value={rollGroupFilter}
                onChange={(e) =>
                  setRollGroupFilter(e.target.value as 'all' | OrchestrionReleaseGroup)
                }
                className="xvi-control px-3 py-2 text-xs font-medium"
              >
                <option value="all">All Releases ({ORCHESTRION_ROLLS.length})</option>
                {ROLL_RELEASE_GROUPS.map((grp) => (
                  <option key={grp} value={grp}>
                    {grp} ({ROLL_GROUP_COUNTS[grp]})
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by acquisition source"
                value={rollAcqFilter}
                onChange={(e) =>
                  setRollAcqFilter(e.target.value as 'all' | OrchestrionAcquisitionType)
                }
                className="xvi-control px-3 py-2 text-xs font-medium"
              >
                <option value="all">All Sources</option>
                {ROLL_ACQUISITION_TYPES.map((acq) => (
                  <option key={acq} value={acq}>
                    {acq} ({ROLL_ACQ_COUNTS[acq]})
                  </option>
                ))}
              </select>

              <button
                type="button"
                aria-pressed={hideCompleted}
                onClick={() => setHideCompleted(!hideCompleted)}
                className={`xvi-touch-target inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-2 text-xs font-semibold ${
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
                <span>{hideCompleted ? 'Uncollected Only' : 'Hide Collected'}</span>
              </button>
            </div>

            <ScopeFilterBar
              activeScopes={activeScopes}
              onToggleScope={toggleScope}
              onResetScopes={() => updatePreferences({ activeScopes: [...ALL_SCOPES] })}
              compact
            />
          </div>

          {/* COMPLETE 77 ORCHESTRION ROLLS LEDGER */}
          <section aria-labelledby="all-orchestrion-rolls-heading" className="space-y-3">
            <div className="xvi-rubric-divider flex flex-wrap items-center justify-between gap-2 pb-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  id="all-orchestrion-rolls-heading"
                  className="xvi-rubric-kicker font-crest text-base font-bold tracking-[0.04em] text-[var(--text-primary)] sm:text-lg"
                >
                  All {ORCHESTRION_ROLLS.length} Orchestrion Rolls
                </h3>
                <span className="xvi-badge-gold xvi-num px-2 py-0.5 text-xs">
                  {rollsDone} / {ORCHESTRION_ROLLS.length}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="xvi-num text-[var(--text-muted)]">
                  Showing {filteredRolls.length} / {ORCHESTRION_ROLLS.length}
                </span>
                {(query || rollGroupFilter !== 'all' || rollAcqFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setRollGroupFilter('all');
                      setRollAcqFilter('all');
                    }}
                    className="xvi-touch-target inline-flex items-center px-2 font-semibold text-[var(--accent-aether-strong)] underline-offset-2 hover:underline"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </div>

            {filteredRolls.length === 0 ? (
              <div className="xvi-grimoire p-6 text-center text-sm text-[var(--text-secondary)]">
                No Orchestrion Rolls match your current filters.
              </div>
            ) : (
              <div className="xvi-grimoire divide-y divide-[var(--border-subtle)] overflow-hidden">
                {filteredRolls.map((roll) => {
                  const done = isChecked(roll.id);
                  return (
                    <article
                      key={roll.id}
                      id={roll.id}
                      tabIndex={-1}
                      className={`flex items-start gap-2 px-3 py-2.5 sm:px-4 ${
                        highlightedAnchorId === roll.id ? 'xvi-target-highlight' : ''
                      }`}
                    >
                      <XviCheckbox
                        checked={done}
                        onChange={() => toggleChecked(roll.id)}
                        ariaLabel={`Mark Orchestrion Roll #${roll.number} collected: ${roll.title}`}
                      />
                      <div className="grid min-w-0 flex-1 gap-2 pt-1.5 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-center">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="xvi-num text-[11px] text-[var(--accent-gold-strong)]">
                              #{String(roll.number).padStart(2, '0')}
                            </span>
                            <h4
                              className={`font-grimoire text-base font-bold leading-snug sm:text-lg ${
                                done
                                  ? 'text-[var(--text-muted)] line-through'
                                  : 'text-[var(--text-primary)]'
                              }`}
                            >
                              <SpoilerText text={roll.title} />
                            </h4>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                            <span
                              className={`rounded-[2px] px-1.5 py-0.5 font-crest uppercase tracking-wider ${
                                roll.tags.includes('dlc') ? 'xvi-badge-aether' : 'xvi-badge-neutral'
                              }`}
                            >
                              {roll.releaseGroup}
                            </span>
                            <span className="xvi-badge-neutral rounded-[2px] px-1.5 py-0.5 uppercase tracking-wider">
                              {roll.acquisitionType}
                            </span>
                            {roll.price && (
                              <span className="xvi-badge-gold xvi-num px-1.5 py-0.5">
                                {roll.price}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="min-w-0 space-y-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                          <p className="font-medium text-[var(--text-primary)]">
                            <SpoilerText text={roll.location} />
                          </p>
                          <p className="text-[var(--text-muted)]">
                            <SpoilerText text={roll.unlockCondition} />
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* RELEASE GROUP SUMMARIES (orch-01..orch-05) */}
          <section aria-labelledby="orchestrion-groups-heading" className="space-y-3 pt-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
              <h3
                id="orchestrion-groups-heading"
                className="font-grimoire text-xl font-bold text-[var(--text-primary)]"
              >
                Release &amp; Expansion Breakdown
              </h3>
              <span className="text-xs font-semibold tabular-nums text-[var(--text-muted)]">
                {ORCHESTRION_GROUPS.length} groups · {totalOrchestrionRolls} tracks
              </span>
            </div>

            <div className="space-y-3">
              {filteredOrchestrion.map((group) => (
                <article
                  key={group.id}
                  id={group.id}
                  tabIndex={-1}
                  className={`xvi-grimoire p-4 sm:p-5 space-y-2.5 ${
                    highlightedAnchorId === group.id ? 'xvi-target-highlight' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
                    <div className="flex items-center gap-2">
                      <OrchestrionRollIcon className="h-4 w-4 text-[var(--accent-gold-strong)]" />
                      <h4 className="font-grimoire text-xl font-bold text-[var(--text-primary)]">
                        {group.releaseGroup}
                      </h4>
                    </div>
                    <span className="xvi-badge-gold xvi-num px-2 py-0.5 text-xs">
                      {group.count} {group.count === 1 ? 'Roll' : 'Rolls'}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    <SpoilerText text={group.summary} />
                  </p>
                  <p className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                    <strong className="font-semibold text-[var(--accent-gold-strong)]">
                      Key Chests &amp; Merchants:{' '}
                    </strong>
                    <SpoilerText text={group.keyLocations} />
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      <ScratchpadBox
        noteKey="wall-notes"
        label="Wall & Rolls Marginal Notes"
        placeholder="Track remaining Signboards, Reading Table letters, or Orchestrion Rolls to buy on Clear Save…"
      />
    </div>
  );
}

export default WallAndRollsView;
