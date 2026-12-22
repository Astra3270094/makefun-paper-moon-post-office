// Screenshot staging behind ?shot=cover|drawer|safe|escape. Each scene sets the
// real puzzle state to a moment a player genuinely reaches, so the frame is
// the game itself, never a mock-up.
import { DIAL_CODE } from './puzzles.js';

export function applyShot(state, name) {
  const set = (patch, anim, message, objective) => {
    Object.assign(state, patch);
    Object.assign(state.anim, anim);
    state.message = message; state.objective = objective;
    state.startedAt = performance.now() - 754000; // timer reads 12:34
  };
  if (name === 'drawer') {
    set({ dials: [...DIAL_CODE], drawerOpen: true, hasCrank: true, hasNote: true, selected: 'crank' },
      { drawer: 1 },
      'The dials click: 3 · 1 · 7. Inside — a brass crank and the keeper\'s note.',
      'OBJECTIVE · Wind the stopped clock (Lock 2)');
  } else if (name === 'safe') {
    set({ dials: [...DIAL_CODE], drawerOpen: true, hasCrank: true, hasNote: true, clockWound: true, keypad: '0425', safeOpen: true, hasKey: true, selected: 'key' },
      { drawer: 1, clock: 1, safe: 1 },
      '0-4-2-5. The safe swings open — the door key, at last.',
      'OBJECTIVE · Unlock the door padlock (Lock 3)');
  } else if (name === 'escape') {
    set({ dials: [...DIAL_CODE], drawerOpen: true, hasCrank: true, hasNote: true, clockWound: true, keypad: '0425', safeOpen: true, hasKey: true, doorOpen: true, escapedAt: performance.now() },
      { drawer: 1, clock: 1, safe: 1, door: 1 },
      'Sunrise over the rooftops. You are out — first post can wait.',
      'ESCAPED · all three locks open');
    state.startedAt = state.escapedAt - 754000;
  } else { // cover: mid-game, every lock and the inventory on show
    set({ dials: [...DIAL_CODE], drawerOpen: true, hasCrank: true, hasNote: true, clockWound: true, keypad: '04', selected: 'crank' },
      { drawer: 1, clock: 1 },
      'Postmarks 3 · 1 · 7 opened the drawer. The clock says 4:25 — now the safe.',
      'OBJECTIVE · Crack the keypad safe (Lock 2)');
  }
}
