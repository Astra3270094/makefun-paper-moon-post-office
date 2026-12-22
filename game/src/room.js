// The room, drawn entirely with canvas vector art: one frame, everything visible.
// Palette: ink navy walls, warm cream paper, stamp red reserved for puzzle
// anchors (wax seals, safe LED, padlock tag), brass for hardware.
export const W = 1280, H = 720;
export const L = {
  window: { x: 84, y: 104, w: 238, h: 268 },
  board: { x: 368, y: 104, w: 330, h: 196 },
  clock: { cx: 782, cy: 168, r: 62 },
  shelves: { x: 876, y: 104, w: 150, h: 268 },
  door: { x: 1064, y: 104, w: 168, h: 452 },
  cabinet: { x: 96, y: 404, w: 300, h: 168 },
  counter: { x: 428, y: 428, w: 330, h: 144 },
  safe: { x: 792, y: 404, w: 196, h: 168 },
  inventory: { x: 0, y: 640, w: 1280, h: 80 },
};
export const DIAL_CENTERS = [0, 1, 2].map(i => ({ cx: 176 + i * 72, cy: 452, r: 30 }));
export const KEYPAD_KEYS = [];
for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++)
  KEYPAD_KEYS.push({ label: '123456789C0⌫'[r * 3 + c], x: 902 + c * 27, y: 468 + r * 25, w: 23, h: 21 });
export const SEALS = ['☾', '✦', '♪']; // moon, star, bell-note: letter i matches dial i

const INK = '#16233c', NAVY = '#1d2f4d', CREAM = '#f6ead2', PAPER = '#fff7e3';
const RED = '#c73e2e', BRASS = '#c9973f', BRASS_D = '#8a6420', WOOD = '#6b4630', WOOD_D = '#4c3020';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function text(c, s, x, y, size, color, align = 'center', weight = '700', font = 'Georgia, serif') {
  c.fillStyle = color; c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function lockBadge(c, x, y, n, solved) {
  c.save();
  c.fillStyle = solved ? '#2e7d4f' : RED; rr(c, x - 34, y - 13, 68, 26, 13); c.fill();
  c.strokeStyle = 'rgba(255,247,227,.85)'; c.lineWidth = 1.5; c.stroke();
  text(c, solved ? `LOCK ${n} ✓` : `LOCK ${n}`, x, y + 1, 13, PAPER, 'center', '800', 'Arial, sans-serif');
  c.restore();
}

function drawWindow(c, t, escaped) {
  const { x, y, w, h } = L.window;
  c.save();
  rr(c, x, y, w, h, 90); c.clip();
  const sky = c.createLinearGradient(x, y, x, y + h);
  if (escaped) { sky.addColorStop(0, '#f7b267'); sky.addColorStop(1, '#f4845f'); }
  else { sky.addColorStop(0, '#0e1a33'); sky.addColorStop(1, '#2a4470'); }
  c.fillStyle = sky; c.fillRect(x, y, w, h);
  if (!escaped) for (let i = 0; i < 46; i++) {
    const sx = x + ((i * 67) % w), sy = y + ((i * 41) % (h - 70));
    c.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 0.001 + i));
    c.fillStyle = '#ffeec2'; c.beginPath(); c.arc(sx, sy, i % 5 === 0 ? 2.2 : 1.2, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
  // the paper moon (or the rising sun)
  const mx = x + w * 0.66, my = y + (escaped ? h * 0.72 : h * 0.3);
  const glow = c.createRadialGradient(mx, my, 8, mx, my, 110);
  glow.addColorStop(0, escaped ? 'rgba(255,190,90,.85)' : 'rgba(246,234,210,.75)');
  glow.addColorStop(1, 'rgba(246,234,210,0)');
  c.fillStyle = glow; c.fillRect(x, y, w, h);
  c.fillStyle = escaped ? '#ffd166' : CREAM;
  c.beginPath(); c.arc(mx, my, 38, 0, 7); c.fill();
  if (!escaped) { c.fillStyle = '#e8d9b8'; [[-12, -8, 7], [10, 12, 5], [16, -16, 4]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(mx + dx, my + dy, r, 0, 7); c.fill(); }); }
  // rooftops
  c.fillStyle = escaped ? '#7a3b2e' : '#0a1428';
  c.beginPath(); c.moveTo(x, y + h);
  [[0, 52], [44, 52], [62, 30], [96, 30], [110, 58], [150, 58], [168, 36], [206, 36], [222, 54], [238, 54]]
    .forEach(([dx, dy]) => c.lineTo(x + dx, y + h - dy));
  c.lineTo(x + w, y + h); c.closePath(); c.fill();
  c.fillStyle = '#ffca7a';
  [[30, 34], [82, 20], [132, 40], [188, 24]].forEach(([dx, dy]) => c.fillRect(x + dx, y + h - dy, 7, 9));
  c.restore();
  c.strokeStyle = WOOD_D; c.lineWidth = 10; rr(c, x, y, w, h, 90); c.stroke();
  c.strokeStyle = 'rgba(76,48,32,.9)'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(x + w / 2, y + 6); c.lineTo(x + w / 2, y + h - 4);
  c.moveTo(x + 4, y + h * 0.52); c.lineTo(x + w - 4, y + h * 0.52); c.stroke();
  // moonlight beam across the letters toward the safe
  if (!escaped) {
    const beam = c.createLinearGradient(x + w, y + 60, 980, 560);
    beam.addColorStop(0, 'rgba(246,234,210,.34)'); beam.addColorStop(1, 'rgba(246,234,210,0)');
    c.fillStyle = beam;
    c.beginPath(); c.moveTo(x + w - 30, y + 40); c.lineTo(990, 520); c.lineTo(900, 600); c.lineTo(x + w - 60, y + 210); c.closePath(); c.fill();
  }
}

