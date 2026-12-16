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
  // can a 0.28 m-radius player walk from the approach path into the chamber / up to the yeti?
  window.walk = (x, z0, z1, r) => { const p = [x, 0, z0]; const n = Math.round((z1 - z0) / 0.04); for (let i = 0; i < n; i++) slideMove(p, 0, 0.04, r); return { z: +p[2].toFixed(2), stuckAt: +p[2].toFixed(2), blocked: p[2] < z1 - 0.1 }; };
});
const lum = async () => {
  const buf = await page.screenshot();
  return ev(async (b64) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const w = img.width, h = img.height, d = x.getImageData(Math.floor(w * 0.2), Math.floor(h * 0.2), Math.floor(w * 0.6), Math.floor(h * 0.55)).data;
    let s = 0, s2 = 0, n = d.length / 4;
    for (let i = 0; i < d.length; i += 4) { const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; s += l; s2 += l * l; }
    const mean = s / n, sd = Math.sqrt(Math.max(0, s2 / n - mean * mean));
    const cw = Math.floor(w * 0.16), ch = Math.floor(h * 0.24);
    const cd = x.getImageData(Math.floor((w - cw) / 2), Math.floor((h - ch) / 2), cw, ch).data;
    let cs = 0; for (let i = 0; i < cd.length; i += 4) cs += 0.2126 * cd[i] + 0.7152 * cd[i + 1] + 0.0722 * cd[i + 2];
    const center = cs / (cd.length / 4);
    return { mean: +mean.toFixed(1), sd: +sd.toFixed(1), center: +center.toFixed(1) };
  }, buf.toString('base64'));
};
// approach view (used to be a flat dark mountain wall)
await ev(() => look(2, 33.2, 2, 1.9, 40)); await wait(900);
await shot('cave_approach.png');
const approach = await lum();
log('cave approach pixels', approach);
check('cave mouth visible from approach (not a flat mountain wall)', approach.sd > 6, approach);
check('cave interior dark from outside (approach)', approach.center < 6, approach);
// close mouth view + inside tunnel
await ev(() => look(2, 35.7, 2, 1.5, 42)); await wait(900);
await shot('cave_mouth.png');
const mouth = await lum();
log('cave mouth pixels', mouth);
check('cave mouth is dark from outside', mouth.center < 6, mouth);
// inside tunnel + with flashlight: cave still lights up normally
await ev(() => look(2, 40.6, 3.2, 1.0, 47.6)); await wait(900);
await shot('cave_tunnel.png');
const insideDark = await lum();
await ev(() => look(-0.9, 34.6, -1.6, 0.98, 35.5)); await wait(600);
await page.keyboard.down('KeyE'); await wait(450);
const flashHeld = await ev(() => ({ held: App.hands[1].held && App.hands[1].held.kind, on: Game.flash.on }));
await ev(() => look(2, 44.6, 3.2, 1.0, 47.8)); await wait(1300);
await shot('cave_inside_flash.png');
const insideLit = await lum();
await page.keyboard.up('KeyE'); await wait(200);
log('cave dark vs flash', { insideDark, insideLit, flashHeld });
check('flashlight held inside cave', flashHeld.held === 'flash' && flashHeld.on === true, flashHeld);
check('cave interior still lights up with flashlight', insideLit.mean > insideDark.mean + 2 && insideLit.sd > 4, { dark: insideDark, lit: insideLit });
// path must be walkable (no collider blocks the tunnel)
const w1 = await ev(() => walk(2, 33, 37.6, 0.28));
const w2 = await ev(() => walk(2, 37.8, 46.5, 0.28));
const w3 = await ev(() => walk(2, 43, 48, 0.28));
log('walk approach', w1); log('walk tunnel', w2); log('walk chamber', w3);
check('tunnel walkable from approach to chamber', !w1.blocked && !w2.blocked, { w1, w2 });
finish('cave', errors);
await browser.close();
