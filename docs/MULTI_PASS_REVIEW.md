# Independent 6-Pass Multi-Persona Review & Remediation Log — `FFXVI-Guide`

This document records the independent 6-persona review conducted across `FFXVI-Guide` (architecture, UI/UX craft, FFXVI 100% completionist accuracy, application security, performance/bundle splitting, and QA/accessibility) together with every verified remediation applied.

---

## Executive Summary

| Severity | Total Findings | Remediated in Code | Operational / Deployment Advisories |
| --- | :---: | :---: | :---: |
| **Critical** | 1 | **1 / 1 (100%)** | 0 |
| **High** | 6 | **6 / 6 (100%)** | 0 |
| **Medium** | 10 | **10 / 10 (100%)** | 0 |
| **Low** | 8 | **4 / 4 Code Low (100%)** | 4 External/Ops Advisories (`Sec-3`–`Sec-6`) |
| **Total** | **25** | **21 Remediated** | **4 Documented Advisories** |

All automated quality gates pass with exit code `0` after final remediation:
- `npm run typecheck` (`tsc -b`)
- `npm run lint` (`eslint .`)
- `npm test` (`vitest run` — 3 test files, 26 tests passing)
- `npm run audit:data` (100% `87/87` walkthrough side-quest coverage, `entryBodies.tsx` AST bundle guard, cutoff `stepId` integrity, `374` checkable progress labels, zero forbidden jargon across `src/data/*.ts` and `src/components/**/*.tsx`)
- `npm run audit:missables` (all Pre-Timeskip, Crafting Trap, DLC Gate, NG+, *Supersoaker*, *Masterclass*, and Kairos Gate safeguards)
- `npm run audit:search` (`782` pre-cleaned records in both `safe` and `full` indexes, `0` spoiler leaks, guarded terms intact)
- `npm run build` (`index-*.js` = `124.55 kB` ≤ `150 kB`; `164.6 kB` fused catalog chunk eliminated)

---

## Pass 1 — Senior Full-Stack Developer (Architecture, Routing, State & Dead Code)

### `[P1-1]` **High** — Checking walkthrough steps overwrote `routeBookmark` and made `CodexHubView` `"continue"` mode unreachable
- **Locations:** `src/components/views/StoryWalkthroughView.tsx:283-289`, `src/components/views/CodexHubView.tsx:48-87`
- **Issue:** `handleToggleStepChecked` wrote `setRouteBookmark(\`act-\${actNum}:\${stepId}\`)` whenever a step was checked off, pinning the Hub primary CTA onto an already-completed step and shadowing `CodexHubView`'s automatic next-unchecked-step lookup.
- **Remediation (Verified):** Removed `handleToggleStepChecked` from `src/components/views/StoryWalkthroughView.tsx` so checking a step calls `toggleChecked(step.id)` directly without touching `routeBookmark`. Manual bookmarks are strictly controlled by the explicit `Bookmark` button, restoring automatic advancement in `CodexHubView`.

### `[P1-2]` **Medium** — Sticky header height CSS variable (`60px`) omitted the second sticky rail (`~56px`), clipping scroll targets
- **Locations:** `src/index.css:44, 89-92`, `src/App.tsx:358, 449, 495`
- **Issue:** `--xvi-header-height: 60px` produced `78px` of `scroll-padding-top`, leaving `~35-39px` of jumped cards clipped beneath `.xvi-chapter-rail`.
- **Remediation (Verified):** Updated `--xvi-header-height` to `116px` in `src/index.css`, yielding `134px` `scroll-padding-top` so `Ctrl+K` jumps, Hub jumps, step-index jumps, and `#main-content` skip-link focus clear both sticky header rows.

