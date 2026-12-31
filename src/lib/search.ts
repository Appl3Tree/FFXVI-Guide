import { AP_FARMING_GUIDE, COMBAT_ENEMIES, EIKON_CODEX } from '../data/bestiaryAndEikons';
import { ARCADE_ULTIMANIAC_NOTE, CHRONOLITH_TRIALS, KAIROS_GATE_GUIDE, MEDALS_OF_VALOR } from '../data/chronolithsAndKairos';
import { FFXVI_ACHIEVEMENTS, FFXVI_GEAR, LIMITED_MATERIALS_AND_SHOPS, NG_PLUS_CARRYOVER_GUIDE } from '../data/forgeAndTrophies';
import { FULL_INVENTORY } from '../data/fullInventory';
import { FULL_BESTIARY, VALISTHEA_SHOPS } from '../data/fullBestiaryAndShops';
import { NOTORIOUS_MARKS } from '../data/notoriousMarks';
import { SIDE_QUESTS } from '../data/sideQuests';
import { STORY_WALKTHROUGH } from '../data/storyWalkthrough';
import {
  ORCHESTRION_GROUPS,
  ORCHESTRION_ROLLS,
  PATRON_RENOWN_MILESTONES,
  WALL_CURIOSITIES,
} from '../data/wallAndRolls';
import { cleanDisplayText } from '../components/ui/prose';
import type { ScopeTag, SearchResultItem } from '../types/guide';

function foldSearch(text: string): string {
  return text.normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[‘’]/g, "'")
    .replace(/[‐‑–—]/g, '-')
    .toLowerCase();
}

