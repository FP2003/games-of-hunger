import { describe, expect, it } from 'vitest';
import { defaultContentPack } from '../../src/content';
import { ambientWarnings } from '../../src/content/ambient-warning';
import { renderEvent } from '../../src/narrative';
import type { EventTemplate, BiomeId, BiomeStatus, EventNarrativeInput, GameState } from '../../src/domain';
import { fixtureInput } from '../fixtures';

const quiet = defaultContentPack.events.find(t => t.id === 'arena-contest-3')!;
const calm: EventTemplate = { ...quiet, category: 'survival', combat: undefined, effects: [], variants: ['{actor.name} rests beside the trail.'] };
const state = (biome: BiomeId, status: BiomeStatus): GameState => ({ items: [], relationships: [], arena: [{ biome, status }],
  players: ['alex', 'riley'].map(id => ({ id, alive: true, biome, markers: {} })) });
const input = (template: typeof calm, before: GameState, history: EventNarrativeInput['history'] = [], sequence = 0): EventNarrativeInput => ({
  ...fixtureInput, content: defaultContentPack, template, before, after: before, bindings: { actor: 'alex' }, facts: [], history,
  phase: { kind: 'day', day: 2, index: 1 }, sequence, random: { next: () => 0, int: () => 0, pick: values => values[0] },
});

describe('ambient warning clause', () => {
  it('has at least four lines per biome and warning status', () => {
    for (const lines of Object.values(ambientWarnings)) for (const status of ['weather-warning', 'closure-warning'] as const) {
      expect(lines[status].length).toBeGreaterThanOrEqual(4);
      expect(new Set(lines[status]).size).toBe(lines[status].length);
    }
  });

  it('appends one sentence for ordinary scenes under a warning, once per warning', () => {
    for (const biome of Object.keys(ambientWarnings) as Exclude<BiomeId, 'ruins'>[]) for (const status of ['weather-warning', 'closure-warning'] as const) {
      const before = state(biome, status);
      const text = renderEvent(input(calm, before)).text;
      const line = ambientWarnings[biome][status].find(candidate => text.endsWith(candidate));
      expect(line, `${biome} ${status}`).toBeDefined();
      const announcement = { sequence: 0, templateId: `arena-${biome}-${status}`, biome, facts: [], text: 'Announcer' };
      const spoken = { sequence: 1, templateId: calm.id, biome, facts: [], text };
      expect(renderEvent(input(calm, before, [announcement, spoken], 2)).text).toBe('Alex rests beside the trail.');
      // A later warning period of the same biome may speak again, with a different line.
      const again = renderEvent(input(calm, before, [announcement, spoken, { ...announcement, sequence: 3 }], 4)).text;
      expect(again).toMatch(/rests beside the trail\. \S/);
      expect(again.endsWith(line!)).toBe(false);
    }
  });

  it('stays out of open biomes, lethal or combat scenes, announcements and other statuses', () => {
    expect(renderEvent(input(calm, state('forest', 'open'))).text).toBe('Alex rests beside the trail.');
    expect(renderEvent(input(calm, state('forest', 'hazardous'))).text).toBe('Alex rests beside the trail.');
    expect(renderEvent(input(calm, state('ruins', 'weather-warning'))).text).toBe('Alex rests beside the trail.');
    expect(renderEvent(input({ ...calm, category: 'conflict' }, state('forest', 'closure-warning'))).text).toBe('Alex rests beside the trail.');
    expect(renderEvent(input({ ...calm, effects: [{ kind: 'eliminate', role: 'actor' }] }, state('forest', 'closure-warning'))).text).toBe('Alex rests beside the trail.');
  });
});
