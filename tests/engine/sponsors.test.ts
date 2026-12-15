import { expect, it } from 'vitest';
import { defaultContentPack } from '../../src/content';
import { DEFAULT_SETTINGS, type RunInput } from '../../src/domain';
import { generateRun } from '../../src/engine';
import { MAX_SPONSOR_GIFTS, SPONSOR_GIFT_CHANCE } from '../../src/engine/sponsors';
import { narrativeAdapter } from '../../src/narrative';

it('uses the tested flat sponsor chance and two-gift cap', () => {
  expect(SPONSOR_GIFT_CHANCE).toBe(0.013125);
  expect(MAX_SPONSOR_GIFTS).toBe(2);
});

it('keeps gifts rare, deterministic and real inventory acquisitions across full games', () => {
  const counts: number[] = [];
  let checkedDistricts = false;
  for (let seed = 0; seed < 24; seed++) {
    const input: RunInput = {
      cast: { version: 1, title: 'District sponsors', relationships: [], players: Array.from({ length: 24 }, (_, i) => ({ id: `p${i}`, name: `Tribute ${i}`, team: `District ${Math.floor(i / 2) + 1}`, traits: [] })) },
      settings: { ...DEFAULT_SETTINGS, seed: `district-sponsors-${seed}` }, content: defaultContentPack, lore: { facts: [] },
    };
    const run = generateRun(input, narrativeAdapter);
    const gifts = run.events.filter(e => e.templateId.startsWith('sponsor-gift-'));
    counts.push(gifts.length);
    expect(gifts.length).toBeLessThanOrEqual(2);
    for (const gift of gifts) {
      expect(['day', 'night']).toContain(gift.phase.kind);
      expect(gift.facts.some(f => f.type === 'acquire' && f.actorId === gift.bindings.actor)).toBe(true);
      expect(run.events.filter(e => e.phase.index === gift.phase.index && Object.values(e.bindings).includes(gift.bindings.actor))).toHaveLength(1);
    }
    if (!checkedDistricts && gifts.length) {
      const players = input.cast.players.map((player, index) => ({ ...player, team: `District ${12 - Math.floor(index / 2)}` }));
      const reassigned = generateRun({ ...input, cast: { ...input.cast, players } }, narrativeAdapter);
      expect(reassigned.events.filter(event => event.templateId.startsWith('sponsor-gift-'))).toEqual(gifts);
      expect(reassigned.winnerId).toBe(run.winnerId);
      checkedDistricts = true;
    }
    if (!seed) expect(generateRun(input, narrativeAdapter)).toEqual(run);
  }
  const average = counts.reduce((sum, count) => sum + count, 0) / counts.length;
  console.info('Sponsor gifts per 24-tribute game:', average, counts);
  expect(average).toBeGreaterThan(0);
  expect(checkedDistricts).toBe(true);
  expect(average).toBeLessThanOrEqual(2);
  expect(new Set(counts).size).toBeGreaterThan(1);
}, 120_000);

