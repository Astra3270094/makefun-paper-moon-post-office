// The Paper Moon Post Office — a one-room escape game.
// Click to examine and use; number keys type on the safe keypad; A/S/D turn
// the drawer dials; H asks for a hint; R restarts. Everything is drawn in
// room.js, every lock's logic lives in puzzles.js, sounds are synthesized.
import { drawRoom, L, DIAL_CENTERS, KEYPAD_KEYS, W, H } from './room.js';
import { freshState, inventory, hintFor, elapsedSeconds, formatClock, DIAL_CODE, KEYPAD_CODE } from './puzzles.js';
import { applyShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
let state = freshState();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(state, shot);
let mouse = { x: -99, y: -99 };
let confetti = [];

function say(msg, objective) {
  state.message = msg;
  if (objective) state.objective = objective;
  status.textContent = msg;
}
function burst() {
  confetti = Array.from({ length: 90 }, (_, i) => ({
    x: 1080 + (i * 37) % 180, y: 120 + (i * 53) % 200,
    vx: -1.6 + (i % 7) * 0.45, vy: 0.6 + (i % 5) * 0.5,
    rot: i * 0.7, col: ['#c73e2e', '#c9973f', '#f6ead2', '#3f7d5a'][i % 4],
    glyph: ['✉', '☾', '✦', '♪'][i % 4],
  }));
}
if (state.doorOpen) burst();

const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
const inCircle = (x, y, cx, cy, r) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
const HINT_BTN = { x: 1086, y: 14, w: 84, h: 36 };
const RESTART_BTN = { x: 1180, y: 14, w: 86, h: 36 };
const SLOT = i => ({ x: 330 + i * 118, y: 652, w: 104, h: 56 });

function turnDial(i) {
  if (state.drawerOpen) return;
  state.dials[i] = (state.dials[i] + 1) % 10;
  sfx.dial();
  if (state.dials.every((d, k) => d === DIAL_CODE[k])) {
    state.drawerOpen = true;
    sfx.unlock(); setTimeout(() => sfx.drawer(), 180);
    say('Click — 3 · 1 · 7. The stamp drawer springs open: a brass crank and a note inside. Click the drawer to take them.',
      'OBJECTIVE · Take the crank, then wind the clock (Lock 2)');
  } else {
    say(`Dial ${i + 1} turns to ${state.dials[i]}. The three postmarks on the board read 3, 1, 7…`);
  }
}
function pressKey(label) {
  if (state.safeOpen) return;
  if (label === 'C') { state.keypad = ''; sfx.click(); return; }
  if (label === '⌫') { state.keypad = state.keypad.slice(0, -1); sfx.click(); return; }
  if (state.keypad.length >= 4) return;
  state.keypad += label;
  sfx.keypad(Number(label));
  if (state.keypad.length === 4) {
    if (state.keypad === KEYPAD_CODE) {
      state.safeOpen = true;
      sfx.unlock();
      say('0-4-2-5 — the safe door swings wide. The brass door key glints inside; click it to take it.',
        'OBJECTIVE · Take the key, unlock the door (Lock 3)');
    } else {
      sfx.denied();
      say(state.clockWound
        ? 'Buzz. Wrong code. The clock stopped at 4:25, and the safe wants __:__ — four digits, leading zero and all.'
        : 'Buzz. Wrong code. Something in this room must tell the time the safe wants…');
      setTimeout(() => { if (!state.safeOpen) state.keypad = ''; }, 650);
    }
  }
}
function windClock() {
  if (state.clockWound) { say('The clock ticks contentedly at 4:25. Four-two-five… the safe keypad is engraved __:__.'); return; }
  if (!state.hasCrank) { say('The wall clock is stopped at twelve. Its square brass winding hole wants a crank.'); return; }
  state.clockWound = true;
  sfx.crank(); setTimeout(() => sfx.chime(), 750);
  say('The crank turns, gears sigh — and the hands settle at 4:25, chiming softly. A time, in four digits.',
    'OBJECTIVE · Crack the keypad safe (Lock 2)');
}
function tryDoor() {
  if (state.doorOpen) return;
  if (!state.hasKey) { sfx.denied(); say('The padlock is heavy and smug. Its key must be somewhere in this room — perhaps somewhere locked.'); return; }
  state.doorOpen = true;
  state.escapedAt = performance.now();
  sfx.unlock(); setTimeout(() => sfx.door(), 250);
  burst();
  say(`The key turns. Sunrise spills in — you escaped in ${formatClock(elapsedSeconds(state))} with ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'}. First post can wait.`,
    'ESCAPED · all three locks open');
}

function click(x, y) {
  if (inRect(x, y, HINT_BTN)) { state.hintsUsed++; sfx.paper(); say(hintFor(state)); return; }
  if (inRect(x, y, RESTART_BTN)) { state = freshState(); confetti = []; sfx.click(); say(state.message, state.objective); return; }
  const items = inventory(state);
  for (let i = 0; i < items.length; i++) if (inRect(x, y, SLOT(i))) {
    const item = items[i];
    if (item.id === 'note') { sfx.paper(); say('Keeper\'s note: “Postmarks remember what I forget. Wind the moon-clock and it will tell you when. — M.”'); return; }
    state.selected = state.selected === item.id ? null : item.id;
    sfx.click();
    say(state.selected ? `Holding the ${item.label.toLowerCase()}. Now click where it belongs.` : `Put the ${item.label.toLowerCase()} back.`);
    return;
  }
  for (let i = 0; i < 3; i++) if (inCircle(x, y, DIAL_CENTERS[i].cx, DIAL_CENTERS[i].cy, DIAL_CENTERS[i].r + 4)) { turnDial(i); return; }
  if (inRect(x, y, L.cabinet) && state.drawerOpen && (!state.hasCrank || !state.hasNote)) {
    state.hasCrank = true; state.hasNote = true; state.selected = 'crank';
    sfx.paper();
    say('Taken: brass crank and the keeper\'s note (click the note in your inventory to read it). The clock\'s winding hole is waiting.',
      'OBJECTIVE · Wind the stopped clock (Lock 2)');
    return;
  }
  if (inCircle(x, y, L.clock.cx, L.clock.cy + 10, L.clock.r + 42)) { windClock(); return; }
  for (const k of KEYPAD_KEYS) if (inRect(x, y, k)) { pressKey(k.label); return; }
  if (inRect(x, y, L.safe) && state.safeOpen && !state.hasKey) {
    state.hasKey = true; state.selected = 'key'; sfx.unlock();
    say('Taken: the door key, warm from the safe. One padlock left.', 'OBJECTIVE · Unlock the door padlock (Lock 3)');
    return;
  }
  if (inRect(x, y, L.door)) { tryDoor(); return; }
  if (inRect(x, y, L.board)) {
    sfx.paper();
    say('Three undelivered letters, postmarked 3 MAR, 1 APR, 7 MAY — wax seals ☾ ✦ ♪. The same seals are stamped under the drawer dials.');
    return;
  }
  if (inCircle(x, y, 905, 608, 78)) {
    sfx.meow();
    say(state.clockWound
      ? 'The post-office cat stretches, uncovering a blotter: “safe = HH:MM”. She knew all along.'
      : 'The post-office cat opens one eye, judges you, and goes back to sleep on a blotter marked __:__.');
    return;
  }
  if (inRect(x, y, L.window)) { say(state.doorOpen ? 'Dawn over the rooftops. Worth every lock.' : 'A paper moon over sleeping rooftops. Sunrise is coming — the door is the only way out.'); return; }
  if (inRect(x, y, L.shelves)) { say('Parcels for everywhere except here. None of them is a key, sadly.'); return; }
  if (inRect(x, y, L.counter)) { say('Scales, stamp pad, string. The keeper runs a tidy counter — and a tidy set of locks.'); return; }
  if (inRect(x, y, L.safe)) { say(state.safeOpen ? 'The safe stands open: stamp stock, and where the key was.' : 'A floor safe with a keypad engraved __:__. It wants a time.'); return; }
  if (inRect(x, y, L.cabinet)) { say('The stamp drawer, held by three brass dials — ☾ ✦ ♪. Click a dial to turn it.'); return; }
}

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  return {
    x: (e.clientX - r.left - (r.width - W * scale) / 2) / scale,
    y: (e.clientY - r.top - (r.height - H * scale) / 2) / scale,
  };
}
canvas.addEventListener('pointerdown', e => { const p = toGame(e); click(p.x, p.y); });
canvas.addEventListener('pointermove', e => { mouse = toGame(e); });
addEventListener('keydown', e => {
  if (/^[0-9]$/.test(e.key)) pressKey(e.key);
  else if (e.key === 'Backspace') pressKey('⌫');
  else if (e.key === 'h' || e.key === 'H') { state.hintsUsed++; say(hintFor(state)); }
  else if (e.key === 'r' || e.key === 'R') { state = freshState(); confetti = []; }
  else if (['a', 's', 'd'].includes(e.key.toLowerCase())) turnDial('asd'.indexOf(e.key.toLowerCase()));
});

