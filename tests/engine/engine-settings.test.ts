import { describe, expect, it } from 'vitest';
import { defaultContentPack } from '../../src/content';
import { narrativeAdapter } from '../../src/narrative';
import { generateRun } from '../../src/engine';
import { resolveEngineSettings } from '../../src/engine/settings';
import { ContentPackSchema, type ContentPack, type RunInput } from '../../src/domain';
import { validateContentPack } from '../../src/domain/validation';

const input = (size: number, seed: string, content: ContentPack): RunInput => ({
  cast: {
    version: 1,
    title: 'Settings',
    relationships: [],
    players: Array.from({ length: size }, (_, i) => ({ id: `p${i}`, name: `Player ${i}`, traits: [] })),
  },
  settings: { seed, danger: 'normal', tone: 'mixed', personality: 'normal', loreCarryover: false },
  content,
  lore: { facts: [] },
});

const outcome = (run: ReturnType<typeof generateRun>) => ({
  events: run.events.map(e => ({ templateId: e.templateId, bindings: e.bindings, text: e.text, facts: e.facts })),
  winnerId: run.winnerId,
});

const { engine: _engine, ...withoutEngine } = defaultContentPack;

describe('content pack engine settings', () => {
  it('copies the default pack under a new id and still behaves like a plain custom pack without the engine field', () => {
    const plain = { ...withoutEngine, id: 'custom-plain' };
    expect(resolveEngineSettings(ContentPackSchema.parse(plain))).toEqual({
      openingBudget: false, pacingPressure: false, combatSelection: 'weighted', finaleAlternates: false,
    });
    expect(resolveEngineSettings(defaultContentPack)).toEqual({
      openingBudget: true, pacingPressure: true, combatSelection: 'varied', finaleAlternates: true,
    });
    // Without opening budget, ordinary assignment may eliminate during the bloodbath; the default pack never does.
    const plainRun = generateRun(input(24, 'engine-plain', plain), narrativeAdapter);
    const defaultRun = generateRun(input(24, 'engine-plain', defaultContentPack), narrativeAdapter);
    expect(outcome(plainRun)).not.toEqual(outcome(defaultRun));
  });

  it.each(['engine-a', 'engine-b'])('a custom pack that opts into every setting matches the default pack for seed %s', seed => {
    const optedIn = { ...withoutEngine, id: 'custom-opt-in', engine: { openingBudget: true, pacingPressure: true, combatSelection: 'varied' as const, finaleAlternates: true } };
    for (const size of [6, 24]) {
      const custom = generateRun(input(size, seed, optedIn), narrativeAdapter);
      const reference = generateRun(input(size, seed, defaultContentPack), narrativeAdapter);
      expect(outcome(custom)).toEqual(outcome(reference));
    }
  });

  it('accepts packs without the field and rejects unknown or invalid engine keys', () => {
    expect(validateContentPack(withoutEngine).success).toBe(true);
    expect(validateContentPack({ ...withoutEngine, engine: {} }).success).toBe(true);
    expect(validateContentPack({ ...withoutEngine, engine: { openingBudget: true, combatSelection: 'weighted' } }).success).toBe(true);
    expect(validateContentPack({ ...withoutEngine, engine: { somethingElse: true } }).success).toBe(false);
    expect(validateContentPack({ ...withoutEngine, engine: { combatSelection: 'random' } }).success).toBe(false);
    expect(validateContentPack({ ...withoutEngine, engine: { openingBudget: 'yes' } }).success).toBe(false);
  });
});
