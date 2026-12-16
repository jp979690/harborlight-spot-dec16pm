// Harborlight scenery: one small port, painted at three
// hours of the day. Painting the "copy" means applying a
// set of difference ids; each id alters a single detail
// of the picture and nothing else.

export const W = 560;
export const H = 420;

export const SPOTS = {
  sunRays: { at: [472, 68], reach: 46, what: "the sun's rays are gone" },
  extraCloud: { at: [262, 44], reach: 44, what: "a cloud appeared from nowhere" },
  extraBird: { at: [348, 92], reach: 34, what: "an extra gull joined the sky" },
  lighthouse: { at: [74, 168], reach: 40, what: "the lighthouse bands turned teal" },
  window: { at: [238, 232], reach: 30, what: "one cottage window went out" },
  sail: { at: [368, 262], reach: 46, what: "stripes spread across the big sail" },
  flag: { at: [368, 196], reach: 30, what: "the pennant changed its colour" },
  cat: { at: [446, 382], reach: 36, what: "the cat slipped away" },
  crate: { at: [118, 382], reach: 40, what: "another crate landed on the quay" },
  buoy: { at: [298, 352], reach: 32, what: "the buoy is painted yellow now" },
  lantern: { at: [524, 330], reach: 36, what: "the quay lantern flipped its state" },
  gull: { at: [36, 336], reach: 34, what: "the post lost its gull" },
  hullStripe: { at: [478, 330], reach: 40, what: "the fishing hull lost its stripe" },
  moon: { at: [472, 68], reach: 44, what: "the moon thinned to a crescent" },
  stars: { at: [180, 60], reach: 52, what: "more stars pricked through" },
};

export const ROUNDS = [
  {
    label: "1 · Dawn",
    budget: 120,
    spots: ["sunRays", "sail", "cat", "window", "buoy"],
    sky: ["#f7c98b", "#f2a56b", "#e88ca0"],
    water: ["#4d8fa8", "#2f6d8a"],
    orb: "#fff3b0",
    hills: "#7a6a8a",
    quay: "#8a5a34",
  },
  {
    label: "2 · Noon",
    budget: 150,
    spots: ["extraCloud", "lighthouse", "flag", "crate", "gull", "hullStripe", "extraBird"],
    sky: ["#8fd0f2", "#bfe6f7", "#e8f7fd"],
    water: ["#3fa7c4", "#22708f"],
    orb: "#fff8c9",
    hills: "#5f8f6a",
    quay: "#96683c",
  },
  {
    label: "3 · Dusk",
    budget: 180,
    spots: ["moon", "stars", "lantern", "lighthouse", "sail", "cat", "window", "buoy", "extraBird"],
    sky: ["#2c3a6e", "#5a4a86", "#c96f7d"],
    water: ["#2c5a7d", "#183a56"],
    orb: "#f4ead8",
    hills: "#3c3a5e",
    quay: "#6e4526",
  },
];

// --- tiny painting kit ------------------------------------
const disc = (g, x, y, r, fill) => {
  g.fillStyle = fill;
  g.beginPath();
  g.arc(x, y, r, 0, 6.2832);
  g.fill();
};
const oval = (g, x, y, rx, ry, fill) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, 6.2832);
  g.fill();
};
const block = (g, x, y, w, h, fill) => {
  g.fillStyle = fill;
  g.fillRect(x, y, w, h);
};
const shape = (g, pts, fill) => {
  g.fillStyle = fill;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
};
const stroke = (g, pts, ink, width) => {
  g.strokeStyle = ink;
  g.lineWidth = width;
  g.lineCap = "round";
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};

function puff(g, cx, cy, scale, fill) {
  for (const [dx, dy, rx, ry] of [[0, 0, 42, 17], [-26, 6, 28, 13], [28, 6, 30, 14], [2, -12, 26, 15]]) {
    oval(g, cx + dx * scale, cy + dy * scale, rx * scale, ry * scale, fill);
  }
}

