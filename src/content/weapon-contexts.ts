import { weaponNames } from './weapon-expansion';
import { expandedWeaponOutcomes } from './weapon-outcomes';
import { woundClause } from './weapon-clauses';

/** Every situation preserves the held weapon, ownership outcome and wound site.
 * Scenery supplies cover and leverage; no extra equipment enters inventory. */
export const weaponContextWording: Record<string, readonly string[]> = {};
const profiles: Record<string, { hit: (site: string, slot: number) => string; fatal: string; miss: string; seized: string }> = {
  bow: { hit: site => `fires an arrow into {target.name}'s ${site}`, fatal: `fires an arrow into {target.name}'s chest`, miss: 'releases an arrow toward {target.name}', seized: 'drives an arrow into {target.possessive} chest' },
  crossbow: { hit: site => `fires a crossbow bolt into {target.name}'s ${site}`, fatal: `fires a crossbow bolt into {target.name}'s chest`, miss: 'fires the crossbow toward {target.name}', seized: 'fires a bolt into {target.possessive} chest' },
  knife: { hit: site => `stabs {target.name} in the ${site} with the hunting knife`, fatal: `stabs {target.name} in the chest with the hunting knife`, miss: 'lunges toward {target.name} with the hunting knife', seized: 'stabs {target.object} in the chest' },
  spear: { hit: site => `thrusts the spear into {target.name}'s ${site}`, fatal: `thrusts the spear into {target.name}'s chest`, miss: 'thrusts the spear toward {target.name}', seized: 'drives it into {target.possessive} chest' },
  axe: { hit: (site, slot) => [`cuts {target.name} across the ${site} with the hand axe`, `chops at {target.name}'s ${site} with the hand axe and connects`, `catches {target.name}'s ${site} with the hand axe`][slot % 3], fatal: 'strikes {target.name} in the head with the hand axe', miss: 'swings the hand axe toward {target.name}', seized: 'strikes {target.object} in the head' },
  club: { hit: (site, slot) => `${['strikes', 'hits', 'whacks'][slot % 3]} {target.name}'s ${site} with the wooden club${woundClause('club', slot)}`, fatal: 'strikes {target.name} in the head with the wooden club', miss: 'swings the wooden club toward {target.name}', seized: 'strikes {target.object} in the head' },
  machete: { hit: (site, slot) => [`slashes {target.name}'s ${site} with the machete`, `cuts {target.name} across the ${site} with the machete`, `opens a cut in {target.name}'s ${site} with the machete`][slot % 3], fatal: 'strikes {target.name} in the neck with the machete', miss: 'swings the machete toward {target.name}', seized: 'strikes {target.object} in the neck' },
  mace: { hit: (site, slot) => `${['hits', 'strikes', 'catches'][slot % 3]} {target.name}'s ${site} with the spiked mace${woundClause('mace', slot)}`, fatal: 'strikes {target.name} in the head with the spiked mace', miss: 'swings the spiked mace toward {target.name}', seized: 'strikes {target.object} in the head' },
};

