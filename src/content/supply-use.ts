import type { Condition, Effect, EventTemplate } from '../domain';
import { lootWeaponIdSet } from './weapon-catalogue';
import { rareExplosiveIds, rareExplosiveFindMultiplier } from './loot-rarity';
import { woundSites } from './encounters';

export const stapleSupplies = new Set(['ration', 'flask', 'blanket']);

/** Stock up only when the retained supply is missing. Scheduled public drops
 * remain available: their ground supplies are for other contestants as well. */
export function withSupplyBalance(template: EventTemplate): EventTemplate {
  if (template.schedule) return template;
  const retained = template.effects.filter(effect => effect.kind === 'createItem' && stapleSupplies.has(effect.definitionId)
    && !template.effects.some(later => (later.kind === 'dropItem' || later.kind === 'consumeItem' || later.kind === 'destroyItem') && later.role === effect.role && later.definitionId === effect.definitionId));
  const missing: Condition[] = retained.map(effect => {
    if (effect.kind !== 'createItem') throw new Error('Expected a supply creation effect');
    return { kind: 'item', role: effect.role, definitionId: effect.definitionId, exists: false };
  });
  const ordinaryPickup = template.phases.some(phase => phase === 'day' || phase === 'night')
    && (retained.length > 0 || template.effects.some(effect => effect.kind === 'acquireItem' && !effect.from && (!effect.definitionId || stapleSupplies.has(effect.definitionId))));
  const weaponFind = template.roles.length === 1 && template.phases.some(phase => phase === 'day' || phase === 'night') &&
    template.effects.some(effect => effect.kind === 'createItem' && (lootWeaponIdSet.has(effect.definitionId) || rareExplosiveIds.has(effect.definitionId)));
  const rareFind = (template.id.endsWith('-find') || template.phases.includes('opening')) &&
    template.effects.some(effect => effect.kind === 'createItem' && rareExplosiveIds.has(effect.definitionId));
  return { ...template, conditions: [...template.conditions, ...missing,
    ...(weaponFind ? [{ kind: 'item' as const, role: 'actor', tag: 'weapon', exists: false }] : [])], weight: template.weight * (ordinaryPickup && !template.id.startsWith('sponsor-gift-') ? 0.55 : 1) * (rareFind ? rareExplosiveFindMultiplier : 1) };
}

function use(id: string, item: string, variants: string[], effects: Effect[], options: Partial<EventTemplate> = {}): EventTemplate {
  return { id: `supplies-${id}`, category: 'survival', phases: ['day', 'night'], tones: ['dramatic', 'absurd', 'mixed'], scope: 'local', roles: [{ id: 'actor' }],
    conditions: [{ kind: 'item', role: 'actor', definitionId: item }], effects, weight: effects.some(effect => effect.kind === 'consumeItem') ? 3 : 0.75, cooldown: 4, variants, ...options };
}
const consume = (definitionId: string): Effect[] => [{ kind: 'consumeItem', role: 'actor', definitionId }];
const sharing = (definitionId: string): Pick<EventTemplate, 'weight' | 'roles' | 'conditions'> => ({
  weight: 12,
  roles: [{ id: 'actor' }, { id: 'target' }],
  conditions: [{ kind: 'item', role: 'actor', definitionId },
    { kind: 'relationship', from: 'actor', to: 'target', minTrust: 0 },
    { kind: 'relationship', from: 'target', to: 'actor', minTrust: 0 }],
});
const gratitude: Effect[] = [
  { kind: 'relationship', from: 'target', to: 'actor', trust: 15, grudge: 0, fact: 'assistance' },
  { kind: 'relationship', from: 'actor', to: 'target', trust: 10, grudge: 0 },
];
const bandageSharing = sharing('bandage');