function drawBoard(c, state) {
  const { x, y, w, h } = L.board;
  c.fillStyle = '#54382a'; rr(c, x, y, w, h, 10); c.fill();
  c.fillStyle = '#7a5a3d'; rr(c, x + 10, y + 10, w - 20, h - 20, 8); c.fill();
  text(c, '· UNDELIVERED ·', x + w / 2, y + 30, 15, CREAM, 'center', '700');
  const days = ['3', '1', '7'], months = ['MAR', 'APR', 'MAY'];
  days.forEach((d, i) => {
    const ex = x + 26 + i * 104, ey = y + 52, ew = 92, eh = 118;
    c.save(); c.translate(ex + ew / 2, ey + eh / 2); c.rotate((i - 1) * 0.045);
    c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 4;
    c.fillStyle = PAPER; rr(c, -ew / 2, -eh / 2, ew, eh, 4); c.fill();
    c.shadowBlur = 0; c.shadowOffsetY = 0;
    c.strokeStyle = '#d8c9a3'; c.lineWidth = 1.5; c.stroke();
    // stamp corner
    c.fillStyle = i === 1 ? '#2a5d8a' : '#3f7d5a'; c.fillRect(ew / 2 - 30, -eh / 2 + 8, 22, 26);
    text(c, '✉', ew / 2 - 19, -eh / 2 + 22, 13, PAPER);
    // big postmark: the clue in plain sight
    c.strokeStyle = RED; c.lineWidth = 3;
    c.beginPath(); c.arc(-8, -14, 30, 0, 7); c.stroke();
    c.lineWidth = 1.4; c.beginPath(); c.arc(-8, -14, 24, 0, 7); c.stroke();
    text(c, d, -8, -20, 34, RED, 'center', '900', 'Arial, sans-serif');
    text(c, months[i], -8, 4, 12, RED, 'center', '800', 'Arial, sans-serif');
    // wavy cancellation lines
    c.strokeStyle = 'rgba(199,62,46,.75)'; c.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      for (let px = -38; px <= 38; px += 4) c.lineTo(px, 26 + k * 9 + Math.sin(px * 0.35) * 2.4);
      c.stroke();
    }
    // wax seal matching dial i
    c.fillStyle = RED; c.beginPath(); c.arc(26, 42, 14, 0, 7); c.fill();
    c.fillStyle = '#a93224'; c.beginPath(); c.arc(26, 42, 10, 0, 7); c.fill();
    text(c, SEALS[i], 26, 43, 13, PAPER);
    c.fillStyle = RED; c.beginPath(); c.arc(0, -eh / 2 + 4, 5, 0, 7); c.fill(); // pin
    c.restore();
  });
}

