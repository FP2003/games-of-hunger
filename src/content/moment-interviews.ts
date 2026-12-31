import type { ConfessionalTemplate, EventTemplate } from '../domain';

/** Scene-specific reactions. Variants within an idea are alternatives, never extra topics. */
export function momentInterviews(events: readonly EventTemplate[]): ConfessionalTemplate[] {
  const result: ConfessionalTemplate[] = [];
  const add = (idea: string, eventIds: string[], triggers: ConfessionalTemplate['triggers'], speaker: ConfessionalTemplate['speaker'], variants: string[], extra: Partial<ConfessionalTemplate> = {}) => {
    if (eventIds.length) result.push({ id: `interview-moment-${idea}`, idea, eventIds, triggers, speaker, variants, traits: [], tones: ['dramatic', 'absurd', 'mixed'], cooldown: 16, ...extra });
  };
  const ids = (test: (event: EventTemplate) => boolean) => events.filter(test).map(e => e.id);
  const kills = ids(e => e.effects.some(effect => effect.kind === 'eliminate' && effect.credit));
  add('kill-neutral', kills, ['elimination'], 'actor', [
    'It was nothing personal with {other.name}. I know that probably means very little now.',
    'I had no problem with {other.name}. We still ended up here.',
    '{other.name} and I never had a proper argument. That does not make this any easier to say.',
    'There was no history there worth mentioning. Just the arena, and the two of us in it.',
    'Nothing between {other.name} and me explains it. That is the part I keep returning to.',
    'We were strangers, more or less. It still does not feel like a small thing.',
    'If you want a reason, I do not have a tidy one for {other.name}. We were both there, and that was it.',
    'Neither of us was looking for this. {other.name} just happened to be who I met.',
    'Looking back, nothing in particular pointed to {other.name}. That is what bothers me.',
    '{other.name} was a name on a list for me, and now it is not. Odd feeling.',
    'It did not come from a grudge. {other.name} was there when the moment came.',
  ], { relationshipBasis: 'before', relationship: { minTrust: -19, maxTrust: 19, maxGrudge: 39 } });
  add('kill-trusted', kills, ['elimination'], 'actor', [
    'I trusted {other.name}. I cannot explain that away just because I killed {other.object}.',
    '{other.name} mattered to me. I am not going to pretend otherwise now.',
    'Of everyone here, {other.name} was one I would have defended. Say that out loud and it sounds worse.',
    'We had built something, {other.name} and I. I do not know what to call what I did to it.',
    'We had been through enough together that this should not have been possible.',
    'Whatever I tell you, {other.name} knew me as someone who would not do this.',
    'There is no clever way to explain it. I trusted {other.name}, and I went through with it anyway.',
    'Ask me again in a week and I may know how to talk about {other.name}. Today I do not.',
    '{other.name} was the last person I expected to be explaining myself about.',
    'Something between us was real, {other.name} and me. What I did does not cancel it out.',
    'If somebody had told me this morning it would be {other.name}, I would not have believed them.',
  ], { relationshipBasis: 'before', relationship: { minTrust: 40, maxGrudge: 39 } });
  add('kill-rival', kills, ['elimination'], 'actor', [
    'I was angry with {other.name}. I am still trying to work out how I feel about this.',
    'I wanted {other.name} gone. Saying it afterward feels different.',
    'There was a lot of bad feeling between {other.name} and me. It does not feel as clean as I expected.',
    '{other.name} had it coming, or so I thought. The thinking part is quieter now.',
    'For days {other.name} was all I could think about. Now there is a gap where that used to be.',
    'People will say it was personal. They are right, and I still cannot say it comfortably.',
    'Getting what I wanted from {other.name} has not been the relief I promised myself.',
    '{other.name} and I were never going to settle this politely. That is not the same as being at peace with it.',
    '{other.name} made it personal long before I did. Only now am I noticing that it is over.',
    'The anger had somewhere to go, finally. Where it goes next is the question.',
    'Relief was what I expected about {other.name}. Give it time.',
  ], { relationshipBasis: 'before', relationship: { minGrudge: 40 } });
  add('kill-accountability', kills, ['elimination'], 'actor', [
    'I killed {other.name}. I do not have an explanation that makes it sound any better.',
    'You are asking about {other.name}, and I keep trying to answer a different question.',
    '{other.name} is gone because of me. There is no version of that sentence I can soften.',
    'Put it plainly: I ended {other.name}\'s game, and I did it on purpose.',
    'Every answer I give about {other.name} sounds like I am arguing with myself.',
    'It happened quickly. Thinking about {other.name} afterwards is taking considerably longer.',
    'Nobody else made that choice for me. {other.name} is not here, and that is mine to carry.',
    'Whatever the edit makes of it, {other.name} is out because of what I did.',
    'Ask about {other.name} and I will answer honestly. The answer is not flattering.',
    'The cameras saw what happened to {other.name}. Nothing I add improves on it.',
    'Let me be clear: {other.name} did not trip or wander off. I did this.',
  ]);
  // Attacker roles come from authored combat metadata, including reversed pursuits.
  for (const attacker of ['actor', 'target']) {
    const target = attacker === 'actor' ? 'target' : 'actor';
    const attacks = ids(e => e.combat?.attacker === attacker && !['intimidation', 'disarm'].includes(e.combat.method)
      && e.roles.length === 2 && !e.effects.some(effect => effect.kind === 'eliminate'));
    add(`escaped-attack-${attacker}`, attacks, ['survival', 'nemesis', 'grudge', 'chain'], 'any', [
      'I got away from {other.name}. I do not want to find out whether I could do that twice.',
      'I need some distance from {other.name} before I can think about anything else.',
    '{other.name} came at me and I am still in one piece. Taking that for granted would be a mistake.',
    'Somehow I ended up out of {other.name}\'s reach. Luck had a large share in that.',
    'My legs did most of the work there. {other.name} was closer than I want to say.',
    'Whatever {other.name} wanted, I was not available. I intend to stay that way.',
    'That was too close with {other.name}. Right now the plan is simply to keep walking.',
    'Once my hands stop shaking, I will think about {other.name} properly.',
    'A few seconds either way and {other.name} gets what {other.subject} came for. The margin is not something I want to dwell on.',
    'Staying ahead of {other.name} took everything I had. There is no second go in me.',
    '{other.name} knows where I am now, probably. Moving on is the plan.',
    ], { speakerRole: target, idea: 'escaped-attack' });
    add(`failed-attack-${attacker}`, attacks, ['survival', 'nemesis', 'grudge', 'chain'], 'any', [
      '{other.name} got away. I am not going to tell you that was the plan.',
      'I misjudged {other.name}. That is going to affect what I do next.',
    'That should have gone differently with {other.name}. Cameras or not, I will say so.',
    'Letting {other.name} slip past was not the plan, whatever it looked like.',
    'Next time {other.name} will be warier, and so will I.',
    'I thought I had {other.name} measured. Evidently the measurements were off.',
    'Credit to {other.name}, I suppose. Giving it is not something I enjoy, but there it is.',
    'A miss like that stays with you. {other.name} knows I tried, and I know it did not work.',
    'I wanted {other.name} stopped, and instead there is someone out there who knows my face.',
    'Not every attempt lands. {other.name} slipping away is the cost of finding that out.',
    '{other.name} is still out there, and so is the problem I was trying to solve.',
    ], { speakerRole: attacker, idea: 'failed-attack' });
  }
  const hazards = ids(e => e.id.endsWith('-hazard-escape') || ['forest-boar-escape', 'mountains-wolves-escape', 'pitfall-survived'].includes(e.id));
  add('hazard-close-call', hazards, ['survival'], 'actor', [
    'I did not realise how close that was until I was clear of it.',
    'Calm would be a nice thing to claim. I was trying very hard to get out of there.',
    'It looked manageable until I was in it. By then the only plan was to get out.',
    'Plenty of people would have frozen there. I am not sure I did anything cleverer.',
    'My heart is still catching up with the rest of me.',
    'That could have been the end of my game, and the odd thing is how ordinary it felt.',
    'Whatever just happened, please note that I walked away from it.',
    'Nobody warned me that surviving would feel so much like being told off by the arena.',
  ]);
  add('shelter-dismissal', ids(e => e.id === 'intimidation-shelter'), ['survival', 'nemesis'], 'any', [
    'Hit the road, dude.',
  ], { speakerRole: 'actor' });
  const help = ids(e => e.effects.some(effect => effect.kind === 'relationship' && effect.fact === 'assistance'));
  add('help-neutral', help, ['assistance'], 'actor', [
    'I do not know {other.name} that well. I could help, so I did.',
    '{other.name} needed help. I did not think much further than that.',
    '{other.name} is more or less a stranger to me. Standing by did not seem right.',
    'Nothing owed between us. {other.name} needed a hand and I had two.',
    'Helping {other.name} was not a big strategic move. It just seemed the sensible thing to do.',
    'Whether {other.name} would do the same for me, I cannot say. That did not come into it.',
    'Not much of a story, really. Somebody needed help, and {other.name} happened to be that somebody.',
    'Quick decision, that one. {other.name} was struggling and I was there.',
    'No grand reason. {other.name} was in trouble, and it seemed rude to carry on walking.',
    'Nothing is owed either way between {other.name} and me. It still felt right.',
    'Strategy would say leave {other.name} to it. My hands disagreed.',
  ], { relationshipBasis: 'before', relationship: { minTrust: -19, maxTrust: 19, maxGrudge: 39 } });
  add('help-trusted', help, ['assistance'], 'actor', [
    'I trust {other.name}. That made the decision fairly easy.',
    'I want {other.name} to be able to count on me. That still matters here.',
  ], { relationshipBasis: 'before', relationship: { minTrust: 40, maxGrudge: 39 } });
  add('help-received', help, ['assistance'], 'target', [
    '{other.name} helped me when walking away would have been easier. I appreciate that.',
    'I am glad {other.name} was there. I could have had a much worse day.',
    '{other.name} stopped for me. Not everyone here would have, and I noticed.',
    'Without {other.name} that goes very differently. I have not forgotten it.',
    'Being helped by {other.name} was not on my list for today. It is the best thing on it.',
    '{other.name} owed me nothing and helped anyway. I keep turning that over.',
    'Somebody has to say thank you properly. {other.name} deserves a better version than the one I managed at the time.',
    'That kindness from {other.name} landed at exactly the right moment.',
    'That could have gone badly for me. {other.name} made sure it did not.',
    '{other.name} turned up when it counted. A thank you does not cover it.',
    'Getting through that alone was not going to happen. {other.name} proved it.',
  ]);
  add('crocodile-escape', ids(e => e.id === 'swamp-crocodile-escape'), ['survival'], 'actor', [
    'The boardwalk is where I am staying. I have seen enough of what is underneath it.',
    'That crocodile was closer than I thought. I am still shaking a bit.',
  ]);
  add('warning-decoded', ids(e => e.id === 'omen-read'), ['survival', 'chain'], 'actor', [
    'The scratches match the marker. I think I know which way the warning points now.',
    'I could not make sense of those marks earlier. The trail marker helped.',
  ]);
  return result;
}
