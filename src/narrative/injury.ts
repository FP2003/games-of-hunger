import type { EventNarrativeInput } from '../domain';
import { knockoutMarker } from '../domain/knockout';
import { injuredPatterns, injuredWording, woundAsides, woundMarkers, woundNouns, woundStrains, type WoundMarker } from '../content/injury-wording';

/** Strenuous movement a wound should show in; mirrors the verbs the repetition audit looks for. */
export const strenuousMovement = /\b(sprints?|sprinting|leaps?|leaping|vaults?|vaulting|climbs?|climbing|dashes|dashing|races|racing|scrambles up|jumps?|jumping|bounds)\b/i;
/** Prose that already refers to the injury. */
export const injuryMention = /\b(limp|limps|limping|ankle|wound|wounded|bleed|bleeding|bandage|injur\w*|hurt|stitches|blood|favouring|favoring)\b/i;

interface Hurt { role: string; marker: WoundMarker }

/** Bleeding or sprained players bound to this event, in role order, judged by their state before it. */
function hurtRoles(input: EventNarrativeInput): Hurt[] {
  const found: Hurt[] = [];
  for (const [role, id] of Object.entries(input.bindings)) {
    const markers = input.before.players.find(player => player.id === id)?.markers;
    const marker = markers && woundMarkers.find(name => markers[name]);
    if (marker) found.push({ role, marker });
  }
  return found;
}

/**
 * Let a hurt player's wound show in strenuous scenes. Replaces the rendered
 * sentence with an authored injury-aware version of the same wording, or adds
 * one aside when the scene still moves hard without mentioning the injury.
 * Never draws random numbers: the wording stream feeds scene selection.
 */
export function injuryAware(wording: string, rendered: string, input: EventNarrativeInput, render: (template: string, input: EventNarrativeInput) => string): string {
  if (input.template.category === 'announcement') return rendered;
  const hurt = hurtRoles(input);
  if (!hurt.length) return rendered;
  // A stable pseudo-random spread over alternatives; sequence changes every event.
  const pick = <T>(options: readonly T[], salt: number) => options[(input.sequence * 7 + salt * 3 + input.template.id.length) % options.length];
  const authored = injuredWording[wording];
  const patterned = injuredPatterns.find(entry => entry.pattern.test(wording));
  const other = (role: string) => (role === 'actor' ? 'target' : 'actor');
  const match = authored
    ? hurt.find(entry => entry.role === authored.role) && { entry: hurt.find(entry => entry.role === authored.role)!, options: authored.alternatives }
      || (authored.otherAlternatives && hurt.find(entry => entry.role === other(authored.role)) && { entry: hurt.find(entry => entry.role === other(authored.role))!, options: authored.otherAlternatives })
    : patterned && hurt.find(entry => entry.role === patterned.role) && { entry: hurt.find(entry => entry.role === patterned.role)!, options: [wording.replace(patterned.pattern, patterned.replacement)] };
  if (match) {
    const alternative = pick(match.options, 1)
      .replaceAll('{wound}', woundNouns[match.entry.marker])
      .replaceAll('{strain}', pick(woundStrains[match.entry.marker], 2));
    return render(alternative, input);
  }
  if (!strenuousMovement.test(rendered) || injuryMention.test(rendered)) return rendered;
  // The aside describes someone still on their feet; never a player this event eliminates or knocks out.
  const standing = hurt.filter(entry => {
    const after = input.after.players.find(player => player.id === input.bindings[entry.role]);
    return after?.alive && !after.markers[knockoutMarker];
  });
  const [who] = standing;
  if (!who) return rendered;
  return `${rendered} ${render(pick(woundAsides[who.marker], 3).replaceAll('{who.', `{${who.role}.`), input)}`;
}
