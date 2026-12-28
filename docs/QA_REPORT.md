# Final Fantasy XVI Complete Edition — Automated & Browser QA Report

## 1. Automated Verification Results (Post-Final-Edit, Exit Code 0)
- **`npm run typecheck` (`tsc -b`):** Passed — 0 errors.
- **`npm run lint` (`eslint .`):** Passed — 0 errors, 0 warnings.
- **`npm test` (`vitest run`):** Passed — **3 test files, 26/26 tests passed**:
  - `tests/syncEngine.test.ts` (`11/11`) — optimistic concurrency sync, 3-way merge, conflict triggers, clean sign-out flush.
  - `tests/storage.test.ts` (`11/11`) — backup import/export validation, prototype-pollution guards (`__proto__`, `constructor`, `prototype`), byte/size caps, schema v2 migration.
  - `tests/prose.test.ts` (`4/4`) — player prose formatting, zero raw ID leaks, zero duplicated names across all 42 walkthrough steps.
- **`npm run audit:data`:** Passed — `7 acts, 42 steps (141 stage/field coffer pickups across 26 steps), 87 quests (18/58/11), 32 marks, 8 trials, 25 curiosities, 77 rolls, 32 featured combat dossiers, 638 full bestiary enemies across all 11 species, 10 Eikons (118,400 + 32,500 = 150,900 AP), 48 featured gear, 17 shops (422 stock rows), 284 full inventory items, 69 trophies, 340/450 trackable IDs`, 100% walkthrough coverage of all 87 side quests and all 77 Orchestrion rolls, zero dev/audit jargon across `src/data/` and `src/components/`, and AST lazy-import isolation verified.
- **`npm run audit:missables`:** Passed — all 18 Pre-Timeskip cutoff checks before `#26 The Crystals' Curse`, Orichalcum/Darksteel/Ragnarok/Sagespire/Eikon-chain crafting traps, DLC unlock prerequisites, NG+ Final Fantasy Mode rules, *Supersoaker* mistranslation note, Patch 1.31 *Masterclass* AP reset, and Kairos Gate safeguards verified.
- **`npm run audit:search`:** Passed — `1,437` indexed records (`safe=1,437`, 0 spoiler leaks including `Kupka` and late-game bosses, guarded terms intact; `full=1,437`, all 7 views & relevance verified).
- **`npm audit --omit=dev`:** Passed — **0 vulnerabilities**.
- **`npm run build`:** Passed — `dist/404.html` SPA fallback copied, strict production CSP (`style-src 'self'`, zero `'unsafe-inline'`).

## 2. Production Bundle & Lazy Chunk Isolation
- **`dist/assets/index-*.js`:** **125.15 kB** (`36.04 kB` gzip) — zero catalog leakage (strictly under 150 kB budget).
- **`dist/assets/index-*.css`:** **30.06 kB** (`6.82 kB` gzip).
- **`dist/assets/fullBestiaryAndShops-*.js` (lazy):** **372.49 kB** (`45.89 kB` gzip) — loaded only in Bestiary, Shops/Materials, or Command Palette.
- **`dist/assets/fullInventory-*.js` (lazy):** **90.93 kB** (`14.97 kB` gzip).
- **`dist/assets/entryBodies-*.js`:** **14.89 kB** (`3.50 kB` gzip) — zero catalog imports.
- **`dist/assets/firebase-*.js`:** **328.49 kB** (`72.62 kB` gzip) — strictly dynamic-imported only when Firebase Auth/Sync is invoked.

## 3. Real Headless Chromium Browser QA (`vite preview`)
Tested against production build (`http://127.0.0.1:4176/FFXVI-Guide/`) across all three target viewports in both **Obsidian Dark** and **Valisthean Parchment Light** themes:

| Viewport | Width × Height | Overflow-X | Live `[style]` Nodes | Visible `<h1>` | Console / Page / Network Errors |
| --- | --- | --- | --- | --- | --- |
| Desktop (Dark & Light) | `1440 × 900` | `false` (`scrollWidth === 1440`) | `0` | `1` | `0 / 0 / 0` |
| Tablet (Light) | `768 × 1024` | `false` (`scrollWidth === 768`) | `0` | `1` | `0 / 0 / 0` |
| Mobile (Dark & Light) | `390 × 844` | `false` (`scrollWidth === 390`) | `0` | `1` | `0 / 0 / 0` |

### Verified Interactive Flows & Open-State Visual Inspections
- **Open-State Modals & Mobile Drawer (`Dark + Light`):** Visually inspected open screenshots of Command Palette (`Ctrl+K` with `"Charon"` results), Save & Cloud Sync Modal (local-only fallback), Backup & Restore Modal (Dark & Parchment Light), and Mobile `Tomes` Drawer (`390px` Dark & Parchment Light) — crisp contrast, gilded focus rings, zero clipped/behind-content controls.
- **Mobile Drawer Resize Safety (`P6-1`):** Verified opening `Tomes` drawer at `390px` locks body scrolling (`overflow-hidden`) and resizing to `1440px` cleanly dismisses the drawer and unlocks `body` scrolling with zero keyboard trap.
- **Full Bestiary (638), Shops Directory (17) & `Dropped By` Jumps:** Visually inspected `Shops Directory (17)` (`422` rows) and clicked a real `Dropped By` chip (`Gorgimera`) in `Materials, Shops & NG+` — verified clean cross-view jump directly to the highlighted `foe-*` entry inside `Full Bestiary (638)`.
- **Zero-Redirect Story Walkthrough & Filter Safety:** Visually inspected expanded `Stage & Field Coffer Pickups`, inline expiring `Side Quests`, and checkable inline `Orchestrion Rolls` inside Act I Step 1; verified `hideCompleted` never hides steps with unchecked inline `checkIds` and scope filters never drop in-place pickups/encounters.
- **Custom Inline SVG Visual Inspection:** Visually inspected screenshots of both `TimeskipAndDlcFlowSvg` and `WeaponForgeTreeSvg` (`viewBox="0 0 1160 ..."`) — crisp typography, generous margins inside every node and footer box, zero text clipping, and zero box collisions.
