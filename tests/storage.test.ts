import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getFirebaseServices } from '../src/lib/firebase';
import { firebaseAuthOrigin } from '../src/lib/firebaseAuthDomain';
import {
  firebaseEnabled,
  GUIDE_SLUG as FIREBASE_GUIDE_SLUG,
} from '../src/lib/firebaseConfig';
import { cleanSpoilerText, redactSpoilers } from '../src/lib/spoiler';
import {
  AUTH_HINT_KEY,
  buildSyncConflict,
  createDefaultState,
  EXPORT_FORMAT_ID,
  getLocalStorageKey,
  GUIDE_SLUG,
  hashPersistedState,
  hasMeaningfulProgress,
  isSafeStorageKey,
  isSameProgress,
  isValidNoteKey,
  LOCAL_STORAGE_KEY,
  MAX_CHECKED_KEYS,
  MAX_IMPORT_BYTES,
  MAX_KEY_LENGTH,
  MAX_NOTE_KEYS,
  MAX_NOTE_LENGTH,
  MAX_REVIEWED_CUTOFFS,
  mergeStates,
  parseAndValidateBackupJson,
  parsePersistedState,
  parseRouteBookmark,
  SAFE_STORAGE_KEY_PATTERN,
  sanitizeCheckedMap,
  sanitizePreferences,
  SCHEMA_VERSION,
  serializeBackupJson,
  THEME_MIRROR_KEY,
  toCloudPreferences,
  VALID_CUTOFF_IDS,
  VALID_NOTE_KEYS,
} from '../src/lib/storage';

const JARGON_PATTERN = /firebase|firestore|localstorage|\bjson\b|\buid\b|verified|vault|local mode/i;

