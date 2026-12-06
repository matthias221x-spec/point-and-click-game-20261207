// The game's state and its rules: where Wren is and where she is walking, what the night
// remembers (flags), what the inventory holds, and which dialogue line is showing. The
// renderer only paints this state; it never changes it.

import { FIELD, HOTSPOTS, STEP, WALK_SPEED } from './config.js';
import { createRandom } from './random.js';
import { lookThroughWindow, openingLine, talkToKeeper, useDrawer, useLamp } from './story.js';

/** How fast the dialogue line types itself out, in characters per second. */
const TYPE_SPEED = 45;

/** Seconds after the lamp is lit before the ending card may appear. */
const ENDING_DELAY = 5;

export function createWorld(seed) {
  const random = createRandom(seed);
  // Fixed speckles for the room: dust motes and rain streaks keep their places all night.
  const motes = Array.from({ length: 40 }, (_, i) => ({
    x: random() * FIELD.width,
    y: random() * FIELD.sceneHeight,
    r: 0.8 + random() * 1.8,
    drift: 0.2 + random() * 0.6,
    phase: random() * Math.PI * 2,
  }));
  const rain = Array.from({ length: 60 }, (_, i) => ({
    x: random() * 280,
    y: random() * 280,
    len: 8 + random() * 14,
    speed: 220 + random() * 160,
  }));
  return {
    seed,
    random,
    motes,
    rain,
    time: 0,
    screen: 'title',
    flags: freshFlags(),
    // Wren starts just inside the door, bottom left of the room.
    wren: { x: 120, y: FIELD.floorY, targetX: 120, walking: false, facing: 1 },
    inventory: ['brassKey', 'flint'],
    dialogue: { speaker: '', text: '', shown: 0 },
    hover: null,
    // The hotspot the player clicked and is walking to; the action fires on arrival.
    pending: null,
    beamAngle: -0.5,
    endingAt: null,
    endingShown: false,
  };
}

function freshFlags() {
  return {
    met: false,
    drawerOpen: false,
    lensTaken: false,
    lensFitted: false,
    lampLit: false,
    logGiven: false,
  };
}

/** Back to the first night: a fresh world, same seed, title screen showing. */
export function resetWorld(world) {
  const fresh = createWorld(world.seed);
  Object.assign(world, fresh);
}

/** Begin the night: leave the title screen, show Bram's opening line. */
export function beginNight(world) {
  world.screen = 'play';
  showDialogue(world, openingLine());
}

/** Put a line in the dialogue bar, typed from the start. Instant in shot mode. */
export function showDialogue(world, line, instant = false) {
  world.dialogue = { speaker: line.speaker, text: line.text, shown: instant ? line.text.length : 0 };
}

/** The dialogue line is fully typed when shown has caught up with the text. */
export function dialogueComplete(world) {
  return world.dialogue.shown >= world.dialogue.text.length;
}

/** Clicking the dialogue bar finishes the line at once, or dismisses the ending card. */
export function advanceDialogue(world) {
  if (world.endingShown) {
    resetWorld(world);
    beginNight(world);
    return;
  }
  if (!dialogueComplete(world)) world.dialogue.shown = world.dialogue.text.length;
}

function removeItem(world, id) {
  const at = world.inventory.indexOf(id);
  if (at !== -1) world.inventory.splice(at, 1);
}

function addItem(world, id) {
  if (!world.inventory.includes(id)) world.inventory.push(id);
}

/**
 * Apply what a hotspot's story action asks for: inventory changes, flag flips, the line
 * and the sound. Returns the sound name for the audio layer, or null.
 */
function applyAction(world, result, instant) {
  const flags = world.flags;
  if (result.openDrawer) flags.drawerOpen = true;
  if (result.takeKey) removeItem(world, 'brassKey');
  if (result.takeLens) {
    flags.lensTaken = true;
    addItem(world, 'lens');
  }
  if (result.fitLens) {
    flags.lensFitted = true;
    removeItem(world, 'lens');
  }
  if (result.giveLog) {
    flags.logGiven = true;
    addItem(world, 'log');
  }
  if (result.lightLamp) {
    flags.lampLit = true;
    world.endingAt = world.time + ENDING_DELAY;
  }
  showDialogue(world, result.line, instant);
  return result.sound ?? null;
}

/**
 * Run a hotspot's action at once (the shots use this; live play walks first, then calls
 * it on arrival). Returns the sound name.
 */
export function activateHotspotNow(world, id, instant = false) {
  const flags = world.flags;
  if (id === 'keeper') {
    const line = talkToKeeper(flags);
    flags.met = true;
    showDialogue(world, line, instant);
    return 'talk';
  }
  if (id === 'drawer') return applyAction(world, useDrawer(flags, world.inventory), instant);
  if (id === 'lamp') return applyAction(world, useLamp(flags, world.inventory), instant);
  if (id === 'window') {
    showDialogue(world, lookThroughWindow(flags), instant);
    return 'click';
  }
  return null;
}

/**
 * Click a hotspot: Wren walks to its stand point, and the action fires when she arrives.
 * Clicking the same hotspot again while walking just re-targets her.
 */
export function clickHotspot(world, id) {
  const spot = HOTSPOTS[id];
  if (!spot) return null;
  world.wren.targetX = spot.standX;
  world.wren.walking = true;
  world.pending = id;
  return null;
}

/** Click the floor: Wren walks there, with nothing waiting at the end. */
export function clickFloor(world, x) {
  world.wren.targetX = Math.max(60, Math.min(FIELD.width - 60, x));
  world.wren.walking = true;
  world.pending = null;
}

/** Advance the world one fixed step: walking, typing, the lamp beam, the ending timer. */
export function stepWorld(world, onSound) {
  world.time += STEP;
  const wren = world.wren;
  if (wren.walking) {
    const dx = wren.targetX - wren.x;
    const step = WALK_SPEED * STEP;
    if (Math.abs(dx) <= step) {
      wren.x = wren.targetX;
      wren.walking = false;
      if (world.pending) {
        const id = world.pending;
        world.pending = null;
        const sound = activateHotspotNow(world, id);
        if (sound && onSound) onSound(sound);
      }
    } else {
      wren.x += Math.sign(dx) * step;
      wren.facing = Math.sign(dx);
    }
  }
  if (!dialogueComplete(world)) {
    world.dialogue.shown = Math.min(
      world.dialogue.text.length,
      world.dialogue.shown + TYPE_SPEED * STEP,
    );
  }
  if (world.flags.lampLit) world.beamAngle += STEP * 0.25;
  if (world.endingAt !== null && !world.endingShown && world.time >= world.endingAt) {
    world.endingShown = true;
    world.screen = 'ending';
  }
}
