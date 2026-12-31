import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Archive,
  Cloud,
  CloudAlert,
  Eye,
  EyeOff,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { IlluminatedProgressRule } from './components/svg/IlluminatedProgressRule';
import { GameEmblem } from './components/ui/GameEmblem';
import {
  ActiveTimeLoreTomeIcon,
  BestiaryEikonCrestIcon,
  BlackthorneAnvilSwordIcon,
  ChronolithObeliskIcon,
  HuntBoardSkullSealIcon,
  RosarianQuestShieldIcon,
  ValistheaCompassIcon,
  ValistheaKnotGlyph,
  WallOfMemoriesCrestIcon,
  type GameIconProps,
} from './components/ui/GameIcons';
import { lockBodyScroll, ModalShell } from './components/ui/ModalShell';
import { PlaystyleSelector } from './components/ui/PlaystyleSelector';
import { ModalErrorBoundary, ViewBoundary } from './components/ui/ViewBoundary';
import type { NavigationRequest } from './components/ui/tabListNav';
import { CodexHubView } from './components/views/CodexHubView';
import { getProgressSummary } from './data/progressIds';
import { useGuideProgress } from './hooks/useGuideProgress';
import type { ActiveView, GuidePreferences, SearchResultItem } from './types/guide';

// Lazy non-hub views & heavy overlays — keeps catalog maps & search index outside the landing graph.
const StoryWalkthroughView = lazy(
  () => import('./components/views/StoryWalkthroughView'),
);
const SideQuestsView = lazy(() => import('./components/views/SideQuestsView'));
const HuntBoardView = lazy(() => import('./components/views/HuntBoardView'));
const ChronolithsKairosView = lazy(
  () => import('./components/views/ChronolithsKairosView'),
);
const WallAndRollsView = lazy(() => import('./components/views/WallAndRollsView'));
const BestiaryEikonsView = lazy(
  () => import('./components/views/BestiaryEikonsView'),
);
const ForgeGearNgPlusView = lazy(
  () => import('./components/views/ForgeGearNgPlusView'),
);

const CommandPalette = lazy(() => import('./components/ui/CommandPalette'));
const AuthSyncModal = lazy(() => import('./components/ui/AuthSyncModal'));
const BackupModal = lazy(() => import('./components/ui/BackupModal'));
const SyncConflictModal = lazy(() => import('./components/ui/SyncConflictModal'));

type UserOverlay = null | 'search' | 'auth' | 'backup' | 'drawer';

const NAV_TABS: readonly {
  id: ActiveView;
  label: string;
  sectionName: string;
  Icon: React.ComponentType<GameIconProps>;
}[] = [
  { id: 'hub', label: 'Codex', sectionName: 'Thousand Tomes Codex', Icon: ActiveTimeLoreTomeIcon },
  { id: 'story', label: 'Walkthrough', sectionName: 'Story Walkthrough', Icon: ValistheaCompassIcon },
  { id: 'quests', label: 'Quests', sectionName: 'Side Quests', Icon: RosarianQuestShieldIcon },
  { id: 'hunts', label: 'Hunts', sectionName: 'Hunt Board', Icon: HuntBoardSkullSealIcon },
  {
    id: 'trials',
    label: 'Trials & Endgame',
    sectionName: 'Trials & Endgame',
    Icon: ChronolithObeliskIcon,
  },
  {
    id: 'collectibles',
    label: 'Wall & Rolls',
    sectionName: 'Wall of Memories & Rolls',
    Icon: WallOfMemoriesCrestIcon,
  },
  {
    id: 'bestiary',
    label: 'Bestiary & Eikons',
    sectionName: 'Bestiary & Eikons',
    Icon: BestiaryEikonCrestIcon,
  },
  {
    id: 'forge-trophies',
    label: 'Forge & Trophies',
    sectionName: 'Forge, Gear & Trophies',
    Icon: BlackthorneAnvilSwordIcon,
  },
];

