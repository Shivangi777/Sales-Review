// Makes the static export portable: relative paths, and no "_"-prefixed paths
// (some static hosts, including Claude artifacts, reserve them).
import fs from 'node:fs'; import path from 'node:path';
const out = 'out';
fs.renameSync(path.join(out, '_next'), path.join(out, 'assets'));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
for (const f of walk(path.join(out, 'assets'))) if (path.basename(f).startsWith('_') || f.includes(`${path.sep}_`)) fs.rmSync(f);
for (const f of fs.readdirSync(out).filter((f) => f.endsWith('.html'))) {
  const p = path.join(out, f);
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/"\/_next\//g, '"./assets/'));
}
for (const f of walk(path.join(out, 'assets'))) {
  if (!/\.(js|css)$/.test(f)) continue;
  const t = fs.readFileSync(f, 'utf8');
  const n = t.replace('.p="/_next/"', '.p="./assets/"').replace(/\/_next\/static\//g, '/assets/static/');
  if (n !== t) fs.writeFileSync(f, n);
}
console.log('Export rewritten: relative ./assets paths.');
