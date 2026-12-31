import { ALL_SCOPES } from '../../lib/storage';
import type { ScopeTag } from '../../types/guide';

export interface ScopeOption {
  id: ScopeTag;
  label: string;
  shortLabel: string;
}

export const SCOPE_OPTIONS: readonly ScopeOption[] = [
  { id: 'base', label: 'Base Game', shortLabel: 'Base' },
  { id: 'missable', label: 'Expiring / Traps', shortLabel: 'Missable' },
  { id: 'dlc', label: 'DLCs (Echoes & Tide)', shortLabel: 'DLC' },
  { id: 'postgame', label: 'Postgame & Endgame', shortLabel: 'Postgame' },
  { id: 'ng-plus', label: 'New Game+ Mode', shortLabel: 'NG+' },
  { id: 'platform-specific', label: 'Platform / Bonus', shortLabel: 'Bonus' },
];

export function matchesScope(
  tags: readonly ScopeTag[],
  activeScopes: readonly ScopeTag[],
): boolean {
  if (activeScopes.length >= ALL_SCOPES.length) return true;
  if (tags.length === 0) return true;
  return tags.some((tag) => activeScopes.includes(tag));
}
