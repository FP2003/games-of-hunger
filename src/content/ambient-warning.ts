import type { BiomeId } from '../domain';

export type WarningStatus = 'weather-warning' | 'closure-warning';

/**
 * One-sentence ambient notes for ordinary scenes in a biome under a warning.
 * They match the hazards in arena.ts: weather warnings are whiteout, wind,
 * rising water, freezing rain and sandstorm; closures are cold, controlled
 * burn, flood, rockfall and heat. No names or roles, so any scene can take one.
 */
export const ambientWarnings: Record<Exclude<BiomeId, 'ruins'>, Record<WarningStatus, readonly string[]>> = {
  tundra: {
    'weather-warning': [
      'Snow is already drifting across the trail, and the poles are fading into white.',
      'The wind off the tundra has picked up ahead of the promised whiteout.',
      'A grey wall of snow cloud is building on the horizon.',
      'The light flattens as the tundra sky fills with the coming snow.',
      'Fine snow starts to hiss across the ground, the first of the whiteout.',
    ],
    'closure-warning': [
      'The cold has a lethal edge now, biting through every layer.',
      'Frost is creeping over the trail poles as the temperature drops for good.',
      'Breath freezes in the air as the tundra turns deadly.',
      'Even the snow squeaks with cold as the closure draws near.',
    ],
  },
  forest: {
    'weather-warning': [
      'Gusts are starting to move the canopy, and loose branches creak overhead.',
      'The forest is getting louder as the wind builds toward nightfall.',
      'Dead leaves skitter along the trail ahead of the coming gusts.',
      'Tall trunks groan in the rising wind.',
    ],
    'closure-warning': [
      'The smell of smoke drifts through the trees from the controlled burn.',
      'Crew beacons blink among the trunks as the burn comes nearer.',
      'A haze of ash hangs between the branches.',
      'Heat shimmers off the far trunks where the burn has started.',
    ],
  },
  swamp: {
    'weather-warning': [
      'The water in the channels is already creeping up the reeds.',
      'The lower boardwalk planks are starting to sit under a film of water.',
      'Mud along the bank has turned to soup as the swamp begins to rise.',
      'A slow brown swell lifts the water line a little higher each minute.',
    ],
    'closure-warning': [
      'Distant sluice gates groan as the first flood water starts to move.',
      'The causeway is the only dry ground left among the rising channels.',
      'A low rush of water is filling the swamp from far below.',
      'Reeds bend flat as the flood pushes in.',
    ],
  },
  mountains: {
    'weather-warning': [
      'A thin glaze of ice is starting to form on the ridge stones.',
      'Cold rain spits across the pass, freezing where it lands.',
      'The rock underfoot has gone slick ahead of the freezing rain.',
      'Ice crackles in the cracks of the ledges as the temperature falls.',
    ],
    'closure-warning': [
      'Small stones skitter down the slope as the mountain starts to shift.',
      'A dull boom of rockfall rolls down from the upper passes.',
      'Dust sifts from the cliff faces with every tremor.',
      'Loose scree slides across the trail ahead of the closure.',
    ],
  },
  desert: {
    'weather-warning': [
      'Sand is lifting off the dunes in thin, stinging sheets.',
      'The horizon has gone the colour of rust as the sandstorm gathers.',
      'A dry wind drags grit across the trail ahead of the storm.',
      'The distant dunes blur as the air fills with dust.',
    ],
    'closure-warning': [
      'The heat is rising past anything the cooling stations can handle.',
      'Air above the sand ripples with a heat that dries the throat.',
      'Metal pylons are too hot to touch as the desert turns unlivable.',
      'The cooling vents have gone silent, and the sand is already scorching.',
    ],
  },
};
