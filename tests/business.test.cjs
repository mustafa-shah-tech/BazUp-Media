const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {config,validate,sync,renderPage,inquiry}=require('../scripts/business.cjs');
const root=path.join(__dirname,'..');
const get=p=>fs.readFileSync(path.join(root,p),'utf8');
test('public configuration and committed website agree',()=>assert.equal(sync('--check'),0));
test('config rejects invalid rates, duplicate service identifiers, unsafe contact numbers and social hosts',()=>{
  for(const mutate of [c=>c.plans[0].price=-1,c=>c.services[1].id=c.services[0].id,c=>c.whatsapp='invalid',c=>c.socials.instagram='https://untrusted.example/']) {
    const c=structuredClone(config);mutate(c);assert.throws(()=>validate(c));
  }
});
test('synthetic price update propagates into card, comparison, CTA and homepage without modifying files',()=>{
  const c=structuredClone(config);c.plans[0].price=12345;c.catalogue[0].price=4321;
  const result=renderPage(get('services.html'),'services.html',c);
  assert.match(result,/PKR 12,345 <span>\/ month/);
  assert.match(result,/<td role="cell">12,345<\/td>/);
  assert.match(result,/PKR 4,321 <span>\/ project/);
  assert.match(result,/PKR%2012%2C345%2Fmonth/);
  assert.match(result,/PKR%204%2C321%2Fproject/);
  assert.match(renderPage(get('index.html'),'index.html',c),/Starter is PKR 12,345/);
});
test('synthetic founder and service copy is escaped rather than interpreted',()=>{
  const c=structuredClone(config);c.founder.bio[0]='<script>alert(1)</script>';c.services[0].label='A & B';
  assert.match(renderPage(get('about.html'),'about.html',c),/&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(renderPage(get('contact.html'),'contact.html',c),/A &amp; B/);
});
test('inquiry link contains approved recipient with encoded plain text only',()=>{
  const url=new URL(inquiry(config,'Example & label',1000,'project'));
  assert.equal(url.origin,'https://wa.me');assert.equal(url.pathname,'/'+config.whatsapp);
  assert.match(url.searchParams.get('text'),/Example & label \(PKR 1,000\/project\)/);
});
