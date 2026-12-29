# Final Fantasy XVI Complete Edition — Multi-Source Content Verification Log

All counts, pre-timeskip cutoffs, crafting recipes, Hunt Board drops/Gil, Chronolith locations, Wall of Memories Curiosities, Orchestrion Rolls, Patron's Whisper Renown milestones, Eikon AP totals, DLC bosses, NG+ Final Fantasy Mode rules, and platform trophy counts in `FFXVI-Guide` were cross-checked across ≥2 independent authoritative sources.

---

## Primary Authoritative Sources
1. **Official Square Enix DLC Pages:** `https://na.finalfantasyxvi.com/dlc/echoes-of-the-fallen`, `https://na.finalfantasyxvi.com/dlc/the-rising-tide`
2. **PowerPyx Complete Guides (Walkthrough, 76 Side Quests, 32 Hunts, 7 Chronoliths, 22 Curiosities, 16 Patron Items, Gotterdammerung, Ultima Sword, DLC Roadmaps):** `https://www.powerpyx.com/final-fantasy-16-xvi-walkthrough-all-quests`
3. **PSNProfiles Trophy Guides (Base 50 + Echoes 6 + Rising Tide 13 = 69):** `https://psnprofiles.com/guide/17065-final-fantasy-xvi-trophy-guide`, `/18222-...`, `/19324-...`
4. **GameFAQs Complete Guide v2.1 (`Lost_Nemo10`):** `https://gamefaqs.gamespot.com/ps5/300958-final-fantasy-xvi/faqs/81194/` (`weapons`, `materials`, `eikons-and-abilities`, `patron-rewards`, `chronolith-trials`, `kairos-gate`, `shops`, `bestiary`)
5. **RPG Site (Curiosities, 77 Orchestrion Rolls v1.31, Hunts, Echoes):** `https://www.rpgsite.net/feature/14463-final-fantasy-xvi-orchestrion-rolls-location-guide-version-131-the-rising-tide`, `/14470-...`
6. **Gamer Escape FFXVI Wiki (Exact Recipes & Fallen Bits):** `https://ffxvi.gamerescape.com/wiki/Gotterdammerung`, `/Everdark`, `/Ultima_Weapon`, `/Orichalcum`, `/Goblin_Coin`
7. **Game8, Jegged, IGN, TrueAchievements & Official Xbox/Steam/Epic Pages:** `https://www.trueachievements.com/game/FINAL-FANTASY-XVI/achievements`, `https://jegged.com/Games/Final-Fantasy-XVI/Side-Quests/Medals-of-Valor.html`, `https://store.epicgames.com/achievements/final-fantasy-xvi`

---

