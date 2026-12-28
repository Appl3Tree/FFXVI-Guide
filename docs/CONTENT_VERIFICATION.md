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
11. **Complete 17-Merchant Valisthea Shops Directory (`422` Stock Rows) & In-Place Stage Pickups:** Covers Charon's Toll, Lostwing, Martha's Rest, Eastpool, Northreach (3 vendors), Moore, Amber, Lazarus District, Dalimil Inn, Boklad Markets, Goetz (Crystalline Dominion & Drake's Spine), Tabor, Dravozd, and Nadena (Haven, Mysidia), plus `141` notable stage/field coffer pickups reconciled inline across chronological walkthrough steps.
