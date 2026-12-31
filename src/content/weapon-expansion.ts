import { ambushLeadIn, woundClause } from './weapon-clauses';
// Each attack keeps its weapon, wound site and outcome across all versions.
function weaponProfile(id: string, name: string, description: string, fatalAction: string, hitAction: (site: string) => string) {
  return { id, name, description, fatalAction, hitAction };
}
export const additionalWeapons = [
  { id: 'crossbow', name: 'crossbow', description: 'A heavy crossbow with a case of bolts.',
    fatalAction: 'fires a crossbow bolt into {target.name}\'s chest',
    hitAction: (site: string) => `fires a crossbow bolt into {target.name}'s ${site}` },
  { id: 'machete', name: 'machete', description: 'A broad clearing blade with a sturdy grip.',
    fatalAction: 'strikes {target.name} in the neck with a machete',
    hitAction: (site: string) => `cuts {target.name} across the ${site} with a machete` },
  { id: 'mace', name: 'spiked mace', description: 'A short iron mace with a studded head.',
    fatalAction: 'strikes {target.name} in the head with a spiked mace',
    hitAction: (site: string) => `strikes {target.name}'s ${site} with a spiked mace` },
  weaponProfile('capitol-bow', 'silver competition bow', 'A silver Capitol bow with a quiver of competition arrows.',
    'fires a competition arrow into {target.name}\'s chest', site => `shoots {target.name} in the ${site} with the silver competition bow`),
  weaponProfile('slingshot', 'slingshot', 'A light projectile launcher with a pouch of stones.',
    'strikes {target.name} in the temple with a stone from a slingshot', site => `hits {target.name}'s ${site} with a slingshot stone`),
  weaponProfile('throwing-knives', 'set of throwing knives', 'Small balanced blades made for quick throws.',
    'throws a knife into {target.name}\'s chest', site => `throws a knife into {target.name}'s ${site}`),
  weaponProfile('trident', 'trident', 'A three-pronged spear that pairs well with a weighted net.',
    'thrusts a trident into {target.name}\'s chest', site => `pierces {target.name}'s ${site} with a trident`),
  weaponProfile('sword', 'short sword', 'A short straight blade suited to close combat.',
    'stabs {target.name} in the chest with a short sword', site => `slices {target.name}'s ${site} with a short sword`),
  weaponProfile('broadsword', 'broadsword', 'A heavy sword with a broad blade.',
    'strikes {target.name} in the neck with a broadsword', site => `hacks into {target.name}'s ${site} with a broadsword`),
  weaponProfile('combat-axe', 'combat axe', 'A heavy chopping weapon with a long handle.',
    'strikes {target.name} in the head with a combat axe', site => `chops into {target.name}'s ${site} with a combat axe`),
  weaponProfile('morningstar', 'morningstar', 'A heavy striking weapon with a spiked metal head.',
    'strikes {target.name} in the head with a morningstar', site => `strikes {target.name}'s ${site} with a morningstar`),
  weaponProfile('scythe', 'scythe', 'A long curved harvesting blade adapted for combat.',
    'cuts {target.name} across the neck with a scythe', site => `cuts {target.name}'s ${site} with a scythe`),
  weaponProfile('sickle', 'sickle', 'A small hooked blade for close-range slashes.',
    'cuts {target.name} across the neck with a sickle', site => `slashes {target.name}'s ${site} with a sickle`),
  weaponProfile('dagger', 'dagger', 'A small pointed blade for close combat.',
    'stabs {target.name} in the chest with a dagger', site => `stabs {target.name}'s ${site} with a dagger`),
  weaponProfile('spiked-knuckles', 'set of spiked brass knuckles', 'Spiked metal grips that make punches more damaging.',
    'strikes {target.name} in the temple with spiked brass knuckles', site => `punches {target.name}'s ${site} with spiked brass knuckles`),
  weaponProfile('whip', 'whip', 'A heavy Peacekeeper whip with a long reach.',
    'wraps a whip around {target.name}\'s neck and pulls it tight', site => `lashes {target.name}'s ${site} with a whip`),
];

