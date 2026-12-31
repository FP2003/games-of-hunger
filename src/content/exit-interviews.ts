import type { ConfessionalTemplate, EventTemplate } from '../domain';

/**
 * Cause-aware exit interviews. Each template is tied to the scenes that can end
 * a player's game in that way, so the contestant can talk about what happened
 * rather than giving a generic farewell. Event lists are computed from the pack
 * (weapon family, hazard type, finale-only scenes), so new scenes with an
 * `eliminate` effect are picked up automatically when they follow the existing
 * id conventions; anything unrecognised falls into the broadest group for its
 * category.
 */

const BLADE = ['knife', 'spear', 'axe', 'machete', 'sword', 'broadsword', 'combat-axe', 'scythe', 'sickle', 'dagger', 'trident'];
const BLUNT = ['club', 'mace', 'morningstar', 'spiked-knuckles', 'whip'];
const RANGED = ['bow', 'crossbow', 'capitol-bow', 'slingshot', 'throwing-knives'];

const FALL = ['mountains-hazard-1', 'mountains-hazard-2', 'ruins-hazard-1', 'drainage-shaft-fall', 'old-well-collapse', 'forest-rope-bridge-collapse',
  'desert-rock-arch-collapse', 'ruined-stairwell-fall', 'mountain-ledge-collapse', 'pitfall-fatal', 'forest-hazard-1', 'forest-hazard-2',
  'desert-hazard-2', 'boardwalk-plank-collapse'];
const WATER = ['swamp-hazard-1', 'swamp-hazard-2', 'frozen-lake-breakthrough', 'tundra-hazard-2'];
const EXPOSURE = ['desert-hazard-1', 'tundra-hazard-1', 'weak-constitution-exposure'];
const ANIMAL = ['forest-boar-fatal', 'mountains-wolves-fatal', 'swamp-crocodile-fatal'];
const TRAPS = ['explosive-backfire', 'explosive-fatal'];

type Line = string[];
interface Cause { id: string; lines: Line; options?: Partial<ConfessionalTemplate> }

