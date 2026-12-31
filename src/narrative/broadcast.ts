import type { RunRecord } from '../domain';

/**
 * Announcer moments at phase transitions. They are narration only: a pure
 * function of the finished record, so they never touch the event list, the
 * engine RNG or the digest, and they work for older saved runs too.
 */
export type BroadcastKind = 'bloodbath' | 'rollcall' | 'quiet' | 'finalEight' | 'finalThree' | 'finale';
export interface PhaseAnnouncement { /** Shown when the event with this sequence opens its phase. */ beforeSequence: number; kind: BroadcastKind; text: string }

type Tone = RunRecord['input']['settings']['tone'];
interface Pool { shared: string[]; dramatic: string[]; absurd: string[] }

// Placeholders: {names} {n} {count} {span}. Every pool offers at least seven lines per tone.
const POOLS: Record<BroadcastKind, Pool> = {
  bloodbath: {
    shared: [
      'The Center Podium has been cleared. We lost {count} at the Cornucopia. Please mind the wet floor.',
      'That concludes the bloodbath. The cannon fired {n} times, and the crew would like the audience to stay seated.',
      'Bloodbath over. {count} did not leave the Center Podium. Tributes who did are asked to keep moving.',
      'Opening ceremonies are complete. {count} fell at the Cornucopia; the rest are now unsupervised.',
    ],
    dramatic: [
      'The Cornucopia falls silent. {count} will not see the first morning.',
      'The first cannon count is in: {n}. The arena begins in earnest.',
      'Blood has been spilled and the Games have truly begun. {count} are gone.',
    ],
    absurd: [
      'Good news: the bloodbath is finished. Bad news: {count} are in it. Cleanup is on its way.',
      'We now join the Games already in progress, minus {count}. Please check your bingo cards.',
      'The Cornucopia thanks everyone for coming. {count} did not make the group photo.',
    ],
  },
  rollcall: {
    shared: [
      'The cannons have sounded. Fallen since the last count: {names}.',
      'This is the announcer with the roll call. We lost {names} in the {span}.',
      'Remember the faces you saw in the {span}, if you have any left: {names}.',
      'Roll call for the {span}. {names}. That is {n} in all. We return to the broadcast.',
    ],
    dramatic: [
      'The {span} has taken {names}. The arena does not mourn, but we do.',
      '{names}. Their cannons have sounded, and the sky holds their names.',
      'Let us honour the fallen: {names}. The Games go on.',
    ],
    absurd: [
      'The following tributes are no longer with the production: {names}. We wish them well.',
      'The attendance report: {names} have left the building, permanently. Refunds are not available.',
      '{names} have been marked as absent. The producers are looking into it.',
    ],
  },
  quiet: {
    shared: [
      'No cannons sounded in the {span}. Everyone present is accounted for.',
      'A quiet {span}, tributes. The cannon crew is on a tea break.',
      'The {span} has passed without a roll call. Do not get used to it.',
      'Nobody fell in the {span}. We will return to the broadcast, and to the usual.',
    ],
    dramatic: [
      'Silence over the arena. Not a single cannon in the {span}. It will not last.',
      'The {span} gave nothing to the cannons. The Games take a long breath.',
      'No names in the {span}. The arena is only waiting.',
    ],
    absurd: [
      'The {span} was uneventful, and we are as upset about it as you are.',
      'Zero cannons. The cannon operator has asked whether anyone is even trying.',
      'Everybody survived the {span}. Management considers this a clerical error.',
    ],
  },
  finalEight: {
    shared: [
      'The field is down to {left}. Please refer to the leaderboard, which is now much shorter.',
      'The final eight has been reached, and {left} remain. Sponsors, this is your last chance to pick a favourite.',
      '{Left} left in the arena. The crew can now pronounce every name on the list.',
      'Final eight, ladies and gentlemen: {left} still standing. The odds have been updated, and so has the mood.',
    ],
    dramatic: [
      '{Left} remain. From here, every choice is a final one.',
      'The final eight is behind us and {left} stand in the arena. Only one will walk out.',
      '{Left} tributes. The Games are no longer a crowd; they are a contest.',
    ],
    absurd: [
      'The field has shrunk to {left}, a number that fits nicely on one slide. Congratulations to the surviving slides.',
      '{Left} are left, which is a good number for a dinner table. Please do not dine together.',
      'We are in the final eight, with {left} remaining. Whoever is reading this announcement, you are on camera.',
    ],
  },
  finalThree: {
    shared: [
      'Only {left} remain. That is the whole podium, and it is not yet full.',
      'The final three is set: {left} remain. One of them will win, and the rest will make for a good story.',
      'Down to {left}. The broadcast team has stopped pretending to be neutral.',
      '{Left} left in the arena. Please keep any alliances to a manageable size.',
    ],
    dramatic: [
      '{Left} remain. One crown, many hands reaching.',
      'The final three has been reached. Whatever bonds were formed, they will be tested now.',
      'Only {left} left. The arena has run out of places to hide.',
    ],
    absurd: [
      'Down to {left}: a small group with a lot of unresolved tension and one winner\u2019s trophy.',
      '{Left} tributes remain. Our graphics department is relieved; so is the catering department.',
      'We have reached the final three. A moment of silence for the previous twenty or so.',
    ],
  },
  finale: {
    shared: [
      'Attention, tributes. The finale begins now. Please make your way to the Center Podium.',
      'This is the finale call. The remaining tributes are asked to settle their affairs.',
      'The arena is closing ranks. The finale starts now, and the broadcast goes live.',
      'Final call for the final event. Please keep your hands and weapons inside the arena.',
    ],
    dramatic: [
      'The finale begins. Every road in the arena now leads to one place.',
      'It ends here. The last of the tributes face each other for the Games’ final chapter.',
      'The finale has been called. The arena has no more to give but a winner.',
    ],
    absurd: [
      'The finale starts now. Please silence your mobile phones, swords and grudges.',
      'And so we reach the finale, where everyone finally has to stop being polite.',
      'The finale has been called. The snacks are on us, the rest is on you.',
    ],
  },
};

