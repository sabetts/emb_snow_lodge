import { openGame, check, finish } from './common.mjs';
const { browser, page, errors, ev, wait, shot } = await openGame({ width: 420, height: 260 });
await ev(() => {
  const { App, Game } = window.__emb;
  ZOMBIE_WP.length = 0; ZOMBIE_WP.push([-24, -10]); Game.zombie.pos = [-24, 0, -10]; Game.zombie.wp = 0;
  window.T = {
    tp(x, z) { App.rig.pos[0] = x; App.rig.pos[2] = z; App.rig.pos[1] = floorYAt(x, z); },
    aimTo(tx, ty, tz) { const ex = App.rig.pos[0], ez = App.rig.pos[2], ey = App.rig.pos[1] + 1.66; const dx = tx - ex, dz = tz - ez; App.rig.yaw = Math.atan2(-dx, -dz); App.rig.pitch = Math.atan2(ty - ey, Math.hypot(dx, dz)); },
    st() { return { zone: Game.zone, R: App.hands[1].held && App.hands[1].held.kind, flashOn: Game.flash.on, yeti: Game.yeti.state, wake: +Game.yeti.wake.toFixed(2), death: Game.death.state, cause: Game.death.cause, pos: App.rig.pos.map(v => +v.toFixed(2)), gt: +Game.time.toFixed(1) }; },
  };
});
const st = () => ev(() => window.T.st());
async function waitUntil(fn, timeout = 40000, poll = 250) { const t0 = Date.now(); while (Date.now() - t0 < timeout) { const v = await ev(fn); if (v) return v; await wait(poll); } return false; }
await ev(() => { T.tp(-0.9, 34.6); T.aimTo(-1.6, 0.98, 35.5); }); await wait(600);
await page.keyboard.down('KeyE'); await wait(400);
const grabbedFlash = await ev(() => ({ held: App.hands[1].held && App.hands[1].held.kind, flashOn: Game.flash.on }));
check('flashlight grabbed in cave', grabbedFlash.held === 'flash', grabbedFlash);
const eye2 = await ev(() => { const { Game, M4 } = window.__emb; return M4.point(Game.yeti.model, [0, 1.04, -1.23]); });
await ev((e) => { T.tp(2.0, 44.9); T.aimTo(e[0], e[1], e[2]); }, eye2); await wait(800);
const woke = await waitUntil(() => window.__emb.Game.yeti.state === 'waking', 12000, 200);
check('yeti wakes under flashlight', !!woke, await st());
await shot('yeti_waking.png');
const died = await waitUntil(() => window.__emb.Game.death.state === 'dying', 10000, 150);
check('yeti kills player', !!died, await st());
await wait(500); await shot('yeti_death.png');
await wait(800); await shot('yeti_death2.png');
const revived = await waitUntil(() => window.__emb.Game.death.state === 'alive', 16000, 300);
check('world resets after death', !!revived, await st());
const reset = await ev(() => { const { App, Game } = window.__emb; return { gemPlaced: Game.gem.placed, fw: Game.fw.active, flashAt: Game.flashObj.pos.map(v => +v.toFixed(2)), gemAt: Game.gemObj.pos.map(v => +v.toFixed(2)), fire: +Game.fire.fuel.toFixed(1), pos: App.rig.pos.map(v => +v.toFixed(2)), R: App.hands[1].held, kettle: Game.kettleObj.pos.map(v => +v.toFixed(2)) }; });
check('reset restores start state', reset.R === null && reset.pos[0] === 0 && reset.gemPlaced === 0, reset);
await page.keyboard.up('KeyE');
finish('yeti', errors);
await browser.close();
