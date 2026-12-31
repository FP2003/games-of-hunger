import { describe, expect, it } from 'vitest';
import { defaultContentPack } from '../../src/content';
import { DEFAULT_SETTINGS, type EventNarrativeInput, type RunInput } from '../../src/domain';
import { deriveArticle, precededByDeterminer, startsSentence, withArticle } from '../../src/domain/grammar';
import { createRandom, initialState } from '../../src/engine';
import { renderTemplate } from '../../src/narrative';

const players = ['a', 'b', 'c', 'd'].map((id, index) => ({ id, name: `Tribute${index + 1}`, traits: [] as never[] }));
const input: RunInput = { cast: { version: 1, title: 'Grammar', players, relationships: [] }, settings: { ...DEFAULT_SETTINGS, seed: 'grammar' }, content: defaultContentPack, lore: { facts: [] } };

function context(template: EventNarrativeInput['template'], biome: string, itemId?: string): EventNarrativeInput {
  const state = initialState(input);
  const placed = { ...state, players: state.players.map(p => ({ ...p, biome: biome as never })) };
  const bindings = Object.fromEntries(template.roles.map((role, index) => [role.id, players[index % players.length].id]));
  return {
    ...input, template, bindings, before: placed, after: placed, phase: { kind: 'day', index: 1, day: 1 }, sequence: 0, random: createRandom('grammar'),
    facts: itemId ? [{ type: 'acquire', actorId: 'a', itemDefinitionId: itemId }] : [],
  } as EventNarrativeInput;
}

const biomeNames = defaultContentPack.biomes.map(b => b.name);
const itemDefinitions = defaultContentPack.items;
const midSentenceThe = new RegExp(`(?<![.!?]["”’']?\\s)(?<!^)(?<!["“‘])\\bThe (?:${biomeNames.map(n => n.replace(/^The /, '')).join('|')})\\b`);

describe('grammar helpers', () => {
  it('derives articles from the noun phrase', () => {
    expect(['bandage', 'rations', 'arena landmine', 'set of throwing knives', 'bow and arrows', 'pouch of nightlock berries', 'electric baton'].map(n => withArticle(n)))
      .toEqual(['a bandage', 'some rations', 'an arena landmine', 'a set of throwing knives', 'a bow and arrows', 'a pouch of nightlock berries', 'an electric baton']);
    expect(deriveArticle('glass')).toBe('a');
    expect(withArticle('rations', '')).toBe('rations');
    expect(withArticle('the lucky coin')).toBe('the lucky coin');
    expect(withArticle('Her grandmother’s locket')).toBe('Her grandmother’s locket');
  });
  it('recognises determiners and sentence starts', () => {
    expect(['Alex takes the ', 'Alex takes an abandoned ', 'Alex takes Blair’s ', 'Alex takes {actor.possessive} ', 'a pack of '].map(precededByDeterminer)).toEqual([true, true, true, true, true]);
    expect(['Alex takes ', 'Alex takes it and ', 'Alex finds Blair '].map(precededByDeterminer)).toEqual([false, false, false]);
    expect(['', 'It rains. ', 'Done!” ', '“', 'He said “'].map(startsSentence)).toEqual([true, true, true, true, true]);
    expect(['In ', 'Alex goes to '].map(startsSentence)).toEqual([false, false]);
  });
});

describe('rendered biome names', () => {
  it('lower-cases "The" mid-sentence and keeps it capitalised at a sentence start', () => {
    const template = defaultContentPack.events.find(e => e.variants.some(v => v.includes('in {biome}')))!;
    expect(renderTemplate('They arrive in {biome}.', context(template, 'tundra'))).toBe('They arrive in the Tundra.');
    expect(renderTemplate('{biome} is silent. “{biome} is closed.” Then {biome}.', context(template, 'ruins'))).toBe('The Center Podium is silent. “The Center Podium is closed.” Then the Center Podium.');
  });
  it('never renders a capitalised or doubled article mid-sentence in any default event variant', () => {
    const failures: string[] = [];
    for (const template of defaultContentPack.events) for (const variant of template.variants) {
      const biomes = variant.includes('{biome}') && template.category !== 'announcement' ? defaultContentPack.biomes.map(b => b.id) : [defaultContentPack.biomes[0].id];
      for (const biome of biomes) {
        const text = renderTemplate(variant, context(template, biome, 'ration'));
        if (midSentenceThe.test(text) || /\bthe the\b/i.test(text)) failures.push(`${template.id}: ${text.slice(0, 160)}`);
      }
    }
    expect(failures.slice(0, 10)).toEqual([]);
  });
});

describe('rendered item names', () => {
  const sampleVariants = defaultContentPack.events.flatMap(template => template.variants.filter(v => v.includes('{item}')).map(variant => ({ template, variant })));
  it('has {item} wordings to check', () => { expect(sampleVariants.length).toBeGreaterThan(100); });
  it('gives every {item} a determiner for every default item, including at sentence start', () => {
    const failures: string[] = [];
    for (const { template, variant } of sampleVariants) for (const item of itemDefinitions) {
      const text = renderTemplate(variant, context(template, 'ruins', item.id));
      const escaped = item.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const bare = new RegExp(`(?:^|[.!?”"']\\s+|\\b(?:takes|claims|claim|finds|find|collects|gathers|grabs|chooses|secures|rescues|carrying|off|only|leaves|retrieves|discovers|uncovers|seizes|snatches|recovers|offers|lifts|pulls|puts|places|sets|with|holding|holds|spots|reclaims|trades)\\s+)${escaped}\\b`, 'i');
      if (bare.test(text)) failures.push(`${template.id} [${item.id}]: ${text.slice(0, 140)}`);
      if (/\b(a|an|some) (the|a|an|some|his|her|their)\b/i.test(text)) failures.push(`${template.id} [${item.id}] doubled determiner: ${text.slice(0, 140)}`);
    }
    expect(failures.slice(0, 10)).toEqual([]);
  });
  it('keeps custom instance names that carry their own article', () => {
    const template = defaultContentPack.events.find(e => e.id === 'opening-rations')!;
    const ctx = context(template, 'ruins', 'ration');
    const withInstance = (name: string) => ({ ...ctx, after: { ...ctx.after, items: [{ id: 'i1', definitionId: 'signature:0', name, ownerId: 'a', biome: 'ruins' as const, destroyed: false }] }, facts: [{ type: 'acquire' as const, actorId: 'a', itemId: 'i1' }] });
    expect(renderTemplate('Tribute1 takes {item}.', withInstance('Her grandmother’s locket'))).toBe('Tribute1 takes Her grandmother’s locket.');
    expect(renderTemplate('Tribute1 takes {item}.', withInstance('lucky coin'))).toBe('Tribute1 takes a lucky coin.');
    expect(renderTemplate('Tribute1 takes the {item}.', withInstance('lucky coin'))).toBe('Tribute1 takes the lucky coin.');
  });
});

describe('phase-appropriate wording', () => {
  it('desert hazard wording does not mention midday heat in night-eligible variants', () => {
    for (const template of defaultContentPack.events.filter(e => e.id.startsWith('desert-hazard') && e.phases.includes('night')))
      for (const variant of template.variants) expect(variant).not.toMatch(/midday|noon|heat\b|sunlit|daylight/i);
  });
});
