// Mouse and keyboard: hover a hotspot and the cursor answers back, click one and Wren
// walks there and uses it, click the floor and she just walks. Keys 1-4 pick a hotspot,
// Enter uses it, Space finishes a line, M mutes the sound.

import { DIALOGUE, FIELD, HOTSPOT_ORDER, HOTSPOTS } from './config.js';
import { advanceDialogue, beginNight, clickFloor, clickHotspot } from './world.js';

const ACTION_CONFIRM = 1;
const ACTION_NEXT = 2;
const ACTION_MUTE = 4;

/** Map a client (CSS pixel) point into the logical 1280x800 scene. */
function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
  const ox = (rect.width - FIELD.width * scale) / 2;
  const oy = (rect.height - FIELD.height * scale) / 2;
  return {
    x: (clientX - rect.left - ox) / scale,
    y: (clientY - rect.top - oy) / scale,
  };
}

/** The hotspot whose rectangle holds (x, y), or null. */
function hotspotAt(x, y) {
  for (const id of HOTSPOT_ORDER) {
    const r = HOTSPOTS[id].rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return id;
  }
  return null;
}

export function createInput(canvas, world, onAction) {
  let actions = 0;
  let selectedIndex = 0;

  function setCursorFor(point) {
    const id = hotspotAt(point.x, point.y);
    world.hover = id;
    canvas.style.cursor = id ? 'pointer' : 'default';
    return id;
  }

  canvas.addEventListener('mousemove', (event) => {
    setCursorFor(toLogical(canvas, event.clientX, event.clientY));
  });

  canvas.addEventListener('click', (event) => {
    const point = toLogical(canvas, event.clientX, event.clientY);
    if (world.screen === 'title') {
      beginNight(world);
      onAction('begin');
      return;
    }
    if (world.screen === 'ending') {
      advanceDialogue(world);
      onAction('click');
      return;
    }
    if (point.y >= DIALOGUE.y) {
      advanceDialogue(world);
      onAction('click');
      return;
    }
    const id = hotspotAt(point.x, point.y);
    if (id) {
      clickHotspot(world, id);
      onAction('click');
    } else if (point.y < FIELD.sceneHeight) {
      clickFloor(world, point.x);
      onAction('click');
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key >= '1' && event.key <= '4') {
      selectedIndex = Number(event.key) - 1;
      const id = HOTSPOT_ORDER[selectedIndex];
      world.hover = id;
      canvas.style.cursor = 'pointer';
    } else if (event.key === 'Enter') {
      actions |= ACTION_CONFIRM;
    } else if (event.key === ' ') {
      event.preventDefault();
      actions |= ACTION_NEXT;
    } else if (event.key === 'm' || event.key === 'M') {
      actions |= ACTION_MUTE;
    }
  });

  return {
    /** Take and clear the actions queued since the last call. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The hotspot the number keys last picked, for Enter to use. */
    selectedHotspot() {
      return HOTSPOT_ORDER[selectedIndex];
    },
  };
}

export { ACTION_CONFIRM, ACTION_NEXT, ACTION_MUTE };
