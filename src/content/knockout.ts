import type { Condition, ContentPack, EventTemplate } from '../domain';
import { knockoutChain, knockoutMarker } from '../domain/knockout';

export const knockoutMarkers: ContentPack['markers'] = [
  { id: knockoutMarker, type: 'number', lifetime: 'season', description: 'The player is unconscious after being left behind, restrained, or hidden.' },
];

const outcomes = { abandoned: 1, restrained: 2, hidden: 3 } as const;
type Outcome = keyof typeof outcomes;

function attack(outcome: Outcome, variants: string[], weight: number, opinion?: { trust: number; grudge: number }): EventTemplate {
  return {
    id: `knockout-${outcome}${opinion ? '' : '-anonymous'}`, category: 'conflict', scope: 'local', phases: ['day', 'night'], tones: ['dramatic', 'mixed'],
    roles: [{ id: 'actor' }, { id: 'target' }], weight, cooldown: 2, cooldownGroup: 'knockout-attack', variants,
    conditions: [{ kind: 'biomeStatus', role: 'actor', statuses: ['open', 'weather-warning', 'hazardous'] }],
    effects: [
      { kind: 'setMarker', role: 'target', marker: knockoutMarker, value: outcomes[outcome] },
      ...(opinion ? [{ kind: 'relationship' as const, from: 'target', to: 'actor', ...opinion }] : []),
    ],
    chain: { id: knockoutChain, step: 1 },
    combat: { attacker: 'actor', method: 'unarmed', useAuthoredWeight: true, ...(!opinion ? { anonymousAttacker: true } : {}) },
  };
}

function recover(outcome: Outcome, variants: string[], rescueVariants: string[]): EventTemplate[] {
  const patient: Condition = { kind: 'marker', role: 'actor', marker: knockoutMarker, exists: true, value: outcomes[outcome] };
  const base: EventTemplate = {
    id: `knockout-${outcome}-recovery`, category: 'survival', scope: 'local', phases: ['day', 'night', 'finale'], tones: ['dramatic', 'mixed'],
    roles: [{ id: 'actor' }], weight: 3, cooldown: 0, variants, conditions: [patient],
    effects: [{ kind: 'removeMarker', role: 'actor', marker: knockoutMarker }], chain: { id: knockoutChain, step: 2 },
  };
  const rescue: EventTemplate = {
    ...base, id: `knockout-${outcome}-rescue`, category: 'social', roles: [{ id: 'actor' }, { id: 'target' }],
    weight: 5, variants: rescueVariants,
    conditions: [...base.conditions,
      { kind: 'relationship', from: 'actor', to: 'target', minTrust: 0 },
      { kind: 'relationship', from: 'target', to: 'actor', minTrust: 0 },
    ],
    effects: [...base.effects,
      { kind: 'relationship', from: 'actor', to: 'target', trust: 30, grudge: -10, fact: 'assistance' },
      { kind: 'relationship', from: 'target', to: 'actor', trust: 10, grudge: 0 },
    ],
  };
  const travelling = [base, rescue].flatMap(template => (['roam', 'warning', 'weather'] as const).map(travel => ({
    ...template, id: `${template.id}-${travel}`, cooldownGroup: template.id, phases: ['day', 'night'] as EventTemplate['phases'], travel,
    effects: [...template.effects, ...template.roles.map(role => ({ kind: 'move' as const, role: role.id, biome: 'adjacent' as const }))],
  })));
  return [base, rescue, ...travelling];
}

