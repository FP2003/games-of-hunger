import type { RunInput, NarrativeAdapter, EventTemplate, EventRecord, Phase, GameState, RandomSource, Placement } from '../domain';
import { canonicalRunId } from '../domain';
import { createRandom } from './random';
import { arenaLayout } from './routes';
import { combatRecord } from './combat';
import type { CombatChoice } from './combat-selection';
import { combatSituationKey } from '../domain/situations';
import { knockoutChain } from '../domain/knockout';
import { initialState, applyEffects } from './mechanics';
import { siteRevisit } from './site-memory';
import { createLoreTracker } from './lore';
import { isSponsorGift } from './sponsors';
import { resolveEngineSettings, type ResolvedEngineSettings } from './settings';

export const MAX_GAME_DAYS = 6;
export const MAX_CONFESSIONALS_PER_ROUND = 4;
const CONFESSIONAL_CHANCE = 0.3;

export const cooldownKey = (template: EventTemplate) => template.cooldownGroup ?? template.id;

/** A chosen template with its bindings and its already-applied effect result. */
export type Candidate = CombatChoice & { result: NonNullable<ReturnType<typeof applyEffects>> };

/** Independent named random streams. Each stream's draw order is part of replay compatibility. */
export interface GameStreams {
  mechanics: RandomSource;
  wording: RandomSource;
  confessionals: RandomSource;
  arena: RandomSource;
  scheduled: RandomSource;
  sponsors: RandomSource;
  pacing: RandomSource;
  loreWording: RandomSource;
}

/**
 * Everything one simulated game mutates over its lifetime: streams, counters, history and
 * the live `state`. Phase helpers receive this object and read `game.state` at call time,
 * because recording an event replaces it.
 */
export interface GameContext {
  input: RunInput;
  narrative: NarrativeAdapter;
  onEligible?: (templateId: string) => void;
  engine: ResolvedEngineSettings;
  personality: boolean;
  runId: string;
  streams: GameStreams;
  state: GameState;
  initial: GameState;
  events: EventRecord[];
  placements: Placement[];
  templates: EventTemplate[];
  cooldownKeys: Map<string, string>;
  travelContent: { events: EventTemplate[] };
  knockoutRecovery: EventTemplate[];
  lastUsed: Record<string, number>;
  lastConfessional: Record<string, number>;
  lastEventWording: Record<string, string>;
  lastInterviewWording: Record<string, string>;
  wordingUses: Record<string, number>;
  combatSituationUses: Map<string, number>;
  combatSituationOpportunities: Map<string, number>;
  usedInterviewTexts: Set<string>;
  usedInterviewIdeas: Set<string>;
  historicalCallback: ReturnType<typeof createLoreTracker>;
  sponsorGifts: number;
}

/** State scoped to one phase (bloodbath, day, night or finale round). */
export interface PhaseRound {
  phase: Phase;
  phaseIndex: number;
  survivors: number;
  finale: boolean;
  duelGrace: boolean;
  assigned: Set<string>;
  usedSpeakers: string[];
}

export function createGameContext(
  input: RunInput, narrative: NarrativeAdapter, outcomeOnly: boolean, onEligible?: (templateId: string) => void,
): GameContext {
  if (input.content.arenaRoutes === 'seeded') input.content = { ...input.content, biomes: arenaLayout(input.content, input.settings.seed) };
  if (!input.settings.loreCarryover) input.lore = { ...input.lore, facts: [] };
  if (!input.settings.grudgeCarryover) delete input.lore.rivalryEvidence;
  const seed = input.settings.seed;
  const runId = outcomeOnly ? '' : canonicalRunId(input);
  // Stream creation order is irrelevant (each is seeded independently), but names are stable.
  const streams: GameStreams = {
    mechanics: createRandom(`${seed}:mechanics`),
    wording: createRandom(`${seed}:wording`),
    confessionals: createRandom(`${seed}:confessionals`),
    arena: createRandom(`${seed}:arena`),
    scheduled: createRandom(`${seed}:scheduled`),
    sponsors: createRandom(`${seed}:sponsors`),
    pacing: createRandom(`${seed}:pacing`),
    loreWording: createRandom(`${seed}:lore-wording`),
  };
  const state = initialState(input);
  const templates = [...input.content.events].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return {
    input,
    narrative,
    onEligible,
    engine: resolveEngineSettings(input.content),
    personality: input.settings.personality !== 'off',
    runId,
    streams,
    state,
    initial: structuredClone(state),
    events: [],
    placements: [],
    templates,
    cooldownKeys: new Map(templates.map(template => [template.id, cooldownKey(template)])),
    travelContent: { events: templates.filter(template => template.travel) },
    knockoutRecovery: templates.filter(template => template.chain?.id === knockoutChain && template.chain.step === 2),
    lastUsed: {},
    lastConfessional: {},
    lastEventWording: {},
    lastInterviewWording: {},
    wordingUses: Object.create(null),
    combatSituationUses: new Map(),
    combatSituationOpportunities: new Map(),
    usedInterviewTexts: new Set(),
    usedInterviewIdeas: new Set(),
    historicalCallback: createLoreTracker(),
    sponsorGifts: 0,
  };
}

