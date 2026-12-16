import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, '..');
export const GAME_URL = pathToFileURL(path.join(ROOT, 'dist', 'index.html')).href;
export const SHOTS = path.join(here, 'shots');
export const CHROME = process.env.PW_CHROME || path.join(process.env.LOCALAPPDATA || '', 'ms-playwright', 'chromium-1259', 'chrome-win64', 'chrome.exe');
export const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--mute-audio'];

let failed = 0;
export function check(name, ok, detail) {
  if (!ok) failed++;
  console.log((ok ? 'ok   ' : 'FAIL ') + name.padEnd(34) + (detail !== undefined ? JSON.stringify(detail) : ''));
}
export function log(name, detail) {
  console.log(name.padEnd(39) + JSON.stringify(detail));
}
export function finish(label, errors = []) {
  if (errors.length) { failed += errors.length; console.log('page errors:', errors.slice(0, 6).join(' | ')); }
  if (failed) { console.log('FAILED ' + label); process.exitCode = 1; }
  else console.log('passed ' + label);
}

export async function openGame({ width = 420, height = 260 } = {}) {
  const browser = await chromium.launch({ executablePath: CHROME, args: ARGS });
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('[err] ' + m.text()); });
  await page.goto(GAME_URL);
  await page.waitForTimeout(500);
  await page.click('#start');
  await page.waitForTimeout(700);
  return {
    browser, page, errors,
    ev: (fn, arg) => page.evaluate(fn, arg),
    wait: (ms) => page.waitForTimeout(ms),
    shot: (name) => { fs.mkdirSync(SHOTS, { recursive: true }); return page.screenshot({ path: path.join(SHOTS, name) }); },
    close: () => browser.close(),
  };
}
