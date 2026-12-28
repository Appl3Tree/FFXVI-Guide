# Final Fantasy XVI Complete Edition — Production Specification

**Repository:** `FFXVI-Guide` (`VITE_GUIDE_SLUG=ff16`, base `/FFXVI-Guide/`)  
**Target Scope:** Base Game + *Echoes of the Fallen* + *The Rising Tide* across PS5, PC (Steam / Epic Games Store), and Xbox Series X|S (Xbox Play Anywhere). All **69 Trophies / Achievements** unified across platforms.

---

## 1. Bespoke Visual Identity — Valisthean Medieval Dark-Fantasy Grimoire & Eikon Codex

Structurally and visually distinct from Waves 1–4 (`FFXIII` crystalline top bar, `FFXIII-2` left Historia Crux spine, `FFXIII-LR` right Doomsday Clockwork spine, `FFXV` Lucian Regalia touring atlas):

- **Shell Architecture — "Harpocrates' Illuminated Thousand Tomes":**
  - **Sticky Top Heraldic Banner (`60px`):** Custom `ValistheaEikonCrest` SVG (Phoenix/Ifrit twin-flame shield) + single visible semantic `<h1>` (`FINAL FANTASY XVI · Thousand Tomes Codex`), `xl+` **Act Progression Seal Bar** (`Prologue`, `Act I`, `Timeskip!`, `Act II`, `Act III`, `DLCs`, `NG+ FF`), `Search (Ctrl+K)`, `Save & Sync`, and `<lg` `Tomes` slide-over drawer trigger.
  - **Engraved Stone-Tablet Section Navigation (`lg+`)** with double-etched antique gold hairlines + **Bottom-Bordered Renown & Codex Ledger Strip** (Overall %, Marks `X/32`, Trials `X/8`, Curiosities `X/25`, Spoiler-Safe / Theme / Backup) — wide illuminated-folio reading canvas with ornamental medieval corner-bracketed `.xvi-grimoire` plates (zero rounded SaaS cards, zero `backdrop-filter`).
- **Dual Theme Palettes (WCAG 2.1 AA ≥4.5:1 text & ≥3.0:1 interactive control boundaries):**
  - **Obsidian & Ember Grimoire (Dark — Default):** Volcanic obsidian ground (`#0d0b0a`), charred leather folio (`#161210`), forged iron elevated (`#211b18`), Phoenix ember-crimson (`#be123c` CTA / `#fb7185` strong text), antique gilded leaf (`#d4a246` / `#f0c46c`), Aether crystal-violet (`#a78bfa`), warm bone ink (`#f6efe6`).
  - **Harpocrates Illuminated Parchment (Light):** Sunlit vellum ground (`#f3ece0`), crisp folio white (`#ffffff`), warm stone elevated (`#eae0cf`), deep ember crimson (`#9f1239`), burnished antique gold (`#7d540d`), royal Aether violet (`#6d28d9`), iron-gall ink (`#1c1613`).
- **Typography:** `Cormorant Garamond` (700 illuminated grimoire headings) + `Cinzel` (700 heraldic act seals, Eikon titles, Hunt ranks) + `Inter` (clean player prose).

---

## 2. Custom Hand-Crafted Inline SVGs (Verified, Theme-Adaptive Dark & Light)

