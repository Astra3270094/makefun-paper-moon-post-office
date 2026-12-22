// Puzzle state and lock logic for The Paper Moon Post Office.
//
// The chain (every clue is in plain sight in the single frame):
//   Lock 1 - DIAL DRAWER: three letters pinned to the board carry big postmark
//            days 3, 1, 7. Set the drawer's three dials to 3-1-7; inside are
//            a brass crank and the keeper's note.
//   Lock 2 - KEYPAD SAFE: fit the crank to the stopped wall clock and wind
//            it; the hands settle at 4:25. The safe keypad takes 0425;
//            inside is the door key.
//   Lock 3 - DOOR PADLOCK: the brass key opens the padlock and the door
//            swings onto sunrise.
export const DIAL_CODE = [3, 1, 7];
export const KEYPAD_CODE = '0425';
export const CLOCK_TIME = { hour: 4, minute: 25 };

export function freshState() {
  return {
    dials: [0, 0, 0],
    drawerOpen: false,       // lock 1 solved
    hasCrank: false,
    hasNote: false,
    clockWound: false,       // hands at 4:25
    keypad: '',
    safeOpen: false,         // lock 2 solved
    hasKey: false,
    doorOpen: false,         // lock 3 solved -> escaped
    selected: null,          // inventory item id held in hand
    message: 'Locked in after the last post. The moon is up — find a way out before sunrise.',
    objective: 'OBJECTIVE · Open the dial drawer (Lock 1)',
    hintsUsed: 0,
    startedAt: performance.now(),
    escapedAt: null,
    // animation progress 0..1, eased toward targets in main.js
    anim: { drawer: 0, safe: 0, door: 0, clock: 0 },
  };
}

export function inventory(state) {
  const items = [];
  if (state.hasCrank) items.push({ id: 'crank', label: 'Brass crank' });
  if (state.hasNote) items.push({ id: 'note', label: "Keeper's note" });
  if (state.hasKey) items.push({ id: 'key', label: 'Door key' });
  return items;
}

export function hintFor(state) {
  if (!state.drawerOpen) return 'Hint: the three pinned letters are postmarked 3, 1 and 7. Click each drawer dial to turn it.';
  if (!state.clockWound) return 'Hint: select the brass crank, then click the stopped wall clock to wind it.';
  if (!state.safeOpen) return 'Hint: the wound clock stopped at 4:25. Type 0-4-2-5 on the safe keypad.';
  if (!state.doorOpen) return 'Hint: select the door key, then click the padlock on the door.';
  return 'You are out. The post can wait until morning.';
}

export function elapsedSeconds(state, now = performance.now()) {
  const end = state.escapedAt ?? now;
  return Math.max(0, Math.floor((end - state.startedAt) / 1000));
}
export function formatClock(totalSeconds) {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}
