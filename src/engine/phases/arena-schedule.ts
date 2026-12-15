import type { EventTemplate } from '../../domain';
import type { CombatChoice } from '../combat-selection';
import { findBindings } from '../mechanics';
import { arenaTemplate, biomeStatus, chooseArenaWarning } from '../arena';
import { weighted } from '../random';
import { stageTemplate, type GameContext, type PhaseRound } from '../game-context';

const NEXT_ARENA_STAGE = {
  'weather-warning': 'weather-start',
  hazardous: 'weather-end',
  'closure-warning': 'closure-start',
} as const;

/** Advance announced weather and closures one step, then maybe announce a new warning. */
function stageArenaStatusChanges(game: GameContext, round: PhaseRound): void {
  const { input, events, streams } = game;
  for (const region of game.state.arena ?? []) {
    const changed = [...events].reverse().find(e => e.facts.some(f => f.type === 'arena' && f.biome === region.biome));
    if (!changed || changed.phase.index >= round.phaseIndex) continue;
    const next = NEXT_ARENA_STAGE[region.status as keyof typeof NEXT_ARENA_STAGE];
    if (next) stageTemplate(game, round, arenaTemplate(input, region.biome, next));
  }
  stageTemplate(game, round, chooseArenaWarning(input, game.state, events, round.phase, streams.arena));
}

/**
 * One delivery per group. Resident/arrival versions of a bundle share a
 * choice key, so authoring both routes cannot double that bundle's odds.
 */
function dueScheduledGroups(game: GameContext, round: PhaseRound): Map<string, EventTemplate[]> {
  const groups = new Map<string, EventTemplate[]>();
  const due = game.templates.filter(t => t.schedule && t.schedule.day <= round.phase.day && t.phases.includes(round.phase.kind));
  for (const template of due) {
    const group = template.schedule!.group;
    if (game.events.some(e => game.input.content.events.find(t => t.id === e.templateId)?.schedule?.group === group)) continue;
    const entries = groups.get(group) ?? [];
    entries.push(template);
    groups.set(group, entries);
  }
  return groups;
}

/** Shuffled living players free for scheduled scenes (Fisher-Yates on the scheduled stream). */
function shuffledScheduleParticipants(game: GameContext, round: PhaseRound): string[] {
  const available = game.state.players
    .filter(p => p.alive && !round.assigned.has(p.id) && biomeStatus(game.state, p.biome) !== 'evacuating')
    .map(p => p.id)
    .sort();
  for (let i = available.length - 1; i > 0; i--) {
    const j = game.streams.scheduled.int(i + 1);
    [available[i], available[j]] = [available[j], available[i]];
  }
  return available;
}

function bindScheduled(game: GameContext, template: EventTemplate, available: string[], anchor: string) {
  const { state, input } = game;
  return findBindings(template, state, input.cast, input.content, available, anchor, game.streams.scheduled, game.personality);
}

/** Groups without explicit choices keep ID-order precedence: first template that stages wins. */
function deliverFirstFitting(game: GameContext, round: PhaseRound, entries: EventTemplate[], available: string[]): void {
  for (const template of entries) {
    for (const anchor of available) {
      const bindings = bindScheduled(game, template, available, anchor);
      if (!bindings) continue;
      game.onEligible?.(template.id);
      if (stageTemplate(game, round, template, bindings)) return;
    }
  }
}

/** Groups with choice keys pick between alternatives by authored weight. */
function deliverWeightedChoice(game: GameContext, round: PhaseRound, group: string, entries: EventTemplate[], available: string[]): void {
  const choices = new Map<string, EventTemplate[]>();
  for (const template of entries) {
    // Scenes without explicit choices retain their ID-order precedence.
    const key = template.schedule!.choice ?? group;
    const alternatives = choices.get(key) ?? [];
    alternatives.push(template);
    choices.set(key, alternatives);
  }
  const eligible: { value: CombatChoice; weight: number }[] = [];
  for (const alternatives of choices.values()) {
    let candidate: CombatChoice | undefined;
    for (const template of alternatives) {
      for (const anchor of available) {
        const bindings = bindScheduled(game, template, available, anchor);
        if (bindings) {
          game.onEligible?.(template.id);
          candidate = { template, bindings };
          break;
        }
      }
      if (candidate) break;
    }
    if (candidate) eligible.push({ value: candidate, weight: candidate.template.weight });
  }
  while (eligible.length) {
    const selected = weighted(eligible, game.streams.scheduled);
    if (stageTemplate(game, round, selected.template, selected.bindings)) break;
    eligible.splice(eligible.findIndex(entry => entry.value === selected), 1);
  }
}

function stageScheduledGroups(game: GameContext, round: PhaseRound): void {
  for (const [group, entries] of dueScheduledGroups(game, round)) {
    const available = shuffledScheduleParticipants(game, round);
    if (entries.some(template => template.schedule!.choice)) deliverWeightedChoice(game, round, group, entries, available);
    else deliverFirstFitting(game, round, entries, available);
  }
}

/** Arena status transitions, warnings and scheduled scenes that precede ordinary assignments (non-finale only). */
export function stageArenaAndSchedule(game: GameContext, round: PhaseRound): void {
  stageArenaStatusChanges(game, round);
  stageScheduledGroups(game, round);
}
