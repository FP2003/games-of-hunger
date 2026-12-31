import { capitalizeFirst, withArticle } from './grammar';

/**
 * Other ways to say a phrase that would otherwise recur all game. The first form
 * is the authored one. It introduces the phrase; later mentions rotate through the
 * rest. Every form must mean the same thing and appear in one family only.
 */
const families: readonly (readonly string[])[] = [
  ['vial of tracker jacker venom', 'vial of wasp venom', 'venom vial', 'small vial of venom'],
  ['coil of conductive wire', 'coil of copper wire', 'spool of conductive wire', 'roll of bare wire'],
  ['pouch of nightlock berries', 'pouch of nightlock', 'pouch of poison berries', 'small bag of nightlock'],
  ['set of spiked brass knuckles', 'pair of spiked knuckles', 'pair of brass knuckles', 'set of spiked knuckles'],
  ['set of throwing knives', 'belt of throwing knives', 'roll of throwing knives', 'handful of throwing knives'],
  ['silver competition bow', 'silver bow', 'competition bow', 'polished silver bow'],
  ['poisoned blowgun dart', 'poisoned dart', 'blowgun dart', 'poison-tipped dart'],
  ['incendiary arrow', 'fire arrow', 'flaming arrow', 'burning arrow'],
  ['explosive arrow', 'exploding arrow', 'red-tipped explosive arrow'],
  ['electric baton', 'stun baton', 'shock baton'],
  ['weighted net', 'heavy net', 'lead-weighted net'],
  ['fires a crossbow bolt into', 'sends a bolt from the crossbow into', 'shoots the crossbow straight into', 'buries a crossbow bolt in'],
  ['fires an arrow into', 'shoots an arrow into', 'sends an arrow into', 'puts an arrow into'],
  ['thrusts the spear into', 'drives the spear into', 'jabs the spear into', 'sinks the spear into'],
  ['beneath a structure', 'under a low structure', 'underneath a structure'],
  ['drainage shaft', 'inspection shaft', 'service shaft'],
  ['trail marker', 'route marker', 'signpost', 'marker post'],
];

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const matching = (forms: readonly string[]) => new RegExp(`\\b(?:(an?) )?(${forms.map(escape).join('|')})(?![\\w-])`, 'gi');
const matchers = families.map(forms => ({
  forms,
  authored: matching([forms[0]]),
  // Longest first, so "polished silver bow" is never read as "silver bow".
  any: matching([...forms].sort((a, b) => b.length - a.length)),
}));

function say(form: string, article: string | undefined, original: string): string {
  const phrase = article ? withArticle(form) : form;
  return /^[A-Z]/.test(original) ? capitalizeFirst(phrase) : phrase;
}

/** Replace repeated phrases in raw wording or a bare item name, judged by the lines already shown this game. */
export function varyRepeatedPhrases(text: string, history: readonly { text?: string }[] = []): string {
  let varied = text;
  for (const { forms, authored, any } of matchers) {
    if (varied.search(authored) < 0) continue;
    const mentions = history.filter(event => event.text !== undefined && event.text.search(any) >= 0).length;
    const form = forms[mentions % forms.length];
    if (form !== forms[0]) varied = varied.replace(authored, (original, article?: string) => say(form, article, original));
  }
  return varied;
}

/** Undo the variation, so a recorded line can be matched to its authored wording. */
export function authoredPhrases(text: string): string {
  return matchers.reduce((result, { forms, any }) => result.replace(any, (original, article?: string) => say(forms[0], article, original)), text);
}
