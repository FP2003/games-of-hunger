import type { EventTemplate } from '../../domain';
import { createRandom, weighted } from '../random';
import { combatRecord } from '../combat';
import { chooseCombatMethod, chooseCombatSituation, preferUnusedCombatChoices, varyFinaleWeapon, type CombatChoice } from '../combat-selection';
import { applyEffects, findBindings } from '../mechanics';
import { arenaTemplate, biomeStatus, evacuationDeathChance } from '../arena';
import { requestedTravel } from '../travel';
import { isSponsorGift, MAX_SPONSOR_GIFTS, SPONSOR_GIFT_CHANCE } from '../sponsors';
import { endgamePressure, narrowingChance } from '../pacing';
import { eventWeight } from '../weight';
import { cooldownKey, livingCount, recordEvent, stageTemplate, unassignedIds, type Candidate, type GameContext, type PhaseRound } from '../game-context';

type WeightedCandidate = { value: Omit<Candidate, 'result'>; weight: number };

/** One ordinary assignment: the anchor player, their travel plan and the candidate list being searched. */
interface Assignment {
  game: GameContext;
  round: PhaseRound;
  available: string[];
  plans: Map<string, ReturnType<typeof requestedTravel>>;
  anchor: string;
  sequence: number;
  travel: ReturnType<typeof requestedTravel>;
  /** Lethal outcomes preferred (pacing pressure). */
  narrow: boolean;
  allowMultikill: boolean;
  candidates: WeightedCandidate[];
}

const WEAPON_METHODS = ['held-weapon', 'explosive'];

const fallback = (finale: boolean): EventTemplate => ({
  id: finale ? 'fallback:boundary' : 'fallback:watch',
  category: finale ? 'finale' : 'survival',
  phases: finale ? ['finale'] : ['opening', 'day', 'night'],
  tones: ['mixed'],
  scope: 'global',
  roles: [{ id: 'actor' }],
  conditions: [],
  weight: 1,
  cooldown: 0,
  variants: finale
    ? ['The outer fence slides inward through {biome}. {actor.name} tries to squeeze past a maintenance post but becomes trapped between two steel panels. The closing fence crushes {actor.object}, causing fatal injuries.']
    : ['{actor.name} crouches beside a trail marker in {biome}, listening for footsteps before choosing which path to take.'],
  effects: finale ? [{ kind: 'eliminate', role: 'actor' }] : [],
});

/** Stable per-choice random stream for effect resolution, independent of search order. */
function applyChosen(game: GameContext, sequence: number, template: EventTemplate, bindings: Record<string, string>) {
  const effectRandom = createRandom(`${game.input.settings.seed}:effects:${sequence}:${template.id}:${Object.values(bindings).join('|')}`);
  return applyEffects(game.state, template.effects, bindings, game.input.content, effectRandom, sequence, game.events, game.input);
}

function addCandidate(a: Assignment, template: EventTemplate, candidateAnchor = a.anchor): void {
  const { game, round } = a;
  const { state, input } = game;
  // The opening equipment pool already assigned its limited weapon pickups.
  if (round.phase.kind === 'opening' && game.engine.openingBudget && template.effects.some(e =>
    e.kind === 'createItem' && input.content.items.some(i => i.id === e.definitionId && i.tags.includes('weapon')))) return;
  // Solo departures obey the same residence/weather gate as parties.
  if (template.travel && a.plans.get(candidateAnchor) !== template.travel) return;
  if (!game.personality && (template.roles.some(r => r.traits?.length) || template.conditions.some(c => c.kind === 'trait'))) return;
  const party = template.travel && template.roles.length > 1;
  const participants = party ? a.available.filter(id => a.plans.get(id) === template.travel) : a.available;
  const bindings = findBindings(template, state, input.cast, input.content, participants, candidateAnchor, game.streams.mechanics, game.personality);
  if (!bindings) return;
  game.onEligible?.(template.id);
  a.candidates.push({ value: { template, bindings }, weight: eventWeight(template, bindings, state, input, round.phase) });
}

/** Pool eligible for this pick: departures prefer the largest party; pacing pressure keeps lethal outcomes. */
function selectionPool(a: Assignment): WeightedCandidate[] {
  const { candidates, travel, narrow } = a;
  const largest = travel ? Math.max(...candidates.map(candidate => candidate.value.template.roles.length)) : 1;
  let pool = travel ? candidates.filter(candidate => candidate.value.template.roles.length === largest) : candidates;
  if (narrow) {
    const decisive = new Set(pool.filter(candidate => candidate.value.template.effects.some(effect => effect.kind === 'eliminate')));
    // Keep the escape alongside the lethal outcome of authored story fights.
    if (decisive.size) pool = pool.filter(candidate => decisive.has(candidate) || candidate.value.template.combat?.useAuthoredWeight);
  }
  return pool;
}