// Safe mode indexes selected fields, not the full walkthrough, boss notes, or trophy tips.
// A title can be safe on its own while the same title next to a plot detail is not.
export function buildSearchIndex(spoilerSafe: boolean): SearchResultItem[] {
  const items: SearchResultItem[] = [];
  function add(
    targetView: SearchResultItem['targetView'],
    anchor: string,
    rawTitle: string,
    rawSubtitle: string,
    badge: string,
    tags: ScopeTag[],
    keywords = '',
    targetAct?: number,
  ): void {
    const title = cleanDisplayText(rawTitle, spoilerSafe);
    const subtitle = cleanDisplayText(rawSubtitle, spoilerSafe);
    const terms = cleanDisplayText(keywords, spoilerSafe);
    const foldedTitle = foldSearch(title);
    items.push({
      id: `search-${anchor}`,
      title,
      foldedTitle,
      subtitle,
      badge,
      targetView,
      targetAct,
      targetAnchorId: anchor,
      searchText: foldSearch(`${title} ${subtitle} ${badge} ${terms}`),
      tags,
    });
  }

  for (const act of STORY_WALKTHROUGH) {
    const scope: ScopeTag = act.act === 7 ? 'ng-plus' : act.act >= 5 ? 'dlc' : 'base';
    add('story', `act-${act.act}`, spoilerSafe ? act.safeTitle : act.realTitle,
      `${act.realms} · ${act.questSpan}`, 'Story Act', [scope],
      `${act.shortLabel} ${spoilerSafe ? '' : act.summary}`, act.act);
    for (const step of act.steps) {
      const tags: ScopeTag[] = [scope];
      if (step.missable || step.kind === 'cutoff') tags.push('missable');
      const shopKeywords = (step.shopUnlocks ?? [])
        .map((s) => {
          const merchantText = s.merchants
            .map((m) =>
              spoilerSafe
                ? `${m.vendor} ${m.items.map((row) => row.item).join(' ')}`
                : `${m.vendor} ${m.items.map((row) => `${row.item} ${row.cost}`).join(' ')}`,
            )
            .join(' ');
          return spoilerSafe
            ? merchantText
            : `${s.trigger} ${s.recommendation ?? ''} ${merchantText}`;
        })
        .join(' ');
      const forgeKeywords = spoilerSafe
        ? (step.forgeUnlocks ?? []).map((f) => f.crafter).join(' ')
        : (step.forgeUnlocks ?? [])
            .map((f) => `${f.crafter} ${f.trigger} ${f.recommendation}`)
            .join(' ');
      const bossCardKeywords = (step.bossQuickCards ?? [])
        .map((c) =>
          spoilerSafe
            ? `${c.spoilerSafeName ?? c.name} ${c.keyDropOrSteal}`
            : `${c.name} ${c.keyDropOrSteal} ${c.staggerBreak} ${c.killMoveWarning}`,
        )
        .join(' ');
      const fieldKeywords = (step.stagePickups ?? [])
        .map((p) => (spoilerSafe ? p.item : `${p.item} ${p.location}`))
        .join(' ');
      const encounterKeywords = spoilerSafe ? '' : (step.areaEncounters ?? []).join(' ');
      const baseKeywords = spoilerSafe
        ? `${shopKeywords} ${forgeKeywords} ${bossCardKeywords} ${fieldKeywords}`
        : `${step.details} ${step.tactics?.join(' ') ?? ''} ${shopKeywords} ${forgeKeywords} ${bossCardKeywords} ${fieldKeywords} ${encounterKeywords}`;
      add('story', step.id, spoilerSafe ? step.safeTitle ?? step.title : step.title,
        `${step.realm} · ${step.questRange}`, step.kind === 'cutoff' ? 'Route Warning' : 'Story Step',
        tags, baseKeywords, act.act);
    }
  }
  for (const quest of SIDE_QUESTS) {
    add('quests', quest.id, quest.title, `${quest.location} · ${quest.giver}`,
      quest.missable ? 'Expiring Quest' : 'Side Quest', quest.tags,
      `${quest.phase} ${quest.unlockGate} ${quest.curiosityReward ?? ''} ${spoilerSafe ? '' : `${quest.rewards} ${quest.objectives ?? ''}`}`);
  }
  for (const mark of NOTORIOUS_MARKS) {
    add('hunts', mark.id, mark.name, `Rank ${mark.rank} · ${mark.location}`,
      'Notorious Mark', mark.tags,
      `Hunt #${mark.number} ${mark.billTitle ?? ''} ${mark.realm} ${mark.unlockCondition} ${mark.keyDrops} ${mark.renown} renown ${mark.baseGil} gil ${spoilerSafe ? '' : mark.tactics}`);
  }
  for (const trial of CHRONOLITH_TRIALS) {
    const eikon = spoilerSafe && trial.isDlc ? 'Water Eikon' : trial.eikon;
    const techniqueNames = trial.timeBonuses.map((row) => row.technique).join(' ');
    const stageAbilities = trial.stageLoadouts.flatMap((s) => s.abilities).join(' ');
    add(
      'trials',
      trial.id,
      trial.chronolithName,
      `${trial.trialName} · ${trial.location}`,
      'Chronolith',
      trial.tags,
      `${eikon} ${trial.realm} ${trial.finalBoss} ${trial.rewardAccessory} ${trial.rewardEffect} ${trial.ffRewardEffect ?? ''} ${techniqueNames} ${stageAbilities}`,
    );
  }
  for (const medal of MEDALS_OF_VALOR) {
    add('trials', medal.id, spoilerSafe ? medal.spoilerSafeName ?? medal.bossName : medal.bossName,
      medal.stage, 'Medal of Valor', medal.isDlc ? ['dlc'] : ['base'], spoilerSafe ? 'no damage' : medal.tip);
  }
  add('trials', 'kairos-gate', 'Kairos Gate', 'Arete Stone · 20-circle challenge',
    'Gauntlet', ['dlc', 'postgame'], spoilerSafe
      ? 'EP BP enhancements boons timely evasion opportunity eludium technical combos score bonus boon potency boon duration radiant creator accessories'
      : `${KAIROS_GATE_GUIDE.coreRules.join(' ')} ${KAIROS_GATE_GUIDE.circle1Bottleneck.summary} ${KAIROS_GATE_GUIDE.circle21SecretBoss.bossName}`);
  add('trials', 'arcade-ultimaniac', 'Ultimaniac', 'Arete Stone · Arcade Mode',
    'Arcade', ['ng-plus', 'postgame'], ARCADE_ULTIMANIAC_NOTE.unlockCondition);

  for (const curiosity of WALL_CURIOSITIES) {
    add('collectibles', curiosity.id, curiosity.name, curiosity.unlockCondition,
      curiosity.category, curiosity.tags, curiosity.countsForHoard ? 'Wall of Memories For the Hoard' : 'Wall of Memories');
  }
  for (const donation of PATRON_RENOWN_MILESTONES) {
    add('collectibles', donation.id, donation.donationName, `${donation.renown.toLocaleString('en-US')} Renown · ${donation.rewards}`,
      'Patron’s Whisper', ['base'], `Careful Whisper ${donation.renown}`);
  }
  for (const group of ORCHESTRION_GROUPS) {
    add('collectibles', group.id, group.releaseGroup, `${group.count} rolls · ${group.keyLocations}`,
      'Orchestrion', group.id === 'orch-03' || group.id === 'orch-05' ? ['dlc'] : ['base'], group.summary);
  }
  for (const roll of ORCHESTRION_ROLLS) {
    add(
      'collectibles',
      roll.id,
      roll.title,
      `${roll.releaseGroup} · ${roll.location}${roll.price ? ` (${roll.price})` : ''}`,
      'Orchestrion Roll',
      roll.tags,
      `roll #${roll.number} ${roll.acquisitionType} ${roll.unlockCondition}`,
    );
  }

  for (const enemy of COMBAT_ENEMIES) {
    add('bestiary', enemy.id, spoilerSafe ? enemy.spoilerSafeName ?? enemy.name : enemy.name,
      enemy.questOrLocation, enemy.category, enemy.tags,
      `${enemy.realm} ${spoilerSafe ? '' : `${enemy.telegraphs} ${enemy.staggerAndCounterTips} ${enemy.keyDrops ?? ''}`}`);
  }
  for (const foe of FULL_BESTIARY) {
    const rawTitle = spoilerSafe ? foe.spoilerName ?? foe.name : foe.name;
    const primaryLoc = (foe.actionSummary || foe.ffSummary).split(';')[0]?.trim() ?? '';
    const subtitleParts = [
      foe.species,
      foe.notoriousMark ? 'Notorious Mark' : foe.staggerable ? 'Staggerable' : 'Regular Foe',
      foe.quests || primaryLoc,
    ].filter(Boolean);
    add(
      'bestiary',
      foe.id,
      rawTitle,
      subtitleParts.join(' · '),
      `Bestiary · ${foe.species}`,
      foe.tags,
      spoilerSafe
        ? `${foe.species} ${foe.quests} ${foe.drops} ${foe.staggerable ? 'staggerable' : ''} ${foe.notoriousMark ? 'notorious mark' : ''}`
        : `${foe.species} ${foe.quests} ${foe.drops} ${foe.actionSummary} ${foe.ffSummary} ${foe.abilities.join(' ')} ${foe.notes}`,
    );
  }
  for (const eikon of EIKON_CODEX) {
    add('bestiary', eikon.id, spoilerSafe ? eikon.spoilerSafeName ?? eikon.name : eikon.name,
      `${eikon.element} · ${eikon.feat}`, 'Eikon Codex', eikon.tags,
      `${eikon.abilities.join(' ')} ${eikon.ultimate} ${eikon.apToMaster} AP ${spoilerSafe ? '' : `${eikon.unlockNote} ${eikon.comboNote}`}`);
  }
  add('bestiary', 'ap-farming', 'Ability Point (AP) Farming', AP_FARMING_GUIDE.bestSpot.name,
    'Mastery', ['base', 'ng-plus'], `${AP_FARMING_GUIDE.bestSpot.payout} ${AP_FARMING_GUIDE.kanverAlternative} Masterclass`);

  for (const gear of FFXVI_GEAR) {
    add('forge-trophies', gear.id, gear.name, gear.baseStats, gear.slot, gear.tags,
      `${gear.ngPlusStats ?? ''} ${spoilerSafe ? '' : `${gear.source} ${gear.notes} ${gear.craftTrapWarning ?? ''} ${gear.endgameNotes ?? ''}`}`);
  }
  for (const material of LIMITED_MATERIALS_AND_SHOPS) {
    add('forge-trophies', material.id, material.name, material.supplyOrRealm,
      material.kind, material.tags, spoilerSafe ? '' : `${material.sourcesOrStock} ${material.warningOrTip}`);
  }
  for (const shop of VALISTHEA_SHOPS) {
    const stockNames = shop.items.map((row) => row.item).join(' ');
    add(
      'forge-trophies',
      shop.id,
      shop.name,
      `${shop.location} · ${shop.items.length} items`,
      'Merchant Shop',
      shop.id === 'shop-17' ? ['dlc'] : ['base'],
      `shop merchant vendor ${shop.location} ${stockNames} ${spoilerSafe ? '' : shop.notes}`,
    );
  }
  for (const item of FULL_INVENTORY) {
    add(
      'forge-trophies',
      item.id,
      item.name,
      `${item.category} · ${item.baseStatsOrEffect}`,
      `Inventory · ${item.category}`,
      item.tags,
      `${item.ffModeStatsOrEffect ?? ''} ${item.buySell ?? ''} ${spoilerSafe ? '' : `${item.source} ${item.notes ?? ''}`}`,
    );
  }
  add('forge-trophies', 'ng-plus', 'New Game+ Carryover', 'Final Fantasy Mode · Gear, levels, and accessory fusion',
    'Mode Guide', ['ng-plus'], spoilerSafe ? 'FF Mode clear save accessory fusion' : NG_PLUS_CARRYOVER_GUIDE.carriesOver.join(' '));
  for (const achievement of FFXVI_ACHIEVEMENTS) {
    const condition = spoilerSafe ? achievement.conditionSafe : achievement.conditionReal ?? achievement.conditionSafe;
    add('forge-trophies', achievement.id, achievement.name, `${achievement.pack} · ${condition}`,
      achievement.grade, achievement.tags, `trophy achievement ${spoilerSafe ? '' : achievement.guideTip}`);
  }
  return items;
}

