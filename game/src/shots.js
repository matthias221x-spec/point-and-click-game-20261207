// The screenshot scenes behind ?shot=start|play|end. Each one stages a real state of the
// night — the same flags, inventory and dialogue a player would have at that point — and
// freezes the clock, so the same seed always paints the same frame. Nothing here edits the
// game; it only walks the story forward through the world's own actions.

import { activateHotspotNow, beginNight, resetWorld, showDialogue } from './world.js';
import { openingLine, talkToKeeper } from './story.js';

const SHOT_TIME = { start: 2.0, play: 3.0, end: 5.0 };

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and freeze
 * its clock there, so the fire, rain and beam never move between runs.
 */
export function stageShot(name, world) {
  resetWorld(world);
  beginNight(world);
  world.time = SHOT_TIME[name] ?? SHOT_TIME.start;
  if (name === 'play') {
    stageMidGame(world);
  } else if (name === 'end') {
    stageEndGame(world);
  } else {
    stageOpening(world);
  }
  // The shots show the room, never the title or ending card.
  world.screen = 'play';
  world.endingShown = false;
  world.endingAt = null;
}

/** The opening: Wren has just come in from the rain; Bram is already talking. */
function stageOpening(world) {
  world.wren.x = 520;
  world.wren.targetX = 520;
  world.wren.facing = -1;
  showDialogue(world, openingLine(), true);
}

/** Mid-game: the drawer is open, the lens is in hand, Bram remembers the key turning. */
function stageMidGame(world) {
  world.flags.met = true;
  activateHotspotNow(world, 'drawer', true); // unlocks: the key stays in the lock
  activateHotspotNow(world, 'drawer', true); // takes the lens
  world.wren.x = 980;
  world.wren.targetX = 980;
  world.wren.facing = 1;
  showDialogue(world, talkToKeeper(world.flags), true);
}

/** The end: the lens is fitted, the log is handed over, and the lamp is burning. */
function stageEndGame(world) {
  world.flags.met = true;
  activateHotspotNow(world, 'drawer', true);
  activateHotspotNow(world, 'drawer', true);
  activateHotspotNow(world, 'lamp', true); // fits the lens, Bram hands over the log
  activateHotspotNow(world, 'lamp', true); // strikes the flint, the lamp lights
  world.beamAngle = -0.9;
  world.wren.x = 850;
  world.wren.targetX = 850;
  world.wren.facing = 1;
  showDialogue(world, talkToKeeper(world.flags), true);
}