function gullMark(g, cx, cy, scale, ink) {
  g.strokeStyle = ink;
  g.lineWidth = 2.6;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(cx - 13 * scale, cy);
  g.quadraticCurveTo(cx - 5 * scale, cy - 8 * scale, cx, cy);
  g.quadraticCurveTo(cx + 5 * scale, cy - 8 * scale, cx + 13 * scale, cy);
  g.stroke();
}

function dimmed(hex) {
  const v = parseInt(hex.slice(1), 16);
  const parts = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  const scaled = parts.map((c, i) => Math.floor(c * (i === 2 ? 0.7 : 0.62)));
  return `rgb(${scaled.join(",")})`;
}

// --- sky ---------------------------------------------------
function paintSky(g, round, on, night) {
  const wash = g.createLinearGradient(0, 0, 0, 260);
  wash.addColorStop(0, round.sky[0]);
  wash.addColorStop(0.6, round.sky[1]);
  wash.addColorStop(1, round.sky[2]);
  block(g, 0, 0, W, 262, wash);
  if (night) {
    const base = [[60, 40], [120, 78], [210, 34], [300, 66], [392, 30], [150, 110], [430, 120]];
    const extra = on.has("stars") ? [[180, 60], [238, 92], [96, 140], [330, 118]] : [];
    for (const [x, y] of base.concat(extra)) disc(g, x, y, 2.2, "#fff8dc");
    disc(g, 472, 68, 30, round.orb);
    if (on.has("moon")) {
      disc(g, 488, 58, 26, round.sky[0]);
    } else {
      disc(g, 462, 60, 5, "#d8cbb2");
      disc(g, 482, 80, 4, "#d8cbb2");
    }
  } else {
    if (!on.has("sunRays")) {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.2832 + 0.4;
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        stroke(g, [[472 + cos * 40, 68 + sin * 40], [472 + cos * 54, 68 + sin * 54]], "#ffe9a3", 5);
      }
    }
    disc(g, 472, 68, 32, round.orb);
    disc(g, 472, 68, 32, "rgba(255,190,90,0.25)");
  }
  const cloudInk = night ? "rgba(70,60,110,0.85)" : "rgba(255,252,246,0.92)";
  puff(g, 104, 62, 1, cloudInk);
  puff(g, 408, 118, 0.75, cloudInk);
  if (on.has("extraCloud")) puff(g, 262, 44, 0.9, cloudInk);
  const birdInk = night ? "#1d2440" : "#33566b";
  gullMark(g, 196, 104, 1, birdInk);
  gullMark(g, 238, 128, 0.8, birdInk);
  gullMark(g, 150, 140, 0.7, birdInk);
  if (on.has("extraBird")) gullMark(g, 348, 92, 1.1, birdInk);
}

// --- shore -------------------------------------------------
const HOUSES = [
  { x: 150, w: 62, h: 52, wall: "#f2e3c2", roof: "#b5523f" },
  { x: 222, w: 56, h: 62, wall: "#e8d8f0", roof: "#5a6e9e" },
  { x: 288, w: 58, h: 48, wall: "#f7ecd4", roof: "#7d9b57" },
];

