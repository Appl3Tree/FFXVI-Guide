# Final Fantasy XVI Complete Edition — Automated & Browser QA Report

## 1. Automated Verification Results (Post-Final-Edit, Exit Code 0)
- **`npm run typecheck` (`tsc -b`):** Passed — 0 errors.
- **`npm run lint` (`eslint .`):** Passed — 0 errors, 0 warnings.
- **`npm test` (`vitest run`):** Passed — **3 test files, 26/26 tests passed**:
  - `tests/syncEngine.test.ts` (`11/11`) — optimistic concurrency sync, 3-way merge, conflict triggers, clean sign-out flush.
  - `tests/storage.test.ts` (`11/11`) — backup import/export validation, prototype-pollution guards (`__proto__`, `constructor`, `prototype`), byte/size caps, schema v2 migration.
  - `tests/prose.test.ts` (`4/4`) — player prose formatting, zero raw ID leaks, zero duplicated names across all 42 walkthrough steps.
- **`npm run audit:data`:** Passed — `7 acts, 42 steps, 87 quests (18/58/11), 32 marks, 8 trials, 25 curiosities, 77 rolls, 32 foes, 10 Eikons (118,400 + 32,500 = 150,900 AP), 48 featured gear, 284 full inventory items, 69 trophies, 263/450 trackable IDs`, 100% walkthrough coverage of all 87 side quests, zero dev/audit jargon across `src/data/` and `src/components/`, and AST lazy-import isolation verified.
- **`npm run audit:missables`:** Passed — all 18 Pre-Timeskip cutoff checks before `#26 The Crystals' Curse`, Orichalcum/Darksteel/Ragnarok/Sagespire/Eikon-chain crafting traps, DLC unlock prerequisites, NG+ Final Fantasy Mode rules, *Supersoaker* mistranslation note, Patch 1.31 *Masterclass* AP reset, and Kairos Gate safeguards verified.
- **`npm run audit:search`:** Passed — `782` indexed records (`safe=782`, 0 spoiler leaks, guarded terms intact; `full=782`, all 7 views & relevance verified).
- **`npm audit --omit=dev`:** Passed — **0 vulnerabilities**.
- **`npm run build`:** Passed — `dist/404.html` SPA fallback copied, strict production CSP (`style-src 'self'`, zero `'unsafe-inline'`).

## 2. Production Bundle & Lazy Chunk Isolation
- **`dist/assets/index-*.js`:** **124.58 kB** (`35.87 kB` gzip) — zero catalog leakage (strictly under 150 kB budget).
- **`dist/assets/index-*.css`:** **30.02 kB** (`6.81 kB` gzip).
- **`dist/assets/entryBodies-*.js`:** **14.89 kB** (`3.50 kB` gzip) — zero catalog imports; lightweight views load only their own catalog (`notoriousMarks` 19.17 kB, `chronolithsAndKairos` 14.10 kB, `wallAndRolls` 29.33 kB, `sideQuests` 51.34 kB, `bestiaryAndEikons` 33.88 kB, `fullInventory` 90.93 kB).
- **`dist/assets/firebase-*.js`:** **328.49 kB** (`72.62 kB` gzip) — strictly dynamic-imported only when Firebase Auth/Sync is invoked.

## 3. Real Headless Chromium Browser QA (`vite preview`)
Tested against production build (`http://127.0.0.1:4176/FFXVI-Guide/`) across all three target viewports in both **Obsidian Dark** and **Valisthean Parchment Light** themes:

| Viewport | Width × Height | Overflow-X | Live `[style]` Nodes | Visible `<h1>` | Console / Page / Network Errors |
| --- | --- | --- | --- | --- | --- |
| Desktop (Dark & Light) | `1440 × 900` | `false` (`scrollWidth === 1440`) | `0` | `1` | `0 / 0 / 0` |
| Tablet (Light) | `768 × 1024` | `false` (`scrollWidth === 768`) | `0` | `1` | `0 / 0 / 0` |
| Mobile (Dark) | `390 × 844` | `false` (`scrollWidth === 390`) | `0` | `1` | `0 / 0 / 0` |

### Verified Interactive Flows & Visual Inspections
- **Codex Hub & Auto-Resume:** Verified primary `Continue Walkthrough` CTA dynamically advances to Step 2 after Step 1 is checked (`P1-1`), Pre-Timeskip `#26 The Crystals' Curse` warning stays above stats, and all 8 Cutoff Watchlist buttons jump directly to their exact walkthrough step anchors (`P1-3`).
- **Zero-Redirect Story Walkthrough:** Verified inline `<details>` enemy/quest/hunt/trial/curiosity/gear dossiers expand cleanly in place, step checkbox persistence survives full page reload, and prose renders cleanly with zero raw IDs or duplicated names.
- **Encyclopedia Views:** Verified all 87 individual Side Quests, 32 Notorious Marks, 8 Chronolith Trials + 18 Medals of Valor, 25 Curiosities + 77 individually checkable Orchestrion Rolls, 32 Bestiary entries + 10 Eikons, and the 284-item `Complete Inventory` tab with category filters & pagination.
- **Command Palette (`Ctrl+K`), Spoiler-Safe Mode, Auth & Backup Modals:** Verified immediate combobox focus, live search across `782` entries (`Ouroboros` jump), local-only Auth modal fallback, Backup modal, and Escape focus restoration.
- **Mobile Drawer Resize Safety (`P6-1`):** Verified opening the `Tomes` drawer at `390px` and resizing to `1440px` cleanly dismisses the drawer and unlocks `body` scrolling with zero keyboard trap.
- **Custom Inline SVG Visual Inspection:** Visually inspected screenshots of both `TimeskipAndDlcFlowSvg` and `WeaponForgeTreeSvg` after widening `viewBox` to `1160px` — verified crisp typography, generous margins inside every node and footer box, zero text clipping, and zero box collisions.