function drawClock(c, state, t) {
  const { cx, cy, r } = L.clock;
  c.fillStyle = WOOD_D; c.beginPath(); c.arc(cx, cy, r + 9, 0, 7); c.fill();
  c.fillStyle = CREAM; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
  c.strokeStyle = BRASS; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, r - 3, 0, 7); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    text(c, String(i === 0 ? 12 : i), cx + Math.sin(a) * (r - 16), cy - Math.cos(a) * (r - 16), i % 3 === 0 ? 17 : 12, INK, 'center', '800');
  }
  // hands ease from 12:00 (stopped) to 4:25 once wound
  const p = state.anim.clock;
  const hourA = (4.42 / 12) * Math.PI * 2 * p, minA = (25 / 60) * Math.PI * 2 * p;
  const hand = (a, len, wdt, col) => {
    c.strokeStyle = col; c.lineWidth = wdt; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(a) * len, cy - Math.cos(a) * len); c.stroke();
  };
  hand(hourA, 32, 7, INK); hand(minA, 46, 5, RED);
  c.fillStyle = BRASS; c.beginPath(); c.arc(cx, cy, 6, 0, 7); c.fill();
  // square brass winding hole under the clock: the crank's home
  const hx = cx, hy = cy + r + 26;
  c.fillStyle = BRASS; rr(c, hx - 15, hy - 15, 30, 30, 6); c.fill();
  c.fillStyle = '#241a08'; c.fillRect(hx - 6, hy - 6, 12, 12);
  if (state.clockWound) { // crank fitted, slowly turning
    c.save(); c.translate(hx, hy); c.rotate(t * 0.002);
    c.strokeStyle = BRASS_D; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(26, 0); c.lineTo(26, 14); c.stroke();
    c.fillStyle = WOOD; c.beginPath(); c.arc(26, 18, 7, 0, 7); c.fill(); c.restore();
  }
  text(c, state.clockWound ? '4:25' : 'stopped', cx, hy + 34, 14, state.clockWound ? '#ffd98a' : 'rgba(246,234,210,.65)', 'center', '800', 'Arial, sans-serif');
}

function drawShelves(c) {
  const { x, y, w, h } = L.shelves;
  c.fillStyle = '#22365a'; rr(c, x, y, w, h, 8); c.fill();
  const parcelCols = ['#b98a5e', '#a67c52', '#c49a6c', '#96714e'];
  for (let s = 0; s < 4; s++) {
    const sy = y + 18 + s * 66;
    let px = x + 12;
    for (let i = 0; i < 3 && px < x + w - 34; i++) {
      const pw = 30 + ((s * 7 + i * 13) % 22), ph = 34 + ((s + i) % 3) * 6;
      c.fillStyle = parcelCols[(s + i) % 4]; rr(c, px, sy + 44 - ph, pw, ph, 3); c.fill();
      c.strokeStyle = 'rgba(76,48,32,.8)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(px + pw / 2, sy + 44 - ph); c.lineTo(px + pw / 2, sy + 44);
      c.moveTo(px, sy + 44 - ph / 2); c.lineTo(px + pw, sy + 44 - ph / 2); c.stroke();
      c.fillStyle = PAPER; c.fillRect(px + 4, sy + 44 - ph + 4, 12, 8);
      px += pw + 7;
    }
    c.fillStyle = WOOD; c.fillRect(x + 6, sy + 44, w - 12, 7);
  }
  text(c, 'PARCELS', x + w / 2, y + h - 12, 12, 'rgba(246,234,210,.6)', 'center', '700', 'Arial, sans-serif');
}

