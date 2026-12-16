// Harborlight play logic: rounds, clock, scoring, input.
// A correct mark rings the spot in gold on BOTH canvases;
// the heads-up display always shows how many spots remain;
// a hint sends a blue ring closing in on one of them.
// Rounds run dawn, noon, then dusk, hardest last.

import { H, ROUNDS, SPOTS, W, paintHarbor } from "./scenes.js";
import { buzzWrong, chimeFound, fanfare, flipMute, pingHint, sighLose } from "./audio.js";

const byId = (id) => document.getElementById(id);
const panels = [byId("left"), byId("right")];
const view = {
  round: byId("level-name"),
  found: byId("counter"),
  left: byId("remaining"),
  score: byId("score"),
  clock: byId("clock"),
  bar: byId("timer-bar"),
  note: byId("message"),
  hints: byId("hints-left"),
  veil: byId("overlay"),
  veilTitle: byId("overlay-title"),
  veilText: byId("overlay-text"),
  veilButton: byId("overlay-btn"),
};

const game = {
  roundIndex: 0,
  caught: new Set(),
  points: 0,
  hintsLeft: 3,
  seconds: ROUNDS[0].budget,
  live: false,
  streak: 0,
  hintSpot: null,
  hintEnds: 0,
  cursor: { x: W / 2, y: H / 2, visible: false },
  ripples: [],
  previousFrame: null,
};

const round = () => ROUNDS[game.roundIndex];
const spotCount = () => round().spots.length;
const stillHidden = () => spotCount() - game.caught.size;

function clockText(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function refreshHud() {
  view.round.textContent = round().label;
  view.found.textContent = `${game.caught.size} / ${spotCount()}`;
  view.left.textContent = String(stillHidden());
  view.score.textContent = String(game.points);
  view.clock.textContent = clockText(game.seconds);
  view.hints.textContent = String(game.hintsLeft);
  const share = Math.max(0, game.seconds / round().budget);
  view.bar.style.width = `${share * 100}%`;
  view.bar.classList.toggle("low", share < 0.25);
  for (const btn of document.querySelectorAll(".level-btn")) {
    btn.classList.toggle("active", Number(btn.dataset.level) === game.roundIndex);
  }
}

const announce = (text) => {
  view.note.textContent = text;
};

function beginRound(index, keepPoints = true) {
  game.roundIndex = index;
  game.caught = new Set();
  game.hintsLeft = 3;
  game.seconds = round().budget;
  game.live = true;
  game.streak = 0;
  game.hintSpot = null;
  game.ripples = [];
  if (!keepPoints) game.points = 0;
  view.veil.hidden = true;
  announce(`Find all ${spotCount()} differences before the light fades. Wrong clicks cost 5 seconds.`);
  refreshHud();
}

function drawRing(g, x, y, radius, ink, width = 4) {
  g.strokeStyle = ink;
  g.lineWidth = width;
  g.beginPath();
  g.arc(x, y, radius, 0, 6.2832);
  g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.85)";
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(x, y, radius + 3.5, 0, 6.2832);
  g.stroke();
}

function render(now) {
  const applied = new Set(round().spots);
  const variants = [new Set(), applied];
  panels.forEach((canvas, i) => {
    const g = canvas.getContext("2d");
    paintHarbor(g, round(), variants[i]);
    for (const id of game.caught) {
      const spot = SPOTS[id];
      const [x, y] = spot.at;
      drawRing(g, x, y, spot.reach * 0.82, "#ffb52e", 5);
      const badgeX = x + spot.reach * 0.62;
      const badgeY = y - spot.reach * 0.62;
      g.fillStyle = "#ffb52e";
      g.beginPath();
      g.arc(badgeX, badgeY, 11, 0, 6.2832);
      g.fill();
      g.strokeStyle = "#5d3a08";
      g.lineWidth = 2.6;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(badgeX - 5, badgeY);
      g.lineTo(badgeX - 1, badgeY + 4);
      g.lineTo(badgeX + 6, badgeY - 5);
      g.stroke();
    }
    if (game.hintSpot && now < game.hintEnds) {
      const spot = SPOTS[game.hintSpot];
      const progress = 1 - (game.hintEnds - now) / 1600;
      const radius = spot.reach * (2.1 - 1.25 * progress);
      drawRing(g, spot.at[0], spot.at[1], radius, `rgba(90,200,255,${0.95 - progress * 0.4})`);
    }
    for (const ripple of game.ripples) {
      if (now > ripple.until) continue;
      const progress = 1 - (ripple.until - now) / 450;
      drawRing(g, ripple.x, ripple.y, 8 + 26 * progress, ripple.good ? "#7dd87d" : "#e05252", 3);
    }
    if (game.cursor.visible) {
      const { x, y } = game.cursor;
      drawRing(g, x, y, 26, "#ffffff", 2.5);
      g.strokeStyle = "#ffffff";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x - 34, y);
      g.lineTo(x - 12, y);
      g.moveTo(x + 12, y);
      g.lineTo(x + 34, y);
      g.moveTo(x, y - 34);
      g.lineTo(x, y - 12);
      g.moveTo(x, y + 12);
      g.lineTo(x, y + 34);
      g.stroke();
    }
  });
}

