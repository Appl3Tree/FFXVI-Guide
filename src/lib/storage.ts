import type {
  GuidePersistedState,
  GuidePlatform,
  GuidePreferences,
  ScopeTag,
  SyncConflict,
} from '../types/guide';

export const GUIDE_SLUG = 'ff16' as const;
export const SCHEMA_VERSION = 2 as const;
export const LOCAL_STORAGE_KEY = 'ff16Guide.state.v2';
export const THEME_MIRROR_KEY = 'ff16Guide.theme';
export const AUTH_HINT_KEY = 'ff16Guide.authHint';
export const EXPORT_FORMAT_ID = 'ff-perfect-guide-backup-v2';

export const MAX_IMPORT_BYTES = 1_048_576;
export const MAX_CHECKED_KEYS = 450;

export const VALID_NOTE_KEYS = [
  'act-1-notes',
  'act-2-notes',
  'act-3-notes',
  'act-4-notes',
  'act-5-notes',
  'act-6-notes',
  'act-7-notes',
  'quests-notes',
  'hunts-notes',
  'trials-notes',
  'wall-notes',
  'bestiary-notes',
  'forge-notes',
  'hub-notes',
] as const;

export type ValidNoteKey = (typeof VALID_NOTE_KEYS)[number];

export const MAX_NOTE_KEYS = VALID_NOTE_KEYS.length;
export const MAX_NOTE_LENGTH = 4_000;
// Must stay 1:1 with firestore.rules validCheckedKeys() (`[a-z0-9][a-z0-9_-]{0,31}`).
export const MAX_KEY_LENGTH = 32;
export const MAX_REVIEWED_CUTOFFS = 8;
export const MIN_ACTIVE_ACT = 1;
export const MAX_ACTIVE_ACT = 7;
export const ROUTE_BOOKMARK_PATTERN = /^act-[1-7]:[a-z0-9-]{1,80}$/;

export const VALID_CUTOFF_IDS = [
  'cutoff-pre-timeskip-18',
  'cutoff-ragnarok-darksteel',
  'cutoff-orichalcum-priority',
  'cutoff-ng-plus-accessories',
  'cutoff-sagespire-mats',
  'cutoff-dlc-prereqs',
  'cutoff-eikon-chain-ngp',
  'cutoff-kairos-no-save',
] as const;

export type ValidCutoffId = (typeof VALID_CUTOFF_IDS)[number];

const FORBIDDEN_KEYS: readonly string[] = ['__proto__', 'constructor', 'prototype'];
const OBJECT_PROTO_KEYS_LOWER: Record<string, true> = Object.create(null);
for (const protoKey of Object.getOwnPropertyNames(Object.prototype)) {
  OBJECT_PROTO_KEYS_LOWER[protoKey.toLowerCase()] = true;
}

const VALID_SCOPES: Record<ScopeTag, true> = {
  base: true,
  missable: true,
  postgame: true,
  dlc: true,
  'ng-plus': true,
  'platform-specific': true,
};

const VALID_PLATFORMS: Record<GuidePlatform, true> = {
  ps5: true,
  steam: true,
  epic: true,
  xbox: true,
};

const VALID_CUTOFF_SET: Record<string, true> = Object.create(null);
for (const cutoffId of VALID_CUTOFF_IDS) {
  VALID_CUTOFF_SET[cutoffId] = true;
}

const VALID_NOTE_KEY_SET: Record<string, true> = Object.create(null);
for (const noteKey of VALID_NOTE_KEYS) {
  VALID_NOTE_KEY_SET[noteKey] = true;
}

export const ALL_SCOPES: readonly ScopeTag[] = [
  'base',
  'missable',
  'postgame',
  'dlc',
  'ng-plus',
  'platform-specific',
];

export const DEFAULT_PREFERENCES: GuidePreferences = {
  spoilerSafe: true,
  theme: 'dark',
  platform: 'ps5',
  reviewedCutoffs: [],
  activeAct: 1,
  routeBookmark: '',
  hideCompleted: false,
  activeScopes: ['base', 'missable', 'postgame', 'dlc', 'ng-plus', 'platform-specific'],
};