function drawDoor(c, state) {
  const { x, y, w, h } = L.door;
  const open = state.anim.door;
  // doorway glow behind the swinging door
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#ffd98a'); g.addColorStop(1, '#f4845f');
  c.fillStyle = open > 0.02 ? g : '#0d1526'; c.fillRect(x, y, w, h);
  if (open > 0.02) {
    c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(x + w * 0.55, y + h * 0.78, 34, 0, 7); c.fill();
    text(c, '☀', x + w * 0.55, y + h * 0.4, 30, 'rgba(255,243,214,.9)');
  }
  c.save();
  // fake perspective swing: door narrows toward its left hinge
  c.translate(x, y); c.scale(Math.max(0.06, 1 - open * 0.94), 1);
  c.fillStyle = '#37507a'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#22365a'; c.lineWidth = 4;
  [[18, 24, w - 36, 150], [18, 200, w - 36, 150], [18, 376, w - 36, 56]].forEach(([px, py, pw, ph]) => {
    c.strokeRect(px, py, pw, ph);
    c.strokeStyle = 'rgba(246,234,210,.16)'; c.strokeRect(px + 7, py + 7, pw - 14, ph - 14);
    c.strokeStyle = '#22365a';
  });
  // frosted glass with POST OFFICE lettering
  c.fillStyle = 'rgba(246,234,210,.88)'; c.fillRect(30, 40, w - 60, 118);
  text(c, 'POST', w / 2, 82, 30, NAVY, 'center', '900');
  text(c, 'OFFICE', w / 2, 116, 30, NAVY, 'center', '900');
  text(c, '· est. 1897 ·', w / 2, 142, 13, '#5a6c8c');
  // mail slot
  c.fillStyle = BRASS; rr(c, 34, 392, w - 68, 16, 8); c.fill();
  text(c, 'LETTERS', w / 2, 400, 11, '#241a08', 'center', '800', 'Arial, sans-serif');
  c.restore();
  c.strokeStyle = WOOD_D; c.lineWidth = 9; c.strokeRect(x, y, w, h);
  if (!state.doorOpen) {
    // hasp + padlock (lock 3), stamp-red tag
    const px = x + 22, py = y + 268;
    c.fillStyle = BRASS_D; rr(c, px - 6, py - 44, 58, 20, 5); c.fill();
    c.strokeStyle = '#d9d9d9'; c.lineWidth = 9;
    c.beginPath(); c.arc(px + 23, py - 8, 20, Math.PI, 0); c.stroke();
    c.fillStyle = BRASS; rr(c, px, py - 10, 46, 52, 9); c.fill();
    c.strokeStyle = BRASS_D; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = '#241a08'; c.beginPath(); c.arc(px + 23, py + 12, 7, 0, 7); c.fill();
    c.fillRect(px + 20, py + 12, 6, 13);
    c.save(); c.translate(px + 52, py + 30); c.rotate(0.5);
    c.fillStyle = RED; rr(c, -6, -11, 52, 22, 4); c.fill();
    text(c, 'LOCKED', 20, 1, 11, PAPER, 'center', '800', 'Arial, sans-serif'); c.restore();
  }
  lockBadge(c, x + w / 2, y + h + 13, 3, state.doorOpen);
}

