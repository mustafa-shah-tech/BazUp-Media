const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const config=JSON.parse(fs.readFileSync(path.join(root,'vercel.json'),'utf8'));
const expected=['/assets/brand/web/','/assets/fonts/','/assets/images/'];
const cache='public, max-age=3600, must-revalidate';
test('bounded asset cache policies match both supported static hosts',()=>{
  const rules=config.headers.filter(r=>r.headers.some(h=>h.key==='Cache-Control'));
  assert.deepEqual(rules.map(r=>r.source.replace(':path*','')).sort(),expected);
  for(const rule of rules) assert.deepEqual(rule.headers,[{key:'Cache-Control',value:cache}]);
  const netlify=fs.readFileSync(path.join(root,'_headers'),'utf8').trim().split(/\r?\n\s*\r?\n/).map(block=>block.split(/\r?\n/)).filter(block=>block.some(line=>line.includes('Cache-Control:')));
  assert.deepEqual(netlify.map(b=>b[0].replace(/\*$/,'')).sort(),expected);
  for(const block of netlify) assert.deepEqual(block.slice(1),['  Cache-Control: '+cache]);
});
test('cache rules do not include HTML, CSS, JavaScript, robots, sitemap or social previews',()=>{
  const prefixes=config.headers.filter(r=>r.headers.some(h=>h.key==='Cache-Control')).map(r=>r.source.replace(':path*',''));
  for(const p of ['/', '/services.html','/privacy.html','/css/style.css','/js/main.js','/robots.txt','/sitemap.xml','/assets/social/about.png','/assets/brand/social/share-card.png'])
    assert.ok(!prefixes.some(prefix=>p.startsWith(prefix)),p);
});
