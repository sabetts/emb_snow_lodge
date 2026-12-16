import { openGame, check, finish } from './common.mjs';
const { browser, page, errors, ev, wait, shot } = await openGame({ width: 1280, height: 800 });
await ev(() => {
  const { Game } = window.__emb;
  ZOMBIE_WP.length = 0; ZOMBIE_WP.push([-24, -10]); Game.zombie.pos = [-24, 0, -10]; Game.zombie.wp = 0;
  window.ff = (sec) => { const c = Game.viewCtx; const n = Math.round(sec / 0.05); for (let i = 0; i < n; i++) Game.update(0.05, c); };
});
const spots = [
  ['t01_lodge', 0, 3.0, 0, 0.8, -4.5],
  ['t02_fire', -0.3, -2.1, 0, 0.8, -4.5],
  ['t03_kitchen', 3.0, -2.0, 4.4, 1.0, -4.4],
  ['t04_hotub', -7.2, 12.2, -11, 0.9, 15],
  ['t05_woodshed', 6.9, 11.4, 11, 1.3, 13],
  ['t06_bikeshed', -10.5, 9.0, -18, 1.3, 9],
  ['t07_plaza', 0, 28.6, 0, 1.9, 21],
  ['t08_lodge_ext', -2.5, 13.0, 0, 2.0, 5],
  ['t09_igloo_out', -4.4, 27.0, -12, 1.3, 27],
  ['t10_igloo_in', -11.3, 26.9, -14.2, 0.9, 27.2],
  ['t11_rave_out', 7.0, 22.5, 13.2, 2.8, 26],
  ['t12_rave_in', 13.4, 26.2, 15, 1.9, 32],
  ['t13_cave_mouth', 2, 33.2, 2, 1.9, 40],
  ['t14_cave_in', 2, 44.2, 3.3, 1.0, 47.3],
  ['t15_bikes_close', -15.2, 9.3, -18.2, 0.9, 9.6],
];
for (const [name, ex, ez, tx, ty, tz] of spots) {
  await ev(([ex, ez, tx, ty, tz]) => {
    const { App } = window.__emb;
    App.rig.pos[0] = ex; App.rig.pos[2] = ez; App.rig.pos[1] = floorYAt(ex, ez);
    const dx = tx - ex, dz = tz - ez, ey = App.rig.pos[1] + 1.66;
    App.rig.yaw = Math.atan2(-dx, -dz); App.rig.pitch = Math.atan2(ty - ey, Math.hypot(dx, dz));
  }, [ex, ez, tx, ty, tz]);
  await wait(700);
  await shot(name + '.png');
}
await ev(() => { const { App } = window.__emb; App.rig.pos[0] = 0.5; App.rig.pos[2] = 31.5; App.rig.pos[1] = 0; const dx = 0 - 0.5, dz = 21 - 31.5; App.rig.yaw = Math.atan2(-dx, -dz); App.rig.pitch = 0.33; });
await wait(400);
await ev(() => { const { Game, L } = window.__emb; Game.gemObj.pos = [L.standTop[0], L.standTop[1] + 0.03, L.standTop[2]]; Game.gemObj.enabled = false; Game.gem.placed = 1; startFireworks(); ff(4.3); });
await wait(900);
await ev(() => { window.ff(0.35); });
await wait(700);
await shot('t16_fireworks.png');
await ev(() => { window.ff(0.55); });
await wait(700);
await shot('t17_fireworks2.png');
const fw = await ev(() => { const f = window.__emb.Game.fw; return { rockets: f.rockets.length, bursts: f.bursts.length, glow: window.__emb.Game.glow.n, t: +f.showT.toFixed(1) }; });
check('fireworks active after gem placement', fw.bursts > 0 || fw.rockets > 0, fw);
finish('tour', errors);
await browser.close();
