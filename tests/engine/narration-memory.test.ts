import { describe, expect, it } from 'vitest';
import season2 from '../../src/content/casts/season2.json';
import { defaultContentPack } from '../../src/content';
import { DEFAULT_SETTINGS, RunInputSchema, RunRecordSchema, type EventNarrativeInput, type RunInput, type RunRecord } from '../../src/domain';
import { generateRun } from '../../src/engine';
import { buildNarrationMemory, loadNarrationMemory, mergeNarrationMemory, applyCompletedRun } from '../../src/lore';
import { narrativeAdapter, renderEvent } from '../../src/narrative';
import { fixtureInitialState, fixtureRun } from '../fixtures';

const cast = season2 as unknown as RunInput['cast'];
const input = (seed: string, narration?: RunInput['narration']): RunInput => ({
  cast, settings: { ...DEFAULT_SETTINGS, seed }, content: defaultContentPack, lore: { facts: [] }, ...(narration && { narration }),
});
const mechanics = (run: RunRecord) => run.events.map(e => ({ t: e.templateId, b: e.bindings, fx: e.effects, f: e.facts.map(x => x.type), w: run.winnerId, p: e.phase }));

describe('cross-season narration memory', () => {
  const first = generateRun(input('memory-a'), narrativeAdapter);
  const memory = buildNarrationMemory([first])!;

  it('derives raw wordings and interviews from a recorded season', () => {
    expect(Object.keys(memory.wordings).length).toBeGreaterThan(20);
    expect(memory.confessionals.length).toBeGreaterThan(0);
    expect(Object.keys(memory.wordings).some(key => key.startsWith('situation:'))).toBe(true);
    expect(buildNarrationMemory([])).toBeUndefined();
  });

  it('changes wording but never scenes, bindings, effects or winners', () => {
    for (const seed of ['memory-b', 'memory-c', 'memory-d']) {
      const plain = generateRun(input(seed), narrativeAdapter);
      const remembered = generateRun(input(seed, memory), narrativeAdapter);
      expect(mechanics(remembered)).toEqual(mechanics(plain));
      expect(remembered.placements).toEqual(plain.placements);
      expect(remembered.events.map(e => e.text)).not.toEqual(plain.events.map(e => e.text));
    }
  });

  it('repeats fewer of the remembered season\'s wordings', () => {
    const heard = new Set(Object.keys(memory.wordings));
    const repeats = (seed: string, narration?: RunInput['narration']) => {
      let count = 0;
      const spy = { ...narrativeAdapter, renderEvent: (ctx: EventNarrativeInput) => { const out = narrativeAdapter.renderEvent(ctx); if (out.wording && heard.has(out.wording)) count++; return out; } };
      generateRun(input(seed, narration), spy);
      return count;
    };
    const seeds = ['memory-b', 'memory-c', 'memory-d', 'memory-e'];
    const plain = seeds.reduce((sum, seed) => sum + repeats(seed), 0);
    const remembered = seeds.reduce((sum, seed) => sum + repeats(seed, memory), 0);
    expect(remembered).toBeLessThan(plain * 0.8);
  });

  it('keeps runs without the field valid and the field optional in stored inputs', () => {
    const plain = generateRun(input('memory-b'), narrativeAdapter);
    expect('narration' in plain.input).toBe(false);
    expect(RunRecordSchema.safeParse(plain).success).toBe(true);
    expect(RunInputSchema.safeParse(input('memory-b')).success).toBe(true);
  });

  it('records the memory in the replay so it reproduces the same text', () => {
    const run = generateRun(input('memory-b', memory), narrativeAdapter);
    expect(run.input.narration).toEqual(memory);
    expect(RunRecordSchema.safeParse(JSON.parse(JSON.stringify(run))).success).toBe(true);
    const again = generateRun(structuredClone(run.input) as RunInput, narrativeAdapter);
    expect(again).toEqual(run);
    expect(run.id).not.toBe(generateRun(input('memory-b'), narrativeAdapter).id);
    expect(RunRecordSchema.safeParse({ ...run, input: { ...run.input, narration: { wordings: { x: 0 }, confessionals: [] } } }).success).toBe(false);
  });

  it('loads the most recent seasons from stored summaries, falling back to replays', async () => {
    const runs = ['memory-b', 'memory-c', 'memory-d'].map(seed => generateRun(input(seed), narrativeAdapter));
    let history = { version: 1 as const, seasons: [] as ReturnType<typeof applyCompletedRun>['seasons'] };
    runs.forEach((run, index) => { history = applyCompletedRun(history, run, `2026-01-0${index + 1}T00:00:00.000Z`); });
    expect(history.seasons.every(season => season.narration)).toBe(true);
    expect(mergeNarrationMemory(history.seasons.map(season => season.narration))).toEqual(buildNarrationMemory(runs));
    const asked: string[] = [];
    const stored = await loadNarrationMemory(history, async id => { asked.push(id); return null; });
    expect(asked).toEqual([]);
    expect(stored).toEqual(buildNarrationMemory(runs));
    // Older archives carry no summary: rebuild from the replay, skipping what cannot be read.
    const legacy = { version: 1 as const, seasons: history.seasons.map(({ narration: _narration, ...season }) => season) };
    const rebuilt = await loadNarrationMemory(legacy, async id => runs.find(run => run.id === id && run.id !== runs[0].id) ?? null);
    expect(rebuilt).toEqual(buildNarrationMemory(runs.slice(1)));
    expect(await loadNarrationMemory({ version: 1, seasons: [] }, async () => null)).toBeUndefined();
  });
});

describe('narrator tie-breaking with prior seasons', () => {
  const base = {
    cast: fixtureRun.input.cast, content: defaultContentPack, lore: { facts: [] }, before: fixtureInitialState, after: fixtureInitialState, bindings: { actor: 'alex' }, facts: [], sequence: 3, phase: { kind: 'day', day: 1, index: 1 },
    template: { id: 't', category: 'social', phases: ['day'], tones: ['mixed'], scope: 'local', roles: [{ id: 'actor' }], conditions: [], effects: [], variants: ['A.', 'B.'], cooldown: 0, weight: 1 },
    random: { next: () => 0, int: () => 0, pick: <T,>(values: readonly T[]) => values[0] },
  } as unknown as EventNarrativeInput;
  it('lets prior use break ties but never outrank in-run use', () => {
    expect(renderEvent({ ...base, priorWordingUses: { 'A.': 2 } }).wording).toBe('B.');
    expect(renderEvent({ ...base, wordingUses: { 'B.': 1 }, priorWordingUses: { 'A.': 50 } }).wording).toBe('A.');
    expect(renderEvent(base).wording).toBe('A.');
  });
});