const NUMBERS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const hash = (text: string) => { let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const list = (names: string[]) => names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
const word = (n: number) => n <= 10 ? NUMBERS[n] : String(n);
const tributes = (n: number) => `${n === 0 ? 'no' : n <= 10 ? NUMBERS[n] : n} ${n === 1 ? 'tribute' : 'tributes'}`;

function pool(kind: BroadcastKind, tone: Tone): string[] {
  const { shared, dramatic, absurd } = POOLS[kind];
  return tone === 'dramatic' ? [...shared, ...dramatic] : tone === 'absurd' ? [...shared, ...absurd] : [...shared, ...dramatic.slice(0, 2), ...absurd.slice(0, 2)];
}

export function phaseAnnouncements(run: RunRecord): PhaseAnnouncement[] {
  const { players } = run.input.cast;
  const castSize = players.length;
  if (castSize < 4) return [];
  const nameOf = (id: string) => players.find(p => p.id === id)?.name ?? id;
  const phases: { events: RunRecord['events']; endAlive: number }[] = [];
  for (const event of run.events) {
    const last = phases[phases.length - 1];
    if (last && last.events[0].phase.index === event.phase.index && last.events[0].phase.kind === event.phase.kind) last.events.push(event);
    else phases.push({ events: [event], endAlive: 0 });
  }
  for (const phase of phases) phase.endAlive = phase.events[phase.events.length - 1].state.players.filter(p => p.alive).length;

  const used = new Map<string, number>();
  const out: PhaseAnnouncement[] = [];
  const say = (kind: BroadcastKind, beforeSequence: number, phaseIndex: number, values: Record<string, string | number>, poolKind: BroadcastKind = kind) => {
    const lines = pool(poolKind, run.input.settings.tone);
    const least = Math.min(...lines.map((_, i) => used.get(`${poolKind}:${i}`) ?? 0));
    const candidates = lines.map((_, i) => i).filter(i => (used.get(`${poolKind}:${i}`) ?? 0) === least);
    const pick = candidates[hash(`${run.id}|${phaseIndex}|${kind}`) % candidates.length];
    used.set(`${poolKind}:${pick}`, least + 1);
    const text = lines[pick].replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));
    out.push({ beforeSequence, kind, text: `Announcer: “${text}”` });
  };

  let sawEight = false, sawThree = false;
  phases.forEach((previous, i) => {
    const alive = previous.endAlive;
    // Crossings are noted when the phase that caused them has ended; only the sharper one is called.
    const crossedThree = !sawThree && castSize > 3 && alive <= 3;
    const crossedEight = !sawEight && castSize > 8 && alive <= 8;
    if (alive <= 8) sawEight = true;
    if (alive <= 3) sawThree = true;
    const next = phases[i + 1];
    if (!next) return;
    const seq = next.events[0].sequence;
    const index = next.events[0].phase.index;
    const kind = next.events[0].phase.kind;
    const fallen = [...new Set(previous.events.flatMap(e => e.facts.filter(f => f.type === 'elimination' && f.targetId).map(f => f.targetId!)))];
    const span = previous.events[0].phase.kind === 'opening' ? 'bloodbath' : previous.events[0].phase.kind === 'night' ? 'night' : 'day';
    if (previous.events[0].phase.kind === 'opening') {
      if (fallen.length) say('bloodbath', seq, index, { n: fallen.length, count: tributes(fallen.length) });
      else say('quiet', seq, index, { span });
    } else if (kind === 'day' || kind === 'night') {
      if (fallen.length) say('rollcall', seq, index, { names: list(fallen.map(nameOf)), n: fallen.length, span });
      else say('quiet', seq, index, { span });
    }
    const left = { left: word(alive), Left: word(alive).replace(/^./, c => c.toUpperCase()) };
    if (crossedThree) say('finalThree', seq, index, left);
    else if (crossedEight) say('finalEight', seq, index, left);
    if (kind === 'finale' && previous.events[0].phase.kind !== 'finale') say('finale', seq, index, { n: alive });
  });
  return out;
}

/** Line counts per moment for a tone; used by tests and authoring checks. */
export const announcementPoolSizes = (tone: Tone) => Object.fromEntries((Object.keys(POOLS) as BroadcastKind[]).map(k => [k, new Set(pool(k, tone)).size])) as Record<BroadcastKind, number>;

export const announcementsBefore = (all: PhaseAnnouncement[], sequence: number) => all.filter(a => a.beforeSequence === sequence);
