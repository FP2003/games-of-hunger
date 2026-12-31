import type { Condition, ConfessionalTemplate, Effect, EventTemplate } from '../domain';

const adores = (to = 'target'): Condition => ({ kind: 'relationship', from: 'actor', to, minTrust: 40 });
const loathes = (to = 'target'): Condition => ({ kind: 'relationship', from: 'actor', to, maxTrust: -40 });
const feels = (from: string, to: string, trust: number, grudge = 0): Effect => ({ kind: 'relationship', from, to, trust, grudge });

function scene(id: string, variants: string[], conditions: Condition[], effects: Effect[], options: Partial<EventTemplate> = {}): EventTemplate {
  return {
    id: `love-hate-${id}`, category: 'social', phases: ['day', 'night'], tones: ['dramatic', 'absurd', 'mixed'], scope: 'local',
    roles: [{ id: 'actor', traits: ['love-hate'] }, { id: 'target' }], conditions, effects, variants, weight: 7, cooldown: 4, ...options,
  };
}

/** Love and Hate has no middle ground: every scene is warm, hostile, or the moment one becomes the other. */
export const loveHateScenes: EventTemplate[] = [
  scene('praise', [
    '{actor.name} spends ten minutes telling a camera in {biome} how wonderful {target.name} is. {target.name} is standing right there.',
    '{target.name} lights a damp twig in {biome}. {actor.name} calls it the finest fire anyone has ever made.',
    '{actor.name} gives {target.name} a nickname in {biome} and insists that everyone else use it.',
    '{target.name} trips over a root in {biome}. {actor.name} blames the root and shouts at it.',
    '{actor.name} carves "{target.name} was here" into a post in {biome} and adds a small crown.',
    '{actor.name} laughs at every joke {target.name} makes in {biome}, including two that were not jokes.',
    '{actor.name} explains to {target.name} in {biome} why the two of them are the only sensible people left.',
  ], [adores()], [feels('target', 'actor', 15)]),
  scene('share', [
    '{actor.name} hands {target.name} the rations in {biome} and claims not to be hungry. {actor.name}\'s stomach disagrees loudly.',
    '"Take it. You earned it," says {actor.name}, giving {target.name} the rations in {biome}. {target.name} has done nothing all day.',
    '{actor.name} has been saving rations for someone special. {target.name} gets them in {biome}, with a short speech.',
    '{actor.name} leaves rations beside {target.name} in {biome}, then waits nearby to be thanked.',
    '{target.name} mentions being hungry in {biome}. {actor.name} hands over the rations before the sentence is finished.',
    '{actor.name} gives {target.name} the rations in {biome} and glares at anyone who looks at them.',
    '{actor.name} offers the rations to {target.name} in {biome}. A polite refusal is not accepted.',
  ], [adores(), { kind: 'item', role: 'actor', definitionId: 'ration' }], [
    { kind: 'transferItem', from: 'actor', to: 'target', definitionId: 'ration', fact: 'transfer' },
    { ...feels('target', 'actor', 20), fact: 'assistance' } as Effect,
  ], { weight: 6 }),
  scene('side-with', [
    '{target.name} and {rival.name} argue over a path in {biome}. {actor.name} sides with {target.name} before hearing what it is about.',
    '{rival.name} makes a fair point in {biome}. {actor.name} says {target.name} made it first, and better.',
    '{actor.name} saves the good seat in {biome} for {target.name}. {rival.name} is told it is taken, along with the others.',
    '{rival.name} bumps into {target.name} in {biome}. {actor.name} demands an apology and rejects the first three.',
    '{actor.name} splits the camp chores in {biome}. {target.name} gets none. {rival.name} gets everything.',
    '{actor.name} greets {target.name} with a hug in {biome}. {rival.name} gets a long stare.',
    '{rival.name} asks to join {actor.name} and {target.name} in {biome}. {actor.name} answers for both of them: no.',
  ], [adores(), loathes('rival')], [feels('target', 'actor', 15), feels('rival', 'actor', -15, 10)], {
    roles: [{ id: 'actor', traits: ['love-hate'] }, { id: 'target' }, { id: 'rival' }], weight: 10,
  }),
  scene('avoid', [
    '{actor.name} sees {target.name} ahead in {biome} and takes the long way round, through a puddle.',
    '{actor.name} hides behind a post in {biome} until {target.name} has gone. The post is much too thin. {target.name} waves.',
    '{target.name} says good morning in {biome}. {actor.name} looks straight past and says good morning to a tree.',
    '{actor.name} had a comfortable spot in {biome}. Then {target.name} sat down nearby, and {actor.name} got up.',
    '{actor.name} holds a hand up to block {target.name} from view for the whole walk through {biome}.',
    '{actor.name} draws a line in the dirt in {biome} and tells {target.name} to stay on the other side.',
    '{target.name} starts humming in {biome}. {actor.name} packs up and leaves the clearing before the second verse.',
  ], [loathes()], [feels('target', 'actor', -5, 5)]),
  scene('petty', [
    '{actor.name} criticises how {target.name} ties a knot in {biome}, then how {target.name} breathes.',
    '{actor.name} lists everything wrong with {target.name} to a camera in {biome}. The camera runs out of light first.',
    '{target.name} sneezes in {biome}. {actor.name} takes it as a personal attack.',
    '{actor.name} moves {target.name}\'s boots one step to the left in {biome}, just to be annoying.',
    '{actor.name} and {target.name} argue in {biome} about who arrived first. It was {target.name}, which makes it worse.',
    '{actor.name} does an impression of {target.name} in {biome}. It is cruel, and quite accurate.',
    '{target.name} asks {actor.name} for the time in {biome}. {actor.name} replies that it is time for {target.name} to leave.',
  ], [loathes()], [feels('target', 'actor', -15, 10)]),
  scene('refuse-help', [
    '{target.name} offers {actor.name} a hand up a bank in {biome}. {actor.name} chooses the mud.',
    '{target.name} points out a safer path in {biome}. {actor.name} takes the other one on principle.',
    '{actor.name} drops a glove in {biome}. {target.name} returns it, and {actor.name} drops it again.',
    '{target.name} calls out a warning about loose stones in {biome}. {actor.name} walks over every one of them.',
    '{target.name} offers {actor.name} a place by the fire in {biome}. {actor.name} says the cold is better company.',
    '{actor.name} is lost in {biome}, and {target.name} knows the way. {actor.name} would rather stay lost.',
    '{target.name} tries to make peace in {biome}. {actor.name} hears the whole speech, then asks who {target.name} is.',
  ], [loathes()], [feels('target', 'actor', -10)]),
  scene('sour', [
    '{target.name} forgets {actor.name}\'s name in {biome}. {actor.name} adored {target.name} a minute ago. That is over.',
    '{target.name} laughs at the wrong moment in {biome}. {actor.name} decides they were never friends.',
    '{actor.name} finds out {target.name} walked past in {biome} without saying hello. The friendship does not survive it.',
    '{target.name} disagrees with {actor.name} about the weather in {biome}. {actor.name} now hates {target.name}.',
    '{target.name} takes the last dry seat in {biome}. {actor.name} goes from best friend to sworn enemy.',
    '{actor.name} waits for {target.name} to say thank you in {biome}. It never comes, and love turns to hate.',
    '{target.name} yawns during one of {actor.name}\'s stories in {biome}. {actor.name} will never speak kindly of {target.name} again.',
  ], [adores()], [feels('actor', 'target', -75, 25)], { weight: 4 }),
  scene('thaw', [
    '{target.name} hums a song in {biome} that {actor.name} loves. An hour later, they are singing it together.',
    '{actor.name} catches {target.name} feeding a stray bird in {biome}. {actor.name} takes back everything.',
    '{target.name} insults the arena food in {biome}. {actor.name} hated {target.name} until now and suddenly cannot remember why.',
    '{actor.name} starts another argument with {target.name} in {biome}. Halfway through, both are laughing.',
    '{target.name} compliments {actor.name}\'s boots in {biome}. {actor.name} announces that {target.name} is now a dear friend.',
    '{actor.name} and {target.name} find out in {biome} that they dislike the same person. Peace is immediate.',
    '{target.name} apologises in {biome} without being asked. {actor.name} goes from hatred to devotion in one breath.',
  ], [{ kind: 'relationship', from: 'actor', to: 'target', maxTrust: -40, maxGrudge: 99 }], [feels('actor', 'target', 75, -50), feels('target', 'actor', 20, -10)], { weight: 8 }),
];