### `[P1-3]` **Medium** — Seven of eight Hub Cutoff Watchlist buttons dropped their step anchor and showed internal Act numbers
- **Locations:** `src/components/views/CodexHubView.tsx:590-601`, `src/data/actMeta.ts:91-155`
- **Issue:** Only `cutoff-pre-timeskip-18` passed a `stepId` (`act2-07`); the other 7 scrolled to top of Act and displayed conflicting `"Jump to Act 2/4/5/7"` labels.
- **Remediation (Verified):** Added `stepId: string` to every `CutoffWatchItem` in `src/data/actMeta.ts` (`act2-07`, `act4-07`, `act4-07`, `act4-08`, `act5-04`, `act4-08`, `act7-02`, `act7-03`), validated each `stepId` in `scripts/audit-data.mjs`, updated `CodexHubView.tsx` to invoke `onOpenStory(item.act, item.stepId)`, and rendered `Open in ${actShortLabel} Walkthrough →`.

### `[P1-4]` **Low** — Incomplete `getProgressLabel` coverage, duplicate modal label map, and dead code / unpurged CSS
- **Locations:** `src/data/progressLabels.ts:14-29`, `src/components/ui/SyncConflictModal.tsx:16-33`, `src/hooks/useGuideProgress.tsx:72, 271, 285, 546-569`, `src/lib/firebase.ts:40-42`, `src/lib/syncEngine.ts:117-119`, `src/index.css:126-130, 147-151, 258-260`
- **Remediation (Verified):**
  - Added `MEDALS_OF_VALOR`, `PATRON_RENOWN_MILESTONES`, and `ORCHESTRION_ROLLS` into `src/data/progressLabels.ts` and deleted the duplicate `extraLabels` map from `src/components/ui/SyncConflictModal.tsx`.
  - Updated `src/hooks/useGuideProgress.tsx` to call `getGuideDocRef` via the lazy Firebase module handle (preserving dynamic code-splitting) and deleted unused `setCheckedMany`.
  - Deleted unused `getLastSyncedHash` from `src/lib/syncEngine.ts`.
  - Removed unused `.xvi-grimoire-elevated`, `.xvi-stone-nav`, and `.xvi-folio-rule` selectors from `src/index.css`.

---

## Pass 2 — Principal UI/UX Designer (Grimoire Craft, Prose Hygiene & Visual Polish)

### `[P2-1]` **High** — `formatPlayerProse` duplicated item/mark names (and left leading `>` artifacts) inside parenthesized walkthrough clauses
- **Locations:** `src/components/ui/prose.ts:81-100`, `src/data/storyWalkthrough.ts:395, 514, 698, 903, 920`
- **Issue:** Trailing raw IDs following an already-written title inside parentheses (`Bomb King hunt-13`, `Carrot hunt-20`, `Kuza Beast hunt-29`, `Reflection of Lightning gear-44`, `Reflection of Ice gear-47`, `Reflection of Darkness gear-48`, `First Rain Talisman cur-25`, `Guardians Scarf cur-02`) resolved into stuttered duplicates (`Bomb King Bomb King`). Additionally, regex alternation `[—–-]|,|->|→` matched `-` ahead of `->`, leaving stray `(>` prefixes.
- **Remediation (Verified):** Updated `src/components/ui/prose.ts` to match `->|→` before hyphens and to strip any trailing `RAW_ID_TOKEN_RE` inside parentheses whose resolved name (or base prefix before `(`) already appears immediately before it. Added regression unit tests in `tests/prose.test.ts` covering every specific example plus a full scan over all 42 walkthrough steps.

### `[P2-2]` **Medium** — Forbidden `"Verified"` audit jargon in inline schematic SVG `<desc>` copy
- **Locations:** `src/components/svg/TimeskipAndDlcFlowSvg.tsx:24`, `src/components/svg/WeaponForgeTreeSvg.tsx:24`, `scripts/audit-data.mjs:339-358`
- **Remediation (Verified):** Replaced `"Verified flow..."` and `"Verified crafting lineage..."` with `"Chronological flow..."` and `"Complete crafting lineage..."`, and expanded `scripts/audit-data.mjs` to recursively scan all `src/components/**/*.tsx` files for forbidden dev/audit jargon (`Verified`, `TODO`, `TBD`, `FIXME`, `Firebase`, `Firestore`, prose `JSON`).

