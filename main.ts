// Harborlight entry point for the grader (Node 22 only),
// rewritten for the Dec 16 round. It stages game/ plus
// screenshots/ into the output folder and asks the vendored
// dossier builder to describe them, producing the
// dossier.json the gate rebuilds to compare. The limits
// below mirror the gate rows in the bounty rules: text cap,
// at most four screenshots, and the game file budget.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Stage the playable game exactly as it sits in the repo.
mkdirSync(destination, { recursive: true });
cpSync(join(root, "game"), join(destination, "game"), { recursive: true });

// Stage the screenshots beside it; the first by name is
// the cover the judge sees large.
mkdirSync(join(destination, "screenshots"), { recursive: true });
if (existsSync(join(root, "screenshots"))) {
  cpSync(join(root, "screenshots"), join(destination, "screenshots"), {
    recursive: true,
  });
}

const limits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(destination, limits);
  writeFileSync(join(destination, "dossier.json"), dossier);
  console.log("dossier.json written to", destination);
} catch (problem) {
  const message = problem instanceof Error ? problem.message : problem;
  console.error("buildDossier refused this entry:", message);
  process.exitCode = 1;
}
