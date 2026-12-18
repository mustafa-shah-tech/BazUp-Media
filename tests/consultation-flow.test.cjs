const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const pages=fs.readdirSync(root).filter(p=>p.endsWith('.html')&&p!=='404.html');
const servicePages=pages.filter(p=>p.startsWith('service-'));
const contact=read('contact.html');
const script=read('js/main.js');
test('all service pages preselect their own optional service on both consultation entry points',()=>{
 assert.equal(servicePages.length,9);
 for(const name of servicePages){
  const slug=name.slice(8,-5),href='contact.html?service='+slug+'#inquiry-heading',html=read(name);
  assert.equal(html.split('href="'+href+'"').length-1,2,name);
  assert.ok(contact.includes('<option value="'+slug+'">'),slug);
 }
});
test('general consultation CTAs jump to the inquiry form without personal or service identifiers',()=>{
 for(const name of pages.filter(p=>!p.startsWith('service-'))){
  const html=read(name),target=name==='contact.html'?'#inquiry-heading':'contact.html#inquiry-heading';
  assert.ok(html.includes('href="'+target+'" class="btn btn-outline" id="mobile-contact-cta"'),name);
  if(name==='contact.html')assert.ok(html.includes('id="inquiry-heading"'));
 }
 for(const [name,id] of [['index.html','hero-get-started-btn'],['index.html','hiw-cta-btn'],['index.html','cta-contact-btn'],['about.html','about-contact-btn'],['services.html','services-contact-btn'],['portfolio.html','portfolio-contact-cta'],['portfolio.html','portfolio-cta-contact']]){
  assert.match(read(name),new RegExp('href="contact.html#inquiry-heading"[^>]*id="'+id+'"'));
 }
});
test('optional service selection uses known option labels and is disabled without JavaScript',()=>{
 const select=contact.match(/<select id="contact-service"[^>]*>[\s\S]*?<\/select>/)[0];
 assert.match(select,/<option value="">Choose a service<\/option>/);
 assert.doesNotMatch(select.split('>')[0],/\brequired\b/);
 assert.match(select.split('>')[0],/\bdisabled\b/);
 assert.deepEqual([...select.matchAll(/<option value="([^"]+)">/g)].map(m=>m[1]).sort(),[...servicePages.map(p=>p.slice(8,-5)),'not-sure'].sort());
 assert.match(script,/getAll\('service'\)/);
 assert.match(script,/requested\.length === 1/);
 assert.match(script,/option\.value === requested\[0\]/);
 assert.match(script,/serviceField\.options\[serviceField\.selectedIndex\]\.textContent\.trim\(\)/);
 assert.match(script,/serviceLabel \? 'Service of interest: '/);
 assert.match(script,/if \(serviceField\) serviceField\.disabled = false/);
});
test('consultation is explicitly a request and privacy notice describes optional service context',()=>{
 assert.match(contact,/Your consultation is a request, not a confirmed appointment/);
 assert.match(contact,/Your message is ready, but has not been sent/);
 assert.match(read('privacy.html'),/optional service of interest/);
 assert.match(read('privacy.html'),/non-personal service identifier in the URL/);
 assert.match(read('privacy.html'),/change or clear the selection/);
});