### `[P2-3]` **Medium** — `actCode` Roman numerals (`Act I..Act VII`) conflicted with FFXVI's in-game Act titles (`Prologue`, `Act I..III`)
- **Locations:** `src/data/actMeta.ts:159-227`, `src/data/storyWalkthrough.ts:13-22, 87-96, 263-272, 474-483`
- **Remediation (Verified):** Changed all 7 `actCode` chapter seals from `Act I..Act VII` to `Tome I..Tome VII` with exact 1:1 parity across `src/data/actMeta.ts` and `src/data/storyWalkthrough.ts`.

### `[P2-4]` **Low** — Duplicate native search-cancel chrome and ambiguous capped result count in `CommandPalette`
- **Locations:** `src/components/ui/CommandPalette.tsx:25, 81, 118-129, 148`, `src/index.css`
- **Remediation (Verified):** Suppressed `input[type='search']::-webkit-search-cancel-button` in `src/index.css`, added `runSearchWithTotal` in `src/lib/search.ts`, and rendered `"Showing top 40 of N matching records"` in `CommandPalette.tsx` whenever total matches exceed the 40-row cap.

---

## Pass 3 — Veteran FFXVI 100% Completionist & Fact-Checker

### `[P3-1]` **Critical** — 20 of 87 Side Quests (455 Renown + 7 unique gear/accessory rewards) missing from `STORY_WALKTHROUGH`
- **Locations:** `src/data/storyWalkthrough.ts:320-685`, `src/data/sideQuests.ts:724-1160`, `scripts/audit-data.mjs:318-329`
- **Issue:** Omitting 20 Post-Timeskip Base Side Quests (`sq-52..58`, `sq-60..64`, `sq-66..70`, `sq-74`, `sq-79`, `sq-80`) capped Walkthrough completion at `92%` (`242/262`) and left players ~325 Renown short of the `2,850` *Careful Whisper* milestone while omitting *Badge of Mettle +1*, *Cavall's Fang*, and 5 Eikon cooldown accessories.
- **Remediation (Verified):** Verified every quest's `unlockGate` in `src/data/sideQuests.ts` and added all 20 quests to both `checkIds` and `linkedQuestIds` at their exact chronological unlock steps (`sq-52` → `act3-03`; `sq-53..56` → `act3-05`; `sq-57..58` → `act3-07`; `sq-60..63` → `act3-08`; `sq-64, 66, 67` → `act3-09`; `sq-68..70` → `act4-01`; `sq-74` → `act4-03`; `sq-79` → `act4-05`; `sq-80` → `act4-06`). Added strict `87/87` `checkIds` + `linkedQuestIds` assertions and `seenCheckIds.size === ALL_TRACKABLE_IDS.length - ALL_STORY_STEP_IDS.length` to `scripts/audit-data.mjs`.

### `[P3-2]` **High** — Inaccurate `Darksteel` notes on *Ouroboros*, *The Sons of Ouroboros*, and *Darksteel* + *Tidestrike* Eikon-chain wording
- **Locations:** `src/data/fullInventory.ts:294-301, 538-545, 757-764, 2521-2529`
- **Remediation (Verified):** Corrected `inv-055` (*Ouroboros*), `inv-077` (*The Sons of Ouroboros*), `inv-255` (*Darksteel*), and `inv-030` (*Tidestrike*) in `src/data/fullInventory.ts` to match exact verified crafting recipes (`0 Darksteel` on Ouroboros armor; both Darksteel copies used solely for *Gotterdammerung*; *Tidestrike Reforged* required alongside *Ultima Weapon* for *Original Sin*).

