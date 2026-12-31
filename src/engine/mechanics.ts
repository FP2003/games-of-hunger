import type { CastDefinition, ContentPack, GameState, RunInput, Relationship, Effect, EventFact, RandomSource, EventTemplate, Phase, Condition } from '../domain';
import { biomeStatus, canEnter } from './arena';
import { BIOME_TRANSITIONS } from '../domain';
import { allied, loyaltyAllows } from './personality';
import { createRandom } from './random';
import { getNemesis, RIVAL_GRUDGE } from '../domain/rivalries';
import { knockoutMarker } from '../domain/knockout';
import { applyCampaignGrudges } from '../domain/campaignGrudges';
export { getNemesis } from '../domain/rivalries';

const clone = <T>(v: T): T => structuredClone(v);
const compare = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0;
export function getAlliances(state: GameState): [string, string][] {
  return state.relationships.filter(r => r.trust >= 40 && compare(r.from, r.to) < 0 && state.players.find(p => p.id === r.from)?.alive && state.players.find(p => p.id === r.to)?.alive && state.relationships.some(s => s.from === r.to && s.to === r.from && s.trust >= 40)).map(r => [r.from, r.to]);
}
export function initialState(input: RunInput): GameState {
  const relationships = clone(input.cast.relationships);
  if (input.settings.personality !== 'off') for (const p of input.cast.players.filter(p => p.traits.includes('love-hate'))) {
    for (const other of input.cast.players.filter(other => other.id !== p.id)) {
      const existing = relationships.find(r => r.from === p.id && r.to === other.id);
      const love = existing && (existing.trust !== 0 || existing.grudge !== 0) ? existing.trust > 0 && existing.grudge < 40 : createRandom(JSON.stringify([input.settings.seed, 'love-hate', p.id, other.id])).next() < 0.5;
      if (existing) { existing.trust = love ? 80 : -80; existing.grudge = love ? 0 : 60; }
      else relationships.push({ from: p.id, to: other.id, trust: love ? 80 : -80, grudge: love ? 0 : 60 });
    }
  }
  if (input.settings.grudgeCarryover) applyCampaignGrudges(relationships, input.lore.rivalryEvidence ?? []);
  return {
    players: input.cast.players.map(p => ({ id: p.id, alive: true, biome: 'ruins', markers: {} })),
    relationships,
    items: input.cast.players.flatMap((p, index) => p.signatureItem ? [{ id: `signature-${index}`, definitionId: `signature:${index}`, name: p.signatureItem, ownerId: p.id, biome: 'ruins' as const, destroyed: false }] : []),
  };
}
function edge(state: GameState, from: string, to: string): Relationship {
  let rel = state.relationships.find(r => r.from === from && r.to === to);
  if (!rel) { rel = { from, to, trust: 0, grudge: 0 }; state.relationships.push(rel); }
  return rel;
}
function adjust(state: GameState, from: string, to: string, trust: number, grudge: number) {
  const rel = edge(state, from, to); rel.trust = Math.max(-100, Math.min(100, rel.trust + trust)); rel.grudge = Math.max(0, Math.min(100, rel.grudge + grudge));
}
export interface EffectResult { state: GameState; facts: EventFact[] }
/** Failed transactions return null and leave the caller's state untouched. */
export function applyEffects(
  before: GameState,
  effects: readonly Effect[],
  bindings: Record<string, string>,
  content: ContentPack,
  random: RandomSource,
  sequence = 0,
  history: { sequence: number; facts: EventFact[] }[] = [],
  personality?: Pick<RunInput, 'cast' | 'settings'> & Partial<Pick<RunInput, 'lore'>>,
): EffectResult | null {
  const enabled = personality && personality.settings.personality !== 'off';
  if (enabled && !loyaltyAllows(effects, bindings, before, personality.cast)) return null;
  const state = clone(before);
  const facts: EventFact[] = [];
  const adjustOpinion = (from: string, to: string, trust: number, grudge: number) => {
    const extreme = enabled && personality.cast.players.find(p => p.id === from)?.traits.includes('love-hate');
    adjust(state, from, to, extreme ? trust * 2 : trust, extreme ? grudge * 2 : grudge);
    if (extreme) {
      const rel = edge(state, from, to);
      rel.trust = rel.trust === 0 ? (trust < 0 || grudge > 0 ? -40 : 40) : rel.trust > 0 ? Math.max(40, rel.trust) : Math.min(-40, rel.trust);
    }
    const holdsGrudge = enabled && personality.cast.players.find(p => p.id === from)?.traits.includes('grudge');
    if (holdsGrudge && [...history, { facts }].some(e => e.facts.some(f => f.type === 'grudge' && f.actorId === from && f.targetId === to))) {
      const rel = edge(state, from, to);
      rel.grudge = 100;
      rel.trust = Math.min(-40, rel.trust);
    }
  };
  const revengeSource = (actor: string, target: string): Pick<EventFact, 'sourceEvent' | 'sourceRunId'> | undefined => {
    for (let index = history.length - 1; index >= 0; index--) {
      const event = history[index];
      if (event.facts.some(fact =>
        (['theft', 'betrayal', 'elimination'].includes(fact.type) && fact.actorId === target && fact.targetId === actor)
          || (enabled && fact.type === 'grudge' && fact.actorId === actor && fact.targetId === target))) return { sourceEvent: event.sequence };
    }
    if (!personality?.settings.grudgeCarryover || !before.relationships.some(edge => edge.from === actor && edge.to === target && edge.grudge >= RIVAL_GRUDGE)) return;
    if (history.some(event => event.facts.some(fact => fact.type === 'revenge' && fact.actorId === actor && fact.targetId === target))) return;
    const memory = personality.lore?.rivalryEvidence?.find(fact => fact.from === actor && fact.to === target && fact.kind !== 'reconciliation');
    if (memory) return { sourceRunId: memory.sourceRunId, sourceEvent: memory.sourceEvent };
  };
  const player = (role: string) => {
    const p = state.players.find(p => p.id === bindings[role]);
    if (!p?.alive) throw new Error('Participant is unavailable.');
    return p;
  };
  const item = (role: string, definitionId?: string) => {
    const p = player(role);
    const result = state.items
      .filter(i => i.ownerId === p.id && !i.destroyed && (!definitionId || i.definitionId === definitionId))
      .sort((a, b) => compare(a.id, b.id))[0];
    if (!result) throw new Error('Item is unavailable.');
    return result;
  };
  const record = (fact: EventFact) => facts.push(fact);
  const move = (role: string, destination: 'adjacent' | GameState['players'][number]['biome'], avoidDanger = false) => {
    const p = player(role);
    const adjacent = (content.biomes.find(b => b.id === p.biome)?.adjacent ?? []).filter(b => canEnter(state, b));
    const rank = (biome: GameState['players'][number]['biome']) =>
      ({ open: 0, 'weather-warning': 1, hazardous: 2, 'closure-warning': 3, evacuating: 4, closed: 5 })[biomeStatus(state, biome)];
    const preferred = avoidDanger ? adjacent.filter(biome => rank(biome) === Math.min(...adjacent.map(rank))) : adjacent;
    const next = destination === 'adjacent' ? random.pick([...preferred].sort(compare)) : destination;
    if (!adjacent.includes(next)) throw new Error('Movement must follow an adjacent route.');
    p.biome = next;
    state.items.filter(i => i.ownerId === p.id).forEach(i => { i.biome = next; });
    record({ type: 'move', actorId: p.id, biome: next });
    return next;
  };
  try {
    for (const effect of effects) {
      switch (effect.kind) {
        case 'biomeStatus': {
          const previous = biomeStatus(state, effect.biome);
          const closesOccupied = effect.status === 'closed' && state.players.some(p => p.alive && p.biome === effect.biome);
          if (effect.biome === 'ruins' || !BIOME_TRANSITIONS[previous].includes(effect.status) || closesOccupied) {
            throw new Error('Invalid biome transition.');
          }
          state.arena = [...(state.arena ?? []).filter(b => b.biome !== effect.biome), { biome: effect.biome, status: effect.status }]
            .sort((a, b) => compare(a.biome, b.biome));
          record({ type: 'arena', biome: effect.biome, biomeStatus: effect.status });
          break;
        }
        case 'move':
          move(effect.role, effect.biome, effect.avoidDanger);
          break;
        case 'moveGroup': {
          const participants = effect.roles.map(player);
          const distinct = new Set(participants.map(player => player.id)).size === participants.length;
          if (!distinct || participants.some(player => player.biome !== participants[0].biome)) {
            throw new Error('Group travel needs distinct local participants.');
          }
          const destination = move(effect.roles[0], effect.biome, effect.avoidDanger);
          effect.roles.slice(1).forEach(role => move(role, destination));
          break;
        }
        case 'createItem': {
          const p = player(effect.role);
          const def = content.items.find(i => i.id === effect.definitionId);
          if (!def) throw new Error('Unknown item.');
          const instance = { id: `item-${sequence}-${state.items.length}`, definitionId: def.id, name: def.name, ownerId: p.id, biome: p.biome, destroyed: false };
          state.items.push(instance);
          record({ type: 'acquire', actorId: p.id, itemId: instance.id, itemDefinitionId: def.id });
          break;
        }
        case 'acquireItem': {
          const p = player(effect.role);
          const source = effect.from ? bindings[effect.from] : undefined;
          if (effect.from && (!source || !facts.some(f => f.type === 'elimination' && f.targetId === source))) {
            throw new Error('Loot requires an elimination in this encounter.');
          }
          const ground = state.items
            .filter(i => !i.ownerId && !i.destroyed && i.biome === p.biome && (!effect.definitionId || i.definitionId === effect.definitionId)
              && (!effect.from || facts.some(f => f.type === 'drop' && f.actorId === source && f.itemId === i.id)))
            .sort((a, b) => compare(a.id, b.id))[0];
          if (!ground) throw new Error('No ground item.');
          ground.ownerId = p.id;
          record({ type: 'acquire', actorId: p.id, itemId: ground.id, itemDefinitionId: ground.definitionId });
          break;
        }
        case 'transferItem': {
          const held = item(effect.from, effect.definitionId);
          const from = player(effect.from);
          const to = player(effect.to);
          if (from.id === to.id) throw new Error('Transfer requires distinct players.');
          held.ownerId = to.id;
          held.biome = to.biome;
          record({
            type: effect.fact,
            actorId: effect.fact === 'theft' ? to.id : from.id,
            targetId: effect.fact === 'theft' ? from.id : to.id,
            itemId: held.id,
            itemDefinitionId: held.definitionId,
          });
          if (effect.fact === 'theft') adjustOpinion(from.id, to.id, -35, 45);
          if (content.items.find(d => d.id === held.definitionId)?.curse === 'tin') {
            adjustOpinion(from.id, to.id, -25, 25);
            record({ type: 'curse', actorId: to.id, targetId: from.id, itemId: held.id, itemDefinitionId: held.definitionId });
          }
          break;
        }
        case 'dropItem': case 'destroyItem': case 'consumeItem': {
          const p = player(effect.role);
          const held = item(effect.role, effect.definitionId);
          held.ownerId = null;
          held.biome = p.biome;
          held.destroyed = effect.kind !== 'dropItem';
          record({
            type: effect.kind === 'consumeItem' ? 'consume' : effect.kind === 'destroyItem' ? 'destroy' : 'drop',
            actorId: p.id,
            itemId: held.id,
            itemDefinitionId: held.definitionId,
          });
          break;
        }
        case 'relationship': {
          const from = player(effect.from);
          const to = player(effect.to);
          if (from.id === to.id) throw new Error('Invalid relationship.');
          adjustOpinion(from.id, to.id, effect.trust, effect.grudge);
          if (effect.fact) {
            if (effect.fact === 'revenge') {
              const prior = revengeSource(from.id, to.id);
              if (!prior) throw new Error('Revenge needs a previous hostile action.');
              record({ type: 'revenge', actorId: from.id, targetId: to.id, ...prior });
            } else {
              // Assistance/betrayal updates the affected person's opinion of
              // the helper/betrayer. Credit the actual action, not its observer.
              const reactive = effect.fact === 'assistance' || effect.fact === 'betrayal';
              record({ type: effect.fact, actorId: reactive ? to.id : from.id, targetId: reactive ? from.id : to.id });
            }
          }
          break;
        }
        case 'setMarker': {
          const p = player(effect.role);
          const def = content.markers.find(m => m.id === effect.marker);
          if (!def) throw new Error('Unknown marker.');
          let value = effect.value;
          if (def.type === 'player') {
            value = bindings[String(value)] ?? value;
            if (!state.players.find(p => p.id === value)?.alive) throw new Error('Marker target is unavailable.');
          }
          if (typeof value !== (def.type === 'player' ? 'string' : def.type)) throw new Error('Invalid marker value.');
          p.markers[effect.marker] = value;
          record({ type: 'chain', actorId: p.id, ...(def.type === 'player' ? { targetId: String(value) } : {}), marker: def.id });
          break;
        }
        case 'removeMarker': {
          const p = player(effect.role);
          if (!content.markers.some(m => m.id === effect.marker)) throw new Error('Unknown marker.');
          delete p.markers[effect.marker];
          break;
        }
        case 'eliminate': {
          const p = player(effect.role);
          const credit = effect.credit ? player(effect.credit).id : undefined;
          if (credit === p.id) throw new Error('Invalid elimination credit.');
          p.alive = false;
          p.markers = {};
          record({ type: 'elimination', targetId: p.id, ...(credit ? { actorId: credit } : {}), biome: p.biome });
          for (const held of state.items.filter(i => i.ownerId === p.id)) {
            held.ownerId = null;
            held.biome = p.biome;
            record({ type: 'drop', actorId: p.id, itemId: held.id, itemDefinitionId: held.definitionId });
          }
          for (const other of state.players) {
            for (const marker of content.markers.filter(m => m.type === 'player')) {
              if (other.markers[marker.id] === p.id) delete other.markers[marker.id];
            }
          }
          if (credit) {
            const prior = revengeSource(credit, p.id);
            if (prior) record({ type: 'revenge', actorId: credit, targetId: p.id, ...prior });
          }
          break;
        }
        case 'curse': {
          const p = player(effect.role);
          const held = item(effect.role, effect.definitionId);
          const def = content.items.find(d => d.id === held.definitionId);
          if (!def?.curse) throw new Error('Not a registered curse.');
          record({ type: 'curse', actorId: p.id, itemId: held.id, itemDefinitionId: def.id });
          if (def.curse === 'compass') move(effect.role, 'adjacent');
          if (def.curse === 'tin') {
            const target = Object.values(bindings).filter(id => id !== p.id).sort(compare)[0];
            if (!target || !state.players.find(p => p.id === target)?.alive) throw new Error('Tin curse requires another living participant.');
            adjustOpinion(p.id, target, -30, 30);
            facts[facts.length - 1].targetId = target;
          }
          break;
        }
        default: throw new Error('Unsupported effect.');
      }
    }
    if (!state.players.some(p => p.alive)) return null;
    // Resolve grief from the event's starting alliances, including multi-victim scenes.
    if (enabled) for (const death of facts.filter(f => f.type === 'elimination' && f.actorId)) {
      for (const observer of state.players.filter(p => p.alive && p.id !== death.actorId)) {
        if (personality.cast.players.find(p => p.id === observer.id)?.traits.includes('grudge') && allied(before, observer.id, death.targetId!)) {
          record({ type: 'grudge', actorId: observer.id, targetId: death.actorId, allyId: death.targetId });
          adjustOpinion(observer.id, death.actorId!, -100, 100);
        }
      }
    }
    for (const p of state.players.filter(p => p.alive)) {
      const nemesis = getNemesis(state, p.id);
      if (nemesis && nemesis !== getNemesis(before, p.id)) record({ type: 'nemesis', actorId: p.id, targetId: nemesis });
    }
    state.relationships.sort((a, b) => compare(a.from, b.from) || compare(a.to, b.to));
    return { state, facts };
  } catch { return null; }
}

