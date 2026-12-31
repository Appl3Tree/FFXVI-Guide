import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { GearEntryBody } from '../src/components/views/entryBodies';
import { FFXVI_GEAR } from '../src/data/forgeAndTrophies';
import { GuideProgressProvider } from '../src/hooks/useGuideProgress';
import { cleanDisplayText, formatPlayerProse } from '../src/components/ui/prose';
import { getIdToDisplayNameMap } from '../src/components/views/catalogMaps';
import { STORY_WALKTHROUGH } from '../src/data/storyWalkthrough';
import { buildSearchIndex, runSearchWithTotal } from '../src/lib/search';

it('keeps first-run crafting instructions without giving away later swords or trials', () => {
  const gear = FFXVI_GEAR.find((entry) => entry.id === 'gear-03')!;
  const renderGear = (showFinalFantasyMode: boolean) => renderToStaticMarkup(
    createElement(GuideProgressProvider, {
      children: createElement(GearEntryBody, { gear, showFinalFantasyMode }),
    }),
  );
  const firstRun = renderGear(false);
  const reference = renderGear(true);

  expect(firstRun).toContain('Keep Grindstone to make Brightburn');
  expect(firstRun).not.toMatch(/Final Fantasy Mode|Kairos Gate|Ultima Weapon/i);
  expect(reference).toContain('Kairos Gate Circles 15, 13, and 8');
  expect(reference).toContain('Brightburn Reforged');
});

const RAW_ID_RE =
  /\b(?:sq|hunt|cur|trial|enemy|gear|mat|ach-16|eikon|medal|renown|orch)-\d+\b/i;

describe('formatPlayerProse & pre-cleaned search index', () => {
  const idLookup = getIdToDisplayNameMap();

  it('strips redundant trailing IDs inside parenthesized walkthrough clauses instead of duplicating names', () => {
    expect(
      formatPlayerProse(
        'Weird Science (sq-22 -> Mark #13 Bomb King hunt-13 + Treated Potion Satchel).',
        idLookup,
      ),
    ).toBe('Weird Science (Mark #13 Bomb King + Treated Potion Satchel).');

    expect(
      formatPlayerProse(
        'Please Sir, Can I Have Some Morbol (sq-73 -> Mark #20 Carrot hunt-20 & Max Consumable Potency!).',
        idLookup,
      ),
    ).toBe('Please Sir, Can I Have Some Morbol (Mark #20 Carrot & Max Consumable Potency!).');

    expect(
      formatPlayerProse('Complete Nobody’s Tool (sq-35 -> Mark #29 Kuza Beast hunt-29).', idLookup),
    ).toBe('Complete Nobody’s Tool (Mark #29 Kuza Beast).');

    expect(
      formatPlayerProse(
        'defeat Hreidmar (enemy-21 -> Reflection of Lightning gear-44 + Bilious Scales) and Timekeeper (enemy-22 -> Flood + Reflection of Ice gear-47 + Timeless Gardbrace).',
        idLookup,
      ),
    ).toBe(
      'defeat Hreidmar (Reflection of Lightning + Bilious Scales) and Timekeeper (Flood + Reflection of Ice + Timeless Gardbrace).',
    );

    expect(
      formatPlayerProse(
        'Last Licks (sq-45 -> Reflection of Darkness gear-48!) and The Water of Life (sq-49 -> First Rain Talisman cur-25, 25/25 Curiosities & The End Can Wait!).',
        idLookup,
      ),
    ).toBe(
      'Last Licks (Reflection of Darkness!) and The Water of Life (First Rain Talisman, 25/25 Curiosities & The End Can Wait!).',
    );

    expect(
      formatPlayerProse(
        'Complete Sub-Quests #53–#55 (claiming Guardians Scarf cur-02 automatically from #54 The Flames of War).',
        idLookup,
      ),
    ).toBe(
      'Complete Sub-Quests #53–#55 (claiming Guardians Scarf automatically from #54 The Flames of War).',
    );
  });

  it('still resolves non-redundant standalone IDs inside parenthesized clauses', () => {
    expect(
      formatPlayerProse(
        'Lines in the Sand II (sq-83 -> cur-06) and Duty Undying II (sq-84 -> cur-07 + Orichalcum #4/6).',
        idLookup,
      ),
    ).toBe(
      'Lines in the Sand II (Briar’s Kiss Signboard) and Duty Undying II (Clayhearth Signboard + Orichalcum #4/6).',
    );

    expect(
      formatPlayerProse(
        'unlock Ambrosia riding (When You Ride Alone + cur-09) and Cormac’s The Fruits of Her Labors (sq-51 -> cur-10).',
        idLookup,
      ),
    ).toBe(
      'unlock Ambrosia riding (When You Ride Alone + Ambrosia’s Tack) and Cormac’s The Fruits of Her Labors (Martelle Apples).',
    );
  });

  it('leaves zero raw IDs or duplicated mark/reflection names across all 42 walkthrough steps', () => {
    for (const act of STORY_WALKTHROUGH) {
      for (const step of act.steps) {
        for (const raw of [step.title, step.details, ...(step.tactics ?? [])]) {
          const cleaned = cleanDisplayText(raw, false, idLookup);
          expect(cleaned, `raw ID leaked in ${step.id}`).not.toMatch(RAW_ID_RE);
          expect(cleaned, `malformed arrow artifact in ${step.id}`).not.toContain('(>');
          expect(cleaned, `stuttered name in ${step.id}`).not.toMatch(
            /\b(Bomb King|Carrot|Kuza Beast|Reflection of Lightning|Reflection of Ice|Reflection of Darkness|First Rain Talisman|Guardians Scarf)\s+\1\b/i,
          );
        }
      }
    }
  });

  it('pre-cleans search titles/subtitles and reports true total match count when capped', () => {
    const safeIndex = buildSearchIndex(true);
    for (const item of safeIndex) {
      expect(item.title).not.toMatch(RAW_ID_RE);
      expect(item.subtitle).not.toMatch(RAW_ID_RE);
      expect(item.foldedTitle.length).toBeGreaterThan(0);
    }

    const capped = runSearchWithTotal(safeIndex, 'Accessory', 40);
    expect(capped.items.length).toBe(40);
    expect(capped.total).toBeGreaterThan(40);
  });
});
