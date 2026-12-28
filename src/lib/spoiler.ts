const SPOILER_REPLACEMENTS: readonly [RegExp, string][] = [
  [/\bUltimalius['’]s\b/gi, 'Final Origin Boss’s'],
  [/\bUltimalius\b/gi, 'Final Origin Boss'],
  [/\bUltima['’]s(?!\s+Weapon)\b/gi, 'True Antagonist’s'],
  [/\bUltima(?!\s+Weapon)\b/gi, 'True Antagonist'],
  [/\bThe\s+Shadow\s+Within['’]s\b/gi, 'Hidden 21st Circle Boss’s'],
  [/\bThe\s+Shadow\s+Within\b/gi, 'Hidden 21st Circle Boss'],
  [/\bInfernal\s+Shadow['’]s\b/gi, 'Flame Doppelganger Boss’s'],
  [/\bInfernal\s+Shadow\b/gi, 'Flame Doppelganger Boss'],
  [/\bTitan\s+Lost['’]s\b/gi, 'Enraged Earth Eikon’s'],
  [/\bTitan\s+Lost\b/gi, 'Enraged Earth Eikon'],
  [/\bOmega\s+Aionios['’]s\b/gi, 'Sagespire Final Boss (Phase 2)’s'],
  [/\bOmega\s+Aionios\b/gi, 'Sagespire Final Boss (Phase 2)'],
  [/\bOmega['’]s(?!\s+(?:Weapon|Nodule))\b/gi, 'Sagespire Final Boss’s'],
  [/\bOmega(?!\s+(?:Weapon|Nodule))\b/gi, 'Sagespire Final Boss'],
  [/\bWaljas['’]s\b/gi, 'The Lost Dominant’s'],
  [/\bWaljas\b/gi, 'The Lost Dominant'],
  [/\bTyphon\s+the\s+Transgressor['’]s\b/gi, 'Drake’s Head Boss’s'],
  [/\bTyphon\s+the\s+Transgressor\b/gi, 'Drake’s Head Boss'],
  [/\bTyphon['’]s\b/gi, 'Drake’s Head Boss’s'],
  [/\bTyphon\b/gi, 'Drake’s Head Boss'],
  [/\bBarnabas\s+Tharmr['’]s\b/gi, 'King of Waloed’s'],
  [/\bBarnabas\s+Tharmr\b/gi, 'King of Waloed'],
  [/\bBarnabas['’]s\b/gi, 'King of Waloed’s'],
  [/\bBarnabas\b/gi, 'King of Waloed'],
  [/\bDion\s+Lesage['’]s\b/gi, 'Sanbreque Crown Prince’s'],
  [/\bDion\s+Lesage\b/gi, 'Sanbreque Crown Prince'],
  [/\bDion['’]s\b/gi, 'Sanbreque Crown Prince’s'],
  [/\bDion\b/gi, 'Sanbreque Crown Prince'],
  [/\bHugo\s+Kupka['’]s\b/gi, 'Dhalmekian Adviser’s'],
  [/\bHugo\s+Kupka\b/gi, 'Dhalmekian Adviser'],
  [/\bHugo['’]s\b/gi, 'Dhalmekian Adviser’s'],
  [/\bHugo\b/gi, 'Dhalmekian Adviser'],
  [/\bKupka['’]s\b/gi, 'Dhalmekian Adviser’s'],
  [/\bKupka\b/gi, 'Dhalmekian Adviser'],
  [/\bBenedikta\s+Harman['’]s\b/gi, 'Waloeder Intelligencer’s'],
  [/\bBenedikta\s+Harman\b/gi, 'Waloeder Intelligencer'],
  [/\bBenedikta['’]s\b/gi, 'Waloeder Intelligencer’s'],
  [/\bBenedikta\b/gi, 'Waloeder Intelligencer'],
  [/\bCid['’]s\s+death\b/gi, 'Drake’s Head turning point'],
  [/\bMythos['’]s\b/gi, 'The Chosen Vessel’s'],
  [/\bMythos\b/gi, 'The Chosen Vessel'],
  [/\bAnabella(?:['’]s)?\s+(?:betrayal|suicide)\b/gi, 'Rosarian court twist'],
];

export function redactSpoilers(text: string, spoilerSafe: boolean): string {
  if (!spoilerSafe) return text;
  let out = text;
  for (const [pattern, replacement] of SPOILER_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

export function cleanSpoilerText(text: string, spoilerSafe: boolean): string {
  return redactSpoilers(text, spoilerSafe);
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function scrollElementIntoView(el: HTMLElement | null): void {
  if (!el) return;
  el.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
  if (!el.hasAttribute('tabindex')) {
    el.setAttribute('tabindex', '-1');
  }
  el.focus({ preventScroll: true });
}

export function scrollAndFocusElement(id: string): void {
  if (typeof document === 'undefined' || !id) return;
  scrollElementIntoView(document.getElementById(id));
}
