import { memo } from 'react';
import { AlertTriangle, Award, Coins, MapPin, Shield, Sparkles, Swords } from 'lucide-react';
import type {
  AchievementEntry,
  ChronolithTrialEntry,
  CombatEnemyEntry,
  CuriosityEntry,
  GearEntry,
  NotoriousMarkEntry,
  SideQuestEntry,
} from '../../types/guide';
import { SpoilerRevealTitle, SpoilerText } from '../ui/SpoilerText';

export const EnemyEntryBody = memo(function EnemyEntryBody({
  enemy,
  compact = false,
  revealed = false,
  idLookup,
}: {
  enemy: CombatEnemyEntry;
  compact?: boolean;
  revealed?: boolean;
  idLookup?: ReadonlyMap<string, string>;
}) {
  return (
    <div className={compact ? 'space-y-2.5 text-sm' : 'space-y-3 text-sm'}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-[var(--accent-gold-strong)]" aria-hidden="true" />
          <SpoilerText text={enemy.questOrLocation} revealed={revealed} idLookup={idLookup} />
        </span>
        <span>Realm: {enemy.realm}</span>
        {enemy.medalOfValor && (
          <span className="xvi-badge-gold inline-flex items-center gap-1 rounded-[2px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
            <Award className="h-3 w-3" aria-hidden="true" />
            Medal of Valor
          </span>
        )}
      </div>

      {enemy.keyDrops && (
        <p className="text-xs text-[var(--text-secondary)]">
          <strong className="font-semibold text-[var(--accent-gold-strong)]">Drops: </strong>
          <SpoilerText text={enemy.keyDrops} revealed={revealed} idLookup={idLookup} />
        </p>
      )}

      <div className="grid gap-2.5 md:grid-cols-2">
        <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
          <p className="mb-1 flex items-center gap-1.5 font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-ember-strong)]">
            <Swords className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Boss Tells &amp; Telegraphs</span>
          </p>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
            <SpoilerText text={enemy.telegraphs} revealed={revealed} idLookup={idLookup} />
          </p>
        </div>
        <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
          <p className="mb-1 flex items-center gap-1.5 font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-aether-strong)]">
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Will Gauge, Stagger &amp; Counters</span>
          </p>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
            <SpoilerText text={enemy.staggerAndCounterTips} revealed={revealed} idLookup={idLookup} />
          </p>
        </div>
      </div>
    </div>
  );
});

export const SideQuestEntryBody = memo(function SideQuestEntryBody({
  quest,
  idLookup,
}: {
  quest: SideQuestEntry;
  idLookup?: ReadonlyMap<string, string>;
}) {
  return (
    <div className="space-y-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
      <div className="grid gap-x-4 gap-y-1 sm:grid-cols-2">
        <p>
          <strong className="font-semibold text-[var(--text-primary)]">Giver: </strong>
          <SpoilerText text={quest.giver} idLookup={idLookup} />
        </p>
        <p>
          <strong className="font-semibold text-[var(--text-primary)]">Location: </strong>
          <SpoilerText text={quest.location} idLookup={idLookup} /> ({quest.realm})
        </p>
        <p className="sm:col-span-2">
          <strong className="font-semibold text-[var(--text-primary)]">Unlock / Trigger: </strong>
          <SpoilerText text={quest.unlockGate} idLookup={idLookup} />
        </p>
        {quest.objectives && (
          <p className="sm:col-span-2">
            <strong className="font-semibold text-[var(--text-primary)]">Objectives: </strong>
            <SpoilerText text={quest.objectives} idLookup={idLookup} />
          </p>
        )}
        <p className="sm:col-span-2">
          <strong className="font-semibold text-[var(--accent-gold-strong)]">Rewards: </strong>
          <SpoilerText text={quest.rewards} idLookup={idLookup} />
        </p>
      </div>

      {quest.curiosityReward && (
        <p className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--border-gilded)] bg-[var(--accent-gold-soft)] px-2 py-1 text-xs font-medium text-[var(--accent-gold-strong)]">
          <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Wall of Memories Curiosity: {quest.curiosityReward}</span>
        </p>
      )}

      {quest.cutoffNote && (
        <div className="callout-ember flex items-start gap-2 p-2.5 text-xs text-[var(--text-primary)]">
          <AlertTriangle
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-ember-strong)]"
            aria-hidden="true"
          />
          <p>
            <SpoilerText text={quest.cutoffNote} idLookup={idLookup} />
          </p>
        </div>
      )}
    </div>
  );
});

export const HuntEntryBody = memo(function HuntEntryBody({
  mark,
  idLookup,
}: {
  mark: NotoriousMarkEntry;
  idLookup?: ReadonlyMap<string, string>;
}) {
  return (
    <div className="space-y-2.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <span className="font-semibold text-[var(--text-primary)]">
          Base Lv. {mark.baseLevel} · FF Mode Lv. {mark.ffLevel}
        </span>
        <span className="inline-flex items-center gap-1 text-[var(--accent-gold-strong)]">
          <Coins className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{mark.baseGil.toLocaleString()} Base Gil</span>
        </span>
        <span className="font-medium text-[var(--accent-aether-strong)]">
          +{mark.renown} Renown
        </span>
        <span>Realm: {mark.realm}</span>
      </div>

      <p>
        <strong className="font-semibold text-[var(--text-primary)]">Nearest Obelisk &amp; Site: </strong>
        <SpoilerText text={mark.location} idLookup={idLookup} />
      </p>
      <p>
        <strong className="font-semibold text-[var(--text-primary)]">Board Unlock: </strong>
        <SpoilerText text={mark.unlockCondition} idLookup={idLookup} />
      </p>

      <div
        className={
          mark.craftingCritical
            ? 'callout-gold p-2.5 text-xs text-[var(--text-primary)]'
            : 'rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-2.5 text-xs text-[var(--text-secondary)]'
        }
      >
        <strong className="font-semibold text-[var(--accent-gold-strong)]">
          {mark.craftingCritical ? 'Crafting-Critical Drops (Do Not Sell): ' : 'Key Drops: '}
        </strong>
        <SpoilerText text={mark.keyDrops} idLookup={idLookup} />
      </div>

      <p>
        <strong className="font-semibold text-[var(--accent-ember-strong)]">
          Telegraphs &amp; Stagger Plan:{' '}
        </strong>
        <SpoilerText text={mark.tactics} idLookup={idLookup} />
      </p>
    </div>
  );
});

