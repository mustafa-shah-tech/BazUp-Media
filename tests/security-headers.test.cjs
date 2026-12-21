const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const config=require('../vercel.json');
const entries=config.headers.find(rule=>rule.source==='/(.*)').headers;
const headers=Object.fromEntries(entries.map(h=>[h.key,h.value]));
test('security headers are equivalent on both supported hosting configurations',()=>{
  const block=fs.readFileSync(path.join(root,'_headers'),'utf8').split(/\r?\n\s*\r?\n/).find(s=>s.startsWith('/*\n'));
  assert.ok(block);
  const parsed=Object.fromEntries(block.trimEnd().split('\n').slice(1).map(s=>{const i=s.indexOf(':');return [s.slice(0,i).trim(),s.slice(i+1).trim()]}));
  assert.deepEqual(parsed,headers);
});
test('CSP forbids inline scripts, framing, objects, form posting, base injection and third-party connections',()=>{
  const csp=Object.fromEntries(headers['Content-Security-Policy'].split('; ').map(d=>{const [k,...v]=d.split(' ');return [k,v.join(' ')]}));
  assert.equal(csp['script-src'],"'self'");
  assert.equal(csp['connect-src'],"'self'");
  for(const d of ['object-src','base-uri','frame-ancestors','frame-src','form-action'])assert.equal(csp[d],"'none'");
  assert.equal(headers['X-Frame-Options'],'DENY');
  assert.equal(headers['X-Content-Type-Options'],'nosniff');
  assert.equal(headers['Referrer-Policy'],'strict-origin-when-cross-origin');
  assert.equal(headers['Permissions-Policy'],'camera=(), microphone=(), geolocation=(), payment=()');
});
test('the production HTML does not contain inline event handlers or executable inline scripts',()=>{
  const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()&&!e.name.startsWith('.')&&!['scripts','tests','node_modules'].includes(e.name)?walk(path.join(dir,e.name)):e.isFile()&&e.name.endsWith('.html')?[path.join(dir,e.name)]:[]);
  for(const file of walk(root)){
    const html=fs.readFileSync(file,'utf8');
    assert.doesNotMatch(html,/<[a-z][^>]*\son[a-z]+\s*=/i,file);
    for(const [,attributes] of html.matchAll(/<script\b([^>]*)>/gi))assert.match(attributes,/\bsrc=|\btype="application\/(?:ld\+json|json)"/i,file);
  }
});
