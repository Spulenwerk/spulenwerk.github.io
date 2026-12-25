/**
 * Baut die Webseite nach dist: Englisch unter /, Deutsch unter /de/.
 * Aufruf: node bauen.mjs. Alles liegt auf der Seite selbst, sie lädt nichts von fremden Servern.
 */
import fs from 'node:fs';
import path from 'node:path';
import { EN, DE } from './texte.mjs';

const hier = import.meta.dirname, dist = path.join(hier, 'dist');
const SEITE = process.env.SEITE ?? 'https://spulenwerk.github.io/';
const REPO = 'https://github.com/spulenwerk/spulenwerk';
const firmware = fs.readFileSync(path.join(hier, 'station/version.txt'), 'utf8').trim();
const vorlage = fs.readFileSync(path.join(hier, 'vorlage.html'), 'utf8'), station = fs.readFileSync(path.join(hier, 'station.html'), 'utf8');

/** Farben der Wand: Name, Hexfarbe, Restanteil. Erfundener Bestand. */
const WAND = [
	['Scarlet', '#D8232A', 0.9], ['Brick', '#9B2B22', 0.35], ['Orange', '#FF6A13', 1], ['Apricot', '#F9A66C', 0.6], ['Sun', '#FEC600', 0.8], ['Lemon', '#F4EE2A', 0.15],
	['Leaf', '#00AE42', 1], ['Mint', '#5FC782', 0.45], ['Pine', '#164B35', 0.7], ['Teal', '#0098A1', 0.85], ['Sky', '#6A9BE0', 0.25], ['Marine', '#0078BF', 1],
	['Navy', '#0A2989', 0.55], ['Violet', '#7D4BE0', 0.95], ['Pink', '#F06C9B', 0.75], ['Sand', '#D9C3A0', 0.3], ['Cocoa', '#6F5034', 0.65],
	['White', '#F7F7F4', 1], ['Ash', '#8E9089', 0.5], ['Black', '#151514', 0.8]
];
const d = (anteil) => Math.sqrt(36 ** 2 + anteil * (91 ** 2 - 36 ** 2)).toFixed(1);
const wand = (t) => WAND.map(([n, h, a], i) => `<button type="button" class="spule" style="--f:${h};--d:${d(a)}%" data-f="${h}" aria-pressed="${i === 2}" aria-label="${t.farbe.replace('{0}', t.namen[i]).replace('{1}', String(Math.round(a * 1000)))}"><i></i><b></b></button>`).join('');

for (const [t, ordner, tiefe] of [[EN, '', './'], [DE, 'de/', '../']]) {
	const werte = { ...t, wand: wand(t), basis: tiefe, repo: REPO, seite: SEITE, hier: SEITE + ordner, bilder: `${SEITE}bilder/wand.png`, stationsseite: 'station/', firmware, start: '../' };
	const fuelle = (v, w) => v.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in w)) throw new Error(`Text fehlt: ${k} (${t.sprache})`); return w[k]; });
	fs.mkdirSync(path.join(dist, ordner, 'station'), { recursive: true });
	fs.writeFileSync(path.join(dist, ordner, 'index.html'), fuelle(vorlage, werte));
	fs.writeFileSync(path.join(dist, ordner, 'station/index.html'), fuelle(station, { ...werte, basis: `${tiefe === './' ? '' : tiefe}../` }));
}
const kopiere = (a, b) => { fs.mkdirSync(path.dirname(path.join(dist, b)), { recursive: true }); fs.copyFileSync(path.join(hier, a), path.join(dist, b)); };
for (const f of ['stil.css', 'station.css', 'spule.js']) kopiere(f, f);
kopiere('icon.svg', 'icon.svg');
for (const b of ['wand', 'live']) kopiere(`bilder/${b}.png`, `bilder/${b}.png`);
for (const [p, s] of [['barlow', '400'], ['barlow', '500'], ['barlow-condensed', '600'], ['barlow-condensed', '700']]) for (const teil of ['latin', 'latin-ext']) kopiere(`node_modules/@fontsource/${p}/files/${p}-${teil}-${s}-normal.woff2`, `schrift/${p}-${teil}-${s}.woff2`);
kopiere('node_modules/@fontsource/barlow/LICENSE', 'schrift/LICENSE.txt');
// Spulenstation: Bilder, Installation im Browser (ESP Web Tools) und die Firmware dazu.
for (const b of ['station-de.jpg', 'station-en.jpg', 'station-back.jpg', ...['de', 'en'].flatMap((s) => [1, 2, 3].map((i) => `station-${s}-${i}.png`))]) kopiere(`bilder/${b}`, `bilder/${b}`);
fs.cpSync(path.join(hier, 'node_modules/esp-web-tools/dist/web'), path.join(dist, 'flashen'), { recursive: true });
kopiere('node_modules/esp-web-tools/LICENSE', 'flashen/LICENSE.txt');
const TEILE = { 'bootloader.bin': 0, 'partitions.bin': 0x8000, 'boot_app0.bin': 0xe000, 'station.bin': 0x10000 };
for (const f of Object.keys(TEILE)) kopiere(`station/firmware/${f}`, `station/firmware/${f}`);
fs.writeFileSync(path.join(dist, 'station/manifest.json'), JSON.stringify({ name: 'Spulenstation', version: firmware, new_install_prompt_erase: true, builds: [{ chipFamily: 'ESP32-S3', parts: Object.entries(TEILE).map(([f, offset]) => ({ path: `firmware/${f}`, offset })) }] }, null, '\t'));
fs.writeFileSync(path.join(dist, '.nojekyll'), '');
fs.writeFileSync(path.join(dist, '404.html'), fs.readFileSync(path.join(dist, 'index.html'), 'utf8').replaceAll('"./', `"${new URL(SEITE).pathname}`));
console.log(`dist, gedacht für ${SEITE}`);