function drawCabinet(c, state) {
  const { x, y, w, h } = L.cabinet;
  c.fillStyle = WOOD; rr(c, x, y, w, h, 8); c.fill();
  c.fillStyle = WOOD_D; c.fillRect(x, y, w, 14);
  text(c, 'STAMP DRAWER', x + w - 16, y + 30, 13, 'rgba(246,234,210,.75)', 'right', '700', 'Arial, sans-serif');
  // the drawer front slides out as it opens
  const slide = state.anim.drawer * 52;
  if (slide > 2) { c.fillStyle = '#241a10'; rr(c, x + 16, y + 44, w - 32, 40, 6); c.fill(); }
  c.fillStyle = '#7d5138'; rr(c, x + 16 - slide * 0.4, y + 44 + slide * 0.25, w - 32, 76, 6); c.fill();
  c.strokeStyle = WOOD_D; c.lineWidth = 3; c.stroke();
  if (state.drawerOpen) {
    // inside: crank + note silhouettes (they move to inventory on click)
    text(c, state.hasCrank ? '' : '⚙', x + 70, y + 84 + slide * 0.25, 30, '#ffd98a');
    text(c, state.hasNote ? '' : '✉', x + w - 70, y + 84 + slide * 0.25, 30, PAPER);
  }
  DIAL_CENTERS.forEach((d, i) => {
    const cy = d.cy + slide * 0.25, cx = d.cx - slide * 0.4;
    c.fillStyle = BRASS; c.beginPath(); c.arc(cx, cy, d.r, 0, 7); c.fill();
    c.fillStyle = '#2a1d08'; c.beginPath(); c.arc(cx, cy, d.r - 7, 0, 7); c.fill();
    text(c, String(state.dials[i]), cx, cy - 4, 30, '#ffd98a', 'center', '900', 'Arial, sans-serif');
    text(c, SEALS[i], cx, cy + 17, 13, RED === '#c73e2e' ? '#ff8a75' : PAPER);
    // tick ring
    c.strokeStyle = 'rgba(255,217,138,.55)'; c.lineWidth = 2;
    for (let k = 0; k < 10; k++) {
      const a = k * Math.PI / 5;
      c.beginPath();
      c.moveTo(cx + Math.sin(a) * (d.r - 4), cy - Math.cos(a) * (d.r - 4));
      c.lineTo(cx + Math.sin(a) * (d.r - 1), cy - Math.cos(a) * (d.r - 1)); c.stroke();
    }
  });
  // lower pigeonholes with letters
  for (let i = 0; i < 4; i++) {
    const px = x + 18 + i * 70;
    c.fillStyle = '#54382a'; rr(c, px, y + 132, 60, 26, 4); c.fill();
    if (i % 2 === 0) { c.fillStyle = PAPER; rr(c, px + 8, y + 126, 44, 18, 2); c.fill(); }
  }
  lockBadge(c, x + w / 2, y + h + 13, 1, state.drawerOpen);
}

function drawCounter(c, state, t) {
  const { x, y, w, h } = L.counter;
  c.fillStyle = WOOD; rr(c, x, y + 26, w, h - 26, 6); c.fill();
  c.fillStyle = '#8a5f3f'; rr(c, x - 10, y + 12, w + 20, 22, 6); c.fill();
  for (let i = 0; i < 3; i++) {
    c.strokeStyle = 'rgba(76,48,32,.75)'; c.lineWidth = 3;
    c.strokeRect(x + 18 + i * 106, y + 52, 88, 76);
  }
  // lamp with warm glow
  const lx = x + 52, ly = y + 12;
  const flicker = 0.9 + 0.1 * Math.sin(t * 0.02) * Math.sin(t * 0.007);
  const glow = c.createRadialGradient(lx, ly - 58, 6, lx, ly - 58, 150 * flicker);
  glow.addColorStop(0, 'rgba(255,196,96,.72)'); glow.addColorStop(1, 'rgba(255,196,96,0)');
  c.fillStyle = glow; c.fillRect(lx - 160, ly - 220, 320, 320);
  c.strokeStyle = BRASS_D; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx, ly - 44); c.stroke();
  c.fillStyle = '#2e6b4f';
  c.beginPath(); c.moveTo(lx - 34, ly - 44); c.lineTo(lx + 34, ly - 44); c.lineTo(lx + 18, ly - 74); c.lineTo(lx - 18, ly - 74); c.closePath(); c.fill();
  c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(lx, ly - 46, 9, 0, 7); c.fill();
  // scales, stamp pad, stacked letters, ink pot
  const sx = x + 150;
  c.strokeStyle = BRASS; c.lineWidth = 4;
  c.beginPath(); c.moveTo(sx, y + 12); c.lineTo(sx, y - 52); c.moveTo(sx - 44, y - 44); c.lineTo(sx + 44, y - 44); c.stroke();
  [-44, 44].forEach(dx => {
    c.strokeStyle = 'rgba(201,151,63,.8)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(sx + dx, y - 44); c.lineTo(sx + dx - 14, y - 18); c.moveTo(sx + dx, y - 44); c.lineTo(sx + dx + 14, y - 18); c.stroke();
    c.fillStyle = BRASS; c.beginPath(); c.ellipse(sx + dx, y - 16, 18, 5, 0, 0, 7); c.fill();
  });
  c.fillStyle = PAPER; rr(c, sx - 58, y - 30, 28, 16, 2); c.fill();
  text(c, '✉', sx - 44, y - 21, 12, RED);
  c.fillStyle = RED; rr(c, x + 232, y - 2, 52, 14, 3); c.fill(); // stamp pad
  c.fillStyle = WOOD_D; c.fillRect(x + 252, y - 26, 10, 24);
  c.fillStyle = BRASS; c.beginPath(); c.arc(x + 257, y - 30, 9, 0, 7); c.fill();
  for (let i = 0; i < 3; i++) { c.fillStyle = i ? '#efe0c2' : PAPER; rr(c, x + 296 - i * 3, y + 2 - i * 7, 54, 12, 2); c.fill(); }
}

