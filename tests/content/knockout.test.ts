import { expect, it } from 'vitest';
import { defaultContentPack } from '../../src/content';
import { knockoutScenes } from '../../src/content/knockout';
import { DEFAULT_SETTINGS, RunRecordSchema, type GameState, type RunInput } from '../../src/domain';
import { knockoutMarker } from '../../src/domain/knockout';
import { applyEffects, createRandom, findBindings, generateRun, initialState } from '../../src/engine';
import { narrativeAdapter } from '../../src/narrative';

const input: RunInput = {
  cast: { version: 1, title: 'Knockout follow-ups', relationships: [], players: ['a', 'b', 'c'].map(id => ({ id, name: id, traits: [] })) },
  settings: DEFAULT_SETTINGS, content: defaultContentPack, lore: { facts: [] },
};
const template = (id: string) => input.content.events.find(scene => scene.id === id)!;
const random = () => createRandom('knockout');
const bind = (id: string, state: GameState, anchor = 'b') => findBindings(template(id), state, input.cast, input.content, ['a', 'b', 'c'], anchor, random());

it.each(['abandoned', 'restrained', 'hidden'])('records a nonlethal %s attack and allows recovery or rescue', outcome => {
  const before = initialState(input);
  expect(bind(`knockout-${outcome}-recovery`, before)).toBeNull();
  const attack = template(`knockout-${outcome}`);
  const hurt = applyEffects(before, attack.effects, { actor: 'a', target: 'b' }, input.content, random())!;
  expect(hurt.state.players.every(player => player.alive)).toBe(true);
  expect(hurt.state.players[1].markers[knockoutMarker]).toBeDefined();
  expect(bind('mutual-watch', hurt.state)).toBeNull();
  expect(bind(`knockout-${outcome}-recovery`, hurt.state)).toEqual({ actor: 'b' });
  const rescue = `knockout-${outcome}-rescue`;
  const rescueBindings = bind(rescue, hurt.state)!;
  expect(rescueBindings).toEqual({ actor: 'b', target: 'c' });
  const rescued = applyEffects(hurt.state, template(rescue).effects, rescueBindings, input.content, random())!;
  expect(rescued.facts).toContainEqual({ type: 'assistance', actorId: 'c', targetId: 'b' });
  expect(rescued.state.relationships).toContainEqual({ from: 'b', to: 'c', trust: 30, grudge: 0 });
  expect(rescued.state.relationships.find(edge => edge.from === 'b' && edge.to === 'a')).toEqual(hurt.state.relationships[0]);
  expect(rescued.state.players[1].markers[knockoutMarker]).toBeUndefined();
  expect(bind(rescue, rescued.state)).toBeNull();
});

it('gives a knocked-out player a recovery assignment before they can participate again', () => {
  const run = generateRun({ ...input, content: { ...defaultContentPack, id: 'knockout-test', events: knockoutScenes.filter(scene => !scene.combat?.anonymousAttacker), confessionals: [] } }, narrativeAdapter);
  const attack = run.events.find(event => event.templateId === 'knockout-abandoned' || event.templateId === 'knockout-restrained' || event.templateId === 'knockout-hidden')!;
  expect(attack.combat?.outcome).toBe('injury');
  const victim = attack.bindings.target;
  const next = run.events.slice(attack.sequence + 1).find(event => Object.values(event.bindings).includes(victim))!;
  expect(next.templateId).toMatch(new RegExp(`^${attack.templateId}-(recovery|rescue)(?:-(roam|warning|weather))?$`));
  expect(next.phase.index).toBe(attack.phase.index + 1);
  expect(RunRecordSchema.safeParse(run).success).toBe(true);
});

it('finishes recovery before the first elimination in a small game', () => {
  const scenes = knockoutScenes.filter(scene => scene.id.startsWith('knockout-abandoned') && !scene.combat?.anonymousAttacker);
  const run = generateRun({
    ...input, cast: { ...input.cast, players: input.cast.players.slice(0, 2) },
    content: { ...defaultContentPack, id: 'knockout-test', confessionals: [],
      events: scenes.map(scene => scene.id === 'knockout-abandoned' ? { ...scene, phases: ['opening'] } : scene) },
  }, narrativeAdapter);
  expect(run.events[0].templateId).toBe('knockout-abandoned');
  expect(run.events[1]).toMatchObject({ templateId: 'knockout-abandoned-recovery' });
  // Duos now play ordinary scenes first, so recovery lands in the first day phase.
  expect(run.events[1].phase.kind).not.toBe('opening');
  const elimination = run.events.find(event => event.facts.some(fact => fact.type === 'elimination'))!;
  expect(elimination.phase.index).toBeGreaterThan(run.events[1].phase.index);
});

it.each(['abandoned', 'restrained', 'hidden'])('keeps both opinions intact after an anonymous %s attack and recovery', outcome => {
  const before = initialState(input);
  before.relationships = [{ from: 'a', to: 'b', trust: 25, grudge: 0 }, { from: 'b', to: 'a', trust: -30, grudge: 45 }];
  const attack = template(`knockout-${outcome}-anonymous`);
  const result = applyEffects(before, attack.effects, { actor: 'a', target: 'b' }, input.content, random())!;
  expect(result.state.relationships).toEqual(before.relationships);
  expect(result.facts.map(fact => fact.type)).toEqual(['chain']);
  expect(result.state.players[1].markers[knockoutMarker]).toBeDefined();

  const recovery = template(`knockout-${outcome}-recovery`);
  const after = applyEffects(result.state, recovery.effects, { actor: 'b' }, input.content, random())!;
  expect(after.state.relationships).toEqual(before.relationships);
  expect(after.state.players[1].markers[knockoutMarker]).toBeUndefined();
});

it('still treats an anonymous knockout as a hostile action for Loyal attackers', () => {
  const before = initialState(input);
  before.relationships = [{ from: 'a', to: 'b', trust: 45, grudge: 0 }, { from: 'b', to: 'a', trust: 45, grudge: 0 }];
  const attack = template('knockout-abandoned-anonymous');
  const cast: RunInput['cast'] = { ...input.cast, players: input.cast.players.map(player => player.id === 'a' ? { ...player, traits: ['loyal'] } : player) };
  expect(findBindings(attack, before, cast, input.content, ['a', 'b'], 'a', random())).toBeNull();
});
