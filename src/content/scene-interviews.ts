import type { ConfessionalTemplate, EventTemplate } from '../domain';

/**
 * Scene-specific interviews for busy scenes that otherwise only receive broad,
 * generic reactions. Each template names its scene(s) with `eventIds`, so it is
 * preferred over generic lines whenever its speaker and trigger fit. Variants
 * within a template are alternatives that make the same point.
 */
export function sceneInterviews(events: readonly EventTemplate[]): ConfessionalTemplate[] {
  const result: ConfessionalTemplate[] = [];
  const has = new Set(events.map(e => e.id));
  const add = (idea: string, eventIds: string[], triggers: ConfessionalTemplate['triggers'], speaker: ConfessionalTemplate['speaker'], variants: string[], extra: Partial<ConfessionalTemplate> = {}) => {
    const present = eventIds.filter(id => has.has(id));
    if (present.length) result.push({ id: `interview-scene-${idea}`, idea, eventIds: present, triggers, speaker, variants, traits: [], tones: ['dramatic', 'absurd', 'mixed'], cooldown: 16, ...extra });
  };
  // Sabotage: the saboteur is the actor of the betrayal fact, the victim its target.
  const sabotage = (scene: string, saboteur: string[], victim: string[]) => {
    add(`${scene}-saboteur`, [`sabotage-${scene}`], ['betrayal'], 'actor', saboteur);
    add(`${scene}-victim`, [`sabotage-${scene}`], ['betrayal'], 'target', victim);
  };
  sabotage('false-cache-lead', [
    'There was never a cache. I sent {other.name} off to look at nothing, and I will not pretend it was kind.',
    'An empty box and a painted marker. It bought me time alone, and I knew what it would cost with {other.name}.',
    'I made up a supply lead for {other.name}. It worked far better than expected, which is the uncomfortable part.',
    'Laughing about it at the time was a mistake. {other.name} did not find the empty box nearly as funny.',
    'Everyone here is hunting for supplies, so a false cache is believable. {other.name} believed it.',
    'I wanted a little time alone, and {other.name} wanted supplies. Only one of us got what we came for.',
  ], [
    'I followed a lead to a cache that was never there, and {other.name} watched me find that out.',
    'Fooled by an empty box. The laughing from {other.name} afterwards was the worse part.',
    'Part of my day went on a supply lead that {other.name} invented. I will remember who spent it.',
    'Looking foolish I can survive. Knowing {other.name} sent me out there deliberately is harder.',
    'Every cache is worth checking, until someone like {other.name} points you at an empty one.',
    'Next time {other.name} offers directions, I will be reading the ground for myself.',
  ]);
  sabotage('locked-out', [
    'The shelter was warm and I did not want to share it. Closing that door on {other.name} was a decision, not an accident.',
    '{other.name} will say I shut {other.object} out, and that is accurate. A roof was a roof.',
    'I will not claim I had a good reason. The door shut, and {other.name} was on the wrong side of it.',
    'Sharing a shelter with {other.name} felt like a risk I could remove, so I removed it.',
    'Listening to {other.name} on the other side of that door was not pleasant. I kept it shut anyway.',
    'One shelter, two people, and I was the one on the inside. That is all there was to it.',
  ], [
    'I stepped out for a moment and came back to a closed door. {other.name} had made a choice.',
    'The stop went by under an overhang because {other.name} kept the shelter for one.',
    'Getting shut out by {other.name} stung more than the cold did.',
    'We agreed to share, and then the door closed. Agreements mean very little here, {other.name} has shown me.',
    'A shelter is only as good as whoever is holding the door. Now I know what kind of person {other.name} is.',
    'Lesson learned about {other.name}: never be the one standing outside.',
  ]);
  sabotage('ruined-blanket', [
    'I tore up {other.name}\'s blanket. It sounds petty said aloud, and I still did it.',
    'Offering to dry the blanket was the easy part. Ripping it up came afterwards, and {other.name} saw.',
    'A blanket is a small thing until it is the only one. I made sure {other.name} did not have it.',
    'Handing {other.name} a strip too small to use was meant to say something. I am less sure what, now.',
    'Cold is coming for everyone. I just made sure {other.name} would feel it more.',
    'That blanket never did anything to me. {other.name} did, or I decided so, and the blanket paid for it.',
  ], [
    'My blanket is in strips, and {other.name} handed me a piece that would not cover a boot.',
    'I trusted {other.name} to dry it, not tear it apart in front of me.',
    'Warmth matters out here, and {other.name} knew that when the blanket came apart.',
    'A blanket is not much, but it was mine. {other.name} did not have to do that.',
    'Counting what I have left now, and {other.name} is not on that list.',
    'The strip {other.name} gave back is somehow the insulting part.',
  ]);
  sabotage('dumped-rope', [
    'Throwing {other.name}\'s rope down that slope took about a second. Explaining it will take longer.',
    'I was meant to look after the rope. Instead it went off a ledge while {other.name} watched.',
    'A coil of rope is useful, so I made sure {other.name} did not have it.',
    'Nobody was going to climb down for it. That was the point, and {other.name} understood that.',
    'I handled the rope badly, and on purpose. {other.name} saw the whole thing.',
    'Call it petty. {other.name} left the rope where it landed, which was the result I wanted.',
  ], [
    'I left it with {other.name} and came back to find the rope on a ledge below. Climbing after it was not worth it.',
    'Rope matters out here, and {other.name} knew that when it went over the edge.',
    'Watching {other.name} throw it down the slope was bad. Leaving it there was worse.',
    'The slope was crumbling, so the rope stays where it fell. {other.name} chose a good spot for it.',
    'I gave {other.name} one job, minding that rope. The next thing I saw was it flying off a ledge.',
    'Nothing about that rope was unclear. {other.name} did it on purpose.',
  ]);
  sabotage('spoiled-rations', [
    'I emptied {other.name}\'s rations into the mud. Food is a weapon here, and I used it.',
    'Offering to watch the pack was the whole trick. {other.name} trusted that, and I tore it open.',
    'Hungry people are easier to deal with, or so I told myself. {other.name} is hungry now.',
    'There is no clever explanation for grinding a ration into the dirt. {other.name} saw every second of it.',
    'Ruining {other.name}\'s food felt like a plan until it was done.',
    'I could call it strategy. {other.name} would be right not to believe me.',
  ], [
    'I trusted {other.name} with my food. Watching it go into the mud was a lesson.',
    'Rations do not grow back. {other.name} knew that when the pack was torn open.',
    'Nobody takes food and ruins it unless they mean something by it. {other.name} meant something.',
    'One meal shorter now, and {other.name} is the reason.',
    'Handing over the pack was an act of trust. That will not be happening again with {other.name}.',
    'Food matters more than pride. {other.name} went after both.',
  ]);
  const falseWatch = ['sabotage-revenge-false-watch'];
  add('revenge-false-watch-avenger', falseWatch, ['revenge'], 'actor', [
    'Sending {other.name} to wait for a patrol that never came was payback. Small payback, but it was mine.',
    '{other.name} spent a while waiting at a blind corner. I enjoyed that more than I should admit.',
    'I owed {other.name} one for the earlier betrayal. A false lookout felt proportionate.',
    'Nobody was hurt. {other.name} lost some time, and that was the whole point.',
    'The score with {other.name} is a little more even now. Not settled, but closer.',
    'It would be nice to say I took no pleasure in it. I would be lying about {other.name}.',
  ]);
  add('revenge-false-watch-victim', falseWatch, ['revenge'], 'target', [
    'Waiting at a corner for a patrol that did not exist. {other.name} wanted me to feel foolish, and it worked.',
    '{other.name} said it was payback. I cannot honestly argue with that.',
    'I stood there for nothing while {other.name} enjoyed it. That is going to stick.',
    'Debts do get collected here. {other.name} collected that one in wasted time.',
    'Annoyed, mostly. {other.name} had a reason, which makes it harder to stay angry.',
    'Next time I am told a lookout is covering the path, I will check who is doing the telling.',
  ]);
  add('night-noise-on-watch', ['night-noise-on-watch'], ['survival'], 'actor', [
    'Sitting up listening to the dark is its own kind of work. Most of the sounds were nothing, and I checked every one.',
    'Every snap and rattle sounded like footsteps for a while. Then I started to sort them.',
    'Watch duty is mostly waiting for something not to happen. Tonight, mostly, it did not.',
    'Telling machinery from people took an hour. By the end my ears had learned the difference.',
    'Staying awake to listen was the only plan I had. It was a better plan than expected.',
    'A small noise at night is a large thing. I kept turning mine over until it turned out to be nothing.',
  ]);
  add('mutual-watch', ['mutual-watch'], ['alliance'], 'any', [
    '{other.name} and I agreed to cover each other\'s backs. It is a small arrangement, and I intend to keep it.',
    'With {other.name} watching one side, I can finally look at the other.',
    'Splitting the lookout with {other.name} makes sleeping feel less reckless.',
    'Two sets of eyes beat one. Here is hoping {other.name} agrees.',
    'We shook on nothing, {other.name} and I. Just a nod and a rota. It felt sturdier than a handshake.',
    'Trust is a lot to ask for out here. A shared watch with {other.name} is a smaller ask, and I can manage that.',
  ]);
  add('bad-directions-liar', ['bad-directions'], ['survival'], 'any', [
    'Pointing {other.name} at a wall and calling it a lookout was funnier in my head.',
    '{other.name} followed my directions exactly. That is the problem with giving bad ones.',
    'A joke, mostly. {other.name} walked up to a blank wall, and I could not help myself.',
    'I sent {other.name} the wrong way. Not my proudest navigation, and entirely deliberate.',
    'Nobody gets hurt by a long walk. {other.name} might disagree.',
    'The directions get no apology from me. The grin might.',
  ], { speakerRole: 'actor' });
  add('bad-directions-lost', ['bad-directions'], ['survival'], 'any', [
    'I followed {other.name}\'s directions to the letter and found a blank wall. Lesson noted.',
    'Walking back after finding nothing, I could already see {other.name} grinning.',
    'A shortcut from {other.name} turned out to be a dead end, and {other.name} knew it.',
    'Trusting directions was my mistake. {other.name} gave them with a straight face.',
    'Wasted time is still wasted time. {other.name} will hear about it.',
    'Every arrow, gate and marker gets checked twice from now on, thanks to {other.name}.',
  ], { speakerRole: 'target' });
  add('wound-thigh-bandage', ['wound-thigh-bandage'], ['survival'], 'actor', [
    'The thigh was the worry. Once the bleeding stopped, breathing properly became possible again.',
    'Folded cloth and a lot of patience got the leg sorted. It still aches, but it has stopped bleeding.',
    'Binding my own leg is not something I trained for. It held, which is more than I expected.',
    'Standing on a bad thigh is a quick way to learn how much you need it. The bandage is helping.',
    'A cut like that is mostly about not panicking. The bleeding is under control now.',
    'A quiet moment, a strip of cloth, and the thigh is bound. Small victory.',
  ]);
  add('wound-shoulder-bandage', ['wound-shoulder-bandage'], ['survival'], 'actor', [
    'Reaching round to tie off a shoulder is awkward. It is bound now and the bleeding has stopped.',
    'The shoulder was bleeding for longer than I liked. A folded sleeve and some patience did the job.',
    'Everything I do uses a shoulder, as it turns out. Having it bandaged helps.',
    'Bandaging one-handed is a skill I did not know I had. The shoulder is secure.',
    'Pressing cloth to the wound and waiting is dull work. Dull is exactly what was needed.',
    'Stopping the bleeding was step one. Step two is not using that arm for anything stupid.',
  ]);
  add('wound-side-bandage', ['wound-side-bandage'], ['survival'], 'actor', [
    'A wound in the side makes every breath an argument. The bandage settled that, mostly.',
    'Twisting to reach it was the difficult part. The side is bound and the bleeding has stopped.',
    'It was worrying to see how much came from the side. It looks better wrapped up.',
    'Cloth, pressure, patience. The side stopped bleeding eventually, which is all I asked.',
    'Moving slowly is the new rule while the side heals. The bandage can only do so much.',
    'The bandage is not something I wanted to need. It has made the afternoon more bearable.',
  ]);
  add('knockout-abandoned-recovery', ['knockout-abandoned-recovery'], ['survival'], 'actor', [
    'Waking up on the ground with nobody there was the best outcome I could have asked for.',
    'I do not know how long I was out. Whoever did it left me, and I am not going to question that.',
    'My head is still ringing. Whoever put me down did not stay to finish, so I am counting that as luck.',
    'Coming round alone was a relief. It would have been very different with someone standing over me.',
    'Nobody finished the job. I do not plan to waste the second chance.',
    'Getting up slowly and finding the trail quiet was the first good news of the day.',
  ]);
  add('knockout-hidden-recovery', ['knockout-hidden-recovery'], ['survival'], 'actor', [
    'I came round under a structure with barely a view of the trail. Being hidden probably saved me.',
    'Nobody found me while I was out. Whether that was luck or a good hiding place, I cannot tell.',
    'The first thing I saw was the underside of a structure. It took a moment to remember how I got there.',
    'Waking in a hidden spot and hearing nothing, I stayed put until the dizziness eased.',
    'Lying in cover while unconscious is not a strategy, but it worked.',
    'Crawling out into the open again feels exposed. It beats staying under there.',
  ]);
  add('knockout-restrained-recovery', ['knockout-restrained-recovery'], ['survival'], 'actor', [
    'Waking up chained to a fixture is not something I plan to repeat. The old fitting gave out, thankfully.',
    'Whoever chained me up trusted rusty metal. That was their mistake and my luck.',
    'I pulled until something came loose. Nothing in my plan accounted for being tied to a wall.',
    'Being restrained was frightening. Getting free of it alone was oddly steadying.',
    'The chain was the real danger. By the time anyone returns, the plan is to be gone.',
    'An old fitting saved me today. Someone should have checked it before relying on it.',
  ]);
  add('drainage-shaft-fall', ['drainage-shaft-fall'], ['elimination'], 'eliminated', [
    'A drainage shaft. Of all the ways this could have gone, a hole in the ground was not on my list.',
    'I stepped back from a noise and the floor was not there. That is the whole story.',
    'No rival, no weapon, just a shaft I did not see. It feels like the arena had the last word.',
    'I was looking where I should not have been looking. That is the sort of mistake you do not get to fix.',
    'Everyone here worries about the other players. The ground was the one that got me.',
    'If you are showing the fall, please show the part where I was being careful first.',
  ]);
  const warnings = ['forest', 'mountains', 'swamp', 'tundra', 'desert', 'ruins'];
  add('travel-warning-solo', warnings.map(b => `travel-warning-${b}`), ['move'], 'actor', [
    'The broadcast said leave, so I left. Arguing with a warning has never ended well.',
    'Moving before the warning turned into the real thing seemed the sensible option.',
    'Nobody enjoys being told to move. Staying put would have been worse.',
    'Heading for {biome} was a decision made in about ten seconds. So far it has held up.',
    'A warning like that is an invitation to be somewhere else. I accepted.',
    'Packed up and went. {biome} is not what I would call safe, but it beats what was coming.',
  ]);
  add('travel-warning-group', [2, 3, 4].flatMap(n => warnings.map(b => `travel-warning-${n}-${b}`)), ['move'], 'actor', [
    'We heard the warning and moved together. Having company made it feel less like running away.',
    'Nobody argued about leaving. For once, the group agreed on something straight away.',
    'Moving as a group is slower, but the warning left no choice about where.',
    'We headed for {biome} as soon as the warning came. It was an easy decision with people around.',
    'A warning is easier to take seriously when everyone around you does. We left together.',
    'Whatever was coming, we were not going to meet it standing still.',
  ]);
  return result;
}