export function expandedWeaponHits(weapon: (typeof additionalWeapons)[number], site: string): string[] {
  const action = weapon.hitAction(site);
  const weaponIndex = additionalWeapons.indexOf(weapon);
  // Keep the authored slots distinct so scenery does not change combat selection.
  return [
    ...[0, 1, 2, 3, 4].map(cover => `{weaponCover${cover}} {actor.name} ${action}${woundClause(weapon.id, cover)}.`),
    ...[0, 1, 2, 3, 4].map(cover => `{weaponCover${cover}} {actor.name} steps out and ${action}${woundClause(weapon.id, cover + 5)}.`),
    ...[0, 1, 2].map(cover => `{weaponCover${cover}} {actor.name} ${ambushLeadIn(weaponIndex, cover)} ${action}${woundClause(weapon.id, cover + 10)}.`),
  ];
}

export const weaponNames: Record<string, string> = {
  bow: 'bow and arrows', knife: 'hunting knife', spear: 'spear', axe: 'hand axe', club: 'wooden club',
  ...Object.fromEntries(additionalWeapons.map(weapon => [weapon.id, weapon.name])),
};

const seizedAttack: Record<string, string> = {
  bow: 'takes an arrow from the seized quiver and drives its point into {target.name}\'s chest',
  knife: 'stabs {target.name} in the chest with the seized hunting knife',
  spear: 'thrusts the seized spear into {target.name}\'s chest',
  axe: 'strikes {target.name} in the head with the seized hand axe',
  club: 'strikes {target.name} in the head with the seized wooden club',
  crossbow: 'aims the seized crossbow and fires a bolt into {target.name}\'s chest',
  machete: 'strikes {target.name} in the neck with the seized machete',
  mace: 'strikes {target.name} in the head with the seized spiked mace',
  whip: 'pulls the lash tight around {target.name}\'s neck',
};

export function killAndLootWording(id: string): string[] {
  const name = weaponNames[id];
  // The weapon has just been named, so the attack refers back to it.
  const attack = (seizedAttack[id] ?? additionalWeapons.find(weapon => weapon.id === id)!.fatalAction)
    .replace(/ with spiked brass knuckles$/, ' with the spikes').replace(/^throws a knife/, 'throws one of the knives')
    .replace(/\b(with|thrusts|from) an? (?!stone)[a-z -]+?(?= into|$)/, '$1 it');
  return [
    `{actor.name} pins {target.name}'s arm against a tree stump in {biome} and takes the ${name}. {actor.name} ${attack}. {target.name} dies, and {actor.name} keeps the weapon.`,
    `{actor.name} trips {target.name} in {biome} and pulls the ${name} away. {actor.name} ${attack}. The wound is fatal. {actor.name} walks off armed.`,
    `{target.name} raises the ${name} in {biome}, but {actor.name} catches the arm and twists. {actor.name} ${attack}, killing {target.object}, and keeps the weapon.`,
    `{target.name} turns too slowly in {biome}. {actor.name} grabs the ${name} and ${attack}. {target.name} is dead, and the weapon has a new owner.`,
    `Both of them have a hand on the ${name} in {biome}. {actor.name} pulls harder. {actor.name} ${attack}. {target.name} dies, and {actor.name} leaves armed.`,
    `{target.name} backs into a corner in {biome} and loses the ${name} to {actor.name}. {actor.name} ${attack}. {target.name} does not survive. {actor.name} keeps the weapon.`,
    `{actor.name} wrestles the ${name} from {target.name} in {biome}. {actor.name} ${attack}. It kills {target.object}. {actor.name} takes the weapon along.`,
    `A kick to the wrist in {biome} costs {target.name} the ${name}. {actor.name} picks it up and ${attack}. {target.name} dies there, and {actor.name} stays armed.`,
    `{target.name} loses grip of the ${name} in a scuffle in {biome}. {actor.name} ${attack}. {target.name} is killed. {actor.name} carries the weapon away.`,
    `{actor.name} rushes {target.name} in {biome} before the ${name} can be used, and seizes it. {actor.name} ${attack}. {target.name} dies. {actor.name} holds on to the weapon.`,
    `{target.name} threatens {actor.name} with the ${name} in {biome} and comes too close. {actor.name} takes it and ${attack}. {target.name} dies, and {actor.name} goes on armed.`,
    `{actor.name} knocks {target.name} down in {biome}, and the ${name} slips free. {actor.name} ${attack}. {target.name} dies on the ground. {actor.name} keeps the weapon.`,
    `{actor.name} bends back {target.name}'s fingers in {biome} until the ${name} comes loose. {actor.name} ${attack}. The attack is fatal, and the weapon goes with {actor.name}.`,
  ];
}
