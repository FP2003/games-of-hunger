import { knockoutMarker } from '../../domain/knockout';
import { findBindings } from '../mechanics';
import { requestedTravel } from '../travel';
import { weighted } from '../random';
import { stageTemplate, type GameContext, type PhaseRound } from '../game-context';

/**
 * Recovery takes the next assignment, before travel, resupply or another fight.
 * Returns true when at least one knocked-out player was treated this phase.
 */
export function stageKnockoutRecovery(game: GameContext, round: PhaseRound): boolean {
  const { input, events, streams, travelContent } = game;
  let recovered = false;
  for (const patient of game.state.players.filter(p => p.alive && p.markers[knockoutMarker] !== undefined)) {
    if (round.assigned.has(patient.id)) continue;
    // Unsorted on purpose: binding search order follows player order.
    const available = game.state.players.filter(p => p.alive && !round.assigned.has(p.id)).map(p => p.id);
    const travel = requestedTravel(patient.id, game.state, events, round.phase, travelContent);
    const choices = game.knockoutRecovery
      .filter(template => template.phases.includes(round.phase.kind) && (template.travel ?? null) === travel)
      .flatMap(template => {
        const bindings = findBindings(template, game.state, input.cast, input.content, available, patient.id, streams.mechanics, game.personality);
        if (bindings && Object.values(bindings).some(id => requestedTravel(id, game.state, events, round.phase, travelContent) !== travel)) return [];
        return bindings ? [{ value: { template, bindings }, weight: template.weight }] : [];
      });
    if (!choices.length) continue;
    const { template, bindings } = weighted(choices, streams.mechanics);
    if (stageTemplate(game, round, template, bindings)) recovered = true;
  }
  return recovered;
}
