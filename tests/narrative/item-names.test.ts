import { expect, it } from 'vitest';
import { defaultContentPack } from '../../src/content';
import { DEFAULT_SETTINGS, type RunInput } from '../../src/domain';
import { authoredPhrases, varyRepeatedPhrases } from '../../src/domain/item-names';
import { generateRun } from '../../src/engine';
import { buildNarrationMemory } from '../../src/lore/narration';
import { narrativeAdapter } from '../../src/narrative';

const line = '{actor.name} throws a vial of tracker jacker venom at {target.name}.';

it('uses the authored name first and rotates later mentions', () => {
  const history: { text: string }[] = [];
  const shown = Array.from({ length: 4 }, () => {
    const text = varyRepeatedPhrases(line, history);
    history.push({ text });
    return text;
  });
  expect(shown[0]).toBe(line);
  expect(new Set(shown).size).toBe(4);
  for (const text of shown) expect(authoredPhrases(text)).toBe(line);
});

it('fixes the article and capital when the name changes', () => {
  const history = [{ text: 'An incendiary arrow lands.' }];
  expect(varyRepeatedPhrases('An incendiary arrow misses. The incendiary arrow burns out.', history)).toBe('A fire arrow misses. The fire arrow burns out.');
  expect(varyRepeatedPhrases('Nothing to change.', history)).toBe('Nothing to change.');
});

it('reads cleanly in every authored line, whichever name is used', () => {
  const texts = new Set(defaultContentPack.events.flatMap(event => event.variants));
  for (const text of texts) for (let mentions = 1; mentions < 4; mentions++) {
    const varied = varyRepeatedPhrases(text, Array.from({ length: mentions }, () => ({ text })));
    if (varied === text) continue;
    expect(varied).not.toMatch(/\b(\w+) \1\b|\ba [aeiou]\w|\ban [^aeiou\W]\w/i);
  }
});

it('leaves player names alone and still remembers varied lines next season', () => {
  const names = ['Silver Bow', 'Trail Marker', 'Riley', 'Casey', 'Jo', 'Max', 'Sam', 'Alex', 'Kit', 'Lee', 'Ash', 'Bo'];
  const cast: RunInput['cast'] = { version: 1, title: 'Names', relationships: [], players: names.map((name, i) => ({ id: `p${i}`, name, traits: [] })) };
  const run = generateRun({ cast, settings: { ...DEFAULT_SETTINGS, seed: 'item-names' }, content: defaultContentPack, lore: { facts: [] } }, narrativeAdapter);
  for (const event of run.events) expect(event.text).not.toMatch(/Competition Bow|Route Marker|Signpost|Marker Post/);
  const varied = run.events.filter(event => authoredPhrases(event.text) !== event.text);
  expect(varied.length).toBeGreaterThan(0);
  const memory = buildNarrationMemory([run])!;
  const known = Object.entries(memory.wordings).filter(([key]) => !key.startsWith('situation:')).reduce((sum, [, count]) => sum + count, 0);
  // Injury rewrites are not remembered; everything else should be.
  expect(known / run.events.length).toBeGreaterThan(0.9);
});
