import { combatRecord } from '../engine/combat';
import { matchesLoreScene, loreSignature, MAX_LORE_CALLBACKS, LORE_CALLBACK_GAP } from './lore';
import { z } from 'zod';
import { canonicalRunId, canonicalStringify } from './canonical';
import { RIVAL_GRUDGE } from './rivalries';
import { isWeaponFinaleConvergence, weaponCoverToken } from './situations';

export const BIOME_IDS = ['forest', 'swamp', 'mountains', 'desert', 'tundra', 'ruins'] as const;
export const TRAITS = ['reckless', 'loyal', 'sneaky', 'dramatic', 'cautious', 'resourceful', 'disloyal', 'grudge', 'agile', 'weak-constitution', 'perceptive', 'love-hate', 'tracker', 'medic', 'patient', 'loud', 'clumsy', 'gullible', 'early-riser', 'night-owl', 'on-guard', 'forest-wise', 'kleptomaniac', 'curious', 'compulsive-eater', 'afraid-of-dark'] as const;
export const POSITIVE_TRAITS: readonly Trait[] = ['loyal', 'sneaky', 'cautious', 'resourceful', 'agile', 'perceptive', 'tracker', 'medic', 'patient', 'early-riser', 'night-owl', 'on-guard', 'forest-wise'];
export const MAX_POSITIVE_TRAITS = 2;
export const positiveTraitCount = (traits: readonly Trait[]) => new Set(traits.filter(trait => POSITIVE_TRAITS.includes(trait))).size;
export const TRAIT_LABELS: Record<Trait, string> = { reckless: 'Reckless', loyal: 'Loyal', sneaky: 'Sneaky', dramatic: 'Dramatic', cautious: 'Cautious', resourceful: 'Resourceful', disloyal: 'Disloyal', grudge: 'Grudge', agile: 'Agile', 'weak-constitution': 'Weak Constitution', perceptive: 'Perceptive', 'love-hate': 'Love and Hate', tracker: 'Tracker', medic: 'Medic', patient: 'Patient', loud: 'Loud', clumsy: 'Clumsy', gullible: 'Gullible', 'early-riser': 'Early Riser', 'night-owl': 'Night Owl', 'on-guard': 'On Guard', 'forest-wise': 'Forest-wise', kleptomaniac: 'Kleptomaniac', curious: 'Curious', 'compulsive-eater': 'Compulsive Eater', 'afraid-of-dark': 'Afraid of the Dark' };
export const TRAIT_DESCRIPTIONS: Record<Trait, string> = {
  reckless: 'Favors dangerous encounters and the central opening supplies.', loyal: 'Refuses deliberate betrayal and theft from mutual allies. Can attack a mutual ally in a decisive fight when only two players remain.',
  sneaky: 'Favors theft and unlocks deceptive encounters.', dramatic: 'Favors social encounters.', cautious: 'Favors survival scenes and safer opening routes.', resourceful: 'Favors finding supplies and repairing equipment.',
  disloyal: 'More likely to betray an ally. Choosing this replaces Loyal.', grudge: 'Remembers anyone who kills a mutual ally and can seek revenge.',
  agile: 'Unlocks nimble escapes and reduces evacuation risk. Risky shortcuts can sprain an ankle, suspending these benefits until a rest scene.', 'weak-constitution': 'Unlocks exhaustion scenes and increases exposure and evacuation risk.', perceptive: 'Unlocks spotting traps and hidden supplies, and reduces evacuation risk. Investigations can use a phase without movement or supplies.',
  'love-hate': 'Starts with love or hate toward each person, decided by the game seed, and reacts strongly to relationship changes.',
  tracker: 'Favors travel and unlocks following tracks. Reduces evacuation risk, but a confusing trail can waste a turn.',
  medic: 'Favors treating bleeding wounds and unlocks additional ways to help injured players. Treatment stops bleeding; it does not erase the injury.',
  patient: 'Favors quiet survival over ordinary conflict, while unlocking a carefully timed ambush.',
  loud: 'Draws more encounters when present and unlocks noisy challenges.',
  clumsy: 'Favors hazards and increases evacuation risk. Can stumble into a wound or drop a carried item.',
  gullible: 'More susceptible to theft and betrayal, and can be tricked into paying for false directions.',
  'early-riser': 'Favors supply searches and useful travel during the day. Unlocks daylight preparation scenes; no automatic night penalty.',
  'night-owl': 'Favors quiet travel, scouting and concealment at night. Does not favor theft or grant extra turns.',
  'on-guard': 'Favors escape and guarded supplies during the opening bloodbath. This advantage ends after the opening.',
  'forest-wise': 'Favors forest foraging and safer routes while in the forest. Unlocks finding supplies and reading forest trails.',
  kleptomaniac: 'Favors opportunistic theft even when already equipped. Petty theft costs trust; Loyal still protects mutual allies.',
  curious: 'Investigates unfamiliar caches and mechanisms. Can find supplies, waste a turn or suffer a survivable wound.',
  'compulsive-eater': 'Can eat carried rations instead of taking another useful action. The food is consumed without granting healing or protection.',
  'afraid-of-dark': 'At night without a lantern, favors waiting or company over ordinary solo travel. Required departures and evacuations still happen.',
};
export const PHASE_KINDS = ['opening', 'day', 'night', 'finale'] as const;
export const FACT_TYPES = ['move', 'acquire', 'transfer', 'theft', 'drop', 'destroy', 'consume', 'assistance', 'alliance', 'betrayal', 'revenge', 'elimination', 'curse', 'chain', 'nemesis', 'survival', 'lore', 'arena', 'grudge', 'site-revisit'] as const;
const id = z.string().trim().min(1).max(120);
const label = z.string().trim().min(1).max(120);
export const BiomeIdSchema = z.enum(BIOME_IDS);
export const BiomeStatusSchema = z.enum(['open', 'weather-warning', 'hazardous', 'closure-warning', 'evacuating', 'closed']);
export const BIOME_TRANSITIONS: Record<BiomeStatus, readonly BiomeStatus[]> = { open: ['weather-warning', 'closure-warning'], 'weather-warning': ['hazardous'], hazardous: ['open'], 'closure-warning': ['evacuating'], evacuating: ['closed'], closed: [] };
export const ArenaSceneSchema = z.object({ biome: BiomeIdSchema, stage: z.enum(['weather-warning', 'weather-start', 'weather-end', 'closure-warning', 'closure-start', 'close', 'escape', 'casualty']) }).strict();
export const TraitSchema = z.enum(TRAITS);
export const ToneSchema = z.enum(['dramatic', 'absurd', 'mixed']);
export const PhaseKindSchema = z.enum(PHASE_KINDS);
export const FactTypeSchema = z.enum(FACT_TYPES);
export const PlayerDefinitionSchema = z.object({
  id, name: label, portrait: z.string().max(300).optional(),
  pronouns: z.object({ subject: label, object: label, possessive: label }).optional(),
  traits: z.array(TraitSchema).max(TRAITS.length).default([]), signatureItem: label.optional(), team: label.optional(),
}).strict();
export const RelationshipSchema = z.object({ from: id, to: id, trust: z.number().int().min(-100).max(100), grudge: z.number().int().min(0).max(100) }).strict();
// Stored casts and older replays retain their original choices for editing/playback.
export const StoredCastSchema = z.object({ version: z.literal(1), title: label, players: z.array(PlayerDefinitionSchema).min(2).max(48), relationships: z.array(RelationshipSchema).default([]) }).strict().superRefine((cast, ctx) => {
  const ids = new Set<string>();
  cast.players.forEach((p, i) => { if (ids.has(p.id)) ctx.addIssue({ code: 'custom', path: ['players', i, 'id'], message: 'Player IDs must be unique.' }); ids.add(p.id); });
  cast.players.forEach((p, i) => { if (p.traits.includes('loyal') && p.traits.includes('disloyal')) ctx.addIssue({ code: 'custom', path: ['players', i, 'traits'], message: 'Choose either Loyal or Disloyal.' }); });
  const edges = new Set<string>();
  cast.relationships.forEach((r, i) => {
    if (!ids.has(r.from) || !ids.has(r.to) || r.from === r.to) ctx.addIssue({ code: 'custom', path: ['relationships', i], message: 'Relationships must refer to two distinct players in this cast.' });
    const key = JSON.stringify([r.from, r.to]);
    if (edges.has(key)) ctx.addIssue({ code: 'custom', path: ['relationships', i], message: 'Only one directed relationship per pair is allowed.' }); edges.add(key);
  });
});
export const CastSchema = StoredCastSchema.superRefine((cast, ctx) => {
  cast.players.forEach((player, i) => {
    if (positiveTraitCount(player.traits) > MAX_POSITIVE_TRAITS) ctx.addIssue({ code: 'custom', path: ['players', i, 'traits'], message: `${player.name}: choose at most two positive traits (${POSITIVE_TRAITS.map(trait => TRAIT_LABELS[trait]).join(', ')}).` });
  });
});
export const GameSettingsSchema = z.object({ seed: z.string().trim().min(1).max(200), danger: z.enum(['low', 'normal', 'high']), tone: ToneSchema, personality: z.enum(['off', 'normal', 'strong']), loreCarryover: z.boolean(), grudgeCarryover: z.boolean().optional() }).strict();
// Drafts preserve incomplete fields verbatim; starting a game still requires CastSchema.
export const DraftPlayerSchema = PlayerDefinitionSchema.extend({ name: z.string().max(120), signatureItem: z.string().max(120).optional(), team: z.string().max(120).optional() });
export const DraftCastSchema = z.object({ version: z.literal(1), title: z.string().max(120), players: z.array(DraftPlayerSchema).max(48), relationships: z.array(RelationshipSchema) }).strict();
export const RemovedPlayerSchema = z.object({ player: DraftPlayerSchema, index: z.number().int().nonnegative(), relationships: z.array(RelationshipSchema) }).strict();
export const EditorDraftSchema = z.object({
  version: z.literal(1), cast: DraftCastSchema,
  settings: GameSettingsSchema.extend({ seed: z.string().max(200) }),
  castId: id.optional(), paste: z.string(), undo: z.array(RemovedPlayerSchema).max(20),
}).strict();
export type EditorDraft = z.infer<typeof EditorDraftSchema>;
export type RemovedPlayer = z.infer<typeof RemovedPlayerSchema>;
export const PhaseSchema = z.object({ kind: PhaseKindSchema, index: z.number().int().nonnegative(), day: z.number().int().nonnegative() }).strict();
export const MarkerDefinitionSchema = z.object({ id, type: z.enum(['boolean', 'number', 'player']), lifetime: z.enum(['phase', 'season']), description: label }).strict();
export const ItemDefinitionSchema = z.object({ id, name: label, description: z.string().max(1000), tags: z.array(id).default([]), article: z.enum(['a', 'an', 'some', '']).optional(), curse: z.enum(['compass', 'bell', 'tin']).optional() }).strict();
export const BiomeDefinitionSchema = z.object({ id: BiomeIdSchema, name: label, description: z.string().max(1000), adjacent: z.array(BiomeIdSchema).min(1) }).strict();
export const RoleSchema = z.object({ id, traits: z.array(TraitSchema).optional(), itemDefinitionId: id.optional() }).strict();
const role = id;
export const ConditionSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('biomeStatus'), role, statuses: z.array(BiomeStatusSchema).min(1) }).strict(),
  z.object({ kind: z.literal('biome'), role, biomes: z.array(BiomeIdSchema).min(1) }).strict(),
  z.object({ kind: z.literal('trait'), role, trait: TraitSchema }).strict(),
  z.object({ kind: z.literal('item'), role, definitionId: id.optional(), tag: id.optional(), exists: z.boolean().optional(), minCount: z.number().int().positive().optional() }).strict(),
  z.object({ kind: z.literal('relationship'), from: role, to: role, minTrust: z.number().min(-100).max(100).optional(), maxTrust: z.number().min(-100).max(100).optional(), minGrudge: z.number().min(0).max(100).optional(), maxGrudge: z.number().min(0).max(100).optional() }).strict(),
  z.object({ kind: z.literal('marker'), role, marker: id, exists: z.boolean(), value: z.union([z.boolean(), z.number(), z.string()]).optional() }).strict(),
  z.object({ kind: z.literal('survivors'), min: z.number().int().min(2), max: z.number().int().min(2).optional() }).strict(),
  z.object({ kind: z.literal('nemesis'), from: role, to: role }).strict(),
  z.object({ kind: z.literal('groundItem'), role, definitionId: id.optional() }).strict(),
]);
export const EffectSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('biomeStatus'), biome: BiomeIdSchema, status: BiomeStatusSchema }).strict(),
  z.object({ kind: z.literal('move'), role, biome: z.union([BiomeIdSchema, z.literal('adjacent')]), avoidDanger: z.boolean().optional() }).strict(),
  z.object({ kind: z.literal('moveGroup'), roles: z.array(role).min(2).max(4), biome: z.union([BiomeIdSchema, z.literal('adjacent')]), avoidDanger: z.boolean().optional() }).strict(),
  z.object({ kind: z.literal('createItem'), role, definitionId: id }).strict(),
  z.object({ kind: z.literal('acquireItem'), role, definitionId: id.optional(), from: role.optional() }).strict(),
  z.object({ kind: z.literal('transferItem'), from: role, to: role, definitionId: id.optional(), fact: z.enum(['transfer', 'theft']).default('transfer') }).strict(),
  z.object({ kind: z.literal('dropItem'), role, definitionId: id.optional() }).strict(),
  z.object({ kind: z.literal('destroyItem'), role, definitionId: id.optional() }).strict(),
  z.object({ kind: z.literal('consumeItem'), role, definitionId: id }).strict(),
  z.object({ kind: z.literal('relationship'), from: role, to: role, trust: z.number().int().min(-200).max(200).default(0), grudge: z.number().int().min(-100).max(100).default(0), fact: z.enum(['assistance', 'alliance', 'betrayal', 'revenge']).optional() }).strict(),
  z.object({ kind: z.literal('setMarker'), role, marker: id, value: z.union([z.boolean(), z.number(), z.string()]) }).strict(),
  z.object({ kind: z.literal('removeMarker'), role, marker: id }).strict(),
  z.object({ kind: z.literal('eliminate'), role, credit: role.optional() }).strict(),
  z.object({ kind: z.literal('curse'), role, definitionId: id }).strict(),
]);
export const CombatMethodSchema = z.enum(['held-weapon', 'improvised', 'environment', 'unarmed', 'seized-weapon', 'explosive', 'pursuit', 'intimidation', 'disarm', 'unknown']);
export const EventTemplateSchema = z.object({
  id, category: z.enum(['opening', 'survival', 'social', 'conflict', 'curse', 'hazard', 'finale', 'announcement']), phases: z.array(PhaseKindSchema).min(1), tones: z.array(ToneSchema).min(1), scope: z.enum(['local', 'global']), roles: z.array(RoleSchema).max(4), conditions: z.array(ConditionSchema).default([]), weight: z.number().finite().positive(), cooldown: z.number().int().nonnegative(), variants: z.array(z.string().min(1).max(2000)).min(1), variantSituations: z.array(id.nullable()).optional(), effects: z.array(EffectSchema), chain: z.object({ id, step: z.number().int().positive() }).optional(), arena: ArenaSceneSchema.optional(), rare: z.boolean().optional(),
  schedule: z.object({ day: z.number().int().positive(), group: id, choice: id.optional() }).strict().optional(),
  site: z.object({ id, name: label }).strict().optional(),
  travel: z.enum(['roam', 'warning', 'weather']).optional(),
  lootSource: z.enum(['sponsor', 'supply-pack', 'bloodbath', 'resupply']).optional(),
  cooldownGroup: id.optional(),
  combat: z.object({ attacker: role, method: CombatMethodSchema, weaponDefinitionId: id.optional(), variantMethods: z.array(CombatMethodSchema).optional(), useAuthoredWeight: z.literal(true).optional(), anonymousAttacker: z.literal(true).optional() }).strict().optional(),
  behaviors: z.array(z.object({ role, kind: z.enum(['forage', 'scout', 'conceal', 'safe-travel', 'guarded-opening', 'wait', 'company', 'theft', 'eat', 'risky-inspection']) }).strict()).optional(),
}).strict();
export const ConfessionalTemplateSchema = z.object({ id, traits: z.array(TraitSchema), tones: z.array(ToneSchema).min(1), triggers: z.array(FactTypeSchema).min(1), speaker: z.enum(['actor', 'target', 'any', 'eliminated']), idea: id.optional(), speakerRole: id.optional(), relationshipBasis: z.enum(['before', 'after']).optional(), variants: z.array(z.string().min(1).max(1000)).min(1), cooldown: z.number().int().nonnegative(), eventIds: z.array(id).min(1).optional(), finalKill: z.literal(true).optional(), relationship: z.object({ minTrust: z.number().int().min(-100).max(100).optional(), maxTrust: z.number().int().min(-100).max(100).optional(), minGrudge: z.number().int().min(0).max(100).optional(), maxGrudge: z.number().int().min(0).max(100).optional() }).strict().optional() }).strict();
export const LORE_TYPES = ['win', 'betrayal', 'revenge', 'transfer', 'nemesis', 'curse', 'theft', 'elimination', 'assistance', 'alliance', 'grudge', 'reconciliation'] as const;
const LoreCallbackSchema = z.object({ type: z.enum(LORE_TYPES), variants: z.array(z.string().min(1)).min(1) }).strict();
/** Optional engine behaviour switches for a content pack. Every field defaults to off / 'weighted',
 * which is how packs behaved before these settings existed, so older packs and replays parse unchanged.
 * - openingBudget: sample a bloodbath casualty budget, stage a limited opening weapon pool, and keep
 *   ordinary assignment from choosing eliminations or weapon pickups during the opening.
 * - pacingPressure: raise lethal-outcome pressure as the cast narrows and the game approaches its limit.
 * - combatSelection: 'weighted' uses template weights (preferring unused wording); 'varied' also balances
 *   combat methods and situations across the season and varies finale weapons.
 * - finaleAlternates: when the chosen finale anchor cannot be bound, try other living players as anchor. */
