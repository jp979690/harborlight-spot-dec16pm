// Harborlight play logic, rewritten for the Dec 16 round:
// dawn, noon and dusk rounds of five differences each. A
// correct click rings the spot in gold on BOTH paintings,
// the HUD always shows found and remaining counts, wrong
// clicks cost five seconds, and hints close a blue ring in
// on one unfound spot. Keyboard ring included.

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
  combo: 0,
  hintsLeft: 3,
  secondsLeft: ROUNDS[0].seconds,
  playing: true,
  hintSpot: null,
  hintUntil: 0,
  ring: { x: W / 2, y: H / 2, panel: 1 },
  lastTick: performance.now(),
};

function round() {
  return ROUNDS[game.roundIndex];
}

function remaining() {
  // Unfound spots, in the round's own order; hints take the first.
  return round().spots.filter((id) => !game.caught.has(id));
}

function drawPanel(canvas, isCopy) {
  const g = canvas.getContext("2d");
  const changed = isCopy ? new Set(round().spots) : new Set();
  paintHarbor(g, game.roundIndex, changed);
  for (const id of game.caught) {
    const [x, y] = SPOTS[id].at;
    g.strokeStyle = "#ffd23e";
    g.lineWidth = 5;
    g.beginPath();
    g.arc(x, y, SPOTS[id].reach, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = "rgba(255,210,62,0.45)";
    g.lineWidth = 11;
    g.beginPath();
    g.arc(x, y, SPOTS[id].reach + 6, 0, Math.PI * 2);
    g.stroke();
  }
  if (game.hintSpot && performance.now() < game.hintUntil) {
    const [x, y] = SPOTS[game.hintSpot].at;
    const t = (game.hintUntil - performance.now()) / 1600;
    g.strokeStyle = "#4db2ff";
    g.lineWidth = 4;
    g.beginPath();
    g.arc(x, y, SPOTS[game.hintSpot].reach + 46 * t, 0, Math.PI * 2);
    g.stroke();
  }
  if ((isCopy ? 1 : 0) === game.ring.panel) {
    g.strokeStyle = "rgba(255,255,255,0.9)";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(game.ring.x, game.ring.y, 16, 0, Math.PI * 2);
    g.stroke();
  }
}

function draw() {
  drawPanel(panels[0], false);
  drawPanel(panels[1], true);
}

function refreshHud() {
  view.round.textContent = round().name;
  view.found.textContent = `${game.caught.size} / ${round().spots.length}`;
  view.left.textContent = String(remaining().length);
  view.score.textContent = String(game.points);
  view.hints.textContent = String(game.hintsLeft);
  const s = Math.max(0, Math.ceil(game.secondsLeft));
  view.clock.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const frac = game.secondsLeft / round().seconds;
  view.bar.style.width = `${Math.max(0, frac * 100)}%`;
  view.bar.className = frac < 0.25 ? "low" : "";
  document.querySelectorAll(".level-btn").forEach((btn, i) => {
    btn.classList.toggle("active", i === game.roundIndex);
  });
}

function say(text) {
  view.note.textContent = text;
}

function startRound(index) {
  game.roundIndex = index;
  game.caught = new Set();
  game.combo = 0;
  game.hintsLeft = 3;
  game.secondsLeft = round().seconds;
  game.playing = true;
  game.hintSpot = null;
  view.veil.hidden = true;
  say(`Find all ${round().spots.length} differences before the light fades. Wrong clicks cost 5 seconds.`);
  refreshHud();
  draw();
}

function endRound(won) {
  game.playing = false;
  if (won) {
    const bonus = Math.ceil(game.secondsLeft) * 5;
    game.points += bonus;
    fanfare();
    view.veilTitle.textContent = game.roundIndex === 2 ? "Harbour mastered!" : "Level complete!";
    view.veilText.textContent = `All differences found. Time bonus +${bonus}. Score ${game.points}.`;
    view.veilButton.textContent = game.roundIndex === 2 ? "Play again ↻" : "Next level →";
  } else {
    sighLose();
    view.veilTitle.textContent = "The light faded…";
    view.veilText.textContent = `${remaining().length} difference(s) still hid in the harbour. Score ${game.points}.`;
    view.veilButton.textContent = "Try again ↻";
  }
  view.veil.hidden = false;
  refreshHud();
  draw();
}

function mark(x, y) {
  if (!game.playing) return;
  for (const id of remaining()) {
    const [sx, sy] = SPOTS[id].at;
    if (Math.hypot(x - sx, y - sy) <= SPOTS[id].reach) {
      game.caught.add(id);
      game.combo += 1;
      game.points += 100 + game.combo * 20;
      chimeFound(game.combo);
      say(`Found: ${SPOTS[id].what}. ${remaining().length} to go.`);
      refreshHud();
      draw();
      if (remaining().length === 0) endRound(true);
      return;
    }
  }
  game.combo = 0;
  game.secondsLeft = Math.max(0, game.secondsLeft - 5);
  buzzWrong();
  say("Not there — five seconds gone. Keep looking.");
  document.getElementById("panels").classList.remove("shake");
  void document.getElementById("panels").offsetWidth;
  document.getElementById("panels").classList.add("shake");
  refreshHud();
  if (game.secondsLeft <= 0) endRound(false);
}

panels.forEach((canvas, panelIndex) => {
  canvas.addEventListener("click", (event) => {
    const box = canvas.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * W;
    const y = ((event.clientY - box.top) / box.height) * H;
    game.ring = { x, y, panel: panelIndex };
    mark(x, y);
  });
});

function useHint() {
  if (!game.playing || game.hintsLeft <= 0 || remaining().length === 0) return;
  game.hintsLeft -= 1;
  game.hintSpot = remaining()[0];
  game.hintUntil = performance.now() + 1600;
  pingHint();
  say("The blue ring is closing in on one difference…");
  refreshHud();
  draw();
}

byId("hint-btn").addEventListener("click", useHint);
byId("restart-btn").addEventListener("click", () => startRound(game.roundIndex));
byId("sound-btn").addEventListener("click", (event) => {
  event.target.textContent = flipMute() ? "🔇 Sound off" : "🔊 Sound on";
});
document.querySelectorAll(".level-btn").forEach((btn) => {
  btn.addEventListener("click", () => startRound(Number(btn.dataset.level)));
});
view.veilButton.addEventListener("click", () => {
  const next = game.caught.size === round().spots.length
    ? (game.roundIndex + 1) % ROUNDS.length
    : game.roundIndex;
  startRound(next);
});

document.addEventListener("keydown", (event) => {
  const step = event.shiftKey ? 28 : 12;
  if (event.key === "ArrowLeft") game.ring.x = Math.max(0, game.ring.x - step);
  else if (event.key === "ArrowRight") game.ring.x = Math.min(W, game.ring.x + step);
  else if (event.key === "ArrowUp") game.ring.y = Math.max(0, game.ring.y - step);
  else if (event.key === "ArrowDown") game.ring.y = Math.min(H, game.ring.y + step);
  else if (event.key === "Enter") mark(game.ring.x, game.ring.y);
  else if (event.key === "h" || event.key === "H") useHint();
  else if (event.key === "r" || event.key === "R") startRound(game.roundIndex);
  else return;
  event.preventDefault();
  draw();
});

function tick(now) {
  const dt = (now - game.lastTick) / 1000;
  game.lastTick = now;
  if (game.playing) {
    game.secondsLeft -= dt;
    if (game.secondsLeft <= 0) {
      game.secondsLeft = 0;
      endRound(false);
    }
    refreshHud();
    if (game.hintSpot && now < game.hintUntil) draw();
  }
  requestAnimationFrame(tick);
}

startRound(0);
requestAnimationFrame(tick);