## Verified Discrepancy Resolutions
1. **18 vs. 12 Pre-Timeskip Missable Side Quests:** Game8/Prima list 12 because they omit the 6 Old Cid's Hideaway quests. PowerPyx, RPG Guides, GameWith, and GameFAQs confirm all **18** (`6` Old Hideaway + `5` Rosaria + `7` Sanbreque) expire permanently upon completing `#26 The Crystals' Curse`, and **0** of those 18 grant Renown, Curiosities, Orchestrion Rolls, or Trophies.
2. **Zero Elemental Weaknesses:** Confirmed via GameFAQs v2.1 and NTGame — FFXVI has no elemental damage weaknesses/resistances; combat centers on Will Gauge, 50% Partial Stagger Deadly Takedown, full Stagger multiplier (`1.5x` / `2.0x` with *Assailment Bit*), Precision Dodge/Parry/Block/Permafrost, and Zantetsuken.
3. **Hunt Board Base Gil (`×1.35` Wiki Error):** Inflated Gil values on RPG Site/Game8/FF Wiki are exact `1.35×` multiples from wearing *The Golden Testament* (+35% Gil). Guide uses true unbuffed base payouts (PowerPyx).
4. **Orichalcum Supply (`6` Base / `8` with *The Rising Tide*):** 4 S-Rank Hunts (`Atlas`, `Svarog`, `Gorgimera`, `Behemoth King`) + 2 Base Side Quests (`Duty Undying II`, `Under New Management II`) + 2 Mysidia Side Quests (`Reign of Pain`, `Lost in the Woods`). Base uses 5 + *Tonberry Knife* uses 2 = 7; always craft **Gotterdammerung** first.
5. **Ultima Weapon Sequential Chain:** Confirmed via Gamer Escape, Game8, and GameFAQs — crafting *Everdark Reforged* requires the full 7-sword Eikon Reforged chain (`Stormcry -> Flametongue -> Levinbolt -> Grindstone -> Brightburn -> Icebrand -> Everdark Reforged`), plus *Gotterdammerung Reforged* and *Utterance of Creation*.
6. **AP Totals (`118,400` Base + `32,500` Rising Tide = `150,900`):** Verified item-by-item against GameFAQs v2.1, PowerPyx, and PSNProfiles (resolving Game8's 117,400 typo); includes the Patch 1.31 *Masterclass* Forget-All workaround.
7. ***Supersoaker* Trophy Mistranslation:** Confirmed by PowerPyx & PSNProfiles — English says "Strike", but Japanese requires **DEFEATING** 3+ enemies with Tidal attacks during one Quick Refill `♾️` window.
8. **Platform Parity (`69` Everywhere):** PS5, Steam, Epic Games Store, and Xbox Series X|S (Xbox Play Anywhere) all have **69** Trophies/Achievements (`50` Base incl. *The Chronicler* + `6` Echoes + `13` Rising Tide; `1,095G` on Xbox).
9. **Patron's Whisper (`16` tiers to `2,850` Renown), Wall of Memories (`22` Base + `3` DLC = `25`), & Orchestrion Rolls (`77` total in v1.31 + DLCs, all 77 individually tracked in `ALL_TRACKABLE_IDS` = `340 / 450` and wired into chronological walkthrough steps).**
10. **Complete 638-Entry Bestiary Across All 11 Species (`src/data/fullBestiaryAndShops.ts`):** `Humanoid` (`138`), `Goblin` (`34`), `Beast` (`115`), `Plant` (`18`), `Insect` (`37`), `Avian` (`27`), `Aquatic` (`34`), `Dragon` (`39`), `Demon` (`127`), `Fallen Automaton` (`55`), and `Eikon` (`14`), with full Action/Story & Final Fantasy Mode level/EXP/AP/Gil/Renown summaries, drops, abilities, combat notes, and spoiler-safe redaction (`0` safe-search leaks).
11. **Complete 17-Merchant Valisthea Shops Directory (`422` Stock Rows) & In-Place Stage Pickups:** Covers Charon's Toll, Lostwing, Martha's Rest, Eastpool, Northreach (3 vendors), Moore, Amber, Lazarus District, Dalimil Inn, Boklad Markets, Goetz (Crystalline Dominion & Drake's Spine), Tabor, Dravozd, and Nadena (Haven, Mysidia), plus `162` notable stage/field coffer pickups and mandatory boss drops reconciled inline across chronological walkthrough steps.

---

## Phase 3 — Zero-External-Lookup Stage Coffer Reconciliations, 8 Chronolith 10-Technique Tables & Kairos Gate Circles 1–21 Blueprint

1. **Main Story & DLC Dungeon Coffer / Boss-Drop Reconciliations (`src/data/storyWalkthrough.ts`, `src/data/bestiaryAndEikons.ts`):**
   - **Caer Norvent (`act2-03`):** Corrected `The Favor of Fire (Scarlet Cyclone)` from the pre-gate left side room (`50 Gil, Steelsilk ×5` only) to the wooden chest **after defeating the Royal Tognvaldr and opening the iron gate**, and added `Chirada & Suparna -> Clouded Eye ×2` plus Benedikta's ~50% HP winged Garuda-aspect center `Tornado` transition.
   - **Phoenix Gate Ruins (`act2-05`) & Drake's Breath (`act3-03`):** Added missing `1,200 Gil` coffers (Phoenix Gate elevator top past the Bombs hallway; Drake's Breath Oratory after the Ironblood Commander & 3 Crusaders).
   - **Drake's Head (`act2-08`):** Added missing `800 Gil` wooden chest (down the left ladder immediately after Cid opens the first mine door) and `Imperial Cannonier -> The Favor of the Inferno (Ignition)` mini-boss drop; corrected `Coral Sword` landmark to **after** pulling the gate lever, defeating the Akashic Champion, and kicking down the wooden planks.
   - **Drake's Fang (`act3-06`):** Corrected `The Favor of Lightning (Thunderstorm)` from chest prose to a guaranteed mini-boss drop from **Undertaker** at the Castle Dazbog entrance, and added `Orcish Warlord -> Meteorite ×3` + Castle Dazbog `1,600 Gil` left-dead-end stairs chest.
   - **Crystalline Dominion (`act3-08`), Reverie (`act4-04`), & Drake's Spine (`act4-05`):** Added `White Dragon -> Whitewyrm Bone ×3` (and `<50% HP Dragon Dance` 5s collapse window), `Soultaker -> Meteorite ×5`, Drake's Spine `2,400 Gil` chest (down stairs after Akashic Coeurl & Revenants), `Behemoth -> Behemoth Shackle ×2` (Phase 1 -> 2 Will-Gauge carryover + hard **1 HP lock** until `Meteor` -> `Extinction`), and `Ultima -> The Pull of Darkness (Dancing Steel)`.
   - **The Sagespire (`act5-02`–`act5-04`) & The Aire of Hours (`act6-03`):** Added all mandatory boss-drop gear/materials into `stagePickups` (`Sigma -> Fallen Enforcer + Living Tissue ×3`, `1st Omicron -> Bombardment Bit`, `Angra Mainyu -> Aqueous Humours ×3`, `Asterios -> Revivement Bit`, `Omega -> Omega Nodule`, `1st Master Tonberry -> Fool's Gold #2/2`, `Hreidmar -> Reflection of Lightning + Billious Scales ×3`, `Timekeeper -> Reflection of Ice + Timeless Gardbrace ×3`) alongside zero-surplus material budgets and boss HP-lock/counter traps (`Sigma` `Fulmination` lock, `Angra Mainyu` 2× `Roulette` lock, `Omega` Phase 2 `Pantokrator` Will-Gauge reset & un-staggerable Phase 3 `Dimensional Compression`, `Timekeeper` Phase 2 `Flash Freeze` counter canceling `Diamond Dust`).
