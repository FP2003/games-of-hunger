import { describe, expect, it } from 'vitest';
import { defaultContentPack } from '../../src/content';
import { injuredPatterns, injuredWording, woundAsides, woundMarkers, woundNouns, woundStrains, type WoundMarker } from '../../src/content/injury-wording';
import { renderEvent } from '../../src/narrative';
import { injuryMention, strenuousMovement } from '../../src/narrative/injury';
import type { EventNarrativeInput, GameState } from '../../src/domain';
import { fixtureInput } from '../fixtures';

const deathWord = /\b(?:dies|die|dying|death|dead|kill(?:s|ed|ing)?|fatal(?:ly)?|drown(?:s|ed|ing)?|suffocat(?:e|es|ed|ing|ion))\b|does not survive/i;
const fill = (text: string, marker: WoundMarker, strain = 0) => text.replaceAll('{wound}', woundNouns[marker]).replaceAll('{strain}', woundStrains[marker][strain]);
const hosts = (text: string) => defaultContentPack.events.filter(template => template.variants.includes(text));
const state = (markers: Record<string, boolean>, who = 'alex'): GameState => ({
  items: [], relationships: [],
  players: ['alex', 'riley'].map(id => ({ id, alive: true, biome: 'ruins' as const, markers: id === who ? markers : {} })),
});
const input = (template: (typeof defaultContentPack.events)[number], before: GameState, sequence = 0): EventNarrativeInput => ({
  ...fixtureInput, content: defaultContentPack, template, before, after: before, bindings: { actor: 'alex', target: 'riley' }, facts: [],
  phase: { kind: 'day', day: 1, index: 1 }, sequence, random: { next: () => 0, int: () => 0, pick: values => values[0] },
});

describe('injury-aware narration', () => {
  it('only rewrites wordings that exist, with the roles and outcome of the original', () => {
    for (const [original, { role, alternatives: own, otherAlternatives = [] }] of Object.entries(injuredWording)) {
      const alternatives = [...own, ...otherAlternatives];
      const templates = hosts(original);
      expect(templates.length, original).toBeGreaterThan(0);
      for (const template of templates) expect(template.roles.map(r => r.id), original).toContain(role);
      const tokens = (text: string) => new Set(text.match(/\{(?:actor|target)\.[a-z]+\}|\{biome\}/g));
      expect(alternatives.length, original).toBeGreaterThan(0);
      for (const alternative of alternatives) {
        // Everything the original names must still be named; nobody new is introduced.
        for (const token of tokens(original)) expect(alternative, original).toContain(token);
        for (const token of tokens(alternative)) expect(tokens(original), original).toContain(token);
        if (deathWord.test(original)) expect(alternative, original).toMatch(deathWord);
        if (!deathWord.test(original)) expect(alternative, original).not.toMatch(deathWord);
        for (const marker of woundMarkers) for (const strain of [0, 1]) {
          const text = fill(alternative, marker, strain);
          expect(text, original).not.toMatch(/\{(?:wound|strain)\}/);
          expect(text, original).toMatch(injuryMention);
        }
      }
    }
  });

  it('rewrites weapon and obstacle families through patterns without changing the outcome', () => {
    const rewritten = [
      '{target.name} tries to climb a steep bank in {biome} to avoid a fight, but {actor.name} strikes {target.name} in the head with the wooden club before the crest is reached; the wooden club attack is fatal.',
      '{target.name} stumbles while trying to vault a broken wall in {biome} and drops the hunting knife; {actor.name} scoops it up and drives the seized hunting knife into {target.name}\'s chest before {target.name} can rise, killing {target.object} and keeping it.',
    ];
    for (const original of rewritten) {
      expect(hosts(original).length, original).toBeGreaterThan(0);
      const entry = injuredPatterns.find(candidate => candidate.pattern.test(original))!;
      expect(entry.role).toBe('target');
      const template = hosts(original)[0];
      const hurt = renderEvent(input({ ...template, variants: [original] }, state({ 'sprained-ankle': true }, 'riley'))).text;
      expect(hurt).toMatch(/sprained ankle/);
      expect(hurt).toMatch(deathWord);
      expect(hurt).not.toMatch(/\{/);
    }
  });

  it('describes every marker and aside concretely', () => {
    for (const marker of woundMarkers) {
      expect(woundNouns[marker]).toMatch(injuryMention);
      for (const strain of woundStrains[marker]) expect(strain).toMatch(injuryMention);
      expect(woundAsides[marker].length).toBeGreaterThanOrEqual(4);
      for (const aside of woundAsides[marker]) expect(aside, aside).toMatch(injuryMention);
    }
  });

  it('uses injured wording only for an injured role and never for a healthy player', () => {
    for (const [original, { role }] of Object.entries(injuredWording)) {
      const template = hosts(original)[0];
      const healthy = renderEvent({ ...input({ ...template, variants: [original] }, state({})), wordingUses: {} });
      expect(healthy.wording).toBe(original);
      for (const marker of woundMarkers) {
        const who = role === 'actor' ? 'alex' : 'riley';
        const hurt = renderEvent(input({ ...template, variants: [original] }, state({ [marker]: true }, who)));
        expect(hurt.wording, original).toBe(original);
        expect(hurt.text, original).toMatch(injuryMention);
        if (deathWord.test(original)) expect(hurt.text, original).toMatch(deathWord);
        // The healthy rendering is the plain original text.
        expect(healthy.text, original).not.toMatch(/tearing open again|stabbing at every step|screaming under the weight/);
      }
    }
  });

  it('adds one wound aside to a hurt player in strenuous scenes that ignore the wound, but not to a healthy one', () => {
    const template = { ...defaultContentPack.events.find(t => t.id === 'arena-contest-3')!, variants: ['{actor.name} sprints across {biome} after {target.name}.'] };
    for (const marker of woundMarkers) {
      const hurt = renderEvent(input(template, state({ [marker]: true }))).text;
      expect(hurt).toMatch(injuryMention);
      expect(hurt).toContain('Alex');
      expect(hurt.split('. ').length).toBeGreaterThan(1);
    }
    expect(renderEvent(input(template, state({}))).text).toMatch(/^Alex sprints across/);
    expect(renderEvent(input(template, state({}))).text.split('. ')).toHaveLength(1);
    const calm = { ...template, variants: ['{actor.name} rests beside {target.name} in {biome}.'] };
    expect(renderEvent(input(calm, state({ 'bleeding-thigh': true }))).text).not.toMatch(injuryMention);
    expect(strenuousMovement.test('Alex hurries')).toBe(false);
  });

  it('leaves scenes that already mention the injury alone', () => {
    const template = { ...defaultContentPack.events.find(t => t.id === 'arena-contest-3')!, variants: ['{actor.name} sprints on the wounded leg.'] };
    expect(renderEvent(input(template, state({ 'bleeding-thigh': true }))).text).toBe('Alex sprints on the wounded leg.');
  });
  it('never adds the aside to a player who is eliminated or knocked out by the event', () => {
    const template = { ...defaultContentPack.events.find(t => t.id === 'arena-contest-3')!, variants: ['{actor.name} sprints across {biome} after {target.name}.'] };
    const before = state({ 'bleeding-side': true });
    const dead = { ...before, players: before.players.map(p => p.id === 'alex' ? { ...p, alive: false } : p) };
    const out = { ...before, players: before.players.map(p => p.id === 'alex' ? { ...p, markers: { ...p.markers, 'knocked-out': true } } : p) };
    for (const after of [dead, out]) {
      expect(renderEvent({ ...input(template, before), after }).text).toBe(renderEvent(input(template, state({}))).text);
    }
  });
});