function drawSafe(c, state) {
  const { x, y, w, h } = L.safe;
  c.fillStyle = '#2c3e57'; rr(c, x, y, w, h, 12); c.fill();
  c.strokeStyle = '#16233c'; c.lineWidth = 4; c.stroke();
  const open = state.anim.safe;
  // interior revealed as the door swings
  c.fillStyle = '#101a2c'; rr(c, x + 14, y + 14, w - 92, h - 28, 8); c.fill();
  if (open > 0.25 && !state.hasKey) {
    const kx = x + 52, ky = y + h / 2;
    c.strokeStyle = '#ffd98a'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.arc(kx - 16, ky, 13, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(kx - 3, ky); c.lineTo(kx + 34, ky); c.moveTo(kx + 24, ky); c.lineTo(kx + 24, ky + 12); c.moveTo(kx + 34, ky); c.lineTo(kx + 34, ky + 14); c.stroke();
    text(c, '✦', kx + 6, ky - 34, 16, '#ffd98a');
  }
  if (open > 0.25) { c.fillStyle = '#8a6420'; rr(c, x + 26, y + h - 52, 62, 26, 4); c.fill(); text(c, 'STAMPS', x + 57, y + h - 38, 10, PAPER, 'center', '800', 'Arial, sans-serif'); }
  // door panel (narrows as it swings open)
  c.save(); c.translate(x + 8, y + 8); c.scale(Math.max(0.12, 1 - open * 0.88), 1);
  c.fillStyle = '#3a5070'; rr(c, 0, 0, w - 100, h - 16, 10); c.fill();
  c.strokeStyle = BRASS; c.lineWidth = 3; c.beginPath(); c.arc(48, (h - 16) / 2, 30, 0, 7); c.stroke();
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    c.strokeStyle = BRASS; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(48, (h - 16) / 2); c.lineTo(48 + Math.cos(a) * 28, (h - 16) / 2 + Math.sin(a) * 28); c.stroke();
  }
  c.fillStyle = BRASS; c.beginPath(); c.arc(48, (h - 16) / 2, 9, 0, 7); c.fill();
  c.restore();
  // keypad column with engraved time format
  text(c, '🕐 __:__', x + w - 44, y + 26, 15, '#ffd98a', 'center', '800', 'Arial, sans-serif');
  c.fillStyle = '#0d1526'; rr(c, x + w - 84, y + 38, 80, 24, 4); c.fill();
  const shown = state.safeOpen ? 'OPEN' : state.keypad.padEnd(4, '·');
  text(c, shown.split('').join(' '), x + w - 44, y + 51, 16, state.safeOpen ? '#7be2a0' : '#ffd98a', 'center', '800', 'Courier New, monospace');
  c.fillStyle = state.safeOpen ? '#2e7d4f' : RED;
  c.beginPath(); c.arc(x + w - 92, y + 26, 6, 0, 7); c.fill();
  KEYPAD_KEYS.forEach(k => {
    c.fillStyle = '#22365a'; rr(c, k.x, k.y, k.w, k.h, 4); c.fill();
    c.strokeStyle = 'rgba(246,234,210,.35)'; c.lineWidth = 1; c.stroke();
    text(c, k.label, k.x + k.w / 2, k.y + k.h / 2 + 1, 13, CREAM, 'center', '800', 'Arial, sans-serif');
  });
  lockBadge(c, x + w / 2, y + h + 13, 2, state.safeOpen);
}

