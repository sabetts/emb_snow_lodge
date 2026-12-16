import { openGame, check, log, finish } from './common.mjs';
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
// inside the aircraft, from the dance floor looking at the DJ booth
await ev(() => look(15, 27.5, 15, 2.3, 34.8)); await wait(900);
await shot('rave_dj_sign.png');
const sign = await ev(() => { const s = World.signs.find(s => s.id === 'raveIn'); return { pos: s.pos.map(v => +v.toFixed(2)), yaw: s.yaw, w: s.w, h: s.h, dj: [L.fuselage.x, L.fuselage.floorY + 2.0, 34.55], boothTop: 1.8 }; });
log('raveIn sign', { ...sign, yaw: +sign.yaw.toFixed(2) });
check('interior rave sign is above the DJ booth, facing the floor', sign.pos[0] === 15 && sign.pos[1] > 2.7 && sign.pos[2] > 34.5 && Math.abs(sign.yaw - Math.PI) < 1e-6, sign);
// from near the doorway looking in toward DJ
await ev(() => look(15, 29.5, 15, 2.4, 35)); await wait(900);
await shot('rave_dj_sign_near.png');
// side wall view should no longer show the neon sign embedded on the fuselage side
await ev(() => look(16.2, 30.4, 12.8, 3.2, 30.9)); await wait(900);
await shot('rave_old_side_wall.png');
// the exterior livery board above the door stays where it was
const out = await ev(() => { const s = World.signs.find(s => s.id === 'raveOut'); return { pos: s.pos.map(v => +v.toFixed(2)), yaw: +s.yaw.toFixed(2) }; });
log('raveOut sign', out);
check('exterior livery board unchanged', out.pos[0] === 12.18 && out.pos[1] === 3.62 && out.pos[2] === 26, out);
finish('rave', errors);
await browser.close();
