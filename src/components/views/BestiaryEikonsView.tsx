import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Flame, Search, Shield, Sparkles } from 'lucide-react';
import {
  AP_FARMING_GUIDE,
  COMBAT_ENEMIES,
  EIKON_CODEX,
} from '../../data/bestiaryAndEikons';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { ALL_SCOPES } from '../../lib/storage';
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

type BestiaryTab = 'bestiary' | 'eikons';
const BESTIARY_TAB_IDS: readonly BestiaryTab[] = ['bestiary', 'eikons'];

const ENEMY_CATEGORY_COUNTS = new Map<string, number>();
for (const e of COMBAT_ENEMIES) {
  ENEMY_CATEGORY_COUNTS.set(e.category, (ENEMY_CATEGORY_COUNTS.get(e.category) ?? 0) + 1);
}
const BASE_EIKON_COUNT = EIKON_CODEX.filter((e) => !e.isDlc).length;
const DLC_EIKON_COUNT = EIKON_CODEX.length - BASE_EIKON_COUNT;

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

    const targetTab: BestiaryTab =
      anchorId === 'ap-farming' || anchorId.startsWith('eikon-') ? 'eikons' : 'bestiary';

    setQuery('');
    setCategoryFilter('all');
    setRealmFilter('all');
    setMedalOnly(false);
    setEikonEdition('all');
    setHighlightedAnchorId(anchorId);

    if (activeTab !== targetTab) {
      setActiveTab(targetTab);
      return undefined;
    }

    return scheduleAnchorFocus(anchorId, () =>
      onNavigationConsumed(navigationRequest.nonce),
    );
  }, [navigationRequest, activeTab, onNavigationConsumed]);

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
    { id: 'eikons', label: `Eikon Codex (${EIKON_CODEX.length}) & AP Farming` },
  ];

  return (
    <div className="space-y-5">
      <header className="xvi-grimoire xvi-ember-rule space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-grimoire text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              Combat Bestiary &amp; Eikon Codex
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Open-by-default boss tells, Will-Gauge stagger &amp; counter plans, Patch 1.31 Eikon
              cooldowns, and {apTotals.total.toLocaleString()} AP mastery routing
            </p>
          </div>
          <span className="xvi-badge-ember rounded-[2px] px-2 py-0.5 font-crest text-[11px] font-bold uppercase tracking-wider">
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
                  caption="Combat dossiers and boss tells are never hidden by scope filters — matching-scope foes are prioritized first."
                />
              </div>
            </div>
          </aside>

          <div className="min-w-0 space-y-4">
            {/* ALWAYS-VISIBLE Zero Elemental Affinities Combat Doctrine */}
            <section
              aria-label="Combat Doctrine"
              className="callout-gold flex items-start gap-2.5 p-4 text-xs leading-relaxed text-[var(--text-primary)] sm:text-[13px]"
            >
              <Shield
                className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-gold-strong)]"
                aria-hidden="true"
              />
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
              Showing {filteredEnemies.length} of {COMBAT_ENEMIES.length} combat dossiers (open by
              default)
            </p>

            {filteredEnemies.length === 0 ? (
              <div className="xvi-grimoire p-6 text-center text-sm text-[var(--text-secondary)]">
                No combat dossiers match your current filters.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredEnemies.map((enemy) => (
                  <article
                    key={enemy.id}
                    id={enemy.id}
                    tabIndex={-1}
                    className={`xvi-grimoire space-y-3 p-4 sm:p-5 ${
                      highlightedAnchorId === enemy.id ? 'xvi-target-highlight' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-subtle)] pb-2">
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
                ))}
              </div>
            )}
          </div>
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
              <div className="flex flex-wrap gap-2 font-semibold tabular-nums">
                <span className="xvi-badge-gold rounded-[2px] px-2 py-1">
                  Base Mastery: {apTotals.base.toLocaleString()} AP
                </span>
                <span className="xvi-badge-aether rounded-[2px] px-2 py-1">
                  Rising Tide DLC: {apTotals.dlc.toLocaleString()} AP
                </span>
                <span className="xvi-badge-neutral rounded-[2px] px-2 py-1">
                  Grand Total: {apTotals.total.toLocaleString()} AP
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
                  <div className="flex flex-wrap items-center gap-2">
                    <Flame
                      className="h-4 w-4 text-[var(--accent-ember-strong)]"
                      aria-hidden="true"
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
                  <span className="xvi-badge-gold rounded-[2px] px-2 py-0.5 font-crest text-xs font-bold tabular-nums">
                    {eikon.apToMaster.toLocaleString()} AP to Master
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-[var(--text-primary)] sm:text-[13px]">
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
              <Sparkles
                className="h-5 w-5 text-[var(--accent-gold-strong)]"
                aria-hidden="true"
              />
              <h3 className="font-grimoire text-2xl font-bold text-[var(--text-primary)]">
                Fastest AP Farming Route — {AP_FARMING_GUIDE.bestSpot.name}
              </h3>
            </div>
            <p className="text-sm font-medium text-[var(--accent-gold-strong)]">
              <SpoilerText text={AP_FARMING_GUIDE.bestSpot.payout} />
            </p>
            <ol className="space-y-1.5 border-l-2 border-[var(--border-gilded)] pl-3.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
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
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-ember-strong)]"
                aria-hidden="true"
              />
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
