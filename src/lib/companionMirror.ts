import { STORY_ACT_META } from '../data/actMeta';
import { ALL_PRE_TIMESKIP_QUEST_IDS, getPlaystyleStepIds } from '../data/progressIds';
import type { PlaystyleMode } from '../types/guide';
import { isPlainRecord, parseRouteBookmark } from './storage';

export const COMPANION_MIRROR_KEY = 'ff-guides:companion:ff16';

export const PICKUPS_STORAGE_PREFIX = 'ff16Guide.pickups.v1';

export interface CompanionLocalSettings {
  playstyle: PlaystyleMode;
  focusMode: boolean;
}

type Checked = Readonly<Record<string, true>>;

const PICKUP_KEY_PATTERN = /^pickup:act[1-7]-[0-9]{2}:[0-9a-f]{1,8}$/;

export function getPickupsStorageKey(uid: string | null): string {
  return uid === null ? PICKUPS_STORAGE_PREFIX : `${PICKUPS_STORAGE_PREFIX}:uid:${uid}`;
}

export function sanitizeCheckedPickups(raw: unknown): Record<string, true> {
  const out: Record<string, true> = {};
  if (!isPlainRecord(raw)) return out;
  let count = 0;
  for (const [k, v] of Object.entries(raw)) {
    if (count >= 300) break;
    if (v === true && PICKUP_KEY_PATTERN.test(k)) {
      out[k] = true;
      count += 1;
    }
  }
  return out;
}

export function readScopedPickups(uid: string | null): Record<string, true> {
  if (typeof window === 'undefined') return {};
  try {
    return sanitizeCheckedPickups(
      JSON.parse(window.localStorage.getItem(getPickupsStorageKey(uid)) ?? 'null'),
    );
  } catch {
    return {};
  }
}

export function writeScopedPickups(uid: string | null, pickups: Record<string, true>): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(
      getPickupsStorageKey(uid),
      JSON.stringify(sanitizeCheckedPickups(pickups)),
    );
    return true;
  } catch {
    return false;
  }
}

export function clearScopedPickups(uid: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(getPickupsStorageKey(uid));
  } catch {
    // Ignore storage removal errors
  }
}

export function sanitizeCompanionSettings(raw: unknown): CompanionLocalSettings {
  const value = isPlainRecord(raw) ? raw : null;
  return {
    playstyle: value?.playstyle === 'story' || value?.playstyle === 'platinum' ? value.playstyle : '100%',
    focusMode: value?.focusMode === true,
  };
}

export function readCompanionSettings(): CompanionLocalSettings {
  try {
    return sanitizeCompanionSettings(JSON.parse(window.localStorage.getItem(COMPANION_MIRROR_KEY) ?? 'null'));
  } catch {
    return sanitizeCompanionSettings(null);
  }
}

export function getNextMissableCutoffInfo(checked: Checked) {
  let remaining = 0;
  for (const id of ALL_PRE_TIMESKIP_QUEST_IDS) {
    if (checked[id] !== true) remaining += 1;
  }
  if (checked['act2-08'] === true) {
    return {
      remaining,
      passed: true,
      label: remaining
        ? `No later permanent cutoff. Drake’s Head has passed with ${remaining} expiring quest${remaining === 1 ? '' : 's'} not recorded.`
        : 'No upcoming permanent missable cutoffs.',
    };
  }
  return {
    remaining,
    passed: false,
    label: `Before #26 Drake’s Head (${remaining} of ${ALL_PRE_TIMESKIP_QUEST_IDS.length} expiring quests open)`,
  };
}

export function isCompanionStepPending(id: string, checked: Checked): boolean {
  return checked[id] !== true || (
    id === 'act2-07' && checked['act2-08'] !== true &&
    ALL_PRE_TIMESKIP_QUEST_IDS.some((questId) => checked[questId] !== true)
  );
}

export function getCompanionStepId(checked: Checked, bookmark: string, playstyle: PlaystyleMode): string | undefined {
  const route = getPlaystyleStepIds(playstyle);
  const saved = parseRouteBookmark(bookmark);
  const guardedCutoff = checked['act2-08'] !== true &&
    ALL_PRE_TIMESKIP_QUEST_IDS.some((id) => checked[id] !== true);
  if (saved && route.includes(saved.stepId) && STORY_ACT_META[saved.act - 1]?.stepIds.includes(saved.stepId)) {
    const bypassesCutoff = guardedCutoff && route.indexOf(saved.stepId) > route.indexOf('act2-07');
    if (!bypassesCutoff && isCompanionStepPending(saved.stepId, checked)) return saved.stepId;
  }
  return route.find((id) => isCompanionStepPending(id, checked));
}

export function buildCompanionMirrorPayload(
  checked: Checked,
  bookmark: string,
  companion: CompanionLocalSettings,
  focusStepId: string | null = null,
  now = new Date(),
) {
  const stepId = (companion.focusMode && focusStepId) || getCompanionStepId(checked, bookmark, companion.playstyle);
  const act = stepId && STORY_ACT_META.find(({ stepIds }) => stepIds.includes(stepId));
  return {
    ...companion,
    currentLabel: stepId && act ? `${act.shortLabel} · Step ${act.stepIds.indexOf(stepId) + 1}/${act.stepCount}` : 'Walkthrough route complete',
    nextCutoff: getNextMissableCutoffInfo(checked).label,
    updatedAt: now.toISOString(),
  };
}

export function writeCompanionMirror(
  checked: Checked,
  bookmark: string,
  companion: CompanionLocalSettings,
  focusStepId?: string | null,
): boolean {
  try {
    window.localStorage.setItem(COMPANION_MIRROR_KEY, JSON.stringify(buildCompanionMirrorPayload(checked, bookmark, companion, focusStepId)));
    return true;
  } catch {
    // The mirror is optional when storage is disabled or full.
    return false;
  }
}
