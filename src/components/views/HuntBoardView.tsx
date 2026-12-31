import { useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, Search } from 'lucide-react';
import { NOTORIOUS_MARKS } from '../../data/notoriousMarks';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { ALL_SCOPES } from '../../lib/storage';
import type { NotoriousMarkEntry } from '../../types/guide';
import { IlluminatedProgressRule } from '../svg/IlluminatedProgressRule';
import {
  HuntBoardSkullSealIcon,
  ValistheaKnotGlyph,
  WaxSealAlertIcon,
} from '../ui/GameIcons';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { XviCheckbox } from '../ui/XviCheckbox';
import { cleanDisplayText } from '../ui/prose';
import { ScopeFilterBar } from '../ui/scopeFilter';
import { matchesScope } from '../ui/scopeUtils';
import { scheduleAnchorFocus, type NavigationRequest } from '../ui/tabListNav';
import { HuntEntryBody } from './entryBodies';

interface HuntBoardViewProps {
  navigationRequest: NavigationRequest | null;
  onNavigationConsumed: (nonce: number) => void;
}

const RANKS: readonly NotoriousMarkEntry['rank'][] = ['S', 'A', 'B', 'C'];

export function HuntBoardView({
  navigationRequest,
  onNavigationConsumed,
}: HuntBoardViewProps) {
  const {
    state,
    isChecked,
    toggleChecked,
    setHideCompleted,
    toggleScope,
    updatePreferences,
  } = useGuideProgress();

  const [query, setQuery] = useState('');
  const [rankFilter, setRankFilter] = useState<'all' | NotoriousMarkEntry['rank']>('all');
  const [realmFilter, setRealmFilter] = useState<string>('all');
  const [craftingOnly, setCraftingOnly] = useState(false);
  const [highlightedAnchorId, setHighlightedAnchorId] = useState<string | null>(null);

  const spoilerSafe = state.preferences.spoilerSafe;
  const hideCompleted = state.preferences.hideCompleted;
  const activeScopes = state.preferences.activeScopes;

  const realms = useMemo(
    () => Array.from(new Set(NOTORIOUS_MARKS.map((m) => m.realm))),
    [],
  );

  const rankCounts = useMemo(() => {
    const counts: Record<NotoriousMarkEntry['rank'], number> = { S: 0, A: 0, B: 0, C: 0 };
    for (const m of NOTORIOUS_MARKS) counts[m.rank] += 1;
    return counts;
  }, []);

  const totalDone = useMemo(
    () => NOTORIOUS_MARKS.reduce((sum, m) => sum + (isChecked(m.id) ? 1 : 0), 0),
    [isChecked],
  );

  useEffect(() => {
    if (!navigationRequest || navigationRequest.view !== 'hunts') return;
    const anchorId = navigationRequest.anchorId;
    if (anchorId) {
      setQuery('');
      setRankFilter('all');
      setRealmFilter('all');
      setCraftingOnly(false);
      setHighlightedAnchorId(anchorId);
      return scheduleAnchorFocus(anchorId, () =>
        onNavigationConsumed(navigationRequest.nonce),
      );
    }
    onNavigationConsumed(navigationRequest.nonce);
    return undefined;
  }, [navigationRequest, onNavigationConsumed]);

  const filteredMarks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NOTORIOUS_MARKS.filter((mark) => {
      if (mark.id === highlightedAnchorId) return true;
      // Never hide crafting-critical drop marks (Darksteel, Orichalcum, Primitive Battlehorn, Electrum) under scope filters
      if (!mark.craftingCritical && !matchesScope(mark.tags, activeScopes)) return false;
      if (hideCompleted && isChecked(mark.id)) return false;
      if (rankFilter !== 'all' && mark.rank !== rankFilter) return false;
      if (realmFilter !== 'all' && mark.realm !== realmFilter) return false;
      if (craftingOnly && !mark.craftingCritical) return false;
      if (q) {
        const hay = cleanDisplayText(
          `${mark.name} ${mark.billTitle ?? ''} ${mark.location} ${mark.realm} ${mark.unlockCondition} ${mark.keyDrops} ${mark.tactics}`,
          spoilerSafe,
        ).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    query,
    rankFilter,
    realmFilter,
    craftingOnly,
    activeScopes,
    hideCompleted,
    isChecked,
    highlightedAnchorId,
    spoilerSafe,
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-[276px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)]">
      {/* LEFT FILTER MARGIN */}
      <aside aria-label="Hunt Board filters" className="min-w-0 space-y-4">
        <div className="xvi-grimoire space-y-4 p-4 lg:sticky lg:top-[118px]">
          <div className="xvi-rubric-divider pb-3">
            <h2 className="inline-flex items-center gap-2 font-crest text-lg font-bold tracking-[0.04em] text-[var(--text-primary)]">
              <ValistheaKnotGlyph className="h-3.5 w-6 shrink-0" />
              <HuntBoardSkullSealIcon className="h-4 w-4 shrink-0 text-[var(--accent-ember-strong)]" />
              <span>Nektar’s Hunt Board</span>
            </h2>
            <p className="xvi-num mt-1 text-xs text-[var(--accent-gold-strong)]">
              {totalDone} / {NOTORIOUS_MARKS.length} Marks Slain
            </p>
            <IlluminatedProgressRule
              value={totalDone}
              max={NOTORIOUS_MARKS.length}
              ariaLabel={`Notorious Marks completed: ${totalDone} of ${NOTORIOUS_MARKS.length}`}
              className="mt-2"
            />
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
                placeholder="Search mark, obelisk, Orichalcum…"
                aria-label="Filter Notorious Marks"
                className="xvi-control w-full py-2 pl-9 pr-3 text-sm"
              />
            </div>

            <div role="group" aria-label="Filter by Hunt Rank" className="space-y-1.5">
              <span className="block font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Rank
              </span>
              <div className="grid grid-cols-5 gap-1">
                <button
                  type="button"
                  aria-pressed={rankFilter === 'all'}
                  onClick={() => setRankFilter('all')}
                  className={`xvi-touch-target rounded-[1px] border px-1 py-1.5 font-mono text-[11px] font-medium ${
                    rankFilter === 'all'
                      ? 'xvi-btn-active'
                      : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                  }`}
                >
                  All
                </button>
                {RANKS.map((rank) => (
                  <button
                    key={rank}
                    type="button"
                    aria-pressed={rankFilter === rank}
                    onClick={() => setRankFilter(rank)}
                    className={`xvi-touch-target rounded-[1px] border px-1 py-1.5 font-mono text-[11px] font-medium tabular-nums ${
                      rankFilter === rank
                        ? 'xvi-btn-active'
                        : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {rank}({rankCounts[rank]})
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="hunts-realm-select"
                className="mb-1 block font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
              >
                Realm
              </label>
              <select
                id="hunts-realm-select"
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

            <div className="space-y-1.5">
              <button
                type="button"
                aria-pressed={craftingOnly}
                onClick={() => setCraftingOnly((prev) => !prev)}
                className={`xvi-touch-target flex w-full items-center justify-center rounded-[2px] border px-3 py-2 text-xs font-semibold ${
                  craftingOnly
                    ? 'xvi-badge-gold'
                    : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                }`}
              >
                {craftingOnly ? 'Showing Crafting-Critical Drops' : 'Crafting-Critical Drops Only'}
              </button>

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
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-3">
              <ScopeFilterBar
                activeScopes={activeScopes}
                onToggleScope={toggleScope}
                onResetScopes={() => updatePreferences({ activeScopes: [...ALL_SCOPES] })}
                compact
                caption="Crafting-critical material marks and their combat tactics always remain visible."
              />
            </div>
          </div>
        </div>
      </aside>

      {/* RIGHT HUNT FOLIO */}
      <div className="min-w-0 space-y-5">
        {/* ALWAYS-VISIBLE Crafting Trap & Base Gil Note */}
        <section
          aria-label="Hunt Board crafting material guard"
          className="callout-gold flex items-start gap-2.5 p-4 text-sm leading-relaxed text-[var(--text-primary)]"
        >
          <WaxSealAlertIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-gold-strong)]" />
          <div className="space-y-1">
            <p className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
              Crafting-Material Guard &amp; Unbuffed Base Gil
            </p>
            <p>
              <strong>NEVER SELL</strong> unique Hunt drops: <strong>Darksteel</strong> (Thanatos
              &amp; Prince of Death — strictly 2/run), <strong>Primitive Battlehorn</strong>{' '}
              (Gobermouch — 1/run), <strong>Electrum</strong> (Severian — 1/run), or{' '}
              <strong>Orichalcum</strong> (S-Rank Marks Atlas, Svarog, Gorgimera, Behemoth King).
              Rewards show Action/Story Base EXP, AP, and unbuffed Base Gil (before The Golden
              Testament’s +35% ring). In <strong>Final Fantasy Mode</strong>, Notorious Marks award{' '}
              <strong>AP ×2</strong>, <strong>Gil ×3</strong> (unlike story bosses at Gil ×2),
              sharply scaled EXP, and <strong>Flawless</strong> rare materials.
            </p>
          </div>
        </section>

        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>
            Showing {filteredMarks.length} of {NOTORIOUS_MARKS.length} Notorious Marks
          </span>
          <span>Zero elemental weaknesses — focus Will Gauge breaks &amp; counters</span>
        </div>

        {filteredMarks.length === 0 ? (
          <div className="xvi-grimoire p-6 text-center text-sm text-[var(--text-secondary)]">
            No Notorious Marks match your current filters.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredMarks.map((mark) => {
              const done = isChecked(mark.id);
              const rankBadgeClass =
                mark.rank === 'S'
                  ? 'xvi-badge-ember'
                  : mark.rank === 'A'
                    ? 'xvi-badge-gold'
                    : mark.rank === 'B'
                      ? 'xvi-badge-aether'
                      : 'xvi-badge-neutral';

              return (
                <article
                  key={mark.id}
                  id={mark.id}
                  tabIndex={-1}
                  className={`xvi-grimoire p-3.5 sm:p-4 ${
                    highlightedAnchorId === mark.id ? 'xvi-target-highlight' : ''
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <XviCheckbox
                      checked={done}
                      onChange={() => toggleChecked(mark.id)}
                      ariaLabel={`Mark Notorious Mark slain: Rank ${mark.rank} ${mark.name}`}
                    />
                    <div className="min-w-0 flex-1 pt-1.5 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`xvi-num px-2 py-0.5 text-[11px] uppercase tracking-wider ${rankBadgeClass}`}
                        >
                          Rank {mark.rank}
                        </span>
                        <h3
                          className={`font-grimoire text-xl font-bold leading-snug ${
                            done
                              ? 'text-[var(--text-muted)] line-through'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          <span className="xvi-num mr-1 text-sm text-[var(--accent-gold-strong)]">
                            #{String(mark.number).padStart(2, '0')}
                          </span>
                          {mark.name}
                        </h3>
                        {mark.billTitle && (
                          <span className="text-xs italic text-[var(--text-muted)]">
                            “{mark.billTitle}”
                          </span>
                        )}
                        {mark.craftingCritical && (
                          <span className="xvi-badge-ember rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                            Hold Mat
                          </span>
                        )}
                      </div>
                      <HuntEntryBody mark={mark} />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <ScratchpadBox
          noteKey="hunts-notes"
          label="Hunt Board Marginal Notes"
          placeholder="Note S-Rank loadouts, obelisk routes, or Darksteel / Orichalcum drops remaining…"
        />
      </div>
    </div>
  );
}

export default HuntBoardView;
