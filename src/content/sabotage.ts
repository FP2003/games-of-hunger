import type { Condition, ContentPack, Effect, EventTemplate } from '../domain';

const chainId = 'surviving-sabotage';
const pending = 'sabotaged-by';
const confronted = 'confronted-saboteur';

export const sabotageMarkers: ContentPack['markers'] = [
  { id: pending, type: 'player', lifetime: 'season', description: 'The living player responsible for the unresolved sabotage.' },
  { id: confronted, type: 'player', lifetime: 'season', description: 'The living saboteur this player has confronted.' },
];

export function rememberSabotage(template: EventTemplate, victim: string, saboteur: string): EventTemplate {
  return {
    ...template,
    chain: { id: chainId, step: 1 },
    conditions: [...template.conditions, { kind: 'marker', role: victim, marker: pending, exists: false }],
    effects: [...template.effects, { kind: 'setMarker', role: victim, marker: pending, value: saboteur }],
  };
}

function scene(id: string, variants: string[], effects: Effect[], weight: number, conditions: Condition[] = []): EventTemplate {
  return {
    id: `sabotage-${id}`, category: 'social', scope: 'local', phases: ['day', 'night'],
    tones: ['dramatic', 'mixed'], roles: [{ id: 'actor' }, { id: 'target' }],
    conditions, effects, variants, weight, cooldown: 4,
  };
}

function betrayal(id: string, variants: string[], weight: number, effects: Effect[] = [], conditions: Condition[] = []): EventTemplate {
  return rememberSabotage(scene(id, variants, [...effects,
    { kind: 'relationship', from: 'target', to: 'actor', trust: -55, grudge: 55, fact: 'betrayal' },
  ], weight, [...conditions, { kind: 'relationship', from: 'target', to: 'actor', minTrust: 0 }]), 'target', 'actor');
}

const sameSaboteur: Condition = { kind: 'marker', role: 'actor', marker: pending, exists: true, value: 'target' };
const firstConfrontation: Condition[] = [sameSaboteur, { kind: 'marker', role: 'actor', marker: confronted, exists: false }];
const markConfrontation: Effect = { kind: 'setMarker', role: 'actor', marker: confronted, value: 'target' };

function confrontationAttack(id: string, variants: string[], effects: Effect[], weight: number): EventTemplate {
  return {
    ...scene(id, variants, effects, weight, [...firstConfrontation, { kind: 'relationship', from: 'actor', to: 'target', minGrudge: 40 }]),
    category: 'conflict', cooldownGroup: 'sabotage-confrontation-attack',
    combat: { attacker: 'actor', method: 'unarmed', useAuthoredWeight: true }, chain: { id: chainId, step: 2 },
  };
}

function resolution(id: string, variants: string[], effects: Effect[], weight: number, conditions: Condition[] = []): EventTemplate {
  return {
    ...scene(id, variants, [...effects,
      { kind: 'removeMarker', role: 'actor', marker: pending },
      { kind: 'removeMarker', role: 'actor', marker: confronted },
    ], weight, [sameSaboteur, ...conditions]),
    chain: { id: chainId, step: 3 },
  };
}