function conditionsPass(
  conditions: Condition[],
  bindings: Record<string, string>,
  state: GameState,
  cast: CastDefinition,
  content: ContentPack,
  partial: boolean,
): boolean {
  return conditions.every(c => {
    const refs = 'role' in c ? [c.role] : 'from' in c ? [c.from, c.to] : [];
    if (partial && refs.some(r => !bindings[r])) return true;
    const p = 'role' in c ? state.players.find(p => p.id === bindings[c.role]) : undefined;
    switch (c.kind) {
      case 'biome': return !!p && c.biomes.includes(p.biome);
      case 'biomeStatus': return !!p && c.statuses.includes(biomeStatus(state, p.biome));
      case 'trait': {
        const hasTrait = cast.players.find(p => p.id === bindings[c.role])?.traits.includes(c.trait) ?? false;
        return hasTrait && !(c.trait === 'agile' && p?.markers['sprained-ankle'] === true);
      }
      case 'item': {
        const minimum = c.minCount ?? 1;
        let count = 0;
        const enough = state.items.some(item => {
          if (item.ownerId !== bindings[c.role] || item.destroyed || (c.definitionId && item.definitionId !== c.definitionId)) return false;
          if (c.tag && !content.items.find(definition => definition.id === item.definitionId)?.tags.includes(c.tag)) return false;
          return ++count >= minimum;
        });
        return enough === (c.exists ?? true);
      }
      case 'relationship': {
        const r = state.relationships.find(r => r.from === bindings[c.from] && r.to === bindings[c.to]) ?? { trust: 0, grudge: 0 };
        return (c.minTrust === undefined || r.trust >= c.minTrust)
          && (c.maxTrust === undefined || r.trust <= c.maxTrust)
          && (c.minGrudge === undefined || r.grudge >= c.minGrudge)
          && (c.maxGrudge === undefined || r.grudge <= c.maxGrudge);
      }
      case 'marker': {
        if (!p) return false;
        const exists = c.marker in p.markers;
        if (exists !== c.exists) return false;
        if (c.value === undefined || !exists) return true;
        const def = content.markers.find(m => m.id === c.marker);
        if (def?.type === 'player' && typeof c.value === 'string' && !bindings[c.value] && partial) return true;
        return p.markers[c.marker] === (def?.type === 'player' ? bindings[String(c.value)] ?? c.value : c.value);
      }
      case 'survivors': {
        const n = state.players.filter(p => p.alive).length;
        return n >= c.min && (c.max === undefined || n <= c.max);
      }
      case 'nemesis': return getNemesis(state, bindings[c.from]) === bindings[c.to];
      case 'groundItem':
        return !!p && state.items.some(i => !i.destroyed && !i.ownerId && i.biome === p.biome && (!c.definitionId || i.definitionId === c.definitionId));
      default: return false;
    }
  });
}

