/**
 * Lines added when a Grudge player learns who killed an ally. The scene already
 * describes the death, so each line only covers the reaction. Every Grudge
 * player reacts to every lost ally, so the pools are split by circumstance.
 */
export const grudgeWording = {
  /** The griever also has Love and Hate: the ally was adored. */
  adored: [
    '{griever} adored {ally}. Nobody in the arena is more hated than {killer} now.',
    '{ally} was one of {griever}\'s favourite people here. {killer} has gone straight to the bottom of the list.',
    '{griever} hears about {ally} and throws a stone at the nearest camera. The next one is meant for {killer}.',
    '{griever} says {ally}\'s name twice, then {killer}\'s once, in a very different voice.',
    'Ask {griever} about {ally} and the answer takes an hour. Ask about {killer} and it takes one word.',
    '{griever} had already planned the party for winning alongside {ally}. The new plan is mostly about {killer}.',
    'All the love {griever} had for {ally} turns into something {killer} should worry about.',
    '{griever} cries over {ally} for a minute, then starts sharpening a stick with {killer} in mind.',
    'There was no better person than {ally}, according to {griever}. There is no worse one than {killer}.',
    '{griever} kicks a supply crate to pieces over {ally}. Each kick is dedicated to {killer}.',
    '{griever} would have shared a last meal with {ally}. {killer} would not get the crumbs.',
    '{griever} tells the cameras that {ally} was perfect and that {killer} is a stain on the broadcast.',
  ],
  /** Any other first reaction. */
  plain: [
    '{griever} blames {killer} for {ally}\'s death and swears to get even.',
    '{griever} scratches {killer}\'s name into a tree the moment the news about {ally} arrives.',
    'News of {ally}\'s death reaches {griever}, who changes direction and starts looking for {killer}.',
    '{griever} goes quiet after hearing about {ally}. {killer} would be wise to worry about that.',
    '{griever} asks only one question about {ally}\'s death: which way did {killer} go?',
    '{griever} was counting on {ally}. Now {griever} is counting the ways to reach {killer}.',
    'With {ally} gone, {griever} has a new reason to stay alive, and it is {killer}.',
    '{griever} takes the news about {ally} calmly. The plans for {killer} are less calm.',
    '{killer} has made an enemy: {griever} was {ally}\'s ally.',
    '{griever} promises {ally} a proper farewell, once {killer} has been dealt with.',
    '{griever} skips a meal after hearing about {ally} and spends the time thinking about {killer}.',
    'Losing {ally} hits {griever} hard. It points everything at {killer}.',
  ],
  /** The griever trusted the killer until now. */
  turned: [
    '{griever} trusted {killer}. Killing {ally} has ended that.',
    '{griever} liked {killer} until the news about {ally} came through.',
    '{griever} thought {killer} was a friend. {ally}\'s death says otherwise.',
    '{killer} and {griever} were on good terms. {ally} was the price of that.',
    '{griever} takes back every kind word about {killer}. {ally} deserved better.',
    '{griever} asks twice if it was really {killer} who killed {ally}. It was.',
    'Of all people, {griever} did not expect {killer} to be the one who killed {ally}.',
    '{griever} would have shared a shelter with {killer}. Not after {ally}.',
  ],
  /** The same killer has taken another of the griever's allies before. */
  again: [
    'First one ally, now {ally}. {griever} is running out of patience and friends, both because of {killer}.',
    '{killer} again. {griever} does not even look surprised about {ally}.',
    '{griever} already hated {killer}. {ally} makes it worse.',
    'That is another of {griever}\'s allies lost to {killer}. {ally} will be the last, if {griever} gets there in time.',
    '{griever} adds {ally} to the list of things {killer} has to answer for.',
    '{killer} keeps killing the people {griever} cares about. {ally} is the latest.',
    '{griever} hears {killer}\'s name next to {ally}\'s and stops listening to anything else.',
    'There was still a chance {griever} might leave {killer} alone. It ended with {ally}.',
  ],
  /** Third and later losses: keep it brief. */
  brief: [
    '{killer} joins {griever}\'s growing list.',
    '{griever} loses {ally} too, and marks down {killer}.',
    'Another ally gone. {griever} blames {killer}.',
    '{griever} mourns {ally} and curses {killer}.',
    '{griever}\'s circle shrinks again. This time it was {killer}.',
    '{griever} has room for one more enemy: {killer}.',
    'For {ally}, {griever} will find {killer}.',
    '{griever} is losing friends quickly. {killer} is to blame for {ally}.',
    '{ally}\'s name goes up in the sky. {griever} looks for {killer} instead.',
    '{killer} should avoid {griever} from now on.',
  ],
} as const;
