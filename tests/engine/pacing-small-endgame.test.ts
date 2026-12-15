import { describe, expect, it } from 'vitest';
import { endgamePressure, openingCasualtyBudget, smallCastGrace, smallCastLethality } from '../../src/engine/pacing';
import { defaultContentPack } from '../../src/content';
import { DEFAULT_SETTINGS } from '../../src/domain';
import { generateRun, MAX_GAME_DAYS } from '../../src/engine';
import { narrativeAdapter } from '../../src/narrative';

describe('small-cast and endgame pacing helpers', () => {
  it('lets casts of five or fewer open without deaths and keeps the 24-player profile', () => {
    expect(openingCasualtyBudget(3, 5)).toBe(0);
    expect(openingCasualtyBudget(4, 5)).toBe(0);
    expect(openingCasualtyBudget(24, 5)).toBe(5);
    expect(openingCasualtyBudget(24, 3)).toBe(3);
    expect(openingCasualtyBudget(6, 3)).toBeGreaterThanOrEqual(1);
  });

  it('holds back the finale only for small casts in the first day and night', () => {
    expect(smallCastGrace(2, 2)).toBe(true);
    expect(smallCastGrace(2, 3)).toBe(false);
    expect(smallCastGrace(24, 1)).toBe(false);
    expect(smallCastLethality(24)).toBe(1);
    expect(smallCastLethality(3)).toBeLessThan(1);
  });

  it('applies endgame pressure on Days 4-6 at every danger, steeper when calmer', () => {
    for (const danger of ['low', 'normal', 'high'] as const) {
      expect(endgamePressure(20, 3, danger)).toBe(0);
      expect(endgamePressure(20, 4, danger)).toBeGreaterThan(0);
      expect(endgamePressure(3, 6, danger)).toBe(0);
    }
    expect(endgamePressure(9, 4, 'low')).toBeGreaterThan(endgamePressure(9, 4, 'normal'));
    expect(endgamePressure(9, 4, 'normal')).toBeGreaterThan(endgamePressure(9, 4, 'high'));
  });

  it.each([2, 3, 4])('plays a %i-player game past Day 1 with ordinary scenes first', size => {
    const cast = { version: 1 as const, title: 'Small', relationships: [], players: Array.from({ length: size }, (_, i) => ({ id: `p${i}`, name: `P${i}`, traits: [] })) };
    for (let seed = 0; seed < 6; seed++) {
      const run = generateRun({ cast, content: defaultContentPack, settings: { ...DEFAULT_SETTINGS, seed: `small-${size}-${seed}` }, lore: { facts: [] } }, narrativeAdapter);
      const last = run.events.at(-1)!;
      expect(last.phase.day).toBeGreaterThanOrEqual(2);
      expect(last.phase.day).toBeLessThanOrEqual(MAX_GAME_DAYS);
      expect(run.events.filter(e => e.phase.kind === 'day' || e.phase.kind === 'night').length).toBeGreaterThan(0);
    }
  });
});
