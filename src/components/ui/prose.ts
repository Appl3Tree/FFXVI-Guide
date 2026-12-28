import { cleanSpoilerText } from '../../lib/spoiler';

const RAW_ID_TOKEN_RE = /\b(?:sq|hunt|cur|trial|enemy|gear|mat|ach-16|eikon|medal|renown|orch)-\d+\b/gi;

const LEVIATHAN_SPOILER_RULES: readonly [RegExp, string][] = [
  [/\bLeviathan['’]s\b/gi, 'Lost Water Eikon’s'],
  [/\bLeviathan\b/gi, 'Lost Water Eikon'],
];

const BUILTIN_PROSE_NAMES: Record<string, string> = {
  'sq-02': 'Food for Thought',
  'sq-04': 'A Place for Everyone',
  'cur-04': 'Martha’s Rest Signboard',
  'cur-05': 'Crimson Caravans Signboard',
  'cur-06': 'Briar’s Kiss Signboard',
  'cur-07': 'Clayhearth Signboard',
  'cur-08': 'Veil Signboard',
  'cur-09': 'Ambrosia’s Tack',
  'cur-10': 'Martelle Apples',
  'cur-14': 'Charred Sparring Sword',
  'cur-15': 'Scholar’s Bonnet',
  'cur-16': 'Stolas Quill',
  'cur-17': 'Model Airship',
  'cur-18': 'Winter Mead',
  'cur-19': 'Rusted Battlehelm',
  'cur-20': 'Snow Daisy Garland',
  'cur-21': 'The Triunity Accord',
};

function resolveIdName(id: string, idLookup?: ReadonlyMap<string, string>): string | undefined {
  const lower = id.toLowerCase();
  return idLookup?.get(lower) ?? BUILTIN_PROSE_NAMES[lower];
}

function normalizeForMatch(value: string): string {
  return value.replace(/[‘’]/g, "'").toLowerCase();
}

/**
 * Transforms internal dataset strings into clean player-facing prose with ZERO raw IDs
 * (e.g. strips parenthesized `(sq-01)`, `(hunt-21 — Orichalcum)`, `(sq-01 through sq-18)`,
 * resolves `(sq-26 -> cur-04)` to `(→ Martha’s Rest Signboard)`, and converts `->` to `→`).
 */
export function formatPlayerProse(
  raw: string,
  idLookup?: ReadonlyMap<string, string>,
): string {
  if (!raw) return '';
  let out = raw;

  // 1. Replace `clear sq-01 through sq-18` outside parens
  out = out.replace(
    /\b(?:sq|trial|hunt|cur)-\d+\s+(?:through|to|\.\.)\s+(?:sq|trial|hunt|cur)-\d+\b/gi,
    (match) => {
      if (/^sq-01\b/i.test(match) && /\bsq-18$/i.test(match)) {
        return 'all 18 Pre-Timeskip quests';
      }
      if (/^trial-/i.test(match)) {
        return 'the first 5 Chronoliths';
      }
      return '';
    },
  );

  // 2. Clean parenthesized clauses that start with or consist solely of raw IDs
  out = out.replace(/\(([^()]+)\)/g, (_full, inner: string) => {
    if (!RAW_ID_TOKEN_RE.test(inner)) {
      RAW_ID_TOKEN_RE.lastIndex = 0;
      return `(${inner})`;
    }
    RAW_ID_TOKEN_RE.lastIndex = 0;

    let cleaned = inner;

    // Pure range/list of IDs like `(sq-01)`, `(sq-01, sq-02)`, `(sq-01..sq-04, sq-09, sq-10)`
    const strippedIds = cleaned
      .replace(/\b(?:sq|hunt|cur|trial|enemy|gear|mat|ach-16|eikon|medal|renown|orch)-\d+(?:\s*(?:\.\.|through|to)\s*(?:sq|hunt|cur|trial|enemy|gear|mat|ach-16|eikon|medal|renown|orch)-\d+)?/gi, '')
      .replace(/[,\s;]+/g, '');
    if (strippedIds.length === 0 || strippedIds === 'all18Pre-Timeskipquests') {
      return '';
    }

    // Leading raw ID followed by separator (`sq-02 — ...`, `hunt-22, Stained Loincloth`, `sq-26 -> cur-04`, `sq-20 Part I`)
    cleaned = cleaned.replace(
      /^(?:sq|hunt|cur|trial|enemy|gear|mat|ach-16|eikon|medal|renown|orch)-\d+\s*(?:->|→|[—–-]|,)?\s*/i,
      '',
    );

    // Resolve `requires sq-02` / `prerequisite for sq-04`
    cleaned = cleaned.replace(
      /\b(requires|for)\s+((?:sq|hunt|cur|trial|enemy|gear|mat|ach-16|eikon|medal|renown|orch)-\d+)\b/gi,
      (_m, prep: string, id: string) => {
        const name = resolveIdName(id, idLookup);
        return name ? `${prep} ${name}` : prep;
      },
    );

    // Remove redundant ID immediately preceding an already-written capitalized title (`cur-03 Hanged Man Signboard`, `cur-11 Cid’s Goblet`, `cur-22 The Circle of Malius`)
    cleaned = cleaned.replace(
      /\b(?:sq|hunt|cur|trial|enemy|gear|mat|ach-16|eikon|medal|renown|orch)-\d+\s+(?=[A-Z])/g,
      '',
    );

    // Resolve remaining standalone IDs inside parens (like `cur-04`, `cur-15, cur-16`) to human names,
    // stripping any trailing ID whose resolved display name (or base prefix before `(`) already appears
    // immediately before it (e.g. `Bomb King hunt-13`, `Reflection of Lightning gear-44`, `Guardians Scarf cur-02`).
    cleaned = cleaned.replace(RAW_ID_TOKEN_RE, (id, offset: number, source: string) => {
      const name = resolveIdName(id, idLookup);
      if (!name) return '';
      const before = normalizeForMatch(source.slice(0, offset).trimEnd());
      const normName = normalizeForMatch(name);
      if (before.endsWith(normName)) return '';
      const basePrefix = normalizeForMatch(name.replace(/\s*\([^)]*\)\s*$/, '').trim());
      if (basePrefix.length > 0 && before.endsWith(basePrefix)) return '';
      return name;
    });

    // Clean punctuation artifacts
    cleaned = cleaned
      .replace(/\s*,\s*,+/g, ', ')
      .replace(/^\s*[,;—–-]+\s*/, '')
      .replace(/\s*[,;]+\s*$/, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

    if (!cleaned || cleaned === 'all 18 Pre-Timeskip quests') return '';
    return `(${cleaned})`;
  });

  // 3. Outside parentheses: remove redundant IDs right before capitalized names (`unlock sq-04 A Place for Everyone`) or trailing IDs (`Bomb King hunt-13`, `Guardians Scarf cur-02`, `Reflection of Darkness gear-48!`)
  out = out.replace(
    /\b(?:sq|hunt|cur|trial|enemy|gear|mat|ach-16|eikon|medal|renown|orch)-\d+\s+(?=[A-Z])/g,
    '',
  );
  out = out.replace(
    /\s+\b(?:sq|hunt|cur|trial|enemy|gear|mat|ach-16|eikon|medal|renown|orch)-\d+\b/gi,
    '',
  );
  out = out.replace(RAW_ID_TOKEN_RE, (id) => resolveIdName(id, idLookup) ?? '');

  // 4. Typographic arrow & spacing cleanup
  out = out
    .replace(/\s*->\s*/g, ' → ')
    .replace(/\s+\)/g, ')')
    .replace(/\(\s+/g, '(')
    .replace(/\(\s*\)/g, '')
    .replace(/\s+([.,;:!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return out;
}

export function cleanDisplayText(
  raw: string,
  spoilerSafe: boolean,
  idLookup?: ReadonlyMap<string, string>,
): string {
  const formatted = formatPlayerProse(raw, idLookup);
  if (!spoilerSafe) return formatted;
  let redacted = cleanSpoilerText(formatted, true);
  for (const [pattern, replacement] of LEVIATHAN_SPOILER_RULES) {
    redacted = redacted.replace(pattern, replacement);
  }
  return redacted;
}

export function hasSpoilerDiff(safeValue: string, realValue: string): boolean {
  return safeValue.trim() !== realValue.trim();
}
