// Harborlight sound: every noise is synthesised live with
// WebAudio oscillators. No samples, nothing fetched.

let shared = null;
let silenced = false;

function audio() {
  if (!shared) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (Ctor) shared = new Ctor();
  }
  if (shared && shared.state === "suspended") shared.resume();
  return shared;
}

function blip(hz, delay, length, wave, level) {
  const ac = audio();
  if (!ac || silenced) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const start = ac.currentTime + delay;
  osc.type = wave || "sine";
  osc.frequency.value = hz;
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(level || 0.12, start + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

export const chimeFound = (combo) => {
  const root = 660 + Math.min(combo || 0, 6) * 60;
  blip(root, 0, 0.28);
  blip(root * 1.5, 0.09, 0.36);
};

export const buzzWrong = () => {
  blip(160, 0, 0.22, "triangle", 0.1);
  blip(120, 0.05, 0.26, "triangle", 0.08);
};

export const pingHint = () => {
  blip(1180, 0, 0.3, "sine", 0.07);
  blip(1560, 0.12, 0.34, "sine", 0.06);
};

export const fanfare = () => {
  [523, 659, 784, 1046].forEach((hz, i) => blip(hz, i * 0.13, 0.5, "sine", 0.11));
  blip(1318, 0.55, 0.8, "sine", 0.09);
};

export const sighLose = () => {
  [392, 330, 262].forEach((hz, i) => blip(hz, i * 0.18, 0.45, "triangle", 0.09));
};

export function flipMute() {
  silenced = !silenced;
  return silenced;
}
