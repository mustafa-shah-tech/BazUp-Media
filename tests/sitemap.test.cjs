const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {discover,reviewedDates,render,SITE}=require('../scripts/sitemap.cjs');
const root=path.join(__dirname,'..');
test('sitemap is valid deterministic XML for all and only canonical indexable HTML pages',()=>{
  const xml=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
  const {urls,excluded}=discover(root);
  assert.equal(urls.length,15);
  assert.equal(xml,render(urls,reviewedDates(xml)));
  assert.deepEqual(excluded,['404.html','brand-kit/index.html','brand-kit/templates/social-post.html','brand-kit/templates/stationery.html']);
  assert.ok(urls.includes(SITE));
  assert.ok(urls.every(url=>!new URL(url).search&&!new URL(url).hash));
  assert.doesNotMatch(xml,/<(?:priority|changefreq)>|brand-kit\/|404\.html/);
  assert.equal(reviewedDates(xml).size,15);
});
test('robots allows public resources and noindex pages, and discovers exactly one canonical sitemap',()=>{
  const directives=fs.readFileSync(path.join(root,'robots.txt'),'utf8').split(/\r?\n/).map(line=>line.split('#')[0].trim()).filter(Boolean);
  assert.deepEqual(directives,['User-agent: *','Allow: /','Sitemap: '+SITE+'sitemap.xml']);
});
test('discovery excludes noindex pages and rejects missing, duplicate or noncanonical declarations',()=>{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'bazup-sitemap-'));
  const write=(name,head)=>fs.writeFileSync(path.join(tmp,name),'<head>'+head+'</head>');
  try {
    write('index.html','<link href="'+SITE+'" rel="canonical">');
    write('draft.html','<meta content="NOINDEX, follow" name="robots">');
    fs.mkdirSync(path.join(tmp,'docs'));
    write('docs/index.html','<link rel="canonical" href="'+SITE+'docs/">');
    assert.deepEqual(discover(tmp),{urls:[SITE,SITE+'docs/'],excluded:['draft.html']});
    write('broken.html','<link rel="canonical" href="'+SITE+'wrong.html">');
    assert.throws(()=>discover(tmp),/own canonical/);
    write('broken.html','');
    assert.throws(()=>discover(tmp),/exactly one canonical/);
    write('broken.html','<link rel="canonical" href="'+SITE+'broken.html"><link rel="canonical" href="'+SITE+'broken.html">');
    assert.throws(()=>discover(tmp),/exactly one canonical/);
  } finally {fs.rmSync(tmp,{recursive:true,force:true});}
});
test('new pages do not get fabricated lastmod dates and invalid dates are not retained',()=>{
  const old='<url><loc>'+SITE+'</loc><lastmod>2026-12-18</lastmod></url><url><loc>'+SITE+'bad.html</loc><lastmod>2026-02-31</lastmod></url>';
  const generated=render([SITE,SITE+'new.html',SITE+'bad.html'],reviewedDates(old));
  assert.equal((generated.match(/<lastmod>/g)||[]).length,1);
  assert.match(generated,/<lastmod>2026-12-18<\/lastmod>/);
  assert.doesNotMatch(generated,/2026-02-31/);
});
