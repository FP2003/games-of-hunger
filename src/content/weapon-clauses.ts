/**
 * Short clauses that close a weapon hit, and the lead-ins for an ambush. A single
 * clause per weapon used to be copied into every authored wording, so one phrase
 * could recur across weapons and sites in the same game. The banks below rotate by
 * wording slot (and by weapon for lead-ins), which keeps any one clause rare.
 */
const woundBanks: Record<string, readonly string[]> = {
  mace: ['', ', cutting the flesh open', ', the studs tearing a ragged gash', ', drawing blood where the spikes bite', ', leaving a deep, bleeding gouge', ', the points catching in the flesh', ', splitting the sleeve and what lies beneath'],
  morningstar: ['', ', the spikes raking a bleeding furrow', ', leaving a row of torn punctures', ', cutting the flesh open', ', drawing blood at once', ', the iron points snagging as they pull free', ', laying the skin open'],
  'spiked-knuckles': ['', ', the spikes raking a bleeding furrow', ', leaving a row of torn punctures', ', drawing blood at once', ', cutting the flesh open', ', the spikes biting deep', ', laying the skin open'],
  whip: ['', ', raising a bleeding welt', ', laying the flesh open', ', the lash cracking across the skin', ', leaving a raw, bleeding line', ', the tip snapping a thin cut across the skin', ', drawing blood along the lash'],
  slingshot: ['', ', raising a bleeding welt', ', drawing blood', ', leaving a deep graze', ', bursting the skin', ', cutting a shallow gash', ', the stone glancing hard off the bone'],
  club: ['', ', raising a bleeding gash', ', scraping the skin raw on a splintered edge', ', leaving a ragged tear', ', breaking the skin open', ', the rough grain tearing the flesh', ', the splintered wood catching the skin'],
};

/** Closing clause (with its leading comma, or empty) for the nth authored wording of a weapon hit. */
export function woundClause(weaponId: string, slot: number): string {
  const bank = woundBanks[weaponId];
  return bank ? bank[slot % bank.length] : '';
}

const ambushLeadIns = [
  'lies in wait until {target.name} is close, then',
  'holds still until {target.name} is almost within reach, then',
  'lets {target.name} come a few steps closer, then',
  'stays low until the moment is right, then',
  'bides {actor.possessive} time behind the cover, then',
  'keeps out of sight until {target.name} turns away, then',
  'holds back until {target.name} drops {target.possessive} guard, then',
] as const;

/** Lead-in for the nth ambush wording of a weapon; neighbouring weapons get different phrases. */
export function ambushLeadIn(weaponIndex: number, slot: number): string {
  return ambushLeadIns[(weaponIndex * 3 + slot) % ambushLeadIns.length];
}
