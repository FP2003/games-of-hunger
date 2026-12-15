import { RunRecordSchema, RunInputSchema, ENGINE_VERSION, type RunInput, type RunRecord, type NarrativeAdapter, type Phase } from '../domain';
import { clearPhaseMarkers } from './mechanics';
import { computeAwards } from './awards';
import { arenaTemplate } from './arena';
import { createGameContext, stageTemplate, livingCount, type GameContext, type PhaseRound } from './game-context';
import { decideFinaleDay } from './phases/finale';
import { stageOpening } from './phases/opening';
import { stageKnockoutRecovery } from './phases/recovery';
import { stageArenaAndSchedule } from './phases/arena-schedule';
import { runAssignments } from './phases/assignment';
export { createRandom } from './random';
export { initialState, applyEffects, findBindings, getNemesis, getAlliances } from './mechanics';
export { computeAwards } from './awards';
export { eventWeight } from './weight';
export { MAX_GAME_DAYS, MAX_CONFESSIONALS_PER_ROUND } from './game-context';

export function generateRun(rawInput: RunInput, narrative: NarrativeAdapter, onEligible?: (templateId: string) => void): RunRecord {
  return simulate(RunInputSchema.parse(rawInput), narrative, false, onEligible) as RunRecord;
}

/** Analytics only: validate fixed content/settings once, retain the same simulation,
 * narrator and random streams, omit record hashing and final replay validation.
 * Each varying cast/seed is validated before use. Never returns an exportable replay. */
export function createOutcomeSimulator(rawInput: RunInput, narrative: NarrativeAdapter) {
  const fixed = RunInputSchema.parse(rawInput);
  return (cast: RunInput['cast'], seed: string): string => {
    const varying = RunInputSchema.pick({ cast: true, settings: true }).parse({ cast, settings: { ...fixed.settings, seed } });
    return simulate({ ...fixed, ...varying }, narrative, true) as string;
  };
}

/** Evacuated regions with nobody left in them are sealed at the end of the phase. */
function closeEmptyEvacuatedRegions(game: GameContext, round: PhaseRound): void {
  for (const region of game.state.arena ?? []) {
    if (region.status === 'evacuating' && !game.state.players.some(p => p.alive && p.biome === region.biome)) {
      stageTemplate(game, round, arenaTemplate(game.input, region.biome, 'close'));
    }
  }
}

/**
 * One phase of play: opening contests, knockout recovery, arena/scheduled scenes, then the
 * ordinary assignment loop. A finale bout that only recovered a knocked-out player ends early,
 * so the next bout starts with fresh assignments.
 */
function playPhase(game: GameContext, round: PhaseRound): void {
  stageOpening(game, round);
  const recovered = stageKnockoutRecovery(game, round);
  // Give the recovered player a fresh assignment before the next decisive bout.
  if (round.finale && recovered) return;
  if (!round.finale) stageArenaAndSchedule(game, round);
  runAssignments(game, round);
  closeEmptyEvacuatedRegions(game, round);
}

function finishRun(game: GameContext): RunRecord {
  const { input, events, placements } = game;
  const winnerId = game.state.players.find(p => p.alive)!.id;
  placements.push({ playerId: winnerId, rank: 1, eventSequence: null });
  placements.sort((a, b) => a.rank - b.rank || (a.playerId < b.playerId ? -1 : 1));
  const name = (playerId: string) => input.cast.players.find(p => p.id === playerId)!.name;
  const duration = events.at(-1)!.phase.day;
  const run: RunRecord = {
    id: game.runId,
    engineVersion: ENGINE_VERSION,
    input,
    initialState: game.initial,
    events,
    winnerId,
    placements,
    awards: computeAwards(events, input),
    recap: [
      `${name(winnerId)} outlasted ${input.cast.players.length - 1} other players.`,
      duration === 0 ? 'The game was decided during the bloodbath.' : `The game was decided on Day ${duration}.`,
      `${events.length} events unfolded across ${new Set(events.map(e => e.biome)).size} biomes.`,
      ...events.filter(e => e.facts.some(f => f.type === 'betrayal' || f.type === 'revenge' || f.type === 'curse')).slice(-5).map(e => e.text),
    ],
  };
  return RunRecordSchema.parse(run);
}

function simulate(input: RunInput, narrative: NarrativeAdapter, outcomeOnly: boolean, onEligible?: (templateId: string) => void): RunRecord | string {
  const game = createGameContext(input, narrative, outcomeOnly, onEligible);
  let finaleDay: number | null = null;
  for (let phaseIndex = 0; livingCount(game) > 1; phaseIndex++) {
    const entry = decideFinaleDay(game, phaseIndex, finaleDay);
    finaleDay = entry.finaleDay;
    const finale = finaleDay !== null;
    // Separate finale bouts retain distinct assignment rounds within the same day.
    const phase: Phase = {
      kind: phaseIndex === 0 ? 'opening' : finale ? 'finale' : phaseIndex % 2 ? 'day' : 'night',
      index: phaseIndex,
      day: finaleDay ?? entry.day,
    };
    game.state = clearPhaseMarkers(game.state, input.content);
    const round: PhaseRound = {
      phase, phaseIndex, survivors: entry.survivors, finale, duelGrace: entry.duelGrace, assigned: new Set(), usedSpeakers: [],
    };
    playPhase(game, round);
  }
  if (outcomeOnly) return game.state.players.find(p => p.alive)!.id;
  return finishRun(game);
}
