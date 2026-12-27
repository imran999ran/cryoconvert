// Run with:  node tests/run.mjs     Add --list to print every check.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cases, runCase, SOURCES } from './cases.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const results = cases.map(runCase);

// Checks on the package itself, so a bad upload is caught before release.
const pack = (name, ok, detail = '') => results.push({ group: 'Website package', name, ok: !!ok, got: ok ? 'yes' : detail || 'no', want: 'yes', src: 'INTERNAL' });
const read = f => readFileSync(root + f, 'utf8');
const sw = read('sw.js'), html = read('index.html'), css = read('css/style.css');
const listed = [...sw.match(/const FILES = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
const walk = d => readdirSync(root + d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]);
const shipped = ['css', 'js', 'fonts', 'icons'].flatMap(walk).filter(f => !f.endsWith('.txt'));
const missing = listed.filter(f => f !== './' && !existsSync(root + f)), unlisted = shipped.filter(f => !listed.includes(f));
pack('Every file in the offline list exists', !missing.length, missing.join(', '));
pack('Every app file is in the offline list', !unlisted.length, unlisted.join(', '));
const man = JSON.parse(read('manifest.webmanifest'));
pack('Manifest paths are relative and icons exist', man.start_url === './' && man.scope === './' && man.icons.every(i => !/^(\/|https?:)/.test(i.src) && existsSync(root + i.src)));
const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]).filter(r => !r.startsWith('#'));
pack('index.html loads only relative files that exist', refs.every(r => !/^(\/|https?:)/.test(r) && existsSync(root + r)), refs.join(', '));
pack('Styles load nothing from the internet', ![...css.matchAll(/url\(\s*["']?([^"')]+)/g)].some(m => /^(https?:)?\/\//.test(m[1])));
pack('Scripts contain no fetch to outside addresses', !shipped.filter(f => f.endsWith('.js')).some(f => /(fetch|import|XMLHttpRequest|sendBeacon)\s*\(\s*['"`]https?:/.test(read(f))));
pack('Security policy blocks outside requests', html.includes("default-src 'self'"));
pack('Release version is set', /const VERSION = '\d+\.\d+\.\d+'/.test(sw));

const list = process.argv.includes('--list'), n = x => (typeof x === 'number' ? Number(x.toPrecision(8)).toString() : x);
for (const g of [...new Set(results.map(r => r.group))]) {
  const rs = results.filter(r => r.group === g), errs = rs.map(r => r.err).filter(Number.isFinite);
  const src = [...new Set(rs.map(r => r.src))];
  console.log(`\n${g}: ${rs.filter(r => r.ok).length} of ${rs.length} passed` + (src.some(s => s !== 'INTERNAL') ? `, largest difference ${(Math.max(...errs) * 100).toPrecision(2)} %` : ''));
  src.filter(s => s !== 'INTERNAL').forEach(s => console.log('  Source: ' + SOURCES[s]));
  rs.filter(r => list || !r.ok).forEach(r => console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}: got ${n(r.got)}, expected ${n(r.want)}`));
}
const bad = results.filter(r => !r.ok).length;
console.log(`\n${results.length - bad} of ${results.length} checks passed.`);
process.exit(bad ? 1 : 0);
