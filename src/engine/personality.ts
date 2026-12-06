import type { CastDefinition, Effect, GameState } from '../domain';
import { knockoutMarker } from '../domain/knockout';

export function allied(state: GameState, a: string, b: string): boolean {
  return state.relationships.some(r => r.from === a && r.to === b && r.trust >= 40)
    && state.relationships.some(r => r.from === b && r.to === a && r.trust >= 40);
}

/** Voluntary hostile actions, with the actor rather than the affected observer first. */
export function hostilePairs(effects: readonly Effect[], bindings: Record<string, string>): [string, string][] {
  return effects.flatMap((effect): [string, string][] => {
    if (effect.kind === 'eliminate' && effect.credit) return [[bindings[effect.credit], bindings[effect.role]]];
    if (effect.kind === 'transferItem' && effect.fact === 'theft') return [[bindings[effect.to], bindings[effect.from]]];
    if (effect.kind === 'setMarker' && effect.marker === knockoutMarker && bindings.actor && bindings.actor !== bindings[effect.role]
      && !effects.some(other => other.kind === 'relationship' && other.from === effect.role && other.to === 'actor' && (other.trust < 0 || other.grudge > 0))) {
      return [[bindings.actor, bindings[effect.role]]];
    }
    if (effect.kind === 'relationship' && (effect.fact === 'betrayal' || effect.trust < 0 || effect.grudge > 0)) {
      return effect.fact === 'revenge' ? [[bindings[effect.from], bindings[effect.to]]] : [[bindings[effect.to], bindings[effect.from]]];
    }
    return [];
  });
}

export function loyaltyAllows(effects: readonly Effect[], bindings: Record<string, string>, state: GameState, cast: CastDefinition): boolean {
  return hostilePairs(effects, bindings).every(([actor, target]) => {
    const loyal = cast.players.find(p => p.id === actor)?.traits.includes('loyal');
    const betrayal = effects.some(e => e.kind === 'relationship' && e.fact === 'betrayal' && bindings[e.to] === actor && bindings[e.from] === target);
    if (!loyal) return true;
    if (betrayal) return false;
    if (!allied(state, actor, target)) return true;
    const living = state.players.filter(player => player.alive);
    return living.length === 2 && living.some(player => player.id === actor)
      && living.some(player => player.id === target)
      && effects.some(effect => effect.kind === 'eliminate' && effect.credit
        && bindings[effect.credit] === actor && bindings[effect.role] === target);
  });
}