function finishRound(won) {
  game.live = false;
  if (won) {
    const bonus = Math.ceil(game.seconds) * 5 + game.hintsLeft * 50;
    game.points += bonus;
    fanfare();
    const finalRound = game.roundIndex === ROUNDS.length - 1;
    view.veilTitle.textContent = finalRound ? "🏆 Harbor mastered!" : "🎉 Level complete!";
    view.veilText.textContent =
      `All ${spotCount()} differences found with ${clockText(game.seconds)} to spare. ` +
      `Time and hint bonus +${bonus}. Score ${game.points}.`;
    view.veilButton.textContent = finalRound
      ? "Play again from Dawn"
      : `Next: ${ROUNDS[game.roundIndex + 1].label} →`;
    view.veilButton.onclick = () => beginRound(finalRound ? 0 : game.roundIndex + 1, !finalRound);
  } else {
    sighLose();
    const missed = round().spots.filter((id) => !game.caught.has(id));
    view.veilTitle.textContent = "🌫 The light faded…";
    view.veilText.textContent =
      `${stillHidden()} still hiding: ${missed.map((id) => SPOTS[id].what).join("; ")}.`;
    view.veilButton.textContent = "Try this level again";
    view.veilButton.onclick = () => beginRound(game.roundIndex);
  }
  view.veil.hidden = false;
  refreshHud();
}

function attempt(x, y) {
  if (!game.live) return;
  let nearest = null;
  let nearestDist = Infinity;
  for (const id of round().spots) {
    if (game.caught.has(id)) continue;
    const spot = SPOTS[id];
    const dist = Math.hypot(x - spot.at[0], y - spot.at[1]);
    if (dist < spot.reach && dist < nearestDist) {
      nearest = id;
      nearestDist = dist;
    }
  }
  const now = performance.now();
  if (nearest) {
    game.caught.add(nearest);
    game.streak += 1;
    const gained = 100 + (game.streak - 1) * 25;
    game.points += gained;
    const [sx, sy] = SPOTS[nearest].at;
    game.ripples.push({ x: sx, y: sy, until: now + 450, good: true });
    if (game.hintSpot === nearest) game.hintSpot = null;
    chimeFound(game.streak);
    announce(
      stillHidden() > 0
        ? `Found: ${SPOTS[nearest].what}! +${gained}${game.streak > 1 ? ` (combo x${game.streak})` : ""} · ${stillHidden()} remaining.`
        : `Found: ${SPOTS[nearest].what}! That was the last one.`,
    );
    refreshHud();
    if (stillHidden() === 0) finishRound(true);
    return;
  }
  game.streak = 0;
  game.seconds = Math.max(0, game.seconds - 5);
  game.points = Math.max(0, game.points - 20);
  game.ripples.push({ x, y, until: now + 450, good: false });
  buzzWrong();
  for (const canvas of panels) {
    canvas.classList.remove("shake");
    void canvas.offsetWidth;
    canvas.classList.add("shake");
  }
  announce(`No difference there — 5 seconds gone. ${stillHidden()} remaining.`);
  refreshHud();
  if (game.seconds <= 0) finishRound(false);
}

