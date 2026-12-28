import { useState } from 'react';
import { AlertTriangle, Cloud, GitMerge, Laptop, LogOut } from 'lucide-react';
import { getProgressLabel } from '../../data/progressLabels';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { ModalShell } from './ModalShell';
import { cleanDisplayText } from './prose';

export function SyncConflictModal() {
  const { conflict, resolveConflict, signOut, state } = useGuideProgress();
  const [busyChoice, setBusyChoice] = useState<'local' | 'cloud' | 'merge' | 'signout' | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!conflict) return null;

  const spoilerSafe = state.preferences.spoilerSafe;
  const localTotal = Object.keys(conflict.localState.checked).length;
  const cloudTotal = Object.keys(conflict.cloudState.checked).length;

  const handleResolve = async (choice: 'local' | 'cloud' | 'merge') => {
    if (busyChoice !== null) return;
    setErrorMessage(null);
    setBusyChoice(choice);
    try {
      await resolveConflict(choice);
    } catch {
      setErrorMessage('Could not finish syncing right now. Please try again in a moment.');
    } finally {
      setBusyChoice(null);
    }
  };

  const handleSignOut = async () => {
    if (busyChoice !== null) return;
    setErrorMessage(null);
    setBusyChoice('signout');
    try {
      await signOut();
    } catch {
      setErrorMessage('Could not sign out right now. Please try again in a moment.');
    } finally {
      setBusyChoice(null);
    }
  };

  return (
    <ModalShell
      open={true}
      onClose={() => {}}
      closeDisabled={true}
      title="Choose How to Combine Your Progress"
      subtitle="We found different codex progress on this device and in your cloud save. Pick how you want to continue."
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        {errorMessage && (
          <div role="alert" className="callout-ember flex items-start gap-2.5 p-3 text-sm">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-ember-strong)]"
              aria-hidden="true"
            />
            <p className="text-[var(--text-primary)]">{errorMessage}</p>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-[2px] border border-[var(--border-control)] bg-[var(--bg-elevated)] p-3.5">
            <div className="flex items-center gap-2 font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-strong)]">
              <Laptop className="h-4 w-4" aria-hidden="true" />
              <span>This Device</span>
            </div>
            <p className="mt-1 font-crest text-lg font-bold tabular-nums text-[var(--text-primary)]">
              {localTotal} completed {localTotal === 1 ? 'item' : 'items'}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              {conflict.addedLocalIds.length} unique{' '}
              {conflict.addedLocalIds.length === 1 ? 'item' : 'items'} only checked here
            </p>
            {conflict.addedLocalIds.length > 0 && (
              <ul className="mt-2 space-y-1 border-t border-[var(--border-subtle)] pt-2 text-xs text-[var(--text-secondary)]">
                {conflict.addedLocalIds.slice(0, 5).map((id) => (
                  <li key={id} className="truncate">
                    • {cleanDisplayText(getProgressLabel(id, spoilerSafe), spoilerSafe)}
                  </li>
                ))}
                {conflict.addedLocalIds.length > 5 && (
                  <li className="text-[var(--text-muted)]">
                    + {conflict.addedLocalIds.length - 5} more
                  </li>
                )}
              </ul>
            )}
          </div>

          <div className="rounded-[2px] border border-[var(--border-control)] bg-[var(--bg-elevated)] p-3.5">
            <div className="flex items-center gap-2 font-crest text-xs font-bold uppercase tracking-wider text-[var(--accent-aether-strong)]">
              <Cloud className="h-4 w-4" aria-hidden="true" />
              <span>Cloud Save</span>
            </div>
            <p className="mt-1 font-crest text-lg font-bold tabular-nums text-[var(--text-primary)]">
              {cloudTotal} completed {cloudTotal === 1 ? 'item' : 'items'}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              {conflict.addedCloudIds.length} unique{' '}
              {conflict.addedCloudIds.length === 1 ? 'item' : 'items'} only checked in cloud
            </p>
            {conflict.addedCloudIds.length > 0 && (
              <ul className="mt-2 space-y-1 border-t border-[var(--border-subtle)] pt-2 text-xs text-[var(--text-secondary)]">
                {conflict.addedCloudIds.slice(0, 5).map((id) => (
                  <li key={id} className="truncate">
                    • {cleanDisplayText(getProgressLabel(id, spoilerSafe), spoilerSafe)}
                  </li>
                ))}
                {conflict.addedCloudIds.length > 5 && (
                  <li className="text-[var(--text-muted)]">
                    + {conflict.addedCloudIds.length - 5} more
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>

        {(conflict.differingNoteKeys.length > 0 || conflict.differingCutoffIds.length > 0) && (
          <div className="callout-gold space-y-1 p-3 text-xs text-[var(--text-primary)]">
            {conflict.differingNoteKeys.length > 0 && (
              <p>
                • {conflict.differingNoteKeys.length} differing marginal{' '}
                {conflict.differingNoteKeys.length === 1 ? 'note' : 'notes'} (Merge keeps both
                versions cleanly).
              </p>
            )}
            {conflict.differingCutoffIds.length > 0 && (
              <p>
                • {conflict.differingCutoffIds.length} differing reviewed cutoff{' '}
                {conflict.differingCutoffIds.length === 1 ? 'marker' : 'markers'}.
              </p>
            )}
          </div>
        )}

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            disabled={busyChoice !== null}
            onClick={() => void handleResolve('merge')}
            className="xvi-seal-cta xvi-touch-target inline-flex flex-1 items-center justify-center gap-2 px-4 py-2.5 text-xs disabled:opacity-60"
          >
            <GitMerge className="h-4 w-4" aria-hidden="true" />
            <span>
              {busyChoice === 'merge' ? 'Merging…' : 'Merge Both (Recommended)'}
            </span>
          </button>
          <button
            type="button"
            disabled={busyChoice !== null}
            onClick={() => void handleResolve('local')}
            className="xvi-btn-ghost xvi-touch-target inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            <Laptop className="h-4 w-4" aria-hidden="true" />
            <span>{busyChoice === 'local' ? 'Keeping…' : 'Keep This Device'}</span>
          </button>
          <button
            type="button"
            disabled={busyChoice !== null}
            onClick={() => void handleResolve('cloud')}
            className="xvi-btn-ghost xvi-touch-target inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            <Cloud className="h-4 w-4" aria-hidden="true" />
            <span>{busyChoice === 'cloud' ? 'Loading…' : 'Keep Cloud Save'}</span>
          </button>
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-3">
          <button
            type="button"
            disabled={busyChoice !== null}
            onClick={() => void handleSignOut()}
            className="xvi-btn-ghost xvi-touch-target inline-flex w-full items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] disabled:opacity-60 sm:w-auto"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {busyChoice === 'signout'
                ? 'Signing Out…'
                : 'Sign Out (Keep Device & Cloud Separate)'}
            </span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export default SyncConflictModal;
