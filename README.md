# Embodied Moon Bananas

A cozy, slightly unhinged zero-dependency WebXR game. Hang out at a snowy mountain lodge, listen to its residents' stories, visit the igloo, brave the cave, and stumble into a rave cabin. Play on desktop or in a WebXR headset.

![Moonlit lodge plaza with the glowing ruminant statue and fireworks](screenshot.png)

## Play

Open `dist/index.html` in a browser to play on desktop. For VR, serve the file over localhost or HTTPS and select **Enter VR**.

- **Desktop:** `WASD` move, mouse look, right mouse or `E` grab, left mouse use, `Space` sip, `Shift` run.
- **VR:** sticks move and turn, squeeze grabs, trigger uses objects or fires your pointer.

## Build and test

The game has no dependencies or install step. Edit `src/*.js`, then rebuild the self-contained game:

```sh
node build.mjs
```

Debug checks use the Playwright harness in `debug/` (run `npm install` there once if needed). Run everything with `node debug/run.mjs`, or one check with `node debug/xr.mjs`.