describe('FFXVI storage, sync conflict merge, backup validation, and spoiler redaction', () => {
  it('uses ff16 storage keys and defaults to Spoiler-Safe Mode ON, dark theme, PS5, and Act 1', () => {
    expect(GUIDE_SLUG).toBe('ff16');
    expect(SCHEMA_VERSION).toBe(2);
    expect(MAX_CHECKED_KEYS).toBe(450);
    expect(VALID_NOTE_KEYS.length).toBe(14);
    expect(MAX_NOTE_KEYS).toBe(14);
    expect(LOCAL_STORAGE_KEY).toBe('ff16Guide.state.v2');
    expect(THEME_MIRROR_KEY).toBe('ff16Guide.theme');
    expect(AUTH_HINT_KEY).toBe('ff16Guide.authHint');
    expect(EXPORT_FORMAT_ID).toBe('ff-perfect-guide-backup-v2');
    expect(getLocalStorageKey(null)).toBe('ff16Guide.state.v2:guest');
    expect(getLocalStorageKey('abc')).toBe('ff16Guide.state.v2:uid:abc');

    const s = createDefaultState();
    expect(s.schemaVersion).toBe(2);
    expect(s.guideSlug).toBe('ff16');
    expect(s.preferences).toEqual({
      spoilerSafe: true,
      theme: 'dark',
      platform: 'ps5',
      reviewedCutoffs: [],
      activeAct: 1,
      routeBookmark: '',
      hideCompleted: false,
      activeScopes: ['base', 'missable', 'postgame', 'dlc', 'ng-plus', 'platform-specific'],
    });
  });

  it('sanitizes activeAct (1..7, default 1), routeBookmark regex, and cloud preferences round-trip', () => {
    expect(sanitizePreferences({ activeAct: 1 }).activeAct).toBe(1);
    expect(sanitizePreferences({ activeAct: 4 }).activeAct).toBe(4);
    expect(sanitizePreferences({ activeAct: 7 }).activeAct).toBe(7);
    for (const invalidAct of [0, -1, 8, 1.5, Number.NaN, '3', null]) {
      expect(sanitizePreferences({ activeAct: invalidAct }).activeAct).toBe(1);
    }

    for (const valid of [
      'act-1:phoenix-gate-prologue',
      'act-2:crystals-curse-cutoff',
      'act-5:sagespire-echoes',
      'act-7:kairos-gate-ff-mode',
      `act-7:${'a'.repeat(80)}`,
    ]) {
      const parsed = parsePersistedState({ preferences: { routeBookmark: valid } });
      expect(parsed.preferences.routeBookmark).toBe(valid);
      expect(parseRouteBookmark(valid)).not.toBeNull();
    }

    expect(parseRouteBookmark('act-1:phoenix-gate-prologue')).toEqual({
      act: 1,
      stepId: 'phoenix-gate-prologue',
    });
    expect(parseRouteBookmark('act-7:kairos-gate-ff-mode')).toEqual({
      act: 7,
      stepId: 'kairos-gate-ff-mode',
    });

    for (const invalid of [
      '',
      'act-0:prologue',
      'act-8:invalid-act',
      'act--1:neg',
      'act-01:leading-zero',
      'act-1:../traversal',
      'act-1:UPPERCASE',
      `act-1:${'a'.repeat(81)}`,
      'ch-1:wrong-prefix',
    ]) {
      expect(
        parsePersistedState({ preferences: { routeBookmark: invalid } }).preferences.routeBookmark,
      ).toBe('');
      expect(parseRouteBookmark(invalid)).toBeNull();
    }

    // Empty routeBookmark is omitted from Firestore payload so rules regex never rejects ''
    const defaultState = createDefaultState();
    const cloudEmpty = toCloudPreferences(defaultState.preferences);
    expect(cloudEmpty).not.toHaveProperty('routeBookmark');
    expect(hashPersistedState(parsePersistedState({ preferences: cloudEmpty }))).toBe(
      hashPersistedState(defaultState),
    );

    const bookmarkedState = parsePersistedState({
      preferences: { routeBookmark: 'act-2:crystals-curse-cutoff' },
    });
    const cloudBookmarked = toCloudPreferences(bookmarkedState.preferences);
    expect(cloudBookmarked.routeBookmark).toBe('act-2:crystals-curse-cutoff');
    expect(hashPersistedState(parsePersistedState({ preferences: cloudBookmarked }))).toBe(
      hashPersistedState(bookmarkedState),
    );
  });

  it('hashes deterministically and merges sync conflicts without dropping notes or cutoffs', () => {
    const local = parsePersistedState({
      checked: { 'hunt-s-atlas': true, 'quest-pre-01-food': true },
      notes: { 'act-2-notes': 'Finish all 18 pre-timeskip quests before #26' },
      preferences: { reviewedCutoffs: ['cutoff-pre-timeskip-18'] },
    });
    const cloud = parsePersistedState({
      checked: { 'hunt-s-atlas': true, 'trial-08-tethys': true },
      notes: {
        'act-2-notes': 'Hold Ragnarok and Darksteel for Gotterdammerung',
        'forge-notes': 'Craft Gotterdammerung before Tonberry Knife',
      },
      preferences: { reviewedCutoffs: ['cutoff-orichalcum-priority'] },
    });
    expect(isSameProgress(local, cloud)).toBe(false);
    expect(hashPersistedState(local)).not.toBe(hashPersistedState(cloud));

    const conflict = buildSyncConflict(local, cloud);
    expect(conflict.addedLocalIds).toEqual(['quest-pre-01-food']);
    expect(conflict.addedCloudIds).toEqual(['trial-08-tethys']);
    expect(conflict.differingNoteKeys).toEqual(['act-2-notes', 'forge-notes']);
    expect(conflict.differingCutoffIds).toEqual([
      'cutoff-orichalcum-priority',
      'cutoff-pre-timeskip-18',
    ]);

    const merged = mergeStates(local, cloud);
    expect(merged.schemaVersion).toBe(2);
    expect(merged.guideSlug).toBe('ff16');
    expect(Object.keys(merged.checked).sort()).toEqual([
      'hunt-s-atlas',
      'quest-pre-01-food',
      'trial-08-tethys',
    ]);
    expect(merged.notes['act-2-notes']).toContain('18 pre-timeskip');
    expect(merged.notes['act-2-notes']).toContain(
      '[Cloud]: Hold Ragnarok and Darksteel for Gotterdammerung',
    );
    expect(merged.notes['forge-notes']).toBe('Craft Gotterdammerung before Tonberry Knife');
    expect(merged.preferences.reviewedCutoffs).toEqual([
      'cutoff-orichalcum-priority',
      'cutoff-pre-timeskip-18',
    ]);
  });

  it('drops unknown note keys safely while keeping all 14 allowlisted scratchpad keys', () => {
    for (const validKey of [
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
    ]) {
      expect(isValidNoteKey(validKey)).toBe(true);
    }
    for (const invalidKey of ['global', 'act-0-notes', 'act-8-notes', 'ch-1-notes', 'unknown-notes']) {
      expect(isValidNoteKey(invalidKey)).toBe(false);
    }

    const parsed = parsePersistedState({
      notes: {
        'act-1-notes': 'Keep this note',
        'forge-notes': 'Save 3 Orichalcum for Gotterdammerung',
        'unknown-scratchpad': 'Should be dropped',
        'act-8-notes': 'Out of range act note',
        global: 'Legacy key dropped',
      },
    });
    expect(parsed.notes).toEqual({
      'act-1-notes': 'Keep this note',
      'forge-notes': 'Save 3 Orichalcum for Gotterdammerung',
    });

    const imported = parseAndValidateBackupJson(
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: ['hunt-s-atlas'],
        notes: {
          'act-1-notes': 'Valid note',
          'legacy-unknown-key': 'Dropped safely on import',
        },
      }),
      GUIDE_SLUG,
    );
    expect(imported.notes).toEqual({ 'act-1-notes': 'Valid note' });
  });

  it('preserves both long conflicting notes proportionally and avoids splitting surrogate pairs', () => {
    const merged = mergeStates(
      parsePersistedState({ notes: { 'act-1-notes': 'A'.repeat(MAX_NOTE_LENGTH) } }),
      parsePersistedState({ notes: { 'act-1-notes': 'B'.repeat(MAX_NOTE_LENGTH) } }),
    );
    expect(merged.notes['act-1-notes']!.length).toBeLessThanOrEqual(MAX_NOTE_LENGTH);
    expect(merged.notes['act-1-notes']).toContain('AAA');
    expect(merged.notes['act-1-notes']).toContain('[Cloud]: BBB');

    const emojiMerged = mergeStates(
      parsePersistedState({ notes: { 'act-3-notes': '⚔️'.repeat(1500) } }),
      parsePersistedState({ notes: { 'act-3-notes': '🛡️'.repeat(1500) } }),
    );
    const val = emojiMerged.notes['act-3-notes']!;
    expect(val.length).toBeLessThanOrEqual(MAX_NOTE_LENGTH);
    for (let i = 0; i < val.length; i += 1) {
      const code = val.charCodeAt(i);
      if (code >= 0xd800 && code <= 0xdbff) {
        const next = val.charCodeAt(i + 1);
        expect(next >= 0xdc00 && next <= 0xdfff).toBe(true);
      }
    }
  });

  it('round-trips valid backups and refuses oversize imports, wrong slug, bad counts, and never leaks untrusted keys or jargon', () => {
    const state = parsePersistedState({
      checked: { 'hunt-s-atlas': true, 'trial-08-tethys': true },
      notes: { 'forge-notes': 'Keep all 7 Eikon swords for Everdark Reforged chain in NG+' },
      preferences: {
        spoilerSafe: false,
        theme: 'light',
        platform: 'steam',
        reviewedCutoffs: ['cutoff-pre-timeskip-18', 'cutoff-eikon-chain-ngp'],
        activeAct: 7,
        routeBookmark: 'act-7:kairos-gate-circle-20',
      },
    });
    const payload = serializeBackupJson(state, GUIDE_SLUG);
    expect(parseAndValidateBackupJson(payload, GUIDE_SLUG)).toEqual(state);

    const errorPayloads: readonly [string, string][] = [
      ['', 'empty'],
      ['x'.repeat(MAX_IMPORT_BYTES + 1), 'char fast-path oversize'],
      ['界'.repeat(400_000), 'utf-8 byte oversize'],
      ['{not-valid', 'malformed'],
      ['[]', 'non-object root'],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: 'secret-other-guide-999',
          schemaVersion: 2,
          checked: [],
        }),
        'wrong slug',
      ],
      [
        JSON.stringify({
          format: 'unknown-format-xyz',
          guideSlug: GUIDE_SLUG,
          schemaVersion: 2,
          checked: [],
        }),
        'wrong format',
      ],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: GUIDE_SLUG,
          schemaVersion: 99,
          checked: [],
        }),
        'wrong schema version',
      ],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: GUIDE_SLUG,
          schemaVersion: 2,
          checked: Array.from({ length: MAX_CHECKED_KEYS + 1 }, (_, i) => `item-${i}`),
        }),
        'too many checked items',
      ],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: GUIDE_SLUG,
          schemaVersion: 2,
          checked: [],
          notes: Object.fromEntries(
            Array.from({ length: MAX_NOTE_KEYS + 1 }, (_, i) => [`note-${i}`, 'hi']),
          ),
        }),
        'too many notes',
      ],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: GUIDE_SLUG,
          schemaVersion: 2,
          checked: [],
          notes: { 'secret-note-key-xyz': 'a'.repeat(MAX_NOTE_LENGTH + 1) },
        }),
        'oversize note',
      ],
    ];

    for (const [badInput, label] of errorPayloads) {
      let caught: Error | null = null;
      try {
        parseAndValidateBackupJson(badInput, GUIDE_SLUG);
      } catch (err) {
        caught = err as Error;
      }
      expect(caught, `expected error for ${label}`).toBeInstanceOf(Error);
      expect(caught!.message).not.toMatch(JARGON_PATTERN);
      expect(caught!.message).not.toContain('secret-note-key-xyz');
      expect(caught!.message).not.toContain('secret-other-guide-999');
      expect(caught!.message).not.toContain('unknown-format-xyz');
    }
  });

  it('rejects prototype keys, BiDi/control chars, and polluted objects on backup import without echoing keys', () => {
    expect(isSafeStorageKey('Constructor')).toBe(false);
    expect(isSafeStorageKey('PROTOTYPE')).toBe(false);
    expect(isSafeStorageKey('__PROTO__')).toBe(false);
    expect(isSafeStorageKey('__proto__')).toBe(false);
    expect(isSafeStorageKey('toString')).toBe(false);
    expect(isSafeStorageKey('TOSTRING')).toBe(false);
    expect(isSafeStorageKey('hasOwnProperty')).toBe(false);
    expect(isSafeStorageKey('__custom__')).toBe(false);
    expect(MAX_KEY_LENGTH).toBe(32);
    expect(isSafeStorageKey('hunt-s-atlas')).toBe(true);
    expect(isSafeStorageKey('act_7_note')).toBe(true);
    expect(isSafeStorageKey('a'.repeat(32))).toBe(true);

    for (const unsafeKey of [
      'A',
      'Hunt-01',
      'SQ-01',
      'a'.repeat(33),
      'hunt-\u202E01',
      'note\u2066bad',
      'act-1\u200E',
      'hunt-01\x00',
      'hunt-01\nline2',
      'hunt-01\tbad',
      'hunt 01',
      '../traversal',
      'hunt.01',
      '-leading-dash',
      '_leading_underscore',
      'a'.repeat(161),
    ]) {
      expect(isSafeStorageKey(unsafeKey), `expected "${unsafeKey}" to be rejected`).toBe(false);
    }

    // Sanitizer strips uppercase & >32-char keys while preserving 32-char lowercase keys
    const key32 = 'k'.repeat(32);
    const key33 = 'k'.repeat(33);
    expect(
      sanitizeCheckedMap({
        'sq-01': true,
        [key32]: true,
        'Hunt-01': true,
        [key33]: true,
      }),
    ).toEqual({ 'sq-01': true, [key32]: true });

    // Backup import accepts 32-char lowercase keys and rejects uppercase & 33-char keys
    const validBoundaryBackup = parseAndValidateBackupJson(
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: ['sq-01', key32],
      }),
      GUIDE_SLUG,
    );
    expect(validBoundaryBackup.checked).toEqual({ 'sq-01': true, [key32]: true });

    for (const badChecked of [['Hunt-01'], { 'Hunt-01': true }, [key33], { [key33]: true }]) {
      expect(() =>
        parseAndValidateBackupJson(
          JSON.stringify({
            format: EXPORT_FORMAT_ID,
            guideSlug: GUIDE_SLUG,
            schemaVersion: 2,
            checked: badChecked,
          }),
          GUIDE_SLUG,
        ),
      ).toThrow(/invalid item entries/i);
    }

    // Lockstep parity check against firestore.rules validChecked / validCheckedKeys
    const rulesText = fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
    const atom = SAFE_STORAGE_KEY_PATTERN.source.slice(1, -1);
    expect(rulesText).toContain(`joined.matches('^${atom}(,${atom})*$')`);
    expect(rulesText).toContain(`c.size() <= ${MAX_CHECKED_KEYS}`);
    expect(rulesText).toContain(
      `joined.size() <= ${MAX_CHECKED_KEYS * (MAX_KEY_LENGTH + 1)}`,
    );

    const pollutedPayloads = [
      `{"__proto__":{"polluted":1},"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff16","schemaVersion":2,"checked":[]}`,
      `{"Constructor":{},"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff16","schemaVersion":2,"checked":[]}`,
      `{"__PROTO__":{},"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff16","schemaVersion":2,"checked":[]}`,
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: ['hunt-\u202E01'],
      }),
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: ['Constructor'],
      }),
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: ['toString'],
      }),
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: [],
        notes: { PROTOTYPE: 'bad' },
      }),
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: [],
        notes: { 'act-1\x07': 'control-char key' },
      }),
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: [],
        preferences: ['not', 'a', 'record'],
      }),
      `{"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff16","schemaVersion":2,"checked":[],"preferences":{"__proto__":{"polluted":true}}}`,
      `{"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff16","schemaVersion":2,"checked":[],"preferences":{"Constructor":{}}}`,
      `{"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff16","schemaVersion":2,"checked":[],"preferences":{"__PROTO__":{}}}`,
    ];

    for (const raw of pollutedPayloads) {
      let caught: Error | null = null;
      try {
        parseAndValidateBackupJson(raw, GUIDE_SLUG);
      } catch (err) {
        caught = err as Error;
      }
      expect(caught).toBeInstanceOf(Error);
      expect(caught!.message).not.toMatch(/__proto__|constructor|prototype/i);
      expect(caught!.message).not.toMatch(JARGON_PATTERN);
    }
  });

  it('enforces the 8 allowed reviewedCutoffs, platform allowlist, and 3-way merge of checked, notes, cutoffs, platform, and bookmark', () => {
    expect(VALID_CUTOFF_IDS.length).toBe(MAX_REVIEWED_CUTOFFS);
    const allCutoffs = sanitizePreferences({
      reviewedCutoffs: [...VALID_CUTOFF_IDS, 'cutoff-pre-timeskip-18', 'unknown-cutoff'],
    });
    expect(allCutoffs.reviewedCutoffs).toEqual([...VALID_CUTOFF_IDS]);

    const reviewedOnly = parsePersistedState({
      preferences: {
        platform: 'epic',
        reviewedCutoffs: [
          'cutoff-orichalcum-priority',
          'cutoff-pre-timeskip-18',
          'cutoff-pre-timeskip-18',
        ],
      },
    });
    expect(reviewedOnly.preferences.platform).toBe('epic');
    expect(reviewedOnly.preferences.reviewedCutoffs).toEqual([
      'cutoff-orichalcum-priority',
      'cutoff-pre-timeskip-18',
    ]);
    expect(hasMeaningfulProgress(reviewedOnly)).toBe(true);
    expect(hasMeaningfulProgress(createDefaultState())).toBe(false);

    const sanitized = parsePersistedState({
      preferences: {
        platform: 'switch',
        reviewedCutoffs: ['__proto__', 'Constructor', 'toString', 'not-a-real-cutoff'],
      },
    });
    expect(sanitized.preferences.platform).toBe('ps5');
    expect(sanitized.preferences.reviewedCutoffs).toEqual([]);

    const base = parsePersistedState({
      checked: { 'hunt-s-atlas': true, 'hunt-s-svarog': true },
      notes: { 'act-1-notes': 'Base note', 'act-2-notes': 'Keep or delete' },
      preferences: {
        platform: 'ps5',
        routeBookmark: 'act-2:crystals-curse-cutoff',
        reviewedCutoffs: [
          'cutoff-pre-timeskip-18',
          'cutoff-ragnarok-darksteel',
          'cutoff-orichalcum-priority',
        ],
      },
    });
    const deviceA = parsePersistedState({
      checked: { 'hunt-s-atlas': true, 'hunt-s-gorgimera': true },
      notes: { 'act-1-notes': 'Base note' },
      preferences: {
        platform: 'ps5',
        routeBookmark: 'act-2:crystals-curse-cutoff',
        reviewedCutoffs: [
          'cutoff-pre-timeskip-18',
          'cutoff-orichalcum-priority',
          'cutoff-dlc-prereqs',
        ],
      },
    });
    const deviceB = parsePersistedState({
      checked: { 'hunt-s-atlas': true, 'hunt-s-svarog': true, 'hunt-s-behemoth': true },
      notes: { 'act-1-notes': 'Updated on B', 'act-2-notes': 'Keep or delete' },
      preferences: {
        platform: 'xbox',
        routeBookmark: 'act-5:sagespire-echoes',
        reviewedCutoffs: [
          'cutoff-pre-timeskip-18',
          'cutoff-ragnarok-darksteel',
          'cutoff-kairos-no-save',
        ],
      },
    });

    const merged3Way = mergeStates(deviceA, deviceB, base);
    expect(Object.keys(merged3Way.checked).sort()).toEqual([
      'hunt-s-atlas',
      'hunt-s-behemoth',
      'hunt-s-gorgimera',
    ]);
    expect(merged3Way.notes).toEqual({ 'act-1-notes': 'Updated on B' });
    expect(merged3Way.preferences.platform).toBe('xbox');
    expect(merged3Way.preferences.routeBookmark).toBe('act-5:sagespire-echoes');
    expect(merged3Way.preferences.reviewedCutoffs).toEqual([
      'cutoff-dlc-prereqs',
      'cutoff-kairos-no-save',
      'cutoff-pre-timeskip-18',
    ]);
  });

  it('validates Firebase auth hostnames in firebaseAuthOrigin', () => {
    expect(firebaseAuthOrigin('ff-guides.firebaseapp.com')).toBe(
      'https://ff-guides.firebaseapp.com',
    );
    expect(firebaseAuthOrigin('  Auth.Example.XN--P1AI  ')).toBe(
      'https://auth.example.xn--p1ai',
    );
    for (const bad of [
      '',
      'localhost',
      '127.0.0.1',
      'auth.example.123',
      'https://ff-guides.firebaseapp.com',
      'ff-guides.firebaseapp.com/path',
      'ff-guides.firebaseapp.com:443',
      '-bad.firebaseapp.com',
      `${'a'.repeat(250)}.com`,
    ]) {
      expect(firebaseAuthOrigin(bad)).toBeNull();
    }
  });

  it('redacts FFXVI late-game spoilers accurately while preserving Ultima Weapon, Omega Weapon, and Omega Nodule', () => {
    const sample =
      "Ultimalius awaits after Ultima and Ultima's scheme (Ultima’s plan) claim Mythos. Hidden bosses include The Shadow Within, Infernal Shadow, Titan Lost, Omega Aionios, Omega, Omega's core, Waljas, and Typhon the Transgressor (Typhon). Dominants and twists: Barnabas Tharmr (Barnabas and Barnabas's blade), Dion Lesage (Dion's lance), Hugo Kupka (Hugo's rage), Benedikta Harman (Benedikta's Gale), Cid's death, Cid’s death, Anabella's betrayal, and Anabella’s suicide. Safe gear & modes: Ultima Weapon, Ultima Weapon's attack, Omega Weapon, Omega Nodule, Omega Nodules, and Ultimaniac Mode.";

    const redacted = redactSpoilers(sample, true);
    expect(cleanSpoilerText(sample, true)).toBe(redacted);

    // Spoilers cleanly redacted
    expect(redacted).toContain('Final Origin Boss awaits');
    expect(redacted).toContain('after True Antagonist and True Antagonist’s scheme (True Antagonist’s plan) claim The Chosen Vessel.');
    expect(redacted).toContain('Hidden 21st Circle Boss');
    expect(redacted).toContain('Flame Doppelganger Boss');
    expect(redacted).toContain('Enraged Earth Eikon');
    expect(redacted).toContain('Sagespire Final Boss (Phase 2), Sagespire Final Boss, Sagespire Final Boss’s core');
    expect(redacted).toContain('The Lost Dominant');
    expect(redacted).toContain('Drake’s Head Boss (Drake’s Head Boss)');
    expect(redacted).toContain('King of Waloed (King of Waloed and King of Waloed’s blade)');
    expect(redacted).toContain('Sanbreque Crown Prince (Sanbreque Crown Prince’s lance)');
    expect(redacted).toContain('Dhalmekian Adviser (Dhalmekian Adviser’s rage)');
    expect(redacted).toContain('Waloeder Intelligencer (Waloeder Intelligencer’s Gale)');
    expect(redacted).toContain('Drake’s Head turning point, Drake’s Head turning point');
    expect(redacted).toContain('Rosarian court twist, and Rosarian court twist');

    // Weapon / material / mode names preserved intact
    expect(redacted).toContain('Ultima Weapon');
    expect(redacted).toContain("Ultima Weapon's attack");
    expect(redacted).toContain('Omega Weapon');
    expect(redacted).toContain('Omega Nodule');
    expect(redacted).toContain('Omega Nodules');
    expect(redacted).toContain('Ultimaniac Mode');

    // No leaked unguarded spoiler terms remain
    expect(redacted).not.toMatch(
      /\b(?:Ultimalius|The\s+Shadow\s+Within|Infernal\s+Shadow|Titan\s+Lost|Omega\s+Aionios|Waljas|Typhon|Barnabas|Dion|Hugo|Benedikta|Cid['’]s\s+death|Mythos|Anabella(?:['’]s)?\s+(?:betrayal|suicide))\b/i,
    );
    expect(redacted).not.toMatch(/\bUltima(?!\s+Weapon)\b/i);
    expect(redacted).not.toMatch(/\bOmega(?!\s+(?:Weapon|Nodule))\b/i);

    // Spoiler-safe OFF returns verbatim text
    expect(redactSpoilers(sample, false)).toBe(sample);
    expect(cleanSpoilerText(sample, false)).toBe(sample);
  });

  it('defaults Firebase cloud sync to disabled without env config and locks slug to ff16', async () => {
    expect(FIREBASE_GUIDE_SLUG).toBe('ff16');
    expect(firebaseEnabled).toBe(false);
    await expect(getFirebaseServices()).resolves.toBeNull();
  });
});
