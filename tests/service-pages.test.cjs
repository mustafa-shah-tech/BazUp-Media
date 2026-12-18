const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const mapping={
 'social-media-growth':['plan-comparison','meta-ads'],
 'content-creation':['plan-comparison','content-advertising'],
 'account-management':['plan-comparison'],
 'audience-strategy':['plan-comparison'],
 'lead-generation':['meta-ads','plan-comparison'],
 branding:['basic-branding','full-branding'],
 'digital-setup':['google-business-profile','facebook-tiktok-setup','whatsapp-marketplace'],
 'video-editing':['three-reels','long-video'],
 'website-development':['starter-website','business-website','online-catalogue']
};
const pages=Object.keys(mapping).map(s=>'service-'+s+'.html').sort();
const hub=read('services.html');
test('nine distinct service pages are discoverable from the service hub and sitemap',()=>{
 assert.deepEqual(fs.readdirSync(root).filter(p=>/^service-.+\.html$/.test(p)).sort(),pages);
 for(const p of pages){
  assert.ok(hub.includes('href="'+p+'"'),p+' no hub link');
  assert.ok(read('sitemap.xml').includes('<loc>https://www.bazupmedia.online/'+p+'</loc>'));
 }
});
test('service details provide unique content, client preparation, scope and accessible navigation',()=>{
 const titles=new Set(), descriptions=new Set();
 for(const p of pages){
  const html=read(p);
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  const title=html.match(/<h1[^>]*>([^<]+)<\/h1>/)[1];
  const description=html.match(/name="description" content="([^"]+)"/)[1];
  assert.ok(title.length>8&&description.length>35);
  titles.add(title);descriptions.add(description);
  assert.match(html,/<nav class="detail-breadcrumb" aria-label="Breadcrumb">/);
  assert.match(html,/href="services.html">Services<\/a>/);
  assert.ok(html.includes('href="contact.html?service='+p.slice(8,-5)+'#inquiry-heading">Request a Free Consultation'));
  assert.match(html,/id="detail-scope-heading">Before work starts/);
  assert.match(html,/<h3>Scope and expectations<\/h3>/);
  assert.equal((html.match(/<article class="detail-feature">/g)||[]).length,3);
  const related=[...html.matchAll(/href="(service-[^"]+\.html)"/g)].map(m=>m[1]);
  assert.equal(related.length,2);
  assert.ok(related.every(x=>x!==p&&pages.includes(x)));
 }
 assert.equal(titles.size,pages.length);assert.equal(descriptions.size,pages.length);
});
test('prices remain sourced from existing approved cards, not duplicated or altered',()=>{
 for(const [name,anchors] of Object.entries(mapping)){
  const html=read('service-'+name+'.html');
  const pricing=html.match(/<section class="section detail-pricing"[\s\S]*?<\/section>/)[0];
  assert.deepEqual([...pricing.matchAll(/href="services.html#([^"]+)"/g)].map(m=>m[1]),anchors);
  for(const anchor of anchors)assert.ok(hub.includes('id="'+anchor+'"'));
  assert.doesNotMatch(html,/PKR\s+[0-9]|guaranteed sales|guaranteed followers/i);
 }
});
