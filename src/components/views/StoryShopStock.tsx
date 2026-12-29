import { ChevronDown, Store } from 'lucide-react';
import type { StoryStep } from '../../types/guide';
import { BlackthorneAnvilSwordIcon } from '../ui/GameIcons';
import { RecoveryBadge } from '../ui/RecoveryBadge';
import { SpoilerText } from '../ui/SpoilerText';

export function StoryShopStock({ shopUnlocks, forgeUnlocks }: Pick<StoryStep, 'shopUnlocks' | 'forgeUnlocks'>) {
  if (!shopUnlocks?.length && !forgeUnlocks?.length) return null;
  return (
    <details className="xvi-disclosure">
      <summary className="flex items-center justify-between gap-2 px-3.5 py-2.5 font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
        <span className="inline-flex items-center gap-2">
          <Store className="h-4 w-4 shrink-0" aria-hidden="true" />
          New Shop Stock &amp; Recommended Buys
        </span>
        <ChevronDown className="xvi-chevron h-4 w-4 shrink-0" aria-hidden="true" />
      </summary>
      <div className="space-y-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-sm">
        {shopUnlocks?.map(({ trigger, recommendation, merchants }) => (
          <section key={trigger} className="space-y-2">
            <h4 className="font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
              <SpoilerText text={trigger} />
            </h4>
            {recommendation && (
              <p className="callout-gold p-2.5 text-[var(--text-primary)]">
                <strong>Recommended: </strong><SpoilerText text={recommendation} />
              </p>
            )}
            {merchants.map(({ shopId, vendor, items }) => (
              <details key={shopId} open={merchants.length === 1} className="xvi-disclosure">
                <summary className="flex items-center justify-between gap-2 px-3 py-2 font-semibold text-[var(--text-primary)]">
                  <SpoilerText text={vendor} />
                  <ChevronDown className="xvi-chevron h-4 w-4 shrink-0" aria-hidden="true" />
                </summary>
                <ul className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs">
                  {items.map((row) => (
                    <li key={row.item} className="flex items-start justify-between gap-2 py-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                          <SpoilerText text={row.item} />
                          {row.recommended && <span className="xvi-badge-gold px-1.5 py-0.5 text-[10px]">Recommended</span>}
                          {row.migrates && <RecoveryBadge status="recoverable-migration" compact />}
                        </div>
                        <p className="text-[var(--text-muted)]">
                          {row.type}{row.availabilityNote && <> · <SpoilerText text={row.availabilityNote} /></>}
                        </p>
                      </div>
                      <span className="xvi-num shrink-0 text-[var(--text-primary)]">{row.cost}</span>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </section>
        ))}
        {forgeUnlocks?.map((work) => (
          <section key={work.trigger} className="xvi-marginalia p-3">
            <h4 className="flex items-center gap-2 font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
              <BlackthorneAnvilSwordIcon />
              <SpoilerText text={work.crafter} />
            </h4>
            <p className="text-xs text-[var(--text-muted)]"><SpoilerText text={work.trigger} /></p>
            <p className="mt-1 text-[var(--text-secondary)]"><SpoilerText text={work.recommendation} /></p>
          </section>
        ))}
      </div>
    </details>
  );
}