/** Combat method/situation variety on top of the weighted pick (draw order matters here). */
function refineCombatChoice(a: Assignment, pool: WeightedCandidate[], initial: CombatChoice): CombatChoice {
  const { game, round, travel } = a;
  const { input, events, streams } = game;
  const varied = game.engine.combatSelection === 'varied';
  let selected = initial;
  const usesAuthoredWeight = selected.template.combat?.useAuthoredWeight;
  if (varied && !travel && !usesAuthoredWeight && combatRecord(selected.template, selected.bindings, game.state, game.state, input.content)) {
    selected = chooseCombatMethod(
      pool, events, streams.mechanics, input.cast.players.length, game.wordingUses,
      game.combatSituationUses, game.combatSituationOpportunities, round.finale,
    ) ?? selected;
  }
  if (!travel && !usesAuthoredWeight && !WEAPON_METHODS.includes(selected.template.combat?.method ?? '')) {
    const { template, bindings } = selected;
    const preview = combatRecord(template, bindings, game.state, game.state, input.content);
    // Prefer a usable held weapon when an armed tribute actually attacks.
    // Quiet inventory, survival and social assignments keep their normal odds.
    if (preview?.armed && streams.mechanics.next() < 0.95) {
      const weaponAttacks = pool.filter(c => c.value.template.combat && !c.value.template.combat.useAuthoredWeight
        && WEAPON_METHODS.includes(c.value.template.combat.method)
        && c.value.bindings[c.value.template.combat.attacker] === preview.attackerId);
      if (weaponAttacks.length) {
        const attack = varied
          ? chooseCombatSituation(weaponAttacks, streams.mechanics, game.combatSituationUses, game.wordingUses, { opportunities: game.combatSituationOpportunities })
          : weighted(preferUnusedCombatChoices(weaponAttacks, game.wordingUses), streams.mechanics);
        selected = { ...attack, offeredSituations: selected.offeredSituations };
      }
    }
  }
  if (round.finale && !travel && !usesAuthoredWeight && varied) {
    selected = varyFinaleWeapon(selected, pool, events, streams.mechanics, game.combatSituationUses, game.combatSituationOpportunities);
  }
  return selected;
}

/** Weighted pick among current candidates; drops any pick whose effects turn out illegal and re-samples. */
function chooseValid(a: Assignment): Candidate | null {
  const { game } = a;
  while (a.candidates.length) {
    const pool = selectionPool(a);
    const selected = refineCombatChoice(a, pool, weighted(pool, game.streams.mechanics));
    const result = applyChosen(game, a.sequence, selected.template, selected.bindings);
    if (result) return { ...selected, result };
    // Removing an invalid transaction and sampling again retains weighted
    // selection among valid choices, without cloning every possible state.
    a.candidates = a.candidates.filter(candidate => candidate.value.template !== selected.template || candidate.value.bindings !== selected.bindings);
  }
  return null;
}

/**
 * Gifts replace an ordinary assignment. A separate roll keeps the odds
 * independent of the number and weights of ordinary content templates.
 * Required departures retain priority, and the chance is never retried
 * when encounter cooldowns relax.
 */
function trySponsorGift(a: Assignment): Candidate | null {
  const { game, round } = a;
  if (round.finale || (round.phase.kind !== 'day' && round.phase.kind !== 'night') || game.sponsorGifts >= MAX_SPONSOR_GIFTS) return null;
  const gifts = game.templates.filter(t => isSponsorGift(t) && t.phases.includes(round.phase.kind)
    && (game.lastUsed[t.id] === undefined || round.phaseIndex - game.lastUsed[t.id] > t.cooldown));
  if (!gifts.length || !(game.streams.sponsors.next() < SPONSOR_GIFT_CHANCE)) return null;
  a.candidates = [];
  for (const gift of gifts) addCandidate(a, gift);
  if (!a.candidates.length) return null;
  const { template, bindings } = weighted(a.candidates, game.streams.sponsors);
  const result = applyChosen(game, a.sequence, template, bindings);
  return result ? { template, bindings, result } : null;
}

/** Relax recent-template suppression, then cooldown, never hard eligibility. */
function searchOrdinary(a: Assignment): Candidate | null {
  const { game, round } = a;
  const { events, lastUsed } = game;
  const { finale, duelGrace, phaseIndex } = round;
  let chosen: Candidate | null = null;
  for (let relaxation = 0; relaxation < 3 && !chosen; relaxation++) {
    a.candidates = [];
    for (const template of game.templates) {
      if (round.phase.kind === 'opening' && game.engine.openingBudget && template.effects.some(e => e.kind === 'eliminate')) continue;
      if (duelGrace && livingCount(game) <= 2 && template.effects.some(e => e.kind === 'eliminate')) continue;
      if (isSponsorGift(template) || template.schedule || template.arena || template.category === 'announcement'
        || !template.phases.includes(round.phase.kind) || (finale && !template.effects.some(e => e.kind === 'eliminate'))) continue;
      if (template.rare && !a.allowMultikill) continue;
      if (!game.personality && (template.roles.some(r => r.traits?.length) || template.conditions.some(c => c.kind === 'trait'))) continue;
      const key = cooldownKey(template);
      if (template.travel !== a.travel && relaxation < 2 && lastUsed[key] !== undefined && phaseIndex - lastUsed[key] <= template.cooldown) continue;
      if (template.travel !== a.travel && relaxation === 0
        && events.slice(-3).some(e => (game.cooldownKeys.get(e.templateId) ?? e.templateId) === key)) continue;
      addCandidate(a, template);
    }
    chosen = chooseValid(a);
  }
  return chosen;
}

