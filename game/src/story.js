// The story: every line anyone says, and what each hotspot does in each state of the night.
// Bram remembers what Wren has done — his lines change as the drawer opens, the lens is
// found, the lamp is fitted and the light is lit — so the scene is worth re-reading. The
// puzzle is a chain the story drives (key -> drawer -> lens -> lamp -> spark), never
// combining everything with everything: each step has exactly one sensible use.

// A dialogue line: who says it, and the words. Lines stay short enough for two lines in
// the dialogue bar.
export function line(speaker, text) {
  return { speaker, text };
}

const INTRO = line(
  'Bram',
  '\u201cYou\u2019re late, runner. The lamp died at dusk, and the ships are out there in the dark.\u201d',
);

const KEEPER_FIRST = line(
  'Bram',
  '\u201cFifty years I\u2019ve kept this light. Tonight it goes dark \u2014 unless that drawer gives up my lens. You\u2019ve the harbourmaster\u2019s key, haven\u2019t you?\u201d',
);
const KEEPER_BEFORE_DRAWER = line(
  'Bram',
  '\u201cThe drawer, runner. Brass key, top lock. My hands shake too much for it now.\u201d',
);
const KEEPER_AFTER_LENS = line(
  'Bram',
  '\u201cThere she is \u2014 the lens I ground myself, winters ago. She fits the lamp like she was born to it.\u201d',
);
const KEEPER_AFTER_FIT = line(
  'Bram',
  '\u201cTake my log, runner. If the light ever fails again, someone must know how she works.\u201d',
);
const KEEPER_AFTER_LIGHT = line(
  'Bram',
  '\u201cThere she burns. Fifty years, and she still knows the way home. Thank you, Wren.\u201d',
);

const DRAWER_UNLOCK = line(
  'Wren',
  'The brass key turns smooth as butter. Inside, wrapped in oilcloth: the polished lens.',
);
const DRAWER_TAKE_LENS = line(
  'Wren',
  'The lens is cool and heavy in my hand. Bram ground this himself \u2014 you can feel the winters in it.',
);
const DRAWER_OPEN_EMPTY = line(
  'Wren',
  'The drawer stands open. Dust, and the ghost of oilcloth. Nothing left to take.',
);
const DRAWER_LOCKED = line(
  'Wren',
  'Locked fast. The keyhole is brass, worn smooth by fifty years of turning.',
);

const LAMP_DARK = line(
  'Wren',
  'The signal lamp sits dark. Its lens housing gapes empty \u2014 no glass to throw the light.',
);
const LAMP_FIT = line(
  'Wren',
  'The lens seats true. Behind me, Bram presses his logbook into my hands. \u201cIf she ever fails again, someone must know how she works.\u201d',
);
const LAMP_NEEDS_SPARK = line(
  'Wren',
  'The lens is seated true. All it wants now is a spark.',
);
const LAMP_IGNITE = line(
  'Wren',
  'The flint catches. Light floods the lens \u2014 and Gull Rock wakes.',
);
const LAMP_LIT = line(
  'Wren',
  'The beam turns slow over the black water, steady as a heartbeat.',
);

const WINDOW_DARK = line(
  'Wren',
  'Beyond the glass: black water, black sky, and somewhere out there, ships feeling their way home.',
);
const WINDOW_LIT = line(
  'Wren',
  'Through the glass the beam sweeps the waves, and far off, a ship answers with her own small light.',
);

export const ENDING_TITLE = 'THE LIGHT IS LIT';
export const ENDING_SUB = 'Gull Rock endures. The ships will find their way home tonight.';

/** The line the room opens with, before the player has clicked anything. */
export function openingLine() {
  return INTRO;
}

/**
 * What Bram says when Wren talks to him. The keeper remembers: each stage of the night
 * has its own line, and he never repeats the introduction once it is spent.
 */
export function talkToKeeper(flags) {
  if (flags.lampLit) return KEEPER_AFTER_LIGHT;
  if (flags.lensFitted) return KEEPER_AFTER_FIT;
  if (flags.lensTaken) return KEEPER_AFTER_LENS;
  if (!flags.met) return KEEPER_FIRST;
  return KEEPER_BEFORE_DRAWER;
}

/**
 * What the drawer does. Returns the line to show and the sound to play.
 * The key stays in the lock once it has turned; the lens is taken on the next click.
 */
export function useDrawer(flags, inventory) {
  if (!flags.drawerOpen) {
    if (inventory.includes('brassKey')) {
      return { line: DRAWER_UNLOCK, sound: 'unlock', openDrawer: true, takeKey: true };
    }
    return { line: DRAWER_LOCKED, sound: 'locked' };
  }
  if (!flags.lensTaken) {
    return { line: DRAWER_TAKE_LENS, sound: 'chime', takeLens: true };
  }
  return { line: DRAWER_OPEN_EMPTY, sound: 'click' };
}

/** What the signal lamp does: it wants its lens first, then a spark. */
export function useLamp(flags, inventory) {
  if (flags.lampLit) return { line: LAMP_LIT, sound: 'click' };
  if (!flags.lensFitted) {
    if (inventory.includes('lens')) {
      return { line: LAMP_FIT, sound: 'chime', fitLens: true, giveLog: true };
    }
    return { line: LAMP_DARK, sound: 'click' };
  }
  if (inventory.includes('flint')) {
    return { line: LAMP_IGNITE, sound: 'ignite', lightLamp: true };
  }
  return { line: LAMP_NEEDS_SPARK, sound: 'click' };
}

/** Looking out at the sea: the same window, a different night, once the light is lit. */
export function lookThroughWindow(flags) {
  return flags.lampLit ? WINDOW_LIT : WINDOW_DARK;
}
