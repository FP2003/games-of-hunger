import { describe, expect, it } from 'vitest';
import { defaultContentPack } from '../../src/content';
import { grudgeWording } from '../../src/content/grudge-wording';
import { loveHateInterviews, loveHateScenes } from '../../src/content/love-hate';
import { DEFAULT_SETTINGS, type EventFact, type EventNarrativeInput, type RunInput, type Trait } from '../../src/domain';
import { applyEffects, createRandom, findBindings, initialState } from '../../src/engine';
import { grudgeReactions } from '../../src/narrative/grudge';

const ids = ['solus', 'riley', 'casey', 'jo', 'max'];
const setup = (traits: Trait[] = ['love-hate']): RunInput => ({
  cast: { version: 1, title: 'Love and Hate', players: ids.map(id => ({ id, name: id.toUpperCase(), traits: id === 'solus' ? traits : [] })), relationships: [] },
  settings: DEFAULT_SETTINGS, content: defaultContentPack, lore: { facts: [] },
});
const scene = (id: string) => defaultContentPack.events.find(event => event.id === `love-hate-${id}`)!;

describe('Love and Hate scenes', () => {
  it('ships every scene with seven variants that name everyone involved', () => {
    for (const { id, roles } of loveHateScenes) {
      const shipped = defaultContentPack.events.find(event => event.id === id)!;
      expect(new Set(shipped.variants).size, id).toBeGreaterThanOrEqual(7);
      for (const text of shipped.variants) for (const role of roles) expect(text, id).toContain(`{${role.id}.name}`);
    }
    for (const interview of loveHateInterviews) for (const id of interview.eventIds ?? []) expect(defaultContentPack.events.some(event => event.id === id), id).toBe(true);
  });

  it('binds only when the feelings fit, and really turns love into hate and back', () => {
    const input = setup(), bindings = { actor: 'solus', target: 'riley' };
    const bind = (id: string, trust: number, grudge: number) => {
      const state = initialState(input);
      Object.assign(state.relationships.find(edge => edge.from === 'solus' && edge.to === 'riley')!, { trust, grudge });
      return { state, bound: findBindings(scene(id), state, input.cast, input.content, ['solus', 'riley'], 'solus', createRandom('bind')) };
    };
    const after = (id: string, trust: number, grudge: number) => {
      const { state, bound } = bind(id, trust, grudge);
      expect(bound, id).toEqual(bindings);
      return applyEffects(state, scene(id).effects, bindings, input.content, createRandom('flip'), 0, [], input)!
        .state.relationships.find(edge => edge.from === 'solus' && edge.to === 'riley')!;
    };
    expect(bind('praise', -80, 60).bound).toBeNull();
    expect(bind('petty', 80, 0).bound).toBeNull();
    for (const trust of [40, 80, 100]) expect(after('sour', trust, 0).trust).toBeLessThanOrEqual(-40);
    for (const trust of [-40, -80, -100]) expect(after('thaw', trust, 60)).toMatchObject({ grudge: 0 });
    for (const trust of [-40, -80, -100]) expect(after('thaw', trust, 60).trust).toBeGreaterThanOrEqual(40);
    // A permanent Grudge cannot be talked away.
    expect(bind('thaw', -100, 100).bound).toBeNull();
  });
});

describe('grudge reactions', () => {
  const names = (line: string, fact: EventFact) => line.replaceAll('{ally}', fact.allyId!.toUpperCase()).replaceAll('{griever}', fact.actorId!.toUpperCase()).replaceAll('{killer}', fact.targetId!.toUpperCase());
  const lost = (allyId: string, targetId: string): EventFact => ({ type: 'grudge', actorId: 'solus', targetId, allyId } as EventFact);
  const react = (input: RunInput, facts: EventFact[], history: EventNarrativeInput['history'] = [], trust = 0, seed = 'grief') => {
    const before = initialState(input);
    const edge = before.relationships.find(entry => entry.from === 'solus' && entry.to === facts[0].targetId);
    if (edge) edge.trust = trust; else before.relationships.push({ from: 'solus', to: facts[0].targetId!, trust, grudge: 0 });
    return grudgeReactions({ ...input, facts, history, before, random: createRandom(seed) } as unknown as EventNarrativeInput);
  };
  const from = (pool: readonly string[], fact: EventFact) => pool.map(line => names(line, fact));

  it('picks a pool that matches the loss', () => {
    const first = lost('riley', 'casey');
    const past = (facts: EventFact[]) => facts.map((fact, sequence) => ({ sequence, templateId: 'x', biome: 'ruins' as const, facts: [fact], text: '' }));
    expect(from(grudgeWording.adored, first)).toContain(react(setup(['love-hate', 'grudge']), [first])[0]);
    expect(from(grudgeWording.plain, first)).toContain(react(setup(['grudge']), [first])[0]);
    expect(from(grudgeWording.turned, first)).toContain(react(setup(['grudge']), [first], [], 60)[0]);
    expect(from(grudgeWording.again, first)).toContain(react(setup(['grudge']), [first], past([lost('jo', 'casey')]))[0]);
    expect(from(grudgeWording.brief, first)).toContain(react(setup(['grudge']), [first], past([lost('jo', 'max'), lost('max', 'jo')]))[0]);
  });

  it('does not repeat a line in one game while a fresh one remains', () => {
    const input = setup(['love-hate', 'grudge']);
    const all = Object.values(grudgeWording).flat() as string[];
    const history: { sequence: number; templateId: string; biome: 'ruins'; facts: EventFact[]; text: string }[] = [];
    const used: string[] = [];
    for (let i = 0; i < 9; i++) {
      const fact = lost(['riley', 'jo'][i % 2], ['casey', 'max'][i % 2]);
      const [text] = react(input, [fact], history, 0, `grief-${i}`);
      used.push(all.find(line => names(line, fact) === text)!);
      history.push({ sequence: i, templateId: 'x', biome: 'ruins', facts: [fact], text: `Something happens. ${text}` });
    }
    expect(used.every(Boolean)).toBe(true);
    expect(new Set(used).size).toBe(used.length);
  });
});
