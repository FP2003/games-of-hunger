import { withArticle } from '../domain/grammar';

/**
 * Shared wording pools for picking up equipment in the opening scramble and while
 * searching. Every weapon and gear template draws from the same pool and shares one
 * situation id per wording, so the narrator's least-used rule spans all of them in a
 * run: a second pickup in a game never repeats a choreography while another is unused.
 */
type Pickup = (item: string) => string;

const weaponOpenings: readonly Pickup[] = [
  item => `{actor.name} reaches the weapon rack at the Center Podium, claims ${item}, and backs away from the scramble.`,
  item => `Elbowing past two tributes at the arms stand, {actor.name} comes away with ${item}.`,
  item => `On a bracket at the edge of the Center Podium hangs ${item}. {actor.name} lifts it free and retreats.`,
  item => `{actor.name} vaults an overturned table in the opening rush, snatches ${item} from the spilled pile, and keeps moving.`,
  item => `{actor.name} kicks the lid off a weapons crate beside the podium steps, grabs ${item}, and slips out of the crowd.`,
  item => `Beneath a canvas sheet near the podium steps, {actor.name} finds ${item} laid out on a foam-lined tray and takes it.`,
  item => `While the horn still echoes, {actor.name} crosses the ring of metal plates to a gear wall and takes down ${item}.`,
  item => `{actor.name} wrestles ${item} out from under a heap of abandoned packs and bolts for the edge of the ruins.`,
  item => `Reaching between two fighters, {actor.name} grabs ${item} from an arms cart and pulls back.`,
  item => `{actor.name} unhooks ${item} from the podium's supply wall and slips behind a broken pillar.`,
  item => `A quick sprint along the rim of the podium gets {actor.name} to the weapons table first. {actor.name} takes ${item} and falls back.`,
  item => `{actor.name} pulls ${item} from a bundle of poles and blades strapped to a trolley, then shoulders away from the crowd.`,
];

const gearOpenings: readonly Pickup[] = [
  item => `{actor.name} pries open a case at the edge of the Center Podium and walks off with ${item}.`,
  item => `While the others fight over food, {actor.name} finds ${item} wedged between two toppled crates and slips away.`,
  item => `A latch gives under {actor.name}'s hands near the podium. Inside lies ${item}, and {actor.name} is gone before anyone looks up.`,
  item => `{actor.name} sprints the last few steps to the podium, grabs ${item} from a half-buried locker, and keeps running.`,
  item => `Under a collapsed awning near the Center Podium, {actor.name} uncovers ${item} and carries it clear of the fighting.`,
  item => `{actor.name} kicks a dented crate aside, takes ${item} from the packing straw, and heads for the edge of the ruins.`,
  item => `Nobody is watching the far side of the podium. {actor.name} lifts a tarp, finds ${item}, and takes it.`,
  item => `{actor.name} ducks under a fallen banner in the first rush and comes up holding ${item}.`,
  item => `Pulling free of a snagged strap, {actor.name} finds it tied to ${item} and keeps it.`,
  item => `Shouldering past two tributes arguing over backpacks, {actor.name} reaches a supply locker, takes ${item}, and withdraws.`,
  item => `{actor.name} reaches the gantry above the Center Podium before anyone else and collects ${item} from a strapped-down crate.`,
  item => `When the horn sounds, {actor.name} runs for a stack of crates on the left, tears one open, and comes away with ${item}.`,
  item => `{actor.name} cracks a sealed hatch in the podium floor and lifts out ${item}.`,
];

const finds: readonly Pickup[] = [
  item => `{actor.name} pulls a half-buried case out of the ground in {biome} and finds ${item} inside.`,
  item => `Behind a fallen signpost in {biome}, {actor.name} spots a sealed case and takes ${item} from it.`,
  item => `{actor.name} follows a line of scuffed dirt to a hidden locker in {biome} and forces it open. Inside is ${item}.`,
  item => `Something metallic glints under a drift of debris in {biome}. {actor.name} digs it out and finds ${item}.`,
  item => `A dented drop pod lies on its side in {biome}. {actor.name} forces the hatch and comes away with ${item}.`,
  item => `{actor.name} wipes grime from a buried arena panel in {biome}, discovers a hidden compartment, and removes ${item}.`,
  item => `Tucked beneath a ledge in {biome}, a sealed container catches {actor.name}'s eye. {actor.name} breaks the seal and lifts out ${item}.`,
  item => `{actor.name} sorts through abandoned packs in {biome} and finds ${item} at the bottom of one.`,
  item => `The lid of a battered cache in {biome} has been left unlatched. {actor.name} reaches in and takes ${item}.`,
  item => `{actor.name} stumbles on a toppled supply stand in {biome}. Among the spilled contents lies ${item}, which {actor.name} claims.`,
  item => `After a short search around an old checkpoint in {biome}, {actor.name} uncovers a stash holding ${item}.`,
  item => `{actor.name} pries a rusted hasp off a footlocker in {biome} and lifts out ${item}.`,
  item => `A cracked storage tube leans against a fallen post in {biome}. {actor.name} twists off its cap and slides out ${item}.`,
  item => `{actor.name} digs through a pile of debris beside a collapsed shelter in {biome} and unearths ${item}.`,
];

/** Which wordings carry the optional item detail sentence (spread so details do not cluster). */
const detailedOpenings = new Set([0, 3, 5, 8, 11]);
const detailedFinds = new Set([1, 4, 7, 10]);

export type PickupKind = 'weapon-opening' | 'gear-opening' | 'find';
const pools: Record<PickupKind, readonly Pickup[]> = { 'weapon-opening': weaponOpenings, 'gear-opening': gearOpenings, find: finds };
const detailed: Record<PickupKind, ReadonlySet<number>> = { 'weapon-opening': new Set(), 'gear-opening': detailedOpenings, find: detailedFinds };

/** Wordings and shared situation ids for one item. `name` is a bare item name; `detail` is an optional complete sentence; `alias` is an alternative bare description. */
export function pickupWording(kind: PickupKind, name: string, detail?: string, alias?: string) {
  const item = withArticle(name);
  const aliased = alias ? withArticle(alias) : item;
  const variants = pools[kind].map((make, index) => {
    // The full name still appears in the scenes that use the item; half the pickups describe it differently.
    const text = make(index % 2 ? aliased : item);
    return detail && detailed[kind].has(index) ? `${text} ${detail}` : text;
  });
  return { variants, variantSituations: variants.map((_, index) => `pickup-${kind}-${index}`) };
}
