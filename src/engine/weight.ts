import type { EventTemplate, GameState, Phase, RunInput } from '../domain';
import { allied, hostilePairs } from './personality';
import { environmentWeight } from './arena';
import { expandedTraitWeight } from './trait-expansion';
import { quirkWeight } from './quirks';
import { smallCastLethality } from './pacing';

const DANGER_MULTIPLIER = { low: 0.55, normal: 1, high: 2.6 } as const;

/** Trait-driven boost for one template and its bound participants (personality enabled only). */
function traitBoost(template: EventTemplate, bindings: Record<string, string>, input: RunInput, lethal: boolean): number {
  const transfers = template.effects.some(e => e.kind === 'transferItem');
  const warmGesture = template.effects.some(e => e.kind === 'relationship' && e.trust > 0);
  const gainsItems = template.effects.some(e => e.kind === 'createItem' || e.kind === 'acquireItem');
  let boost = 0;
  for (const id of Object.values(bindings)) {
    for (const trait of input.cast.players.find(p => p.id === id)!.traits) {
      if (
        (trait === 'reckless' && lethal)
        || (trait === 'sneaky' && transfers)
        || (trait === 'loyal' && warmGesture)
        || (trait === 'cautious' && template.category === 'survival')
        || (trait === 'resourceful' && gainsItems)
        || (trait === 'dramatic' && template.category === 'social')
      ) boost += 0.2;
    }
  }
  return boost;
}

function applyPersonality(
  weight: number, template: EventTemplate, bindings: Record<string, string>, state: GameState, input: RunInput, phase: Phase, lethal: boolean,
): number {
  // Multiplies into the running weight in the original order; float products are order-sensitive.
  let result = weight;
  const strong = input.settings.personality === 'strong';
  const boost = traitBoost(template, bindings, input, lethal);
  result *= Math.min(strong ? 2.2 : 1.6, 1 + boost * (strong ? 2 : 1));
  const strength = strong ? 2 : 1;
  const hostile = hostilePairs(template.effects, bindings);
  if (hostile.some(([actor, target]) =>
    input.cast.players.find(p => p.id === actor)?.traits.includes('disloyal')
    && (allied(state, actor, target)
      || template.effects.some(e => e.kind === 'relationship' && e.fact === 'betrayal' && bindings[e.to] === actor)))) {
    result *= 1 + strength;
  }
  for (const [actor, target] of hostile) {
    const traits = input.cast.players.find(p => p.id === actor)?.traits ?? [];
    const opinion = state.relationships.find(r => r.from === actor && r.to === target);
    if (traits.includes('grudge') && (opinion?.grudge ?? 0) >= 40) result *= 1 + 0.4 * strength;
    if (traits.includes('love-hate') && opinion) result *= opinion.trust >= 40 ? 0.35 : 1 + 0.4 * strength;
  }
  for (const effect of template.effects) {
    if (effect.kind !== 'relationship' || effect.trust <= 0 || effect.fact === 'betrayal') continue;
    const actor = bindings[effect.to];
    const target = bindings[effect.from];
    const opinion = state.relationships.find(r => r.from === actor && r.to === target);
    if (input.cast.players.find(p => p.id === actor)?.traits.includes('love-hate') && opinion) {
      result *= opinion.trust >= 40 ? 1 + 0.4 * strength : 0.35;
    }
  }
  const weakConstitution = Object.values(bindings).some(id => input.cast.players.find(p => p.id === id)?.traits.includes('weak-constitution'));
  if (weakConstitution && template.category === 'hazard') result *= 1 + 0.4 * strength;
  if (phase.kind === 'opening') {
    const traits = input.cast.players.find(p => p.id === Object.values(bindings)[0])!.traits;
    const fleeing = template.effects.some(e => e.kind === 'move' || e.kind === 'moveGroup');
    const openingBoost = strong ? 2 : 1.5;
    if ((fleeing && traits.includes('cautious')) || (!fleeing && traits.includes('reckless'))) result *= openingBoost;
  }
  return result;
}

export function eventWeight(template: EventTemplate, bindings: Record<string, string>, state: GameState, input: RunInput, phase: Phase): number {
  let result = template.weight;
  const lethal = template.effects.some(e => e.kind === 'eliminate');
  if (lethal) {
    result *= DANGER_MULTIPLIER[input.settings.danger] * (1 + Math.min(4, phase.day / 5)) * smallCastLethality(input.cast.players.length);
  }
  if (input.settings.tone !== 'mixed' && template.tones.includes(input.settings.tone)) result *= 1.6;
  if (input.settings.personality !== 'off') result = applyPersonality(result, template, bindings, state, input, phase, lethal);
  if (template.roles.length > 1 || template.category === 'conflict') {
    const bell = state.items.some(i => !i.destroyed && i.ownerId && Object.values(bindings).includes(i.ownerId)
      && input.content.items.find(d => d.id === i.definitionId)?.curse === 'bell');
    if (bell) result *= 1.8;
  }
  return result
    * expandedTraitWeight(template, bindings, input)
    * quirkWeight(template, bindings, state, input, phase)
    * environmentWeight(template, bindings, state, phase);
}
