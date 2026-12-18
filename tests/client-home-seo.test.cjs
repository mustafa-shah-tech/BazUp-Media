const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const read=(p)=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const pages=fs.readdirSync(path.join(__dirname,'..')).filter(p=>p.endsWith('.html')&&p!=='404.html').map(p=>p.slice(0,-5));
const meta=(html,name)=>html.match(new RegExp('<meta (?:name|property)="'+name+'"\\s+content="([^"]+)"'))?.[1];
test('canonical pages have unique aligned titles, descriptions and preview metadata',()=>{
  const titles=new Set(), descriptions=new Set(), previews=new Set(), hashes=new Set(), alts=new Set();
  for(const page of pages){
    const html=read(page+'.html');
    const title=html.match(/<title>(.*?)<\/title>/)[1],description=meta(html,'description');
    const url='https://www.bazupmedia.online/'+(page==='index'?'':page+'.html');
    assert.ok(html.includes('rel="canonical" href="'+url+'"'));
    assert.equal(meta(html,'og:url'),url);
    assert.equal(meta(html,'og:title'),title);
    assert.equal(meta(html,'twitter:title'),title);
    assert.equal(meta(html,'og:description'),description);
    assert.equal(meta(html,'twitter:description'),description);
    const imagePath=page==='index'?'assets/brand/social/share-card.png':'assets/social/'+page+'.png';
    assert.equal(meta(html,'og:image'),'https://www.bazupmedia.online/'+imagePath);
    assert.equal(meta(html,'og:image:type'),'image/png');
    const bytes=fs.readFileSync(path.join(__dirname,'..',imagePath));
    assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.equal(bytes.readUInt32BE(16),1200);
    assert.equal(bytes.readUInt32BE(20),630);
    assert.ok(bytes.length<100*1024,page+' preview size budget');
    previews.add(meta(html,'og:image'));
    hashes.add(crypto.createHash('sha256').update(bytes).digest('hex'));
    alts.add(meta(html,'og:image:alt'));
    assert.equal(meta(html,'twitter:card'),'summary_large_image');
    assert.equal(meta(html,'twitter:image'),meta(html,'og:image'));
    assert.equal(meta(html,'og:image:width'),'1200');
    assert.equal(meta(html,'og:image:height'),'630');
    assert.equal(meta(html,'og:image:alt'),meta(html,'twitter:image:alt'));
    assert.ok(meta(html,'og:image:alt'));
    titles.add(title);descriptions.add(description);
  }
  assert.equal(titles.size,pages.length);assert.equal(descriptions.size,pages.length);
  assert.equal(previews.size,15);assert.equal(hashes.size,15);assert.equal(alts.size,15);
  assert.match(meta(read('portfolio.html'),'og:image:alt'),/Not commissioned client work/);
  assert.match(meta(read('about.html'),'og:image:alt'),/Business education in development/);
  assert.doesNotMatch(read('404.html'),/og:image|twitter:image/);
});
test('all shared navigation links point to real roadmap, pricing and catalogue targets',()=>{
  for(const page of pages){
    const html=read(page+'.html');
    assert.equal((html.match(/href="about.html#business-pillars">Roadmap</g)||[]).length,3);
    assert.match(html,/href="services.html#plan-comparison">Pricing</);
    assert.match(html,/href="services.html#service-catalogue">Service catalogue</);
  }
  assert.match(read('about.html'),/id="business-pillars"/);
  assert.match(read('services.html'),/id="plan-comparison"/);
  assert.match(read('services.html'),/id="service-catalogue"/);
});
test('homepage displays approved tagline, prices and honest roadmap stages',()=>{
 const html=read('index.html');
 assert.match(html,/<h1 id="hero-heading">Empowering Businesses\. <em>Inspiring Entrepreneurs\.<\/em><\/h1>/);
 assert.deepEqual([...html.matchAll(/class="home-stage">([^<]+)/g)].map(m=>m[1]),['Available now','In development','Future initiative']);
 assert.match(html,/href="services.html#service-catalogue">Explore standalone services/);
 assert.match(html,/href="about.html#business-pillars">Explore our roadmap/);
 assert.match(html,/Starter is PKR 9,000, Growth is PKR 18,000 and Premium is PKR 30,000 per month\. Advertising spend is separate/);
 assert.doesNotMatch(html,/no long-term contracts/i);
});
test('homepage structured data is limited to verified organization identity',()=>{
 const schema=JSON.parse(read('index.html').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 assert.equal(schema['@type'],'Organization');
 assert.equal(schema.name,'BazUp Media');
 assert.equal(schema.url,'https://www.bazupmedia.online/');
 assert.equal(schema.logo,'https://www.bazupmedia.online/assets/brand/web/app-icon-512.png');
 assert.equal(schema.slogan,'Empowering Businesses. Inspiring Entrepreneurs.');
 assert.equal(schema['@id'],'https://www.bazupmedia.online/#organization');
 assert.deepEqual(Object.keys(schema).sort(),['@context','@type','@id','description','email','logo','name','slogan','telephone','url'].sort());
});
