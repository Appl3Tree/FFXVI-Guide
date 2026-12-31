import { useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, Search } from 'lucide-react';
import { isIdInPlaystyle } from '../../data/progressIds';
import { ChevronDown } from 'lucide-react';
import { SIDE_QUEST_FF_REWARD_RULES, SIDE_QUESTS } from '../../data/sideQuests';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { ALL_SCOPES } from '../../lib/storage';
import type { SideQuestEntry } from '../../types/guide';
import { IlluminatedProgressRule } from '../svg/IlluminatedProgressRule';
import {
  RosarianQuestShieldIcon,
  ValistheaKnotGlyph,
  WaxSealAlertIcon,
} from '../ui/GameIcons';
import { RecoveryBadge } from '../ui/RecoveryBadge';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { XviCheckbox } from '../ui/XviCheckbox';
import { cleanDisplayText } from '../ui/prose';
import { ScopeFilterBar } from '../ui/scopeFilter';
import { matchesScope } from '../ui/scopeUtils';
import { scheduleAnchorFocus, type NavigationRequest } from '../ui/tabListNav';
import { SideQuestEntryBody } from './entryBodies';

interface SideQuestsViewProps {
  navigationRequest: NavigationRequest | null;
  onNavigationConsumed: (nonce: number) => void;
}

const QUEST_PHASE_COUNTS = new Map<string, number>();
for (const q of SIDE_QUESTS) {
  QUEST_PHASE_COUNTS.set(q.phase, (QUEST_PHASE_COUNTS.get(q.phase) ?? 0) + 1);
}