// Wound sites have separate situations, so changing the wound does not replay
// the same obstacle-and-escape choreography. All are local and leave bleeding.
const injurySituations: Record<string, readonly ((hit: string) => string)[]> = {
  thigh: [
    hit => `{target.name} is climbing a cut bank in {biome} when {actor.name} ${hit}. {target.name} lets go and slides to the lower path, thigh bleeding.`,
    hit => `{actor.name} and {target.name} argue over a trail junction in {biome}. {actor.name} ${hit}. {target.name} gives up the junction and limps away with an open thigh wound.`,
    hit => `{target.name} kneels to free a snagged boot in {biome}. {actor.name} ${hit}. {target.name} leaves the boot lace behind and crawls through a fence gap, thigh bleeding.`,
    hit => `{target.name} steps over a low ditch in {biome}, and {actor.name} ${hit}. {target.name} drops into the ditch and follows it out of sight with a bleeding thigh.`,
    hit => `An empty delivery sack distracts {target.name} in {biome}. {actor.name} ${hit}. {target.name} throws the sack in {actor.possessive} face and gets away with a bleeding thigh.`,
    hit => `The two meet by surprise at a rubble heap in {biome}. {actor.name} ${hit}. {target.name} rolls down the far side and escapes with a bleeding thigh.`,
    hit => `{target.name} is crouched in a shallow recess in {biome}. {actor.name} ${hit}. {target.name} kicks rubble at the entrance and crawls out the other end, thigh bleeding.`,
    hit => `{target.name} tries to block a shelter doorway in {biome}. {actor.name} ${hit}. {target.name} falls back inside and braces the door shut, thigh still bleeding.`,
    hit => `{actor.name} waits behind an embankment in {biome}. As {target.name} passes, {actor.name} ${hit}. {target.name} crawls away along the bank with a bleeding thigh.`,
  ],
  shoulder: [
    hit => `{target.name} peers through a shelter window in {biome}. {actor.name} ${hit}. {target.name} drops below the sill and backs away along the wall with a bleeding shoulder.`,
    hit => `{target.name} reaches for the top of a boundary fence in {biome}. {actor.name} ${hit}. {target.name} drops down and slips behind the solid lower panels, shoulder bleeding.`,
    hit => `{target.name} stops beside a discarded announcement horn in {biome}. {actor.name} ${hit}. {target.name} kicks the horn downhill and runs the other way with a bleeding shoulder.`,
    hit => `{target.name} turns to face {actor.name} in an open lane in {biome}. {actor.name} ${hit}. {target.name} throws a loose sleeve at {actor.object} and runs, shoulder bleeding.`,
    hit => `{target.name} is working a loose slat out of a shelter wall in {biome}. {actor.name} ${hit}. {target.name} tears the slat free and squeezes out, shoulder bleeding.`,
    hit => `{target.name} climbs a low mound in {biome} for a better view. {actor.name} ${hit}. {target.name} kicks gravel down the slope and escapes with a bleeding shoulder.`,
    hit => `The two face off beside an empty crate in {biome}. {actor.name} ${hit}. {target.name} drops the crate lid across the path and retreats with a bleeding shoulder.`,
    hit => `{target.name} stops in {biome} to rub grit from an eye. {actor.name} ${hit}. {target.name} kicks up dust and escapes behind it, shoulder bleeding.`,
    hit => `{actor.name} catches {target.name} at a fork in {biome} and ${hit}. {target.name} starts down one branch, doubles back and leaves by the other, shoulder bleeding.`,
  ],
  side: [
    hit => `{target.name} squeezes between two boundary posts in {biome}. {actor.name} ${hit}. {target.name} pushes through and drops the crossbar behind, escaping with a bleeding side.`,
    hit => `{target.name} bends to look inside an empty crate in {biome}. {actor.name} ${hit}. {target.name} shoves the crate into the way and gets clear, side bleeding.`,
    hit => `{target.name} reaches across a low wall in {biome}. {actor.name} ${hit}. {target.name} drops back and crawls along the wall to safety, side bleeding.`,
    hit => `{target.name} crawls out from under a shelter in {biome}. {actor.name} ${hit}. {target.name} backs into the crawlspace and finds another way out, side bleeding.`,
    hit => `{target.name} balances on a dry drainage lip in {biome}. {actor.name} ${hit}. {target.name} drops to the channel below and follows it out of sight, side bleeding.`,
    hit => `{target.name} sidesteps what looks like a tripwire in {biome}. {actor.name} ${hit}. {target.name} pulls the wire across the path and escapes with a bleeding side.`,
    hit => `{target.name} circles an abandoned sign base in {biome}. {actor.name} ${hit}. {target.name} vaults the low footing and gets away with a bleeding side.`,
    hit => `{target.name} is resting in a hollow in {biome} when {actor.name} ${hit}. {target.name} kicks the loose bedding at {actor.object} and flees, side bleeding.`,
    hit => `{actor.name} catches {target.name} at the mouth of a narrow passage in {biome} and ${hit}. {target.name} wriggles through and comes out the far end with a bleeding side.`,
  ],
};