### `[P3-3]` **High** — Spoiler-Safe Mode leaked `"Ultima Eikon"` in SVG `<desc>` and leaked unredacted names via local view filters
- **Locations:** `src/components/svg/TimeskipAndDlcFlowSvg.tsx:24`, `src/components/views/ForgeGearNgPlusView.tsx`, `src/components/views/BestiaryEikonsView.tsx`, `src/components/views/ChronolithsKairosView.tsx`, `src/components/views/WallAndRollsView.tsx`, `src/components/views/SideQuestsView.tsx`, `src/components/views/HuntBoardView.tsx`
- **Remediation (Verified):** Replaced `"Ultima Eikon"` with `"the 9th Eikon"` in `TimeskipAndDlcFlowSvg.tsx`, routed every local view filter haystack through `cleanDisplayText(..., spoilerSafe)`, excluded `a.conditionReal` whenever `spoilerSafe` is `true` in `ForgeGearNgPlusView.tsx`, and indexed only `spoilerSafeName ?? name` / safe Eikon labels in `BestiaryEikonsView.tsx` and `ChronolithsKairosView.tsx` while Spoiler-Safe Mode is active.

### `[P3-4]` **Medium** — All 77 Orchestrion Rolls lacked per-track checkboxes, collected count, and `"Hide Collected"` filter
- **Locations:** `src/components/views/WallAndRollsView.tsx`, `src/data/progressLabels.ts`
- **Remediation (Verified):** Added `<XviCheckbox>` (`toggleChecked(roll.id)`) on all 77 Orchestrion Roll rows, added a live `Collected: X / 77` pill (plus header `Rolls: X/77` badge) and `Hide Collected` toggle in `WallAndRollsView.tsx`, and registered all 77 `roll-*` entries in `src/data/progressLabels.ts` (`374` total checkable IDs ≤ `450` ceiling).

---

## Pass 4 — Application Security Engineer (`FFXVISecurityReview`)

### `[Sec-1]` **Medium** — Production CSP emitted `style-src 'self' 'unsafe-inline'` when Firebase Cloud Sync was configured
- **Locations:** `vite.config.ts:18-21`, `src/index.css`
- **Remediation (Verified):** Restricted `'unsafe-inline'` in `vite.config.ts` strictly to `mode === 'development'` so production builds always emit `style-src 'self'` regardless of Firebase configuration, and added external CSS positioning for `iframe[src*='/__/auth/iframe']` in `src/index.css`.

### `[Sec-2]` **Medium** — `firestore.rules` left `data.checked` map keys unvalidated
- **Locations:** `firestore.rules:94-118`, `src/lib/storage.ts:40, 178`, `tests/storage.test.ts`, `scripts/audit-data.mjs`
- **Remediation (Verified):** Added `validChecked(c)` + `validCheckedKeys(c)` helpers enforcing `c is map`, `c.size() <= 450`, `c.values().hasOnly([true])`, `!('constructor' in c)`, `!('prototype' in c)`, `joined.size() <= 14850`, `joined.split(',').size() == c.size()`, and strict RE2 key charset/length validation `^[a-z0-9][a-z0-9_-]{0,31}(,[a-z0-9][a-z0-9_-]{0,31})*$`. Aligned `src/lib/storage.ts` (`MAX_KEY_LENGTH = 32`, lowercase-only `SAFE_STORAGE_KEY_PATTERN = /^[a-z0-9][a-z0-9_-]{0,31}$/`) so backup import, sanitization, and Firestore rules enforce an identical key contract — preventing an imported uppercase or 33+ character key from blocking subsequent cloud syncs. Added boundary tests (`32` vs `33` chars, uppercase rejection) and mechanical `firestore.rules` parity assertions in both `tests/storage.test.ts` and `scripts/audit-data.mjs`.