export const TrialEntryBody = memo(function TrialEntryBody({
  trial,
  idLookup,
}: {
  trial: ChronolithTrialEntry;
  idLookup?: ReadonlyMap<string, string>;
}) {
  const safeEikon = trial.isDlc ? 'Lost Water Eikon (DLC)' : trial.eikon;
  return (
    <div className="space-y-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span>
          <strong className="font-semibold text-[var(--text-primary)]">Eikon: </strong>
          <SpoilerRevealTitle
            safeText={safeEikon}
            realText={trial.eikon}
            itemLabel={trial.chronolithName}
          />
        </span>
        <span>
          <strong className="font-semibold text-[var(--text-primary)]">Final Boss: </strong>
          <SpoilerText text={trial.finalBoss} idLookup={idLookup} />
        </span>
      </div>
      <p>
        <strong className="font-semibold text-[var(--text-primary)]">Field Location: </strong>
        <SpoilerText text={trial.location} idLookup={idLookup} /> ({trial.realm})
      </p>
      <p>
        <strong className="font-semibold text-[var(--accent-gold-strong)]">Accessory Reward: </strong>
        {trial.rewardAccessory} — <SpoilerText text={trial.rewardEffect} idLookup={idLookup} />
      </p>
      <p>
        <strong className="font-semibold text-[var(--accent-aether-strong)]">
          Time-Bonus Strategy:{' '}
        </strong>
        <SpoilerText text={trial.tips} idLookup={idLookup} />
      </p>
    </div>
  );
});

export const CuriosityEntryBody = memo(function CuriosityEntryBody({
  curiosity,
  idLookup,
}: {
  curiosity: CuriosityEntry;
  idLookup?: ReadonlyMap<string, string>;
}) {
  return (
    <div className="space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
      <div className="flex flex-wrap items-center gap-2">
        <span className="xvi-badge-neutral rounded-[2px] px-1.5 py-0.5 text-[11px] font-semibold">
          {curiosity.category}
        </span>
        {curiosity.countsForHoard ? (
          <span className="xvi-badge-gold rounded-[2px] px-1.5 py-0.5 text-[11px] font-semibold">
            Counts for For the Hoard
          </span>
        ) : (
          <span className="xvi-badge-aether rounded-[2px] px-1.5 py-0.5 text-[11px] font-semibold">
            DLC Wall Display
          </span>
        )}
      </div>
      <p>
        <strong className="font-semibold text-[var(--text-primary)]">Unlock: </strong>
        <SpoilerText text={curiosity.unlockCondition} idLookup={idLookup} />
      </p>
    </div>
  );
});

export const GearEntryBody = memo(function GearEntryBody({
  gear,
  idLookup,
}: {
  gear: GearEntry;
  idLookup?: ReadonlyMap<string, string>;
}) {
  return (
    <div className="space-y-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span>
          <strong className="font-semibold text-[var(--text-primary)]">Base: </strong>
          <SpoilerText text={gear.baseStats} idLookup={idLookup} />
        </span>
        {gear.ngPlusStats && (
          <span className="text-[var(--accent-gold-strong)]">
            <strong className="font-semibold">NG+ FF Mode: </strong>
            <SpoilerText text={gear.ngPlusStats} idLookup={idLookup} />
          </span>
        )}
      </div>
      <p>
        <strong className="font-semibold text-[var(--text-primary)]">Source / Recipe: </strong>
        <SpoilerText text={gear.source} idLookup={idLookup} />
      </p>
      {gear.craftTrapWarning && (
        <div className="callout-ember flex items-start gap-2 p-2.5 text-xs font-medium text-[var(--text-primary)]">
          <AlertTriangle
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-ember-strong)]"
            aria-hidden="true"
          />
          <p>
            <SpoilerText text={gear.craftTrapWarning} idLookup={idLookup} />
          </p>
        </div>
      )}
      <p>
        <SpoilerText text={gear.notes} idLookup={idLookup} />
      </p>
    </div>
  );
});

export const AchievementEntryBody = memo(function AchievementEntryBody({
  achievement,
  idLookup,
}: {
  achievement: AchievementEntry;
  idLookup?: ReadonlyMap<string, string>;
}) {
  const realCondition = achievement.conditionReal ?? achievement.conditionSafe;

  return (
    <div className="space-y-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
      <div>
        <strong className="font-semibold text-[var(--text-primary)]">Condition: </strong>
        <SpoilerRevealTitle
          safeText={achievement.conditionSafe}
          realText={realCondition}
          itemLabel={achievement.name}
          idLookup={idLookup}
        />
      </div>
      <p>
        <strong className="font-semibold text-[var(--accent-gold-strong)]">Guide Tip: </strong>
        <SpoilerText text={achievement.guideTip} idLookup={idLookup} />
      </p>
    </div>
  );
});
