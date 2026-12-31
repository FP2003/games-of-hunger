import { expect, it } from 'vitest';
import { defaultContentPack } from '../../src/content';
import { grudgeWording } from '../../src/content/grudge-wording';
import { injuredWording, woundNouns, woundStrains } from '../../src/content/injury-wording';

/** Placeholders count as one word, since most fill in as a single name. */
const wordCount = (sentence: string) => sentence.replace(/\{[^}]+\}/g, 'Name').split(/\s+/).filter(Boolean).length;
const longest = (text: string) => Math.max(...text.split(/(?<=[.!?]["”’]?)\s+/).map(wordCount));

it('keeps every authored sentence to 25 words or fewer', () => {
  const lines = [
    ...[...defaultContentPack.events, ...defaultContentPack.confessionals].flatMap(template => template.variants.map(text => ({ id: template.id, text }))),
    ...Object.entries(grudgeWording).flatMap(([id, texts]) => texts.map(text => ({ id: `grudge-${id}`, text }))),
  ];
  // Judge injury rewrites by their longest possible fill-in.
  const words = (options: string[]) => options.reduce((a, b) => wordCount(b) > wordCount(a) ? b : a);
  const noun = words(Object.values(woundNouns)), strain = words(Object.values(woundStrains).flat());
  for (const entry of Object.values(injuredWording)) for (const text of [...entry.alternatives, ...(entry.otherAlternatives ?? [])]) {
    lines.push({ id: 'injury', text: text.replaceAll('{wound}', noun).replaceAll('{strain}', strain) });
  }
  const tooLong = [...new Set(lines.filter(({ text }) => longest(text) > 25).map(({ id, text }) => `${id}: ${text}`))];
  expect(tooLong).toEqual([]);
});
