import { audit, loadGuide } from './audit-support.mjs';

const { check, finish } = audit('audit-missables');

const guide = await loadGuide([
  'data/storyWalkthrough',
  'data/actMeta',
  'data/sideQuests',
  'data/notoriousMarks',
  'data/chronolithsAndKairos',
  'data/wallAndRolls',
  'data/bestiaryAndEikons',
  'data/forgeAndTrophies',
]);

const normalize = (value) => String(value ?? '').replace(/[’‘]/g, "'").replace(/[–—]/g, '-');
function requireCues(label, text, ...patterns) {
  const norm = normalize(text);
  for (const pat of patterns) {
    check(pat.test(norm), `${label}: missing expected cue ${pat}`);
  }
}

const actByNum = new Map(guide.STORY_WALKTHROUGH.map((a) => [a.act, a]));
const actText = (num) => {
  const act = actByNum.get(num);
  if (!act) return '';
  return [
    act.summary,
    act.cutoffWarning ?? '',
    ...act.steps.flatMap((s) => [s.title, s.details, ...(s.tactics ?? [])]),
  ].join(' ');
};
const stepIdx = (num, id) => actByNum.get(num)?.steps.findIndex((s) => s.id === id) ?? -1;

// 1. Pre-Timeskip Point of No Return (#26 The Crystals' Curse — ALL 18 expiring quests)
check(
  stepIdx(2, 'act2-07') >= 0 && stepIdx(2, 'act2-07') < stepIdx(2, 'act2-08'),
  'Act 2 PONR step (act2-07) MUST strictly precede #26 Drake’s Head (act2-08)',
);
requireCues(
  'Act 2 Pre-Timeskip PONR',
  actText(2),
  /18\s+Pre-Timeskip/i,
  /#26\s+The\s+Crystals'\s+Curse/i,
  /won't cost you any wall collectibles or trophies/i,
  /Charon's\s+Toll/i,
);
requireCues(
  'Pre-timeskip rewards overview',
  guide.VALISTHEA_PRIMER_GUIDE.timeskip.bullets.join(' '),
  /0\s+Renown/i,
  /0\s+Trophies/i,
);