2. **All 8 Chronolith Trials — Stage 1–4 Locked Loadouts & 10-Technique Time Bonus Tables (`src/data/chronolithsAndKairos.ts`, `src/components/views/entryBodies.tsx`, `src/components/views/ChronolithsKairosView.tsx`):**
   - Embedded shared trial rules (`1:20` starting clock, all 7 Additional/Clear Time Bonuses from `+3s` up to `All Bonuses +20s` and `Clear Bonus +20s`), locked Stage 1–4 auto-mastered ability pairs, and complete 10-row Battle Technique Time Bonus tables (4 Universal + 6 Eikon-specific triggers with exact seconds and stage availability) across `trial-01` through `trial-08`.
   - Documented blind-player execution traps inline (`Shift Combo` / `Deadly Combo` failing if ended with Magic Burst; `Full Gouge` early-kill forfeit; `Perfect Upheaval` / `Perfect Windup` / `Perfect Ice` red sweet-spot release; `Perfect Steel` single-target lock; `Hand of Tethys` exact `40`-hit `Constant Torrent`, `20`-hit `Constant Stream`, and `40`-hit `Multi Deluge` counts).
3. **Kairos Gate Circles 1–21 S-Rank Blueprint & Complete Circle Ledger (`src/data/chronolithsAndKairos.ts`, `src/components/views/ChronolithsKairosView.tsx`, `src/components/views/StoryWalkthroughView.tsx`):**
   - Documented fixed Action (`Lv. 40 · 2,550 HP · 420 ATK/STG · 281 DEF`) vs. Final Fantasy Mode (`Lv. 80 · 4,610 HP · 785 ATK/STG · 534 DEF`) attributes, corrected the Radiant Eikon weapon skin count to **8** (`Levinbolt`, `Flametongue`, `Icebrand`, `Stormcry`, `Brightburn`, `Grindstone`, `Tidestrike`, `Everdark`), documented the **Circle 1 FF Mode S-Rank bottleneck** (`5 BP` start vs. `6 BP` `Score Bonus` -> buy `Technical Combos` `4 BP` on C1 and hit `~2.5M–3.0M` raw / `~4.0M+` with `1.5×` Lv. 3 Time Bonus), EP priority (`Boon Potency` R2 `4,500 EP` -> `Boon Duration` R1 `1,000 EP` -> HP/DEF -> damage LAST), BP Boon priority, and all 20 Circles (+ Secret Circle 21 `The Shadow Within`) Lv. 3 Time Targets, wave/boss walls, and first-time rewards.

### Phase 3 Cited Sources
- **GameFAQs Complete Edition Guide v2.1 (`Lost_Nemo10`):**
  - `https://gamefaqs.gamespot.com/pc/491057-final-fantasy-xvi-the-rising-tide/faqs/81194/chronolith-trials`
  - `https://gamefaqs.gamespot.com/ps5/300958-final-fantasy-xvi/faqs/81194/kairos-gate`
  - `https://gamefaqs.gamespot.com/ps5/300958-final-fantasy-xvi/faqs/81194/act-1`
  - `https://gamefaqs.gamespot.com/ps5/300958-final-fantasy-xvi/faqs/81194/act-2`
  - `https://gamefaqs.gamespot.com/ps5/300958-final-fantasy-xvi/faqs/81194/act-3`
  - `https://gamefaqs.gamespot.com/xbox-series-x/539746-final-fantasy-xvi-complete-edition/faqs/81194/echoes-of-the-fallen`
  - `https://gamefaqs.gamespot.com/ps5/300958-final-fantasy-xvi/faqs/81194/the-rising-tide`
- **Final Fantasy Wiki — Chronolith:** `https://finalfantasy.fandom.com/wiki/Chronolith`
- **Jegged — Trial by Water (The Hand of Tethys):** `https://jegged.com/Games/Final-Fantasy-XVI/Chronoliths/Trial-by-Water.html`
- **IGN — Accessories (`The Favor of Lightning: Thunderstorm` Undertaker drop):** `https://www.ign.com/wikis/final-fantasy-16/Accessories`
- **PowerPyx — All Chronolith Trial Locations:** `https://www.powerpyx.com/final-fantasy-16-xvi-all-chronolith-trial-locations`
- **RPG Site — Full Chronolith Trial Locations List:** `https://www.rpgsite.net/feature/14497-final-fantasy-xvi-full-chronolith-trial-locations-list`
- **GameRant — Kairos Gate Guide (All Circles & Rewards):** `https://gamerant.com/final-fantasy-xvi-ff16-rising-tide-dlc-kairos-gate-guide-occasio-calva-trophy`
