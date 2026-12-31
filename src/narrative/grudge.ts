import type { EventNarrativeInput, EventFact } from '../domain';
import { grudgeWording } from '../content/grudge-wording';

type GrudgeFact = Pick<EventFact, 'type' | 'actorId' | 'targetId' | 'allyId'>;
const allLines: readonly string[] = Object.values(grudgeWording).flat();

/**
 * One line per Grudge player who lost an ally in this event. The pool follows the
 * circumstances, and a line is not reused in a game while a fresh one remains.
 * Draws exactly one random value per reaction.
 */
export function grudgeReactions(input: EventNarrativeInput): string[] {
  const name = (id: string | undefined) => input.cast.players.find(player => player.id === id)?.name;
  const fill = (line: string, fact: GrudgeFact) => line
    .replaceAll('{ally}', name(fact.allyId)!).replaceAll('{griever}', name(fact.actorId)!).replaceAll('{killer}', name(fact.targetId)!);
  const complete = (fact: GrudgeFact) => fact.type === 'grudge' && !!name(fact.allyId) && !!name(fact.actorId) && !!name(fact.targetId);
  const earlier = (input.history ?? []).flatMap(event => event.facts.filter(complete).map(fact => ({ fact, text: event.text ?? '' })));
  const spoken = new Map(allLines.map(line => [line, earlier.filter(({ fact, text }) => text.includes(fill(line, fact))).length]));

  return input.facts.filter(complete).map(fact => {
    const losses = earlier.filter(entry => entry.fact.actorId === fact.actorId);
    const trust = input.before.relationships.find(edge => edge.from === fact.actorId && edge.to === fact.targetId)?.trust ?? 0;
    const pool: readonly string[] = losses.some(entry => entry.fact.targetId === fact.targetId) ? grudgeWording.again
      : trust >= 40 ? grudgeWording.turned
      : losses.length >= 2 ? grudgeWording.brief
      : input.cast.players.find(player => player.id === fact.actorId)?.traits.includes('love-hate') ? grudgeWording.adored
      : grudgeWording.plain;
    const uses = (line: string) => spoken.get(line)!;
    // An exhausted pool borrows from the brief lines, which suit any loss.
    const options = pool.some(line => !uses(line)) ? pool : [...pool, ...grudgeWording.brief];
    const least = Math.min(...options.map(uses));
    const line = input.random.pick(options.filter(option => uses(option) === least));
    spoken.set(line, uses(line) + 1);
    return fill(line, fact);
  });
}