/** The template the narrator renders: restricted to the variants of the chosen combat method or situation. */
function spokenTemplateFor(template: EventTemplate, preferredMethod: Candidate['preferredMethod'], preferredVariants: number[] | undefined): EventTemplate {
  // Keep the original template for recorded variant indices and replay checks.
  // Only wording selection is restricted to the chosen authored method.
  const methodIndices = preferredVariants ?? (preferredMethod && template.combat?.variantMethods
    ? template.variants.flatMap((_, index) => template.combat!.variantMethods![index] === preferredMethod ? [index] : [])
    : []);
  if (!methodIndices.length) return template;
  return {
    ...template,
    variants: methodIndices.map(index => template.variants[index]),
    variantSituations: template.variantSituations && methodIndices.map(index => template.variantSituations![index]),
    ...(template.combat?.variantMethods && {
      combat: { ...template.combat, variantMethods: methodIndices.map(index => template.combat!.variantMethods![index]) },
    }),
  };
}

/** Commit a chosen template: advance the state, narrate it, maybe add an interview, and log bookkeeping. */
export function recordEvent(game: GameContext, round: PhaseRound, candidate: Candidate): void {
  const { input, events, streams } = game;
  const { template, bindings, result, preferredMethod, preferredVariants, offeredSituations } = candidate;
  const { phase, usedSpeakers } = round;
  game.onEligible?.(template.id);
  if (isSponsorGift(template)) game.sponsorGifts++;
  const sequence = events.length;
  const anchor = Object.values(bindings)[0];
  const before = game.state;
  game.state = result.state;
  const state = game.state;
  if (!result.facts.length && anchor) {
    result.facts.push({ type: 'survival', actorId: anchor, biome: state.players.find(p => p.id === anchor)!.biome });
  }
  const anonymousAttack = template.combat?.anonymousAttacker;
  const historical = anonymousAttack ? null : game.historicalCallback(input, template, bindings, result.facts, state, phase, sequence);
  if (historical) result.facts.push(historical);
  const biome = template.arena?.biome ?? state.players.find(p => p.id === anchor)!.biome;
  const revisit = siteRevisit(template, result.facts, biome, events, input.content);
  if (revisit) result.facts.push(revisit);
  const narrativeInput = {
    template, bindings, cast: input.cast, content: input.content, before, after: state, facts: result.facts, phase, sequence,
    random: streams.wording, loreRandom: streams.loreWording, lore: input.lore,
    previousWording: game.lastEventWording[template.id], wordingUses: { ...game.wordingUses }, history: events,
    personalityEnabled: game.personality,
    // Narration-only memory of earlier seasons. Scene selection never sees it.
    priorWordingUses: input.narration?.wordings, priorConfessionals: input.narration?.confessionals,
  };
  const rendered = game.narrative.renderEvent({ ...narrativeInput, template: spokenTemplateFor(template, preferredMethod, preferredVariants) });
  // Finale eliminations always get a chance to be answered. The roll is still drawn so the stream stays aligned.
  const finaleElimination = phase.kind === 'finale' && result.facts.some(fact => fact.type === 'elimination');
  const selection = anchor && !anonymousAttack && usedSpeakers.length < MAX_CONFESSIONALS_PER_ROUND && (streams.confessionals.next() < CONFESSIONAL_CHANCE || finaleElimination)
    ? game.narrative.selectConfessional({
      ...narrativeInput,
      random: streams.confessionals,
      usedThisPhase: [...usedSpeakers],
      lastUsed: { ...game.lastConfessional },
      lastWording: { ...game.lastInterviewWording },
      usedTexts: [...game.usedInterviewTexts],
      usedIdeas: [...game.usedInterviewIdeas],
    })
    : null;
  const variantIndex = rendered.wording === undefined ? undefined : template.variants.indexOf(rendered.wording);
  for (const key of offeredSituations ?? []) {
    game.combatSituationOpportunities.set(key, (game.combatSituationOpportunities.get(key) ?? 0) + 1);
  }
  if (template.combat && variantIndex !== undefined && variantIndex >= 0) {
    const key = combatSituationKey(template, variantIndex);
    game.combatSituationUses.set(key, (game.combatSituationUses.get(key) ?? 0) + 1);
  }
  if (rendered.wording !== undefined) {
    game.lastEventWording[template.id] = rendered.wording;
    game.wordingUses[rendered.wording] = (game.wordingUses[rendered.wording] ?? 0) + 1;
    const situation = variantIndex === undefined ? undefined : template.variantSituations?.[variantIndex];
    if (situation) {
      const key = `situation:${situation}`;
      game.wordingUses[key] = (game.wordingUses[key] ?? 0) + 1;
    }
  }
  const confessional = selection ? (({ wording: _wording, idea: _idea, ...saved }) => saved)(selection) : null;
  const speakerNow = confessional && state.players.find(p => p.id === confessional.speakerId);
  const speakerBefore = confessional && before.players.find(p => p.id === confessional.speakerId);
  const validConfessional = confessional && !usedSpeakers.includes(confessional.speakerId)
    && (speakerNow?.alive || (confessional.exit && speakerBefore?.alive && !speakerNow?.alive))
    ? confessional
    : null;
  if (validConfessional) {
    usedSpeakers.push(validConfessional.speakerId);
    game.usedInterviewTexts.add(validConfessional.text);
    if (selection?.idea) game.usedInterviewIdeas.add(selection.idea);
    game.lastConfessional[validConfessional.templateId] = sequence;
    if (selection?.wording !== undefined) game.lastInterviewWording[validConfessional.templateId] = selection.wording;
  }
  events.push({
    combat: combatRecord(template, bindings, before, state, input.content, variantIndex),
    sequence,
    id: `event-${sequence}`,
    phase: { ...phase },
    templateId: template.id,
    bindings,
    biome,
    effects: structuredClone(template.effects),
    facts: result.facts,
    text: rendered.text,
    confessional: validConfessional,
    state: structuredClone(state),
  });
  const eliminated = before.players.filter(p => p.alive && !state.players.find(s => s.id === p.id)!.alive);
  const rank = state.players.filter(p => p.alive).length + 1;
  eliminated.forEach(p => game.placements.push({ playerId: p.id, rank, eventSequence: sequence }));
  Object.values(bindings).forEach(p => round.assigned.add(p));
  game.lastUsed[cooldownKey(template)] = round.phaseIndex;
}

/** Apply a template with the shared arena stream (scene staging) and record it if the effects are legal. */
export function stageTemplate(game: GameContext, round: PhaseRound, template: EventTemplate | undefined, bindings: Record<string, string> = {}): boolean {
  if (!template || !template.phases.includes(round.phase.kind)) return false;
  const result = applyEffects(game.state, template.effects, bindings, game.input.content, game.streams.arena, game.events.length, game.events, game.input);
  if (!result) return false;
  recordEvent(game, round, { template, bindings, result });
  return true;
}

export const livingCount = (game: GameContext) => game.state.players.filter(p => p.alive).length;

/** Sorted ids of living players without an assignment this phase. */
export const unassignedIds = (game: GameContext, round: PhaseRound) =>
  game.state.players.filter(p => p.alive && !round.assigned.has(p.id)).map(p => p.id).sort();