export function isValidActiveAct(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= MIN_ACTIVE_ACT &&
    value <= MAX_ACTIVE_ACT
  );
}

export function isValidPlatform(value: unknown): value is GuidePlatform {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(VALID_PLATFORMS, value)
  );
}

export function isValidCutoffId(value: unknown): value is ValidCutoffId {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(VALID_CUTOFF_SET, value)
  );
}

export function isValidNoteKey(value: unknown): value is ValidNoteKey {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(VALID_NOTE_KEY_SET, value)
  );
}

export function parseRouteBookmark(
  raw: string,
): { act: number; stepId: string } | null {
  if (typeof raw !== 'string' || !ROUTE_BOOKMARK_PATTERN.test(raw)) return null;
  const colonIdx = raw.indexOf(':');
  const act = Number(raw.slice(4, colonIdx));
  const stepId = raw.slice(colonIdx + 1);
  if (!isValidActiveAct(act)) return null;
  return { act, stepId };
}

export function getLocalStorageKey(uid: string | null): string {
  return uid ? `${LOCAL_STORAGE_KEY}:uid:${uid}` : `${LOCAL_STORAGE_KEY}:guest`;
}

export function createDefaultState(): GuidePersistedState {
  return {
    schemaVersion: SCHEMA_VERSION,
    guideSlug: GUIDE_SLUG,
    checked: {},
    notes: {},
    preferences: {
      ...DEFAULT_PREFERENCES,
      reviewedCutoffs: [],
      activeScopes: [...DEFAULT_PREFERENCES.activeScopes],
    },
  };
}

export function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export const SAFE_STORAGE_KEY_PATTERN = /^[a-z0-9][a-z0-9_-]{0,31}$/;

export function isSafeStorageKey(key: string): boolean {
  if (typeof key !== 'string' || key.length === 0 || key.length > MAX_KEY_LENGTH) {
    return false;
  }
  if (!SAFE_STORAGE_KEY_PATTERN.test(key)) {
    return false;
  }
  const lower = key.toLowerCase();
  return (
    !FORBIDDEN_KEYS.includes(lower) &&
    !OBJECT_PROTO_KEYS_LOWER[lower] &&
    !(key in Object.prototype) &&
    !/^__.*__$/.test(key)
  );
}

function hasDisallowedKey(record: Record<string, unknown>): boolean {
  for (const forbidden of FORBIDDEN_KEYS) {
    if (Object.prototype.hasOwnProperty.call(record, forbidden)) {
      return true;
    }
  }
  for (const key of Object.keys(record)) {
    if (FORBIDDEN_KEYS.includes(key.toLowerCase())) {
      return true;
    }
  }
  return false;
}

export function sanitizeCheckedMap(input: unknown): Record<string, true> {
  const result: Record<string, true> = {};
  let count = 0;
  if (Array.isArray(input)) {
    for (const item of input) {
      if (typeof item === 'string' && isSafeStorageKey(item)) {
        if (!Object.prototype.hasOwnProperty.call(result, item)) {
          if (count >= MAX_CHECKED_KEYS) break;
          result[item] = true;
          count += 1;
        }
      }
    }
    return result;
  }
  if (!isPlainRecord(input)) return result;
  for (const [key, val] of Object.entries(input)) {
    if (!isSafeStorageKey(key) || val !== true) continue;
    if (!Object.prototype.hasOwnProperty.call(result, key)) {
      if (count >= MAX_CHECKED_KEYS) break;
      result[key] = true;
      count += 1;
    }
  }
  return result;
}

export function sanitizeNotesMap(input: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  let count = 0;
  if (!isPlainRecord(input)) return result;
  for (const [key, val] of Object.entries(input)) {
    if (!isValidNoteKey(key) || typeof val !== 'string') continue;
    const trimmed = val.slice(0, MAX_NOTE_LENGTH);
    if (trimmed.trim().length > 0) {
      if (!Object.prototype.hasOwnProperty.call(result, key)) {
        if (count >= MAX_NOTE_KEYS) break;
        count += 1;
      }
      result[key] = trimmed;
    }
  }
  return result;
}