const interview = (id: string, triggers: ConfessionalTemplate['triggers'], variants: string[], extra: Partial<ConfessionalTemplate>): ConfessionalTemplate => ({
  id: `interview-love-hate-${id}`, idea: `love-hate-${id}`, traits: ['love-hate'], tones: ['dramatic', 'absurd', 'mixed'],
  triggers, speaker: 'actor', variants, cooldown: 16, ...extra,
});
const scenes = (...ids: string[]) => ({ eventIds: ids.map(id => `love-hate-${id}`) });

export const loveHateInterviews: ConfessionalTemplate[] = [
  interview('fan', ['survival', 'assistance', 'nemesis'], [
    'Have you met {other.name}? You should. Everyone should.',
    'Best person in this arena? {other.name}. Second best? Also {other.name}.',
    'My standards are very high. {other.name} is the one who sets them.',
    'People say I exaggerate about {other.name}. Those people are wrong and I dislike them.',
    'If {other.name} walked into a swamp, I would call it a shortcut.',
    'Yes, I gave a speech about {other.name}. There is a longer version.',
    '{other.name} could sell me my own boots, and I would say thank you.',
  ], scenes('praise', 'share')),
  interview('critic', ['survival', 'nemesis'], [
    'Nothing {other.name} did today was wrong, exactly. I just hated all of it.',
    'You want a reason? {other.name} has a face, and it is always here.',
    'Being polite to {other.name} would use up energy I need for walking.',
    'My mother told me to find something nice to say. {other.name} is sometimes far away.',
    'It is a big arena. Why is {other.name} always in my part of it?',
    'Hating {other.name} keeps me warm at night. It is cheaper than a blanket.',
    'Someone asked if {other.name} and I could work it out. We laughed. Separately.',
  ], scenes('avoid', 'petty', 'refuse-help', 'rejection')),
  interview('sides', ['survival', 'nemesis'], [
    'Fair? I have favourites. Everybody has them. I just say it out loud.',
    'There are two kinds of people here, and I told both of them which kind they are.',
    'Being neutral is for people with no taste.',
    'I did not need to hear both sides. I already knew who I liked.',
    'My friends can do no wrong. The others can do nothing else.',
    'Call me biased. I will call it being decisive.',
    'I keep a list of good people. It is short, and it changes a lot.',
  ], scenes('side-with')),
  interview('sour', ['survival', 'nemesis'], [
    'We were close this morning. This morning was a long time ago.',
    'You think you know {other.name}, and then {other.name} goes and does that.',
    'I gave {other.name} my whole heart. I would like it back, with interest.',
    'It was a small thing. With me, there are no small things.',
    'Everything good I said about {other.name} is cancelled. Please edit the earlier interviews.',
    'Did I overreact? No. {other.name} underreacted.',
    '{other.name} used to be my favourite. I have opened applications for the position.',
  ], scenes('sour')),
  interview('thaw', ['survival', 'nemesis'], [
    'I have always liked {other.name}. Do not check the earlier footage.',
    'Forget what I said about {other.name}. I was a different person at lunchtime.',
    'Turns out {other.name} is wonderful. I am as surprised as you are.',
    'I had a list of complaints about {other.name}. I have eaten it.',
    'Hating {other.name} took so much effort. Liking {other.name} is much easier on the knees.',
    'People can change. Usually it is me, and usually before dinner.',
    'Me and {other.name}? Best friends. Since about ten minutes ago.',
  ], scenes('thaw')),
  interview('adored', ['assistance', 'alliance'], [
    'I would walk through fire for {other.name}. Not today, but in general.',
    '{other.name} gets the good half of everything I find. That is just how it works.',
    'Anyone who wants to reach {other.name} has to get past me first, and I am very dramatic.',
    'My loyalty to {other.name} is unreasonable. I have checked, and I am keeping it.',
    'Some people you like. {other.name}, I would fight a wolf for.',
    'Nobody asked for my ranking of people here, but {other.name} is winning it.',
    'If only one of us gets out, I hope it is {other.name}. Ask me again tomorrow.',
  ], { speaker: 'any', relationship: { minTrust: 40, maxGrudge: 39 } }),
  interview('loathed', ['betrayal', 'theft', 'revenge', 'nemesis'], [
    'There are people here I would die for. {other.name} is not on that list, or any other list.',
    'Every sunrise is ruined by knowing {other.name} can see it too.',
    'I would forgive most people for most things. {other.name} is not most people.',
    'You could give me a hundred reasons to like {other.name}. I would find a hundred and one.',
    'I have a warm side. {other.name} will have to take my word for it.',
    'Between me and {other.name} there is no middle. There is a cliff.',
    'Other people get a second chance. {other.name} gets a head start.',
  ], { speaker: 'any', relationship: { minGrudge: 40 } }),
];