function paintShore(g, round, on, night) {
  shape(g, [[0, 262], [90, 196], [190, 238], [300, 204], [420, 244], [560, 214], [560, 262]], round.hills);
  for (const house of HOUSES) {
    const top = 262 - house.h;
    block(g, house.x, top, house.w, house.h, night ? dimmed(house.wall) : house.wall);
    shape(g, [[house.x - 6, top], [house.x + house.w / 2, top - 26], [house.x + house.w + 6, top]], house.roof);
    block(g, house.x + house.w / 2 - 8, 236, 16, 26, "#6b4423");
  }
  const glowing = night || round.label.includes("Dawn");
  const pane = (x, y, lit) => block(g, x, y, 13, 16, lit ? "#ffd76e" : "#42566b");
  pane(164, 226, glowing);
  pane(192, 226, false);
  pane(232, 224, glowing && !on.has("window"));
  pane(256, 224, glowing);
  pane(302, 230, false);
  pane(324, 230, glowing);
  // Lighthouse standing on its rock.
  shape(g, [[28, 300], [120, 300], [104, 262], [44, 262]], "#5d5a66");
  const band = on.has("lighthouse") ? "#2e8b8b" : "#d84f3f";
  shape(g, [[56, 262], [92, 262], [88, 196], [60, 196]], "#f7f2e4");
  shape(g, [[58, 240], [90, 240], [89, 222], [59, 222]], band);
  shape(g, [[60, 208], [88, 208], [88, 196], [60, 196]], band);
  block(g, 58, 182, 32, 16, "#33424f");
  disc(g, 74, 190, 6, night ? "#ffe9a3" : "#cfe3ec");
  shape(g, [[52, 182], [96, 182], [74, 160]], "#33424f");
  if (night) shape(g, [[80, 190], [300, 150], [300, 214]], "rgba(255,233,163,0.20)");
}

// --- water -------------------------------------------------
function paintWater(g, round, on, night) {
  const wash = g.createLinearGradient(0, 262, 0, 372);
  wash.addColorStop(0, round.water[0]);
  wash.addColorStop(1, round.water[1]);
  block(g, 0, 262, W, 110, wash);
  let seed = 42;
  const next = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < 46; i++) {
    const x = next() * 540 + 8;
    const y = 272 + next() * 92;
    const len = 12 + next() * 22;
    stroke(g, [[x, y], [x + len, y]], "rgba(255,255,255,0.35)", 2);
  }
  const glitter = night ? "rgba(244,234,216,0.5)" : "rgba(255,220,140,0.55)";
  for (let i = 0; i < 12; i++) {
    const len = 14 + next() * 30;
    stroke(g, [[472 - len / 2, 270 + i * 8], [472 + len / 2, 270 + i * 8]], glitter, 2);
  }
  const buoyInk = on.has("buoy") ? "#f2c230" : "#d84f3f";
  shape(g, [[286, 362], [310, 362], [304, 340], [292, 340]], buoyInk);
  block(g, 288, 348, 20, 6, "#f7f2e4");
  disc(g, 298, 336, 5, buoyInk);
  oval(g, 298, 366, 22, 5, "rgba(255,255,255,0.35)");
}

// --- boats -------------------------------------------------
function paintBoats(g, round, on, night) {
  oval(g, 368, 332, 74, 8, "rgba(255,255,255,0.3)");
  shape(g, [[312, 306], [428, 306], [406, 332], [332, 332]], "#7a4a2a");
  block(g, 312, 300, 116, 9, "#96683c");
  block(g, 365, 196, 6, 108, "#5d3a1e");
  shape(g, [[371, 196], [398, 204], [371, 214]], on.has("flag") ? "#2e8b8b" : "#d84f3f");
  shape(g, [[374, 214], [374, 298], [424, 298]], on.has("sail") ? "#f7f2e4" : "#fdfaf0");
  if (on.has("sail")) {
    g.save();
    g.beginPath();
    g.moveTo(374, 214);
    g.lineTo(374, 298);
    g.lineTo(424, 298);
    g.closePath();
    g.clip();
    for (let i = 0; i < 4; i++) block(g, 374, 226 + i * 20, 56, 10, "#d84f3f");
    g.restore();
  }
  shape(g, [[362, 224], [362, 298], [322, 298]], night ? "#e8dcc4" : "#f3e5c8");
  disc(g, 368, 316, 6, "#ffd76e");
  // Little rowing boat to the left.
  oval(g, 168, 352, 52, 6, "rgba(255,255,255,0.3)");
  shape(g, [[124, 334], [214, 334], [196, 354], [142, 354]], "#4f7d5a");
  block(g, 124, 328, 90, 8, "#679a73");
  stroke(g, [[196, 330], [232, 356]], "#5d3a1e", 4);
  // Fishing boat to the right.
  oval(g, 478, 348, 58, 7, "rgba(255,255,255,0.3)");
  shape(g, [[430, 322], [528, 322], [508, 348], [448, 348]], "#3f5e7d");
  if (!on.has("hullStripe")) block(g, 434, 330, 90, 7, "#f2c230");
  block(g, 462, 292, 40, 32, "#f2e3c2");
  block(g, 470, 300, 14, 14, night ? "#ffd76e" : "#42566b");
  shape(g, [[458, 292], [506, 292], [482, 276]], "#b5523f");
  block(g, 514, 282, 5, 42, "#5d3a1e");
  disc(g, 516, 278, 5, "#ffd76e");
}

