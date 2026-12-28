import { cleanSpoilerText } from '../lib/spoiler';
import { CHRONOLITH_TRIALS, MEDALS_OF_VALOR } from './chronolithsAndKairos';
import { FFXVI_ACHIEVEMENTS } from './forgeAndTrophies';
import { NOTORIOUS_MARKS } from './notoriousMarks';
import { SIDE_QUESTS } from './sideQuests';
import { STORY_WALKTHROUGH } from './storyWalkthrough';
import {
  ORCHESTRION_ROLLS,
  PATRON_RENOWN_MILESTONES,
  WALL_CURIOSITIES,
} from './wallAndRolls';

interface ProgressLabel {
  title: string;
  safeTitle?: string;
}

function buildLabels(): Map<string, ProgressLabel> {
  const labels = new Map<string, ProgressLabel>();
  for (const act of STORY_WALKTHROUGH) {
    for (const step of act.steps) {
      labels.set(step.id, {
        title: `${act.shortLabel} · ${step.title}`,
        safeTitle: step.safeTitle ? `${act.shortLabel} · ${step.safeTitle}` : undefined,
      });
    }
  }
  for (const quest of SIDE_QUESTS) labels.set(quest.id, { title: `Side Quest: ${quest.title}` });
  for (const mark of NOTORIOUS_MARKS) labels.set(mark.id, { title: `Rank ${mark.rank} Hunt: ${mark.name}` });
  for (const trial of CHRONOLITH_TRIALS) labels.set(trial.id, { title: `Chronolith: ${trial.chronolithName}` });
  for (const medal of MEDALS_OF_VALOR) {
    labels.set(medal.id, {
      title: `Medal of Valor: ${medal.bossName}`,
      safeTitle: medal.spoilerSafeName ? `Medal of Valor: ${medal.spoilerSafeName}` : undefined,
    });
  }
  for (const item of WALL_CURIOSITIES) labels.set(item.id, { title: `Curiosity: ${item.name}` });
  for (const tier of PATRON_RENOWN_MILESTONES) {
    labels.set(tier.id, { title: `Patron’s Whisper Tier ${tier.tier}: ${tier.donationName}` });
  }
  for (const roll of ORCHESTRION_ROLLS) {
    labels.set(roll.id, { title: `Orchestrion Roll #${roll.number}: ${roll.title}` });
  }
  for (const item of FFXVI_ACHIEVEMENTS) labels.set(item.id, { title: `${item.pack} Trophy: ${item.name}` });
  return labels;
}

let labels: Map<string, ProgressLabel> | undefined;

export function getProgressLabel(id: string, spoilerSafe = true): string {
  const entry = (labels ??= buildLabels()).get(id);
  return cleanSpoilerText((spoilerSafe ? entry?.safeTitle : undefined) ?? entry?.title ?? id, spoilerSafe);
}