export function sanitizePreferences(input: unknown): GuidePreferences {
  if (!isPlainRecord(input)) {
    return {
      ...DEFAULT_PREFERENCES,
      reviewedCutoffs: [],
      activeScopes: [...DEFAULT_PREFERENCES.activeScopes],
    };
  }
  const spoilerSafe =
    typeof input.spoilerSafe === 'boolean'
      ? input.spoilerSafe
      : DEFAULT_PREFERENCES.spoilerSafe;
  const theme = input.theme === 'light' || input.theme === 'dark' ? input.theme : 'dark';
  const platform: GuidePlatform = isValidPlatform(input.platform)
    ? input.platform
    : DEFAULT_PREFERENCES.platform;
  const activeAct = isValidActiveAct(input.activeAct)
    ? input.activeAct
    : DEFAULT_PREFERENCES.activeAct;
  const routeBookmark =
    typeof input.routeBookmark === 'string' && ROUTE_BOOKMARK_PATTERN.test(input.routeBookmark)
      ? input.routeBookmark
      : '';
  const hideCompleted =
    typeof input.hideCompleted === 'boolean'
      ? input.hideCompleted
      : DEFAULT_PREFERENCES.hideCompleted;

  let activeScopes = [...DEFAULT_PREFERENCES.activeScopes];
  if (Array.isArray(input.activeScopes)) {
    const filtered = input.activeScopes.filter(
      (s): s is ScopeTag =>
        typeof s === 'string' && Object.prototype.hasOwnProperty.call(VALID_SCOPES, s),
    );
    if (filtered.length > 0) {
      activeScopes = Array.from(new Set(filtered));
    }
  }

  let reviewedCutoffs: string[] = [];
  if (Array.isArray(input.reviewedCutoffs)) {
    const clean = Array.from(
      new Set(input.reviewedCutoffs.filter((id): id is ValidCutoffId => isValidCutoffId(id))),
    ).slice(-MAX_REVIEWED_CUTOFFS);
    reviewedCutoffs = clean;
  }

  return {
    spoilerSafe,
    theme,
    platform,
    reviewedCutoffs,
    activeAct,
    routeBookmark,
    hideCompleted,
    activeScopes,
  };
}

export function toCloudPreferences(prefs: GuidePreferences): Record<string, unknown> {
  const sanitized = sanitizePreferences(prefs);
  const out: Record<string, unknown> = {
    spoilerSafe: sanitized.spoilerSafe,
    theme: sanitized.theme,
    platform: sanitized.platform,
    reviewedCutoffs: sanitized.reviewedCutoffs,
    activeAct: sanitized.activeAct,
    hideCompleted: sanitized.hideCompleted,
    activeScopes: sanitized.activeScopes,
  };
  if (sanitized.routeBookmark.length > 0) {
    out.routeBookmark = sanitized.routeBookmark;
  }
  return out;
}

export function parsePersistedState(raw: unknown): GuidePersistedState {
  if (!isPlainRecord(raw)) return createDefaultState();
  return {
    schemaVersion: SCHEMA_VERSION,
    guideSlug: GUIDE_SLUG,
    checked: sanitizeCheckedMap(raw.checked),
    notes: sanitizeNotesMap(raw.notes),
    preferences: sanitizePreferences(raw.preferences),
  };
}

export function hasMeaningfulProgress(state: GuidePersistedState): boolean {
  return (
    Object.keys(state.checked).length > 0 ||
    Object.keys(state.notes).length > 0 ||
    state.preferences.reviewedCutoffs.length > 0
  );
}

export function hashPersistedState(state: GuidePersistedState): string {
  const checkedKeys = Object.keys(state.checked).sort();
  const noteEntries = Object.keys(state.notes)
    .sort()
    .map((k) => [k, state.notes[k]]);
  const scopes = [...state.preferences.activeScopes].sort();
  return JSON.stringify({
    v: SCHEMA_VERSION,
    g: GUIDE_SLUG,
    c: checkedKeys,
    n: noteEntries,
    p: {
      spoilerSafe: state.preferences.spoilerSafe,
      theme: state.preferences.theme,
      platform: state.preferences.platform,
      reviewedCutoffs: [...state.preferences.reviewedCutoffs].sort(),
      activeAct: state.preferences.activeAct,
      routeBookmark: state.preferences.routeBookmark,
      hideCompleted: state.preferences.hideCompleted,
      activeScopes: scopes,
    },
  });
}

