// Zero-dependency build: concatenates src/*.js into one classic script and inlines CSS + mp3.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const src = join(root, 'src');

const shell = readFileSync(join(src, 'head.html'), 'utf8');
const files = readdirSync(src).filter(f => /^\d+_.*\.js$/.test(f)).sort();
const js = files.map(f => `\n// ===== ${f} =====\n` + readFileSync(join(src, f), 'utf8')).join('\n');

const mp3s = readdirSync(root).filter(f => f.toLowerCase().endsWith('.mp3'));
if (!mp3s.length) throw new Error('no mp3 found');
const mp3 = readFileSync(join(root, mp3s[0])).toString('base64');
const audioSrc = 'data:audio/mpeg;base64,' + mp3;

let out = shell.replace('/*__CSS__*/', () => '').replace('/*__JS__*/', () => js).replace('__AUDIO_DATA_URI__', () => audioSrc);
mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist', 'index.html'), out);
console.log(`built dist/index.html  (${files.length} js files, ${(out.length / 1024).toFixed(0)} KB, audio: ${mp3s[0]})`);
