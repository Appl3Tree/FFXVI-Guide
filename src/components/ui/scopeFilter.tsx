import { Filter, RotateCcw } from 'lucide-react';
import { ALL_SCOPES } from '../../lib/storage';
import type { ScopeTag } from '../../types/guide';
import { SCOPE_OPTIONS } from './scopeUtils';

const EARLY_SCOPE_OPTIONS = SCOPE_OPTIONS.filter(({ id }) => id !== 'postgame' && id !== 'ng-plus');

interface ScopeFilterBarProps {
  activeScopes: readonly ScopeTag[];
  onToggleScope: (scope: ScopeTag) => void;
  onResetScopes: () => void;
  compact?: boolean;
  caption?: string;
  hideEndgameScopes?: boolean;
}

export function ScopeFilterBar({
  activeScopes,
  onToggleScope,
  onResetScopes,
  compact = false,
  caption,
  hideEndgameScopes = false,
}: ScopeFilterBarProps) {
  const visibleOptions = hideEndgameScopes ? EARLY_SCOPE_OPTIONS : SCOPE_OPTIONS;
  const isNarrowed = activeScopes.length < ALL_SCOPES.length;

  return (
    <div
      role="group"
      aria-label="Scope filters"
      className={compact ? 'space-y-1.5' : 'space-y-2'}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-crest text-[11px] font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
          <Filter className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Scope Filter</span>
          {isNarrowed && (
            <span className="font-sans text-[11px] font-medium normal-case tracking-normal text-[var(--text-muted)]">
              ({visibleOptions.filter(({ id }) => activeScopes.includes(id)).length}/{visibleOptions.length} active)
            </span>
          )}
        </span>
        {isNarrowed && (
          <button
            type="button"
            onClick={onResetScopes}
            className="xvi-btn-ghost xvi-touch-target inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>All Scopes</span>
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {visibleOptions.map((opt) => {
          const active = activeScopes.includes(opt.id);
          const isOnlyActive = active && activeScopes.length === 1;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              disabled={isOnlyActive}
              title={
                isOnlyActive
                  ? 'At least one scope must remain active'
                  : `Toggle ${opt.label} scope`
              }
              onClick={() => onToggleScope(opt.id)}
              className={`xvi-touch-target inline-flex items-center rounded-[2px] border px-2.5 py-1 text-xs font-semibold transition-colors disabled:opacity-80 ${
                active
                  ? 'xvi-badge-gold'
                  : 'border-[var(--border-control)] bg-[var(--bg-inset)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {compact ? opt.shortLabel : opt.label}
            </button>
          );
        })}
      </div>

      {caption && <p className="text-xs text-[var(--text-muted)]">{caption}</p>}
    </div>
  );
}
