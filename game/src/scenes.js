// Harborlight scenery, rewritten for the Dec 16 round: one
// small port painted at dawn, noon and dusk. The copy panel
// applies five difference ids; each id changes exactly one
// detail (a flag, a sail, a lit window, a bird, a buoy) and
// leaves the rest of the harbor untouched.

export const W = 560;
export const H = 420;

// Each spot: centre, click radius, and what changed.
export const SPOTS = {
  flag: { at: [118, 92], reach: 34, what: "the harbour flag changed colour" },
  sail: { at: [300, 238], reach: 42, what: "the middle boat lost its stripe" },
  window: { at: [442, 196], reach: 30, what: "a cottage window went dark" },
  bird: { at: [392, 78], reach: 34, what: "one gull flew away" },
  buoy: { at: [168, 348], reach: 34, what: "the buoy changed colour" },
  lantern: { at: [512, 300], reach: 30, what: "the pier lantern went out" },
  crate: { at: [64, 318], reach: 34, what: "a crate vanished from the pier" },
  chimney: { at: [486, 150], reach: 32, what: "the chimney smoke stopped" },
};

export const ROUNDS = [
  { name: "1 · Dawn", seconds: 120, spots: ["flag", "sail", "window", "bird", "buoy"],
    sky: ["#f7c98b", "#f2e3c2"], sea: "#7fb2c9", sun: [472, 86], sunCol: "#ffb347" },
  { name: "2 · Noon", seconds: 110, spots: ["sail", "bird", "lantern", "crate", "flag"],
    sky: ["#8ec9e8", "#dff2fb"], sea: "#4f97bd", sun: [300, 64], sunCol: "#ffe27a" },
  { name: "3 · Dusk", seconds: 100, spots: ["window", "buoy", "chimney", "lantern", "sail"],
    sky: ["#5b4a7a", "#e88ca0"], sea: "#3d5a80", sun: [96, 120], sunCol: "#ff8c69" },
];

function rect(g, x, y, w, h, col) {
  g.fillStyle = col;
  g.fillRect(x, y, w, h);
}

function disc(g, x, y, r, col) {
  g.fillStyle = col;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

function tri(g, x1, y1, x2, y2, x3, y3, col) {
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.lineTo(x3, y3);
  g.closePath();
  g.fill();
}

// Puffy three-disc cloud, reused across all three hours.
function cloud(g, x, y, col) {
  disc(g, x, y, 22, col);
  disc(g, x + 26, y + 5, 17, col);
  disc(g, x - 26, y + 6, 15, col);
}

function gull(g, x, y, col) {
  g.strokeStyle = col;
  g.lineWidth = 3;
  g.beginPath();
  g.arc(x - 11, y, 11, Math.PI * 1.15, Math.PI * 1.95);
  g.arc(x + 11, y, 11, Math.PI * 1.05, Math.PI * 1.85);
  g.stroke();
}

function boat(g, x, y, hull, sailCol, stripe) {
  tri(g, x, y, x + 74, y, x + 58, y + 24, hull);
  rect(g, x + 34, y - 64, 4, 64, "#6b4423");
  tri(g, x + 40, y - 62, x + 40, y - 6, x + 70, y - 6, sailCol);
  tri(g, x + 32, y - 58, x + 32, y - 6, x + 8, y - 6, "#f4ead8");
  if (stripe) rect(g, x + 40, y - 34, 18, 8, "#d94f4f");
}

function cottage(g, x, y, wall, roof, litWindow) {
  rect(g, x, y, 74, 58, wall);
  tri(g, x - 8, y, x + 82, y, x + 37, y - 36, roof);
  rect(g, x + 12, y + 16, 18, 18, litWindow ? "#ffd98a" : "#33475e");
  rect(g, x + 46, y + 24, 16, 34, "#5a3d24");
}

function waveLines(g, roundIndex) {
  // Short white strokes scattered on the water, denser near
  // the pier where the boats rock. Positions come from a
  // fixed arithmetic pattern, so both paintings match and
  // every repaint is identical.
  g.strokeStyle = "rgba(255,255,255,0.4)";
  g.lineWidth = 2;
  for (let i = 0; i < 34; i++) {
    const x = (i * 67 + roundIndex * 13) % (W - 40);
    const y = 292 + ((i * 41) % 112);
    const len = 14 + (i % 4) * 7;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + len / 2, y - 4, x + len, y);
    g.stroke();
  }
}

function sunPath(g, round) {
  // A glittering path under the sun or moon: short gold
  // dashes widening as they come toward the viewer.
  g.fillStyle = "rgba(255,217,138,0.55)";
  for (let i = 0; i < 12; i++) {
    const y = 288 + i * 10;
    const spread = 8 + i * 5;
    const x = round.sun[0] - spread / 2 + ((i * 29) % 17) - 8;
    g.fillRect(x, y, spread, 3);
  }
}

function distantHills(g, roundIndex) {
  // Low hills behind the cottages, tinted by the hour so
  // dawn reads warm, noon pale and dusk almost silhouette.
  const cols = ["#c98a6b", "#7fae9b", "#4a3d63"];
  g.fillStyle = cols[roundIndex];
  g.beginPath();
  g.moveTo(330, 280);
  g.quadraticCurveTo(420, 196, 500, 246);
  g.quadraticCurveTo(540, 266, 560, 258);
  g.lineTo(560, 280);
  g.closePath();
  g.fill();
  g.beginPath();
  g.moveTo(0, 280);
  g.quadraticCurveTo(70, 226, 150, 262);
  g.quadraticCurveTo(200, 280, 240, 280);
  g.closePath();
  g.fill();
}

