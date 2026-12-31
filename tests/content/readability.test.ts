import { expect, it } from 'vitest';
import { defaultContentPack } from '../../src/content';
import { grudgeWording } from '../../src/content/grudge-wording';

/** Placeholders count as one word, since most fill in as a single name. */
const wordCount = (sentence: string) => sentence.replace(/\{[^}]+\}/g, 'Name').split(/\s+/).filter(Boolean).length;
const longest = (text: string) => Math.max(...text.split(/(?<=[.!?]["”’]?)\s+/).map(wordCount));

it('keeps every authored sentence to 25 words or fewer', () => {
  const lines = [
    ...[...defaultContentPack.events, ...defaultContentPack.confessionals].flatMap(template => template.variants.map(text => ({ id: template.id, text }))),
    ...Object.entries(grudgeWording).flatMap(([id, texts]) => texts.map(text => ({ id: `grudge-${id}`, text }))),
  ];
  const tooLong = [...new Set(lines.filter(({ text }) => longest(text) > 25).map(({ id, text }) => `${id}: ${text}`))];
  expect(tooLong).toEqual([]);
});
