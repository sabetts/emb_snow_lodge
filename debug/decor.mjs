import { openGame, check, log, finish } from './common.mjs';
const { browser, page, errors, ev, shot } = await openGame({ width: 960, height: 600 });
await ev(() => {
  const { App, Game, M4, V } = window.__emb;
  ZOMBIE_WP.length = 0; ZOMBIE_WP.push([-24, -10]); Game.zombie.pos = [-24, 0, -10]; Game.zombie.wp = 0;
  window.look = (ex, ez, tx, ty, tz) => {
    App.rig.pos[0] = ex; App.rig.pos[2] = ez; App.rig.pos[1] = floorYAt(ex, ez);
    const dx = tx - ex, dz = tz - ez, ey = App.rig.pos[1] + 1.66;
    App.rig.yaw = Math.atan2(-dx, -dz); App.rig.pitch = Math.atan2(ty - ey, Math.hypot(dx, dz));
  };
  window.view = (ex, ez, tx, ty, tz) => { look(ex, ez, tx, ty, tz); App.started = false; stepDesktop(0.016); renderDesktop(); };
  window.resume = () => { const { App } = window.__emb; App.started = true; App.lastDesktopT = performance.now(); };
});
// desk plaque / mode-only signage + no floating hint
const decor = await ev(() => {
  const { App, Game, World, M4 } = window.__emb;
  const sign = (id) => World.signs.find(s => s.id === id);
  const p = World.tellers.find(t => t.name === 'Pannier');
  const up = M4.dir(p.rig.base, [0, 1, 0]);
  return {
    noHint: document.getElementById('hint') === null && !('hint' in App.ui),
    vr: { tex: !!sign('vrHelp').tex, xrOnly: !!sign('vrHelp').xrOnly },
    desk: { tex: !!sign('desktopHelp').tex, desktopOnly: !!sign('desktopHelp').desktopOnly, pos: sign('desktopHelp').pos.map(v => +v.toFixed(2)) },
    oldStories: !!sign('stories'),
    trophy: World.handlebarTrophy, caption: !!sign('trophy') && !!sign('trophy').tex, captionText: TROPHY_CAPTION,
    pannier: { pos: p.pos.map(v => +v.toFixed(2)), lean: +up[0].toFixed(3) },
    cast: { women: World.tellers.filter(t => t.woman).map(t => t.name), total: World.tellers.length },
    sleeper: World.iglooSleeper,
    cleanCopy: !/beard/i.test(STORIES.Moth.join(' ')) && !/beard/i.test(STORIES.Rusty.join(' ')) && /braid/i.test(STORIES.Moth.join(' ')) && /scarf/i.test(STORIES.Rusty.join(' ')),
  };
});
log('lodge decor', decor);
check('floating hint removed and desktop plaque present', decor.noHint && decor.desk.tex && decor.desk.desktopOnly && decor.vr.xrOnly, decor);
check('stories sign replaced by mounted handlebar trophy', !decor.oldStories && decor.trophy && decor.trophy.type === 'drop-handlebars' && decor.trophy.bars === 2 && decor.caption && decor.captionText === 'Ruminantia Bicycalis', { oldStories: decor.oldStories, trophy: decor.trophy, caption: decor.caption });
check('lodge standing teller leans against west wall', Math.abs(decor.pannier.pos[0] + 5.50) < 0.05 && Math.abs(decor.pannier.pos[2] - 3.85) < 0.05 && decor.pannier.lean < -0.15, decor.pannier);
check('three women storytellers and matching copy', decor.cast.women.length >= 3 && decor.cast.women.includes('Moth') && decor.cast.women.includes('Rusty') && decor.cast.women.includes('Soak') && decor.cleanCopy, { cast: decor.cast, cleanCopy: decor.cleanCopy });
check('sleeper lying down in the igloo', decor.sleeper && decor.sleeper.name === 'Wren' && Math.abs(decor.sleeper.pos[0] + 12.32) < 0.05 && Math.abs(decor.sleeper.pos[2] - 27.1) < 0.05, decor.sleeper);
// screenshots
await ev(() => { const { App } = window.__emb; App.xr.active = false; view(-3.7, 3.65, -5.50, 1.35, 3.85); });
await shot('decor_pannier.png');
await ev(() => view(-3.55, 2.5, -3.95, 2.0, 4.9));
await shot('decor_handlebars.png');
await ev(() => view(-2.45, 0.4, -5.93, 2.76, 0.4));
await shot('decor_desktop_plaque.png');
await ev(() => view(-10.85, 27.1, -12.32, 0.30, 27.1));
await shot('decor_igloo_sleeper.png');
await ev(() => resume());
finish('decor', errors);
await browser.close();
