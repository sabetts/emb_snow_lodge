import { openGame, check, finish } from './common.mjs';
const { browser, page, errors, ev, wait, shot } = await openGame({ width: 420, height: 260 });
await ev(() => {
  const { App, Game } = window.__emb;
  ZOMBIE_WP.length = 0; ZOMBIE_WP.push([-24, -10]); Game.zombie.pos = [-24, 0, -10]; Game.zombie.wp = 0;
  window.T = {
    tp(x, z) { App.rig.pos[0] = x; App.rig.pos[2] = z; App.rig.pos[1] = floorYAt(x, z); },
    aimTo(tx, ty, tz) { const ex = App.rig.pos[0], ez = App.rig.pos[2], ey = App.rig.pos[1] + 1.66; const dx = tx - ex, dz = tz - ez; App.rig.yaw = Math.atan2(-dx, -dz); App.rig.pitch = Math.atan2(ty - ey, Math.hypot(dx, dz)); },
    st() { return { zone: Game.zone, R: App.hands[1].held && App.hands[1].held.kind, flashOn: Game.flash.on, yeti: Game.yeti.state, wake: +Game.yeti.wake.toFixed(2), death: Game.death.state, cause: Game.death.cause, how: Game.death.how, dt: +Game.death.t.toFixed(2), pos: App.rig.pos.map(v => +v.toFixed(2)) }; },
    click() { const c = document.getElementById('c'); c.dispatchEvent(new MouseEvent('mousedown', { button: 0, bubbles: true, cancelable: true })); c.dispatchEvent(new MouseEvent('mouseup', { button: 0, bubbles: true, cancelable: true })); },
  };
});
const st = () => ev(() => window.T.st());
async function waitUntil(fn, timeout = 40000, poll = 200) { const t0 = Date.now(); while (Date.now() - t0 < timeout) { const v = await ev(fn); if (v) return v; await wait(poll); } return false; }
await ev(() => { App.locked = true; T.tp(-0.9, 34.6); T.aimTo(-1.6, 0.98, 35.5); }); await wait(600);
await page.keyboard.down('KeyE'); await wait(400);
const grabbedFlash = await ev(() => ({ held: App.hands[1].held && App.hands[1].held.kind, flashOn: Game.flash.on }));
check('flashlight grabbed in cave', grabbedFlash.held === 'flash', grabbedFlash);
const eye2 = await ev(() => { const { Game, M4 } = window.__emb; return M4.point(Game.yeti.model, [0, 1.04, -1.23]); });
await ev((e) => { T.tp(2.0, 44.9); T.aimTo(e[0], e[1], e[2]); }, eye2); await wait(800);
const woke = await waitUntil(() => window.__emb.Game.yeti.state === 'waking', 12000);
check('yeti wakes under flashlight', !!woke, await st());
const died = await waitUntil(() => window.__emb.Game.death.state === 'dying', 10000, 150);
const death0 = await st();
check('yeti kills player when woken by light', !!died && death0.cause === 'yeti' && death0.how === 'light', death0);
await page.keyboard.up('KeyE');
// death screen waits for a click; caption must remain (state dying, rig not reset)
await waitUntil(() => window.__emb.Game.death.t > 0.8, 8000, 150);
await wait(1200);
const waited = await st();
check('death screen waits for click (no auto respawn)', waited.death === 'dying' && waited.dt > 0.8, waited);
await shot('yeti_death.png');
await ev(() => T.click()); await wait(250);
const clicking = await ev(() => ({ death: Game.death.state, cause: Game.death.cause }));
check('click starts revive', clicking.death === 'revive', clicking);
const revived = await waitUntil(() => window.__emb.Game.death.state === 'alive', 10000);
const reset = await ev(() => { const { App, Game } = window.__emb; return { gemPlaced: Game.gem.placed, fw: Game.fw.active, flashAt: Game.flashObj.pos.map(v => +v.toFixed(2)), gemAt: Game.gemObj.pos.map(v => +v.toFixed(2)), fire: +Game.fire.fuel.toFixed(1), pos: App.rig.pos.map(v => +v.toFixed(2)), R: App.hands[1].held, kettle: Game.kettleObj.pos.map(v => +v.toFixed(2)) }; });
check('revive resets world', !!revived && reset.R === null && reset.pos[0] === 0 && reset.pos[2] === 3.2 && reset.gemPlaced === 0, reset);
// snow zombie death: real catch outside, same wait-for-click flow
await ev(() => { resetWorld(); T.tp(0, 10); Game.zombie.pos = [0, 0, 9.2]; Game.zombie.wp = 0; });
const zDied = await waitUntil(() => window.__emb.Game.death.state === 'dying' && window.__emb.Game.death.cause === 'zombie', 8000, 150);
check('snow zombie catches player', !!zDied);
await waitUntil(() => window.__emb.Game.death.t > 0.8, 8000, 150);
await wait(900);
const zWaited = await st();
check('zombie death caption persists', zWaited.death === 'dying' && zWaited.cause === 'zombie' && zWaited.dt > 0.8, zWaited);
check('zombie caption uses the generic case', zWaited.how === '', zWaited);
await shot('zombie_death.png');
await ev(() => T.click()); await wait(250);
const zClick = await ev(() => Game.death.state);
check('zombie death click starts revive', zClick === 'revive', { state: zClick });
await waitUntil(() => window.__emb.Game.death.state === 'alive', 10000);
const zReset = await ev(() => ({ alive: Game.death.state, pos: App.rig.pos.map(v => +v.toFixed(2)) }));
check('zombie revive returns to lodge spawn', zReset.alive === 'alive' && zReset.pos[0] === 0 && zReset.pos[2] === 3.2, zReset);
// getting too close to the yeti eats you even while asleep and without the flashlight
await ev(() => { resetWorld(); T.tp(3.3, 46.5); }); await wait(800);
const safe = await st();
check('just outside yeti reach is safe', safe.death === 'alive', safe);
await ev(() => { T.tp(3.1, 47.2); });
const prox = await waitUntil(() => window.__emb.Game.death.state === 'dying' && window.__emb.Game.death.cause === 'yeti', 6000, 120);
check('too close to yeti gets eaten', !!prox, await st());
await waitUntil(() => window.__emb.Game.death.t > 0.8, 6000, 120); await wait(500);
const pWait = await st();
check('yeti proximity death waits for click', pWait.death === 'dying' && pWait.cause === 'yeti' && pWait.how === 'close', pWait);
await shot('yeti_close_death.png');
await ev(() => T.click()); await wait(250);
check('click revives after yeti proximity death', (await ev(() => Game.death.state)) === 'revive');
await waitUntil(() => window.__emb.Game.death.state === 'alive', 10000);
finish('yeti', errors);
await browser.close();
