import type { EventTemplate } from '../../domain';
import { createRandom, weighted } from '../random';
import { findBindings } from '../mechanics';
import { openingCasualtyBudget } from '../pacing';
import { eventWeight } from '../weight';
import { livingCount, stageTemplate, unassignedIds, type GameContext, type PhaseRound } from '../game-context';

/** True for templates that hand out a weapon item. */
export function createsWeapon(game: GameContext, template: EventTemplate): boolean {
  return template.effects.some(e =>
    e.kind === 'createItem' && game.input.content.items.some(i => i.id === e.definitionId && i.tags.includes('weapon')));
}

function weightedOpeningCandidates(
  game: GameContext, round: PhaseRound, pool: EventTemplate[], available: string[], anchorFor: () => string, random: ReturnType<typeof createRandom>,
) {
  const { state, input } = game;
  return pool.flatMap(template => {
    const bindings = findBindings(template, state, input.cast, input.content, available, anchorFor(), random, game.personality);
    if (bindings) game.onEligible?.(template.id);
    return bindings ? [{ value: { template, bindings }, weight: eventWeight(template, bindings, state, input, round.phase) }] : [];
  });
}

/**
 * Opening casualty pressure is sampled independently from template count.
 * Each contest still consumes distinct living participants' assignments.
 */
function stageOpeningContests(game: GameContext, round: PhaseRound): void {
  const seed = game.input.settings.seed;
  const openingRandom = createRandom(`${seed}:opening`);
  const desired = weighted([5, 18, 30, 28, 13, 5, 1].map((weight, i) => ({ value: i + 3, weight })), openingRandom);
  const budget = openingCasualtyBudget(round.survivors, desired);
  const lethal = game.templates.filter(t => t.phases.includes('opening') && t.effects.some(e => e.kind === 'eliminate' && e.credit));
  for (let death = 0; death < budget && lethal.length; death++) {
    const available = unassignedIds(game, round);
    // The anchor is drawn once per template, in template order, exactly as bindings are searched.
    const candidates = weightedOpeningCandidates(game, round, lethal, available, () => openingRandom.pick(available), openingRandom);
    if (!candidates.length) break;
    const selected = weighted(candidates, openingRandom);
    stageTemplate(game, round, selected.template, selected.bindings);
  }
}

/**
 * Modest opening equipment pool: five recipients on average for 24 players.
 * Pickups use real assignments after lethal contests, before remaining exits.
 */
function stageOpeningWeapons(game: GameContext, round: PhaseRound): void {
  const weaponRandom = createRandom(`${game.input.settings.seed}:opening-weapons`);
  const target = Math.round(weighted([{ value: 4, weight: 1 }, { value: 5, weight: 2 }, { value: 6, weight: 1 }], weaponRandom) * round.survivors / 24);
  const weaponPickups = game.templates.filter(t => t.phases.includes('opening') && t.roles.length === 1 && createsWeapon(game, t));
  const used = new Set<string>();
  for (let pickup = 0; pickup < target && livingCount(game) > 1; pickup++) {
    const available = unassignedIds(game, round);
    if (!available.length) break;
    const anchor = weaponRandom.pick(available);
    const candidates = weightedOpeningCandidates(game, round, weaponPickups, available, () => anchor, weaponRandom);
    if (!candidates.length) break;
    const fresh = candidates.filter(c => !used.has(c.value.template.id));
    const selected = weighted(fresh.length ? fresh : candidates, weaponRandom);
    if (stageTemplate(game, round, selected.template, selected.bindings)) used.add(selected.template.id);
  }
}

/** Bloodbath contests and weapon pickups, staged before ordinary assignments (`engine.openingBudget`). */
export function stageOpening(game: GameContext, round: PhaseRound): void {
  if (round.phase.kind !== 'opening' || !game.engine.openingBudget) return;
  stageOpeningContests(game, round);
  stageOpeningWeapons(game, round);
}