const cachedIndexes: [SearchResultItem[]?, SearchResultItem[]?] = [];

export function getSearchIndex(spoilerSafe: boolean): SearchResultItem[] {
  const slot = spoilerSafe ? 0 : 1;
  return (cachedIndexes[slot] ??= buildSearchIndex(spoilerSafe));
}

export interface SearchRunResult {
  items: SearchResultItem[];
  total: number;
}

export function runSearchWithTotal(
  index: readonly SearchResultItem[],
  query: string,
  limit = 30,
): SearchRunResult {
  const folded = foldSearch(query.trim().slice(0, 120));
  if (!folded) {
    const acts = index.filter((item) => item.badge === 'Story Act');
    return { items: acts.slice(0, limit), total: acts.length };
  }

  const tokens = folded.split(/\s+/);
  const ranked: { item: SearchResultItem; score: number }[] = [];
  for (const item of index) {
    if (!tokens.every((token) => item.searchText.includes(token))) continue;
    const title = item.foldedTitle;
    const score =
      title === folded
        ? 4
        : title.startsWith(folded)
          ? 3
          : title.includes(folded)
            ? 2
            : item.searchText.includes(folded)
              ? 1
              : 0;
    ranked.push({ item, score });
  }
  ranked.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));
  return {
    items: ranked.slice(0, limit).map(({ item }) => item),
    total: ranked.length,
  };
}

export function runSearch(
  index: readonly SearchResultItem[],
  query: string,
  limit = 30,
): SearchResultItem[] {
  return runSearchWithTotal(index, query, limit).items;
}
