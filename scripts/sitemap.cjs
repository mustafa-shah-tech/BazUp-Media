/* Generate a deterministic sitemap from public, indexable canonical HTML pages.
 * Preserve reviewed lastmod dates; never stamp a new date just for regenerating.
 */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const SITE = 'https://www.bazupmedia.online/';
const ROOT = path.join(__dirname, '..');
const SKIP = new Set(['node_modules', 'tests', 'scripts']);
const attributes = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(m => [m[1].toLowerCase(), m[2] ?? m[3]]));

function discover(root = ROOT) {
  const urls = [], excluded = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, {withFileTypes:true})) {
      if (entry.name.startsWith('.') || SKIP.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
      const relative = path.relative(root, full).split(path.sep).join('/');
      const head = fs.readFileSync(full, 'utf8').split(/<\/head\s*>/i)[0];
      const meta = [...head.matchAll(/<meta\b[^>]*>/gi)].map(m=>attributes(m[0]));
      const noindex = meta.some(a => /^(robots|googlebot)$/i.test(a.name || '') && /(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test(a.content || ''));
      if (noindex) { excluded.push(relative); continue; }
      const canonical = [...head.matchAll(/<link\b[^>]*>/gi)].map(m=>attributes(m[0])).filter(a=>a.rel?.toLowerCase().split(/\s+/).includes('canonical'));
      const route = relative.replace(/(^|\/)index\.html$/, '$1');
      const expected = new URL(route, SITE).href;
      assert.equal(canonical.length, 1, relative + ' must have exactly one canonical or noindex');
      assert.equal(canonical[0].href, expected, relative + ' must use its own canonical URL');
      urls.push(expected);
    }
  }
  walk(root);
  assert.equal(new Set(urls).size, urls.length, 'duplicate canonical URL');
  return {urls:urls.sort(), excluded:excluded.sort()};
}

function validDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const time=Date.parse(date);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0,10)===date;
}
function reviewedDates(xml) {
  const dates=new Map();
  for (const [,body] of xml.matchAll(/<url>\s*([\s\S]*?)<\/url>/g)) {
    const loc=body.match(/<loc>([^<]+)<\/loc>/)?.[1];
    const date=body.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
    if (loc && date && validDate(date)) dates.set(loc,date);
  }
  return dates;
}
function render(urls, dates) {
  // Discovery uses exact canonical file routes; escape XML reserved characters.
  const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
    urls.map(url => '  <url>\n    <loc>'+escape(url)+'</loc>\n'+
      (dates.has(url)?'    <lastmod>'+dates.get(url)+'</lastmod>\n':'')+'  </url>\n').join('')+'</urlset>\n';
}
if (require.main===module) {
  const mode=process.argv[2];
  assert.ok(['--check','--write'].includes(mode),'Use --check or --write');
  const file=path.join(ROOT,'sitemap.xml');
  const original=fs.readFileSync(file,'utf8');
  const {urls,excluded}=discover();
  const expected=render(urls,reviewedDates(original));
  if (mode==='--write') fs.writeFileSync(file,expected);
  else assert.equal(original,expected,'Sitemap is stale or malformed; run --write, review dates, then commit');
  console.log(`Verified ${urls.length} canonical URLs; excluded ${excluded.length} noindex pages.`);
}
module.exports={discover,reviewedDates,render,SITE};
