import type { BiomeId, ConfessionalSelection, ConfessionalInput, EventNarrativeInput, NarrativeAdapter, PlayerDefinition, RandomSource } from '../domain';
import { deathSiteCallback } from './site-memory';
import { pastSeasonCallback } from './lore';
import { grudgeReactions } from './grudge';
import { injuryAware } from './injury';
import { varyRepeatedPhrases } from '../domain/item-names';
import { ambientWarning } from './ambient';
import { weaponCoverWording } from '../content/weapon-cover';
import { capitalizeFirst, precededByDeterminer, startsSentence, withArticle, type Article } from '../domain/grammar';
import { isWeaponFinaleConvergence, weaponCoverToken, wordingUseCount } from '../domain/situations';

const podiumArrivals = [
  'The arena closes in, pushing them toward the Center Podium.',
  'They meet at the Center Podium.',
  'The open paths lead to the Center Podium.',
  'Their paths cross at the Center Podium.',
  'The Center Podium is still open when they arrive.',
];

const arrivalToken = '{podiumArrival} ';

function podiumArrival({ history, sequence }: EventNarrativeInput): string {
  // Start at a different line as the first convergence shifts between games.
  const arrivals = history?.filter(event => isWeaponFinaleConvergence(event.templateId)) ?? [];
  const firstSequence = arrivals[0]?.sequence ?? sequence;
  return podiumArrivals[(firstSequence + arrivals.length) % podiumArrivals.length];
}

function weaponCover(biome: BiomeId, slot: number, history: EventNarrativeInput['history'] = []): string {
  const lines = weaponCoverWording[biome];
  for (let index = history.length - 1; index >= 0; index--) {
    const { biome: previousBiome, text } = history[index];
    if (previousBiome !== biome || !text) continue;
    const last = lines.findIndex(line => text.startsWith(line));
    if (last >= 0) return lines[(last + 1) % lines.length];
  }
  return lines[slot];
}

function nameValue(player: PlayerDefinition, field: string): string {
  if (field === 'name') return player.name;
  if (field === 'subject') return player.pronouns?.subject ?? 'they';
  if (field === 'object') return player.pronouns?.object ?? 'them';
  if (field === 'possessive') return player.pronouns?.possessive ?? 'their';
  throw new Error(`Unsupported grammatical form: ${field}`);
}
function itemLabel(input: EventNarrativeInput): { name: string; article?: Article } {
  const labelled = (instance: { name: string; definitionId: string }) => {
    // Only a definition-named instance uses the definition's authored article.
    const definition = input.content.items.find(i => i.id === instance.definitionId);
    return { name: instance.name, article: definition?.name === instance.name ? definition.article : undefined };
  };
  const fact = input.facts.find(f => f.itemId || f.itemDefinitionId);
  const instance = [...input.after.items, ...input.before.items].find(i => i.id === fact?.itemId);
  if (instance) return labelled(instance);
  const effect = input.template.effects.find(e => 'definitionId' in e && e.definitionId);
  const definitionId = fact?.itemDefinitionId ?? (effect && 'definitionId' in effect ? effect.definitionId : undefined);
  const definition = input.content.items.find(i => i.id === definitionId);
  if (definition) return { name: definition.name, article: definition.article };
  // Tool-assisted help can change relationships without consuming or moving the
  // held item. Resolve its declared holder instead of using an unrelated item.
  const holders = [
    ...input.template.roles.filter(role => role.itemDefinitionId).map(role => ({ role: role.id, definitionId: role.itemDefinitionId, tag: undefined })),
    ...input.template.conditions.filter(condition => condition.kind === 'item').filter(condition => condition.exists !== false),
  ];
  for (const holder of holders) {
    const held = [...input.after.items, ...input.before.items].find(item => !item.destroyed && item.ownerId === input.bindings[holder.role]
      && (!holder.definitionId || item.definitionId === holder.definitionId)
      && (!holder.tag || input.content.items.find(def => def.id === item.definitionId)?.tags.includes(holder.tag)));
    if (held) return labelled(held);
  }
  return { name: 'the item' };
}
/** Replace in one pass so braces in user names are never parsed as templates. */
export function renderTemplate(authored: string, input: EventNarrativeInput, speaker?: PlayerDefinition): string {
  // Vary the authored wording before names go in, so a player's name is never rewritten.
  const text = varyRepeatedPhrases(authored, input.history);
  const first = input.after.players.find(p => p.id === Object.values(input.bindings)[0]);
  return text.replace(/\{([^{}]+)\}/g, (_match, token: string, offset: number) => {
    const before = text.slice(0, offset);
    if (token === 'podiumArrival') return podiumArrival(input);
    const cover = weaponCoverToken.exec(token);
    if (cover) return weaponCover(first?.biome ?? 'ruins', Number(cover[1]), input.history);
    if (token === 'item') {
      // {item} is a bare noun phrase. Add an indefinite article unless the raw wording already supplies a determiner.
      const label = itemLabel(input);
      const name = varyRepeatedPhrases(label.name, input.history);
      const article = name === label.name ? label.article : undefined;
      const phrase = precededByDeterminer(before) ? name : withArticle(name, article);
      return startsSentence(before) ? capitalizeFirst(phrase) : phrase;
    }
    if (token === 'biome') {
      // Biome names are display titles ("The Tundra"); in running prose the article is lower case.
      const name = input.content.biomes.find(b => b.id === (input.template.category === 'announcement' ? input.template.arena?.biome : first?.biome))?.name ?? 'the arena';
      return startsSentence(before) ? capitalizeFirst(name) : name.replace(/^The /, 'the ');
    }
    const [role, field] = token.split('.');
    const player = role === 'speaker' ? speaker : input.cast.players.find(p => p.id === input.bindings[role]);
    if (!player) throw new Error(`Unbound narrative role: ${role}`);
    return nameValue(player, field);
  });
}