1. **`ValistheaEikonCrest.tsx`** — Twin-flame heraldic Phoenix/Ifrit shield seal (`aria-hidden="true"`).
2. **`ValistheaRealmBanner.tsx`** — Medieval woodcut-style silhouettes adapting per story act (Rosaria Phoenix Gate, Sanbreque Drake's Head spire, Dhalmekia Titan crater, Waloed Stonhyrr citadel, Sagespire tower, Mysidia Frozen Wave).
3. **`TimeskipAndDlcFlowSvg.tsx`** — Verified `role="img"` schematic mapping **Prologue -> Act I (18 Pre-Timeskip Expiring Quests) -> `#26 The Crystals' Curse` Pivotal Moment -> Act II/III Open World -> `#67 Back to Their Origin` DLC Unlock Gate (*Echoes* & *Rising Tide*) -> Clear Save -> Kairos Gate & NG+ Final Fantasy Mode (Lv. 110 / Ultima Weapon / Original Sin)**.
4. **`WeaponForgeTreeSvg.tsx`** — Verified `role="img"` crafting schematic mapping *Blacksmith's Blues I–IV* -> `Ragnarok` + `3× Orichalcum` + `2× Darksteel` + `1× Primitive Battlehorn` -> **Gotterdammerung** -> NG+ **Ultima Weapon** (+ sequential 7-sword Eikon Reforged chain -> `Everdark Reforged` + `Utterance of Creation`) -> **Original Sin** (`750/750` via FF Mode Kairos Gate `Opportunity` + `Tidestrike Reforged`), plus **Omega Weapon**.

---

## 3. Zero-Redirect Play-Along Walkthrough & 8 Views

1. **`CodexHubView` (`hub`)** — Active Story Act hero (`ValistheaRealmBanner`), platform selector (`PS5`, `Steam`, `Epic Games`, `Xbox Series X|S`), 6-cell Codex Ledger, 7-Act Progression Seal Matrix, Critical Cutoff & Crafting-Trap Watchlist (`reviewedCutoffs`), and WAI-ARIA tabbed Valisthea Primer (`Combat & Stagger (No Elements)`, `Pre-Timeskip & Stage Replay`, `Crafting Traps & Orichalcum`, `NG+ Final Fantasy Mode`).
2. **`StoryWalkthroughView` (`story`)** — Chronological 7-Act playthrough (`Prologue`, `Act I: Pre-Timeskip`, `Act II: Post-Timeskip`, `Act III: Origin & Endgame`, `DLC 1: Echoes of the Fallen`, `DLC 2: The Rising Tide`, `NG+ Final Fantasy Mode & Kairos Gate`) with **ZERO page redirects**: every boss, Notorious Mark, side quest, crafting material, Chronolith, Curiosity, Orchestrion Roll (`77/77`), notable Stage & Field Coffer Pickup, and weapon referenced in a walkthrough step expands **inline in place** right inside that step — with filter safety guaranteeing checked steps with remaining unchecked tasks never disappear under `hideCompleted`, and unchecked items, combat dossiers, and coffer pickups never vanish silently under scope filters!
3. **`SideQuestsView` (`quests`)** — Complete **18 Pre-Timeskip Expiring Quests** checklist (grouped clearly with the `#26 The Crystals' Curse` cutoff warning), all key Post-Timeskip chains (*Blacksmith's Blues I–IV*, 6 Signboard chains, *Where There's a Will*, *Priceless*, Potion upgrades, Chocobo, Patron's Whisper Renown quests), and all **11 Mysidia Rising Tide Side Quests** (`10` for *The End Can Wait*).
4. **`HuntBoardView` (`hunts`)** — All **32 Notorious Marks** (`5 S`, `13 A`, `9 B`, `5 C`) with exact unbuffed Base Gil, Base/FF levels, nearest obelisk, unlock prerequisites, crafting material drops (`Orichalcum`, `Darksteel`, `Primitive Battlehorn`, `Electrum`), and S/A-rank boss telegraphs.
5. **`ChronolithsKairosView` (`trials`)** — All **8 Chronolith Trials** (`7 Base` + `1 Rising Tide Hand of Tethys`) with exact field locations, final bosses, accessory rewards, and **Kairos Gate** (20-Circle gauntlet rules, Boss Circles 5/10/15/20, EP/BP strategy, `Eludium` / `Opportunity` rewards, and FF Mode S-Rank Circle 21 Secret Boss) + Arcade/Ultimaniac & **18 Boss Medals of Valor** tracker.
6. **`WallAndRollsView` (`collectibles`)** — All **25 Wall of Memories Curiosities** (`22 Base` for *For the Hoard* + `1 Echoes` + `2 Rising Tide`, highlighting the 6 Signboards), all **16 Patron's Whisper Renown Milestones** (`15`–`2,850`), and the complete **77 Orchestrion Rolls** breakdown (Launch `24` + Patch 1.21 `+5` + Echoes `+3` + Patch 1.31 `+39` + Rising Tide `+6`, noting shop-to-Charon migration).
7. **`BestiaryEikonsView` (`bestiary`)** — Open-by-default **Combat Bestiary (32)**, lazy-loaded searchable **Full Bestiary (638)** across all 11 species (`Humanoid`, `Goblin`, `Beast`, `Plant`, `Insect`, `Avian`, `Aquatic`, `Dragon`, `Demon`, `Fallen Automaton`, `Eikon`) with Staggerable/Notorious filters, spoiler-safe search & 40-item pagination, PLUS complete **Eikon Codex (10)** (`118,400` Base AP + `32,500` Rising Tide AP = `150,900` AP, Patch 1.31 cooldowns & *Masterclass* bug workaround, and fastest Waloed Hyenas AP farming route).
8. **`ForgeGearNgPlusView` (`forge-trophies`)** — Tabbed Encyclopedia (`Weapons · 16`, `Armor & Accessories · 32`, `Materials, Shops & NG+ · 18`, lazy-loaded `Shops Directory · 17` across all `422` stock rows, `Complete Inventory · 284`, and `69 Trophies / Achievements`) with clickable **"Dropped By — View in Bestiary:"** jump chips from materials & gear straight to exact `foe-*` entries, collapsible `WeaponForgeTreeSvg`, Timely Rings trophy-safe verification, all 6 Sagespire Fallen Bits, 7 Rising Tide Reflections, *Supersoaker* mistranslation warning, and NG+ Carry-Over vs. Reset reference.