export const knockoutScenes: EventTemplate[] = [
  attack('abandoned', [
    'An argument at a waystation in {biome} turns into a fight. {actor.name} knocks {target.name} unconscious. At the sound of footsteps, {actor.name} runs off, leaving {target.name} on the ground.',
    'Beside a trail marker in {biome}, {actor.name} knocks {target.name} out during a scuffle. {actor.name} hesitates, then runs before anyone else arrives.',
    '{actor.name} and {target.name} fight in {biome} after crossing paths. {target.name} blacks out during the struggle. {actor.name} hears movement nearby and takes off.',
  ], 2.8, { trust: -30, grudge: 40 }),
  attack('restrained', [
    '{actor.name} knocks {target.name} unconscious in a struggle near a railing in {biome}. Before leaving, {actor.name} uses a chain from the site to fasten {target.name} to the railing.',
    'A fight at an old service stop in {biome} leaves {target.name} unconscious. {actor.name} chains {target.name} to a metal post and walks away.',
    '{actor.name} knocks {target.name} out beside a supply rack in {biome}. When {actor.name} leaves, {target.name} is still unconscious and chained to the frame.',
  ], 1.6, { trust: -50, grudge: 55 }),
  attack('hidden', [
    'A struggle in {biome} ends with {target.name} unconscious. Hearing someone approach, {actor.name} hides {target.name} beneath a low platform and slips away.',
    '{actor.name} knocks {target.name} out in a fight in {biome}. Before leaving, {actor.name} pulls {target.name} into the gap beneath a set of steps, out of sight from the trail.',
    '{target.name} blacks out during a struggle with {actor.name} in {biome}. {actor.name} hides {target.name} beneath a raised walkway, then takes a different path out.',
  ], 2.1, { trust: -40, grudge: 45 }),
  attack('abandoned', [
    'Someone attacks {target.name} near an abandoned checkpoint hut in {biome}. {target.name} blacks out before getting a look at the attacker, who leaves the area.',
    '{target.name} hears footsteps at a trail bend in {biome}. The ambush leaves {target.object} unconscious before {target.name} sees who was there. The attacker runs off.',
    'A stranger catches {target.name} alone in {biome}. The scuffle ends with {target.name} unconscious on the ground, and the stranger disappears down the path.',
  ], 1.2),
  attack('restrained', [
    'An unseen attacker knocks {target.name} unconscious near a service stop in {biome} and leaves {target.object} chained to a post.',
    '{target.name} loses consciousness in a scuffle beside a supply rack in {biome} without seeing who started it. The attacker leaves {target.object} chained to the rack.',
    '{target.name} blacks out during a struggle at an old railing in {biome}. The unidentified attacker chains {target.object} to the railing and leaves.',
  ], 0.65),
  attack('hidden', [
    '{target.name} blacks out during a brief struggle in {biome}, before seeing who attacked. The assailant leaves {target.object} out of sight beneath a raised walkway.',
    'An unseen attacker knocks {target.name} unconscious in {biome}, hides {target.object} beneath a low platform, and slips away.',
    'Someone jumps {target.name} near a set of steps in {biome}. {target.name} blacks out before recognizing them. The attacker leaves {target.object} hidden beneath the steps.',
  ], 0.9),
  ...recover('abandoned', [
    '{actor.name} wakes in {biome} where the fight ended. The trail is quiet. After a moment to get steady, {actor.name} gets up and walks out of sight.',
    '{actor.name} comes around on the ground in {biome}. The attacker is gone. {actor.name} sits up, waits for the dizziness to pass, and finds cover.',
    '{actor.name} opens {actor.possessive} eyes in {biome} with the fight still fresh in memory. Nobody is nearby. {actor.name} gets to a quieter corner and rests.',
    '{actor.name} stirs in {biome} with a ringing head and no memory of the last few steps. The ground around is empty, and {actor.name} limps to a sheltered spot to recover.',
    'A distant noise brings {actor.name} round in {biome}. Whoever started the fight has left. {actor.name} sits for a while with {actor.possessive} head down, then moves off the trail.',
    '{actor.name} wakes on the path in {biome} with dust on {actor.possessive} sleeves and nobody in sight. After a slow, careful stand, {actor.name} finds somewhere out of the open.',
    'The light has shifted by the time {actor.name} wakes in {biome}. Nobody has come back for {actor.object}. {actor.name} gets to {actor.possessive} feet and slips away from the scene.',
    '{actor.name} comes to in {biome}, face down and aching, with the fight long over. A few unsteady breaths later, {actor.name} crawls to a spot behind a low wall and stays there.',
    'It takes {actor.name} several tries to focus in {biome}. The attacker is nowhere to be seen, so {actor.name} gets up, brushes off the grit and heads for cover.',
  ], [
    '{target.name} finds {actor.name} unconscious in {biome} and stays nearby until {actor.name} wakes. When {actor.name} can stand, {target.name} helps {actor.object} into cover.',
    'In {biome}, {target.name} stops beside {actor.name} and calls out. {actor.name} wakes to a familiar voice. {target.name} waits until {actor.name} is steady enough to leave with company.',
    '{target.name} spots {actor.name} lying in the open in {biome} and keeps watch. Once {actor.name} comes around, the two move somewhere sheltered.',
    '{target.name} comes across {actor.name} sprawled on the ground in {biome} and sits down to wait. When {actor.name} stirs, {target.name} offers a hand and the two move off the path.',
    'Hearing a groan in {biome}, {target.name} finds {actor.name} on the ground. {target.name} stays put until {actor.name} focuses, then guides {actor.object} to a safer place.',
    '{target.name} kneels beside {actor.name} in {biome}, checks that {actor.name} is breathing and stays close. When {actor.name} wakes, they head into cover together.',
    '{target.name} stumbles on {actor.name} lying beside the trail in {biome}. After a short wait, {actor.name} opens {actor.possessive} eyes, and {target.name} helps {actor.object} to a hollow out of sight.',
    '{target.name} sits with {actor.name} in {biome} and watches the trail while {actor.name} slowly wakes. When {actor.name} can walk, {target.name} leads the way to cover.',
    'A voice calls {actor.name} back in {biome}: {target.name}, crouched nearby and watching the path. {target.name} steadies {actor.object} as {actor.name} sits up, and they find cover together.',
  ]),
  ...recover('restrained', [
    '{actor.name} wakes chained to a fixture in {biome}. The old fitting gives way. {actor.name} gets free and leaves before anyone comes back.',
    '{actor.name} comes around in {biome} and finds a chain holding {actor.object} against a fixture. Part of the fixture comes loose, and {actor.name} gets away alone.',
    'When {actor.name} wakes in {biome}, the attacker is gone and the chain is still there. The damaged fixture shifts enough for {actor.name} to get free and retreat.',
    '{actor.name} wakes in {biome} with a chain around {actor.possessive} wrists, fastened to an old fixture. After patient wriggling the fitting gives, and {actor.name} slips away alone.',
    'A rattle of metal rouses {actor.name} in {biome}. The chain is still fastened to the fixture, but the bolts are loose, and {actor.name} pulls them out and leaves.',
    'The chain on {actor.name} in {biome} is cold when {actor.name} comes round. The fixture is rusted through at one corner, and {actor.name} works it free and gets out of sight.',
    '{actor.name} comes to in {biome} with the attacker gone and a chain pinning {actor.object} to a fixture. Patience and a bent bracket do the rest, and {actor.name} limps off alone.',
    'Waking in {biome}, {actor.name} tests the chain and finds the fixture it is tied to has been rotting for years. One firm pull frees {actor.object}, and {actor.name} leaves by the nearest cover.',
    '{actor.name} wakes with a start in {biome}, held by a chain to an old fixture. The links slip off a worn hook, and {actor.name} stumbles away to find somewhere safe.',
  ], [
    '{target.name} finds {actor.name} chained to a fixture in {biome}. After {actor.name} wakes, {target.name} frees {actor.object}, and they walk away together.',
    '{actor.name} wakes to {target.name} calling from nearby in {biome}. {target.name} gets the old chain loose and stays with {actor.name} until both reach cover.',
    '{target.name} spots {actor.name} beside a fixture in {biome} and sees the chain. Once {actor.name} comes around, {target.name} helps free {actor.object} and checks the path out.',
    'In {biome}, {target.name} hears a clink of metal and finds {actor.name} chained to an old fixture. {target.name} works the fitting loose while {actor.name} wakes, and both leave together.',
    '{target.name} notices {actor.name} slumped against a fixture in {biome}, with a chain wrapped round {actor.possessive} arms. {target.name} loosens it link by link, waiting until {actor.name} is awake and steady.',
    'A chain holds {actor.name} to a fixture in {biome} when {target.name} arrives. {target.name} forces the rusted catch and helps {actor.name} up as {actor.name} comes round.',
    '{target.name} follows a drag mark in {biome} to {actor.name}, chained and unconscious. The fixture gives under a hard pull, and {target.name} stays with {actor.name} until the dizziness clears.',
    '{actor.name} stirs in {biome} to find {target.name} sawing at the chain with a sharp edge of metal. When the last link parts, the two of them quietly slip out of sight.',
    'Passing through {biome}, {target.name} spots a chain around {actor.name} and goes straight to the fixture. After some effort the fitting gives, and {target.name} sees {actor.object} safely to cover.',
  ]),
  ...recover('hidden', [
    '{actor.name} wakes beneath a structure in {biome}, barely able to see the trail. When the path stays quiet, {actor.name} crawls out and leaves alone.',
    'The first thing {actor.name} sees after waking in {biome} is the underside of a structure. {actor.name} waits until the dizziness eases, then climbs out into the open.',
    '{actor.name} comes around in a dark gap in {biome} and realizes someone moved {actor.object} off the path. {actor.name} finds an opening and gets out safely.',
    '{actor.name} wakes in a cramped gap beneath a structure in {biome}, aching and confused. Once the shaking stops, {actor.name} wriggles out and slips away alone.',
    'Dust is on {actor.possessive} lips when {actor.name} comes round beneath a structure in {biome}. The path outside stays empty, so {actor.name} crawls free and finds a better place to rest.',
    'It is dim and close where {actor.name} wakes in {biome}, under a structure and out of sight. {actor.name} feels along the edge for the gap and climbs out carefully.',
    '{actor.name} wakes in {biome} to the smell of damp earth and the weight of a low structure overhead. Someone hid {actor.object} here, and nobody has returned. {actor.name} edges out, unseen.',
    'Coming round beneath a structure in {biome}, {actor.name} listens for a long time. Hearing nothing, {actor.name} squeezes out into the open and goes looking for cover.',
    '{actor.name} wakes tucked beneath a structure in {biome} with a thumping head. The gap is narrow, but {actor.name} works free and leaves without a sound.',
  ], [
    '{target.name} spots {actor.name} in a gap beneath a structure in {biome}. When {actor.name} wakes, {target.name} shows {actor.object} the way out and walks alongside {actor.object}.',
    '{actor.name} wakes beneath a structure in {biome} at the sound of {target.name} calling. {target.name} keeps talking until {actor.name} finds the opening, then helps {actor.object} clear it.',
    'Searching off the trail in {biome}, {target.name} notices {actor.name} hidden beneath a structure. {target.name} waits while {actor.name} comes around, then helps {actor.object} back to the trail.',
    '{target.name} hears a faint noise beneath a structure in {biome} and finds {actor.name} wedged in the gap. {target.name} waits for {actor.name} to wake, then helps {actor.object} back out.',
    'While checking a structure in {biome}, {target.name} spots a boot sticking out from underneath. It belongs to {actor.name}, who wakes as {target.name} pulls {actor.object} clear.',
    '{target.name} calls softly beside a structure in {biome} until {actor.name} stirs underneath. Together they clear the opening, and {target.name} guides {actor.object} onto the trail.',
    'Beneath a structure in {biome}, {target.name} discovers {actor.name} out cold in the shadow. {target.name} stays close until {actor.name} comes round, then walks {actor.object} to somewhere safer.',
    'A glimpse of {actor.name}\'s sleeve draws {target.name} to a gap in {biome}. {target.name} reaches in, pulls {actor.object} gently into the open and sits with {actor.object} until {actor.name} is awake.',
    '{target.name} follows a trail of scuffs in {biome} to a space beneath a structure. {actor.name} is inside, and {target.name} helps {actor.object} out when {actor.name} wakes.',
  ]),
];