/** One in-run use outweighs any number of earlier-season uses. */
const PRIOR_SEASON_WEIGHT_STEP = 1000;

function pickWording(variants: readonly string[], previous: string | undefined, random: RandomSource): string {
  const alternatives = variants.filter(text => text !== previous);
  return random.pick(alternatives.length ? alternatives : variants);
}

function confessionalFingerprint(text: string, input: ConfessionalInput): string {
  // Compare the spoken line rather than its cast-specific rendering, so two
  // characters cannot repeat the same interview with only a name changed.
  const names = [...input.cast.players.map(player => player.name)].sort((a, b) => b.length - a.length);
  let normalized = text.toLocaleLowerCase();
  for (const name of names) normalized = normalized.replaceAll(name.toLocaleLowerCase(), ' ');
  return normalized.replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');
}

export function renderEvent(input: EventNarrativeInput): { text: string; wording: string } {
  // In-run use dominates; earlier seasons (narration memory) only break ties between equally fresh wordings.
  const count = (text: string, situation?: string | null) => wordingUseCount(text, input.wordingUses, situation) * PRIOR_SEASON_WEIGHT_STEP + wordingUseCount(text, input.priorWordingUses, situation);
  // A convergence reuses an ordinary weapon attack behind an arrival line; count both as the same attack.
  const seen = (text: string, situation?: string | null) => count(text, situation) + (!situation && text.startsWith(arrivalToken) ? count(text.slice(arrivalToken.length)) : 0);
  const uses = input.template.variants.map((text, index) => seen(text, input.template.variantSituations?.[index]));
  const leastUsed = Math.min(...uses);
  const leastUsedSituation = input.template.variants.filter((_, index) => uses[index] === leastUsed);
  // Wordings that share a situation count together; within it, favour those this run has not shown.
  const leastShown = Math.min(...leastUsedSituation.map(text => seen(text)));
  const pool = leastUsedSituation.filter(text => seen(text) === leastShown);
  const alternatives = pool.filter(text => text !== input.previousWording);
  // Use all available situations before returning to familiar ones. Raw text
  // shared by regional templates participates in the same per-run count.
  const wording = input.random.pick(alternatives.length ? alternatives : pool);
  let text = ambientWarning(injuryAware(wording, renderTemplate(wording, input), input, renderTemplate), input);
  const siteCallback = deathSiteCallback(input);
  if (siteCallback) text += ` ${siteCallback}`;
  const name = (id: string | undefined) => input.cast.players.find(p => p.id === id)?.name;
  for (const reaction of grudgeReactions(input)) text += ` ${reaction}`;
  for (const fact of input.facts.filter(f => f.type === 'revenge' && f.sourceRunId)) {
    const actor = name(fact.actorId), target = name(fact.targetId);
    if (actor && target) text += ` For ${actor}, this settles a score with ${target} from an earlier season.`;
  }
  const tinTransfer = input.facts.find(f => f.type === 'curse' && f.targetId && input.content.items.find(i => i.id === f.itemDefinitionId)?.curse === 'tin' && input.facts.some(t => (t.type === 'transfer' || t.type === 'theft') && t.itemId === f.itemId));
  if (tinTransfer) {
    const former = input.cast.players.find(p => p.id === tinTransfer.targetId)?.name;
    const current = input.cast.players.find(p => p.id === tinTransfer.actorId)?.name;
    if (former && current) text += ` As the Whispering Tin changes hands, its curse deepens ${former}'s resentment toward ${current}.`;
  }
  const historical = pastSeasonCallback(input);
  if (historical) text += ` ${historical}`;
  return { text, wording };
}