function panelPoint(event, canvas) {
  const box = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - box.left) * (W / box.width),
    y: (event.clientY - box.top) * (H / box.height),
  };
}

for (const canvas of panels) {
  canvas.addEventListener("click", (event) => {
    const point = panelPoint(event, canvas);
    game.cursor = { x: point.x, y: point.y, visible: false };
    attempt(point.x, point.y);
  });
}

function spendHint() {
  if (!game.live || game.hintsLeft <= 0) {
    if (game.hintsLeft <= 0) announce("No hints left this level — trust your eyes.");
    return;
  }
  const hidden = round().spots.filter((id) => !game.caught.has(id));
  if (!hidden.length) return;
  game.hintsLeft -= 1;
  game.points = Math.max(0, game.points - 30);
  game.hintSpot = hidden[Math.floor(Math.random() * hidden.length)];
  game.hintEnds = performance.now() + 1600;
  pingHint();
  announce(`Hint: look where the blue ring closes. ${stillHidden()} remaining.`);
  refreshHud();
}

byId("hint-btn").addEventListener("click", spendHint);
byId("restart-btn").addEventListener("click", () => beginRound(game.roundIndex));
byId("sound-btn").addEventListener("click", (event) => {
  event.target.textContent = flipMute() ? "🔇 Sound off" : "🔊 Sound on";
});
for (const btn of document.querySelectorAll(".level-btn")) {
  btn.addEventListener("click", () => beginRound(Number(btn.dataset.level)));
}

window.addEventListener("keydown", (event) => {
  const step = event.shiftKey ? 28 : 12;
  const moves = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step],
  };
  if (moves[event.key]) {
    game.cursor.visible = true;
    game.cursor.x = Math.min(W - 8, Math.max(8, game.cursor.x + moves[event.key][0]));
    game.cursor.y = Math.min(H - 8, Math.max(8, game.cursor.y + moves[event.key][1]));
    event.preventDefault();
  } else if (event.key === "Enter" || event.key === " ") {
    if (game.cursor.visible) {
      attempt(game.cursor.x, game.cursor.y);
      event.preventDefault();
    }
  } else if (event.key === "h" || event.key === "H") {
    spendHint();
  } else if (event.key === "r" || event.key === "R") {
    beginRound(game.roundIndex);
  } else if (["1", "2", "3"].includes(event.key)) {
    beginRound(Number(event.key) - 1);
  }
});

const query = new URLSearchParams(location.search);
const frozenForShot = query.has("shot");

function frame(now) {
  if (game.previousFrame == null) game.previousFrame = now;
  const elapsed = (now - game.previousFrame) / 1000;
  game.previousFrame = now;
  if (game.live && !frozenForShot) {
    game.seconds -= elapsed;
    if (game.seconds <= 0) {
      game.seconds = 0;
      refreshHud();
      finishRound(false);
    } else if (Math.ceil(game.seconds) !== Math.ceil(game.seconds + elapsed)) {
      refreshHud();
    }
  }
  render(now);
  requestAnimationFrame(frame);
}

// Maker's screenshot poses: ?shot=play|noon|dusk|win marks a
// few spots up front and holds the clock still for the frame.
function poseForShot(kind) {
  beginRound(kind === "noon" ? 1 : kind === "dusk" ? 2 : 0);
  const ids = round().spots;
  const preCaught = kind === "win" ? ids.length : Math.min(3, ids.length - 2);
  for (let i = 0; i < preCaught; i++) game.caught.add(ids[i]);
  game.points = preCaught * 125;
  game.seconds = round().budget * 0.62;
  if (kind === "win") {
    game.live = false;
    view.veilTitle.textContent = "🎉 Level complete!";
    view.veilText.textContent =
      `All ${spotCount()} differences found with ${clockText(game.seconds)} to spare. ` +
      `Score ${game.points + 420}.`;
    view.veilButton.textContent = `Next: ${ROUNDS[1].label} →`;
    view.veil.hidden = false;
  } else {
    announce(`Found ${game.caught.size} so far — ${stillHidden()} differences still hiding.`);
  }
  refreshHud();
}

if (frozenForShot) poseForShot(query.get("shot"));
else beginRound(0, false);
requestAnimationFrame(frame);
