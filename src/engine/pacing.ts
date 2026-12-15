/** Casts this small play a full game: no forced bloodbath death, no instant duel. */
export const SMALL_CAST = 8;

/** Keep the standard 24-player opening profile and give small casts a full opening beat. */
export function openingCasualtyBudget(entrants: number, sampled: number) {
  if (entrants === 2) return 0;
  // Tiny casts may lose nobody in the bloodbath; a few deaths would end the game on Day 1.
  if (entrants <= 5) return Math.min(Math.floor(entrants / 2), Math.round(sampled * entrants / 60));
  const largeCastExtra = Math.max(0, Math.round((entrants - 24) / 8));
  return Math.min(Math.floor(entrants / 2), Math.max(1, Math.round(sampled * entrants / 24) + largeCastExtra));
}

/** Small casts get a day and a night of ordinary scenes before any finale. */
export function smallCastGrace(entrants: number, phaseIndex: number) {
  return entrants <= SMALL_CAST && phaseIndex < 3;
}

/** Multiplier on lethal event weight; the standard 24-player profile is unchanged. */
export function smallCastLethality(entrants: number) {
  return entrants >= SMALL_CAST ? 1 : SMALL_CAST_LETHALITY[entrants] ?? 1;
}
const SMALL_CAST_LETHALITY: Record<number, number> = { 2: 0.6, 3: 0.55, 4: 0.55, 5: 0.7, 6: 0.85, 7: 0.95 };

/** Large default games can narrow the field before the Day 6 deadline. */
export function narrowingChance(entrants: number, survivors: number, day: number) {
  if (entrants <= 24 || day < 3 || survivors <= [0, 0, 0, 12, 8, 5][day]) return 0;
  return Math.min(0.55, (entrants - 24) / 45);
}

/**
 * Survivor-based pressure for Days 4-6, for every cast size and danger level.
 * Danger sets the slope (calmer games are pushed harder); the target field
 * shrinks each day so the finale is entered with a handful of players.
 */
export function endgamePressure(survivors: number, day: number, danger: 'low' | 'normal' | 'high') {
  if (day < 4) return 0;
  const target = [0, 0, 0, 0, 6, 4, 3][Math.min(day, 6)];
  const excess = survivors - target;
  if (excess <= 0) return 0;
  const slope = { low: 0.3, normal: 0.27, high: 0.12 }[danger];
  return Math.min(0.95, slope * excess);
}
