import { memo } from 'react';
import { ChevronDown, Clock, Coins, MapPin, Shield } from 'lucide-react';
import type {
  AchievementEntry,
  ChronolithTrialEntry,
  CombatEnemyEntry,
  CuriosityEntry,
  GearEntry,
  NotoriousMarkEntry,
  SideQuestEntry,
} from '../../types/guide';
import {
  BestiaryEikonCrestIcon,
  PatronRenownSealIcon,
  WallOfMemoriesCrestIcon,
  WaxSealAlertIcon,
} from '../ui/GameIcons';
import { RecoveryBadge } from '../ui/RecoveryBadge';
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
            <PatronRenownSealIcon className="h-3 w-3" />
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
            <BestiaryEikonCrestIcon className="h-3.5 w-3.5" />
            <span>Boss Tells &amp; Telegraphs</span>
          </p>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            <SpoilerText text={enemy.telegraphs} revealed={revealed} idLookup={idLookup} />
          </p>
        </div>
        <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
          <p className="mb-1 flex items-center gap-1.5 font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-aether-strong)]">
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Will Gauge, Stagger &amp; Counters</span>
          </p>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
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
    <div className="space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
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
          <WallOfMemoriesCrestIcon className="h-3.5 w-3.5 shrink-0" />
          <span>Wall of Memories Curiosity: {quest.curiosityReward}</span>
        </p>
      )}

      {quest.cutoffNote && (
        <div className="callout-ember space-y-1.5 p-2.5 text-xs text-[var(--text-primary)]">
          <div className="flex flex-wrap items-center gap-1.5">
            <WaxSealAlertIcon className="h-4 w-4 shrink-0 text-[var(--accent-ember-strong)]" />
            <RecoveryBadge
              status={quest.missable ? 'permanent' : 'recoverable-replay'}
              compact
            />
          </div>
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
  showFinalFantasyMode = true,
}: {
  mark: NotoriousMarkEntry;
  idLookup?: ReadonlyMap<string, string>;
  showFinalFantasyMode?: boolean;
}) {
  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <span className="xvi-num text-[var(--text-primary)]">
          Lv.{mark.baseLevel}
          {showFinalFantasyMode ? ` · FF Lv.${mark.ffLevel}` : ''}
        </span>
        {mark.baseExp !== undefined && (
          <span className="xvi-num text-[var(--text-secondary)]">
            {mark.baseExp.toLocaleString()} EXP
          </span>
        )}
        {mark.baseAp !== undefined && (
          <span className="xvi-num text-[var(--accent-gold-strong)]">
            {mark.baseAp} AP
            {showFinalFantasyMode ? ` (FF ${mark.baseAp * 2})` : ''}
          </span>
        )}
        <span className="xvi-num inline-flex items-center gap-1 text-[var(--accent-gold-strong)]">
          <Coins className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {mark.baseGil.toLocaleString()} Gil
            {showFinalFantasyMode ? ` (FF ${(mark.baseGil * 3).toLocaleString()})` : ''}
          </span>
        </span>
        <span className="xvi-num text-[var(--accent-aether-strong)]">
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
  defaultOpenBonuses = false,
  showFinalFantasyMode = true,
}: {
  trial: ChronolithTrialEntry;
  idLookup?: ReadonlyMap<string, string>;
  defaultOpenBonuses?: boolean;
  showFinalFantasyMode?: boolean;
}) {
  const safeEikon = trial.isDlc ? 'Lost Water Eikon (DLC)' : trial.eikon;
  return (
    <div className="space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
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
        {showFinalFantasyMode && trial.ffRewardEffect && (
          <span className="text-[var(--accent-gold-strong)]">
            {' '}
            (<SpoilerText text={trial.ffRewardEffect} idLookup={idLookup} />)
          </span>
        )}
      </p>
      <p>
        <strong className="font-semibold text-[var(--accent-aether-strong)]">
          Time-Bonus Strategy:{' '}
        </strong>
        <SpoilerText text={trial.tips} idLookup={idLookup} />
      </p>

      {/* Predetermined Stage 1–4 Locked Ability Loadouts */}
      <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 space-y-2">
        <p className="font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
          Stage 1–4 Locked Ability Loadouts (Auto-Mastered)
        </p>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {trial.stageLoadouts.map((sl) => (
            <div
              key={`${trial.id}-s${sl.stage}`}
              className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs"
            >
              <p className="font-crest text-[10px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                {sl.label}
              </p>
              <p className="mt-0.5 font-semibold text-[var(--text-primary)]">
                {sl.abilities.join(' + ')}
              </p>
              {sl.actionWaves && (
                <p className="mt-1 text-[11px] leading-snug text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">Action: </strong>
                  <SpoilerText text={sl.actionWaves} idLookup={idLookup} />
                </p>
              )}
              {showFinalFantasyMode && sl.ffWaves && (
                <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-muted)]">
                  <strong className="text-[var(--accent-gold-strong)]">FF Mode: </strong>
                  <SpoilerText text={sl.ffWaves} idLookup={idLookup} />
                </p>
              )}
              {sl.bossNote && (
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  <SpoilerText text={sl.bossNote} idLookup={idLookup} />
                  {showFinalFantasyMode && sl.ffBossNote ? ` (${sl.ffBossNote})` : ''}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Explicit Blind-Player Trap Warning */}
      {trial.trapWarning && (
        <div className="callout-ember flex items-start gap-2 p-3 text-xs leading-relaxed text-[var(--text-primary)]">
          <WaxSealAlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-ember-strong)]" />
          <p>
            <SpoilerText text={trial.trapWarning} idLookup={idLookup} />
          </p>
        </div>
      )}

      {/* Full 10-Technique Battle Technique Time Bonus Table */}
      <details open={defaultOpenBonuses} className="xvi-disclosure min-w-0 max-w-full overflow-hidden">
        <summary className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-semibold text-[var(--text-primary)]">
          <span className="inline-flex items-center gap-2">
            <Clock
              className="h-4 w-4 shrink-0 text-[var(--accent-gold-strong)]"
              aria-hidden="true"
            />
            <span className="font-crest uppercase tracking-wider text-[var(--accent-gold-strong)]">
              Battle Technique Time Bonus Table ({trial.timeBonuses.length} Techniques)
            </span>
          </span>
          <ChevronDown
            className="xvi-chevron h-4 w-4 shrink-0 text-[var(--text-muted)]"
            aria-hidden="true"
          />
        </summary>
        <div className="overflow-x-auto border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-gilded)] bg-[var(--bg-elevated)] font-crest text-[10px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
                <th scope="col" className="px-3 py-2">Technique</th>
                <th scope="col" className="px-3 py-2">Type</th>
                <th scope="col" className="px-3 py-2">Stages</th>
                <th scope="col" className="px-3 py-2">Exact Trigger &amp; Trap Notes</th>
                <th scope="col" className="px-3 py-2 text-right">Bonus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {trial.timeBonuses.map((row) => {
                const kindClass =
                  row.kind === 'Universal'
                    ? 'xvi-badge-neutral'
                    : row.kind === 'Feat'
                      ? 'xvi-badge-aether'
                      : 'xvi-badge-gold';
                const timeClass =
                  row.seconds >= 15
                    ? 'xvi-badge-ember'
                    : row.seconds >= 12
                      ? 'xvi-badge-gold'
                      : row.seconds >= 6
                        ? 'xvi-badge-aether'
                        : 'xvi-badge-neutral';
                return (
                  <tr
                    key={`${trial.id}-${row.technique}`}
                    className={row.trapNote ? 'bg-[var(--accent-ember-soft)]' : ''}
                  >
                    <th
                      scope="row"
                      className="whitespace-nowrap px-3 py-2 font-semibold text-[var(--text-primary)]"
                    >
                      {row.technique}
                    </th>
                    <td className="whitespace-nowrap px-3 py-2">
                      <span
                        className={`${kindClass} inline-block rounded-[1px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider`}
                      >
                        {row.kind}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-[11px] text-[var(--text-muted)]">
                      {row.stages}
                    </td>
                    <td className="px-3 py-2 leading-snug text-[var(--text-secondary)]">
                      <SpoilerText text={row.trigger} idLookup={idLookup} />
                      {row.trapNote && (
                        <span className="mt-1 block font-semibold text-[var(--accent-ember-strong)]">
                          ⚠ <SpoilerText text={row.trapNote} idLookup={idLookup} />
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-right">
                      <span
                        className={`${timeClass} xvi-num inline-block px-2 py-0.5 text-[11px] font-bold`}
                      >
                        +{row.seconds}s
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>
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
    <div className="space-y-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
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
  showFinalFantasyMode = true,
}: {
  gear: GearEntry;
  idLookup?: ReadonlyMap<string, string>;
  showFinalFantasyMode?: boolean;
}) {
  return (
    <div className="space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span>
          <strong className="font-semibold text-[var(--text-primary)]">Base: </strong>
          <SpoilerText text={gear.baseStats} idLookup={idLookup} />
        </span>
        {showFinalFantasyMode && gear.ngPlusStats && (
          <span className="text-[var(--accent-gold-strong)]">
            <strong className="font-semibold">Final Fantasy Mode: </strong>
            <SpoilerText text={gear.ngPlusStats} idLookup={idLookup} />
          </span>
        )}
      </div>
      <p>
        <strong className="font-semibold text-[var(--text-primary)]">Where to get it: </strong>
        <SpoilerText text={gear.source} idLookup={idLookup} />
      </p>
      {gear.craftTrapWarning && (
        <div className="callout-ember space-y-1.5 p-2.5 text-xs font-medium text-[var(--text-primary)]">
          <div className="flex flex-wrap items-center gap-1.5">
            <WaxSealAlertIcon className="h-4 w-4 shrink-0 text-[var(--accent-ember-strong)]" />
            <RecoveryBadge status="permanent-crafting-run" compact />
          </div>
          <p>
            <SpoilerText text={gear.craftTrapWarning} idLookup={idLookup} />
          </p>
        </div>
      )}
      <p>
        <SpoilerText text={gear.notes} idLookup={idLookup} />
      </p>
      {showFinalFantasyMode && gear.endgameNotes && (
        <p><SpoilerText text={gear.endgameNotes} idLookup={idLookup} /></p>
      )}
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
    <div className="space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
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