export function isSameProgress(a: GuidePersistedState, b: GuidePersistedState): boolean {
  const aChecked = Object.keys(a.checked).sort();
  const bChecked = Object.keys(b.checked).sort();
  if (aChecked.length !== bChecked.length) return false;
  for (let i = 0; i < aChecked.length; i += 1) {
    if (aChecked[i] !== bChecked[i]) return false;
  }
  const aNotes = Object.keys(a.notes).sort();
  const bNotes = Object.keys(b.notes).sort();
  if (aNotes.length !== bNotes.length) return false;
  for (let i = 0; i < aNotes.length; i += 1) {
    const key = aNotes[i]!;
    if (key !== bNotes[i] || a.notes[key] !== b.notes[key]) return false;
  }
  const aReviewed = new Set(a.preferences.reviewedCutoffs);
  const bReviewed = new Set(b.preferences.reviewedCutoffs);
  if (aReviewed.size !== bReviewed.size) return false;
  for (const id of aReviewed) {
    if (!bReviewed.has(id)) return false;
  }
  return true;
}

export function mergeStates(
  local: GuidePersistedState,
  cloud: GuidePersistedState,
  base: GuidePersistedState | null = null,
): GuidePersistedState {
  const mergedChecked: Record<string, true> = {};
  const allCheckedKeys = new Set([
    ...Object.keys(local.checked),
    ...Object.keys(cloud.checked),
  ]);
  for (const key of allCheckedKeys) {
    const inLocal = Object.prototype.hasOwnProperty.call(local.checked, key);
    const inCloud = Object.prototype.hasOwnProperty.call(cloud.checked, key);
    if (inLocal && inCloud) {
      mergedChecked[key] = true;
    } else if (base) {
      const inBase = Object.prototype.hasOwnProperty.call(base.checked, key);
      if (!inBase) {
        mergedChecked[key] = true;
      }
    } else {
      mergedChecked[key] = true;
    }
  }

  const safeSlice = (text: string, maxLen: number): string => {
    if (text.length <= maxLen) return text;
    if (maxLen <= 0) return '';
    const lastCode = text.charCodeAt(maxLen - 1);
    if (lastCode >= 0xd800 && lastCode <= 0xdbff) {
      return text.slice(0, maxLen - 1);
    }
    return text.slice(0, maxLen);
  };

  const mergedNotes: Record<string, string> = {};
  const allNoteKeys = new Set([...Object.keys(local.notes), ...Object.keys(cloud.notes)]);
  const sep = '\n---\n[Cloud]: ';
  const budget = MAX_NOTE_LENGTH - sep.length;
  const maxHalf = Math.floor(budget / 2);

  for (const key of allNoteKeys) {
    const localVal = Object.prototype.hasOwnProperty.call(local.notes, key)
      ? local.notes[key]!
      : undefined;
    const cloudVal = Object.prototype.hasOwnProperty.call(cloud.notes, key)
      ? cloud.notes[key]!
      : undefined;
    const baseVal =
      base && Object.prototype.hasOwnProperty.call(base.notes, key)
        ? base.notes[key]!
        : undefined;

    if (localVal === undefined && cloudVal !== undefined) {
      if (!base || baseVal !== cloudVal) mergedNotes[key] = cloudVal;
    } else if (cloudVal === undefined && localVal !== undefined) {
      if (!base || baseVal !== localVal) mergedNotes[key] = localVal;
    } else if (localVal !== undefined && cloudVal !== undefined) {
      if (localVal.trim() === cloudVal.trim()) {
        mergedNotes[key] = localVal;
      } else if (base && localVal === baseVal) {
        mergedNotes[key] = cloudVal;
      } else if (base && cloudVal === baseVal) {
        mergedNotes[key] = localVal;
      } else {
        const lTrim = localVal.trim();
        const cTrim = cloudVal.trim();
        if (lTrim.length + cTrim.length <= budget) {
          mergedNotes[key] = `${lTrim}${sep}${cTrim}`;
        } else if (lTrim.length <= maxHalf) {
          mergedNotes[key] = `${lTrim}${sep}${safeSlice(cTrim, budget - lTrim.length)}`;
        } else if (cTrim.length <= maxHalf) {
          mergedNotes[key] = `${safeSlice(lTrim, budget - cTrim.length)}${sep}${cTrim}`;
        } else {
          mergedNotes[key] = `${safeSlice(lTrim, maxHalf)}${sep}${safeSlice(cTrim, budget - maxHalf)}`;
        }
      }
    }
  }

  const localReviewedSet = new Set(local.preferences.reviewedCutoffs);
  const cloudReviewedSet = new Set(cloud.preferences.reviewedCutoffs);
  const mergedReviewed = new Set([...localReviewedSet, ...cloudReviewedSet]);
  for (const id of base?.preferences.reviewedCutoffs ?? []) {
    if (!localReviewedSet.has(id) || !cloudReviewedSet.has(id)) {
      mergedReviewed.delete(id);
    }
  }

  const mergedPlatform =
    base &&
    local.preferences.platform === base.preferences.platform &&
    cloud.preferences.platform !== base.preferences.platform
      ? cloud.preferences.platform
      : local.preferences.platform;

  const mergedBookmark = base
    ? local.preferences.routeBookmark === base.preferences.routeBookmark &&
      cloud.preferences.routeBookmark !== base.preferences.routeBookmark
      ? cloud.preferences.routeBookmark
      : local.preferences.routeBookmark
    : local.preferences.routeBookmark || cloud.preferences.routeBookmark;

  return {
    schemaVersion: SCHEMA_VERSION,
    guideSlug: GUIDE_SLUG,
    checked: sanitizeCheckedMap(mergedChecked),
    notes: sanitizeNotesMap(mergedNotes),
    preferences: sanitizePreferences({
      ...local.preferences,
      platform: mergedPlatform,
      routeBookmark: mergedBookmark,
      reviewedCutoffs: [...mergedReviewed].sort(),
    }),
  };
}