function getCompactSyncLabel(status: string, signedIn: boolean): string {
  switch (status) {
    case 'conflict':
      return 'Conflict';
    case 'saving':
      return 'Saving…';
    case 'loading-cloud':
      return 'Syncing…';
    case 'saved':
      return 'Synced';
    case 'error':
      return 'Sync Paused';
    default:
      return signedIn ? 'Cloud' : 'Sync';
  }
}

function ModalLoadingFallback({
  title,
  onClose,
  closeDisabled = false,
}: {
  title: string;
  onClose: () => void;
  closeDisabled?: boolean;
}) {
  return (
    <ModalShell
      open={true}
      onClose={onClose}
      closeDisabled={closeDisabled}
      title={title}
      maxWidthClass="max-w-md"
    >
      <div className="py-6 text-center text-sm text-[var(--text-secondary)]">
        Opening {title}…
      </div>
    </ModalShell>
  );
}

function ViewLoadingFallback({ sectionName }: { sectionName: string }) {
  return (
    <section
      aria-busy="true"
      className="xvi-grimoire p-8 text-center text-sm text-[var(--text-secondary)]"
    >
      Opening {sectionName}…
    </section>
  );
}

export default function App() {
  const {
    state,
    playstyle,
    user,
    syncStatus,
    conflict,
    isChecked,
    setSpoilerSafe,
    setTheme,
    setPlaystyle,
    setActiveAct,
    updatePreferences,
    signOut,
  } = useGuideProgress();

  const [activeView, setActiveView] = useState<ActiveView>('hub');
  const [userOverlay, setUserOverlay] = useState<UserOverlay>(null);
  const [navigationRequest, setNavigationRequest] = useState<NavigationRequest | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const navNonceRef = useRef(0);
  const overlayReturnFocusRef = useRef<HTMLElement | null>(null);
  const skipNextFocusRestoreRef = useRef(false);
  const hadOverlayRef = useRef(false);
  const drawerPanelRef = useRef<HTMLDivElement | null>(null);

  const spoilerSafe = state.preferences.spoilerSafe;
  const isDark = state.preferences.theme !== 'light';

  const summary = useMemo(
    () => getProgressSummary(state.checked, state.preferences.platform, playstyle),
    [state.checked, state.preferences.platform, playstyle],
  );

  const playstyleShortLabel =
    playstyle === 'story' ? 'Story' : playstyle === 'platinum' ? 'Platinum' : 'True 100%';

  // Strict single active overlay: sync conflict preempts all user overlays
  const effectiveOverlay: UserOverlay | 'conflict' = conflict ? 'conflict' : userOverlay;

  useEffect(() => {
    if (conflict && userOverlay !== null) {
      setUserOverlay(null);
    }
  }, [conflict, userOverlay]);

  const openOverlay = useCallback(
    (next: Exclude<UserOverlay, null>) => {
      if (conflict) return;
      if (userOverlay === null) {
        overlayReturnFocusRef.current =
          document.activeElement instanceof HTMLElement ? document.activeElement : null;
      }
      skipNextFocusRestoreRef.current = false;
      setUserOverlay(next);
    },
    [conflict, userOverlay],
  );

  const closeOverlay = useCallback((options?: { skipFocusRestore?: boolean }) => {
    skipNextFocusRestoreRef.current = Boolean(options?.skipFocusRestore);
    setUserOverlay(null);
  }, []);

  // Reliable focus restore whenever any overlay (including failed lazy chunks or drawer) closes
  useEffect(() => {
    if (effectiveOverlay !== null) {
      hadOverlayRef.current = true;
      return;
    }
    if (hadOverlayRef.current) {
      hadOverlayRef.current = false;
      const shouldSkip = skipNextFocusRestoreRef.current;
      skipNextFocusRestoreRef.current = false;
      const target = overlayReturnFocusRef.current;
      overlayReturnFocusRef.current = null;
      if (!shouldSkip && target && target.isConnected) {
        window.requestAnimationFrame(() => {
          if (target.isConnected) target.focus();
        });
      }
    }
  }, [effectiveOverlay]);

  // Global Ctrl+K / Cmd+K shortcut for Search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (conflict) return;
        if (userOverlay === 'search') {
          closeOverlay();
        } else {
          openOverlay('search');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [conflict, userOverlay, openOverlay, closeOverlay]);

  // Drawer keyboard Escape, Tab focus trap, lg+ resize close, & ref-counted body scroll lock
  useEffect(() => {
    if (effectiveOverlay !== 'drawer') return;
    const desktopMq =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(min-width: 1024px)')
        : null;
    if (desktopMq?.matches) {
      closeOverlay();
      return;
    }

    const releaseScrollLock = lockBodyScroll();
    const panel = drawerPanelRef.current;
    const selector =
      'button:not([disabled]), input[type="radio"]:checked, a[href], [tabindex]:not([tabindex="-1"])';
    if (panel) {
      const initial = panel.querySelector<HTMLElement>(selector);
      (initial ?? panel).focus();
    }

    const onDesktopChange = (e: MediaQueryListEvent) => {
      if (e.matches) closeOverlay();
    };
    desktopMq?.addEventListener('change', onDesktopChange);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeOverlay();
        return;
      }
      if (e.key !== 'Tab' || !panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(selector)).filter(
        (el) => el.getClientRects().length > 0,
      );
      if (items.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const active = document.activeElement;
      if (!(active instanceof HTMLElement) || !panel.contains(active) || active === panel) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      desktopMq?.removeEventListener('change', onDesktopChange);
      window.removeEventListener('keydown', onKeyDown);
      releaseScrollLock();
    };
  }, [effectiveOverlay, closeOverlay]);

  const handleSelectView = useCallback((view: ActiveView) => {
    setActiveView(view);
    setUserOverlay((prev) => (prev === 'drawer' ? null : prev));
    window.scrollTo({ top: 0 });
  }, []);

  const handleOpenStory = useCallback(
    (act: number, stepId?: string) => {
      setActiveAct(act);
      setActiveView('story');
      setUserOverlay(null);
      navNonceRef.current += 1;
      setNavigationRequest({
        view: 'story',
        act,
        anchorId: stepId ?? `act-${act}`,
        nonce: navNonceRef.current,
      });
    },
    [setActiveAct],
  );

  // Intentional filter & focus adjustment on Global Search selection
  const handleSearchSelect = useCallback(
    (item: SearchResultItem) => {
      const currentScopes = state.preferences.activeScopes;
      const itemHiddenByScope =
        item.tags.length > 0 && !item.tags.some((t) => currentScopes.includes(t));
      const itemHiddenByCompleted =
        Boolean(item.targetAnchorId) &&
        state.preferences.hideCompleted &&
        isChecked(item.targetAnchorId!);

      const prefPatch: Partial<GuidePreferences> = {};
      const adjustments: string[] = [];

      if (itemHiddenByScope) {
        prefPatch.activeScopes = Array.from(new Set([...currentScopes, ...item.tags]));
        adjustments.push('expanded scope filter');
      }
      if (itemHiddenByCompleted) {
        prefPatch.hideCompleted = false;
        adjustments.push('revealed completed entries');
      }
      if (item.targetAct !== undefined) {
        prefPatch.activeAct = item.targetAct;
      }
      if (Object.keys(prefPatch).length > 0) {
        updatePreferences(prefPatch);
      }

      setActiveView(item.targetView);
      navNonceRef.current += 1;
      setNavigationRequest({
        view: item.targetView,
        act: item.targetAct,
        anchorId: item.targetAnchorId,
        nonce: navNonceRef.current,
      });

      setLiveAnnouncement(
        adjustments.length > 0
          ? `Navigated to ${item.title} (${adjustments.join(' and ')}).`
          : `Navigated to ${item.title}.`,
      );
    },
    [state.preferences, isChecked, updatePreferences],
  );

  const handleNavigationConsumed = useCallback((nonce: number) => {
    setNavigationRequest((prev) => (prev && prev.nonce === nonce ? null : prev));
  }, []);

  const handleNavigateToTarget = useCallback(
    (view: ActiveView, anchorId: string) => {
      setActiveView(view);
      setUserOverlay(null);
      navNonceRef.current += 1;
      setNavigationRequest({
        view,
        anchorId,
        nonce: navNonceRef.current,
      });
      setLiveAnnouncement('Navigated to linked encyclopedia entry.');
    },
    [],
  );

  const activeTabMeta = NAV_TABS.find((t) => t.id === activeView) ?? NAV_TABS[0]!;
  const syncLabel = getCompactSyncLabel(syncStatus, Boolean(user));
  const hasSyncAlert = syncStatus === 'conflict' || syncStatus === 'error';

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-[2px] focus:bg-[var(--accent-gold)] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[var(--accent-gold-ink)]"
      >
        Skip to guide content
      </a>

      {/* =================================================================
          NARROW STICKY HERALDIC MASTHEAD (60px)
          Single visible accessible main heading at ALL widths.
         ================================================================= */}
      <header className="xvi-masthead sticky top-0 z-30">
        <div className="mx-auto flex h-[60px] max-w-7xl items-center justify-between gap-2 px-3 sm:px-5">
          {/* Hub Back-Link + Crest + Single Visible Accessible H1 */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <a
              href="https://appl3tree.github.io/FF-Guides/"
              className="xvi-hub-link hidden min-h-11 shrink-0 px-3 text-[11px] sm:inline-flex"
            >
              <span aria-hidden="true">←</span>{' '}
              <span>All Guides</span>
            </a>
            <span
              aria-hidden="true"
              className="hidden h-7 w-px shrink-0 bg-[var(--border-gilded)] opacity-50 sm:block"
            />
            <button
              type="button"
              onClick={() => handleSelectView('hub')}
              aria-label="Return to Thousand Tomes Codex Hub"
              className="xvi-touch-target inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] hover:bg-[var(--bg-elevated)]"
            >
              <GameEmblem variant="crest" size={38} />
            </button>
            <h1
              id="xvi-masthead-title"
              className="truncate font-crest text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--text-primary)] sm:text-sm lg:text-[15px]"
            >
              <span className="md:hidden">FFXVI</span>
              <span className="hidden md:inline">Final Fantasy XVI</span>
              <span className="hidden text-[var(--accent-gold-strong)] xl:inline">
                {' '}
                ❖ Thousand Tomes
              </span>
            </h1>
          </div>

          {/* Compact Reachable Masthead Controls (all >= 44px touch targets) */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {activeView !== 'hub' && (
              <div className="hidden xl:block">
                <PlaystyleSelector
                  value={playstyle}
                  onChange={setPlaystyle}
                  compact
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => openOverlay('search')}
              aria-label="Search guide (Ctrl+K)"
              className="xvi-btn-ghost xvi-touch-target inline-flex h-11 items-center gap-2 px-2.5 text-xs font-semibold sm:px-3"
            >
              <Search className="h-4 w-4 text-[var(--accent-gold-strong)]" aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded-[1px] border border-[var(--border-control)] bg-[var(--bg-inset)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-muted)] lg:inline">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={spoilerSafe}
              aria-label="Spoiler-Safe mode"
              onClick={() => setSpoilerSafe(!spoilerSafe)}
              className={`xvi-touch-target hidden h-11 items-center gap-1.5 rounded-[2px] border px-2.5 text-xs font-semibold transition-colors lg:inline-flex ${
                spoilerSafe
                  ? 'xvi-badge-emerald'
                  : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
              }`}
            >
              {spoilerSafe ? (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Spoiler-Safe: {spoilerSafe ? 'On' : 'Off'}</span>
            </button>

            <button
              type="button"
              onClick={() => openOverlay('auth')}
              aria-label="Save and Cloud Sync"
              className={`xvi-touch-target inline-flex h-11 items-center gap-1.5 rounded-[2px] border px-2.5 text-xs font-semibold transition-colors sm:px-3 ${
                hasSyncAlert
                  ? 'xvi-badge-ember'
                  : 'xvi-btn-ghost'
              }`}
            >
              {hasSyncAlert ? (
                <CloudAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Cloud
                  className="h-4 w-4 shrink-0 text-[var(--accent-gold-strong)]"
                  aria-hidden="true"
                />
              )}
              <span className="hidden sm:inline">{syncLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => openOverlay('backup')}
              aria-label="Backup and Restore progress"
              className="xvi-btn-ghost xvi-touch-target hidden h-11 items-center gap-1.5 px-2.5 text-xs font-semibold lg:inline-flex"
            >
              <Archive
                className="h-3.5 w-3.5 text-[var(--accent-gold-strong)]"
                aria-hidden="true"
              />
              <span className="hidden xl:inline">Backup</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              aria-label={
                isDark
                  ? 'Switch to Illuminated Parchment light theme'
                  : 'Switch to Obsidian Grimoire dark theme'
              }
              className="xvi-btn-ghost xvi-touch-target inline-flex h-11 items-center gap-1.5 px-2.5 text-xs font-semibold"
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-[var(--accent-gold-strong)]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--accent-gold-strong)]" aria-hidden="true" />
              )}
              <span className="hidden xl:inline">{isDark ? 'Parchment' : 'Obsidian'}</span>
            </button>

            <button
              type="button"
              onClick={() => openOverlay('drawer')}
              aria-label="Open Tomes navigation drawer"
              aria-expanded={effectiveOverlay === 'drawer'}
              aria-controls="xvi-tomes-drawer"
              className="xvi-btn-ghost xvi-touch-target inline-flex h-11 items-center gap-1.5 px-2.5 text-xs font-semibold lg:hidden"
            >
              <Menu className="h-4 w-4 text-[var(--accent-gold-strong)]" aria-hidden="true" />
              <span className="hidden sm:inline">Tomes</span>
            </button>
          </div>
        </div>

        {/* =================================================================
            OPEN HERALDIC HORIZONTAL TOP MENU BAR (lg+)
            Full-width authentic FFXVI borderless top navigation with tapered
            gold/crimson sword-point underline + glowing amber-gold medallion.
           ================================================================= */}
        <div className="xvi-open-nav-bar hidden lg:block">
          <div className="mx-auto max-w-7xl px-2.5 xl:px-5">
            <nav
              aria-label="Guide sections"
              className="flex min-w-0 max-w-full items-stretch justify-between gap-0.5 overflow-x-auto xl:gap-1"
            >
              {NAV_TABS.map((tab) => {
                const selected = activeView === tab.id;
                const TabIcon = tab.Icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={selected ? 'page' : undefined}
                    onClick={() => handleSelectView(tab.id)}
                    className={`xvi-open-nav-tab xvi-touch-target inline-flex shrink-0 items-center justify-center gap-1 px-1.5 py-2.5 font-crest text-[10.5px] font-bold uppercase tracking-[0.03em] xl:gap-1.5 xl:px-3 xl:text-[11px] xl:tracking-[0.07em] ${
                      selected ? 'xvi-open-nav-tab-active' : ''
                    }`}
                  >
                    {selected && (
                      <span aria-hidden="true" className="xvi-nav-medallion-pip shrink-0" />
                    )}
                    <TabIcon
                      className={`h-3.5 w-3.5 shrink-0 ${
                        selected
                          ? 'text-[var(--accent-gold-strong)]'
                          : 'text-[var(--text-muted)]'
                      }`}
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* SLIM COMPACT UTILITY STRIP (<lg) */}
        <div className="xvi-chapter-rail lg:hidden">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-1.5">
            <div className="flex min-w-0 items-center gap-2">
              <a
                href="https://appl3tree.github.io/FF-Guides/"
                className="xvi-hub-link inline-flex min-h-11 shrink-0 px-2.5 text-[11px] sm:hidden"
              >
                <span aria-hidden="true">←</span>{' '}
                <span>All Guides</span>
              </a>
              <span className="truncate font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                {activeView === 'hub' ? (
                  activeTabMeta.label
                ) : (
                  <>
                    <span className="hidden sm:inline">{activeTabMeta.label} · </span>
                    <span>{playstyleShortLabel} </span>
                    <span className="xvi-num">{summary.overallPercent}%</span>
                  </>
                )}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                role="switch"
                aria-checked={spoilerSafe}
                aria-label="Spoiler-Safe mode"
                onClick={() => setSpoilerSafe(!spoilerSafe)}
                className={`xvi-touch-target inline-flex items-center gap-1 rounded-[2px] border px-2.5 py-1 text-xs font-semibold ${
                  spoilerSafe
                    ? 'xvi-badge-emerald'
                    : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                }`}
              >
                {spoilerSafe ? (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{spoilerSafe ? 'Safe' : 'Spoilers'}</span>
              </button>
              <button
                type="button"
                onClick={() => openOverlay('backup')}
                aria-label="Backup and Restore progress"
                className="xvi-btn-ghost xvi-touch-target inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold"
              >
                <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Backup</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Polite status announcements for search/filter jumps */}
      <div className="sr-only" role="status" aria-live="polite">
        {liveAnnouncement}
      </div>

      {/* =================================================================
          MAIN READING CANVAS
         ================================================================= */}
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl flex-1 px-3 py-5 sm:px-5 sm:py-6"
      >
        <ViewBoundary key={activeView} sectionName={activeTabMeta.sectionName}>
          {activeView === 'hub' ? (
            <CodexHubView
              onNavigateView={handleSelectView}
              onOpenStory={handleOpenStory}
            />
          ) : (
            <Suspense fallback={<ViewLoadingFallback sectionName={activeTabMeta.sectionName} />}>
              {activeView === 'story' && (
                <StoryWalkthroughView
                  navigationRequest={navigationRequest}
                  onNavigationConsumed={handleNavigationConsumed}
                />
              )}
              {activeView === 'quests' && (
                <SideQuestsView
                  navigationRequest={navigationRequest}
                  onNavigationConsumed={handleNavigationConsumed}
                />
              )}
              {activeView === 'hunts' && (
                <HuntBoardView
                  navigationRequest={navigationRequest}
                  onNavigationConsumed={handleNavigationConsumed}
                />
              )}
              {activeView === 'trials' && (
                <ChronolithsKairosView
                  navigationRequest={navigationRequest}
                  onNavigationConsumed={handleNavigationConsumed}
                />
              )}
              {activeView === 'collectibles' && (
                <WallAndRollsView
                  navigationRequest={navigationRequest}
                  onNavigationConsumed={handleNavigationConsumed}
                />
              )}
              {activeView === 'bestiary' && (
                <BestiaryEikonsView
                  navigationRequest={navigationRequest}
                  onNavigationConsumed={handleNavigationConsumed}
                />
              )}
              {activeView === 'forge-trophies' && (
                <ForgeGearNgPlusView
                  navigationRequest={navigationRequest}
                  onNavigationConsumed={handleNavigationConsumed}
                  onNavigateToTarget={handleNavigateToTarget}
                />
              )}
            </Suspense>
          )}
        </ViewBoundary>
      </main>

      <footer className="mt-auto border-t border-[var(--border-gilded)] bg-[var(--bg-header)] py-4 text-xs text-[var(--text-muted)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 sm:px-5">
          <p className="inline-flex items-center gap-2 font-crest text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
            <ValistheaKnotGlyph className="h-3.5 w-6 shrink-0" />
            <span>Harpocrates’ Thousand Tomes · Final Fantasy XVI Complete Edition</span>
          </p>
          <p>
            Progress saves automatically on this device · Zero elemental weaknesses · Timely Rings
            100% trophy-safe
          </p>
        </div>
      </footer>

      {/* =================================================================
          SINGLE ACTIVE OVERLAY HOST
          Conflict > Search / Auth / Backup / Mobile Tomes Drawer
         ================================================================= */}
      {effectiveOverlay === 'drawer' && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[var(--scrim)] lg:hidden"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeOverlay();
          }}
        >
          <div
            id="xvi-tomes-drawer"
            ref={drawerPanelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Thousand Tomes navigation"
            tabIndex={-1}
            className="xvi-grimoire flex h-full w-full max-w-xs flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-gilded)] bg-[var(--bg-elevated)] px-4 py-3">
              <div className="flex items-center gap-2">
                <GameEmblem variant="compact" size={28} />
                <span className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Thousand Tomes
                </span>
              </div>
              <button
                type="button"
                onClick={() => closeOverlay()}
                aria-label="Close navigation drawer"
                className="xvi-btn-ghost xvi-touch-target inline-flex h-11 w-11 items-center justify-center"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <nav
              aria-label="Guide sections drawer"
              className="flex-1 overflow-y-auto p-3 space-y-1"
            >
              {NAV_TABS.map((tab) => {
                const selected = activeView === tab.id;
                const TabIcon = tab.Icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={selected ? 'page' : undefined}
                    onClick={() => handleSelectView(tab.id)}
                    className={`xvi-touch-target flex w-full items-center gap-2.5 rounded-[2px] border px-3.5 py-2.5 text-left font-crest text-xs font-bold uppercase tracking-wider ${
                      selected
                        ? 'xvi-menu-beam-active'
                        : 'border-transparent text-[var(--text-secondary)] hover:border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <TabIcon
                      className={`h-4 w-4 shrink-0 ${
                        selected ? 'text-[var(--seal-ink)]' : 'text-[var(--accent-gold-strong)]'
                      }`}
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs">
              <div className="space-y-1.5">
                <p className="font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                  Playstyle Mode
                </p>
                <PlaystyleSelector
                  value={playstyle}
                  onChange={setPlaystyle}
                  compact
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between font-semibold text-[var(--text-primary)]">
                  <span>{playstyleShortLabel} Progress</span>
                  <span className="xvi-num text-[var(--accent-gold-strong)]">
                    {summary.overallPercent}%
                  </span>
                </div>
                <IlluminatedProgressRule
                  value={summary.overallDone}
                  max={summary.overallTotal}
                  ariaLabel={`${playstyleShortLabel} completion: ${summary.overallPercent} percent`}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {effectiveOverlay === 'search' && (
        <ModalErrorBoundary
          title="Search Thousand Tomes"
          onClose={() => closeOverlay()}
        >
          <Suspense
            fallback={
              <ModalLoadingFallback
                title="Search Thousand Tomes"
                onClose={() => closeOverlay()}
              />
            }
          >
            <CommandPalette
              open={true}
              onClose={closeOverlay}
              onSelect={handleSearchSelect}
            />
          </Suspense>
        </ModalErrorBoundary>
      )}

      {effectiveOverlay === 'auth' && (
        <ModalErrorBoundary
          title="Save & Cloud Sync"
          onClose={() => closeOverlay()}
        >
          <Suspense
            fallback={
              <ModalLoadingFallback
                title="Save & Cloud Sync"
                onClose={() => closeOverlay()}
              />
            }
          >
            <AuthSyncModal open={true} onClose={() => closeOverlay()} />
          </Suspense>
        </ModalErrorBoundary>
      )}

      {effectiveOverlay === 'backup' && (
        <ModalErrorBoundary
          title="Backup & Restore Progress"
          onClose={() => closeOverlay()}
        >
          <Suspense
            fallback={
              <ModalLoadingFallback
                title="Backup & Restore Progress"
                onClose={() => closeOverlay()}
              />
            }
          >
            <BackupModal open={true} onClose={() => closeOverlay()} />
          </Suspense>
        </ModalErrorBoundary>
      )}

      {effectiveOverlay === 'conflict' && (
        <ModalErrorBoundary
          title="Choose How to Combine Your Progress"
          onClose={() => {}}
          closeDisabled={true}
          onEmergencySignOut={() => void signOut()}
        >
          <Suspense
            fallback={
              <ModalLoadingFallback
                title="Choose How to Combine Your Progress"
                onClose={() => {}}
                closeDisabled={true}
              />
            }
          >
            <SyncConflictModal />
          </Suspense>
        </ModalErrorBoundary>
      )}
    </div>
  );
}
