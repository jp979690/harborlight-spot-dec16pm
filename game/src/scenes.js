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

export function paintHarbor(g, roundIndex, changed) {
  const round = ROUNDS[roundIndex];
  const has = (id) => changed.has(id);
  const grad = g.createLinearGradient(0, 0, 0, 280);
  grad.addColorStop(0, round.sky[0]);
  grad.addColorStop(1, round.sky[1]);
  g.fillStyle = grad;
  g.fillRect(0, 0, W, 280);
  disc(g, round.sun[0], round.sun[1], 30, round.sunCol);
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
  g.fillStyle = "rgba(255,255,255,0.35)";
  for (let i = 0; i < 26; i++) {
    const x = (i * 83) % W;
    const y = 296 + ((i * 47) % 104);
    g.fillRect(x, y, 26, 3);
  }
  // Boats: the sail spot removes the middle boat's stripe.
  boat(g, 196, 292, "#7a4d16", "#f4ead8", true);
  boat(g, 268, 268, "#33506b", "#ffe3a3", !has("sail"));
  boat(g, 372, 306, "#a34a3a", "#f4ead8", true);
  // Pier, crates and lantern.
  rect(g, 0, 336, 190, 14, "#8a6742");
  rect(g, 430, 322, 130, 12, "#8a6742");
  if (!has("crate")) rect(g, 44, 300, 38, 36, "#b5854d");
  rect(g, 86, 308, 30, 28, "#9c7040");
  rect(g, 506, 262, 6, 62, "#33475e");
  disc(g, 509, 254, 11, has("lantern") ? "#5a6a7a" : "#ffd98a");
  // Buoy bobbing in the foreground.
  tri(g, 150, 368, 186, 368, 168, 330, has("buoy") ? "#3d7bd9" : "#d94f4f");
  rect(g, 158, 350, 20, 7, "#f4ead8");
}
