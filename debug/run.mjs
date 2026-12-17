import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const suites = process.argv.slice(2).length ? process.argv.slice(2) : ['desktop.mjs', 'xr.mjs', 'yeti.mjs', 'cave.mjs', 'rave.mjs', 'dancer.mjs', 'statue.mjs', 'story.mjs', 'decor.mjs', 'dream.mjs', 'audio.mjs', 'voice.mjs', 'visual.mjs'];
let bad = 0;
for (const s of suites) {
  const r = spawnSync(process.execPath, [path.join(here, s)], { stdio: 'inherit', env: process.env });
  if (r.status !== 0) bad++;
}
if (bad) { console.log(bad + ' suite(s) failed'); process.exitCode = 1; }
