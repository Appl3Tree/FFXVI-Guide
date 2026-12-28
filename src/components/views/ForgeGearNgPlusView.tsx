import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  Eye,
  EyeOff,
  Hammer,
  Search,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import {
  FFXVI_ACHIEVEMENTS,
  FFXVI_GEAR,
  LIMITED_MATERIALS_AND_SHOPS,
  NG_PLUS_CARRYOVER_GUIDE,
  PLATFORM_EDITION_MATRIX,
} from '../../data/forgeAndTrophies';
import { FULL_INVENTORY } from '../../data/fullInventory';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { ALL_SCOPES } from '../../lib/storage';
import type { AchievementEntry, InventoryCategory } from '../../types/guide';
import { WeaponForgeTreeSvg } from '../svg/WeaponForgeTreeSvg';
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
import { AchievementEntryBody, GearEntryBody } from './entryBodies';

interface ForgeGearNgPlusViewProps {
  navigationRequest: NavigationRequest | null;
  onNavigationConsumed: (nonce: number) => void;
}

type ForgeTab =
  | 'weapons'
  | 'armor-accessories'
  | 'materials-shops'
  | 'full-inventory'
  | 'trophies';
const FORGE_TAB_IDS: readonly ForgeTab[] = [
  'weapons',
  'armor-accessories',
  'materials-shops',
  'full-inventory',
  'trophies',
];
const GRADES: readonly AchievementEntry['grade'][] = [
  'Platinum',
  'Gold',
  'Silver',
  'Bronze',
];
const INVENTORY_CATEGORIES: readonly InventoryCategory[] = [
  'Weapon',
  'Belt',
  'Vambraces',
  'Accessory',
  'Consumable',
  'Material',
];
const INV_PAGE_SIZE = 40;

const INVENTORY_CATEGORY_COUNTS: Record<InventoryCategory, number> = {
  Weapon: FULL_INVENTORY.filter((i) => i.category === 'Weapon').length,
  Belt: FULL_INVENTORY.filter((i) => i.category === 'Belt').length,
  Vambraces: FULL_INVENTORY.filter((i) => i.category === 'Vambraces').length,
  Accessory: FULL_INVENTORY.filter((i) => i.category === 'Accessory').length,
  Consumable: FULL_INVENTORY.filter((i) => i.category === 'Consumable').length,
  Material: FULL_INVENTORY.filter((i) => i.category === 'Material').length,
};

const ARMOR_SLOT_COUNTS = new Map<string, number>();
for (const g of FFXVI_GEAR) {
  if (g.slot !== 'Weapon') {
    ARMOR_SLOT_COUNTS.set(g.slot, (ARMOR_SLOT_COUNTS.get(g.slot) ?? 0) + 1);
  }
}

const MATERIAL_KIND_COUNTS = new Map<string, number>();
for (const m of LIMITED_MATERIALS_AND_SHOPS) {
  MATERIAL_KIND_COUNTS.set(m.kind, (MATERIAL_KIND_COUNTS.get(m.kind) ?? 0) + 1);
}

const TROPHY_PACK_COUNTS = new Map<string, number>();
const TROPHY_GRADE_COUNTS = new Map<AchievementEntry['grade'], number>();
for (const a of FFXVI_ACHIEVEMENTS) {
  TROPHY_PACK_COUNTS.set(a.pack, (TROPHY_PACK_COUNTS.get(a.pack) ?? 0) + 1);
  TROPHY_GRADE_COUNTS.set(a.grade, (TROPHY_GRADE_COUNTS.get(a.grade) ?? 0) + 1);
}