// --- quay --------------------------------------------------
function crateBox(g, x, y, size) {
  block(g, x, y, size, size, "#b5834d");
  g.strokeStyle = "#7a5527";
  g.lineWidth = 3;
  g.strokeRect(x + 2, y + 2, size - 4, size - 4);
  stroke(g, [[x, y], [x + size, y + size]], "#7a5527", 3);
  stroke(g, [[x + size, y], [x, y + size]], "#7a5527", 3);
}

function paintQuay(g, round, on, night) {
  block(g, 0, 372, W, 48, round.quay);
  for (let x = 24; x < W; x += 48) {
    stroke(g, [[x, 372], [x - 10, 420]], "rgba(60,36,16,0.55)", 2);
  }
  block(g, 0, 372, W, 6, "rgba(255,230,190,0.35)");
  crateBox(g, 84, 376, 42);
  crateBox(g, 130, 386, 34);
  if (on.has("crate")) crateBox(g, 102, 338, 38);
  oval(g, 196, 400, 20, 24, "#8a5a34");
  block(g, 176, 388, 40, 5, "#5d3a1e");
  block(g, 176, 406, 40, 5, "#5d3a1e");
  block(g, 30, 344, 10, 34, "#5d3a1e");
  if (!on.has("gull")) {
    oval(g, 36, 334, 17, 11, "#fdfaf0");
    disc(g, 50, 326, 8, "#fdfaf0");
    shape(g, [[57, 326], [68, 329], [57, 332]], "#f2a03d");
    disc(g, 52, 324, 2, "#26313c");
    shape(g, [[22, 332], [8, 324], [24, 340]], "#c9d6e2");
  }
  block(g, 520, 330, 8, 48, "#33424f");
  const lampLit = night ? !on.has("lantern") : on.has("lantern");
  if (lampLit) disc(g, 524, 322, 26, "rgba(255,215,110,0.35)");
  block(g, 512, 308, 24, 28, "#33424f");
  block(g, 516, 312, 16, 20, lampLit ? "#ffd76e" : "#9fb6c4");
  shape(g, [[508, 308], [540, 308], [524, 294]], "#33424f");
  if (!on.has("cat")) {
    oval(g, 446, 392, 24, 20, "#e08a3c");
    disc(g, 446, 364, 16, "#e89a4c");
    shape(g, [[434, 354], [436, 338], [446, 350]], "#e08a3c");
    shape(g, [[458, 354], [456, 338], [446, 350]], "#e08a3c");
    disc(g, 440, 362, 2.4, "#26313c");
    disc(g, 452, 362, 2.4, "#26313c");
    g.strokeStyle = "#c96f2a";
    g.lineWidth = 7;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(466, 404);
    g.quadraticCurveTo(492, 400, 488, 378);
    g.stroke();
    oval(g, 434, 410, 10, 5, "#f7d9ae");
    oval(g, 458, 410, 10, 5, "#f7d9ae");
  }
}

export function paintHarbor(g, round, on) {
  const night = round.label.includes("Dusk");
  paintSky(g, round, on, night);
  paintShore(g, round, on, night);
  paintWater(g, round, on, night);
  paintBoats(g, round, on, night);
  paintQuay(g, round, on, night);
  const shade = g.createRadialGradient(280, 210, 240, 280, 210, 430);
  shade.addColorStop(0, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(20,16,40,0.22)");
  block(g, 0, 0, W, H, shade);
}
