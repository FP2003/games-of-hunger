import { smallCastGrace } from '../pacing';
import { MAX_GAME_DAYS, livingCount, type GameContext } from '../game-context';

/** Day numbering: the bloodbath is day 0, then each day/night pair shares a day. */
export const dayOfPhase = (phaseIndex: number) => (phaseIndex === 0 ? 0 : Math.ceil(phaseIndex / 2));

/**
 * Decides whether this phase begins the finale, returning the finale's day once entered
 * (and unchanged afterwards). The finale starts on a decisive duel, when a final few
 * remain after real eliminations, or at the game's day limit.
 */
export function decideFinaleDay(game: GameContext, phaseIndex: number, finaleDay: number | null) {
  const day = dayOfPhase(phaseIndex);
  const survivors = livingCount(game);
  const duelGrace = smallCastGrace(game.input.cast.players.length, phaseIndex);
  const finalFew = day >= 4 && survivors <= 4
    && game.events.some(event => event.facts.some(fact => fact.type === 'elimination' && fact.actorId));
  const enters = finaleDay === null && phaseIndex > 0 && ((survivors <= 2 && !duelGrace) || finalFew || day >= MAX_GAME_DAYS);
  return { day, survivors, duelGrace, finaleDay: enters ? day : finaleDay };
}