### `[Sec-3]` – `[Sec-6]` **Low** — Operational & Deployment Advisories (Documented)
- **`[Sec-3]` Clickjacking HTTP Headers (`index.html`, `.github/workflows/deploy.yml`):** `<meta>` CSP ignores `frame-ancestors` and GitHub Pages cannot set custom HTTP headers (`X-Frame-Options: DENY`). When hosting with Cloud Sync enabled, serve behind a header-capable CDN/host (Cloudflare / Firebase Hosting) setting `frame-ancestors 'none'` and `X-Frame-Options: DENY`.
- **`[Sec-4]` CI `npm audit --omit=dev` (`.github/workflows/deploy.yml:35`):** Consider adding a full-graph audit step alongside Dependabot so high-severity `devDependencies` vulnerabilities fail CI before deploy.
- **`[Sec-5]` Offline Sign-Out Local Cache Notice (`src/hooks/useGuideProgress.tsx:885-895`, `AuthSyncModal.tsx`):** When signing out offline or during a sync conflict, UID-scoped progress remains cached in `localStorage` to prevent data loss; consider surfacing an explicit shared-device notice / opt-in clear control in a future auth UX iteration.
- **`[Sec-6]` Server-Side Firebase Console Hardening (`AuthSyncModal.tsx`, `firebase.ts`, `firestore.rules`):** Configure a server-side ≥10-char Password Policy, Email Enumeration Protection, Google Cloud API key HTTP referrer restrictions, and optional Firebase App Check in the Firebase / GCP Console.

---

## Pass 5 — Performance Engineer (Bundle Splitting, Search Speed & Memoization)

### `[P5-1]` **High** — `entryBodies.tsx` imported `catalogMaps.ts`, fusing 5 lazy catalogs into a `164.6 kB` shared chunk
- **Locations:** `src/components/views/entryBodies.tsx:12`, `src/components/views/StoryWalkthroughView.tsx`, `scripts/audit-data.mjs`
- **Remediation (Verified):** Removed `import { getIdToDisplayNameMap } from './catalogMaps'` from `entryBodies.tsx`, accepted optional `idLookup?: ReadonlyMap<string, string>` on all 7 `*EntryBody` components, passed `idLookup` strictly from `StoryWalkthroughView.tsx`, and locked this invariant with a TypeScript AST import guard in `scripts/audit-data.mjs`.

**Verified Production Chunk Split Improvement (`npm run build`):**

| Chunk | Size (Raw) | Gzip | Direct Catalog Dependencies |
| --- | ---: | ---: | --- |
| `index-BV2CD3qd.js` (Landing) | **124.55 kB** | 35.91 kB | None (`<= 150 kB` target met) |
| `entryBodies-5HOmGtga.js` | **14.89 kB** | 3.50 kB | **None** (`vendor` + `index` only) |
| `HuntBoardView-BOGlCHZf.js` + `notoriousMarks` | **8.14 + 19.17 kB** | 9.17 kB | `notoriousMarks` only (down from ~206 kB!) |
| `ChronolithsKairosView-B0kdp8SP.js` + `chronolithsAndKairos` | **16.48 + 14.10 kB** | 10.06 kB | `chronolithsAndKairos` only |
| `SideQuestsView-hTv68XE9.js` + `sideQuests` | **8.16 + 51.34 kB** | 15.25 kB | `sideQuests` only |
| `WallAndRollsView-DvlDfsbi.js` + `wallAndRolls` | **19.92 + 29.33 kB** | 10.72 kB | `wallAndRolls` only (down from 164.6 kB!) |
| `BestiaryEikonsView-BsRqe9o5.js` + `bestiaryAndEikons` | **14.03 + 33.88 kB** | 16.48 kB | `bestiaryAndEikons` only |
| `ForgeGearNgPlusView-DYqbkq9z.js` | **36.95 kB** | 8.72 kB | `forgeAndTrophies` (54.72 kB) + `fullInventory` (90.93 kB) |
| `StoryWalkthroughView-CXprWcl9.js` | **33.89 kB** | 7.19 kB | Multi-catalog inline dossiers (sole `catalogMaps` consumer) |
| `firebase-rpSjUJj_.js` (Lazy) | **328.49 kB** | 72.62 kB | Never downloaded by guest users |