export const supplyUseScenes: EventTemplate[] = [
  use('meal', 'ration', [
    '{actor.name} finds cover in {biome}, opens the rations and eats the whole pack before moving on.',
    'At a sheltered stop in {biome}, {actor.name} finishes the rations instead of carrying them through another round.',
    '{actor.name} tears open the ration pack in {biome} and makes a meal of its contents, leaving only the wrapper.',
    'The food in {actor.name}\'s pack finally gets used in {biome}. {actor.name} eats the rations down to the last crumb.',
    '{actor.name} pauses beside the trail in {biome} and eats the rations. The empty wrapper goes back into the pack.',
    'In {biome}, {actor.name} unwraps the rations and eats slowly, finishing the pack before returning to the trail.',
    '{actor.name} settles out of sight in {biome} and finishes a ration pack. There is one less meal to carry now.',
  ], consume('ration')),
  use('drink', 'flask', [
    '{actor.name} stops in {biome} and drinks the remaining clean water from the flask, setting the empty container aside.',
    'A quiet corner of {biome} gives {actor.name} time to finish the water in the flask. The empty container is left behind.',
    '{actor.name} unscrews the flask in {biome} and drains its clean water in slow mouthfuls, leaving the empty flask beside the trail.',
    'In {biome}, {actor.name} finally uses the water being carried around. After the last swallow, the empty flask is set aside.',
    '{actor.name} checks the path in {biome}, then drinks the last of the flask\'s water and leaves the empty container behind.',
    'The water flask comes out during {actor.name}\'s rest in {biome}. {actor.name} finishes its contents and sets the empty flask down.',
    '{actor.name} takes a drink beside the trail in {biome}, then finishes the remaining water. The empty flask stays at the resting place.',
  ], consume('flask')),
  ...woundSites.flatMap(site => {
    const marker = `bleeding-${site}`;
    return [
      use(`bandage-${site}`, 'bandage', [
        `{actor.name} takes cover in {biome} and uses the {item} from the pack on the earlier ${site} wound. The bleeding stops, though it still hurts to move.`,
        `At a quiet stop in {biome}, {actor.name} opens the {item} and dresses the ${site} wound. By the time {actor.name} stands, the bleeding has stopped.`,
        `{actor.name} makes it to shelter in {biome} and uses the {item} on the bleeding ${site}. The dressing holds, and {actor.name} rests a while.`,
        `The earlier ${site} wound is still bleeding when {actor.name} stops in {biome}. {actor.name} takes out the {item} and uses it to stop the bleeding.`,
        `{actor.name} opens the pack at a trail marker in {biome} and uses the {item} on the ${site} wound. The pain remains, but the bleeding stops.`,
        `With a clear view of the path in {biome}, {actor.name} sits down to dress the ${site} wound. The {item} stops the bleeding.`,
        `{actor.name} puts the rest of the supplies aside in {biome} and uses the {item} on the earlier ${site} wound. The bleeding stops before {actor.name} sets out.`,
      ], [...consume('bandage'), { kind: 'removeMarker', role: 'actor', marker }], {
        weight: 19,
        conditions: [{ kind: 'item', role: 'actor', definitionId: 'bandage' }, { kind: 'marker', role: 'actor', marker, exists: true }],
      }),
      use(`bandage-${site}-help`, 'bandage', [
        `{actor.name} finds {target.name} bleeding from the ${site} in {biome} and offers the {item}. {target.name} accepts, and {actor.name} stops the bleeding.`,
        `At a sheltered stop in {biome}, {actor.name} uses the {item} to dress {target.name}'s ${site} wound. The bleeding stops, and they talk while {target.name} rests.`,
        `{target.name} is still bleeding from the ${site} in {biome}. {actor.name} spends the {item} from the pack to stop the bleeding.`,
        `{actor.name} spots {target.name} sitting off the trail in {biome} with a bleeding ${site} wound. {actor.name} uses the {item} on the wound until the bleeding stops.`,
        `{target.name} asks for help with a ${site} wound in {biome}. {actor.name} takes out the {item} and dresses the wound. The bleeding stops before they part.`,
        `In {biome}, {actor.name} gives up the {item} to treat {target.name}'s ${site} wound. The dressing holds, and {target.name} thanks {actor.name}.`,
        `{actor.name} helps {target.name} settle beside the trail in {biome} and uses the {item} on the ${site} wound. The bleeding stops, though {target.name} still needs rest.`,
      ], [...consume('bandage'), { kind: 'removeMarker', role: 'target', marker }, ...gratitude], {
        ...bandageSharing, category: 'social', weight: 16,
        conditions: [...bandageSharing.conditions, { kind: 'marker', role: 'target', marker, exists: true }],
      }),
    ];
  }),
  use('shared-meal', 'ration', [
    '{actor.name} opens a ration pack in {biome} and splits it with {target.name}. They finish the food together and part on better terms.',
    'In {biome}, {actor.name} offers {target.name} half of the carried rations. Between them, they eat the whole pack.',
    '{target.name} watches the trail in {biome} while {actor.name} divides a ration pack. They each eat a share, leaving no food in the wrapper.',
    '{actor.name} invites {target.name} to a brief meal in {biome}. The rations are shared and finished, earning a grateful nod.',
    'One ration pack becomes a meal for two in {biome} when {actor.name} shares it with {target.name}. Nothing remains to put away.',
    '{actor.name} hands half the rations to {target.name} at a stop in {biome}. They eat both portions and agree the company helped.',
    'At a resting place in {biome}, {actor.name} shares the rations with {target.name}. They finish the pack and leave a little more willing to cooperate.',
  ], [...consume('ration'), ...gratitude], sharing('ration')),
  use('shared-water', 'flask', [
    '{actor.name} offers {target.name} the water flask in {biome}. They take turns drinking until it is empty, then set the container aside.',
    'At a stop in {biome}, {actor.name} shares the flask\'s remaining water with {target.name}. They finish it and leave the empty flask behind.',
    '{target.name} accepts a drink from {actor.name} in {biome}. They split the remaining water and set down the empty flask, grateful for the truce.',
    '{actor.name} passes the water flask to {target.name} in {biome}, keeping a final share for the return pass. With both shares drunk, the empty container is left behind.',
    'The last of {actor.name}\'s water is shared with {target.name} beside the trail in {biome}. They finish it together and put the empty flask aside.',
    '{actor.name} and {target.name} take turns with the water flask during a rest in {biome}. When the water is gone, they leave the empty container at the stop.',
    'In {biome}, {actor.name} divides the remaining flask water with {target.name}. They drink both shares and set the empty flask down before leaving on friendlier terms.',
  ], [...consume('flask'), ...gratitude], sharing('flask')),
  use('blanket-windbreak', 'blanket', [
    '{actor.name} stretches the blanket between low supports in {biome}, rests behind the windbreak, then folds it away.',
    'In {biome}, {actor.name} anchors the blanket as a low windscreen and rests in its lee before packing it again.',
    '{actor.name} puts the blanket to work in {biome}, pinning its corners into a windbreak. After a sheltered pause, the blanket goes back into the pack.',
    'The breeze in {biome} makes {actor.name} stop and rig the blanket across a low gap. {actor.name} rests behind it, then takes it down.',
    '{actor.name} props the blanket up in {biome} to block the wind at a resting place. The blanket is packed away afterward.',
    'Using the blanket as a windscreen, {actor.name} rests out of the breeze in {biome}. Before leaving, {actor.name} retrieves it.',
    '{actor.name} secures the blanket close to the ground in {biome} and rests behind it. The makeshift windbreak is folded and carried away.',
  ], [], { phases: ['day'] }),
  use('blanket-night', 'blanket', [
    '{actor.name} wraps the blanket around {actor.possessive} shoulders in {biome} and settles down for the night with it tucked close.',
    'Night in {biome} gives {actor.name}\'s blanket a purpose. {actor.name} folds it around {actor.possessive} body and rests beneath it.',
    '{actor.name} spreads the blanket over a sheltered sleeping spot in {biome}, then curls beneath it for the night.',
    'In {biome}, {actor.name} tucks the blanket around {actor.possessive} sleeping place and rests under its reflective lining.',
    '{actor.name} pulls the blanket from the pack in {biome} and wraps up before settling into a sheltered corner for the night.',
    'A rustle of foil marks {actor.name}\'s bedtime in {biome}. The blanket is drawn close and used as a cover.',
    '{actor.name} finds a spot out of the wind in {biome} and settles beneath the blanket, keeping it wrapped around {actor.possessive} shoulders.',
  ], [], { phases: ['night'] }),
  use('blanket-shade', 'blanket', [
    '{actor.name} rigs the blanket above a resting place in {biome} and waits in its shade, taking it down before leaving.',
    'In {biome}, {actor.name} stretches the blanket between two supports for shade. After resting beneath it, {actor.name} packs it again.',
    '{actor.name} turns the blanket into a low sunshade in {biome}, resting under it before folding it away.',
    'The glare in {biome} sends {actor.name} beneath an awning made from the blanket. When the rest ends, the blanket is retrieved.',
    '{actor.name} props the blanket overhead in {biome} and sits in the patch of shade it casts, then rolls it up for the road.',
    'A blanket becomes a temporary roof in {biome}. {actor.name} rests in its shadow and takes it along when setting out again.',
    '{actor.name} secures the blanket above a hollow in {biome}, using its shade for a pause before packing the blanket away.',
  ], [], { phases: ['day'], conditions: [{ kind: 'item', role: 'actor', definitionId: 'blanket' }, { kind: 'biome', role: 'actor', biomes: ['desert'] }] }),
];