export function buildSyncConflict(
  localState: GuidePersistedState,
  cloudState: GuidePersistedState,
): SyncConflict {
  const addedLocalIds = Object.keys(localState.checked)
    .filter((k) => !Object.prototype.hasOwnProperty.call(cloudState.checked, k))
    .sort();
  const addedCloudIds = Object.keys(cloudState.checked)
    .filter((k) => !Object.prototype.hasOwnProperty.call(localState.checked, k))
    .sort();
  const allNoteKeys = new Set([
    ...Object.keys(localState.notes),
    ...Object.keys(cloudState.notes),
  ]);
  const differingNoteKeys = Array.from(allNoteKeys)
    .filter((k) => {
      const lv = Object.prototype.hasOwnProperty.call(localState.notes, k)
        ? localState.notes[k]!
        : '';
      const cv = Object.prototype.hasOwnProperty.call(cloudState.notes, k)
        ? cloudState.notes[k]!
        : '';
      return lv !== cv;
    })
    .sort();
  const localCutoffSet = new Set(localState.preferences.reviewedCutoffs);
  const cloudCutoffSet = new Set(cloudState.preferences.reviewedCutoffs);
  const differingCutoffIds = Array.from(
    new Set([...localCutoffSet, ...cloudCutoffSet]),
  )
    .filter((id) => localCutoffSet.has(id) !== cloudCutoffSet.has(id))
    .sort();

  return {
    localState,
    cloudState,
    addedLocalIds,
    addedCloudIds,
    differingNoteKeys,
    differingCutoffIds,
  };
}

export function serializeBackupJson(
  state: GuidePersistedState,
  guideSlug: string = GUIDE_SLUG,
): string {
  const sanitized = parsePersistedState(state);
  const payload = JSON.stringify({
    format: EXPORT_FORMAT_ID,
    guideSlug,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    checked: Object.keys(sanitized.checked).sort(),
    notes: sanitized.notes,
    preferences: sanitized.preferences,
  });
  if (new TextEncoder().encode(payload).byteLength > MAX_IMPORT_BYTES) {
    throw new Error('This save exceeds the 1 MB backup limit. Shorten notes before exporting.');
  }
  return payload;
}

