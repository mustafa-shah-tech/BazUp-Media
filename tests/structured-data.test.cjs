const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const site='https://www.bazupmedia.online/';
const org=site+'#organization',website=site+'#website';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const pages=fs.readdirSync(root).filter(p=>p.endsWith('.html')&&p!=='404.html');
const servicePages=pages.filter(p=>p.startsWith('service-'));
const url=p=>site+(p==='index.html'?'':p);
const unescape=s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
function parse(p){
 const html=read(p),head=html.split('</head>')[0];
 const scripts=[...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
 assert.equal(scripts.length,p==='index.html'?2:1,p);
 assert.equal((html.match(/type="application\/ld\+json"/g)||[]).length,scripts.length,p);
 return scripts.flatMap(m=>{
  const obj=JSON.parse(m[1]);
  assert.equal(obj['@context'],'https://schema.org',p);
  return obj['@graph']||[obj];
 });
}
const all=Object.fromEntries(pages.map(p=>[p,parse(p)]));
const ref=id=>({'@id':id});
const types={'about.html':'AboutPage','contact.html':'ContactPage','services.html':'CollectionPage','portfolio.html':'CollectionPage'};
test('each indexable page has accurate canonical WebPage metadata in static JSON-LD',()=>{
 assert.equal(pages.length,15);
 for(const p of pages){
  const html=read(p),page=all[p].find(x=>x['@id']===url(p)+'#webpage');
  assert.ok(page,p);
  assert.equal(page['@type'],types[p]||'WebPage');
  assert.equal(page.url,url(p));
  assert.ok(html.includes('rel="canonical" href="'+page.url+'"'));
  assert.equal(page.name,unescape(html.match(/<title>(.*?)<\/title>/)[1]));
  assert.equal(page.description,unescape(html.match(/<meta name="description" content="([^"]+)"/)[1]));
  assert.equal(page.inLanguage,'en');
  assert.deepEqual(page.isPartOf,ref(website));assert.deepEqual(page.publisher,ref(org));
  assert.doesNotMatch(html,/<meta[^>]*name="robots"[^>]*content="[^"]*noindex/i);
  assert.ok(read('sitemap.xml').includes('<loc>'+page.url+'</loc>'));
 }
 assert.doesNotMatch(read('404.html'),/application\/ld\+json/);
 assert.match(read('404.html'),/noindex/);
});
test('homepage is the single authoritative website and organization identity',()=>{
 const home=all['index.html'],identity=home.find(n=>n['@type']==='Organization'),web=home.find(n=>n['@type']==='WebSite');
 assert.equal(identity['@id'],org);assert.equal(identity.name,'BazUp Media');assert.equal(identity.url,site);
 assert.equal(identity.telephone,'+923270880908');assert.equal(identity.email,'bazupmedia@gmail.com');
 assert.equal(identity.logo,site+'assets/brand/web/app-icon-512.png');
 assert.ok(fs.existsSync(path.join(root,identity.logo.slice(site.length))));
 assert.deepEqual(web,{'@type':'WebSite','@id':website,url:site,name:'BazUp Media',inLanguage:'en',publisher:ref(org)});
 assert.equal(Object.values(all).flat().filter(n=>n['@type']==='Organization').length,1);
 assert.equal(Object.values(all).flat().filter(n=>n['@type']==='WebSite').length,1);
});
test('all nine service entities and breadcrumbs match visible headings, names and paths',()=>{
 assert.equal(servicePages.length,9);
 for(const p of servicePages){
  const html=read(p),u=url(p),name=unescape(html.match(/id="service-heading">([^<]+)<\/h1>/)[1]);
  const [page,service,breadcrumb]=all[p];
  assert.equal(service['@type'],'Service');assert.equal(service['@id'],u+'#service');
  assert.equal(service.url,u);assert.equal(service.name,name);assert.equal(service.serviceType,name);
  assert.equal(service.description,page.description);
  assert.deepEqual(service.provider,{'@type':'Organization','@id':org,name:'BazUp Media',url:site});
  assert.deepEqual(service.mainEntityOfPage,ref(page['@id']));
  assert.deepEqual(page.mainEntity,ref(service['@id']));
  assert.equal(breadcrumb['@type'],'BreadcrumbList');assert.deepEqual(page.breadcrumb,ref(breadcrumb['@id']));
  const visible=html.match(/<nav class="detail-breadcrumb"[^>]*>([\s\S]*?)<\/nav>/)[1];
  assert.match(visible,/href="\.\/">Home<\/a>/);
  assert.match(visible,/href="services.html">Services<\/a>/);
  assert.ok(visible.includes('aria-current="page">'+name+'</span>'));
  assert.deepEqual(breadcrumb.itemListElement,[['Home',site],['Services',site+'services.html'],[name,u]].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item})));
 }
});
test('service catalogue lists exactly the nine real linked services in visible order',()=>{
 const [page,list]=all['services.html'],html=read('services.html');
 assert.equal(list['@type'],'ItemList');assert.deepEqual(page.mainEntity,ref(list['@id']));
 const links=[...new Set([...html.matchAll(/href="(service-[a-z-]+\.html)"/g)].map(m=>m[1]))];
 assert.deepEqual(links.slice().sort(),servicePages.slice().sort());
 assert.deepEqual(list.itemListElement,links.map((p,i)=>{
  const service=all[p].find(n=>n['@type']==='Service');
  return {'@type':'ListItem',position:i+1,item:{'@id':service['@id'],'@type':'Service',name:service.name,url:service.url},url:url(p)};
 }));
});
test('schema graph identifiers resolve across canonical pages and avoid unsupported claims',()=>{
 const nodes=Object.values(all).flat(),ids=new Set(nodes.map(n=>n['@id']));
 assert.equal(ids.size,nodes.length);
 const allowedTypes=new Set(['Organization','WebSite','WebPage','AboutPage','ContactPage','CollectionPage','ItemList','ListItem','Service','BreadcrumbList']);
 const forbidden=new Set(['aggregateRating','review','ratingValue','reviewCount','offers','hasOfferCatalog','price','priceCurrency','availability','address','geo','openingHours','openingHoursSpecification','sameAs','foundingDate','numberOfEmployees','award']);
 const walk=o=>{
  if(Array.isArray(o)){o.forEach(walk);return;}
  if(!o||typeof o!=='object')return;
  if(o['@id'])assert.ok(ids.has(o['@id']),o['@id']);
  if(o['@type'])assert.ok(allowedTypes.has(o['@type']),o['@type']);
  for(const [key,value] of Object.entries(o)){assert.ok(!forbidden.has(key),'Unsupported schema field: '+key);walk(value);}
 };
 nodes.forEach(walk);
});