export function SideQuestsView({
  navigationRequest,
  onNavigationConsumed,
}: SideQuestsViewProps) {
  const {
    state,
    playstyle,
    isChecked,
    toggleChecked,
    setHideCompleted,
    toggleScope,
    updatePreferences,
  } = useGuideProgress();

  const [query, setQuery] = useState('');
  const [phaseFilter, setPhaseFilter] = useState<string>('all');
  const [realmFilter, setRealmFilter] = useState<string>('all');
  const [showOutOfPlaystyle, setShowOutOfPlaystyle] = useState(false);
  const [highlightedAnchorId, setHighlightedAnchorId] = useState<string | null>(null);

  const spoilerSafe = state.preferences.spoilerSafe;
  const hideCompleted = state.preferences.hideCompleted;
  const activeScopes = state.preferences.activeScopes;

  const questSearchIndex = useMemo(
    () =>
      SIDE_QUESTS.map((item) => ({
        item,
        hay: cleanDisplayText(
          `${item.title} ${item.giver} ${item.location} ${item.realm} ${item.unlockGate} ${item.objectives ?? ''} ${item.rewards} ${item.curiosityReward ?? ''}`,
          spoilerSafe,
        ).toLowerCase(),
      })),
    [spoilerSafe],
  );

  // Dynamically derived from dataset (never hardcoded inventory sizes or ID ranges!)
  const phases = useMemo(
    () => Array.from(new Set(SIDE_QUESTS.map((q) => q.phase))),
    [],
  );
  const realms = useMemo(
    () => Array.from(new Set(SIDE_QUESTS.map((q) => q.realm))),
    [],
  );
  const expiringQuests = useMemo(
    () => SIDE_QUESTS.filter((q) => Boolean(q.missable)),
    [],
  );

  const expiringDone = useMemo(
    () => expiringQuests.reduce((sum, q) => sum + (isChecked(q.id) ? 1 : 0), 0),
    [expiringQuests, isChecked],
  );
  const totalDone = useMemo(
    () => SIDE_QUESTS.reduce((sum, q) => sum + (isChecked(q.id) ? 1 : 0), 0),
    [isChecked],
  );

  useEffect(() => {
    if (!navigationRequest || navigationRequest.view !== 'quests') return;
    const anchorId = navigationRequest.anchorId;
    if (anchorId) {
      setQuery('');
      setPhaseFilter('all');
      setRealmFilter('all');
      setHighlightedAnchorId(anchorId);
      return scheduleAnchorFocus(anchorId, () =>
        onNavigationConsumed(navigationRequest.nonce),
      );
    }
    onNavigationConsumed(navigationRequest.nonce);
    return undefined;
  }, [navigationRequest, onNavigationConsumed]);

  const filteredQuests = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matched: SideQuestEntry[] = [];
    for (const { item, hay } of questSearchIndex) {
      if (item.id === highlightedAnchorId) {
        matched.push(item);
        continue;
      }
      // Never hide permanently expiring cutoff quests under playstyle or scope filters
      const isCutoffQuest = Boolean(item.missable || item.cutoffNote);
      if (!isCutoffQuest && !showOutOfPlaystyle && !isIdInPlaystyle(item.id, playstyle)) continue;
      if (!isCutoffQuest && !matchesScope(item.tags, activeScopes)) continue;
      if (hideCompleted && isChecked(item.id)) continue;
      if (phaseFilter !== 'all' && item.phase !== phaseFilter) continue;
      if (realmFilter !== 'all' && item.realm !== realmFilter) continue;
      if (q && !hay.includes(q)) continue;
      matched.push(item);
    }
    return matched;
  }, [
    questSearchIndex,
    query,
    phaseFilter,
    realmFilter,
    playstyle,
    showOutOfPlaystyle,
    activeScopes,
    hideCompleted,
    isChecked,
    highlightedAnchorId,
  ]);

  const groupedByPhase = useMemo(() => {
    const map = new Map<string, SideQuestEntry[]>();
    for (const quest of filteredQuests) {
      const list = map.get(quest.phase) ?? [];
      list.push(quest);
      map.set(quest.phase, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
    }
    return Array.from(map.entries());
  }, [filteredQuests]);

  return (
    <div className="grid gap-6 lg:grid-cols-[276px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)]">
      {/* LEFT FILTER & INDEX MARGIN */}
      <aside aria-label="Side quest filters" className="min-w-0 space-y-4">
        <div className="xvi-grimoire space-y-4 p-4 lg:sticky lg:top-[118px]">
          <div className="xvi-rubric-divider pb-2.5">
            <h2 className="inline-flex items-center gap-2 font-crest text-lg font-bold tracking-[0.04em] text-[var(--text-primary)]">
              <ValistheaKnotGlyph className="h-3.5 w-6 shrink-0" />
              <RosarianQuestShieldIcon className="h-4 w-4 shrink-0 text-[var(--accent-gold-strong)]" />
              <span>Side Quests</span>
            </h2>
            <p className="xvi-num mt-1 text-xs text-[var(--accent-gold-strong)]">
              {totalDone} / {SIDE_QUESTS.length} complete
            </p>
          </div>

          <div className="space-y-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by quest, NPC, reward…"
                aria-label="Filter side quests"
                className="xvi-control w-full py-2 pl-9 pr-3 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="quests-phase-select"
                className="mb-1 block font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
              >
                Phase / Expansion
              </label>
              <select
                id="quests-phase-select"
                value={phaseFilter}
                onChange={(e) => setPhaseFilter(e.target.value)}
                className="xvi-control w-full px-3 py-2 text-xs font-medium"
              >
                <option value="all">All Phases ({SIDE_QUESTS.length})</option>
                {phases.map((p) => (
                  <option key={p} value={p}>
                    {p} ({QUEST_PHASE_COUNTS.get(p) ?? 0})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="quests-realm-select"
                className="mb-1 block font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
              >
                Realm
              </label>
              <select
                id="quests-realm-select"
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
                caption="Expiring Pre-Timeskip cutoff quests always remain visible under scope filters."
              />
            </div>
          </div>
        </div>
      </aside>

      {/* RIGHT ILLUMINATED QUEST FOLIO */}
      <div className="min-w-0 space-y-5">
        {playstyle !== '100%' && (
          <div className="xvi-marginalia flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs text-[var(--text-secondary)]">
            <span>
              {playstyle === 'story'
                ? 'Story / Casual Mode: showing the 18 permanently expiring Pre-Timeskip quests (optional Post-Timeskip & Mysidia quests filtered).'
                : 'Platinum Mode: showing all 76 Base Game quests (11 Mysidia DLC quests filtered).'}
            </span>
            <button
              type="button"
              aria-pressed={showOutOfPlaystyle}
              onClick={() => setShowOutOfPlaystyle((prev) => !prev)}
              className="xvi-btn-ghost xvi-touch-target px-3 py-1.5 text-xs font-semibold text-[var(--accent-gold-strong)]"
            >
              {showOutOfPlaystyle ? 'Apply Playstyle Filter' : 'Show All 87 Quests'}
            </button>
          </div>
        )}

        {/* ALWAYS-VISIBLE Pre-Timeskip Cutoff Warning */}
        <section
          aria-label="Pre-Timeskip Expiring Quests Cutoff Warning"
          className="callout-ember space-y-2.5 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <WaxSealAlertIcon className="h-5 w-5 shrink-0 text-[var(--accent-ember-strong)]" />
              <h3 className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-ember-strong)] sm:text-sm">
                Pre-Timeskip Cutoff — {expiringQuests.length} Permanently Expiring Quests
              </h3>
              <RecoveryBadge status="permanent" compact />
            </div>
            <span className="xvi-badge-ember xvi-num px-2 py-0.5 text-xs">
              {expiringDone} / {expiringQuests.length} cleared
            </span>
          </div>
          <IlluminatedProgressRule
            value={expiringDone}
            max={expiringQuests.length}
            variant="ember"
            ariaLabel={`Pre-Timeskip expiring quests completed: ${expiringDone} of ${expiringQuests.length}`}
          />
          <p className="text-sm leading-relaxed text-[var(--text-primary)]">
            Clear all {expiringQuests.length} Pre-Timeskip quests before departing for Drake’s Head
            in <strong>#26 The Crystals’ Curse</strong>. Skipping them costs 0 Renown, 0
            Curiosities, and 0 Trophies, but permanently prevents a 100% Quest Log. Post-Timeskip
            DLC access requires reaching <strong>#67 Back to Their Origin</strong> and completing{' '}
            <strong>Where There’s a Will</strong> (req. <em>Phoenix, Heal Thyself</em>) +{' '}
            <strong>Priceless</strong> (req. <em>Where There’s a Will</em> + reading ‘Concern for
            Jill’; <em>Cut from the Cloth</em> is NOT required).
          </p>
        </section>

        <details className="xvi-disclosure">
          <summary className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
            <span>Final Fantasy Mode Quest Reward Scaling &amp; Patch 1.31 AP Buffs</span>
            <ChevronDown className="xvi-chevron h-4 w-4 shrink-0" aria-hidden="true" />
          </summary>
          <div className="space-y-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            <ul className="space-y-1">
              {SIDE_QUEST_FF_REWARD_RULES.ffModeConversions.map((rule, idx) => (
                <li key={idx}>• {rule}</li>
              ))}
            </ul>
            <p className="border-t border-[var(--border-subtle)] pt-2 text-[var(--text-muted)]">
              {SIDE_QUEST_FF_REWARD_RULES.patch131ApBuffNote}
            </p>
          </div>
        </details>

        {groupedByPhase.length === 0 ? (
          <div className="xvi-grimoire p-6 text-center text-sm text-[var(--text-secondary)]">
            No quests match your current filters.
          </div>
        ) : (
          groupedByPhase.map(([phase, quests]) => (
            <section key={phase} className="space-y-3">
              <div className="xvi-rubric-divider flex flex-wrap items-baseline justify-between gap-2 pb-1.5">
                <h3 className="xvi-rubric-kicker font-crest text-base font-bold tracking-[0.04em] text-[var(--text-primary)] sm:text-lg">
                  {phase}
                </h3>
                <span className="xvi-num text-xs text-[var(--text-muted)]">
                  {quests.length} {quests.length === 1 ? 'quest' : 'quests'}
                </span>
              </div>

              <div className="space-y-2.5">
                {quests.map((quest) => {
                  const done = isChecked(quest.id);
                  return (
                    <article
                      key={quest.id}
                      id={quest.id}
                      tabIndex={-1}
                      className={`xvi-grimoire p-3.5 sm:p-4 ${
                        highlightedAnchorId === quest.id ? 'xvi-target-highlight' : ''
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <XviCheckbox
                          checked={done}
                          onChange={() => toggleChecked(quest.id)}
                          ariaLabel={`Mark side quest complete: ${quest.title}`}
                        />
                        <div className="min-w-0 flex-1 pt-1.5 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4
                              className={`font-grimoire text-lg font-bold leading-snug sm:text-xl ${
                                done
                                  ? 'text-[var(--text-muted)] line-through'
                                  : 'text-[var(--text-primary)]'
                              }`}
                            >
                              {quest.title}
                            </h4>
                            {quest.missable && (
                              <>
                                <span className="xvi-badge-ember rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                                  Expires at #26
                                </span>
                                <RecoveryBadge status="permanent" compact />
                              </>
                            )}
                            {quest.phase === 'Mysidia (Rising Tide DLC)' ? (
                              <span className="xvi-badge-aether rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                                Rising Tide DLC
                              </span>
                            ) : quest.tags.includes('dlc') ? (
                              <span className="xvi-badge-gold rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                                DLC Prerequisite
                              </span>
                            ) : null}
                          </div>
                          <SideQuestEntryBody quest={quest} />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))
        )}

        <ScratchpadBox
          noteKey="quests-notes"
          label="Side Quests Marginal Notes"
          placeholder="Track companion reading-table letters, Signboard chains, or Mysidia quest prerequisites…"
        />
      </div>
    </div>
  );
}

export default SideQuestsView;