export function parseAndValidateBackupJson(
  rawText: string,
  expectedGuideSlug: string = GUIDE_SLUG,
): GuidePersistedState {
  if (typeof rawText !== 'string' || rawText.trim().length === 0) {
    throw new Error('Backup file is empty.');
  }
  if (rawText.length > MAX_IMPORT_BYTES) {
    throw new Error('Backup file exceeds the maximum allowed size (1 MB).');
  }
  const byteLength = new TextEncoder().encode(rawText).byteLength;
  if (byteLength > MAX_IMPORT_BYTES) {
    throw new Error('Backup file exceeds the maximum allowed size (1 MB).');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Backup file could not be read. Please choose an unmodified backup file.');
  }
  if (!isPlainRecord(parsed)) {
    throw new Error('Backup file format is invalid.');
  }
  if (hasDisallowedKey(parsed)) {
    throw new Error('Backup file contains disallowed properties.');
  }
  if (parsed.format !== EXPORT_FORMAT_ID) {
    throw new Error('Unsupported backup file format.');
  }
  if (parsed.guideSlug !== expectedGuideSlug) {
    throw new Error('This backup belongs to a different guide and cannot be restored here.');
  }
  if (parsed.schemaVersion !== SCHEMA_VERSION) {
    throw new Error('Unsupported backup file version.');
  }
  if (!Array.isArray(parsed.checked) && !isPlainRecord(parsed.checked)) {
    throw new Error('Backup checklist data is invalid.');
  }
  if (Array.isArray(parsed.checked)) {
    if (parsed.checked.length > MAX_CHECKED_KEYS) {
      throw new Error(`Backup exceeds the maximum of ${MAX_CHECKED_KEYS} checked items.`);
    }
    if (parsed.checked.some((entry) => typeof entry !== 'string' || !isSafeStorageKey(entry))) {
      throw new Error('Backup checklist contains invalid item entries.');
    }
  } else {
    if (hasDisallowedKey(parsed.checked)) {
      throw new Error('Backup checklist contains invalid item entries.');
    }
    const entries = Object.entries(parsed.checked);
    if (entries.length > MAX_CHECKED_KEYS) {
      throw new Error(`Backup exceeds the maximum of ${MAX_CHECKED_KEYS} checked items.`);
    }
    for (const [k, v] of entries) {
      if (!isSafeStorageKey(k) || typeof v !== 'boolean') {
        throw new Error('Backup checklist contains invalid item entries.');
      }
    }
  }

  if (parsed.notes !== undefined) {
    if (!isPlainRecord(parsed.notes)) {
      throw new Error('Backup notes data is invalid.');
    }
    if (hasDisallowedKey(parsed.notes)) {
      throw new Error('Backup notes contain invalid entries.');
    }
    const noteKeys = Object.keys(parsed.notes);
    if (noteKeys.length > MAX_NOTE_KEYS) {
      throw new Error(`Backup exceeds the maximum of ${MAX_NOTE_KEYS} notes.`);
    }
    for (const k of noteKeys) {
      const val = parsed.notes[k];
      if (!isSafeStorageKey(k) || typeof val !== 'string') {
        throw new Error('Backup notes contain invalid entries.');
      }
      if (val.length > MAX_NOTE_LENGTH) {
        throw new Error(
          `Backup contains a note exceeding the maximum length (${MAX_NOTE_LENGTH} characters).`,
        );
      }
    }
  }

  if (parsed.preferences !== undefined) {
    if (!isPlainRecord(parsed.preferences)) {
      throw new Error('Backup settings data is invalid.');
    }
    if (hasDisallowedKey(parsed.preferences)) {
      throw new Error('Backup settings contain disallowed properties.');
    }
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    guideSlug: GUIDE_SLUG,
    checked: sanitizeCheckedMap(parsed.checked),
    notes: sanitizeNotesMap(parsed.notes ?? {}),
    preferences: sanitizePreferences(parsed.preferences),
  };
}
