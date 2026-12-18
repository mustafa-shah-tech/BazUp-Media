const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const site='https://www.bazupmedia.online';
const pages=fs.readdirSync(root).filter(p=>p.endsWith('.html')).sort();
const html=Object.fromEntries(pages.map(p=>[p,fs.readFileSync(path.join(root,p),'utf8')]));
const tags=(input,name)=>[...input.matchAll(new RegExp('<'+name+'\\b[^>]*>','gi'))].map(m=>m[0]);
const attr=(tag,name)=>tag.match(new RegExp('(?:^|\\s)'+name+'\\s*=\\s*["\\\']([^"\\\']*)["\\\']','i'))?.[1];
const sourceURL=p=>site+'/'+(p==='index.html'?'':p);
const fileName=url=>decodeURIComponent(url.pathname).replace(/^\//,'')||'index.html';
const ids=Object.fromEntries(pages.map(p=>[p,[...html[p].matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])]));
test('all HTML documents contain unique element IDs and valid first-party links and fragments',()=>{
 for(const page of pages){
  assert.equal(ids[page].length,new Set(ids[page]).size,page+' duplicate IDs');
  for(const a of tags(html[page],'a')){
   const href=attr(a,'href');
   if(href===undefined)continue;
   const url=new URL(href.replace(/&amp;/g,'&'),sourceURL(page));
   if(url.origin!==site)continue;
   const target=fileName(url);
   assert.ok(pages.includes(target),page+' broken internal link '+href);
   if(url.hash)assert.ok(ids[target].includes(decodeURIComponent(url.hash.slice(1))),page+' broken anchor '+href);
  }
 }
});
test('every first-party stylesheet, script, icon and image reference exists in the checkout',()=>{
 for(const page of pages){
  for(const name of ['link','script','img']){
   for(const tag of tags(html[page],name)){
    const raw=attr(tag,name==='link'?'href':'src');
    if(!raw)continue;
    if(name==='link'&&attr(tag,'rel')==='canonical')continue;
    const url=new URL(raw,sourceURL(page));
    if(url.origin!==site)continue;
    const asset=path.join(root,fileName(url));
    assert.ok(fs.existsSync(asset)&&fs.statSync(asset).isFile()&&fs.statSync(asset).size>0,page+' missing '+raw);
   }
  }
 }
});
test('responsive image candidates reference valid local files',()=>{
 for(const page of pages){
  for(const tag of tags(html[page],'img')){
   const srcset=attr(tag,'srcset');
   if(!srcset)continue;
   for(const candidate of srcset.split(',')){
    const [raw]=candidate.trim().split(/\s+/);
    assert.ok(raw && !raw.includes('\\'),page+' malformed responsive image URL '+raw);
    const url=new URL(raw,sourceURL(page));
    if(url.origin===site)assert.ok(fs.existsSync(path.join(root,fileName(url))),page+' missing responsive image '+raw);
   }
  }
 }
});
test('sitemap matches all indexable canonical URLs, crawl rules and meaningful update dates',()=>{
 const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
 const entries=[...sitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)];
 const expected=pages.filter(p=>p!=='404.html').map(sourceURL);
 assert.deepEqual(entries.map(m=>m[1]).sort(),expected.sort());
 assert.equal((sitemap.match(/<url>/g)||[]).length,expected.length);
 for(const [,url,date] of entries){
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(date)&&!Number.isNaN(Date.parse(date)),url+' invalid modification date');
  assert.ok(date>='2026-12-17',url+' predates client profile changes');
 }
 for(const page of pages.filter(p=>p!=='404.html')){
  assert.ok(tags(html[page],'link').some(t=>attr(t,'rel')==='canonical'&&attr(t,'href')===sourceURL(page)));
  assert.ok(!tags(html[page],'meta').some(t=>attr(t,'name')==='robots'&&/noindex/i.test(attr(t,'content')||'')));
 }
 assert.ok(tags(html['404.html'],'meta').some(t=>attr(t,'name')==='robots'&&/noindex/i.test(attr(t,'content')||'')));
 const robots=fs.readFileSync(path.join(root,'robots.txt'),'utf8');
 assert.match(robots,/User-agent:\s*\*\s+Allow:\s*\//i);
 assert.ok(robots.includes('Sitemap: '+site+'/sitemap.xml'));
});
