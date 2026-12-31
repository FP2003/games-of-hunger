/**
 * Narration-only wording for players who are already bleeding or sprained.
 *
 * The engine never sees this. renderEvent picks and counts the raw variant as
 * usual and the narrator may then swap the rendered sentence, so mechanics,
 * roles and outcomes are exactly those of the original variant.
 *
 * Placeholders, filled from the injured player's marker before rendering:
 *   {wound}  a noun phrase: "bleeding thigh", "sprained ankle"
 *   {strain} an absolute clause: "the thigh wound tearing open again"
 */
export const woundMarkers = ['bleeding-thigh', 'bleeding-side', 'bleeding-shoulder', 'bleeding-knee', 'sprained-ankle'] as const;
export type WoundMarker = typeof woundMarkers[number];

export const woundNouns: Record<WoundMarker, string> = {
  'bleeding-thigh': 'bleeding thigh',
  'bleeding-side': 'bleeding side',
  'bleeding-shoulder': 'bleeding shoulder',
  'bleeding-knee': 'bleeding knee',
  'sprained-ankle': 'sprained ankle',
};

export const woundStrains: Record<WoundMarker, readonly string[]> = {
  'bleeding-thigh': ['the thigh wound tearing open again', 'blood running down the wounded thigh'],
  'bleeding-side': ['the wounded side burning with each breath', 'the side wound pulling open'],
  'bleeding-shoulder': ['the shoulder wound tearing open again', 'the wounded shoulder screaming under the weight'],
  'bleeding-knee': ['the bleeding knee buckling', 'the knee wound leaving red prints behind'],
  'sprained-ankle': ['the sprained ankle stabbing at every step', 'the sprained ankle giving under the weight'],
};

/** Appended once when a hurt player is in a scene of strenuous movement that never mentions the injury. {who} is the injured role. */
export const woundAsides: Record<WoundMarker, readonly string[]> = {
  'bleeding-thigh': [
    '{who.name} had been bleeding from the thigh before any of this, and the effort opens the cut wider.',
    'The thigh wound leaves {who.name} paying for every stride.',
    'Blood from the thigh is running again by the time {who.name} stops.',
    '{who.name}\'s wounded thigh makes every movement slower and more careful.',
  ],
  'bleeding-side': [
    'The wound in {who.name}\'s side pulls open under the strain.',
    '{who.name} presses a hand to the bleeding side and keeps moving.',
    'Every breath drags at the wound in {who.name}\'s side.',
    'Blood seeps again from the wounded side as the moment passes.',
  ],
  'bleeding-shoulder': [
    'The wounded shoulder tears open again under {who.name}\'s weight.',
    '{who.name} spares the bleeding shoulder and pays for it elsewhere.',
    'Pain from the wounded shoulder shoots down {who.possessive} arm.',
    '{who.name}\'s shoulder wound soaks fresh blood through the sleeve.',
  ],
  'bleeding-knee': [
    'The bleeding knee gives {who.name} trouble at every step.',
    '{who.name}\'s bleeding knee buckles once and holds.',
    'Fresh blood runs from the injured knee as {who.name} pushes on.',
    'The knee wound burns the whole way for {who.name}.',
  ],
  'sprained-ankle': [
    '{who.name}\'s sprained ankle stabs with every step.',
    'The sprained ankle slows {who.name} more than any of this.',
    '{who.name} puts as little weight as possible on the sprained ankle.',
    'The sprained ankle swells under the strain.',
  ],
};

export interface InjuredWording {
  /** The bound role whose injury this wording describes. */
  role: 'actor' | 'target';
  /** Replacement sentences with the same roles and outcome, built around {wound} / {strain}. */
  alternatives: readonly string[];
  /** Used when the other role is the one hurt: same scene, with that player's wound mentioned. */
  otherAlternatives?: readonly string[];
}

/** Rewrites for wording families that differ only by weapon or obstacle. The role is the climber. */
export const injuredPatterns: readonly { pattern: RegExp; role: 'actor' | 'target'; replacement: string }[] = [
  { pattern: /tries to climb a steep bank in \{biome\} to avoid a fight/, role: 'target', replacement: 'tries to drag up a steep bank in {biome} to avoid a fight, {strain}' },
  { pattern: /stumbles while trying to vault (a [a-z -]+?) in \{biome\} and drops/, role: 'target', replacement: 'stumbles while trying to haul over $1 in {biome}, {strain}, and drops' },
];