export function selectConfessional(input: ConfessionalInput): ConfessionalSelection | null {
  const involved = new Set(Object.values(input.bindings));
  const justEliminated = new Set(input.before.players.filter(p => p.alive && !input.after.players.find(a => a.id === p.id)?.alive).map(p => p.id));
  const candidates: { template: typeof input.content.confessionals[number]; player: PlayerDefinition; exit: boolean; variants: string[]; priority: number; bindings: Record<string, string> }[] = [];
  const heardBefore = new Set(input.priorConfessionals);
  const usedTexts = new Set(input.usedTexts);
  const usedSayings = new Set([...usedTexts].map(text => confessionalFingerprint(text, input)));
  const openerOf = (fingerprint: string) => fingerprint.split(' ').slice(0, 2).join(' ');
  const recentOpeners = new Set([...usedTexts].slice(-3).map(text => openerOf(confessionalFingerprint(text, input))));
  const aliveAfter = input.after.players.filter(p => p.alive).length;
  const finalKill = input.phase.kind === 'finale' && justEliminated.size > 0 && aliveAfter === 1;
  // Reactions follow the main consequence, rather than incidental travel or loot.
  const priorities: Record<string, number> = { elimination: 10, revenge: 9, betrayal: 8, grudge: 7, theft: 6, curse: 5, alliance: 4, assistance: 3, acquire: 2, move: 1 };
  for (const template of input.content.confessionals) {
    if (template.idea && input.usedIdeas?.includes(template.idea)) continue;
    if (input.personalityEnabled === false && template.traits.length) continue;
    if (template.eventIds && !template.eventIds.includes(input.template.id)) continue;
    if (template.finalKill && !finalKill) continue;
    // Interview lines with different wording can still make the same point.
    // Leave a little more space before a character returns to that topic.
    if (input.sequence - (input.lastUsed[template.id] ?? -Infinity) < Math.max(template.cooldown, 16)) continue;
    const triggering = input.facts.filter(f => template.triggers.includes(f.type));
    if (!triggering.length) continue;
    // Quiet reflection does not describe an attack or an environmental close call.
    if (!template.eventIds && triggering.every(f => f.type === 'survival')
      && (input.template.combat || input.template.id.endsWith('-hazard-escape')
        || ['forest-boar-escape', 'mountains-wolves-escape', 'swamp-crocodile-escape', 'pitfall-survived'].includes(input.template.id)
        || input.template.category === 'hazard')) continue;
    for (const player of input.cast.players) {
      if (template.speakerRole && input.bindings[template.speakerRole] !== player.id) continue;
      if (!involved.has(player.id) || input.usedThisPhase.includes(player.id)) continue;
      const alive = input.after.players.find(p => p.id === player.id)?.alive;
      const exit = justEliminated.has(player.id);
      if (template.speaker === 'eliminated' ? !exit : !alive) continue;
      if (template.speaker === 'actor' && !triggering.some(f => f.actorId === player.id)) continue;
      if (template.speaker === 'target' && !triggering.some(f => f.targetId === player.id)) continue;
      if (template.traits.length && !template.traits.some(t => player.traits.includes(t))) continue;
      // Relationship-specific wording needs a real counterpart in this event.
      // Filter facts too, so an unrelated consequence cannot supply its priority.
      const eligibleFacts = triggering.filter(fact => {
        if (!template.relationship) return true;
        const otherId = fact.actorId === player.id ? fact.targetId : fact.targetId === player.id ? fact.actorId : undefined;
        if (!otherId || otherId === player.id || !input.cast.players.some(p => p.id === otherId)) return false;
        const opinion = (template.relationshipBasis === 'before' ? input.before : input.after).relationships.find(r => r.from === player.id && r.to === otherId) ?? { trust: 0, grudge: 0 };
        const gate = template.relationship;
        return (gate.minTrust === undefined || opinion.trust >= gate.minTrust)
          && (gate.maxTrust === undefined || opinion.trust <= gate.maxTrust)
          && (gate.minGrudge === undefined || opinion.grudge >= gate.minGrudge)
          && (gate.maxGrudge === undefined || opinion.grudge <= gate.maxGrudge);
      });
      if (!eligibleFacts.length) continue;
      // The rival comes from this speaker's triggering fact, even when event
      // roles point at somebody else (for example, an ally killed by a rival).
      const rival = triggering.find(f => (f.type === 'nemesis' || f.type === 'grudge') && f.actorId === player.id
        && f.targetId !== player.id && input.cast.players.some(p => p.id === f.targetId))?.targetId;
      const bindings = { ...input.bindings };
      delete bindings.rival;
      if (rival) bindings.rival = rival;
      delete bindings.other;
      const factCounterpart = eligibleFacts.flatMap(f => f.actorId === player.id ? [f.targetId] : f.targetId === player.id ? [f.actorId] : [])
        .find(id => id && id !== player.id && input.cast.players.some(p => p.id === id));
      const others = [...involved].filter(id => id !== player.id);
      const counterpart = factCounterpart ?? (template.eventIds?.length && others.length === 1 ? others[0] : undefined);
      if (counterpart) bindings.other = counterpart;
      const fresh = [...new Set(template.variants)].flatMap(text => {
        if (text.includes('{other.') && !counterpart) return [];
        if (text.includes('{rival.') && !rival) return [];
        const rendered = confessionalFingerprint(renderTemplate(text, { ...input, bindings }, player), input);
        return usedSayings.has(rendered) ? [] : [{ text, opener: openerOf(rendered) }];
      });
      // Avoid starting like any of the last three interviews; keep them all if that would leave nothing.
      const varied = fresh.filter(variant => !recentOpeners.has(variant.opener));
      const rested = varied.length ? varied : fresh;
      // Prefer lines no recent season has spoken; fall back freely when the pool is exhausted.
      const unheard = rested.filter(variant => !heardBefore.has(variant.text));
      const variants = (unheard.length ? unheard : rested).map(variant => variant.text);
      const relevant = eligibleFacts.filter(f => template.speaker === 'actor' ? f.actorId === player.id : template.speaker === 'target' ? f.targetId === player.id
        : f.type === 'assistance' || f.type === 'alliance' ? f.actorId === player.id || f.targetId === player.id : true);
      if (!relevant.length) continue;
      candidates.push({ template, player, exit, variants, bindings, priority: Math.max(...relevant.map(f => priorities[f.type] ?? 0)) });
    }
  }
  if (!candidates.length) return null;
  // Personality-specific authored reactions get a larger share, while a cast
  // with no traits still has appropriate generic interviews.
  const priority = Math.max(...input.facts.map(fact => priorities[fact.type] ?? 0));
  // A speaker who caused or suffered a high-stakes fact (kill, revenge,
  // betrayal, theft) may only answer about that fact, never with quiet filler.
  const stakes = (playerId: string) => Math.max(0, ...input.facts.filter(f => f.actorId === playerId || f.targetId === playerId).map(f => priorities[f.type] ?? 0));
  const primary = candidates.filter(c => c.priority === priority && c.variants.length && (stakes(c.player.id) < priorities.theft || c.priority >= stakes(c.player.id)));
  if (!primary.length) return null;
  // The decisive finale kill is answered by the victor or the runner-up before anything else.
  const decisive = finalKill ? primary.filter(c => c.template.finalKill) : [];
  if (decisive.length) {
    const chosen = input.random.pick(decisive);
    const wording = pickWording(chosen.variants, input.lastWording?.[chosen.template.id], input.random);
    return { templateId: chosen.template.id, speakerId: chosen.player.id, exit: chosen.exit, text: renderTemplate(wording, { ...input, bindings: chosen.bindings }, chosen.player), wording, idea: chosen.template.idea };
  }
  // Authored scene matches take precedence over broad personality reactions.
  // A victim's own cause-of-death, rival or betrayal reaction outranks the
  // killer's, and in the finale the loser is heard before the killer.
  const weightyExit = primary.filter(c => c.exit && c.template.eventIds?.length && (input.phase.kind === 'finale' || c.template.relationship));
  const contextual = weightyExit.length ? weightyExit : primary.filter(c => c.template.eventIds?.length);
  const grounded = contextual.filter(c => c.template.relationship);
  const pool = grounded.length ? grounded : contextual.length ? contextual : primary;
  const specific = pool.filter(c => c.template.traits.length);
  const chosen = input.random.pick(specific.length ? specific : pool);
  const wording = pickWording(chosen.variants, input.lastWording?.[chosen.template.id], input.random);
  return { templateId: chosen.template.id, speakerId: chosen.player.id, exit: chosen.exit, text: renderTemplate(wording, { ...input, bindings: chosen.bindings }, chosen.player), wording, idea: chosen.template.idea };
}

export const narrativeAdapter: NarrativeAdapter = { renderEvent, selectConfessional };
