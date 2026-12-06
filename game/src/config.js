// Every tuning number, colour and piece of geometry in one place. The scene is a fixed
// 1280x800 logical canvas: the painted room on top (0..640), a dialogue bar (640..720) and
// an inventory strip (720..800) at the bottom. The renderer scales it to the window, so no
// rule below depends on the screen size.

export const FIELD = { width: 1280, height: 800, sceneHeight: 640, floorY: 600 };

export const DIALOGUE = { y: 640, height: 80 };
export const INVENTORY = { y: 720, height: 80 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** How fast Wren walks, in logical pixels per second. */
export const WALK_SPEED = 300;

/** Where Wren stands to use each hotspot, and the hotspot's own rectangle. */
export const HOTSPOTS = {
  keeper: { label: 'Keeper Bram', rect: { x: 268, y: 296, w: 132, h: 268 }, standX: 452 },
  window: { label: 'The Window', rect: { x: 508, y: 22, w: 264, h: 264 }, standX: 640 },
  lamp: { label: 'Signal Lamp', rect: { x: 772, y: 372, w: 196, h: 128 }, standX: 862 },
  drawer: { label: 'Locked Drawer', rect: { x: 1052, y: 252, w: 176, h: 312 }, standX: 1004 },
};

/** Hotspot ids in the order Tab cycles them. */
export const HOTSPOT_ORDER = ['keeper', 'window', 'lamp', 'drawer'];

export const PALETTE = {
  wall: '#4a3423',
  wallDark: '#38271a',
  wallLight: '#5d422c',
  floor: '#3a2a1c',
  floorLight: '#4b3826',
  wood: '#6b4a2f',
  woodDark: '#4e3520',
  brass: '#d9a441',
  brassDark: '#9c7327',
  glass: '#9fc4d8',
  sea: '#0e2438',
  seaLight: '#1d4258',
  night: '#0a1622',
  fire: '#ff9a3c',
  fireHot: '#ffd23c',
  beam: '#ffe9a8',
  ink: '#f2e8d5',
  inkDim: '#c9b896',
  muted: '#8d8271',
  panel: '#241a12',
  panelEdge: '#6b4a2f',
  keeperCoat: '#2e4a4a',
  keeperBeard: '#e8e0cc',
  wrenCloak: '#e8b93c',
  wrenHood: '#c99a2e',
  glow: '#ffd76a',
};

export const FONT_SERIF = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** localStorage key for the best (only) ending this browser has seen. */
export const ENDING_KEY = 'gull-rock.ending-seen';