function pierPosts(g) {
  // Dark posts under both piers, evenly spaced, with pale
  // caps where the lamplight catches them.
  for (let x = 18; x < 190; x += 42) {
    rect(g, x, 350, 9, 44, "#5a3d24");
    rect(g, x, 350, 9, 6, "#8a6742");
  }
  for (let x = 446; x < 560; x += 42) {
    rect(g, x, 334, 9, 40, "#5a3d24");
    rect(g, x, 334, 9, 6, "#8a6742");
  }
}

function ropeCoils(g) {
  // Coiled ropes on the pier boards: three shrinking rings
  // in tarred brown, one by the crates and one by the lamp.
  for (const [x, y] of [[128, 330], [468, 316]]) {
    for (let r = 13; r >= 5; r -= 4) {
      g.strokeStyle = "#7a5a36";
      g.lineWidth = 3;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.stroke();
    }
  }
}

function fishCrates(g) {
  // Stacked fish boxes waiting for the morning market,
  // slatted sides suggested with two darker lines each.
  for (const [x, y] of [[18, 306], [18, 278], [452, 292]]) {
    rect(g, x, y, 34, 26, "#a8b8c0");
    rect(g, x, y + 8, 34, 3, "#7d939e");
    rect(g, x, y + 17, 34, 3, "#7d939e");
  }
}

function windowGlow(g, roundIndex) {
  // At dusk the cottage windows spill warm light onto the
  // shore path; at dawn it is a faint wash, at noon none.
  if (roundIndex === 1) return;
  const alpha = roundIndex === 2 ? 0.35 : 0.16;
  g.fillStyle = `rgba(255,217,138,${alpha})`;
  g.beginPath();
  g.moveTo(420, 214);
  g.lineTo(438, 214);
  g.lineTo(456, 262);
  g.lineTo(404, 262);
  g.closePath();
  g.fill();
}

function mastFlags(g) {
  // Small pennants on the outer boats, fluttering the same
  // way in both paintings so they never read as a spot.
  tri(g, 232, 228, 232, 240, 254, 234, "#3d7bd9");
  tri(g, 408, 242, 408, 254, 430, 248, "#7fb069");
}

export function paintHarbor(g, roundIndex, changed) {
  const round = ROUNDS[roundIndex];
  const has = (id) => changed.has(id);
  const grad = g.createLinearGradient(0, 0, 0, 280);
  grad.addColorStop(0, round.sky[0]);
  grad.addColorStop(1, round.sky[1]);
  g.fillStyle = grad;
  g.fillRect(0, 0, W, 280);
  disc(g, round.sun[0], round.sun[1], 30, round.sunCol);
  distantHills(g, roundIndex);
  cloud(g, 150, 66, "rgba(255,255,255,0.85)");
  cloud(g, 430, 130, "rgba(255,255,255,0.7)");
  // Gulls: the bird spot removes the middle one.
  gull(g, 340, 60, "#33506b");
  if (!has("bird")) gull(g, 392, 78, "#33506b");
  gull(g, 448, 52, "#33506b");
  // Lighthouse on the left point, with the harbour flag.
  rect(g, 96, 120, 40, 150, "#f4ead8");
  rect(g, 96, 152, 40, 24, "#d94f4f");
  rect(g, 96, 206, 40, 24, "#d94f4f");
  rect(g, 104, 92, 24, 28, "#33475e");
  disc(g, 116, 106, 8, "#ffd98a");
  rect(g, 114, 52, 4, 42, "#6b4423");
  tri(g, 118, 54, 118, 78, 152, 66, has("flag") ? "#3d7bd9" : "#d94f4f");
  // Cottages on the right shore.
  cottage(g, 408, 196, "#f2d8a7", "#a34a3a", !has("window"));
  cottage(g, 492, 214, "#e8c9d8", "#6b4a7a", true);
  rect(g, 478, 150, 14, 34, "#8a8a92");
  if (!has("chimney")) {
    disc(g, 492, 138, 10, "rgba(240,240,240,0.8)");
    disc(g, 506, 122, 13, "rgba(240,240,240,0.65)");
    disc(g, 524, 104, 16, "rgba(240,240,240,0.5)");
  }
  // Sea, with light flecks.
  rect(g, 0, 280, W, H - 280, round.sea);
  sunPath(g, round);
  waveLines(g, roundIndex);
  g.fillStyle = "rgba(255,255,255,0.35)";
  for (let i = 0; i < 26; i++) {
    const x = (i * 83) % W;
    const y = 296 + ((i * 47) % 104);
    g.fillRect(x, y, 26, 3);
  }
  windowGlow(g, roundIndex);
  // Boats: the sail spot removes the middle boat's stripe.
  boat(g, 196, 292, "#7a4d16", "#f4ead8", true);
  boat(g, 268, 268, "#33506b", "#ffe3a3", !has("sail"));
  boat(g, 372, 306, "#a34a3a", "#f4ead8", true);
  // Pier, crates and lantern.
  pierPosts(g);
  rect(g, 0, 336, 190, 14, "#8a6742");
  rect(g, 430, 322, 130, 12, "#8a6742");
  if (!has("crate")) rect(g, 44, 300, 38, 36, "#b5854d");
  rect(g, 86, 308, 30, 28, "#9c7040");
  rect(g, 506, 262, 6, 62, "#33475e");
  disc(g, 509, 254, 11, has("lantern") ? "#5a6a7a" : "#ffd98a");
  mastFlags(g);
  ropeCoils(g);
  fishCrates(g);
  // Buoy bobbing in the foreground.
  tri(g, 150, 368, 186, 368, 168, 330, has("buoy") ? "#3d7bd9" : "#d94f4f");
  rect(g, 158, 350, 20, 7, "#f4ead8");
}
