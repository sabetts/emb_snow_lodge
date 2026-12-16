import { openGame, check, finish } from './common.mjs';
const { browser, page, errors, ev, wait, shot } = await openGame({ width: 960, height: 600 });
await ev(() => {
  const { Game } = window.__emb;
  ZOMBIE_WP.length = 0; ZOMBIE_WP.push([-24, -10]); Game.zombie.pos = [-24, 0, -10]; Game.zombie.wp = 0;
  window.look = (ex, ez, tx, ty, tz) => {
    const { App } = window.__emb;
    App.rig.pos[0] = ex; App.rig.pos[2] = ez; App.rig.pos[1] = floorYAt(ex, ez);
    const dx = tx - ex, dz = tz - ez, ey = App.rig.pos[1] + 1.66;
    App.rig.yaw = Math.atan2(-dx, -dz); App.rig.pitch = Math.atan2(ty - ey, Math.hypot(dx, dz));
  };
});
// statue front / side views from the plaza
await ev(() => look(0.4, 17.2, 0, 2.0, 21)); await wait(900);
await shot('statue_front.png');
await ev(() => look(-2.4, 18.6, 0, 2.0, 21)); await wait(900);
await shot('statue_side.png');
await ev(() => look(2.4, 18.4, 0, 2.1, 21)); await wait(900);
await shot('statue_side2.png');
const st = await ev(() => ({ statue: L.statue, stand: L.standTop, col: World.colliders.filter(c => c.t === 'c' && Math.hypot(c.x - L.statue[0], c.z - L.statue[2]) < 0.1).length }));
check('statue still present in plaza', st.statue[2] === 21 && st.col === 1, st);
finish('statue', errors);
await browser.close();
