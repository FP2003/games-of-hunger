import { describe, expect, it } from 'vitest';
import { defaultContentPack } from '../../src/content';
import { DEFAULT_SETTINGS, type EventFact, type EventTemplate, type RunInput } from '../../src/domain';
import { applyEffects, createRandom, eventWeight, findBindings, initialState } from '../../src/engine';

function scenario() {
  const input: RunInput = {
    cast: { version: 1, title: 'Sabotage', players: ['a', 'b', 'c'].map(id => ({ id, name: id, traits: [], signatureItem: `${id}'s keepsake` })),
      relationships: [{ from: 'b', to: 'a', trust: 15, grudge: 0 }] },
    settings: DEFAULT_SETTINGS, content: defaultContentPack, lore: { facts: [] },
  };
  const random = createRandom('sabotage');
  const history: { sequence: number; facts: EventFact[] }[] = [];
  let state = initialState(input);
  const bindings = (id: string, actor: string, target: string) => {
    const template = input.content.events.find(event => event.id === id)!;
    return findBindings(template, state, input.cast, input.content, [actor, target], actor, random);
  };
  const commit = (effects: EventTemplate['effects'], roles: Record<string, string>) => {
    const result = applyEffects(state, effects, roles, input.content, random, history.length, history, input)!;
    expect(result).not.toBeNull();
    state = result.state;
    history.push({ sequence: history.length, facts: result.facts });
    return result.facts;
  };
  return {
    input, bindings, commit, state: () => state,
    step(id: string, actor: string, target: string) {
      const roles = bindings(id, actor, target);
      expect(roles).toEqual({ actor, target });
      return commit(input.content.events.find(event => event.id === id)!.effects, roles!);
    },
  };
}

describe('surviving sabotage', () => {
  it.each([
    ['sabotage-revenge-supplies', -40, 30],
    ['sabotage-revenge-false-watch', -40, 35],
    ['sabotage-uneasy-cooperation', -5, 15],
  ])('resolves through %s with the original pair', (resolution, trust, grudge) => {
    const game = scenario();
    expect(game.bindings('sabotage-confrontation', 'b', 'a')).toBeNull();
    expect(game.bindings(resolution, 'b', 'a')).toBeNull();
    expect(game.step('sabotage-false-cache-lead', 'a', 'b')).toContainEqual({ type: 'betrayal', actorId: 'a', targetId: 'b' });
    expect(game.bindings('sabotage-locked-out', 'c', 'b')).toBeNull();
    expect(game.bindings('sabotage-confrontation', 'b', 'c')).toBeNull();

    game.step('sabotage-confrontation', 'b', 'a');
    expect(game.bindings('sabotage-confrontation', 'b', 'a')).toBeNull();
    expect(game.bindings(resolution, 'b', 'c')).toBeNull();
    const facts = game.step(resolution, 'b', 'a');
    expect(game.state().players.every(player => player.alive)).toBe(true);
    expect(game.state().players.find(player => player.id === 'b')?.markers).toEqual({});
    expect(game.bindings('sabotage-uneasy-cooperation', 'b', 'a')).toBeNull();
    expect(game.bindings('sabotage-revenge-false-watch', 'b', 'a')).toBeNull();
    expect(game.state().relationships).toContainEqual({ from: 'b', to: 'a', trust, grudge });
    if (resolution === 'sabotage-uneasy-cooperation') {
      expect(facts).toContainEqual({ type: 'assistance', actorId: 'a', targetId: 'b' });
      expect(game.state().relationships).toContainEqual({ from: 'a', to: 'b', trust: 20, grudge: 0 });
    } else {
      expect(facts).toContainEqual({ type: 'revenge', actorId: 'b', targetId: 'a', sourceEvent: 0 });
    }
    if (resolution === 'sabotage-revenge-supplies') {
      expect(game.state().items.find(item => item.name === "a's keepsake")?.ownerId).toBe('b');
    }
  });

  it('can resolve at the first reunion and close off a later confrontation', () => {
    const game = scenario();
    game.step('sabotage-locked-out', 'a', 'b');
    game.step('sabotage-uneasy-cooperation', 'b', 'a');
    expect(game.bindings('sabotage-confrontation', 'b', 'a')).toBeNull();
    expect(game.bindings('sabotage-confrontation-attack-escape', 'b', 'a')).toBeNull();
  });

  it('heavily favors escape and leaves cooperation possible after the attack', () => {
    const game = scenario();
    const escape = 'sabotage-confrontation-attack-escape';
    const fatal = 'sabotage-confrontation-attack-fatal';
    expect(game.bindings(escape, 'b', 'a')).toBeNull();
    game.step('sabotage-locked-out', 'a', 'b');
    expect(game.bindings(fatal, 'b', 'c')).toBeNull();
    const weights = [escape, fatal].map(id => {
      const template = defaultContentPack.events.find(event => event.id === id)!;
      expect(template.combat?.useAuthoredWeight).toBe(true);
      return eventWeight(template, { actor: 'b', target: 'a' }, game.state(), game.input, { kind: 'day', index: 5, day: 3 });
    });
    expect(weights[1] / (weights[0] + weights[1])).toBeLessThan(0.1);

    game.step(escape, 'b', 'a');
    expect(game.state().players.every(player => player.alive)).toBe(true);
    expect(game.state().relationships).toContainEqual({ from: 'a', to: 'b', trust: -25, grudge: 35 });
    expect(game.bindings(fatal, 'b', 'a')).toBeNull();
    expect(game.bindings('sabotage-uneasy-cooperation', 'b', 'a')).toEqual({ actor: 'b', target: 'a' });
  });

  it('credits a fatal attack to the betrayed player and cites the original sabotage', () => {
    const game = scenario();
    game.step('sabotage-locked-out', 'a', 'b');
    const facts = game.step('sabotage-confrontation-attack-fatal', 'b', 'a');
    expect(facts).toEqual(expect.arrayContaining([
      expect.objectContaining({ type: 'elimination', actorId: 'b', targetId: 'a' }),
      { type: 'revenge', actorId: 'b', targetId: 'a', sourceEvent: 0 },
    ]));
    expect(game.state().players.find(player => player.id === 'b')?.markers).toEqual({});
  });

  it.each([false, true])('clears the chain if its saboteur dies after confrontation is %s', didConfront => {
    const game = scenario();
    game.step('sabotage-locked-out', 'a', 'b');
    if (didConfront) game.step('sabotage-confrontation', 'b', 'a');
    game.commit([{ kind: 'eliminate', role: 'actor' }], { actor: 'a' });
    expect(game.state().players.find(player => player.id === 'b')?.markers).toEqual({});
    expect(game.bindings('sabotage-locked-out', 'c', 'b')).toEqual({ actor: 'c', target: 'b' });
  });
});