const causeLines: Record<string, Line> = {
  blade: [
    'You do not forget the speed of it. One moment I was watching a hand, the next it was over.',
    'It was close enough that I saw the whole thing. That is the part I would like to forget.',
    'I kept thinking there would be a second to put it right. There was not a second.',
    'Cold, mostly. Then a lot of noise from people who were not me.',
    'Sharp things look simple until they are pointed at you.',
    'Everyone prepares for a fight. Nobody prepares for how short it can be.',
    'I had my eyes on the wrong hand. That is the whole story, really.',
    'It was over so fast I did not get to be brave about it.',
    'I saw the shine of it and nothing after that.',
    'Close quarters leave you very little room to be clever.',
    'The first thing I thought was how quiet everything went.',
    'One mistake, and a very good edge. That is the sum of it.',
  ],
  blunt: [
    'It does not take much, apparently. Something heavy and the right moment.',
    'I heard it before I felt it. That seems like the wrong way round.',
    'The ground came up very quickly after that. I remember being annoyed about it.',
    'People talk about courage. A helmet would have done me more good.',
    'It was not a clever way to lose. It was just a hard one.',
    'I thought I had more time to react. I had the time to flinch.',
    'Nothing about it was subtle, and I think I rather respect that.',
    'Heavy things do not need a plan. They only need a direction.',
    'There was no warning and no ceremony. Just a thud.',
    'I knew it was bad when the sky went sideways.',
    'Simple, honest violence. I almost admire it.',
  ],
  ranged: [
    'I never saw it coming. If you want advice, assume somebody is always further away than you think.',
    'It came from a distance I had decided was safe. That was my mistake, not theirs.',
    'The worst bit is how quiet it was. A little noise and then nothing for me.',
    'You get used to watching people up close. I did not watch the treeline enough.',
    'I kept my head down for days, and this was the one time I looked up.',
    'Somebody was patient and I was not. That is how it goes.',
    'Hard to argue with a clean shot. I have tried, in my head, twice already.',
    'I was looking at the person ahead and forgot about the one behind the line.',
    'Clean and quiet. Whoever it was had practised.',
    'I never got close enough to say anything.',
    'A long way off, and still not far enough.',
  ],
  unarmed: [
    'No weapons, no tricks. It came down to who held on longer, and it was not me.',
    'It got personal very fast. I think we both knew it would.',
    'I have had arguments that felt worse and ended better. This one ended badly.',
    'I was stronger than I looked. So was the other person, as it turned out.',
    'There was a lot of shouting and then very little. I did not enjoy that bit.',
    'It was not graceful. If you cut it together, make it look better than it was.',
    'I thought talking might still work. It was the wrong moment to find out.',
    'It was hands and nerve, and mine ran out first.',
    'We were nose to nose and then I was not there.',
    'I kept waiting for somebody to step in. Nobody stepped in.',
    'It was an honest fight. I just did not win it.',
    'Neither of us had anything to hide behind, so that was that.',
  ],
  trap: [
    'Somebody planned that. I walked straight into a plan I never knew existed.',
    'It looked ordinary, which was the clever part. I would have noticed anything else.',
    'I should have wondered why the path was that tidy.',
    'You keep your eyes on people and forget the ground has opinions too.',
    'Good trap, really. Not sure it is polite to say so, but there it is.',
    'One careless step is all it needed. I have taken thousands of careless steps this week.',
    'I liked to think I was careful. The arena saw that and adjusted.',
    'The scary part is that it was waiting for me specifically, in a way.',
    'Somebody sat and thought about me for a while. It is oddly flattering.',
    'I looked left, I looked right, and the answer was straight down.',
    'I would normally check twice. This time I checked once.',
    'Rigged, then, and rather well.',
    'It had been there a while. Patience is underrated.',
    'There was a moment where I almost turned back. Almost.',
  ],
  fall: [
    'It was one step. I keep going back over that one step.',
    'The ground looked solid enough. Nobody warned me it was only looking solid.',
    'I wish I could say I fought it. It was mostly gravity.',
    'There is no clever commentary for a fall. It was just a very long way down.',
    'I should have tested it first. That is such a small thing to say now.',
    'It was not a dramatic exit. It was a quick one, which is perhaps kinder.',
    'I was thinking about something else entirely. That seems typical.',
    'There is a particular silence after a drop. I would rather not describe it.',
    'I trusted the edge more than I trusted my feet.',
    'A bit of rope and a better look at it would have helped.',
    'It gave way, and so did I.',
  ],
  water: [
    'The water was the problem, and then it was the whole problem.',
    'You underestimate it until it is over your head. Then it is all you can think about.',
    'I could see the bank. That is the part I will carry out of here.',
    'It was cold and heavy and entirely uninterested in me.',
    'Nobody tells you how fast it takes your strength. I had plenty a minute earlier.',
    'It looked shallow enough to ignore. I ignored it.',
    'I am a decent swimmer. It did not enter into things.',
    'I kept thinking the next step would be firm. It never was.',
    'It had a strong opinion about where I was going.',
    'The cold was the first thing, the rest followed.',
    'I should have gone round. Everyone says that afterwards.',
  ],
  exposure: [
    'I kept telling myself I just needed to get through the next hour. It was a long next hour.',
    'The weather did not need a plan. It just needed me to run out of ideas.',
    'It crept up quietly. By the time I noticed, I was running on stubbornness.',
    'I should have rested earlier. Everyone has been saying so, and everyone was right.',
    'It was not a person or a trap. Just me, slightly too tired, in the wrong place.',
    'Strange how the most ordinary thing can end it. No villain, no audience.',
    'I had the shelter in my head the whole time. My legs had a different opinion.',
  ],
  animal: [
    'Nobody tells you the wildlife has not signed anything.',
    'I thought I understood the arena. Apparently the animals had not read the same brief.',
    'It was faster than I was, and that was that.',
    'I did try to give it room. It had other plans for the room.',
    'You can plan for people. You cannot plan for something that does not care who you are.',
    'I will say this for it: it was honest.',
    'Put it on record that I did look at the tracks. I just read them wrong.',
  ],
  closure: [
    'The arena had a schedule and I was not on it.',
    'I knew the area was closing. I thought I had longer, and I did not.',
    'I was heading out as fast as I could. It still was not fast enough.',
    'It is hard to be angry at a countdown. I will try anyway.',
    'They did warn us. That is the uncomfortable part.',
    'I misjudged the gap by a few minutes. A few minutes is all it was.',
    'Getting caught in the closure was not how I pictured this going.',
  ],
  mishap: [
    'It was one of those moments where everything looks fine until it very much is not.',
    'I keep replaying it. There was a point where I could have turned round.',
    'Saying I saw it coming would be nice. I did not.',
    'It was just bad luck, mostly, and a little bit me.',
    'I was almost clear of it. Almost is a very hard word.',
    'You spend all that time being careful. Then something else gets to decide.',
  ],
  ambush: [
    'I got set up, and I did not see the setup until I was standing in it.',
    'It was the scenery, really. Somebody used what was around us better than I did.',
    'I trusted the spot I was standing in. That was the mistake.',
    'It was over before I worked out what the plan was.',
    'I do not hold grudges against a good idea. I do hold one against being the target of it.',
    'Smart play. Not nice, but smart.',
    'I kept looking at my opponent and not at what was around us.',
    'Nobody was watching the ground but one of us.',
    'The plan was a good one and it was not mine.',
    'That corner was the only quiet place in the arena. I should have asked why.',
    'It was tidy work. I try to respect tidy work, even now.',
    'Everything in reach got used against me. Fair enough, I was doing the same sums.',
    'The surroundings did most of it. Mostly I just stood where I was told, in a way.',
    'One bad step and a clever opponent. There was not much more to it.',
    'I had marked it as a safe spot. The mark was wrong.',
    'Funny how a perfectly ordinary place can turn on you.',
  ],
  bloodbath: [
    'It was barely a minute. I had not even found out what I was good at.',
    'I came in thinking about strategy. I was thinking about my next breath by the end of it.',
    'Everyone said the start would be chaos. They undersold it.',
    'I had one plan, and it was to grab something and run. Somebody else had the same item in mind.',
    'It was supposed to be the easy part. There is no easy part.',
    'One night in the arena would have been nice. Just to see.',
    'Too many people and too few supplies. The sums were never in my favour.',
    'At least it was quick. That is what I keep telling myself.',
  ],
  'finale-clash': [
    'We both knew it was the end. Neither of us wanted to be the one to step back.',
    'It came down to the very last moment, and I will take some pride in that.',
    'I had done everything right until the last bit. That is the bit that counted.',
    'There was nobody else left to blame. I find that very clarifying.',
    'It was a closer finish than anybody at home will believe.',
    'Different final steps, that is all I ask. Only the final steps.',
    'All that way and one bad exchange. It is a very small thing to lose on.',
    'Last two standing, and one of us had to be the lesson.',
    'I gave it everything. It just was not the right everything.',
    'It felt like the whole week fitted into a few seconds.',
    'Nobody else to hide behind at that stage. Quite refreshing, actually.',
    'I wanted it badly enough to forget to be careful.',
    'We were evenly matched until we were not.',
    'Not much to say. I got there, and then I did not get any further.',
  ],
  'runner-up': [
    'Second. I am going to need a little while to be reasonable about that.',
    'I made it to the end. Somebody else made it a little further.',
    'I was closer than anyone gave me credit for, and Please keep that in.',
    'I wanted to win it. I did not. That is the whole sentence.',
    '{other.name} was better on the day. I can say it now. Ask me again tomorrow.',
    'You spend days thinking about the last moment. It turns out it is very short.',
    'I do not feel like a loser. I feel like someone who ran out of road.',
    'Congratulations to {other.name}. I mean it, and I would like to take a long sit down.',
  ],
  winner: [
    'It is not as loud as I thought it would be. It is mostly quiet and a bit shaky.',
    'I do not feel like cheering. I feel like I have been holding something heavy for a week.',
    'It could have been either of us. I am not going to pretend it could not.',
    '{other.name} deserved better than a short goodbye from me. Not that I have a better one.',
    'I wanted to be here. I did not want it to look like this.',
    'I know what people will say about the last fight. I just want a glass of water first.',
    'Relief, mostly. Not sure that is the right word, but it is the one I have.',
    'It is done, which is the only part I can really take in at the moment.',
  ],
  betrayal: [
    '{other.name} was somebody I trusted. That is the hardest part to say out loud.',
    'I did not see it from {other.name}. I should have, and I did not.',
    'Everything I had went on {other.name}. So, in a sense, I bet it.',
    'It is one thing to lose. It is another to lose to somebody who was standing next to you all week.',
    'I put my back to {other.name} because I believed it. That is on me, and on {other.object}.',
    'I keep thinking about the times {other.name} stood next to me. They all look different now.',
    'You give someone your trust and they walk it out of the door. It is a very quiet way to go.',
  ],
  rival: [
    '{other.name} and I were never going to leave this place as friends. I did know that.',
    'It was always going to be {other.name}. Somehow I still thought I would win the argument.',
    'I did not like {other.name}, and the feeling was perfectly fair on both sides.',
    'I wanted a different ending with {other.name}. Honestly, I wanted any ending where I was still standing.',
    'If you have to lose to somebody, it ought not to be the person you could not stand. That is where I am.',
    '{other.name} has been in my head since the first night. Now {other.subject} can keep it.',
    'It was personal, and I think both of us enjoyed pretending it was not.',
  ],
};

