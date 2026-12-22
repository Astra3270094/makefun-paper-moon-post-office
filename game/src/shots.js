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
    // close-up: dials mid-turn, drawer just sprung — no code in the caption
    set({ dials: [...DIAL_CODE], drawerOpen: true, hasCrank: true, hasNote: true, selected: 'crank', zoom: { cx: 245, cy: 470, scale: 2.1 } },
      { drawer: 1 },
      'The stamp drawer springs open — a brass crank and the keeper\'s note.',
      'OBJECTIVE · Wind the stopped clock (Lock 2)');
  } else if (name === 'safe') {
    set({ dials: [...DIAL_CODE], drawerOpen: true, hasCrank: true, hasNote: true, clockWound: true, keypad: '0425', safeOpen: true, hasKey: true, selected: 'key', zoom: { cx: 890, cy: 470, scale: 2.0 } },
      { drawer: 1, clock: 1, safe: 1 },
      'The safe swings open — the door key, at last.',
      'OBJECTIVE · Unlock the door padlock (Lock 3)');
  } else if (name === 'escape') {
    set({ dials: [...DIAL_CODE], drawerOpen: true, hasCrank: true, hasNote: true, clockWound: true, keypad: '0425', safeOpen: true, hasKey: true, doorOpen: true, escapedAt: performance.now() },
      { drawer: 1, clock: 1, safe: 1, door: 1 },
      'Sunrise over the rooftops. You are out — first post can wait.',
      'ESCAPED · all three locks open');
    state.startedAt = state.escapedAt - 754000;
  } else { // cover: opening frame, moonlit room, nothing solved, no spoilers
    set({ dials: [0, 0, 0], keypad: '' },
      {},
      'Locked in after the last post. Three locks between you and sunrise.',
      'OBJECTIVE · Escape before sunrise');
  }
}