/** A Loyal anchor can be unable to attack even when their opponent can take the role. */
function searchFinaleAlternates(a: Assignment): Candidate | null {
  const { game } = a;
  const alternatives = game.templates.filter(template => template.phases.includes('finale') && !template.schedule && !template.arena
    && template.category !== 'announcement' && (!template.rare || a.allowMultikill) && template.effects.some(effect => effect.kind === 'eliminate'));
  for (const alternate of a.available.filter(id => id !== a.anchor)) {
    a.candidates = [];
    for (const template of alternatives) addCandidate(a, template, alternate);
    const chosen = chooseValid(a);
    if (chosen) return chosen;
  }
  return null;
}

function fallbackCandidate(a: Assignment): Candidate {
  const { game, round } = a;
  const template = fallback(round.finale);
  const bindings = { actor: a.anchor };
  const result = applyEffects(game.state, template.effects, bindings, game.input.content, game.streams.mechanics, a.sequence, game.events, game.input)!;
  return { template, bindings, result };
}

/** Picks the anchor player and the shared planning values for one assignment. */
function planAssignment(game: GameContext, round: PhaseRound, available: string[]): Assignment {
  const { input, events, streams } = game;
  const plans = new Map(available.map(id => [id, requestedTravel(id, game.state, events, round.phase, game.travelContent)]));
  const urgent = available.filter(id => ['warning', 'weather'].includes(plans.get(id) ?? ''));
  const overdue = available.filter(id => plans.get(id) === 'roam');
  const anchor = streams.mechanics.pick(urgent.length ? urgent : overdue.length ? overdue : available);
  const travel = plans.get(anchor) ?? null;
  const pressure = !round.finale && !travel && game.engine.pacingPressure
    ? Math.max(
      narrowingChance(input.cast.players.length, livingCount(game), round.phase.day),
      endgamePressure(livingCount(game), round.phase.day, input.settings.danger),
    )
    : 0;
  const narrow = pressure > 0 && streams.pacing.next() < pressure;
  const allowMultikill = round.phase.day >= 2
    && !events.some(e => e.effects.filter(f => f.kind === 'eliminate').length > 1)
    && streams.arena.next() < 0.06;
  return { game, round, available, plans, anchor, sequence: events.length, travel, narrow, allowMultikill, candidates: [] };
}

/**
 * Evacuation takes the resident's ordinary assignment, before encounters
 * can involve them again. Its outcome follows the earlier public warning.
 * Returns 'break' to end the phase, 'next' to start a new assignment, or 'none' to proceed.
 */
function resolveEvacuation(game: GameContext, round: PhaseRound, available: string[]): 'break' | 'next' | 'none' {
  const { input, streams } = game;
  const evacuating = available.find(id => biomeStatus(game.state, game.state.players.find(p => p.id === id)!.biome) === 'evacuating');
  if (!evacuating) return 'none';
  const resident = game.state.players.find(p => p.id === evacuating)!;
  const dies = livingCount(game) > 2 && streams.arena.next() < evacuationDeathChance(input, game.state, evacuating);
  if (!stageTemplate(game, round, arenaTemplate(input, resident.biome, dies ? 'casualty' : 'escape'), { actor: evacuating })) return 'none';
  const nobodyElseEvacuating = !game.state.players.some(p => p.alive && !round.assigned.has(p.id) && biomeStatus(game.state, p.biome) === 'evacuating');
  return livingCount(game) <= 2 && nobodyElseEvacuating ? 'break' : 'next';
}

/** The ordinary assignment loop: one event per unassigned living player until the phase ends. */
export function runAssignments(game: GameContext, round: PhaseRound): void {
  while (livingCount(game) > 1) {
    const available = unassignedIds(game, round);
    if (!available.length) break;
    const evacuation = resolveEvacuation(game, round, available);
    if (evacuation === 'break') break;
    if (evacuation === 'next') continue;

    const a = planAssignment(game, round, available);
    // A required departure does not need to stage hundreds of unrelated
    // encounters first. If every legal departure fails, use the usual search.
    if (a.travel) {
      for (const template of game.travelContent.events) {
        if (template.travel === a.travel && template.phases.includes(round.phase.kind) && (!template.rare || a.allowMultikill)) addCandidate(a, template);
      }
    }
    let chosen = chooseValid(a);
    if (!chosen) chosen = trySponsorGift(a);
    if (!chosen) chosen = searchOrdinary(a);
    if (!chosen && round.finale && game.engine.finaleAlternates) chosen = searchFinaleAlternates(a);
    recordEvent(game, round, chosen ?? fallbackCandidate(a));
    const pendingEvacuation = game.state.players.some(p => p.alive && !round.assigned.has(p.id) && biomeStatus(game.state, p.biome) === 'evacuating');
    if (round.finale || (livingCount(game) <= 2 && !pendingEvacuation && !round.duelGrace)) break;
  }
}