function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(s, x, y, size, color, align = 'center', weight = '700', font = 'Georgia, serif') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function drawItemGlyph(id, cx, cy) {
  ctx.save(); ctx.translate(cx, cy); ctx.lineCap = 'round';
  if (id === 'crank') {
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(8, 0); ctx.lineTo(8, 14); ctx.stroke();
    ctx.fillStyle = '#8a5f3f'; ctx.beginPath(); ctx.arc(8, 18, 7, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 4; ctx.strokeRect(-27, -7, 14, 14);
  } else if (id === 'key') {
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(-16, 0, 12, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(30, 0); ctx.moveTo(20, 0); ctx.lineTo(20, 11); ctx.moveTo(30, 0); ctx.lineTo(30, 13); ctx.stroke();
  } else {
    ctx.fillStyle = '#fff7e3'; rr(-26, -16, 52, 32, 3); ctx.fill();
    ctx.strokeStyle = '#c73e2e'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-26, -16); ctx.lineTo(0, 4); ctx.lineTo(26, -16); ctx.stroke();
    ctx.fillStyle = '#c73e2e'; ctx.beginPath(); ctx.arc(0, 4, 7, 0, 7); ctx.fill();
    text('☾', 0, 5, 9, '#fff7e3');
  }
  ctx.restore();
}
function drawHud(t) {
  // title plate
  ctx.fillStyle = '#0d1526'; rr(14, 12, 356, 52, 10); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2; ctx.stroke();
  text('☾ THE PAPER MOON', 32, 30, 21, '#f6ead2', 'left', '900');
  text('POST OFFICE · an escape room', 32, 52, 13, '#c9973f', 'left', '700', 'Arial, sans-serif');
  // objective as a perforated telegram strip
  ctx.fillStyle = '#f6ead2'; rr(386, 14, 612, 38, 4); ctx.fill();
  ctx.fillStyle = '#1d2f4d';
  for (let x = 394; x < 990; x += 14) { ctx.beginPath(); ctx.arc(x, 14, 3, 0, 7); ctx.arc(x, 52, 3, 0, 7); ctx.fill(); }
  text(state.objective, 692, 34, 16, '#8a2c1e', 'center', '800', 'Courier New, monospace');
  // timer + buttons
  text(formatClock(elapsedSeconds(state)), 1038, 33, 19, '#f6ead2', 'center', '800', 'Courier New, monospace');
  [[HINT_BTN, 'HINT'], [RESTART_BTN, 'RESTART']].forEach(([b, label]) => {
    ctx.fillStyle = '#22365a'; rr(b.x, b.y, b.w, b.h, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(246,234,210,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
    text(label, b.x + b.w / 2, b.y + b.h / 2 + 1, 14, '#f6ead2', 'center', '800', 'Arial, sans-serif');
  });
  // message bar
  ctx.fillStyle = 'rgba(13,21,38,.88)'; rr(140, 602, 670, 32, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(201,151,63,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  text(state.message, 475, 619, state.message.length > 98 ? 12.5 : state.message.length > 82 ? 14 : 15.5, '#f6ead2');
  // inventory as mail pigeonholes
  ctx.fillStyle = '#241a10'; ctx.fillRect(0, 640, W, 80);
  ctx.fillStyle = '#4c3020'; ctx.fillRect(0, 640, W, 6);
  text('INVENTORY', 150, 680, 16, '#c9973f', 'center', '800', 'Arial, sans-serif');
  text('click an item, then its lock', 150, 702, 12, 'rgba(246,234,210,.55)');
  const items = inventory(state);
  for (let i = 0; i < 3; i++) {
    const s = SLOT(i);
    ctx.fillStyle = '#33241a'; rr(s.x, s.y, s.w, s.h, 6); ctx.fill();
    ctx.strokeStyle = items[i] && state.selected === items[i].id ? '#ffd98a' : 'rgba(246,234,210,.28)';
    ctx.lineWidth = items[i] && state.selected === items[i].id ? 3 : 1.5; ctx.stroke();
    if (items[i]) {
      drawItemGlyph(items[i].id, s.x + s.w / 2, s.y + 22);
      text(items[i].label, s.x + s.w / 2, s.y + 46, 12.5, '#f6ead2', 'center', '700', 'Arial, sans-serif');
    } else {
      text('· empty ·', s.x + s.w / 2, s.y + 28, 12, 'rgba(246,234,210,.3)', 'center', '400', 'Arial, sans-serif');
    }
  }
  const locks = [state.drawerOpen, state.safeOpen, state.doorOpen].filter(Boolean).length;
  text(`LOCKS OPEN  ${locks} / 3`, 1030, 672, 17, '#f6ead2', 'center', '800', 'Arial, sans-serif');
  text(state.doorOpen ? '☀ escaped — R to play again' : 'keys: 0-9 keypad · A/S/D dials · H hint', 1030, 698, 12.5, 'rgba(246,234,210,.6)');
  if (state.doorOpen) {
    ctx.fillStyle = 'rgba(13,21,38,.55)'; ctx.fillRect(0, 250, W, 150);
    text('☀ YOU ESCAPED ☀', 640, 300, 54, '#ffd98a', 'center', '900');
    text(`out in ${formatClock(elapsedSeconds(state))} · ${state.hintsUsed} hints · the cat approves`, 640, 352, 20, '#f6ead2');
  }
  // falling stamp confetti
  confetti.forEach(p => {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.fillStyle = p.col; rr(-11, -8, 22, 16, 2); ctx.fill();
    text(p.glyph, 0, 1, 11, '#fff7e3'); ctx.restore();
    p.x += p.vx; p.y += p.vy; p.rot += 0.02;
    if (p.y > 640) { p.y = 90; p.x = 1060 + Math.random() * 200; }
  });
}

function frame(t) {
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(2, devicePixelRatio || 1);
  if (canvas.width !== Math.round(r.width * dpr)) { canvas.width = r.width * dpr; canvas.height = r.height * dpr; }
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#101826'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  // ease animations toward their targets
  const ease = (key, target, speed) => { state.anim[key] += (target - state.anim[key]) * speed; };
  ease('drawer', state.drawerOpen ? 1 : 0, 0.08);
  ease('safe', state.safeOpen ? 1 : 0, 0.06);
  ease('door', state.doorOpen ? 1 : 0, 0.035);
  ease('clock', state.clockWound ? 1 : 0, 0.045);
  if (state.zoom) { // screenshot close-up: magnify the room around a lock
    const { cx, cy, scale: zs } = state.zoom;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, 640); ctx.clip();
    ctx.translate(W / 2, 320); ctx.scale(zs, zs); ctx.translate(-cx, -cy);
    drawRoom(ctx, state, t);
    ctx.restore();
  } else drawRoom(ctx, state, t);
  drawHud(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
