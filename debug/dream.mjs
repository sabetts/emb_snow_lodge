import { openGame, check, log, finish } from './common.mjs';
const { browser, page, errors, ev, shot } = await openGame({ width: 960, height: 600 });
await ev(() => {
  const { App, Game } = window.__emb;
  ZOMBIE_WP.length = 0; ZOMBIE_WP.push([-24, -10]); Game.zombie.pos = [-24, 0, -10]; Game.zombie.wp = 0;
  App.started = false;
  window.look = (ex, ez, tx, ty, tz) => {
    App.rig.pos[0] = ex; App.rig.pos[2] = ez; App.rig.pos[1] = floorYAt(ex, ez);
    const dx = tx - ex, dz = tz - ez, ey = App.rig.pos[1] + 1.66;
    App.rig.yaw = Math.atan2(-dx, -dz); App.rig.pitch = Math.atan2(ty - ey, Math.hypot(dx, dz));
  };
  window.tick = (n, dt = 0.05) => { for (let i = 0; i < n; i++) stepDesktop(dt); };
  window.hashDream = () => {
    const d = Game.iglooDream.canvas.getContext('2d').getImageData(120, 160, 420, 320).data;
    let h = 2166136261;
    for (let i = 0; i < d.length; i += 101) h = Math.imul(h ^ d[i], 16777619) >>> 0;
    return h;
  };
  window.dreamState = () => {
    const D = Game.iglooDream;
    return { zone: Game.zone, dist: +D.dist.toFixed(2), near: D.near, alpha: +D.alpha.toFixed(3), visible: D.visible, tex: !!D.tex, phase: +(D.phase || 0).toFixed(3), redraws: D.redraws || 0, anchor: D.anchor.map(v => +v.toFixed(2)), hash: window.hashDream() };
  };
});
// far inside the igloo: too far to dream
await ev(() => { look(-8.15, 27.1, -12.32, 0.85, 26.95); tick(30); renderDesktop(); });
await shot('dream_far.png');
const far = await ev(() => dreamState());
log('far inside igloo', far);
check('dream bubble hidden when far inside the igloo', far.zone === 'igloo' && !far.near && far.alpha === 0 && !far.visible && !far.tex && far.redraws === 0, far);
// outside the igloo, even while nearby, never shows
await ev(() => { look(-12.32, 31.95, -12.32, 0.85, 27.0); tick(12); });
const outside = await ev(() => dreamState());
log('outside igloo', outside);
check('dream bubble hidden outside the igloo', outside.zone !== 'igloo' && !outside.near && outside.alpha === 0 && !outside.visible && !outside.tex, outside);
// approach Wren: fade in, create texture, then become fully visible
await ev(() => { look(-10.28, 27.76, -12.32, 0.98, 26.95); tick(2); });
const fading = await ev(() => dreamState());
log('approaching', fading);
check('dream bubble fades in as the player gets close', fading.zone === 'igloo' && fading.near && fading.alpha > 0.15 && fading.alpha < 0.95 && fading.visible && fading.tex, fading);
await ev(() => { tick(30); renderDesktop(); });
await shot('dream_near.png');
await ev(() => { look(-11.05, 27.45, -12.32, 1.10, 26.9); tick(3); renderDesktop(); });
await shot('dream_closeup.png');
await ev(() => { look(-10.28, 27.76, -12.32, 0.98, 26.95); tick(3); });
const near = await ev(() => dreamState());
log('near Wren', near);
check('dream bubble fully visible near Wren', near.near && near.visible && near.alpha === 1 && near.tex && near.phase > 0.5 && near.redraws > 0, near);
// animation: canvas pixels and phase advance while visible
const anim = await ev(() => {
  const D = Game.iglooDream, a = dreamState();
  tick(8);
  const b = dreamState();
  const { M4 } = window.__emb, s = World.iglooSleeper;
  const r = [0.3, 0, -0.953939], u = [0, 1, 0], f = [-0.953939, 0, -0.3];
  const m = dreamBillboard(D, r, u, f);
  let basisErr = 0;
  for (let i = 0; i < 3; i++) {
    basisErr = Math.max(basisErr, Math.abs(m[i] - r[i] * D.w), Math.abs(m[4 + i] - u[i] * D.h), Math.abs(m[8 + i] + f[i]));
  }
  basisErr = Math.max(basisErr, Math.abs(m[12] - D.anchor[0]), Math.abs(m[13] - (D.anchor[1] + D.bob)), Math.abs(m[14] - D.anchor[2]));
  const tail = DREAM_TRAIL[DREAM_TRAIL.length - 1];
  return {
    phaseDelta: +(b.phase - a.phase).toFixed(3), redrawDelta: b.redraws - a.redraws, hashChanged: b.hash !== a.hash,
    bob: +D.bob.toFixed(3), basisErr: +basisErr.toFixed(6), w: D.w, h: D.h,
    head: s.head.map(v => +v.toFixed(2)), anchorErr: +Math.hypot(D.anchor[0] - s.head[0], D.anchor[2] - s.head[2]).toFixed(6),
    anchorUp: +(D.anchor[1] - s.head[1]).toFixed(2), trailTailX: tail[0], half: DREAM_PX / 2,
  };
});
log('dream animation + billboard', anim);
check('unicycle wheel and pedals spin while the bubble is visible', anim.phaseDelta > 0.6 && anim.redrawDelta > 0 && anim.hashChanged, anim);
check('dream bubble is a square camera-facing world billboard', Math.abs(anim.w - anim.h) < 1e-6 && anim.basisErr < 1e-5, anim);
check('dream bubble and thought dots sit directly above Wren\'s head', anim.anchorErr < 1e-5 && anim.anchorUp > 0.6 && anim.trailTailX === anim.half, anim);
// walking away fades out, then freezes the animation
const leave = await ev(() => {
  look(-8.15, 27.1, -12.32, 0.85, 26.95); tick(40);
  const a = dreamState();
  tick(20);
  const b = dreamState();
  return { a, b, phaseFrozen: Math.abs(b.phase - a.phase) < 1e-9, redrawFrozen: b.redraws === a.redraws, hashFrozen: b.hash === a.hash };
});
log('walk away', leave);
check('dream bubble fades out and freezes when leaving', leave.a.alpha === 0 && !leave.a.visible && leave.phaseFrozen && leave.redrawFrozen && leave.hashFrozen, leave);
// reset clears the bubble immediately and it can return once near again
const reset = await ev(() => {
  look(-10.6, 27.85, -12.32, 1.0, 26.9); tick(30);
  const shown = dreamState();
  resetWorld();
  const cleared = dreamState();
  tick(24);
  const again = dreamState();
  return { shown, cleared, again };
});
log('reset', reset);
check('resetWorld hides the dream bubble and it fades back in on approach', reset.shown.visible && reset.cleared.alpha === 0 && !reset.cleared.visible && reset.cleared.phase === 0 && reset.again.visible && reset.again.alpha > 0.75, reset);
finish('dream', errors);
await browser.close();
