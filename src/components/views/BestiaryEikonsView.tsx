import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import {
  AP_FARMING_GUIDE,
  COMBAT_ENEMIES,
  EIKON_CODEX,
} from '../../data/bestiaryAndEikons';
import { BESTIARY_SPECIES, FULL_BESTIARY } from '../../data/fullBestiaryAndShops';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { ALL_SCOPES } from '../../lib/storage';
import type { BestiarySpecies } from '../../types/guide';
import {
  BestiaryEikonCrestIcon,
  EikonSigilMedallion,
  PatronRenownSealIcon,
  ValistheaKnotGlyph,
  WaxSealAlertIcon,
} from '../ui/GameIcons';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerRevealTitle, SpoilerText } from '../ui/SpoilerText';
import { cleanDisplayText } from '../ui/prose';
import { ScopeFilterBar } from '../ui/scopeFilter';
import { matchesScope } from '../ui/scopeUtils';
import {
  handleTabListKeyDown,
  scheduleAnchorFocus,
  type NavigationRequest,
} from '../ui/tabListNav';
import { EnemyEntryBody } from './entryBodies';

interface BestiaryEikonsViewProps {
  navigationRequest: NavigationRequest | null;
  onNavigationConsumed: (nonce: number) => void;
}

type BestiaryTab = 'bestiary' | 'full-bestiary' | 'eikons';
const BESTIARY_TAB_IDS: readonly BestiaryTab[] = ['bestiary', 'full-bestiary', 'eikons'];
const FULL_BESTIARY_PAGE_SIZE = 40;

const ENEMY_CATEGORY_COUNTS = new Map<string, number>();
for (const e of COMBAT_ENEMIES) {
  ENEMY_CATEGORY_COUNTS.set(e.category, (ENEMY_CATEGORY_COUNTS.get(e.category) ?? 0) + 1);
}

const SPECIES_COUNTS = new Map<BestiarySpecies, number>();
let STAGGERABLE_FOE_COUNT = 0;
let NOTORIOUS_FOE_COUNT = 0;
for (const f of FULL_BESTIARY) {
  SPECIES_COUNTS.set(f.species, (SPECIES_COUNTS.get(f.species) ?? 0) + 1);
  if (f.staggerable) STAGGERABLE_FOE_COUNT += 1;
  if (f.notoriousMark) NOTORIOUS_FOE_COUNT += 1;
}

const BASE_EIKON_COUNT = EIKON_CODEX.filter((e) => !e.isDlc).length;
const DLC_EIKON_COUNT = EIKON_CODEX.length - BASE_EIKON_COUNT;

const BOSS_EIKON_BY_ID: Readonly<Record<string, string>> = {
  'enemy-01': 'Garuda',
  'enemy-02': 'Ifrit',
  'enemy-04': 'Titan',
  'enemy-05': 'Bahamut',
  'enemy-07': 'Odin',
  'enemy-08': 'Ultima',
  'enemy-09': 'Ultima',
  'enemy-23': 'Leviathan',
};

