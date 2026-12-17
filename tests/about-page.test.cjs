const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('about.html');
const main=html.match(/<main>([\s\S]*?)<\/main>/)[1];
const roles=main.match(/<section class="section about-roles"[\s\S]*?<\/section>/)[0];

test('About page communicates a mission, values and collaboration without fabricated proof',()=>{
  assert.match(main,/Our mission/);
  assert.match(main,/What guides our work/);
  assert.match(main,/Integrity/);
  assert.match(main,/Our vision/);
  assert.match(main,/rather than inflated follower counts or promises of guaranteed results/);
  assert.match(main,/What you can expect/);
  assert.equal((main.match(/<h1\b/g)||[]).length,1);
  for (const id of ['about-page-heading','philosophy-heading','founder-heading','roles-heading','collaboration-heading']) {
    assert.ok(main.includes('aria-labelledby="'+id+'"'));
    assert.equal((main.match(new RegExp('id="'+id+'"','g'))||[]).length,1);
  }
});

test('role cards describe responsibilities rather than fabricated personnel',()=>{
  assert.match(roles,/areas of responsibility/);
  assert.equal((roles.match(/<article class="about-role-card">/g)||[]).length,3);
  assert.match(roles,/Strategy &amp; account management/);
  assert.match(roles,/Content &amp; creative/);
  assert.match(roles,/Campaigns &amp; performance/);
  assert.doesNotMatch(roles,/<img\b|Founder|CEO|years of experience|members of our team/i);
  assert.doesNotMatch(main,/<img\b|CEO|years of experience|members of our team/i);
  assert.doesNotMatch(html,/"@type"\s*:\s*"Person"/);
});

test('all links to related services and contact have valid local destinations',()=>{
  const services=read('services.html');
  for (const id of ['account-management','content-creation','social-media-growth']) {
    assert.equal((roles.match(new RegExp('href="services.html#'+id+'"','g'))||[]).length,1);
    assert.equal((services.match(new RegExp('id="'+id+'"','g'))||[]).length,1);
  }
  assert.match(main,/href="portfolio.html"/);
  assert.match(main,/href="contact.html"[^>]*id="about-contact-btn"/);
  assert.match(html,/<link rel="canonical" href="https:\/\/www\.bazupmedia\.online\/about\.html"/);
});

test('future team publication requires approval and genuine credentials',()=>{
  const docs=read('README.md');
  for (const text of ['not named staff profiles','permission to publish','private verification evidence','do not use generated or stock portraits']) assert.ok(docs.includes(text),text);
});

test('approved founder profile is accurate, text-only and separate from working roles',()=>{
  const founder=main.match(/<section class="section about-founder"[\s\S]*?<\/section>/)[0];
  assert.equal((main.match(/id="founder-heading"/g)||[]).length,1);
  for(const fact of ['Muhammad Mudassir Shah','BS Economics student at the University of Malakand','selected for Malakand Entrepreneurship Club leadership (2026–27)','Batkhela, Malakand, Khyber Pakhtunkhwa, Pakistan','early stage of market validation']){
    assert.ok(founder.includes(fact),fact);
  }
  assert.doesNotMatch(founder,/<img\b|<svg\b|<iframe\b|CEO|graduated|co-founder|awards|paying clients|followers|years of experience/i);
  assert.ok(main.indexOf(founder)<main.indexOf(roles));
  assert.doesNotMatch(roles,/Muhammad Mudassir Shah/);
});
