import { describe, expect, it } from 'vitest';
import {
  createDefaultState,
  hashPersistedState,
  parsePersistedState,
} from '../src/lib/storage';
import {
  GuideSyncEngine,
  type CloudSyncAdapter,
  type ConditionalWriteResult,
} from '../src/lib/syncEngine';
import type { GuidePersistedState, SyncConflict, SyncStatus } from '../src/types/guide';

const JARGON_PATTERN =
  /firestore|firebase|localstorage|\bjson\b|\buid\b|verified|vault|local mode|concurrent update|quota/i;

function createHarness(initialCloud: Record<string, GuidePersistedState | null> = {}) {
  const cloudStore = new Map<string, GuidePersistedState | null>(Object.entries(initialCloud));
  const localStore = new Map<string, GuidePersistedState>();
  let failNextRead = false;
  let readCalls = 0;
  let writeCalls = 0;

  let currentState = createDefaultState();
  let currentStatus: SyncStatus = 'local-only';
  let currentError: string | null = null;
  let currentConflict: SyncConflict | null = null;

  const adapter: CloudSyncAdapter = {
    readCloud: async (uid: string) => {
      readCalls += 1;
      if (failNextRead) {
        failNextRead = false;
        throw new Error('Simulated offline read failure');
      }
      const doc = cloudStore.get(uid) ?? null;
      return doc ? parsePersistedState(structuredClone(doc)) : null;
    },
    writeCloudConditional: async (
      uid: string,
      nextState: GuidePersistedState,
      expectedRemoteHash: string | null,
    ): Promise<ConditionalWriteResult> => {
      writeCalls += 1;
      const remote = cloudStore.get(uid) ?? null;
      const remoteHash = remote ? hashPersistedState(remote) : null;
      const nextHash = hashPersistedState(nextState);

      if (remoteHash === nextHash) return { status: 'saved', hash: nextHash };
      if (remoteHash !== expectedRemoteHash) {
        return {
          status: 'conflict',
          remoteState: remote
            ? parsePersistedState(structuredClone(remote))
            : createDefaultState(),
          remoteHash,
        };
      }
      cloudStore.set(uid, parsePersistedState(structuredClone(nextState)));
      return { status: 'saved', hash: nextHash };
    },
    readLocal: (uid: string | null) => {
      const val = localStore.get(uid ?? '__guest__');
      return val ? parsePersistedState(structuredClone(val)) : createDefaultState();
    },
    hasLocalRecord: (uid: string | null) => localStore.has(uid ?? '__guest__'),
    writeLocal: (uid: string | null, state: GuidePersistedState) => {
      localStore.set(uid ?? '__guest__', parsePersistedState(structuredClone(state)));
      return true;
    },
  };

  const engine = new GuideSyncEngine(currentState, adapter, {
    onStateChange: (s) => {
      currentState = s;
    },
    onStatusChange: (st) => {
      currentStatus = st;
    },
    onErrorChange: (e) => {
      currentError = e;
    },
    onConflictChange: (c) => {
      currentConflict = c;
    },
  });

  return {
    engine,
    cloudStore,
    localStore,
    setFailNextRead: (v: boolean) => {
      failNextRead = v;
    },
    getReadCalls: () => readCalls,
    getWriteCalls: () => writeCalls,
    getState: () => currentState,
    getStatus: () => currentStatus,
    getError: () => currentError,
    getConflict: () => currentConflict,
  };
}

