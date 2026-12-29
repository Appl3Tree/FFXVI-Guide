import { memo } from 'react';
import { AlertTriangle, Gift, ShieldOff, Swords, Zap } from 'lucide-react';
import type { BossQuickCard as BossQuickCardData } from '../../types/guide';
import { BestiaryEikonCrestIcon } from './GameIcons';
import { SpoilerRevealTitle, SpoilerText } from './SpoilerText';

interface BossQuickCardProps {
  card: BossQuickCardData;
  idLookup?: ReadonlyMap<string, string>;
}

/**
 * Compact, mid-combat scannable Boss Quick-Card rendered at the top of major boss steps.
 * 100% spoiler-safe via SpoilerRevealTitle & SpoilerText and zero inline styles.
 */
export const BossQuickCard = memo(function BossQuickCard({
  card,
  idLookup,
}: BossQuickCardProps) {
  return (
    <section
      aria-label={`Boss Quick-Card: ${card.spoilerSafeName ?? card.name}`}
      className="xvi-boss-card overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--accent-ember-soft)] px-3 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <BestiaryEikonCrestIcon className="h-4 w-4 shrink-0 text-[var(--accent-ember-strong)]" />
          <span className="xvi-badge-ember px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider">
            Boss Quick-Card
          </span>
          <h4 className="font-grimoire text-base font-bold text-[var(--text-primary)]">
            <SpoilerRevealTitle
              safeText={card.spoilerSafeName ?? card.name}
              realText={card.name}
              itemLabel="Boss Quick-Card"
              idLookup={idLookup}
            />
          </h4>
        </div>
      </div>

      <dl className="grid gap-px bg-[var(--border-subtle)] text-xs sm:grid-cols-2 lg:grid-cols-5">
        <div className="bg-[var(--bg-surface)] p-2.5">
          <dt className="mb-0.5 inline-flex items-center gap-1 font-crest text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <Swords className="h-3 w-3 text-[var(--accent-gold-strong)]" aria-hidden="true" />
            <span>Weakness</span>
          </dt>
          <dd className="leading-snug text-[var(--text-secondary)]">
            <SpoilerText text={card.weakness} idLookup={idLookup} />
          </dd>
        </div>

        <div className="bg-[var(--bg-surface)] p-2.5">
          <dt className="mb-0.5 inline-flex items-center gap-1 font-crest text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <ShieldOff className="h-3 w-3 text-[var(--text-muted)]" aria-hidden="true" />
            <span>Immune / Resist</span>
          </dt>
          <dd className="leading-snug text-[var(--text-secondary)]">
            <SpoilerText text={card.immuneResist} idLookup={idLookup} />
          </dd>
        </div>

        <div className="bg-[var(--bg-surface)] p-2.5">
          <dt className="mb-0.5 inline-flex items-center gap-1 font-crest text-[10px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
            <Gift className="h-3 w-3" aria-hidden="true" />
            <span>Key Drop / Steal</span>
          </dt>
          <dd className="font-medium leading-snug text-[var(--text-primary)]">
            <SpoilerText text={card.keyDropOrSteal} idLookup={idLookup} />
          </dd>
        </div>

        <div className="bg-[var(--bg-surface)] p-2.5">
          <dt className="mb-0.5 inline-flex items-center gap-1 font-crest text-[10px] font-bold uppercase tracking-wider text-[var(--accent-aether-strong)]">
            <Zap className="h-3 w-3" aria-hidden="true" />
            <span>Stagger / Break</span>
          </dt>
          <dd className="leading-snug text-[var(--text-secondary)]">
            <SpoilerText text={card.staggerBreak} idLookup={idLookup} />
          </dd>
        </div>

        <div className="bg-[var(--accent-ember-soft)] p-2.5 sm:col-span-2 lg:col-span-1">
          <dt className="mb-0.5 inline-flex items-center gap-1 font-crest text-[10px] font-bold uppercase tracking-wider text-[var(--accent-ember-strong)]">
            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
            <span>Kill-Move Warning</span>
          </dt>
          <dd className="font-medium leading-snug text-[var(--text-primary)]">
            <SpoilerText text={card.killMoveWarning} idLookup={idLookup} />
          </dd>
        </div>
      </dl>
    </section>
  );
});
