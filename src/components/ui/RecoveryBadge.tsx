import { memo } from 'react';
import type { RecoveryStatus } from '../../types/guide';

const RECOVERY_META: Record<
  RecoveryStatus,
  { shortLabel: string; fullLabel: string; badgeClass: string }
> = {
  permanent: {
    shortLabel: 'Permanent — Gone Forever',
    fullLabel: 'Permanent — Gone Forever (Before #26)',
    badgeClass: 'xvi-badge-ember',
  },
  'permanent-crafting-run': {
    shortLabel: 'Permanent This Run',
    fullLabel: 'Permanent This Run — Re-earn in a New Playthrough',
    badgeClass: 'xvi-badge-ember',
  },
  'recoverable-replay': {
    shortLabel: 'Recoverable (Stage Replay)',
    fullLabel: 'Recoverable via Stage Replay at the Arete Stone',
    badgeClass: 'xvi-badge-emerald',
  },
  'recoverable-postgame': {
    shortLabel: 'Recoverable (Clear Save)',
    fullLabel: 'Recoverable via Clear Save / Free Roam',
    badgeClass: 'xvi-badge-emerald',
  },
  'recoverable-migration': {
    shortLabel: 'Recoverable (Migrates to Charon)',
    fullLabel: 'Recoverable — Migrates Automatically to Charon’s Toll',
    badgeClass: 'xvi-badge-emerald',
  },
};

interface RecoveryBadgeProps {
  status: RecoveryStatus;
  compact?: boolean;
  className?: string;
}

export const RecoveryBadge = memo(function RecoveryBadge({
  status,
  compact = false,
  className = '',
}: RecoveryBadgeProps) {
  const meta = RECOVERY_META[status];
  return (
    <span
      className={`${meta.badgeClass} inline-flex items-center rounded-[1px] px-1.5 py-0.5 font-crest text-[10px] font-bold uppercase tracking-wider ${className}`}
    >
      {compact ? meta.shortLabel : meta.fullLabel}
    </span>
  );
});