export const EngineSettingsSchema = z.object({
  openingBudget: z.boolean().optional(),
  pacingPressure: z.boolean().optional(),
  combatSelection: z.enum(['weighted', 'varied']).optional(),
  finaleAlternates: z.boolean().optional(),
}).strict();
export const ContentPackSchema = z.object({ id, version: label, title: label, biomes: z.array(BiomeDefinitionSchema).length(6), items: z.array(ItemDefinitionSchema), markers: z.array(MarkerDefinitionSchema), events: z.array(EventTemplateSchema).min(1), confessionals: z.array(ConfessionalTemplateSchema), loreCallbacks: z.array(LoreCallbackSchema).optional(), arenaRoutes: z.literal('seeded').optional(), engine: EngineSettingsSchema.optional() }).strict().superRefine((pack, ctx) => {
  const issue = (path: (string | number)[], message: string) => ctx.addIssue({ code: 'custom', path, message });
  if (new Set(pack.loreCallbacks?.map(c => c.type)).size !== (pack.loreCallbacks?.length ?? 0)) issue(['loreCallbacks'], 'Historical callback types must be unique.');
  pack.loreCallbacks?.forEach((callback, i) => callback.variants.forEach((text, j) => {
    for (const token of text.matchAll(/\{([^{}]+)\}/g)) if (!['pastActor', 'pastTarget'].includes(token[1]) || (callback.type === 'win' && token[1] === 'pastTarget')) issue(['loreCallbacks', i, 'variants', j], 'Unknown or unavailable historical placeholder.');
  }));
  for (const key of ['biomes', 'items', 'markers', 'events', 'confessionals'] as const) {
    const ids = pack[key].map(v => v.id); if (new Set(ids).size !== ids.length) issue([key], 'IDs must be unique within this collection.');
  }
  const biomeIds = new Set(pack.biomes.map(b => b.id));
  BIOME_IDS.forEach(b => { if (!biomeIds.has(b)) issue(['biomes'], `Missing biome: ${b}.`); });
  pack.biomes.forEach((b, i) => b.adjacent.forEach(a => { if (a === b.id || !pack.biomes.find(v => v.id === a)?.adjacent.includes(b.id)) issue(['biomes', i, 'adjacent'], 'Adjacency must be reciprocal and cannot include itself.'); }));
  const reachable = new Set<string>(); const visit = (biome: string) => { if (reachable.has(biome)) return; reachable.add(biome); pack.biomes.find(b => b.id === biome)?.adjacent.forEach(visit); }; visit(pack.biomes[0].id);
  if (reachable.size !== 6) issue(['biomes'], 'The arena graph must connect all six biomes.');
  const itemIds = new Set(pack.items.map(i => i.id)); const markers = new Map(pack.markers.map(m => [m.id, m]));
  pack.events.forEach((event, i) => {
    if (event.travel) {
      const movers = event.effects.flatMap(effect => effect.kind === 'move' ? [effect.role] : effect.kind === 'moveGroup' ? effect.roles : []);
      const movesAllParticipants = canonicalStringify([...movers].sort()) === canonicalStringify(event.roles.map(role => role.id).sort());
      const recovery = event.chain?.step === 2 && movesAllParticipants;
      if (!recovery && (event.category !== 'survival' || event.scope !== 'local' || event.effects.length !== 1 || !movesAllParticipants || event.phases.some(phase => phase === 'opening' || phase === 'finale'))) issue(['events', i, 'travel'], 'Travel policy scenes must move all participants in one ordinary local survival assignment.');
    }
    const announcement = event.category === 'announcement';
    if (announcement ? event.roles.length !== 0 || !event.arena || event.effects.some(e => e.kind !== 'biomeStatus') : event.roles.length === 0 || event.effects.some(e => e.kind === 'biomeStatus')) issue(['events', i], 'Only arena announcements have no participants and may change biome status.');
    if (event.arena) {
      const stages = { 'weather-warning': 'weather-warning', 'weather-start': 'hazardous', 'weather-end': 'open', 'closure-warning': 'closure-warning', 'closure-start': 'evacuating', close: 'closed' } as const;
      const status = stages[event.arena.stage as keyof typeof stages];
      if (event.arena.biome === 'ruins' || (status ? !announcement || event.effects.length !== 1 || !event.effects.some(e => e.kind === 'biomeStatus' && e.biome === event.arena!.biome && e.status === status) : announcement)) issue(['events', i, 'arena'], 'Arena stages must match their biome transition; the Center Podium remain accessible.');
    }
    const roles = new Set(event.roles.map(r => r.id));
    if (roles.size !== event.roles.length) issue(['events', i, 'roles'], 'Role IDs must be distinct.');
    event.behaviors?.forEach((behavior, j) => { if (!roles.has(behavior.role)) issue(['events', i, 'behaviors', j, 'role'], 'Unknown behavior participant role.'); });
    event.roles.forEach((r, j) => { if (r.itemDefinitionId && !itemIds.has(r.itemDefinitionId)) issue(['events', i, 'roles', j], 'Unknown item definition.'); });
    [...event.conditions, ...event.effects].forEach((entry, j) => {
      if (entry.kind === 'moveGroup' && (new Set(entry.roles).size !== entry.roles.length || entry.roles.some(role => !roles.has(role)))) issue(['events', i, 'references', j], 'Group movement must name distinct declared roles.');
      for (const field of ['role', 'from', 'to', 'credit'] as const) if (field in entry && !roles.has((entry as unknown as Record<string, string>)[field])) issue(['events', i, 'references', j, field], 'Unknown participant role.');
      if ('definitionId' in entry && entry.definitionId && !itemIds.has(entry.definitionId)) issue(['events', i, 'references', j, 'definitionId'], 'Unknown item definition.');
      if ('marker' in entry) {
        const marker = markers.get(entry.marker); if (!marker) issue(['events', i, 'references', j, 'marker'], 'Unknown story marker.');
        else if ('value' in entry && entry.value !== undefined && typeof entry.value !== (marker.type === 'player' ? 'string' : marker.type)) issue(['events', i, 'references', j, 'value'], 'Marker value does not match its declared type.');
      }
    });
    event.variants.forEach((text, j) => {
      for (const match of text.matchAll(/\{([^{}]+)\}/g)) {
        const token = match[1]; const [r, field] = token.split('.');
        const podiumArrival = token === 'podiumArrival' && event.category === 'finale' && isWeaponFinaleConvergence(event.id);
        if (token !== 'biome' && token !== 'item' && !podiumArrival && !weaponCoverToken.test(token) && !(roles.has(r) && ['name', 'subject', 'object', 'possessive'].includes(field))) issue(['events', i, 'variants', j], `Unknown placeholder: {${token}}.`);
      }
    });
  });
  pack.events.forEach((event, i) => {
    if (event.variantSituations && event.variantSituations.length !== event.variants.length) issue(['events', i, 'variantSituations'], 'Situation labels must match the wording variants.');
    if (!event.combat) return;
    if (!event.roles.some(r => r.id === event.combat!.attacker)) issue(['events', i, 'combat'], 'Combat attacker must reference a declared role.');
    if (event.combat.anonymousAttacker && event.variants.some(text => text.includes(`{${event.combat!.attacker}.`))) issue(['events', i, 'variants'], 'Anonymous attack wording must conceal the attacker.');
    if (event.combat.variantMethods && (event.combat.variantMethods.length !== event.variants.length || event.combat.variantMethods.some(m => ['held-weapon', 'seized-weapon', 'explosive'].includes(m)))) issue(['events', i, 'combat'], 'Variant methods must cover every wording and cannot change inventory weapon use.');
    if (event.combat.method === 'held-weapon' || event.combat.method === 'explosive') {
      if (!pack.items.some(item => item.id === event.combat!.weaponDefinitionId && item.tags.includes('weapon')) || !event.conditions.some(c => c.kind === 'item' && c.role === event.combat!.attacker && c.definitionId === event.combat!.weaponDefinitionId && c.exists !== false)) issue(['events', i, 'combat'], 'Inventory weapon attacks require a matching attacker item condition.');
    }
    if (event.combat.method === 'seized-weapon' && !event.effects.some(e => e.kind === 'acquireItem' && e.role === event.combat!.attacker && e.definitionId === event.combat!.weaponDefinitionId && e.from)) issue(['events', i, 'combat'], 'Seized weapons require acquisition from another participant.');
  });
  pack.confessionals.forEach((c, i) => c.variants.forEach((text, j) => {
    for (const match of text.matchAll(/\{([^{}]+)\}/g)) if (!['speaker.name', 'speaker.subject', 'speaker.object', 'speaker.possessive', 'rival.name', 'rival.subject', 'rival.object', 'rival.possessive', 'other.name', 'other.subject', 'other.object', 'other.possessive', 'biome', 'item'].includes(match[1])) issue(['confessionals', i, 'variants', j], `Unknown confessional placeholder: {${match[1]}}.`);
  }));
});
export const PlayerStateSchema = z.object({ id, alive: z.boolean(), biome: BiomeIdSchema, markers: z.record(z.string(), z.union([z.boolean(), z.number().finite(), z.string()])) }).strict();
export const ItemInstanceSchema = z.object({ id, definitionId: id, name: label, ownerId: id.nullable(), biome: BiomeIdSchema, destroyed: z.boolean() }).strict();
export const GameStateSchema = z.object({ players: z.array(PlayerStateSchema).min(2).max(48), items: z.array(ItemInstanceSchema), relationships: z.array(RelationshipSchema), arena: z.array(z.object({ biome: BiomeIdSchema, status: BiomeStatusSchema }).strict()).optional() }).strict();
export const EventFactSchema = z.object({ type: FactTypeSchema, actorId: id.optional(), targetId: id.optional(), allyId: id.optional(), itemId: id.optional(), itemDefinitionId: id.optional(), biome: BiomeIdSchema.optional(), biomeStatus: BiomeStatusSchema.optional(), marker: id.optional(), siteId: id.optional(), sourceEvent: z.number().int().nonnegative().optional(), sourceRunId: id.optional(), loreFactId: id.optional() }).strict();
export const ConfessionalSchema = z.object({ templateId: id, speakerId: id, text: z.string(), exit: z.boolean() }).strict();
export const CombatRecordSchema = z.object({ variantIndex: z.number().int().nonnegative().optional(), attackerId: id, targetIds: z.array(id), method: CombatMethodSchema, armed: z.boolean(), weaponItemId: id.optional(), weaponDefinitionId: id.optional(), outcome: z.enum(['death', 'injury', 'unharmed']) }).strict();
export const EventRecordSchema = z.object({ combat: CombatRecordSchema.optional(), sequence: z.number().int().nonnegative(), id, phase: PhaseSchema, templateId: id, bindings: z.record(z.string(), id), biome: BiomeIdSchema, effects: z.array(EffectSchema), facts: z.array(EventFactSchema), text: z.string(), confessional: ConfessionalSchema.nullable(), state: GameStateSchema }).strict();
export const LoreFactSchema = z.object({ id, type: z.enum(LORE_TYPES), sourceRunId: id, playerIds: z.array(id).min(1), eventSequences: z.array(z.number().int().nonnegative()), itemDefinitionId: id.optional(), detail: z.string() }).strict();
export const RivalryEvidenceSchema = z.object({
  from: id, to: id, sourceRunId: id, sourceEvent: z.number().int().nonnegative(),
  age: z.number().int().min(0).max(5),
  kind: z.enum(['betrayal', 'theft', 'grudge', 'reconciliation']),
}).strict();
export const LoreContextSchema = z.object({ facts: z.array(LoreFactSchema).max(12), rivalryEvidence: z.array(RivalryEvidenceSchema).max(27072).optional() }).strict();
/** Raw wording the previous seasons already showed. Presentation only: the narrator reads it, mechanics never do. */
export const NarrationMemorySchema = z.object({
  wordings: z.record(z.string(), z.number().int().positive()).refine(counts => Object.keys(counts).length <= 20000, 'Too many remembered wordings.'),
  confessionals: z.array(z.string()).max(5000),
}).strict();
export const RunInputSchema = z.object({ cast: CastSchema, settings: GameSettingsSchema, content: ContentPackSchema, lore: LoreContextSchema, narration: NarrationMemorySchema.optional() }).strict();
const RecordedRunInputSchema = RunInputSchema.extend({ cast: StoredCastSchema });
export const AwardSchema = z.object({ id, recipientIds: z.array(id).min(1), title: label, explanation: z.string(), eventSequences: z.array(z.number().int().nonnegative()) }).strict();
export const PlacementSchema = z.object({ playerId: id, rank: z.number().int().min(1).max(48), eventSequence: z.number().int().nonnegative().nullable() }).strict();
export const RunRecordSchema = z.object({ id, engineVersion: id, input: RecordedRunInputSchema, initialState: GameStateSchema, events: z.array(EventRecordSchema).min(1).max(10000), winnerId: id, placements: z.array(PlacementSchema).min(2).max(48), awards: z.array(AwardSchema), recap: z.array(z.string()) }).strict().superRefine((run, ctx) => {
  const add = (path: (string | number)[], message: string) => ctx.addIssue({ code: 'custom', path, message });
  const [major, minor] = run.engineVersion.split('.').map(Number);
  if (major > 1 || (major === 1 && minor >= 6)) run.input.cast.players.forEach((player, i) => {
    if (positiveTraitCount(player.traits) > MAX_POSITIVE_TRAITS) add(['input', 'cast', 'players', i, 'traits'], 'Choose at most two positive traits.');
  });
  const ids = new Set(run.input.cast.players.map(p => p.id));
  if (run.id !== canonicalRunId(run.input, run.engineVersion)) add(['id'], 'Run identity does not match its versioned input snapshot.');
  if (run.initialState.players.some(p => !p.alive)) add(['initialState', 'players'], 'Every contestant must begin the season alive.');
  if (run.initialState.arena?.some(b => b.status !== 'open')) add(['initialState', 'arena'], 'Every biome must begin open.');
  if (!run.input.settings.loreCarryover && run.input.lore.facts.length) add(['input', 'lore'], 'Lore-disabled runs cannot contain historical context.');
  const evidenceKeys = new Set<string>();
  for (const [index, memory] of (run.input.lore.rivalryEvidence ?? []).entries()) {
    const key = JSON.stringify([memory.from, memory.to, memory.sourceRunId, memory.kind === 'reconciliation']);
    if (!run.input.settings.grudgeCarryover || memory.from === memory.to || !ids.has(memory.from) || !ids.has(memory.to) || memory.sourceRunId === run.id || evidenceKeys.has(key)) {
      add(['input', 'lore', 'rivalryEvidence', index], 'Carryover evidence must use a unique source season and a directed pair from this cast.');
    }
    evidenceKeys.add(key);
  }
  if (!ids.has(run.winnerId)) add(['winnerId'], 'Winner must belong to this cast.');
  const checkState = (state: z.infer<typeof GameStateSchema>, path: (string | number)[]) => {
    if (new Set(state.arena?.map(b => b.biome)).size !== (state.arena?.length ?? 0) || state.arena?.some(b => b.biome === 'ruins' && b.status !== 'open')) add([...path, 'arena'], 'Biome statuses must be unique and the Center Podium must remain open.');
    if (state.players.some(p => p.alive && state.arena?.some(b => b.biome === p.biome && b.status === 'closed'))) add([...path, 'arena'], 'A closed biome cannot contain a living contestant.');
    if (state.players.length !== ids.size || new Set(state.players.map(p => p.id)).size !== ids.size || state.players.some(p => !ids.has(p.id))) add([...path, 'players'], 'Snapshots must contain exactly the original cast IDs.');
    if (new Set(state.items.map(i => i.id)).size !== state.items.length) add([...path, 'items'], 'Item instance IDs must be unique.');
    state.items.forEach((item, i) => { if (item.ownerId && (!state.players.find(p => p.id === item.ownerId)?.alive || item.destroyed)) add([...path, 'items', i], 'Items may only belong to living players and destroyed items have no owner.'); if (!item.definitionId.startsWith('signature:') && !run.input.content.items.some(d => d.id === item.definitionId)) add([...path, 'items', i, 'definitionId'], 'Unknown item definition.'); });
    state.items.forEach((item, i) => { if (item.ownerId && state.players.find(p => p.id === item.ownerId)?.biome !== item.biome) add([...path, 'items', i, 'biome'], 'Owned items must share their owner’s location.'); });
    state.relationships.forEach((r, i) => { if (!ids.has(r.from) || !ids.has(r.to) || r.from === r.to) add([...path, 'relationships', i], 'Invalid relationship reference.'); });
    if (new Set(state.relationships.map(r => JSON.stringify([r.from, r.to]))).size !== state.relationships.length) add([...path, 'relationships'], 'Directed relationship edges must be unique.');
    state.players.forEach((p, i) => Object.entries(p.markers).forEach(([key, value]) => {
      const marker = run.input.content.markers.find(m => m.id === key);
      if (!marker || typeof value !== (marker.type === 'player' ? 'string' : marker.type) || (marker.type === 'player' && !state.players.find(v => v.id === value)?.alive)) add([...path, 'players', i, 'markers', key], 'Story marker must have a declared type and valid living target.');
    }));
  };
  checkState(run.initialState, ['initialState']);
  let previous = run.initialState;
  const historicalMemories = new Set<string>();
  let lastHistoricalSequence = -Infinity, lastHistoricalPhase = -1;
  const eventIds = new Set<string>(); const assigned = new Map<number, Set<string>>(); const eliminatedAt = new Map<string, { sequence: number; rank: number }>();
  run.events.forEach((event, i) => {
    if (event.sequence !== i) add(['events', i, 'sequence'], 'Event sequences must be contiguous starting at zero.');
    const participants = Object.values(event.bindings);
    if (eventIds.has(event.id)) add(['events', i, 'id'], 'Event IDs must be unique.'); eventIds.add(event.id);
    const phaseAssigned = assigned.get(event.phase.index) ?? new Set<string>();
    if (participants.some(p => phaseAssigned.has(p))) add(['events', i, 'bindings'], 'A contestant may have only one active assignment per phase.'); participants.forEach(p => phaseAssigned.add(p)); assigned.set(event.phase.index, phaseAssigned);
    if (new Set(participants).size !== participants.length || participants.some(p => !previous.players.find(x => x.id === p)?.alive)) add(['events', i, 'bindings'], 'Active participants must be distinct living players.');
    const template = run.input.content.events.find(t => t.id === event.templateId);
    if (!template && !event.templateId.startsWith('fallback:')) add(['events', i, 'templateId'], 'Unknown event template.');
    if (template && (canonicalStringify(Object.keys(event.bindings).sort()) !== canonicalStringify(template.roles.map(r => r.id).sort()) || canonicalStringify(event.effects) !== canonicalStringify(template.effects) || !template.phases.includes(event.phase.kind))) add(['events', i], 'Recorded roles, effects, and phase must agree with the snapshotted template.');
    if (!participants.length && template?.category !== 'announcement') add(['events', i, 'bindings'], 'Only arena announcements may omit active participants.');
    if (template?.category === 'announcement' && (event.confessional || event.biome !== template.arena?.biome)) add(['events', i], 'Announcements must use their affected biome and cannot have a confessional.');
    if (template?.arena && ['escape', 'casualty'].includes(template.arena.stage) && previous.arena?.find(b => b.biome === template.arena!.biome)?.status !== 'evacuating') add(['events', i], 'Evacuation outcomes require an active closure.');
    if (template?.scope === 'local' && new Set(participants.map(id => previous.players.find(p => p.id === id)?.biome)).size > 1) add(['events', i, 'bindings'], 'Local encounters require participants in the same biome.');
    if (event.combat && template) {
      const expected = combatRecord(template, event.bindings, previous, event.state, run.input.content, event.combat.variantIndex);
      if (canonicalStringify(event.combat) !== canonicalStringify(expected)) add(['events', i, 'combat'], 'Combat must agree with attacker roles, committed effects and pre-attack inventory.');
    }
    checkState(event.state, ['events', i, 'state']);
    event.state.players.forEach(p => { if (p.alive && !previous.players.find(x => x.id === p.id)?.alive) add(['events', i, 'state'], 'Eliminated players cannot return.'); });
    const eliminated = previous.players.filter(p => p.alive && !event.state.players.find(v => v.id === p.id)?.alive);
    for (const effect of event.effects.filter(effect => effect.kind === 'consumeItem')) {
      const actor = event.bindings[effect.role];
      const expected = event.effects.filter(other => other.kind === 'consumeItem' && event.bindings[other.role] === actor && other.definitionId === effect.definitionId).length;
      const consumed = event.facts.filter(fact => fact.type === 'consume' && fact.actorId === actor && fact.itemDefinitionId === effect.definitionId);
      if (consumed.length !== expected || new Set(consumed.map(fact => fact.itemId)).size !== expected) add(['events', i, 'facts'], 'Every consume effect must record the distinct item actually used up.');
    }
    eliminated.forEach(p => {
      eliminatedAt.set(p.id, { sequence: i, rank: event.state.players.filter(v => v.alive).length + 1 });
      if (!event.facts.some(f => f.type === 'elimination' && f.targetId === p.id) || !event.effects.some(e => e.kind === 'eliminate' && event.bindings[e.role] === p.id)) add(['events', i, 'facts'], 'Every elimination must have a matching committed effect and fact.');
    });
    event.state.players.forEach(p => {
      const before = previous.players.find(v => v.id === p.id);
      let position = before?.biome;
      const movements = event.facts.filter(f => f.type === 'move' && f.actorId === p.id);
      for (const movement of movements) {
        if (!movement.biome || !run.input.content.biomes.find(b => b.id === position)?.adjacent.includes(movement.biome)) add(['events', i, 'facts'], 'Every movement fact must follow an adjacent route.');
        if (previous.arena?.some(b => b.biome === movement.biome && ['evacuating', 'closed'].includes(b.status))) add(['events', i, 'facts'], 'Movement cannot enter an evacuating or closed biome.');
        position = movement.biome;
      }
      if (before && p.biome !== position) add(['events', i, 'state', 'players'], 'Location changes must match explicit adjacent movement facts.');
    });
    for (const biome of BIOME_IDS) {
      const before = previous.arena?.find(b => b.biome === biome)?.status ?? 'open';
      const after = event.state.arena?.find(b => b.biome === biome)?.status ?? 'open';
      if (before !== after && !BIOME_TRANSITIONS[before].includes(after)) add(['events', i, 'state', 'arena'], 'Biome transitions must follow a warning and cannot reopen a closed region.');
      if (before !== after && (!event.effects.some(e => e.kind === 'biomeStatus' && e.biome === biome && e.status === after) || !event.facts.some(f => f.type === 'arena' && f.biome === biome && f.biomeStatus === after))) add(['events', i, 'state', 'arena'], 'Biome changes require matching committed effects and facts.');
    }
    previous.items.forEach(item => {
      const after = event.state.items.find(v => v.id === item.id);
      if (!after || after.definitionId !== item.definitionId || (item.destroyed && !after.destroyed)) { add(['events', i, 'state', 'items'], 'Existing item instances cannot disappear, change definition, or return after destruction.'); return; }
      const facts = event.facts.filter(f => f.itemId === item.id);
      if (!item.destroyed && after.destroyed && !facts.some(f => f.type === 'destroy' || f.type === 'consume')) add(['events', i, 'facts'], 'Item destruction or consumption requires a matching recorded fact.');
      if (item.ownerId !== after.ownerId) {
        const transfer = item.ownerId && after.ownerId && facts.some(f => (f.type === 'transfer' && f.actorId === item.ownerId && f.targetId === after.ownerId) || (f.type === 'theft' && f.actorId === after.ownerId && f.targetId === item.ownerId));
        const release = !item.ownerId || facts.some(f => (f.type === 'drop' || f.type === 'destroy' || f.type === 'consume') && f.actorId === item.ownerId);
        const acquire = !after.ownerId || facts.some(f => f.type === 'acquire' && f.actorId === after.ownerId);
        if (!transfer && !(release && acquire)) add(['events', i, 'facts'], 'Item ownership changes require acquisition, transfer, theft, or loss facts.');
      }
    });
    event.state.items.filter(item => !previous.items.some(v => v.id === item.id)).forEach(item => { if (!event.facts.some(f => f.type === 'acquire' && f.itemId === item.id)) add(['events', i, 'facts'], 'New item instances require an acquisition fact.'); });
    event.facts.forEach((f, j) => {
      if ((f.actorId && !ids.has(f.actorId)) || (f.targetId && !ids.has(f.targetId)) || (f.allyId && !ids.has(f.allyId))) add(['events', i, 'facts', j], 'Fact references an unknown player.');
      const item = f.itemId ? event.state.items.find(v => v.id === f.itemId) ?? previous.items.find(v => v.id === f.itemId) : undefined;
      if ((f.itemId && !item) || (f.itemDefinitionId && !f.itemDefinitionId.startsWith('signature:') && !run.input.content.items.some(v => v.id === f.itemDefinitionId)) || (item && f.itemDefinitionId && item.definitionId !== f.itemDefinitionId)) add(['events', i, 'facts', j], 'Fact references an unknown or inconsistent item.');
      if (f.type === 'elimination' && (!f.targetId || !eliminated.some(p => p.id === f.targetId))) add(['events', i, 'facts', j], 'Elimination facts must match a contestant eliminated in this event.');
      if (f.type === 'consume') {
        const beforeItem = previous.items.find(item => item.id === f.itemId);
        let owner = beforeItem?.ownerId ?? null, depleted = beforeItem?.destroyed ?? false;
        for (const earlier of event.facts.slice(0, j).filter(earlier => earlier.itemId === f.itemId)) {
          if (earlier.type === 'acquire' || earlier.type === 'theft') owner = earlier.actorId ?? null;
          if (earlier.type === 'transfer') owner = earlier.targetId ?? null;
          if (earlier.type === 'drop' || earlier.type === 'destroy' || earlier.type === 'consume') owner = null;
          if (earlier.type === 'destroy' || earlier.type === 'consume') depleted = true;
        }
        if (!f.actorId || !f.itemId || !item || item.ownerId !== null || !item.destroyed || depleted || owner !== f.actorId || !event.effects.some(e => e.kind === 'consumeItem' && event.bindings[e.role] === f.actorId && e.definitionId === item.definitionId)) add(['events', i, 'facts', j], 'Consumption must use up an actual held item through a committed consume effect.');
      }
      if (f.type === 'site-revisit') {
        const prior = f.sourceEvent === undefined ? undefined : run.events[f.sourceEvent];
        const priorTemplate = run.input.content.events.find(t => t.id === prior?.templateId);
        if (!template?.site || f.siteId !== template.site.id || f.biome !== event.biome || !prior || prior.sequence >= i || prior.biome !== event.biome || priorTemplate?.site?.id !== template.site.id || !f.actorId || !f.targetId || f.sourceRunId || !event.facts.some(d => d.type === 'elimination' && d.targetId === f.actorId && d.biome === event.biome) || !prior.facts.some(d => d.type === 'elimination' && d.targetId === f.targetId && d.biome === event.biome)) add(['events', i, 'facts', j], 'A site callback must cite an earlier death at the same landmark in the same region.');
      }
      if (f.type === 'grudge' && (!f.actorId || !f.targetId || !f.allyId || f.actorId === f.targetId || run.input.settings.personality === 'off' || !run.input.cast.players.find(p => p.id === f.actorId)?.traits.includes('grudge') || !event.state.players.find(p => p.id === f.actorId)?.alive || !event.facts.some(d => d.type === 'elimination' && d.actorId === f.targetId && d.targetId === f.allyId) || !previous.relationships.some(r => r.from === f.actorId && r.to === f.allyId && r.trust >= 40) || !previous.relationships.some(r => r.from === f.allyId && r.to === f.actorId && r.trust >= 40))) add(['events', i, 'facts', j], 'A grudge must record a living tribute remembering the credited killer of a mutual ally.');
      if (f.type === 'arena' && (!f.biome || !f.biomeStatus || !event.effects.some(e => e.kind === 'biomeStatus' && e.biome === f.biome && e.status === f.biomeStatus) || event.state.arena?.find(b => b.biome === f.biome)?.status !== f.biomeStatus)) add(['events', i, 'facts', j], 'Arena facts must match a committed biome transition.');
      if (f.sourceEvent !== undefined && !f.sourceRunId && f.sourceEvent >= i) add(['events', i, 'facts', j, 'sourceEvent'], 'A local callback must cite an earlier event.');
      if (f.type === 'revenge') {
        const local = f.sourceEvent !== undefined && f.sourceEvent < i && run.events[f.sourceEvent]?.facts.some(prior =>
          (['theft', 'betrayal', 'elimination'].includes(prior.type) && prior.actorId === f.targetId && prior.targetId === f.actorId)
            || (prior.type === 'grudge' && prior.actorId === f.actorId && prior.targetId === f.targetId));
        const historical = !!run.input.settings.grudgeCarryover
          && previous.relationships.some(edge => edge.from === f.actorId && edge.to === f.targetId && edge.grudge >= RIVAL_GRUDGE)
          && run.input.lore.rivalryEvidence?.some(memory => memory.from === f.actorId && memory.to === f.targetId
            && memory.kind !== 'reconciliation' && memory.sourceRunId === f.sourceRunId && memory.sourceEvent === f.sourceEvent);
        if (!(f.sourceRunId ? historical : local)) add(['events', i, 'facts', j], 'Revenge must cite an earlier hostile action or a qualifying past-season grudge.');
      }
      if (f.type === 'lore' && !run.input.lore.facts.some(l => l.sourceRunId === f.sourceRunId && (f.sourceEvent === undefined || l.eventSequences.includes(f.sourceEvent)) && (!f.actorId || l.playerIds.includes(f.actorId)))) add(['events', i, 'facts', j], 'A historical callback must cite the snapshotted lore context.');
      if (f.type === 'lore' && (major > 1 || (major === 1 && minor >= 29))) {
        const lore = run.input.lore.facts.find(l => l.id === f.loreFactId);
        if (!run.input.settings.loreCarryover || !lore || !template || f.sourceRunId !== lore.sourceRunId
          || f.sourceEvent !== lore.eventSequences[0] || f.actorId !== lore.playerIds[0] || f.targetId !== lore.playerIds[1]
          || !run.input.content.loreCallbacks?.some(c => c.type === lore.type)
          || (lore.itemDefinitionId && !run.input.content.items.some(item => item.id === lore.itemDefinitionId))
          || !matchesLoreScene(lore, template, event.bindings, event.facts, event.state, event.phase)) add(['events', i, 'facts', j], 'Historical callbacks must identify the exact memory and match the current scene.');
        if (lore) {
          const signature = loreSignature(lore);
          if (historicalMemories.has(signature) || historicalMemories.size >= MAX_LORE_CALLBACKS || i - lastHistoricalSequence < LORE_CALLBACK_GAP || event.phase.index === lastHistoricalPhase) add(['events', i, 'facts', j], 'Historical callbacks must be spaced, unique and bounded.');
          historicalMemories.add(signature); lastHistoricalSequence = i; lastHistoricalPhase = event.phase.index;
        }
      }
    });
    if (event.confessional) {
      const c = event.confessional; const beforeAlive = previous.players.find(p => p.id === c.speakerId)?.alive; const afterAlive = event.state.players.find(p => p.id === c.speakerId)?.alive;
      if (!participants.includes(c.speakerId) || !beforeAlive || (c.exit ? afterAlive : !afterAlive) || !run.input.content.confessionals.some(t => t.id === c.templateId)) add(['events', i, 'confessional'], 'A confessional must belong to an involved living player or an immediate exit interview using a known template.');
    }
    previous = event.state;
  });
  const living = previous.players.filter(p => p.alive);
  if (living.length !== 1 || living[0].id !== run.winnerId) add(['winnerId'], 'The final snapshot must contain exactly the recorded winner.');
  if (run.placements.length !== ids.size || new Set(run.placements.map(p => p.playerId)).size !== ids.size || run.placements.some(p => !ids.has(p.playerId) || (p.eventSequence !== null && p.eventSequence >= run.events.length))) add(['placements'], 'Placements must cover the cast with valid event references.');
  run.placements.forEach((p, i) => { const eliminated = eliminatedAt.get(p.playerId); if (p.playerId === run.winnerId ? p.rank !== 1 || p.eventSequence !== null : !eliminated || p.rank !== eliminated.rank || p.eventSequence !== eliminated.sequence) add(['placements', i], 'Placement rank and elimination event must match the recorded timeline.'); });
  const awardFactTypes: Record<string, string> = { eliminations: 'elimination', betrayal: 'betrayal', revenge: 'revenge', curses: 'curse', assistance: 'assistance' };
  run.awards.forEach((a, i) => {
    if (a.recipientIds.some(p => !ids.has(p)) || !a.eventSequences.length || a.eventSequences.some(n => n >= run.events.length)) add(['awards', i], 'Award evidence must refer to this run.');
    const factType = awardFactTypes[a.id];
    if (factType && a.recipientIds.some(id => !a.eventSequences.some(n => run.events[n]?.facts.some(f => f.type === factType && f.actorId === id)))) add(['awards', i], 'Award recipients need matching structured evidence for this category.');
  });
});
export const PlaybackSaveSchema = z.object({ runId: id, cursor: z.number().int().nonnegative(), revision: z.number().int().nonnegative(), updatedAt: z.string() }).strict();
export const SeasonEntrySchema = z.object({ runId: id, winnerId: id, castTitle: label, playerIds: z.array(id), completedAt: z.string(), lore: z.array(LoreFactSchema), narration: NarrationMemorySchema.optional() }).strict();
export const SeasonHistorySchema = z.object({ version: z.literal(1), seasons: z.array(SeasonEntrySchema) }).strict().superRefine((value, ctx) => { if (new Set(value.seasons.map(s => s.runId)).size !== value.seasons.length) ctx.addIssue({ code: 'custom', path: ['seasons'], message: 'Completed seasons must have unique run IDs.' }); });
export const CastEnvelopeSchema = z.object({ kind: z.literal('cast'), schemaVersion: z.literal(1), cast: CastSchema }).strict();
export const RunEnvelopeSchema = z.object({ kind: z.literal('run'), schemaVersion: z.literal(1), run: RunRecordSchema, cursor: z.number().int().nonnegative() }).strict().superRefine((v, ctx) => { if (v.cursor > v.run.events.length) ctx.addIssue({ code: 'custom', path: ['cursor'], message: 'Cursor exceeds the recorded event count.' }); });
export const HistoryEnvelopeSchema = z.object({ kind: z.literal('history'), schemaVersion: z.literal(1), history: SeasonHistorySchema, runs: z.array(RunRecordSchema) }).strict().superRefine((v, ctx) => { const ids = new Set(v.runs.map(r => r.id)); if (ids.size !== v.runs.length) ctx.addIssue({ code: 'custom', path: ['runs'], message: 'Backup run IDs must be unique.' }); v.history.seasons.forEach((s, i) => { if (!ids.has(s.runId)) ctx.addIssue({ code: 'custom', path: ['history', 'seasons', i, 'runId'], message: 'History backup is missing a referenced run.' }); }); });
export const WorkspaceBackupSchema = z.object({
  kind: z.literal('workspace-backup'),
  schemaVersion: z.literal(1),
  casts: z.array(z.object({ id: z.string().refine(value => value.trim().length > 0), cast: StoredCastSchema }).strict()),
  archive: HistoryEnvelopeSchema,
}).strict().superRefine(({ casts }, ctx) => {
  if (new Set(casts.map(cast => cast.id)).size !== casts.length) {
    ctx.addIssue({ code: 'custom', path: ['casts'], message: 'Backup cast IDs must be unique.' });
  }
});