const preQuests = guide.SIDE_QUESTS.filter((q) => q.missable);
check(preQuests.length === 18, `Expected exactly 18 missable pre-timeskip quests, got ${preQuests.length}`);
for (const q of preQuests) {
  requireCues(`Missable quest ${q.id}`, q.cutoffNote, /#26/i);
  check(!/\b[1-9]\d*\s+Renown\b/i.test(q.rewards), `Missable quest ${q.id} must not award Renown`);
}

// 2. Crafting Traps: Ragnarok, Darksteel (2), Primitive Battlehorn (1), Orichalcum priority (6 Base / 8 Rising Tide)
const craftingText = [
  actText(3),
  actText(4),
  guide.VALISTHEA_PRIMER_GUIDE.crafting.summary,
  ...guide.VALISTHEA_PRIMER_GUIDE.crafting.bullets,
  ...guide.FFXVI_GEAR.map((g) => `${g.name} ${g.source} ${g.craftTrapWarning ?? ''} ${g.notes} ${g.endgameNotes ?? ''}`),
  ...guide.LIMITED_MATERIALS_AND_SHOPS.map((m) => `${m.name} ${m.supplyOrRealm} ${m.sourcesOrStock} ${m.warningOrTip}`),
].join(' ');

requireCues(
  'Base & DLC Crafting Traps',
  craftingText,
  /NEVER\s+SELL.*Ragnarok/i,
  /Darksteel/i,
  /Thanatos/i,
  /Prince\s+of\s+Death/i,
  /Primitive\s+Battlehorn/i,
  /Gobermouch/i,
  /Electrum/i,
  /Severian/i,
  /6\s+Base\s*\/\s*8/i,
  /Gotterdammerung.*BEFORE.*Tonberry\s+Knife/i,
  /Fallen\s+Enforcer/i,
  /Omega\s+Nodule/i,
  /Living\s+Tissue/i,
  /Aqueous\s+Humours/i,
  /Notched\s+Tang/i,
  /Aqueous\s+Membrane/i,
);

// 3. DLC Unlock Prerequisites (#67 + Where There's a Will + Priceless) & Pre-NG+ Unique Accessories
check(
  stepIdx(4, 'act4-08') >= 0 && stepIdx(4, 'act4-08') < stepIdx(4, 'act4-09'),
  'Act 4 DLC & Pre-NG+ cutoff (act4-08) MUST precede Origin Finale (act4-09)',
);
requireCues(
  'Act 4 DLC Gate & Pre-NG+ Accessories',
  `${actText(4)} ${guide.NG_PLUS_CARRYOVER_GUIDE.preNgPlusChecklist.join(' ')}`,
  /#67/i,
  /Where\s+There's\s+a\s+Will/i,
  /Priceless/i,
  /Genji\s+Gloves/i,
  /Pull\s+of\s+Darkness/i,
  /Shiva's\s+Kiss/i,
  /Bahamut's\s+Mercy/i,
  /Wages\s+of\s+Warcraft/i,
);

// 4. Act 5 Echoes & Act 6 Rising Tide (Supersoaker mistranslation warning!)
requireCues(
  'Act 5 Sagespire Guards',
  actText(5),
  /Assailment\s+Bit/i,
  /2\.0x/i,
  /Fallen\s+Enforcer/i,
  /Omega\s+Weapon/i,
);

const supersoaker = guide.FFXVI_ACHIEVEMENTS.find((a) => a.name === 'Supersoaker');
check(Boolean(supersoaker), 'Missing Supersoaker achievement');
requireCues(
  'Supersoaker Mistranslation Warning',
  `${supersoaker?.conditionSafe ?? ''} ${supersoaker?.guideTip ?? ''} ${actText(6)}`,
  /DEFEAT/i,
  /MISTRANSLATION/i,
  /Quick\s+Refill/i,
);

// 5. Act 7 NG+ Final Fantasy Mode, Sequential 7-Sword Eikon Reforged Chain, Kairos Gate & Patch 1.31 Masterclass Fix
requireCues(
  'Act 7 NG+ & Kairos Gate Rules',
  `${actText(7)} ${guide.KAIROS_GATE_GUIDE.coreRules.join(' ')} ${guide.KAIROS_GATE_GUIDE.timelyBoonsNote} ${guide.AP_FARMING_GUIDE.masterclassPatch131Workaround}`,
  /Stormcry.*Everdark\s+Reforged/i,
  /Ultima\s+Weapon/i,
  /Tidestrike\s+Reforged/i,
  /Opportunity/i,
  /Original\s+Sin/i,
  /ZERO\s+mid-run/i,
  /Timely\s+Boons.*never block/i,
  /Forget\s+all\s+upgrades/i,
  /1,280\s+AP/i,
  /Ravenwit\s+Walls/i,
);

// 6. Combat Zero-Elements Rule, Timely Rings Trophy-Safe Rule & Charon's Toll Orchestrion Migration
requireCues(
  'Core Global Guarantees',
  [
    guide.VALISTHEA_PRIMER_GUIDE.combat.summary,
    ...guide.VALISTHEA_PRIMER_GUIDE.combat.bullets,
    guide.VALISTHEA_PRIMER_GUIDE.timeskip.bullets.join(' '),
    guide.ORCHESTRION_GROUPS[0].summary,
    guide.FFXVI_GEAR.find((g) => g.id === 'gear-25')?.notes ?? '',
  ].join(' '),
  /ZERO\s+elemental/i,
  /Timely\s+Rings.*NEVER\s+disable/i,
  /migrates?\s+to\s+Charon's\s+Toll/i,
);

finish('all pre-timeskip, crafting-trap, DLC-gate, NG+, Supersoaker, Masterclass, and Kairos Gate safeguards verified');