export function ForgeGearNgPlusView({
  navigationRequest,
  onNavigationConsumed,
}: ForgeGearNgPlusViewProps) {
  const {
    state,
    isChecked,
    toggleChecked,
    setHideCompleted,
    toggleScope,
    updatePreferences,
  } = useGuideProgress();

  const [activeTab, setActiveTab] = useState<ForgeTab>('weapons');
  const [query, setQuery] = useState('');
  const [trapsOnly, setTrapsOnly] = useState(false);
  const [slotFilter, setSlotFilter] = useState<string>('all');
  const [materialKind, setMaterialKind] = useState<string>('all');
  const [packFilter, setPackFilter] = useState<string>('all');
  const [gradeFilter, setGradeFilter] = useState<'all' | AchievementEntry['grade']>('all');
  const [ffModeOnly, setFfModeOnly] = useState(false);
  const [invCategory, setInvCategory] = useState<'all' | InventoryCategory>('all');
  const [invVisibleCount, setInvVisibleCount] = useState(INV_PAGE_SIZE);
  const [highlightedAnchorId, setHighlightedAnchorId] = useState<string | null>(null);

  const spoilerSafe = state.preferences.spoilerSafe;
  const hideCompleted = state.preferences.hideCompleted;
  const activeScopes = state.preferences.activeScopes;
  const activePlatform = state.preferences.platform;

  const inventorySearchIndex = useMemo(
    () =>
      FULL_INVENTORY.map((item) => ({
        item,
        hay: cleanDisplayText(
          `${item.name} ${item.category} ${item.baseStatsOrEffect} ${item.ffModeStatsOrEffect ?? ''} ${item.buySell ?? ''} ${item.source} ${item.notes ?? ''}`,
          spoilerSafe,
        ).toLowerCase(),
      })),
    [spoilerSafe],
  );

  const weapons = useMemo(
    () => FFXVI_GEAR.filter((g) => g.slot === 'Weapon'),
    [],
  );
  const armorAndAccessories = useMemo(
    () => FFXVI_GEAR.filter((g) => g.slot !== 'Weapon'),
    [],
  );
  const nonWeaponSlots = useMemo(
    () => Array.from(new Set(armorAndAccessories.map((g) => g.slot))),
    [armorAndAccessories],
  );
  const materialKinds = useMemo(
    () => Array.from(new Set(LIMITED_MATERIALS_AND_SHOPS.map((m) => m.kind))),
    [],
  );
  const trophyPacks = useMemo(
    () => Array.from(new Set(FFXVI_ACHIEVEMENTS.map((a) => a.pack))),
    [],
  );
  const trophiesDone = useMemo(
    () => FFXVI_ACHIEVEMENTS.reduce((sum, a) => sum + (isChecked(a.id) ? 1 : 0), 0),
    [isChecked],
  );

  // Route every forge-trophies search target (including forthcoming inventory IDs)
  useEffect(() => {
    if (!navigationRequest || navigationRequest.view !== 'forge-trophies') return;
    const anchorId = navigationRequest.anchorId;
    if (!anchorId) {
      onNavigationConsumed(navigationRequest.nonce);
      return undefined;
    }

    let targetTab: ForgeTab = 'weapons';
    const foundGear = FFXVI_GEAR.find((g) => g.id === anchorId);
    if (foundGear) {
      targetTab = foundGear.slot === 'Weapon' ? 'weapons' : 'armor-accessories';
    } else if (
      anchorId === 'ng-plus' ||
      LIMITED_MATERIALS_AND_SHOPS.some((m) => m.id === anchorId) ||
      anchorId.startsWith('mat-') ||
      anchorId.startsWith('shop-')
    ) {
      targetTab = 'materials-shops';
    } else if (
      FFXVI_ACHIEVEMENTS.some((a) => a.id === anchorId) ||
      anchorId.startsWith('ach-')
    ) {
      targetTab = 'trophies';
    } else if (anchorId.startsWith('inv-') || anchorId.startsWith('item-')) {
      targetTab = 'full-inventory';
    }

    setQuery('');
    setTrapsOnly(false);
    setSlotFilter('all');
    setMaterialKind('all');
    setPackFilter('all');
    setGradeFilter('all');
    setFfModeOnly(false);
    setInvCategory('all');
    setHighlightedAnchorId(anchorId);

    if (targetTab === 'full-inventory') {
      const targetIdx = FULL_INVENTORY.findIndex((entry) => entry.id === anchorId);
      const neededCount =
        targetIdx >= 0
          ? Math.ceil((targetIdx + 1) / INV_PAGE_SIZE) * INV_PAGE_SIZE
          : INV_PAGE_SIZE;
      if (activeTab !== 'full-inventory') {
        setInvVisibleCount((prev) => Math.max(prev, neededCount));
        setActiveTab('full-inventory');
        return undefined;
      }
      if (neededCount > invVisibleCount) {
        setInvVisibleCount(neededCount);
        return undefined;
      }
    } else if (activeTab !== targetTab) {
      setActiveTab(targetTab);
      return undefined;
    }

    return scheduleAnchorFocus(
      anchorId,
      () => onNavigationConsumed(navigationRequest.nonce),
      { fallbackId: `forge-panel-${targetTab}` },
    );
  }, [navigationRequest, activeTab, invVisibleCount, onNavigationConsumed]);

  const filteredWeapons = useMemo(() => {
    const q = query.trim().toLowerCase();
    return weapons.filter((g) => {
      if (g.id === highlightedAnchorId) return true;
      // Never hide crafting/sell-trap weapons under scope filters
      if (!g.craftTrapWarning && !matchesScope(g.tags, activeScopes)) return false;
      if (trapsOnly && !g.craftTrapWarning) return false;
      if (q) {
        const hay = cleanDisplayText(
          `${g.name} ${g.baseStats} ${g.ngPlusStats ?? ''} ${g.source} ${g.notes} ${g.craftTrapWarning ?? ''}`,
          spoilerSafe,
        ).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [weapons, query, trapsOnly, activeScopes, highlightedAnchorId, spoilerSafe]);

  const filteredArmor = useMemo(() => {
    const q = query.trim().toLowerCase();
    return armorAndAccessories.filter((g) => {
      if (g.id === highlightedAnchorId) return true;
      // Never hide crafting/sell-trap armor or accessories under scope filters
      if (!g.craftTrapWarning && !matchesScope(g.tags, activeScopes)) return false;
      if (slotFilter !== 'all' && g.slot !== slotFilter) return false;
      if (trapsOnly && !g.craftTrapWarning) return false;
      if (q) {
        const hay = cleanDisplayText(
          `${g.name} ${g.slot} ${g.baseStats} ${g.ngPlusStats ?? ''} ${g.source} ${g.notes} ${g.craftTrapWarning ?? ''}`,
          spoilerSafe,
        ).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [armorAndAccessories, query, slotFilter, trapsOnly, activeScopes, highlightedAnchorId, spoilerSafe]);

  const filteredMaterials = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LIMITED_MATERIALS_AND_SHOPS.filter((m) => {
      if (m.id === highlightedAnchorId) return true;
      // Never hide Limited Material sell-trap entries under scope filters
      if (m.kind !== 'Limited Material' && !matchesScope(m.tags, activeScopes)) return false;
      if (materialKind !== 'all' && m.kind !== materialKind) return false;
      if (q) {
        const hay = cleanDisplayText(
          `${m.name} ${m.kind} ${m.supplyOrRealm} ${m.sourcesOrStock} ${m.warningOrTip}`,
          spoilerSafe,
        ).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, materialKind, activeScopes, highlightedAnchorId, spoilerSafe]);

  const filteredInventory = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inventorySearchIndex
      .filter(({ item, hay }) => {
        if (item.id === highlightedAnchorId) return true;
        if (!matchesScope(item.tags, activeScopes)) return false;
        if (invCategory !== 'all' && item.category !== invCategory) return false;
        if (q && !hay.includes(q)) return false;
        return true;
      })
      .map(({ item }) => item);
  }, [inventorySearchIndex, query, invCategory, activeScopes, highlightedAnchorId]);

  const visibleInventory = useMemo(
    () => filteredInventory.slice(0, invVisibleCount),
    [filteredInventory, invVisibleCount],
  );

  const filteredTrophies = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FFXVI_ACHIEVEMENTS.filter((a) => {
      if (a.id === highlightedAnchorId) return true;
      if (!a.missable && !matchesScope(a.tags, activeScopes)) return false;
      if (hideCompleted && isChecked(a.id)) return false;
      if (packFilter !== 'all' && a.pack !== packFilter) return false;
      if (gradeFilter !== 'all' && a.grade !== gradeFilter) return false;
      if (ffModeOnly && !a.ffModeRequired) return false;
      if (q) {
        const conditionText = spoilerSafe
          ? a.conditionSafe
          : `${a.conditionSafe} ${a.conditionReal ?? ''}`;
        const hay = cleanDisplayText(
          `${a.name} ${a.pack} ${a.grade} ${conditionText} ${a.guideTip}`,
          spoilerSafe,
        ).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    query,
    packFilter,
    gradeFilter,
    ffModeOnly,
    activeScopes,
    hideCompleted,
    isChecked,
    highlightedAnchorId,
    spoilerSafe,
  ]);

  const tabs: readonly { id: ForgeTab; label: string }[] = [
    { id: 'weapons', label: `Weapons (${weapons.length})` },
    { id: 'armor-accessories', label: `Armor & Accessories (${armorAndAccessories.length})` },
    { id: 'materials-shops', label: `Materials, Shops & NG+ (${LIMITED_MATERIALS_AND_SHOPS.length})` },
    { id: 'full-inventory', label: `Complete Inventory (${FULL_INVENTORY.length})` },
    { id: 'trophies', label: `Trophies / Achievements (${FFXVI_ACHIEVEMENTS.length})` },
  ];

  return (
    <div className="space-y-5">
      <header className="xvi-grimoire xvi-ember-rule space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-grimoire text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              Blackthorne’s Forge, Relics, NG+ &amp; Trophies
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Ultimate weapon lineage, Fallen Bits &amp; Reflections, limited material budgets,
              NG+ carryover, and all {FFXVI_ACHIEVEMENTS.length} unified Trophies / Achievements
            </p>
          </div>
          <span className="xvi-badge-gold rounded-[2px] px-2 py-0.5 font-crest text-xs font-bold tabular-nums">
            Trophies: {trophiesDone}/{FFXVI_ACHIEVEMENTS.length}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Forge and Trophies encyclopedia tabs"
          onKeyDown={(e) =>
            handleTabListKeyDown(e, FORGE_TAB_IDS, activeTab, setActiveTab, 'forge')
          }
          className="flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-3"
        >
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`forge-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`forge-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                className={`xvi-touch-target rounded-[2px] border px-3 py-2 text-xs font-semibold transition-colors ${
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

      {/* TAB 1: WEAPONS */}
      {activeTab === 'weapons' && (
        <div
          id="forge-panel-weapons"
          role="tabpanel"
          aria-labelledby="forge-tab-weapons"
          tabIndex={-1}
          className="space-y-4"
        >
          <details className="xvi-disclosure">
            <summary className="flex items-center justify-between gap-2 px-4 py-3 font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
              <span className="inline-flex items-center gap-2">
                <Hammer className="h-4 w-4" aria-hidden="true" />
                <span>Ultimate Weapon Forge Tree Schematic (Gotterdammerung → Ultima → Original Sin)</span>
              </span>
              <ChevronDown className="xvi-chevron h-4 w-4 shrink-0" aria-hidden="true" />
            </summary>
            <div className="border-t border-[var(--border-subtle)] p-3 sm:p-4">
              <WeaponForgeTreeSvg />
            </div>
          </details>

          <div className="callout-ember flex items-start gap-2.5 p-3.5 text-xs leading-relaxed text-[var(--text-primary)]">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-ember-strong)]"
              aria-hidden="true"
            />
            <p>
              <strong>Fatal Weapon Sell Traps:</strong> NEVER sell <strong>Ragnarok</strong>,{' '}
              <strong>Fallen Enforcer</strong>, <strong>Tidestrike</strong>, or any{' '}
              <strong>Eikon sword</strong> (Stormcry through Everdark). Forge{' '}
              <strong>Gotterdammerung (3× Orichalcum)</strong> before spending Orichalcum on
              Tonberry Knife or armor.
            </p>
          </div>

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
                  placeholder="Filter weapons by name, stats, or recipe…"
                  aria-label="Filter Weapons"
                  className="xvi-control w-full py-2 pl-9 pr-3 text-sm"
                />
              </div>
              <button
                type="button"
                aria-pressed={trapsOnly}
                onClick={() => setTrapsOnly((p) => !p)}
                className={`xvi-touch-target rounded-[2px] border px-3 py-2 text-xs font-semibold ${
                  trapsOnly
                    ? 'xvi-badge-ember'
                    : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                }`}
              >
                {trapsOnly ? 'Showing Sell Traps Only' : 'Sell Traps Only'}
              </button>
            </div>
            <ScopeFilterBar
              activeScopes={activeScopes}
              onToggleScope={toggleScope}
              onResetScopes={() => updatePreferences({ activeScopes: [...ALL_SCOPES] })}
              compact
              caption="Weapons with crafting/sell-trap warnings always stay visible under scope filters."
            />
          </div>

          <div className="space-y-3">
            {filteredWeapons.map((gear) => (
              <article
                key={gear.id}
                id={gear.id}
                tabIndex={-1}
                className={`xvi-grimoire space-y-2 p-4 ${
                  highlightedAnchorId === gear.id ? 'xvi-target-highlight' : ''
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-grimoire text-xl font-bold text-[var(--text-primary)]">
                    {gear.name}
                  </h3>
                  {gear.craftTrapWarning && (
                    <span className="xvi-badge-ember rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                      Do Not Sell
                    </span>
                  )}
                </div>
                <GearEntryBody gear={gear} />
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: ARMOR, ACCESSORIES, FALLEN BITS & REFLECTIONS */}
      {activeTab === 'armor-accessories' && (
        <div
          id="forge-panel-armor-accessories"
          role="tabpanel"
          aria-labelledby="forge-tab-armor-accessories"
          tabIndex={-1}
          className="space-y-4"
        >
          <div className="callout-gold flex items-start gap-2.5 p-3.5 text-xs leading-relaxed text-[var(--text-primary)]">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold-strong)]"
              aria-hidden="true"
            />
            <p>
              <strong>Timely Rings Are 100% Trophy-Safe:</strong> Equipping any Timely Ring NEVER
              disables any of the {FFXVI_ACHIEVEMENTS.length} Trophies / Achievements (including
              Final Fantasy Mode). Before starting NG+, grab all 1-per-run accessories (Genji
              Gloves, Pull of Darkness, Shiva’s Kiss, Bahamut’s Mercy, Chronolith rings) to fuse +1
              upgrades.
            </p>
          </div>

          <div className="xvi-grimoire space-y-3 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter armor, Fallen Bits, Reflections, rings…"
                  aria-label="Filter Armor and Accessories"
                  className="xvi-control w-full py-2 pl-9 pr-3 text-sm"
                />
              </div>
              <select
                aria-label="Filter by gear slot"
                value={slotFilter}
                onChange={(e) => setSlotFilter(e.target.value)}
                className="xvi-control px-3 py-2 text-xs font-medium"
              >
                <option value="all">All Slots ({armorAndAccessories.length})</option>
                {nonWeaponSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot} ({ARMOR_SLOT_COUNTS.get(slot) ?? 0})
                  </option>
                ))}
              </select>
              <button
                type="button"
                aria-pressed={trapsOnly}
                onClick={() => setTrapsOnly((p) => !p)}
                className={`xvi-touch-target rounded-[2px] border px-3 py-2 text-xs font-semibold ${
                  trapsOnly
                    ? 'xvi-badge-ember'
                    : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                }`}
              >
                {trapsOnly ? 'Sell Traps Only' : 'Sell Traps'}
              </button>
            </div>
            <ScopeFilterBar
              activeScopes={activeScopes}
              onToggleScope={toggleScope}
              onResetScopes={() => updatePreferences({ activeScopes: [...ALL_SCOPES] })}
              compact
              caption="Armor and unique accessories with sell/NG+ fusion warnings always stay visible."
            />
          </div>

          <div className="space-y-3">
            {filteredArmor.map((gear) => (
              <article
                key={gear.id}
                id={gear.id}
                tabIndex={-1}
                className={`xvi-grimoire space-y-2 p-4 ${
                  highlightedAnchorId === gear.id ? 'xvi-target-highlight' : ''
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="xvi-badge-neutral rounded-[2px] px-1.5 py-0.5 text-[10px] font-bold uppercase">
                    {gear.slot}
                  </span>
                  <h3 className="font-grimoire text-xl font-bold text-[var(--text-primary)]">
                    {gear.name}
                  </h3>
                  {gear.craftTrapWarning && (
                    <span className="xvi-badge-ember rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                      Keep / Guard
                    </span>
                  )}
                </div>
                <GearEntryBody gear={gear} />
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: LIMITED MATERIALS, SHOPS & NG+ CARRYOVER */}
      {activeTab === 'materials-shops' && (
        <div
          id="forge-panel-materials-shops"
          role="tabpanel"
          aria-labelledby="forge-tab-materials-shops"
          tabIndex={-1}
          className="space-y-5"
        >
          <div className="xvi-grimoire space-y-3 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter Orichalcum, Darksteel, Charon, Pavaat…"
                  aria-label="Filter Materials and Shops"
                  className="xvi-control w-full py-2 pl-9 pr-3 text-sm"
                />
              </div>
              <select
                aria-label="Filter by entry kind"
                value={materialKind}
                onChange={(e) => setMaterialKind(e.target.value)}
                className="xvi-control px-3 py-2 text-xs font-medium"
              >
                <option value="all">All ({LIMITED_MATERIALS_AND_SHOPS.length})</option>
                {materialKinds.map((kind) => (
                  <option key={kind} value={kind}>
                    {kind} ({MATERIAL_KIND_COUNTS.get(kind) ?? 0})
                  </option>
                ))}
              </select>
            </div>
            <ScopeFilterBar
              activeScopes={activeScopes}
              onToggleScope={toggleScope}
              onResetScopes={() => updatePreferences({ activeScopes: [...ALL_SCOPES] })}
              compact
              caption="Limited-material sell-trap entries and NG+ carryover rules always stay visible."
            />
          </div>

          <div className="space-y-3">
            {filteredMaterials.map((mat) => (
              <article
                key={mat.id}
                id={mat.id}
                tabIndex={-1}
                className={`xvi-grimoire space-y-2 p-4 ${
                  highlightedAnchorId === mat.id ? 'xvi-target-highlight' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase ${
                        mat.kind === 'Limited Material'
                          ? 'xvi-badge-ember'
                          : 'xvi-badge-gold'
                      }`}
                    >
                      {mat.kind}
                    </span>
                    <h3 className="font-grimoire text-xl font-bold text-[var(--text-primary)]">
                      {mat.name}
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-[var(--accent-gold-strong)]">
                    {mat.supplyOrRealm}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
                  <strong className="font-semibold text-[var(--text-primary)]">
                    Sources / Stock:{' '}
                  </strong>
                  <SpoilerText text={mat.sourcesOrStock} />
                </p>
                <div className="callout-gold p-2.5 text-xs leading-relaxed text-[var(--text-primary)]">
                  <SpoilerText text={mat.warningOrTip} />
                </div>
              </article>
            ))}
          </div>

          {/* ALWAYS-VISIBLE NG+ CARRY-OVER VS RESET REFERENCE */}
          <section
            id="ng-plus"
            tabIndex={-1}
            className={`xvi-grimoire xvi-ember-rule space-y-4 p-4 sm:p-6 ${
              highlightedAnchorId === 'ng-plus' ? 'xvi-target-highlight' : ''
            }`}
          >
            <h3 className="font-grimoire text-2xl font-bold text-[var(--text-primary)]">
              {NG_PLUS_CARRYOVER_GUIDE.headline}
            </h3>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2">
                <h4 className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-emerald-strong)]">
                  Carries Over Into NG+
                </h4>
                <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {NG_PLUS_CARRYOVER_GUIDE.carriesOver.map((line, i) => (
                    <li key={i}>
                      • <SpoilerText text={line} />
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2">
                <h4 className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-ember-strong)]">
                  Resets on New Playthrough
                </h4>
                <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {NG_PLUS_CARRYOVER_GUIDE.resets.map((line, i) => (
                    <li key={i}>
                      • <SpoilerText text={line} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="callout-gold space-y-1.5 p-4 text-xs leading-relaxed text-[var(--text-primary)]">
              <p className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                Pre-NG+ Final Checklist (Before Creating New Game+)
              </p>
              <ul className="space-y-1.5">
                {NG_PLUS_CARRYOVER_GUIDE.preNgPlusChecklist.map((line, i) => (
                  <li key={i}>
                    • <SpoilerText text={line} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: COMPLETE 284-ITEM INVENTORY REFERENCE */}
      {activeTab === 'full-inventory' && (
        <div
          id="forge-panel-full-inventory"
          role="tabpanel"
          aria-labelledby="forge-tab-full-inventory"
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
                    setInvVisibleCount(INV_PAGE_SIZE);
                  }}
                  placeholder="Search all 284 items by name, stat, effect, recipe, or source…"
                  aria-label="Filter Complete Inventory"
                  className="xvi-control w-full py-2 pl-9 pr-3 text-sm"
                />
              </div>

              <select
                aria-label="Filter by inventory category"
                value={invCategory}
                onChange={(e) => {
                  setInvCategory(e.target.value as 'all' | InventoryCategory);
                  setInvVisibleCount(INV_PAGE_SIZE);
                }}
                className="xvi-control px-3 py-2 text-xs font-medium"
              >
                <option value="all">All Categories ({FULL_INVENTORY.length})</option>
                {INVENTORY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat} ({INVENTORY_CATEGORY_COUNTS[cat]})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Quick category filter">
              <button
                type="button"
                aria-pressed={invCategory === 'all'}
                onClick={() => {
                  setInvCategory('all');
                  setInvVisibleCount(INV_PAGE_SIZE);
                }}
                className={`xvi-touch-target rounded-[2px] border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  invCategory === 'all'
                    ? 'xvi-btn-active'
                    : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]'
                }`}
              >
                All ({FULL_INVENTORY.length})
              </button>
              {INVENTORY_CATEGORIES.map((cat) => {
                const active = invCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setInvCategory(cat);
                      setInvVisibleCount(INV_PAGE_SIZE);
                    }}
                    className={`xvi-touch-target rounded-[2px] border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'xvi-btn-active'
                        : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {cat} ({INVENTORY_CATEGORY_COUNTS[cat]})
                  </button>
                );
              })}
            </div>

            <ScopeFilterBar
              activeScopes={activeScopes}
              onToggleScope={toggleScope}
              onResetScopes={() => updatePreferences({ activeScopes: [...ALL_SCOPES] })}
              compact
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <p className="font-semibold tabular-nums">
              Showing {visibleInventory.length} of {filteredInventory.length} matching items (
              {FULL_INVENTORY.length} total in Valisthea)
            </p>
            {(query || invCategory !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setInvCategory('all');
                  setInvVisibleCount(INV_PAGE_SIZE);
                }}
                className="xvi-touch-target inline-flex items-center px-2 font-semibold text-[var(--accent-aether-strong)] underline-offset-2 hover:underline"
              >
                Reset inventory filters
              </button>
            )}
          </div>

          {visibleInventory.length === 0 ? (
            <div className="xvi-grimoire p-6 text-center text-sm text-[var(--text-secondary)]">
              No inventory items match your current filters.
            </div>
          ) : (
            <div className="space-y-2.5">
              {visibleInventory.map((item) => {
                const isTrap = Boolean(item.notes && /DO NOT SELL/i.test(item.notes));
                return (
                  <article
                    key={item.id}
                    id={item.id}
                    tabIndex={-1}
                    className={`xvi-grimoire space-y-1.5 p-3.5 sm:p-4 ${
                      highlightedAnchorId === item.id ? 'xvi-target-highlight' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider ${
                            !item.tags.includes('base') && item.tags.includes('dlc')
                              ? 'xvi-badge-aether'
                              : 'xvi-badge-neutral'
                          }`}
                        >
                          {item.category}
                        </span>
                        <h3 className="font-grimoire text-lg font-bold leading-snug text-[var(--text-primary)] sm:text-xl">
                          <SpoilerText text={item.name} />
                        </h3>
                        {isTrap && (
                          <span className="xvi-badge-ember rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
                            Do Not Sell
                          </span>
                        )}
                      </div>
                      {item.buySell && (
                        <span className="xvi-badge-gold rounded-[2px] px-2 py-0.5 text-[11px] font-semibold tabular-nums">
                          {item.buySell}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
                      <p>
                        <strong className="font-semibold text-[var(--text-primary)]">
                          Base Stats / Effect:{' '}
                        </strong>
                        <SpoilerText text={item.baseStatsOrEffect} />
                      </p>
                      {item.ffModeStatsOrEffect && (
                        <p className="text-[var(--accent-gold-strong)]">
                          <strong className="font-semibold">NG+ FF Mode: </strong>
                          <SpoilerText text={item.ffModeStatsOrEffect} />
                        </p>
                      )}
                      <p>
                        <strong className="font-semibold text-[var(--text-primary)]">
                          Source:{' '}
                        </strong>
                        <SpoilerText text={item.source} />
                      </p>
                      {item.notes && (
                        <p
                          className={
                            isTrap
                              ? 'callout-ember mt-1 p-2 text-xs font-medium text-[var(--text-primary)]'
                              : 'text-xs text-[var(--text-muted)]'
                          }
                        >
                          <SpoilerText text={item.notes} />
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}

              {visibleInventory.length < filteredInventory.length && (
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setInvVisibleCount((c) => c + INV_PAGE_SIZE)}
                    className="xvi-btn-active xvi-touch-target rounded-[2px] border px-4 py-2 text-xs font-semibold"
                  >
                    Show {Math.min(INV_PAGE_SIZE, filteredInventory.length - visibleInventory.length)}{' '}
                    More ({filteredInventory.length - visibleInventory.length} remaining)
                  </button>
                  <button
                    type="button"
                    onClick={() => setInvVisibleCount(filteredInventory.length)}
                    className="xvi-btn-ghost xvi-touch-target rounded-[2px] border px-4 py-2 text-xs font-semibold"
                  >
                    Show All ({filteredInventory.length})
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: TROPHIES / ACHIEVEMENTS */}
      {activeTab === 'trophies' && (
        <div
          id="forge-panel-trophies"
          role="tabpanel"
          aria-labelledby="forge-tab-trophies"
          tabIndex={-1}
          className="grid gap-6 lg:grid-cols-[276px_minmax(0,1fr)]"
        >
          <aside aria-label="Trophy filters" className="min-w-0">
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
                  placeholder="Filter trophy or condition…"
                  aria-label="Filter Trophies and Achievements"
                  className="xvi-control w-full py-2 pl-9 pr-3 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="trophy-pack-select"
                  className="mb-1 block font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Pack
                </label>
                <select
                  id="trophy-pack-select"
                  value={packFilter}
                  onChange={(e) => setPackFilter(e.target.value)}
                  className="xvi-control w-full px-3 py-2 text-xs font-medium"
                >
                  <option value="all">All Packs ({FFXVI_ACHIEVEMENTS.length})</option>
                  {trophyPacks.map((pack) => (
                    <option key={pack} value={pack}>
                      {pack} ({TROPHY_PACK_COUNTS.get(pack) ?? 0})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="trophy-grade-select"
                  className="mb-1 block font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Grade
                </label>
                <select
                  id="trophy-grade-select"
                  value={gradeFilter}
                  onChange={(e) =>
                    setGradeFilter(e.target.value as 'all' | AchievementEntry['grade'])
                  }
                  className="xvi-control w-full px-3 py-2 text-xs font-medium"
                >
                  <option value="all">All Grades</option>
                  {GRADES.map((g) => (
                    <option key={g} value={g}>
                      {g} ({TROPHY_GRADE_COUNTS.get(g) ?? 0})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <button
                  type="button"
                  aria-pressed={ffModeOnly}
                  onClick={() => setFfModeOnly((p) => !p)}
                  className={`xvi-touch-target flex w-full items-center justify-center rounded-[2px] border px-3 py-2 text-xs font-semibold ${
                    ffModeOnly
                      ? 'xvi-badge-aether'
                      : 'border-[var(--border-control)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  }`}
                >
                  {ffModeOnly ? 'Showing FF Mode Required' : 'FF Mode Required Only'}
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
                  <span>{hideCompleted ? 'Unfinished Only' : 'Hide Unlocked'}</span>
                </button>
              </div>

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
            {/* Active Platform Parity & Key Trophy Traps */}
            <div className="callout-ember space-y-1.5 p-3.5 text-xs leading-relaxed text-[var(--text-primary)]">
              <p className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-ember-strong)]">
                Key Trophy Guards (Supersoaker · Masterclass · Timely Rings)
              </p>
              <p>
                • <strong>Supersoaker Mistranslation:</strong> You must{' '}
                <strong>DEFEAT</strong> (not merely strike) 3+ enemies during one Quick Refill
                unlimited-ammo window.
              </p>
              <p>
                • <strong>Patch 1.31 Masterclass Fix:</strong> If Masterclass fails to unlock at
                118,400 Base AP, Hold Touch Pad (“Forget all upgrades”) then press L3 (“Learn all
                recommended abilities”).
              </p>
              <p>
                • <strong>Timely Rings:</strong> 100% trophy-safe across all{' '}
                {FFXVI_ACHIEVEMENTS.length} achievements including Final Fantasy Mode.
              </p>
            </div>

            {PLATFORM_EDITION_MATRIX.filter((row) => row.platform === activePlatform).map(
              (row) => (
                <div
                  key={row.platform}
                  className="xvi-marginalia flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <strong className="font-crest uppercase tracking-wider text-[var(--accent-gold-strong)]">
                      {row.label}:
                    </strong>{' '}
                    <span className="text-[var(--text-primary)]">{row.breakdown}</span>
                    <p className="mt-0.5 text-[var(--text-muted)]">{row.platformNotes}</p>
                  </div>
                </div>
              ),
            )}

            <p className="text-xs text-[var(--text-muted)]">
              Showing {filteredTrophies.length} of {FFXVI_ACHIEVEMENTS.length} Trophies /
              Achievements
            </p>

            {filteredTrophies.length === 0 ? (
              <div className="xvi-grimoire p-6 text-center text-sm text-[var(--text-secondary)]">
                No trophies match your current filters.
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredTrophies.map((ach) => {
                  const done = isChecked(ach.id);
                  const gradeClass =
                    ach.grade === 'Platinum'
                      ? 'xvi-badge-aether'
                      : ach.grade === 'Gold'
                        ? 'xvi-badge-gold'
                        : ach.grade === 'Silver'
                          ? 'xvi-badge-neutral'
                          : 'xvi-badge-ember';

                  return (
                    <article
                      key={ach.id}
                      id={ach.id}
                      tabIndex={-1}
                      className={`xvi-grimoire p-3.5 sm:p-4 ${
                        highlightedAnchorId === ach.id ? 'xvi-target-highlight' : ''
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <XviCheckbox
                          checked={done}
                          onChange={() => toggleChecked(ach.id)}
                          ariaLabel={`Mark trophy unlocked: ${ach.name}`}
                        />
                        <div className="min-w-0 flex-1 pt-1.5 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase ${gradeClass}`}
                            >
                              <Trophy className="h-3 w-3" aria-hidden="true" />
                              {ach.grade}
                            </span>
                            <h3
                              className={`font-grimoire text-lg font-bold leading-snug sm:text-xl ${
                                done
                                  ? 'text-[var(--text-muted)] line-through'
                                  : 'text-[var(--text-primary)]'
                              }`}
                            >
                              {ach.name}
                            </h3>
                            <span className="xvi-badge-neutral rounded-[2px] px-1.5 py-0.5 text-[10px] font-semibold">
                              {ach.pack}
                            </span>
                            {ach.ffModeRequired && (
                              <span className="xvi-badge-aether rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase">
                                FF Mode
                              </span>
                            )}
                          </div>
                          <AchievementEntryBody achievement={ach} />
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
        noteKey="forge-notes"
        label="Forge & Trophies Marginal Notes"
        placeholder="Track your Orichalcum budget, +1 accessories ready for NG+, or remaining combat trophies…"
      />
    </div>
  );
}

export default ForgeGearNgPlusView;