function drawCat(c, t) {
  const cx = 905, cy = 614;
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(cx, cy + 16, 74, 13, 0, 0, 7); c.fill();
  c.fillStyle = '#e8e2d4'; c.beginPath(); c.ellipse(cx, cy, 62, 24, 0, 0, 7); c.fill(); // body loaf
  c.fillStyle = '#d8cfba'; c.beginPath(); c.ellipse(cx - 34, cy - 4, 26, 15, 0, 0, 7); c.fill();
  c.fillStyle = '#e8e2d4'; c.beginPath(); c.arc(cx + 52, cy - 10, 21, 0, 7); c.fill(); // head
  [[40, -28], [62, -28]].forEach(([dx, dy]) => {
    c.beginPath(); c.moveTo(cx + dx - 8, cy + dy + 12); c.lineTo(cx + dx, cy + dy); c.lineTo(cx + dx + 9, cy + dy + 12); c.closePath(); c.fill();
  });
  c.strokeStyle = '#8a7a5c'; c.lineWidth = 2.4; c.lineCap = 'round';
  [44, 60].forEach(dx => { c.beginPath(); c.arc(cx + dx, cy - 12, 5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }); // closed eyes
  c.fillStyle = '#e58a8a'; c.beginPath(); c.arc(cx + 52, cy - 4, 3, 0, 7); c.fill();
  // tail tip flicks in its sleep
  const flick = Math.sin(t * 0.004) * 7;
  c.strokeStyle = '#e8e2d4'; c.lineWidth = 11;
  c.beginPath(); c.moveTo(cx - 58, cy + 8); c.quadraticCurveTo(cx - 92, cy + 14, cx - 96, cy - 8 + flick); c.stroke();
  c.strokeStyle = '#b8a888'; c.lineWidth = 11;
  c.beginPath(); c.moveTo(cx - 95, cy - 4 + flick); c.lineTo(cx - 96, cy - 10 + flick); c.stroke();
  const zz = (t * 0.0006) % 1;
  c.globalAlpha = 1 - zz;
  text(c, 'z', cx + 84, cy - 34 - zz * 26, 15 + zz * 9, 'rgba(246,234,210,.9)');
  c.globalAlpha = 1;
}

export function drawRoom(c, state, t) {
  // wall + floor
  const wall = c.createLinearGradient(0, 0, 0, 580);
  wall.addColorStop(0, NAVY); wall.addColorStop(1, '#27395c');
  c.fillStyle = wall; c.fillRect(0, 0, W, 584);
  c.fillStyle = 'rgba(246,234,210,.05)';
  for (let x = 30; x < W; x += 64) for (let y = 96; y < 560; y += 64) { c.beginPath(); c.arc(x, y, 2, 0, 7); c.fill(); }
  c.fillStyle = '#3c2a1e'; c.fillRect(0, 572, W, 68);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2;
  for (let x = -80; x < W + 80; x += 92) { c.beginPath(); c.moveTo(x, 572); c.lineTo(x - 34, 640); c.stroke(); }
  c.fillStyle = WOOD_D; c.fillRect(0, 560, W, 13);
  // rug
  c.fillStyle = '#7a3040'; c.beginPath(); c.ellipse(560, 612, 330, 30, 0, 0, 7); c.fill();
  c.strokeStyle = '#c9973f'; c.lineWidth = 3; c.beginPath(); c.ellipse(560, 612, 300, 23, 0, 0, 7); c.stroke();
  c.strokeStyle = 'rgba(246,234,210,.5)'; c.lineWidth = 2; c.beginPath(); c.ellipse(560, 612, 240, 16, 0, 0, 7); c.stroke();

  drawWindow(c, t, state.doorOpen);
  drawBoard(c, state);
  drawClock(c, state, t);
  drawShelves(c);
  drawDoor(c, state);
  drawCabinet(c, state);
  drawCounter(c, state, t);
  drawSafe(c, state);
  drawCat(c, t);
}