export type BiomeId = z.infer<typeof BiomeIdSchema>;
export type BiomeStatus = z.infer<typeof BiomeStatusSchema>;
export type Trait = z.infer<typeof TraitSchema>;
export type Tone = z.infer<typeof ToneSchema>;
export type PhaseKind = z.infer<typeof PhaseKindSchema>;
export type FactType = z.infer<typeof FactTypeSchema>;
export type PlayerDefinition = z.infer<typeof PlayerDefinitionSchema>;
export type Relationship = z.infer<typeof RelationshipSchema>;
export type CastDefinition = z.infer<typeof CastSchema>;
export type GameSettings = z.infer<typeof GameSettingsSchema>;
export type Phase = z.infer<typeof PhaseSchema>;
export type MarkerDefinition = z.infer<typeof MarkerDefinitionSchema>;
export type ItemDefinition = z.infer<typeof ItemDefinitionSchema>;
export type BiomeDefinition = z.infer<typeof BiomeDefinitionSchema>;
export type ParticipantRole = z.infer<typeof RoleSchema>;
export type Condition = z.infer<typeof ConditionSchema>;
export type Effect = z.infer<typeof EffectSchema>;
export type EventTemplate = z.infer<typeof EventTemplateSchema>;
export type ConfessionalTemplate = z.infer<typeof ConfessionalTemplateSchema>;
export type EngineSettings = z.infer<typeof EngineSettingsSchema>;
export type ContentPack = z.infer<typeof ContentPackSchema>;
export type PlayerState = z.infer<typeof PlayerStateSchema>;
export type ItemInstance = z.infer<typeof ItemInstanceSchema>;
export type GameState = z.infer<typeof GameStateSchema>;
export type EventFact = z.infer<typeof EventFactSchema>;
export type Confessional = z.infer<typeof ConfessionalSchema>;
export type EventRecord = z.infer<typeof EventRecordSchema>;
export type LoreFact = z.infer<typeof LoreFactSchema>;
export type RivalryEvidence = z.infer<typeof RivalryEvidenceSchema>;
export type LoreContext = z.infer<typeof LoreContextSchema>;
export type NarrationMemory = z.infer<typeof NarrationMemorySchema>;
export type RunInput = z.infer<typeof RunInputSchema>;
export type Award = z.infer<typeof AwardSchema>;
export type Placement = z.infer<typeof PlacementSchema>;
export type RunRecord = z.infer<typeof RunRecordSchema>;
export type PlaybackSave = z.infer<typeof PlaybackSaveSchema>;
export type SeasonEntry = z.infer<typeof SeasonEntrySchema>;
export type SeasonHistory = z.infer<typeof SeasonHistorySchema>;
export type CastEnvelope = z.infer<typeof CastEnvelopeSchema>;
export type RunEnvelope = z.infer<typeof RunEnvelopeSchema>;
export type HistoryEnvelope = z.infer<typeof HistoryEnvelopeSchema>;
export type WorkspaceBackup = z.infer<typeof WorkspaceBackupSchema>;