/** Keyed by the raw variant text, so templates that share a wording share the injured version. */
export const injuredWording: Record<string, InjuredWording> = {
  // ruins-hazard-escape
  '{actor.name} hears metal groaning above a ruined corridor and dives through a doorway. A ceiling beam crashes into the spot just vacated. {actor.name} climbs out through the room\'s broken window.': {
    role: 'actor',
    alternatives: [
      '{actor.name} hears metal groaning above a ruined corridor and dives through a doorway, {strain}. A ceiling beam crashes into the spot just vacated. {actor.name} crawls out through the room\'s broken window.',
      '{actor.name} hears metal groaning above a ruined corridor and dives through a doorway. A ceiling beam crashes into the spot just vacated. Protecting the {wound}, {actor.name} crawls out through the room\'s broken window.',
    ],
  },
  '{actor.name} feels a ruined balcony shift underfoot and climbs through the nearest window before the outer edge falls away.': {
    role: 'actor',
    alternatives: [
      '{actor.name} feels a ruined balcony shift underfoot and gets through the nearest window before the outer edge falls away, {strain}.',
      '{actor.name} feels a ruined balcony shift underfoot. Protecting the {wound}, {actor.name} drags through the nearest window before the outer edge falls away.',
    ],
  },
  '{actor.name} catches a stair rail when a concrete step breaks in the ruins and climbs sideways onto the intact landing.': {
    role: 'actor',
    alternatives: ['{actor.name} catches a stair rail when a concrete step breaks in the ruins and hauls sideways onto the intact landing, {strain}.'],
  },
  // sabotage-dumped-rope
  '{target.name} leaves a coil of rope beside {actor.name} in {biome}. From the path, {target.name} sees {actor.name} throw it onto a lower ledge. Retrieving it would mean a long climb, so {target.name} leaves it behind.': {
    role: 'target',
    alternatives: ['{target.name} leaves a coil of rope beside {actor.name} in {biome}. From the path, {target.name} sees {actor.name} throw it onto a lower ledge. With the {wound} already costing so much, going after it is not worth the pain, so {target.name} leaves it behind.'],
  },
  'At a stop in {biome}, {actor.name} offers to carry {target.name}\'s rope. As soon as they reach a ditch, {actor.name} throws it to the bottom. {target.name} sees where it lands but leaves it rather than climb down after it.': {
    role: 'target',
    alternatives: ['At a stop in {biome}, {actor.name} offers to carry {target.name}\'s rope. As soon as they reach a ditch, {actor.name} throws it to the bottom. {target.name} sees where it lands but, with {strain}, leaves it rather than go down after it.'],
  },
  // mountains-wolves-escape
  'Wolves appear below {actor.name} on a trail in {biome}. {actor.name} climbs a narrow rock shelf and waits beyond their reach until the pack moves on.': {
    role: 'actor',
    alternatives: ['Wolves appear below {actor.name} on a trail in {biome}. {actor.name} hauls onto a narrow rock shelf, {strain}, and waits beyond their reach until the pack moves on.'],
  },
  '{actor.name} spots wolves approaching in {biome} and scrambles onto a steep shelf. The pack cannot reach the ledge and eventually leaves.': {
    role: 'actor',
    alternatives: ['{actor.name} spots wolves approaching in {biome} and pulls onto a steep shelf, protecting the {wound}. The pack cannot reach the ledge and eventually leaves.'],
  },
  'A pack of wolves cuts across {actor.name}\'s path in {biome}. A climb onto a narrow shelf keeps {actor.object} out of reach until the trail clears.': {
    role: 'actor',
    alternatives: ['A pack of wolves cuts across {actor.name}\'s path in {biome}. A painful heave onto a narrow shelf, {strain}, keeps {actor.object} out of reach until the trail clears.'],
  },
  'In {biome}, {actor.name} hears wolves on the lower trail and climbs to a steep ledge. Waiting there lets the pack pass without an attack.': {
    role: 'actor',
    alternatives: ['In {biome}, {actor.name} hears wolves on the lower trail and works up to a steep ledge, {strain}. Waiting there lets the pack pass without an attack.'],
  },
  '{actor.name} backs toward a rock shelf as wolves approach through {biome}, then climbs above their reach and stays still until they leave.': {
    role: 'actor',
    alternatives: ['{actor.name} backs toward a rock shelf as wolves approach through {biome}, then hauls up above their reach, protecting the {wound}, and stays still until they leave.'],
  },
  'The lower path in {biome} fills with wolves. {actor.name} scrambles up a steep shelf and waits safely above the pack before climbing down.': {
    role: 'actor',
    alternatives: ['The lower path in {biome} fills with wolves. {actor.name} drags up a steep shelf, {strain}, and waits safely above the pack before getting down.'],
  },
  '{actor.name} climbs a narrow shelf in {biome} as wolves close in along the trail. Unable to follow, the pack moves on, leaving {actor.name} unharmed.': {
    role: 'actor',
    alternatives: ['{actor.name} hauls onto a narrow shelf in {biome} as wolves close in along the trail, {strain}. Unable to follow, the pack moves on, leaving {actor.name} no worse off.'],
  },
  // forest-boar-escape
  'A boar charges from the brush in {biome}. {actor.name} climbs onto a fallen tree and waits until it crashes past, then slips away unharmed.': {
    role: 'actor',
    alternatives: ['A boar charges from the brush in {biome}. {actor.name} hauls onto a fallen tree, {strain}, and waits until it crashes past, then slips away.'],
  },
  'In {biome}, {actor.name} steps too close to a boar in the undergrowth. A quick climb onto a fallen tree keeps the tusks out of reach until it moves on.': {
    role: 'actor',
    alternatives: ['In {biome}, {actor.name} steps too close to a boar in the undergrowth. A painful heave onto a fallen tree, {strain}, keeps the tusks out of reach until it moves on.'],
  },
  '{actor.name} meets a charging boar on a narrow trail in {biome}, climbs a fallen trunk and stays above it until the animal loses interest.': {
    role: 'actor',
    alternatives: ['{actor.name} meets a charging boar on a narrow trail in {biome}, pulls up a fallen trunk despite the {wound}, and stays above it until the animal loses interest.'],
  },
  'The brush erupts beside {actor.name} in {biome}. A boar rushes the path, but {actor.name} climbs a fallen tree and escapes after it passes.': {
    role: 'actor',
    alternatives: ['The brush erupts beside {actor.name} in {biome}. A boar rushes the path, but {actor.name} drags onto a fallen tree, {strain}, and escapes after it passes.'],
  },
  'A boar forces {actor.name} off the trail in {biome}. {actor.name} scrambles up a fallen trunk, lets it charge past and retreats unharmed.': {
    role: 'actor',
    alternatives: ['A boar forces {actor.name} off the trail in {biome}. {actor.name} hauls up a fallen trunk, {strain}, lets it charge past and retreats.'],
  },
  // knockout-hidden-recovery / knockout-hidden-anonymous
  'The first thing {actor.name} sees after waking in {biome} is the underside of a structure. {actor.name} waits until the dizziness eases, then climbs out into the open.': {
    role: 'actor',
    alternatives: ['The first thing {actor.name} sees after waking in {biome} is the underside of a structure. {actor.name} waits until the dizziness eases, then crawls out into the open, protecting the {wound}.'],
  },
  'Someone jumps {target.name} near a set of steps in {biome}. {target.name} blacks out before recognizing them. The attacker leaves {target.object} hidden beneath the steps.': {
    role: 'target',
    alternatives: ['Someone grabs {target.name} near a set of steps in {biome}, and the {wound} leaves no chance to fight back. {target.name} blacks out before recognizing them. The attacker leaves {target.object} hidden beneath the steps.'],
  },
  // arena-contest-1 / -4, ruins-contest-1 / -2
  '{actor.name} crawls beneath a supply platform in {biome} and pulls its damaged support when {target.name} climbs aboard. The decking collapses onto {target.name}, causing fatal injuries.': {
    role: 'target',
    alternatives: ['{actor.name} crawls beneath a supply platform in {biome} and pulls its damaged support when {target.name} hauls aboard, {strain}. The decking collapses onto {target.name}, causing fatal injuries.'],
  },
  '{target.name} tries to climb a steep cut bank in {biome} rather than face {actor.name}. {actor.name} stamps on the reaching fingers; the fall onto the hard footing below kills {target.name}.': {
    role: 'target',
    alternatives: ['{target.name} tries to haul up a steep cut bank in {biome} rather than face {actor.name}, {strain}. {actor.name} stamps on the reaching fingers; the fall onto the hard footing below kills {target.name}.'],
  },
  '{target.name} tries to cut off {actor.name} by climbing a loose rubble heap in {biome}. {actor.name} rushes its base and pushes {target.name} backward into a deep excavation; the fall is fatal.': {
    role: 'target',
    alternatives: ['{target.name} tries to cut off {actor.name} by hauling up a loose rubble heap in {biome}, {strain}. {actor.name} rushes its base and pushes {target.name} backward into a deep excavation; the fall is fatal.'],
  },
  '{target.name} climbs onto a low broadcast platform in {biome} to see past {actor.name}. {actor.name} kicks the reaching hands away, and the backward fall onto a jagged anchor bolt kills {target.object}.': {
    role: 'target',
    alternatives: ['{target.name} pulls onto a low broadcast platform in {biome} to see past {actor.name}, {strain}. {actor.name} kicks the reaching hands away, and the backward fall onto a jagged anchor bolt kills {target.object}.'],
  },
  '{target.name} tries to climb a ticket booth in {biome} to get above {actor.name}. {actor.name} catches a heel and pulls; the fall onto the booth\'s concrete base kills {target.name}.': {
    role: 'target',
    alternatives: ['{target.name} tries to haul up a ticket booth in {biome} to get above {actor.name}, {strain}. {actor.name} catches a heel and pulls; the fall onto the booth\'s concrete base kills {target.name}.'],
  },
  // drainage-shaft-fall, swamp-hazard-2
  '{actor.name} tries to jump the drainage shaft in {biome} instead of circling it. The far edge crumbles under the landing foot, and {actor.name} falls to death inside the shaft.': {
    role: 'actor',
    alternatives: ['{actor.name} tries to step across the drainage shaft in {biome} despite the {wound}, instead of circling it. The far edge crumbles under the landing foot, and {actor.name} falls to death inside the shaft.'],
  },
  'A discarded sack hangs from a fitting inside the drainage shaft in {biome}. {actor.name} climbs down to inspect it, but the fitting breaks away; the fall to the bottom kills {actor.object}.': {
    role: 'actor',
    alternatives: ['A discarded sack hangs from a fitting inside the drainage shaft in {biome}. {actor.name} lowers down to inspect it, {strain}, but the fitting breaks away; the fall to the bottom kills {actor.object}.'],
  },
  '{actor.name} follows a reed channel into deep swamp mud. Each attempt to climb out sinks {actor.object} farther, until the water closes overhead. {actor.name} drowns.': {
    role: 'actor',
    alternatives: ['{actor.name} follows a reed channel into deep swamp mud. Each attempt to pull free, {strain}, sinks {actor.object} farther, until the water closes overhead. {actor.name} drowns.'],
  },
  // final-beacon-5 / -6
  '{target.name} follows {actor.name} onto a narrow service platform in {biome}. {actor.name} jumps back to solid ground and kicks away its damaged supporting strut. The platform collapses beneath {target.name}; the fall is fatal.': {
    role: 'actor',
    alternatives: ['{target.name} follows {actor.name} onto a narrow service platform in {biome}. {actor.name} drops back to solid ground, {strain}, and kicks away its damaged supporting strut. The platform collapses beneath {target.name}; the fall is fatal.'],
    otherAlternatives: ['{target.name} follows {actor.name} onto a narrow service platform in {biome}. {actor.name} jumps back to solid ground and kicks away its damaged supporting strut. The platform collapses beneath {target.name}, whose {wound} leaves no time to get clear; the fall is fatal.'],
  },
  '{actor.name} repeatedly gives ground around a crumbling wall in {biome}, making {target.name} hurry each turn. When {target.name} finally vaults the wall, {actor.name} catches an ankle and sends {target.object} headfirst into its stone base; the injury is fatal.': {
    role: 'target',
    alternatives: ['{actor.name} repeatedly gives ground around a crumbling wall in {biome}, making {target.name} hurry each turn. When {target.name} finally drags over the wall, {strain}, {actor.name} catches an ankle and sends {target.object} headfirst into its stone base; the injury is fatal.'],
  },
  '{actor.name} and {target.name} circle a sunken rest area in {biome}, each trying to force the other down into it. {actor.name} jumps in first, catches {target.name}\'s trailing leg from below, and pulls {target.object} headfirst against the concrete rim; the impact kills {target.object}.': {
    role: 'actor',
    alternatives: ['{actor.name} and {target.name} circle a sunken rest area in {biome}, each trying to force the other down into it. {actor.name} drops in first, {strain}, catches {target.name}\'s trailing leg from below, and pulls {target.object} headfirst against the concrete rim; the impact kills {target.object}.'],
    otherAlternatives: ['{actor.name} and {target.name} circle a sunken rest area in {biome}, each trying to force the other down into it. {actor.name} jumps in first, catches {target.name}\'s trailing leg from below, and pulls {target.object} headfirst against the concrete rim; with the {wound} slowing every move, {target.name} cannot twist away, and the impact kills {target.object}.'],
  },
  '{target.name} corners {actor.name} inside a cramped shelter in {biome}. {actor.name} kicks out its loose rear slats and climbs onto the low roof; when {target.name} runs outside to follow, {actor.name} jumps onto the shoulders, driving {target.name} headfirst into the foundation with fatal force.': {
    role: 'actor',
    alternatives: ['{target.name} corners {actor.name} inside a cramped shelter in {biome}. {actor.name} kicks out its loose rear slats and hauls onto the low roof, {strain}; when {target.name} comes outside to follow, {actor.name} drops onto the shoulders, driving {target.name} headfirst into the foundation with fatal force.'],
    otherAlternatives: ['{target.name} corners {actor.name} inside a cramped shelter in {biome}. {actor.name} kicks out its loose rear slats and climbs onto the low roof; when {target.name} runs outside to follow, the {wound} costs a step, and {actor.name} jumps onto the shoulders, driving {target.name} headfirst into the foundation with fatal force.'],
  },
  '{target.name} consults the official course map in {biome} and races toward the marked exit. {actor.name} has already pulled the marker from the board. When {target.name} doubles back, the fight over the missing marker ends in a fatal blow.': {
    role: 'target',
    alternatives: ['{target.name} consults the official course map in {biome} and hurries toward the marked exit, {strain}. {actor.name} has already pulled the marker from the board. When {target.name} doubles back, the fight over the missing marker ends in a fatal blow.'],
  },
  'A climb in {biome} is timed by lights running up the wall. {actor.name} takes a lower exit when the lights stall. {target.name} stays on the wall as its rungs retract and dies in the fall.': {
    role: 'target',
    alternatives: ['A wall course in {biome} is timed by lights running up it. {actor.name} takes a lower exit when the lights stall. {target.name} stays on the wall, {strain}, as its rungs retract and dies in the fall.'],
  },
  // ruins-trap-escape
  '{actor.name} draws {target.name} onto a covered lift shaft in the ruins, but {target.name} spots the bowed paneling and jumps onto the stone threshold.': {
    role: 'target',
    alternatives: ['{actor.name} draws {target.name} onto a covered lift shaft in the ruins, but {target.name} spots the bowed paneling and lunges onto the stone threshold, {strain}.'],
  },
  '{actor.name} knocks a support from a ruined balcony, but {target.name} grips a window frame and climbs into the building before the floor falls.': {
    role: 'target',
    alternatives: ['{actor.name} knocks a support from a ruined balcony, but {target.name} grips a window frame and hauls into the building, {strain}, before the floor falls.'],
  },
  // other fatal or hazardous climbs
  'In {biome}, {actor.name} retreats from wolves down a gully that ends at a cliff face. The pack catches up before {actor.name} can climb out and kills {actor.object}.': {
    role: 'actor',
    alternatives: ['In {biome}, {actor.name} retreats from wolves down a gully that ends at a cliff face. With {strain}, {actor.name} cannot haul out in time, and the pack catches up and kills {actor.object}.'],
  },
  '{actor.name} climbs the ruined stairwell in {biome} for a better view. A concrete tread breaks beneath {actor.possessive} feet, sending {actor.object} through the open center. The fall is fatal.': {
    role: 'actor',
    alternatives: ['{actor.name} drags up the ruined stairwell in {biome} for a better view, {strain}. A concrete tread breaks beneath {actor.possessive} feet, sending {actor.object} through the open center. The fall is fatal.'],
  },
  'An old tree platform gives way as {actor.name} climbs onto it in the forest. Broken decking falls with {actor.object}, and the landing is fatal.': {
    role: 'actor',
    alternatives: ['An old tree platform gives way as {actor.name} hauls onto it in the forest, {strain}. Broken decking falls with {actor.object}, and the landing is fatal.'],
  },
  '{actor.name} crosses the boundary into the Forest and pulls a rotten root loose as {target.name} climbs a bank; the fatal fall breaks {target.possessive} neck.': {
    role: 'target',
    alternatives: ['{actor.name} crosses the boundary into the Forest and pulls a rotten root loose as {target.name} drags up a bank, {strain}; the fatal fall breaks {target.possessive} neck.'],
  },
  '{actor.name} pulls the pegs from a forest work platform as {target.name} climbs down. The ladder tears away, and the fall kills {target.object}.': {
    role: 'target',
    alternatives: ['{actor.name} pulls the pegs from a forest work platform as {target.name} lowers down, {strain}. The ladder tears away, and the fall kills {target.object}.'],
  },
};