export const sabotageScenes: EventTemplate[] = [
  betrayal('spoiled-rations', [
    '{target.name} leaves a ration pack with {actor.name} while checking the path in {biome}. On the way back, {target.name} sees {actor.name} empty it into the mud and leave the food there.',
    'At a trailside lean-to in {biome}, {actor.name} offers to watch {target.name}\'s rations. When {target.name} returns, {actor.name} tears open the pack in front of {target.object} and grinds the food into the dirt.',
    '{target.name} sits down to share a ration pack at a bench in {biome}. {actor.name} takes the pack, dumps it into a puddle and walks off, leaving {target.name} with an empty wrapper.',
    '{target.name} hands {actor.name} a ration pack at a bench in {biome} and walks to the water. When {target.name} returns, the pack has been split open and its contents trodden into the ground.',
    '{actor.name} offers to carry {target.name}\'s rations along a path in {biome}. At the first stream, {actor.name} tips them into the water and watches them drift away.',
    'In {biome}, {actor.name} offers to split a ration pack with {target.name}. Instead, {actor.name} drops it into a patch of mud and stands on it, smiling.',
    '{target.name} sets a ration pack down beside {actor.name} in {biome} for a moment. By the time {target.name} looks back, {actor.name} has scattered every scrap across the trail.',
    '{actor.name} takes charge of {target.name}\'s rations at a stop in {biome}, then pours the contents over a ledge. {target.name} arrives in time to see the last of it fall.',
  ], 4, [{ kind: 'destroyItem', role: 'target', definitionId: 'ration' }], [{ kind: 'item', role: 'target', definitionId: 'ration' }]),
  betrayal('ruined-blanket', [
    '{actor.name} offers to dry {target.name}\'s blanket in {biome}. When {target.name} comes back, {actor.name} has torn it into strips and hands back a piece too small to use.',
    '{target.name} asks {actor.name} to fetch a blanket from their resting spot in {biome}. Instead, {actor.name} rips it apart in front of {target.object}. They leave separately.',
    'At a stop in {biome}, {actor.name} asks to borrow {target.name}\'s blanket for a moment. Instead of bringing it back, {actor.name} shoves it into the campfire while {target.name} watches from the shelter entrance.',
    '{target.name} hangs a blanket on a line in {biome} and asks {actor.name} to watch it. By the time {target.name} returns, {actor.name} has cut it to ribbons and scattered the pieces.',
    '{actor.name} borrows {target.name}\'s blanket for the night in {biome} and returns it in shreds, claiming a sharp rock was responsible.',
    'Beside a shelter in {biome}, {actor.name} takes {target.name}\'s blanket as though to fold it. Instead, {actor.name} slashes it with a blade and drops the pieces on the ground.',
    '{target.name} turns away for a moment in {biome}, and {actor.name} drags {target.name}\'s blanket over a sharp edge until it splits. The remains are left where {target.name} will find them.',
    '{actor.name} offers to air {target.name}\'s blanket on a branch in {biome}. A little later {target.name} finds it hanging in tatters, with {actor.name} nowhere in sight.',
    'In {biome}, {actor.name} says {target.name}\'s blanket needs mending and takes it aside. What comes back is a heap of loose threads, and the two of them part without a word.',
  ], 4, [{ kind: 'destroyItem', role: 'target', definitionId: 'blanket' }], [{ kind: 'item', role: 'target', definitionId: 'blanket' }]),
  betrayal('false-cache-lead', [
    '{actor.name} points {target.name} toward a supposed supply cache in {biome}. The box is empty. When {target.name} returns, {actor.name} laughs and asks how long it took to pry open the empty box.',
    'In {biome}, {actor.name} sends {target.name} to look for supplies at a painted marker. There is no cache. When {target.name} returns empty-handed, {actor.name} admits making up the whole lead to get some time alone.',
    '{actor.name} claims to have found a food drop beyond a ridge in {biome}. From the ridge, {target.name} sees bare ground and catches sight of {actor.name} watching from below. Back at the trail, {actor.name} admits there was no drop.',
    '{actor.name} swears there is a cache behind a collapsed fence in {biome} and sends {target.name} to dig for it. Nothing is under the rubble, and {actor.name} is gone by the time {target.name} straightens up.',
    'Over a shared meal in {biome}, {actor.name} mentions a stash of food beside an old marker post. {target.name} walks out to it and finds only a ring of bare dirt, and {actor.name} never explains the mistake.',
    '{actor.name} draws a quick map of a hidden supply store in {biome} and presses it into {target.name}\'s hand. The route ends at a blank wall, and the grin on {actor.possessive} face tells {target.name} the map was a joke.',
    '{actor.name} says a supply box was left beneath a fallen tree in {biome}. After a long search that turns up only roots and mud, {target.name} comes back to find {actor.name} resting and perfectly relaxed.',
    '{actor.name} describes a full ration crate waiting at the end of a trail in {biome}. {target.name} follows the description to the last detail and finds no crate. {actor.name} shrugs and says someone else must have beaten them to it.',
    'A rumour of buried supplies in {biome} comes from {actor.name}, who volunteers to keep watch while {target.name} digs. The hole stays empty, and {actor.name} has the grace to look slightly bored.',
  ], 4),
  betrayal('locked-out', [
    '{actor.name} agrees to share a shelter in {biome}. When {target.name} comes back, {actor.name} shuts the door in {target.possessive} face and refuses to open it. {target.name} spends the rest of the stop under an overhang.',
    '{target.name} steps outside a shelter in {biome} to check the approach. {actor.name} slides the door shut behind {target.object}. After hearing {actor.name} claim the shelter for {actor.object}, {target.name} finds cover nearby.',
    'At a shelter in {biome}, {actor.name} goes inside first and promises to hold the door. When {target.name} reaches the entrance, the door is shut. {actor.name} answers the first knock by telling {target.name} to find somewhere else.',
    '{actor.name} and {target.name} reach a shelter in {biome} together. {actor.name} slips in first and drops the latch before {target.name} has crossed the threshold.',
    'In {biome}, {target.name} goes to fetch water while {actor.name} minds a shelter. On the return, the door is wedged shut from inside, and {actor.name} calls out that there is no room left.',
    '{actor.name} offers {target.name} a place out of the weather in a shelter in {biome}. Once {target.name} steps away for a moment, {actor.name} bars the door and pretends not to hear the knocking.',
    'At the entrance of a shelter in {biome}, {actor.name} tells {target.name} to wait while the inside is checked. The bolt slides across, and {target.name} is left standing in the open with no explanation.',
    '{target.name} leaves a bag with {actor.name} inside a shelter in {biome} and goes out to scout. When {target.name} returns, the door will not open and {actor.name} stays silent behind it.',
    'A shared shelter in {biome} becomes a private one when {actor.name} pulls the door closed on {target.name} and leans against it. {target.name} listens to the muffled laughter for a while, then goes looking for another roof.',
  ], 4),
  betrayal('dumped-rope', [
    'While {target.name} checks a path in {biome}, {actor.name} takes the rope entrusted to {actor.object} and tosses it down a slope. {target.name} sees it land below and leaves it there when the slope starts to crumble.',
    '{target.name} leaves a coil of rope beside {actor.name} in {biome}. From the path, {target.name} sees {actor.name} throw it onto a lower ledge. Retrieving it would mean a long climb, so {target.name} leaves it behind.',
    'At a stop in {biome}, {actor.name} offers to carry {target.name}\'s rope. As soon as they reach a ditch, {actor.name} throws it to the bottom. {target.name} sees where it lands but leaves it rather than climb down after it.',
    '{target.name} asks {actor.name} to hold a coil of rope near a drop in {biome}. {actor.name} swings it out over the edge and lets go, and neither of them goes after it.',
    'In {biome}, {actor.name} says {target.name}\'s rope is too heavy to carry and heaves it into a gully. {target.name} sees where it lands but decides the climb is not worth it.',
    '{actor.name} loops {target.name}\'s rope over a shoulder as if to help in {biome}, then drops it into a drainage channel at the first chance. {target.name} watches it vanish beneath the grating.',
    '{target.name} trusts {actor.name} with a length of rope while scouting ahead in {biome}. On the way back, {target.name} finds only a frayed end and a long drop.',
    'Pausing in {biome}, {actor.name} takes {target.name}\'s rope for a closer look and flings it down a ravine. {target.name} scowls at the distance and leaves the rope where it lies.',
  ], 4, [{ kind: 'dropItem', role: 'target', definitionId: 'rope' }], [{ kind: 'item', role: 'target', definitionId: 'rope' }]),
  { ...scene('confrontation', [
    '{actor.name} spots {target.name} in {biome} and demands an explanation for the betrayal. {target.name} admits it was deliberate. {actor.name} walks away before the argument turns into a fight.',
    'At a crossroads in {biome}, {actor.name} calls {target.name} over to answer for the betrayal. {target.name} calls it fair play. {actor.name} says the matter is still open and leaves.',
    '{actor.name} crosses a clearing in {biome} to ask whether {target.name} would do it again. When {target.name} shrugs, {actor.name} says that is all the answer needed. They step away from each other.',
  ], [markConfrontation], 24, firstConfrontation), chain: { id: chainId, step: 2 } },
  confrontationAttack('confrontation-attack-escape', [
    '{actor.name} confronts {target.name} about the betrayal in {biome} and lunges. {target.name} was expecting a fight and is already backing away. {target.name} slips around a corner and escapes unharmed.',
    'When {actor.name} brings up the betrayal in {biome}, {target.name} keeps looking toward the exit. {actor.name} grabs for {target.object}, but {target.name} pulls free and runs before either is hurt.',
    '{target.name} keeps a bench between them when {actor.name} demands answers in {biome}. As {actor.name} comes around it to attack, {target.name} takes the open path and gets away unharmed.',
  ], [
    { kind: 'relationship', from: 'target', to: 'actor', trust: -25, grudge: 35 }, markConfrontation,
  ], 12),
  confrontationAttack('confrontation-attack-fatal', [
    '{actor.name} confronts {target.name} about the betrayal in {biome} and lunges. {target.name} sees the attack coming and backs away, but stumbles at the edge of a ledge. {actor.name} catches up and shoves {target.object} over it. The fall is fatal.',
    '{target.name} edges toward an exit as {actor.name} demands answers in {biome}. {actor.name} rushes before {target.name} reaches it. The struggle ends with {target.name} falling against a stone step and dying from the injury.',
    '{target.name} bolts as the argument over the betrayal turns into an attack in {biome}. {actor.name} catches up at the end of a walkway. In the struggle, {target.name} falls over the side and dies on impact.',
  ], [{ kind: 'eliminate', role: 'target', credit: 'actor' }], 0.36),
  resolution('revenge-supplies', [
    '{actor.name} walks off with {target.name}\'s {item} in {biome}. When {target.name} catches up, {actor.name} calls it repayment for the earlier betrayal and keeps it. Neither presses the matter into a fight.',
    'When {target.name} sets down {item} in {biome}, {actor.name} picks it up and says it is repayment for the betrayal. {target.name} demands it back, but {actor.name} leaves with it.',
    '{actor.name} waits until {target.name} sets {item} beside a trail marker in {biome}, then takes it in full view. {target.name} calls it theft. {actor.name} calls it payback and keeps walking.',
  ], [
    { kind: 'transferItem', from: 'target', to: 'actor', fact: 'transfer' },
    { kind: 'relationship', from: 'target', to: 'actor', trust: -25, grudge: 35 },
    { kind: 'relationship', from: 'actor', to: 'target', trust: 0, grudge: -25, fact: 'revenge' },
  ], 14, [{ kind: 'item', role: 'target' }]),
  resolution('revenge-false-watch', [
    '{actor.name} tells {target.name} that a lookout is watching the main path in {biome}. {target.name} waits for the all-clear until {actor.name} admits there was nobody there and calls it payback for the earlier betrayal.',
    '{actor.name} leaves {target.name} waiting at a blind corner in {biome} for a patrol that never comes. When {target.name} finally steps out, {actor.name} says the wasted time was deliberate.',
    '{actor.name} sends {target.name} to watch an empty trail in {biome} with a promise to signal when a supposed search is over. When {target.name} gives up waiting, {actor.name} admits there was no search. Both walk away.',
  ], [
    { kind: 'relationship', from: 'target', to: 'actor', trust: -20, grudge: 25 },
    { kind: 'relationship', from: 'actor', to: 'target', trust: 0, grudge: -20, fact: 'revenge' },
  ], 14),
  resolution('uneasy-cooperation', [
    'A jammed shelter door in {biome} leaves both {actor.name} and {target.name} standing in the rain. They agree to deal with the betrayal later and lift the door together to get under cover.',
    'A fallen barrier blocks the path in {biome}. {actor.name} tries to shift it alone. When {target.name} offers to take the other end, {actor.name} agrees. They clear the path together and part on better terms.',
    'Wind keeps lifting the edge of a shelter panel in {biome}. {actor.name} holds one end while {target.name} braces the other. When the panel stays put, they agree to share the dry spot for a while.',
  ], [
    { kind: 'relationship', from: 'actor', to: 'target', trust: 35, grudge: -40, fact: 'assistance' },
    { kind: 'relationship', from: 'target', to: 'actor', trust: 20, grudge: -25, fact: 'assistance' },
  ], 22),
];