### `[P5-2]` **Medium** — `CommandPalette` re-ran regex prose cleaning on every highlight change and `runSearch` re-folded titles per match
- **Locations:** `src/lib/search.ts`, `src/types/guide.ts`, `src/components/ui/CommandPalette.tsx`
- **Remediation (Verified):** Applied `cleanDisplayText` once inside `buildSearchIndex(spoilerSafe)`, precomputed `foldedTitle: foldSearch(title)` on every `SearchResultItem`, and rendered `item.title` / `item.subtitle` directly in `CommandPalette.tsx` with zero regex work during arrow-key or hover navigation.

### `[P5-3]` **Low** — Unmemoized `<SpoilerText>` subscribers and inline `<option>` `.filter(...)` scans
- **Locations:** `src/components/ui/SpoilerText.tsx`, `WallAndRollsView.tsx`, `SideQuestsView.tsx`, `BestiaryEikonsView.tsx`, `ChronolithsKairosView.tsx`, `ForgeGearNgPlusView.tsx`
- **Remediation (Verified):** Wrapped `SpoilerText` and `SpoilerRevealTitle` in `React.memo` with `useMemo` around `cleanDisplayText`, and hoisted all static `<select><option>` counts to module-level maps/constants across all 5 reference views.

---

## Pass 6 — QA & Accessibility Engineer (Focus Traps, Touch Targets, ARIA & Zero Live `[style]`)

### `[P6-1]` **High** — Widening viewport from `<lg` to `lg+` while mobile `Tomes` drawer was open deadlocked scroll and `Tab` focus
- **Locations:** `src/App.tsx:218-278`
- **Remediation (Verified):** Added immediate `window.matchMedia('(min-width: 1024px)').matches` check and `'change'` event listener inside the drawer `useEffect` to call `closeOverlay()` immediately upon crossing `1024px`.

### `[P6-2]` **Medium** — Runtime `.style.*` mutations synthesized live `style="..."` attributes on `<html>` and `<body>`
- **Locations:** `src/index.css`, `src/main.tsx`, `src/hooks/useGuideProgress.tsx`, `src/App.tsx`, `src/components/ui/ModalShell.tsx`
- **Remediation (Verified):** Moved `color-scheme: light` / `color-scheme: dark` into `:root` and `.dark` in `src/index.css`, removed `.style.colorScheme` mutations in `main.tsx` and `useGuideProgress.tsx`, and replaced all `document.body.style.overflow` mutations with a ref-counted `lockBodyScroll()` helper toggling Tailwind's `overflow-hidden` class so nested/switching overlays never leak scroll lock and zero `[style]` attributes appear in the live DOM.

### `[P6-3]` **Medium** — Filter-reset buttons and focused skip link fell below `44×44px` minimum touch/pointer target
- **Locations:** `src/App.tsx:365`, `src/components/views/WallAndRollsView.tsx:699`, `src/components/views/ForgeGearNgPlusView.tsx:854`
- **Remediation (Verified):** Added `focus:inline-flex focus:min-h-[44px] focus:items-center` to the skip link in `App.tsx`, and added `xvi-touch-target inline-flex items-center px-2` to both `"Clear filters"` and `"Reset inventory filters"` buttons.

### `[P6-4]` **Low** — Unroled `<Bookmark aria-label="Bookmarked" />` SVG inside `<button>` and 1-tick focus flash in `CommandPalette`
- **Locations:** `src/components/views/StoryWalkthroughView.tsx:383-391`, `src/components/ui/ModalShell.tsx`, `src/components/ui/CommandPalette.tsx`
- **Remediation (Verified):** Changed mobile step index `<Bookmark>` to `aria-hidden="true"` paired with `<span className="sr-only"> (Bookmarked)</span>`. Added `initialFocusRef?: RefObject<HTMLElement | null>` to `ModalShell` and passed `inputRef` from `CommandPalette`, eliminating the `setTimeout(..., 0)` focus jump.