describe('FFXVI GuideSyncEngine conflict safety, cross-tab alignment, and human errors', () => {
  it('does not recreate a deleted cloud document without an explicit local edit', async () => {
    const initial = parsePersistedState({ checked: { 'hunt-s-atlas': true } });
    const h = createHarness({ 'u-1': initial });
    await h.engine.handleAuthChange('u-1');
    h.cloudStore.delete('u-1');
    h.engine.setLocalState(
      parsePersistedState({ checked: { 'hunt-s-atlas': true, 'hunt-s-svarog': true } }),
    );
    await h.engine.drainCloudWrites();
    expect(h.getStatus()).toBe('conflict');
    expect(h.cloudStore.has('u-1')).toBe(false);

    await h.engine.resolveConflict('cloud');
    expect(h.getState().checked).toEqual({});
    await h.engine.drainCloudWrites();
    expect(h.cloudStore.has('u-1')).toBe(false);

    h.engine.setLocalState(parsePersistedState({ checked: { 'hunt-s-svarog': true } }));
    await h.engine.drainCloudWrites();
    expect(h.cloudStore.get('u-1')?.checked).toEqual({ 'hunt-s-svarog': true });
  });

  it('rejects backup imports from stale account generations and unresolved initial cloud reads', async () => {
    const h = createHarness();
    const pending = h.engine.handleAuthChange('u-1');
    expect(h.engine.canImportBackup(h.engine.getAuthGeneration())).toBe(false);
    await pending;
    const originalGen = h.engine.getAuthGeneration();
    expect(h.engine.canImportBackup(originalGen)).toBe(true);

    await h.engine.handleAuthChange('u-2');
    await h.engine.handleAuthChange('u-1');
    expect(h.engine.canImportBackup(originalGen)).toBe(false);
    expect(h.engine.canImportBackup(h.engine.getAuthGeneration())).toBe(true);
  });

  it('never overwrites an existing cloud save when initial read fails and user retries sync', async () => {
    const cloudSave = parsePersistedState({
      checked: { 'trial-08-tethys': true, 'ach-chronicler': true },
      notes: { 'act-7-notes': 'Ready for Kairos Gate FF Mode' },
    });
    const h = createHarness({ 'u-1': cloudSave });
    h.setFailNextRead(true);

    h.engine.setLocalState(parsePersistedState({ checked: { 'hunt-s-atlas': true } }), true);
    await h.engine.handleAuthChange('u-1');
    expect(h.getStatus()).toBe('error');
    expect(h.getWriteCalls()).toBe(0);
    expect(h.localStore.has('u-1')).toBe(false);

    await h.engine.retrySync();
    expect(h.getReadCalls()).toBe(2);
    expect(h.getWriteCalls()).toBe(0);
    expect(h.getStatus()).toBe('conflict');
    expect(h.cloudStore.get('u-1')?.checked['trial-08-tethys']).toBe(true);
  });

  it('aborts write and opens 3-way conflict across checked, notes, reviewedCutoffs, platform, and bookmark on concurrent update', async () => {
    const h = createHarness({
      'u-1': parsePersistedState({
        checked: { 'hunt-s-atlas': true, 'hunt-s-svarog': true },
        notes: { 'act-2-notes': 'Base Act II pre-timeskip plan' },
        preferences: {
          platform: 'ps5',
          routeBookmark: 'act-2:crystals-curse-cutoff',
          reviewedCutoffs: ['cutoff-pre-timeskip-18'],
        },
      }),
    });
    await h.engine.handleAuthChange('u-1');
    expect(h.getStatus()).toBe('saved');

    // Another device unchecks hunt-s-svarog, checks hunt-s-behemoth, switches platform to steam, advances bookmark, adds cutoff-orichalcum-priority
    h.cloudStore.set(
      'u-1',
      parsePersistedState({
        checked: { 'hunt-s-atlas': true, 'hunt-s-behemoth': true },
        notes: { 'act-2-notes': 'Base Act II pre-timeskip plan' },
        preferences: {
          platform: 'steam',
          routeBookmark: 'act-4:origin-dlc-gate',
          reviewedCutoffs: ['cutoff-pre-timeskip-18', 'cutoff-orichalcum-priority'],
        },
      }),
    );

    // Local device checks hunt-s-gorgimera, edits act-2-notes, and un-reviews cutoff-pre-timeskip-18
    h.engine.setLocalState(
      parsePersistedState({
        checked: { 'hunt-s-atlas': true, 'hunt-s-svarog': true, 'hunt-s-gorgimera': true },
        notes: { 'act-2-notes': 'Cleared all 18 expiring quests before #26' },
        preferences: {
          platform: 'ps5',
          routeBookmark: 'act-2:crystals-curse-cutoff',
          reviewedCutoffs: [],
        },
      }),
      true,
    );
    await h.engine.drainCloudWrites();

    expect(h.getStatus()).toBe('conflict');
    expect(h.engine.getConflictReason()).toBe('concurrent-write');
    expect(h.getConflict()?.addedLocalIds).toEqual(['hunt-s-gorgimera', 'hunt-s-svarog']);
    expect(h.getConflict()?.addedCloudIds).toEqual(['hunt-s-behemoth']);
    expect(h.getConflict()?.differingCutoffIds).toEqual([
      'cutoff-orichalcum-priority',
      'cutoff-pre-timeskip-18',
    ]);

    await h.engine.resolveConflict('merge');
    expect(h.getStatus()).toBe('saved');
    expect(h.cloudStore.get('u-1')?.checked).toEqual({
      'hunt-s-atlas': true,
      'hunt-s-behemoth': true,
      'hunt-s-gorgimera': true,
    });
    expect(h.cloudStore.get('u-1')?.notes['act-2-notes']).toBe(
      'Cleared all 18 expiring quests before #26',
    );
    expect(h.cloudStore.get('u-1')?.preferences).toMatchObject({
      platform: 'steam',
      routeBookmark: 'act-4:origin-dlc-gate',
      reviewedCutoffs: ['cutoff-orichalcum-priority'],
    });
  });

  it('auto-reconciles concurrent preference-only changes without raising a conflict modal', async () => {
    const h = createHarness({
      'u-pref': parsePersistedState({
        checked: { 'hunt-s-atlas': true },
        preferences: { theme: 'dark', activeAct: 1 },
      }),
    });
    await h.engine.handleAuthChange('u-pref');

    h.cloudStore.set(
      'u-pref',
      parsePersistedState({
        checked: { 'hunt-s-atlas': true },
        preferences: { theme: 'light', activeAct: 1 },
      }),
    );
    h.engine.setLocalState(
      parsePersistedState({
        checked: { 'hunt-s-atlas': true },
        preferences: { theme: 'dark', activeAct: 6 },
      }),
      true,
    );
    await h.engine.drainCloudWrites();
    expect(h.getWriteCalls()).toBe(2);
    expect(h.getConflict()).toBeNull();
    expect(h.getStatus()).toBe('saved');
    expect(h.cloudStore.get('u-pref')?.preferences.activeAct).toBe(6);
  });

  it('raises a conflict instead of silently adopting cloud when progress is reset offline before cloud loads', async () => {
    const cloudSave = parsePersistedState({
      checked: { 'hunt-s-atlas': true, 'hunt-s-svarog': true },
      notes: { 'act-1-notes': 'Saved earlier' },
    });
    const h = createHarness({ 'u-reset': cloudSave });
    h.localStore.set('u-reset', parsePersistedState(structuredClone(cloudSave)));
    h.setFailNextRead(true);

    await h.engine.handleAuthChange('u-reset');
    expect(h.getStatus()).toBe('error');

    // Simulate offline resetProgress while cloud has not loaded yet
    h.engine.setLocalState(createDefaultState(), true);
    expect(h.getState().checked).toEqual({ 'hunt-s-atlas': true, 'hunt-s-svarog': true });

    await h.engine.retrySync();
    expect(h.getStatus()).toBe('conflict');
    expect(h.engine.getConflictReason()).toBe('initial-load');
    expect(h.getConflict()?.localState.checked).toEqual({});
    expect(h.getConflict()?.cloudState.checked).toEqual({
      'hunt-s-atlas': true,
      'hunt-s-svarog': true,
    });
    expect(h.cloudStore.get('u-reset')?.checked).toEqual({
      'hunt-s-atlas': true,
      'hunt-s-svarog': true,
    });

    await h.engine.resolveConflict('local');
    expect(h.getStatus()).toBe('saved');
    expect(h.cloudStore.get('u-reset')?.checked).toEqual({});
  });

  it('surfaces writeLocal failure in plain English and preserves late flushed edits during conflict merge', async () => {
    const initial = parsePersistedState({ checked: { 'hunt-s-atlas': true } });
    const h = createHarness({ 'u-flush': initial });
    await h.engine.handleAuthChange('u-flush');

    h.cloudStore.set(
      'u-flush',
      parsePersistedState({ checked: { 'hunt-s-atlas': true, 'hunt-s-svarog': true } }),
    );
    h.engine.setLocalState(
      parsePersistedState({ checked: { 'hunt-s-atlas': true, 'hunt-s-gorgimera': true } }),
      true,
    );
    await h.engine.drainCloudWrites();
    expect(h.getStatus()).toBe('conflict');

    // Late debounced note flushes while conflict modal is open
    h.engine.setLocalState(
      parsePersistedState({
        checked: { 'hunt-s-atlas': true, 'hunt-s-gorgimera': true },
        notes: { 'act-3-notes': 'Late flushed note before merge' },
      }),
      true,
    );
    await h.engine.resolveConflict('merge');
    expect(h.getStatus()).toBe('saved');
    expect(h.cloudStore.get('u-flush')?.notes['act-3-notes']).toBe('Late flushed note before merge');
    expect(h.cloudStore.get('u-flush')?.checked).toEqual({
      'hunt-s-atlas': true,
      'hunt-s-svarog': true,
      'hunt-s-gorgimera': true,
    });

    // Storage full warning when writeLocal returns false
    let errMsg: string | null = null;
    const fullEngine = new GuideSyncEngine(
      createDefaultState(),
      {
        readCloud: async () => parsePersistedState({ checked: { 'hunt-s-pandemonium': true } }),
        writeCloudConditional: async (_u, next) => ({
          status: 'saved',
          hash: hashPersistedState(next),
        }),
        readLocal: () => createDefaultState(),
        writeLocal: () => false,
      },
      {
        onStateChange: () => {},
        onStatusChange: () => {},
        onErrorChange: (e) => {
          errMsg = e;
        },
        onConflictChange: () => {},
      },
    );
    await fullEngine.handleAuthChange('u-full');
    expect(errMsg).toBe(
      'Browser storage is full or unavailable — download a backup to keep your progress safe.',
    );
    expect(errMsg).not.toMatch(JARGON_PATTERN);

    const directOk = fullEngine.setLocalState(
      parsePersistedState({ checked: { 'hunt-s-behemoth': true } }),
      true,
    );
    expect(directOk).toBe(false);
  });

  it('aligns cross-tab SyncMeta so sibling tabs avoid false conflicts and suppressed undo writes', async () => {
    const initial = parsePersistedState({ checked: { 'hunt-s-atlas': true } });
    const h = createHarness({ 'u-tabs': initial });
    await h.engine.handleAuthChange('u-tabs');

    // Sibling tab writes s2 to cloud and broadcasts storage state + SyncMeta
    const s2 = parsePersistedState({
      checked: { 'hunt-s-atlas': true, 'hunt-s-svarog': true },
    });
    const h2 = hashPersistedState(s2);
    h.cloudStore.set('u-tabs', s2);
    h.engine.applyExternalStorageState(s2);
    h.engine.applyExternalSyncMeta('u-tabs', { lastSyncedCloudHash: h2, lastSyncedBase: s2 });

    // Undoing back to initial must NOT be suppressed as matching stale initial hash
    h.engine.setLocalState(initial, true);
    await h.engine.drainCloudWrites();
    expect(h.getStatus()).toBe('saved');
    expect(h.getConflict()).toBeNull();
    expect(h.cloudStore.get('u-tabs')?.checked).toEqual({ 'hunt-s-atlas': true });
  });

  it('keeps guest edits in :guest on conflict, clears :guest on resolution, returns to local-only on sign-out, and avoids auth-switch deadlocks', async () => {
    let clearedGuest = false;
    const cloudStore = new Map<string, GuidePersistedState>([
      ['u-mig', parsePersistedState({ checked: { 'trial-08-tethys': true } })],
    ]);
    const localStore = new Map<string, GuidePersistedState>();
    let status: SyncStatus = 'local-only';

    const engine = new GuideSyncEngine(
      createDefaultState(),
      {
        readCloud: async (uid) => {
          const doc = cloudStore.get(uid) ?? null;
          return doc ? parsePersistedState(structuredClone(doc)) : null;
        },
        writeCloudConditional: async (uid, next) => {
          cloudStore.set(uid, parsePersistedState(structuredClone(next)));
          return { status: 'saved', hash: hashPersistedState(next) };
        },
        readLocal: (uid) => {
          const val = localStore.get(uid ?? '__guest__');
          return val ? parsePersistedState(structuredClone(val)) : createDefaultState();
        },
        hasLocalRecord: (uid) => localStore.has(uid ?? '__guest__'),
        writeLocal: (uid, state) => {
          localStore.set(uid ?? '__guest__', parsePersistedState(structuredClone(state)));
          return true;
        },
        clearLocal: (uid) => {
          if (uid === null) clearedGuest = true;
          localStore.delete(uid ?? '__guest__');
        },
      },
      {
        onStateChange: () => {},
        onStatusChange: (s) => {
          status = s;
        },
        onErrorChange: () => {},
        onConflictChange: () => {},
      },
    );

    engine.setLocalState(parsePersistedState({ checked: { 'hunt-s-atlas': true } }), true);
    await engine.handleAuthChange('u-mig');
    expect(status).toBe('conflict');
    expect(clearedGuest).toBe(false);
    expect(engine.getPersistUid()).toBeNull();

    await engine.resolveConflict('merge');
    expect(status).toBe('saved');
    expect(clearedGuest).toBe(true);
    expect(localStore.has('__guest__')).toBe(false);

    await engine.handleAuthChange(null);
    expect(status).toBe('local-only');
    expect(engine.getActiveUid()).toBeNull();

    // Rapid auth switch during pending read + dispose
    let resolvePending: ((v: GuidePersistedState | null) => void) | null = null;
    const pendingPromise = new Promise<GuidePersistedState | null>((resolve) => {
      resolvePending = resolve;
    });
    let st2: SyncStatus = 'local-only';
    const e2 = new GuideSyncEngine(
      createDefaultState(),
      {
        readCloud: async (u) =>
          u === 'a'
            ? pendingPromise
            : parsePersistedState({ checked: { 'hunt-c-ahriman': true } }),
        writeCloudConditional: async (_u, next) => ({
          status: 'saved',
          hash: hashPersistedState(next),
        }),
        readLocal: () => createDefaultState(),
        writeLocal: () => true,
      },
      {
        onStateChange: () => {},
        onStatusChange: (s) => {
          st2 = s;
        },
        onErrorChange: () => {},
        onConflictChange: () => {},
      },
    );
    const p1 = e2.handleAuthChange('a');
    e2.dispose();
    const p2 = e2.handleAuthChange('b');
    resolvePending!(null);
    await Promise.all([p1, p2]);
    expect(st2).toBe('saved');
  });

  it('formats all cloud sync errors in plain English with zero backend jargon or UID leaks', async () => {
    const cases: readonly [string | undefined, string][] = [
      [
        'permission-denied',
        'Could not sync your save right now. Try signing in again or downloading a backup.',
      ],
      ['unauthenticated', 'Your session expired. Sign in again to resume cloud sync.'],
      [
        'unavailable',
        'Cloud sync is temporarily unavailable. Check your connection and retry.',
      ],
      [
        'deadline-exceeded',
        'Cloud sync is temporarily unavailable. Check your connection and retry.',
      ],
      [
        'resource-exhausted',
        'Cloud sync is temporarily busy. Your progress is still saved on this device.',
      ],
      ['aborted', 'Your save was updated on another device. Click Try again to sync.'],
      ['failed-precondition', 'Your save was updated on another device. Click Try again to sync.'],
      [
        'internal-firestore-quota-uid',
        'Could not reach cloud sync right now — your progress is still saved on this device.',
      ],
      [
        undefined,
        'Could not reach cloud sync right now — your progress is still saved on this device.',
      ],
    ];

    for (const [code, expected] of cases) {
      let msg: string | null = null;
      let status: SyncStatus = 'local-only';
      const errEngine = new GuideSyncEngine(
        createDefaultState(),
        {
          readCloud: async (uid) => {
            const err = new Error(
              `Firestore quota exceeded on /users/${uid}/guides/ff16`,
            ) as Error & { code?: string };
            if (code) err.code = code;
            throw err;
          },
          writeCloudConditional: async () => ({ status: 'saved', hash: 'x' }),
          readLocal: () => createDefaultState(),
          writeLocal: () => true,
        },
        {
          onStateChange: () => {},
          onStatusChange: (s) => {
            status = s;
          },
          onErrorChange: (e) => {
            msg = e;
          },
          onConflictChange: () => {},
        },
      );

      await errEngine.handleAuthChange('secret-uid-42');
      expect(status).toBe('error');
      expect(msg).toBe(expected);
      expect(msg).not.toMatch(JARGON_PATTERN);
      expect(msg).not.toContain('secret-uid-42');
    }
  });

  it('tracks isCleanlySynced across empty cloud docs, pending edits, deleted docs, and authGeneration updates', async () => {
    const observedGenerations: number[] = [];
    const cloudStore = new Map<string, GuidePersistedState | null>();
    const localStore = new Map<string, GuidePersistedState>();
    const engine = new GuideSyncEngine(
      createDefaultState(),
      {
        readCloud: async (uid) => {
          const doc = cloudStore.get(uid) ?? null;
          return doc ? parsePersistedState(structuredClone(doc)) : null;
        },
        writeCloudConditional: async (uid, next, expected) => {
          const remote = cloudStore.get(uid) ?? null;
          const remoteHash = remote ? hashPersistedState(remote) : null;
          const nextHash = hashPersistedState(next);
          if (remoteHash === nextHash) return { status: 'saved', hash: nextHash };
          if (remoteHash !== expected) {
            return {
              status: 'conflict',
              remoteState: remote
                ? parsePersistedState(structuredClone(remote))
                : createDefaultState(),
              remoteHash,
            };
          }
          cloudStore.set(uid, parsePersistedState(structuredClone(next)));
          return { status: 'saved', hash: nextHash };
        },
        readLocal: (uid) => {
          const val = localStore.get(uid ?? '__guest__');
          return val ? parsePersistedState(structuredClone(val)) : createDefaultState();
        },
        hasLocalRecord: (uid) => localStore.has(uid ?? '__guest__'),
        writeLocal: (uid, state) => {
          localStore.set(uid ?? '__guest__', parsePersistedState(structuredClone(state)));
          return true;
        },
      },
      {
        onStateChange: () => {},
        onStatusChange: () => {},
        onErrorChange: () => {},
        onConflictChange: () => {},
        onAuthGenerationChange: (gen) => observedGenerations.push(gen),
      },
    );

    // Signed out -> never cleanly synced
    expect(engine.isCleanlySynced()).toBe(false);

    // Brand-new account with empty cloud doc (pendingEmptyCloudDoc + lastSyncedBase)
    await engine.handleAuthChange('u-empty');
    expect(observedGenerations).toEqual([1]);
    expect(engine.isCleanlySynced()).toBe(true);

    // Local edit makes it dirty until drained
    engine.setLocalState(parsePersistedState({ checked: { 'hunt-s-atlas': true } }), true);
    expect(engine.isCleanlySynced()).toBe(false);
    await engine.drainCloudWrites();
    expect(engine.isCleanlySynced()).toBe(true);

    // Cloud doc deleted remotely -> conflict -> resolve with 'cloud' -> cleanly synced without recreating doc
    cloudStore.delete('u-empty');
    engine.setLocalState(
      parsePersistedState({ checked: { 'hunt-s-atlas': true, 'hunt-s-svarog': true } }),
      true,
    );
    await engine.drainCloudWrites();
    expect(engine.isCleanlySynced()).toBe(false);

    await engine.resolveConflict('cloud');
    expect(engine.isCleanlySynced()).toBe(true);
    expect(cloudStore.has('u-empty')).toBe(false);

    // Sign out increments generation and clears synced flag
    await engine.handleAuthChange(null);
    expect(observedGenerations).toEqual([1, 2]);
    expect(engine.isCleanlySynced()).toBe(false);
  });
});