// One barrier per weapon, so the obstacle in a wording differs from weapon to weapon.
const barriers = ['a crumbling wall', 'a waist-high wall', 'a broken wall', 'a half-fallen wall', 'a squat brick wall', 'a ruined wall', 'a patched wall', 'a stretch of old wall'];
for (const [index, [id, p]] of Object.entries(profiles).entries()) {
  const weapon = weaponNames[id];
  // "The bow and arrows wound" does not read; name what hit instead.
  const strike = id === 'bow' ? 'arrow' : weapon;
  const barrier = (text: string) => text.replaceAll('a low wall', barriers[index % barriers.length]);
  for (const site of ['thigh', 'shoulder', 'side']) {
    weaponContextWording[`weapon-${id}-${site}-survived`] = injurySituations[site].map((scene, slot) => barrier(scene(p.hit(site, slot))));
  }
  if (!expandedWeaponOutcomes[id]) {
    weaponContextWording[`weapon-${id}-fatal`] = [
      `{target.name} kneels to look at fresh tracks in {biome}. {actor.name} ${p.fatal}. The ${strike} wound is fatal.`,
      `{actor.name} calls {target.name} to a meeting in {biome} and promises it is safe. {actor.name} ${p.fatal}. The ${strike} attack kills {target.object}.`,
      `{target.name} tries to rush past {actor.name} at a trail junction in {biome}. {actor.name} ${p.fatal}. {target.name} dies from the ${strike} wound.`,
      `{actor.name} waits inside an empty delivery recess in {biome}. When {target.name} reaches in, {actor.name} ${p.fatal}. The ${strike} attack is fatal.`,
      `{target.name} dares {actor.name} to come out of cover in {biome}. {actor.name} steps out and ${p.fatal}. The ${strike} wound kills {target.object} at once.`,
      `{target.name} turns back to remove a trail marker in {biome}. {actor.name} closes in and ${p.fatal}. The ${strike} wound kills {target.object}.`,
      `{actor.name} lies still in a shallow hollow in {biome}. {target.name} comes closer, and {actor.name} ${p.fatal}. The ${strike} attack kills {target.object}.`,
      `{target.name} tries to climb a steep bank in {biome} to avoid a fight. {actor.name} ${p.fatal} before {target.name} reaches the top. The ${strike} attack is fatal.`,
      `{actor.name} pretends to retreat along a fenced lane in {biome}. {target.name} follows, and {actor.name} ${p.fatal}. {target.name} dies from the ${strike} wound.`,
    ];
    weaponContextWording[`weapon-${id}-missed`] = [
      `{actor.name} ${p.miss} in {biome}, or at least toward a sack of the same shape. The real {target.name} slips away from the ${weapon} unhurt.`,
      `{target.name} sees the shadow of the ${weapon} on a low wall in {biome}. {actor.name} ${p.miss}. One quick step back, and {target.name} is untouched.`,
      `{target.name} sits down to check a boot in {biome} just as {actor.name} ${p.miss}. The ${strike} attack goes too high, and {target.name} runs off unharmed.`,
      `A branch cracks under {actor.name}'s foot in {biome}. {target.name} hears it and dives. {actor.name} ${p.miss}, but the ${strike} attack misses.`,
      `{target.name} pretends to stumble in an open lane in {biome}. {actor.name} ${p.miss} and guesses wrong. {target.name} rolls away from the ${weapon} unharmed.`,
      `An argument at a shelter door in {biome} turns ugly. {actor.name} ${p.miss}. {target.name} slams the door on the ${weapon} and leaves by the back, unhurt.`,
      `{target.name} reaches a sharp bend in {biome}. {actor.name} ${p.miss}. The bank takes the ${strike} attack, and {target.name} escapes unhurt.`,
      `Loose rubble shifts under {actor.name} in {biome}. {actor.name} ${p.miss} while slipping, and the ${strike} attack goes wide. {target.name} leaves unhurt.`,
      `{target.name} sees the ${weapon} in {biome} and keeps a distance. {actor.name} ${p.miss} anyway. {target.name} is already out of reach and unharmed.`,
    ].map(barrier);
  }
  weaponContextWording[`weapon-${id}-disarmed`] = [
    `{target.name} puts the ${weapon} down to tie a boot in {biome}. {actor.name} snatches it and backs away. {target.name} is left unhurt and unarmed.`,
    `{actor.name} swings a gate shut in {biome}, trapping the ${weapon} against a post. {target.name} lets go and backs away unhurt. {actor.name} takes the weapon.`,
    `{target.name} reaches down to help {actor.name} out of a ditch in {biome}. {actor.name} grabs the ${weapon} instead. {target.name} retreats unhurt.`,
    `{actor.name} gets in close in {biome} and twists until {target.name} drops the ${weapon}. {target.name} pulls free unhurt. {actor.name} keeps it.`,
    `{target.name} climbs a loose bank in {biome} with the ${weapon} in hand. {actor.name} tugs a trouser leg and takes the weapon as it falls. {target.name} climbs away unharmed.`,
    `{actor.name} throws an empty sack over {target.name}'s hand in {biome} and twists. {target.name} lets go of the ${weapon} and retreats unhurt. {actor.name} keeps it.`,
    `{target.name} passes the ${weapon} through a fence gap in {biome} before climbing through. {actor.name} takes it from the other side. {target.name} leaves unhurt.`,
    `{actor.name} fakes a lunge at {target.name}'s feet in {biome}, then grabs the weapon arm. {actor.name} takes the ${weapon}, and {target.name} gets away unharmed.`,
    `{target.name} leaves the ${weapon} outside a shelter in {biome} to crawl through. {actor.name} reaches it first and will not give it back. {target.name} retreats unhurt.`,
  ];
  weaponContextWording[`weapon-${id}-kill-and-loot`] = [
    `{actor.name} knocks the ${weapon} out of {target.name}'s hand in {biome}, picks it up, and ${p.seized}. The wound is fatal. {actor.name} keeps the weapon.`,
    `{target.name} puts the ${weapon} down beside a delivery recess in {biome}. {actor.name} gets to it first and ${p.seized}. {target.name} dies, and {actor.name} keeps it.`,
    `{actor.name} ducks under {target.name}'s arm in {biome} and pulls the ${weapon} away. {actor.name} ${p.seized}, killing {target.object}, and leaves with the weapon.`,
    `{target.name} guards a shelter door in {biome} with the ${weapon}. {actor.name} slams the door on {target.possessive} arm, takes the weapon and ${p.seized}. {target.name} dies.`,
    `{actor.name} pretends to surrender in {biome}. {target.name} steps closer with the ${weapon}. {actor.name} grabs it and ${p.seized}. {target.name} dies, and {actor.name} keeps the weapon.`,
    `{target.name} stumbles while trying to vault a low wall in {biome} and drops the ${weapon}. {actor.name} grabs it and ${p.seized}. The wound kills {target.name}.`,
    `{actor.name} and {target.name} wrestle on open ground in {biome} until {target.name} drops the ${weapon}. {actor.name} reaches it first and ${p.seized}. {target.name} dies there.`,
    `{target.name} pokes the ${weapon} through a shelter's broken slats in {biome}. {actor.name} pulls it out of {target.possessive} hands and ${p.seized}. The wound is fatal.`,
    `{actor.name} pulls {target.name}'s sleeve over the ${weapon} in {biome} and twists it free. {actor.name} ${p.seized}. {target.name} dies, and {actor.name} leaves armed.`,
  ].map(barrier);
}
