const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..'),site='https://www.bazupmedia.online/';
const pages=fs.readdirSync(root).filter(p=>p.endsWith('.html')&&p!=='404.html');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const canonical=p=>site+(p==='index.html'?'':p);
const unwrap=s=>s.replace(/&amp;/g,'&');
const title=s=>unwrap(s.match(/<title>(.*?)<\/title>/)[1]);
const description=s=>unwrap(s.match(/<meta name="description" content="([^"]+)"/)[1]);
test('homepage communicates the approved business location and current commercial offer',()=>{
 const home=read('index.html');
 assert.equal(title(home),'Digital Marketing in Batkhela | BazUp Media');
 assert.match(description(home),/Batkhela, Malakand/);
 assert.match(description(home),/PKR 9,000 per month/);
 assert.match(home,/<h1 id="hero-heading">Empowering Businesses\. <em>Inspiring Entrepreneurs\.<\/em>/);
 assert.match(home,/Based in Batkhela, Malakand, we offer digital marketing, social media management, branding and websites for small businesses\. Business education is in development/);
});
test('page titles and summaries distinguish real services and avoid unsupported search claims',()=>{
 const topics={'service-account-management.html':/social media (account )?management/i,'service-audience-strategy.html':/audience strategy/i,'service-branding.html':/logo design/i,'service-content-creation.html':/content creation/i,'service-digital-setup.html':/Google Business Profile/i,'service-lead-generation.html':/Meta ad/i,'service-social-media-growth.html':/organic.*paid/i,'service-video-editing.html':/reels.*video editing/i,'service-website-development.html':/business website/i};
 for(const [p,topic] of Object.entries(topics)){
  const s=read(p),t=title(s),d=description(s);
  assert.match(t+' '+d,topic,p);
  assert.ok(t.endsWith(' | BazUp Media'));
  assert.doesNotMatch(t+' '+d,/\bbest\b|\bnumber one\b|guaranteed|\b#1\b|\b24\/7\b/i);
 }
 assert.match(description(read('services.html')),/PKR 9,000 per month.*Meta ads management/);
 assert.match(description(read('service-digital-setup.html')),/verification and eligibility apply/);
 assert.match(description(read('service-lead-generation.html')),/ad spend is separate/);
});
test('all canonical indexable pages are discoverable via ordinary HTML links from home',()=>{
 const visited=new Set(),queue=['index.html'];
 while(queue.length){
  const p=queue.shift();if(visited.has(p))continue;
  visited.add(p);
  const s=read(p);
  for(const m of s.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)){
   const link=new URL(unwrap(m[1]),canonical(p));
   if(link.origin!==new URL(site).origin)continue;
   const target=link.pathname.replace(/^\//,'')||'index.html';
   if(pages.includes(target)&&!visited.has(target))queue.push(target);
  }
 }
 assert.deepEqual([...visited].sort(),pages.slice().sort());
 assert.equal(visited.size,15);
});
test('sitemap and robots expose the same canonical discovery URLs without search parameter variants',()=>{
 const urls=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
 assert.deepEqual(urls.slice().sort(),pages.map(canonical).sort());
 assert.ok(urls.every(u=>!new URL(u).search&&!new URL(u).hash));
 assert.match(read('robots.txt'),/Sitemap: https:\/\/www\.bazupmedia\.online\/sitemap\.xml/);
 assert.match(read('404.html'),/noindex/);
});