export function BestiaryEikonsView({
  navigationRequest,
  onNavigationConsumed,
}: BestiaryEikonsViewProps) {
  const { state, toggleScope, updatePreferences } = useGuideProgress();

  const [activeTab, setActiveTab] = useState<BestiaryTab>('bestiary');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [realmFilter, setRealmFilter] = useState<string>('all');
  const [medalOnly, setMedalOnly] = useState(false);
  const [speciesFilter, setSpeciesFilter] = useState<'all' | BestiarySpecies>('all');
  const [staggerOnly, setStaggerOnly] = useState(false);
  const [notoriousOnly, setNotoriousOnly] = useState(false);
  const [fullVisibleCount, setFullVisibleCount] = useState(FULL_BESTIARY_PAGE_SIZE);
  const [eikonEdition, setEikonEdition] = useState<'all' | 'base' | 'dlc'>('all');
  const [highlightedAnchorId, setHighlightedAnchorId] = useState<string | null>(null);

  const spoilerSafe = state.preferences.spoilerSafe;
  const activeScopes = state.preferences.activeScopes;

  const categories = useMemo(
    () => Array.from(new Set(COMBAT_ENEMIES.map((e) => e.category))),
    [],
  );
  const realms = useMemo(
    () => Array.from(new Set(COMBAT_ENEMIES.map((e) => e.realm))),
    [],
  );

  // Dynamically computed AP totals from EIKON_CODEX
  const apTotals = useMemo(() => {
    let base = 0;
    let dlc = 0;
    for (const e of EIKON_CODEX) {
      if (e.isDlc) dlc += e.apToMaster;
      else base += e.apToMaster;
    }
    return { base, dlc, total: base + dlc };
  }, []);

  useEffect(() => {
    if (!navigationRequest || navigationRequest.view !== 'bestiary') return;
    const anchorId = navigationRequest.anchorId;
    if (!anchorId) {
      onNavigationConsumed(navigationRequest.nonce);
      return undefined;
    }

    const targetTab: BestiaryTab = anchorId.startsWith('foe-')
      ? 'full-bestiary'
      : anchorId === 'ap-farming' || anchorId.startsWith('eikon-')
        ? 'eikons'
        : 'bestiary';

    setQuery('');
    setCategoryFilter('all');
    setRealmFilter('all');
    setMedalOnly(false);
    setSpeciesFilter('all');
    setStaggerOnly(false);
    setNotoriousOnly(false);
    setEikonEdition('all');
    setHighlightedAnchorId(anchorId);

    if (targetTab === 'full-bestiary') {
      const targetIdx = FULL_BESTIARY.findIndex((entry) => entry.id === anchorId);
      const neededCount =
        targetIdx >= 0
          ? Math.ceil((targetIdx + 1) / FULL_BESTIARY_PAGE_SIZE) * FULL_BESTIARY_PAGE_SIZE
          : FULL_BESTIARY_PAGE_SIZE;
      if (activeTab !== 'full-bestiary') {
        setFullVisibleCount((prev) => Math.max(prev, neededCount));
        setActiveTab('full-bestiary');
        return undefined;
      }
      if (neededCount > fullVisibleCount) {
        setFullVisibleCount(neededCount);
        return undefined;
      }
    } else if (activeTab !== targetTab) {
      setActiveTab(targetTab);
      return undefined;
    }

    return scheduleAnchorFocus(
      anchorId,
      () => onNavigationConsumed(navigationRequest.nonce),
      { fallbackId: `bestiary-panel-${targetTab}` },
    );
  }, [navigationRequest, activeTab, fullVisibleCount, onNavigationConsumed]);

  // Precomputed spoiler-safe search haystack across all 638 Bestiary foes
  const fullBestiarySearchIndex = useMemo(
    () =>
      FULL_BESTIARY.map((foe) => {
        const displayName = spoilerSafe
          ? (foe.spoilerName ?? foe.name)
          : `${foe.name} ${foe.spoilerName ?? ''}`;
        const raw = spoilerSafe
          ? `${displayName} ${foe.species} ${foe.quests} ${foe.drops} ${foe.actionSummary} ${foe.ffSummary}`
          : `${displayName} ${foe.species} ${foe.quests} ${foe.drops} ${foe.actionSummary} ${foe.ffSummary} ${foe.abilities.join(' ')} ${foe.notes}`;
        return {
          foe,
          hay: cleanDisplayText(raw, spoilerSafe).toLowerCase(),
        };
      }),
    [spoilerSafe],
  );

  const scopesNarrowed = activeScopes.length < ALL_SCOPES.length;

  // Combat instructions (boss tells, Will Gauge, Stagger & Counter dossiers) are NEVER hidden by scope filters.
  // When scopes narrow, dossiers matching the active scope float to the top with a scope highlight badge.
  const filteredEnemies = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = COMBAT_ENEMIES.filter((enemy) => {
      if (enemy.id === highlightedAnchorId) return true;
      if (categoryFilter !== 'all' && enemy.category !== categoryFilter) return false;
      if (realmFilter !== 'all' && enemy.realm !== realmFilter) return false;
      if (medalOnly && !enemy.medalOfValor) return false;
      if (q) {
        const displayName = spoilerSafe
          ? (enemy.spoilerSafeName ?? enemy.name)
          : `${enemy.name} ${enemy.spoilerSafeName ?? ''}`;
        const hay = cleanDisplayText(
          `${displayName} ${enemy.category} ${enemy.realm} ${enemy.questOrLocation} ${enemy.telegraphs} ${enemy.staggerAndCounterTips} ${enemy.keyDrops ?? ''}`,
          spoilerSafe,
        ).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (!scopesNarrowed) return list;
    return [...list].sort((a, b) => {
      const aMatch = matchesScope(a.tags, activeScopes) ? 0 : 1;
      const bMatch = matchesScope(b.tags, activeScopes) ? 0 : 1;
      return aMatch - bMatch;
    });
  }, [
    query,
    categoryFilter,
    realmFilter,
    medalOnly,
    activeScopes,
    scopesNarrowed,
    highlightedAnchorId,
    spoilerSafe,
  ]);

  const filteredFullBestiary = useMemo(() => {
    const q = query.trim().toLowerCase();
    return fullBestiarySearchIndex
      .filter(({ foe, hay }) => {
        if (foe.id === highlightedAnchorId) return true;
        if (speciesFilter !== 'all' && foe.species !== speciesFilter) return false;
        if (staggerOnly && !foe.staggerable) return false;
        if (notoriousOnly && !foe.notoriousMark) return false;
        if (q && !hay.includes(q)) return false;
        return true;
      })
      .map(({ foe }) => foe);
  }, [
    fullBestiarySearchIndex,
    query,
    speciesFilter,
    staggerOnly,
    notoriousOnly,
    highlightedAnchorId,
  ]);

  const visibleFullBestiary = useMemo(
    () => filteredFullBestiary.slice(0, fullVisibleCount),
    [filteredFullBestiary, fullVisibleCount],
  );

  const filteredEikons = useMemo(() => {
    const q = query.trim().toLowerCase();
    const baseFiltered = EIKON_CODEX.filter((eikon) => {
      if (eikon.id === highlightedAnchorId) return true;
      if (eikonEdition === 'base' && eikon.isDlc) return false;
      if (eikonEdition === 'dlc' && !eikon.isDlc) return false;
      if (q) {
        const displayName = spoilerSafe
          ? (eikon.spoilerSafeName ?? eikon.name)
          : `${eikon.name} ${eikon.spoilerSafeName ?? ''}`;
        const hay = cleanDisplayText(
          `${displayName} ${eikon.element} ${eikon.feat} ${eikon.abilities.join(' ')} ${eikon.ultimate} ${eikon.comboNote}`,
          spoilerSafe,
        ).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (!scopesNarrowed) return baseFiltered;
    const scopeMatched = baseFiltered.filter(
      (e) => e.id === highlightedAnchorId || matchesScope(e.tags, activeScopes),
    );
    // Never blank all Eikon combat kits when a non-overlapping scope (e.g. missable-only) is selected
    return scopeMatched.length > 0 ? scopeMatched : baseFiltered;
  }, [query, eikonEdition, activeScopes, scopesNarrowed, highlightedAnchorId, spoilerSafe]);

  const tabs: readonly { id: BestiaryTab; label: string }[] = [
    { id: 'bestiary', label: `Combat Bestiary (${COMBAT_ENEMIES.length})` },
    { id: 'full-bestiary', label: `Full Bestiary (${FULL_BESTIARY.length})` },
    { id: 'eikons', label: `Eikons (${EIKON_CODEX.length}) & AP Farming` },
  ];

  return (
    <div className="space-y-5">
      <header className="xvi-grimoire xvi-ember-rule space-y-4 p-4 sm:p-5">
        <div className="xvi-rubric-divider flex flex-wrap items-baseline justify-between gap-2 pb-3">
          <div>
            <h2 className="inline-flex flex-wrap items-center gap-2 font-crest text-xl font-bold tracking-[0.04em] text-[var(--text-primary)] sm:text-2xl">
              <ValistheaKnotGlyph className="h-4 w-7 shrink-0" />
              <BestiaryEikonCrestIcon className="h-5 w-5 shrink-0 text-[var(--accent-gold-strong)]" />
              <span>Bestiary &amp; Eikons</span>
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Find boss attacks and counters, Eikonic Ability cooldowns, and ways to earn the{' '}
              <span className="xvi-num">{apTotals.total.toLocaleString()} AP</span> needed to master
              every ability. Final Fantasy XVI hides numeric enemy HP in-game, so entries list
              levels, rewards, Will Gauge breaks, and counter windows instead.
            </p>
          </div>
          <span className="xvi-badge-ember px-2.5 py-0.5 font-crest text-[11px] font-bold uppercase tracking-wider">
            Zero Elemental Weaknesses
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Bestiary and Eikon Codex sections"
          onKeyDown={(e) =>
            handleTabListKeyDown(e, BESTIARY_TAB_IDS, activeTab, setActiveTab, 'bestiary')
          }
          className="flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-3"
        >
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`bestiary-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`bestiary-panel-${tab.id}`}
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

      {/* TAB 1: OPEN-BY-DEFAULT COMBAT BESTIARY */}
      {activeTab === 'bestiary' && (
        <div
          id="bestiary-panel-bestiary"
          role="tabpanel"
          aria-labelledby="bestiary-tab-bestiary"
          className="grid gap-6 lg:grid-cols-[276px_minmax(0,1fr)]"
        >
          <aside aria-label="Bestiary filters" className="min-w-0">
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
                  placeholder="Search boss, tell, counter…"
                  aria-label="Filter Combat Bestiary"
                  className="xvi-control w-full py-2 pl-9 pr-3 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="bestiary-category-select"
                  className="mb-1 block font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Enemy Class
                </label>
                <select
                  id="bestiary-category-select"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="xvi-control w-full px-3 py-2 text-xs font-medium"
                >
                  <option value="all">All Classes ({COMBAT_ENEMIES.length})</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat} ({ENEMY_CATEGORY_COUNTS.get(cat) ?? 0})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="bestiary-realm-select"
                  className="mb-1 block font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Realm
                </label>
                <select
                  id="bestiary-realm-select"
                  value={realmFilter}
                  onChange={(e) => setRealmFilter(e.target.value)}
                  className="xvi-control w-full px-3 py-2 text-xs font-medium"
                >
                  <option value="all">All Realms</option>
                  {realms.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                aria-pressed={medalOnly}
                onClick={() => setMedalOnly((prev) => !prev)}
                className={`xvi-touch-target flex w-full items-center justify-center rounded-[2px] border px-3 py-2 text-xs font-semibold ${
                  medalOnly
                    ? 'xvi-badge-gold'
                    : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                }`}
              >
                {medalOnly ? 'Showing Medal of Valor Bosses' : 'Medal of Valor Bosses Only'}
              </button>

              <div className="border-t border-[var(--border-subtle)] pt-3">
                <ScopeFilterBar
                  activeScopes={activeScopes}
                  onToggleScope={toggleScope}
                  onResetScopes={() => updatePreferences({ activeScopes: [...ALL_SCOPES] })}
                  compact
                  caption="Combat guides and boss tells are never hidden by scope filters — matching-scope foes are prioritized first."
                />
              </div>
            </div>
          </aside>

          <div className="min-w-0 space-y-4">
            {/* ALWAYS-VISIBLE Zero Elemental Affinities Combat Doctrine */}
            <section
              aria-label="Combat Doctrine"
              className="callout-gold flex items-start gap-2.5 p-4 text-sm leading-relaxed text-[var(--text-primary)]"
            >
              <BestiaryEikonCrestIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-gold-strong)]" />
              <p>
                <strong>No Elemental Weaknesses or Resistances:</strong> Fire never deals bonus
                damage to ice foes, and lightning never resists lightning. Every fight revolves
                around breaking the yellow <strong>Will Gauge</strong>, yanking 50% Partial
                Staggers with Garuda’s <strong>Deadly Takedown</strong>, spiking stagger
                multipliers to <strong>1.5x (or 2.0x with Assailment Bit)</strong> via Diamond
                Dust, and landing Precision counters (Heatwave, Rook’s Gambit, Raging Fists, Cold
                Snap Permafrost).
              </p>
            </section>

            <p className="text-xs text-[var(--text-muted)]">
              Showing {filteredEnemies.length} of {COMBAT_ENEMIES.length} combat entries (open by
              default)
            </p>

            {filteredEnemies.length === 0 ? (
              <div className="xvi-grimoire p-6 text-center text-sm text-[var(--text-secondary)]">
                No combat entries match your current filters.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredEnemies.map((enemy) => {
                  const bossEikon = BOSS_EIKON_BY_ID[enemy.id] ?? null;
                  const maskBossEikon =
                    spoilerSafe &&
                    Boolean(enemy.spoilerSafeName) &&
                    enemy.spoilerSafeName !== enemy.name;
                  return (
                    <article
                      key={enemy.id}
                      id={enemy.id}
                      tabIndex={-1}
                      className={`xvi-grimoire space-y-3 p-4 sm:p-5 ${
                        highlightedAnchorId === enemy.id ? 'xvi-target-highlight' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-subtle)] pb-2">
                        {bossEikon && (
                          <EikonSigilMedallion
                            eikon={bossEikon}
                            spoilerMasked={maskBossEikon}
                            size={30}
                          />
                        )}
                        <span className="xvi-badge-ember rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                          {enemy.category}
                        </span>
                        {scopesNarrowed && matchesScope(enemy.tags, activeScopes) && (
                          <span className="xvi-badge-gold rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                            In Scope
                          </span>
                        )}
                        <h3 className="font-grimoire text-xl font-bold leading-snug text-[var(--text-primary)]">
                          <SpoilerRevealTitle
                            safeText={enemy.spoilerSafeName ?? enemy.name}
                            realText={enemy.name}
                            itemLabel={enemy.category}
                          />
                        </h3>
                      </div>
                      <EnemyEntryBody enemy={enemy} />
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: FULL 638-ENTRY BESTIARY */}
      {activeTab === 'full-bestiary' && (
        <div
          id="bestiary-panel-full-bestiary"
          role="tabpanel"
          aria-labelledby="bestiary-tab-full-bestiary"
          tabIndex={-1}
          className="space-y-4"
        >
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
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setFullVisibleCount(FULL_BESTIARY_PAGE_SIZE);
                  }}
                  placeholder="Search all 638 foes by name, species, quest, drop, or location…"
                  aria-label="Filter Full Bestiary"
                  className="xvi-control w-full py-2 pl-9 pr-3 text-sm"
                />
              </div>

              <select
                aria-label="Filter by species"
                value={speciesFilter}
                onChange={(e) => {
                  setSpeciesFilter(e.target.value as 'all' | BestiarySpecies);
                  setFullVisibleCount(FULL_BESTIARY_PAGE_SIZE);
                }}
                className="xvi-control px-3 py-2 text-xs font-medium"
              >
                <option value="all">All 11 Species ({FULL_BESTIARY.length})</option>
                {BESTIARY_SPECIES.map((sp) => (
                  <option key={sp} value={sp}>
                    {sp} ({SPECIES_COUNTS.get(sp) ?? 0})
                  </option>
                ))}
              </select>

              <button
                type="button"
                aria-pressed={staggerOnly}
                onClick={() => {
                  setStaggerOnly((prev) => !prev);
                  setFullVisibleCount(FULL_BESTIARY_PAGE_SIZE);
                }}
                className={`xvi-touch-target rounded-[2px] border px-3 py-2 text-xs font-semibold ${
                  staggerOnly
                    ? 'xvi-badge-gold'
                    : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                }`}
              >
                Staggerable ({STAGGERABLE_FOE_COUNT})
              </button>

              <button
                type="button"
                aria-pressed={notoriousOnly}
                onClick={() => {
                  setNotoriousOnly((prev) => !prev);
                  setFullVisibleCount(FULL_BESTIARY_PAGE_SIZE);
                }}
                className={`xvi-touch-target rounded-[2px] border px-3 py-2 text-xs font-semibold ${
                  notoriousOnly
                    ? 'xvi-badge-ember'
                    : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                }`}
              >
                Notorious Marks ({NOTORIOUS_FOE_COUNT})
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Quick species filter">
              <button
                type="button"
                aria-pressed={speciesFilter === 'all'}
                onClick={() => {
                  setSpeciesFilter('all');
                  setFullVisibleCount(FULL_BESTIARY_PAGE_SIZE);
                }}
                className={`xvi-touch-target rounded-[2px] border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  speciesFilter === 'all'
                    ? 'xvi-btn-active'
                    : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]'
                }`}
              >
                All ({FULL_BESTIARY.length})
              </button>
              {BESTIARY_SPECIES.map((sp) => {
                const active = speciesFilter === sp;
                return (
                  <button
                    key={sp}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSpeciesFilter(sp);
                      setFullVisibleCount(FULL_BESTIARY_PAGE_SIZE);
                    }}
                    className={`xvi-touch-target rounded-[2px] border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'xvi-btn-active'
                        : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {sp} ({SPECIES_COUNTS.get(sp) ?? 0})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <p className="font-semibold tabular-nums">
              Showing {visibleFullBestiary.length} of {filteredFullBestiary.length} matching foes (
              {FULL_BESTIARY.length} total across 11 species)
            </p>
            {(query || speciesFilter !== 'all' || staggerOnly || notoriousOnly) && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSpeciesFilter('all');
                  setStaggerOnly(false);
                  setNotoriousOnly(false);
                  setFullVisibleCount(FULL_BESTIARY_PAGE_SIZE);
                }}
                className="xvi-touch-target inline-flex items-center px-2 font-semibold text-[var(--accent-aether-strong)] underline-offset-2 hover:underline"
              >
                Reset bestiary filters
              </button>
            )}
          </div>

          {visibleFullBestiary.length === 0 ? (
            <div className="xvi-grimoire p-6 text-center text-sm text-[var(--text-secondary)]">
              No bestiary entries match your current filters.
            </div>
          ) : (
            <div className="space-y-2.5">
              {visibleFullBestiary.map((foe) => {
                const isHighlighted = highlightedAnchorId === foe.id;
                const hasExpandableDetails = foe.abilities.length > 0 || Boolean(foe.notes);
                return (
                  <article
                    key={foe.id}
                    id={foe.id}
                    tabIndex={-1}
                    className={`xvi-grimoire space-y-2 p-3.5 sm:p-4 ${
                      isHighlighted ? 'xvi-target-highlight' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="xvi-badge-neutral rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                          {foe.species}
                        </span>
                        {foe.staggerable && (
                          <span className="xvi-badge-gold rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                            Staggerable
                          </span>
                        )}
                        {foe.notoriousMark && (
                          <span className="xvi-badge-ember rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                            Notorious Mark
                          </span>
                        )}
                        {foe.tags.includes('dlc') && (
                          <span className="xvi-badge-aether rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                            DLC
                          </span>
                        )}
                        {!foe.tags.includes('base') &&
                          !foe.tags.includes('dlc') &&
                          foe.tags.includes('ng-plus') && (
                            <span className="xvi-badge-aether rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                              FF Mode
                            </span>
                          )}
                        <h3 className="font-grimoire text-lg font-bold leading-snug text-[var(--text-primary)] sm:text-xl">
                          <SpoilerRevealTitle
                            safeText={foe.spoilerName ?? foe.name}
                            realText={foe.name}
                            itemLabel={foe.species}
                          />
                        </h3>
                      </div>
                    </div>

                    <div className="space-y-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {foe.quests && (
                        <p>
                          <strong className="font-semibold text-[var(--text-primary)]">
                            Quests:{' '}
                          </strong>
                          <SpoilerText text={foe.quests} />
                        </p>
                      )}
                      {foe.drops && (
                        <p>
                          <strong className="font-semibold text-[var(--accent-gold-strong)]">
                            Drops:{' '}
                          </strong>
                          <SpoilerText text={foe.drops} />
                        </p>
                      )}
                      {foe.actionSummary && (
                        <p>
                          <strong className="font-semibold text-[var(--text-primary)]">
                            Action / Story Mode:{' '}
                          </strong>
                          <SpoilerText text={foe.actionSummary} />
                        </p>
                      )}
                      {foe.ffSummary && (
                        <p className="text-[var(--accent-gold-strong)]">
                          <strong className="font-semibold">Final Fantasy Mode: </strong>
                          <SpoilerText text={foe.ffSummary} />
                        </p>
                      )}
                    </div>

                    {hasExpandableDetails && (
                      <details open={isHighlighted} className="xvi-disclosure">
                        <summary className="flex items-center justify-between gap-2 px-3 py-2 text-xs font-semibold text-[var(--text-primary)]">
                          <span>
                            Abilities ({foe.abilities.length})
                            {foe.notes ? ' & Combat Notes' : ''}
                          </span>
                          <ChevronDown
                            className="xvi-chevron h-4 w-4 shrink-0 text-[var(--text-muted)]"
                            aria-hidden="true"
                          />
                        </summary>
                        <div className="space-y-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {foe.abilities.length > 0 && (
                            <p>
                              <strong className="font-semibold text-[var(--text-primary)]">
                                Moveset:{' '}
                              </strong>
                              <SpoilerText text={foe.abilities.join(', ')} />
                            </p>
                          )}
                          {foe.notes && (
                            <p>
                              <strong className="font-semibold text-[var(--accent-gold-strong)]">
                                Notes:{' '}
                              </strong>
                              <SpoilerText text={foe.notes} />
                            </p>
                          )}
                        </div>
                      </details>
                    )}
                  </article>
                );
              })}

              {visibleFullBestiary.length < filteredFullBestiary.length && (
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setFullVisibleCount((c) => c + FULL_BESTIARY_PAGE_SIZE)}
                    className="xvi-btn-active xvi-touch-target rounded-[2px] border px-4 py-2 text-xs font-semibold"
                  >
                    Show{' '}
                    {Math.min(
                      FULL_BESTIARY_PAGE_SIZE,
                      filteredFullBestiary.length - visibleFullBestiary.length,
                    )}{' '}
                    More ({filteredFullBestiary.length - visibleFullBestiary.length} remaining)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFullVisibleCount(filteredFullBestiary.length)}
                    className="xvi-btn-ghost xvi-touch-target rounded-[2px] border px-4 py-2 text-xs font-semibold"
                  >
                    Show All ({filteredFullBestiary.length})
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: EIKON CODEX & AP FARMING */}
      {activeTab === 'eikons' && (
        <div
          id="bestiary-panel-eikons"
          role="tabpanel"
          aria-labelledby="bestiary-tab-eikons"
          className="space-y-5"
        >
          {/* Dynamic AP Summary & Filters */}
          <div className="xvi-grimoire space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="xvi-num flex flex-wrap gap-2">
                <span className="xvi-badge-gold px-2 py-1">
                  Base: {apTotals.base.toLocaleString()} AP
                </span>
                <span className="xvi-badge-aether px-2 py-1">
                  Rising Tide: {apTotals.dlc.toLocaleString()} AP
                </span>
                <span className="xvi-badge-neutral px-2 py-1">
                  Total: {apTotals.total.toLocaleString()} AP
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter Eikon or ability…"
                    aria-label="Filter Eikon Codex"
                    className="xvi-control py-1.5 pl-8 pr-2.5 text-xs"
                  />
                </div>
                <select
                  aria-label="Filter Eikons by edition"
                  value={eikonEdition}
                  onChange={(e) =>
                    setEikonEdition(e.target.value as 'all' | 'base' | 'dlc')
                  }
                  className="xvi-control px-2.5 py-1.5 text-xs font-medium"
                >
                  <option value="all">All ({EIKON_CODEX.length})</option>
                  <option value="base">Base ({BASE_EIKON_COUNT})</option>
                  <option value="dlc">Rising Tide DLC ({DLC_EIKON_COUNT})</option>
                </select>
              </div>
            </div>

            <ScopeFilterBar
              activeScopes={activeScopes}
              onToggleScope={toggleScope}
              onResetScopes={() => updatePreferences({ activeScopes: [...ALL_SCOPES] })}
              compact
              caption="AP farming directions and Patch 1.31 Masterclass instructions always remain visible."
            />
          </div>

          <div className="space-y-3">
            {filteredEikons.map((eikon) => (
              <article
                key={eikon.id}
                id={eikon.id}
                tabIndex={-1}
                className={`xvi-grimoire space-y-3 p-4 sm:p-5 ${
                  highlightedAnchorId === eikon.id ? 'xvi-target-highlight' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <EikonSigilMedallion
                      eikon={eikon.name}
                      spoilerMasked={spoilerSafe && Boolean(eikon.spoilerSafeName)}
                      size={40}
                    />
                    <h3 className="font-grimoire text-xl font-bold text-[var(--text-primary)]">
                      <SpoilerRevealTitle
                        safeText={eikon.spoilerSafeName ?? eikon.name}
                        realText={eikon.name}
                        itemLabel={eikon.element}
                      />
                    </h3>
                    <span className="xvi-badge-neutral rounded-[2px] px-1.5 py-0.5 text-[11px] font-semibold">
                      Aspect: {eikon.element} (no elemental weakness)
                    </span>
                    {eikon.isDlc && (
                      <span className="xvi-badge-aether rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase">
                        Rising Tide DLC
                      </span>
                    )}
                  </div>
                  <span className="xvi-badge-gold xvi-num px-2 py-0.5 text-xs">
                    {eikon.apToMaster.toLocaleString()} AP
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                  <strong className="font-semibold text-[var(--accent-gold-strong)]">
                    Eikonic Feat:{' '}
                  </strong>
                  <SpoilerText text={eikon.feat} />
                </p>

                <ul className="space-y-1.5 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {eikon.abilities.map((ab, idx) => (
                    <li key={idx}>
                      • <SpoilerText text={ab} />
                    </li>
                  ))}
                  <li className="border-t border-[var(--border-subtle)] pt-1.5 font-semibold text-[var(--text-primary)]">
                    Ultimate: <SpoilerText text={eikon.ultimate} />
                  </li>
                </ul>

                <p className="text-xs text-[var(--text-muted)]">
                  <strong className="font-semibold text-[var(--text-primary)]">Unlock: </strong>
                  <SpoilerText text={eikon.unlockNote} />
                </p>

                <div className="callout-gold p-3 text-xs leading-relaxed text-[var(--text-primary)]">
                  <strong className="font-semibold text-[var(--accent-gold-strong)]">
                    Endgame Combo Role:{' '}
                  </strong>
                  <SpoilerText text={eikon.comboNote} />
                </div>
              </article>
            ))}
          </div>

          {/* ALWAYS-VISIBLE AP FARMING & PATCH 1.31 MASTERCLASS FIX */}
          <section
            id="ap-farming"
            tabIndex={-1}
            className={`xvi-grimoire xvi-ember-rule space-y-3 p-4 sm:p-6 ${
              highlightedAnchorId === 'ap-farming' ? 'xvi-target-highlight' : ''
            }`}
          >
            <div className="flex items-center gap-2">
              <PatronRenownSealIcon className="h-5 w-5 text-[var(--accent-gold-strong)]" />
              <h3 className="font-grimoire text-2xl font-bold text-[var(--text-primary)]">
                Fastest AP Farming Route — {AP_FARMING_GUIDE.bestSpot.name}
              </h3>
            </div>
            <p className="text-sm font-medium text-[var(--accent-gold-strong)]">
              <SpoilerText text={AP_FARMING_GUIDE.bestSpot.payout} />
            </p>
            <ol className="space-y-1.5 border-l-2 border-[var(--border-gilded)] pl-3.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {AP_FARMING_GUIDE.bestSpot.route.map((step, i) => (
                <li key={i}>
                  <strong>{i + 1}.</strong> <SpoilerText text={step} />
                </li>
              ))}
            </ol>
            <p className="text-xs text-[var(--text-secondary)]">
              <strong className="font-semibold text-[var(--text-primary)]">
                Act III Alternative:{' '}
              </strong>
              <SpoilerText text={AP_FARMING_GUIDE.kanverAlternative} />
            </p>
            <div className="callout-ember flex items-start gap-2.5 p-3.5 text-xs leading-relaxed text-[var(--text-primary)]">
              <WaxSealAlertIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-ember-strong)]" />
              <p>
                <SpoilerText text={AP_FARMING_GUIDE.masterclassPatch131Workaround} />
              </p>
            </div>
          </section>
        </div>
      )}

      <ScratchpadBox
        noteKey="bestiary-notes"
        label="Combat & Eikon Marginal Notes"
        placeholder="Save your favorite 3-Eikon stagger rotation, Counter timings, or AP remaining…"
      />
    </div>
  );
}

export default BestiaryEikonsView;