/** Bounded DFS with early condition pruning; first role is the phase's chosen unassigned anchor. */
export function findBindings(
  template: EventTemplate,
  state: GameState,
  cast: CastDefinition,
  content: ContentPack,
  available: string[],
  anchor: string,
  random: RandomSource,
  personalityEnabled = true,
): Record<string, string> | null {
  const ids = [...available].sort(compare);
  // One draw rotates the candidate order, even when the template then fails to bind.
  const offset = ids.length ? random.int(ids.length) : 0;
  const ordered = [...ids.slice(offset), ...ids.slice(0, offset)];
  let visits = 0;
  const firstEffect = template.effects[0];
  const visit = (index: number, bindings: Record<string, string>): Record<string, string> | null => {
    if (++visits > 3000) return null;
    if (index === template.roles.length) {
      const passes = conditionsPass(template.conditions, bindings, state, cast, content, false)
        && (!personalityEnabled || loyaltyAllows(template.effects, bindings, state, cast));
      return passes ? bindings : null;
    }
    const role = template.roles[index];
    for (const id of index === 0 ? [anchor] : ordered) {
      const p = state.players.find(p => p.id === id);
      const definition = cast.players.find(p => p.id === id);
      const lacksItem = role.itemDefinitionId
        && !state.items.some(i => i.ownerId === id && !i.destroyed && i.definitionId === role.itemDefinitionId);
      if (!p?.alive || Object.values(bindings).includes(id) || role.traits?.some(t => !definition?.traits.includes(t)) || lacksItem) continue;
      const curesKnockout = template.effects.some(effect =>
        effect.kind === 'removeMarker' && effect.marker === knockoutMarker && effect.role === role.id);
      if (p.markers[knockoutMarker] !== undefined && !curesKnockout) continue;
      if (role.traits?.includes('agile') && p.markers['sprained-ankle'] === true) continue;
      if (template.scope === 'local' && index && p.biome !== state.players.find(p => p.id === anchor)?.biome) continue;
      if (firstEffect?.kind === 'move' && firstEffect.role === role.id && firstEffect.biome !== 'adjacent'
        && (!content.biomes.find(b => b.id === p.biome)?.adjacent.includes(firstEffect.biome) || !canEnter(state, firstEffect.biome))) continue;
      const next = { ...bindings, [role.id]: id };
      if (!conditionsPass(template.conditions, next, state, cast, content, true)) continue;
      const found = visit(index + 1, next);
      if (found) return found;
    }
    return null;
  };
  return visit(0, {});
}

export function clearPhaseMarkers(state: GameState, content: ContentPack): GameState {
  const next = clone(state);
  for (const p of next.players) {
    for (const m of content.markers) {
      if (m.lifetime === 'phase') delete p.markers[m.id];
    }
  }
  return next;
}
