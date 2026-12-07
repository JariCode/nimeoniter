// Scene component per intro id. Captions/timings are in data/intros.js and
// triggers in backend/data/intros.js; a new intro needs an entry in all three.
import { AwakeningScene, NeighboursScene, WatchtowerScene } from './medieval';
import { NeonScene, StaticScene, SummitScene } from './city';

export const INTRO_SCENES = {
  medieval_awakening: AwakeningScene,
  medieval_neighbours: NeighboursScene,
  medieval_watchtower: WatchtowerScene,
  city_neon: NeonScene,
  city_static: StaticScene,
  city_summit: SummitScene,
};