export function exitInterviews(events: readonly EventTemplate[]): ConfessionalTemplate[] {
  const eliminating = events.filter(event => event.effects.some(effect => effect.kind === 'eliminate'));
  const weaponFamily = (id: string) => /^weapon-(.+?)-(?:fatal|kill-and-loot)$/.exec(id)?.[1];
  const groups = new Map<string, string[]>();
  const put = (cause: string, id: string) => groups.set(cause, [...(groups.get(cause) ?? []), id]);
  for (const event of eliminating) {
    const id = event.id;
    const family = weaponFamily(id);
    const finaleOnly = event.phases.every(phase => phase === 'finale');
    if (id === 'final-ally-qualification') continue;
    if (event.phases.every(phase => phase === 'opening')) put('bloodbath', id);
    else if (finaleOnly) put('finale-clash', id);
    else if (family && BLADE.includes(family)) put('blade', id);
    else if (family && BLUNT.includes(family)) put('blunt', id);
    else if (family && RANGED.includes(family)) put('ranged', id);
    else if (/^gear-(explosive|incendiary)-bow-fatal$/.test(id)) put('ranged', id);
    else if (id === 'gear-net-trident-fatal') put('blade', id);
    else if (/^gear-/.test(id) || /^trap-/.test(id) || /-trap-fatal$/.test(id) || id.startsWith('multikill-') || TRAPS.includes(id)) put('trap', id);
    else if (/^arena-.*-casualty$/.test(id)) put('closure', id);
    else if (FALL.includes(id)) put('fall', id);
    else if (WATER.includes(id)) put('water', id);
    else if (EXPOSURE.includes(id)) put('exposure', id);
    else if (ANIMAL.includes(id)) put('animal', id);
    else if (event.category === 'hazard') put('mishap', id);
    else if (event.combat?.method === 'unarmed' || id === 'sabotage-confrontation-attack-fatal') put('unarmed', id);
    else put('ambush', id);
  }
  const templates: ConfessionalTemplate[] = [];
  const add = (cause: string, eventIds: string[], extra: Partial<ConfessionalTemplate> = {}) => {
    if (!eventIds.length) return;
    templates.push({ id: `interview-exit-${cause}`, eventIds: [...new Set(eventIds)], triggers: ['elimination'], speaker: 'eliminated', variants: causeLines[cause],
      traits: [], tones: ['dramatic', 'absurd', 'mixed'], cooldown: 16, ...extra });
  };
  for (const [cause, ids] of groups) add(cause, ids);
  // Deaths at someone's hands where the victim had a strong opinion of the killer.
  const kills = eliminating.filter(event => event.effects.some(effect => effect.kind === 'eliminate' && effect.credit)).map(event => event.id);
  add('betrayal', kills, { relationshipBasis: 'before', relationship: { minTrust: 35, maxGrudge: 39 } });
  add('rival', kills, { relationshipBasis: 'before', relationship: { minGrudge: 40 } });
  // The decisive elimination of the game: the runner-up leaves, or the victor reacts.
  const finaleKills = eliminating.filter(event => event.phases.includes('finale'));
  add('runner-up', finaleKills.map(event => event.id), { finalKill: true });
  add('winner', finaleKills.filter(event => event.effects.some(effect => effect.kind === 'eliminate' && effect.credit)).map(event => event.id), { finalKill: true, speaker: 'actor' });
  return templates;
}
