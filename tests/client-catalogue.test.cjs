const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','services.html'),'utf8');
const decode=s=>s.replace(/&amp;/g,'&').replace(/&#x27;/g,"'");
const cards=[...html.matchAll(/<article class="catalogue-card" id="([^"]+)" aria-labelledby="([^"]+)">([\s\S]*?)<\/article>/g)];
const approved=[
 ['basic-branding','Logo and basic branding','3,000','project',['Three logo concepts','two changes','two fonts','Visiting card','new product','announcement post templates','physical printing']],
 ['full-branding','Full branding package','7,000','project',['Everything in logo and basic branding','Facebook page, TikTok, Instagram','Google Business Profile','WhatsApp Business','up to 15 listings','Instagram highlight covers']],
 ['google-business-profile','Google Business Profile','1,800','project',['Profile setup','verification assistance','No guaranteed approval or ranking']],
 ['facebook-tiktok-setup','Facebook + TikTok setup','1,500','project',['authorized pages and accounts','business details']],
 ['whatsapp-marketplace','WhatsApp catalogue + Marketplace','2,500','project',['up to 15 products','eligibility']],
 ['three-reels','3 reels','1,000','project',['Three simple edits from provided footage','filming is agreed separately','basic audio cleanup']],
 ['long-video','Long video (up to 10 min)','700','project',['one supplied video up to 10 minutes','final runtime']],
 ['meta-ads','Meta ads management','6,500','month',['Campaign planning, launch, monitoring','pays Meta directly','role-based access','not shared passwords','Ad spend is separate']],
 ['starter-website','Starter website','12,000','project',['Three pages: Home, About and Contact','Mobile-friendly layout','WhatsApp contact button','Google Maps location']],
 ['business-website','Business website','20,000','project',['Five to six pages: Home, About, Services, Gallery, Reviews and Contact','contact form and basic search setup']],
 ['online-catalogue','Online catalogue website','30,000','project',['Up to 30 products','WhatsApp order button on every product','PKR 75 each','manual JazzCash/EasyPaisa','no integrated payment gateway is included']]
];
test('all eleven approved standalone rates, billing periods and deliverables are published exactly',()=>{
 assert.equal(cards.length,approved.length);
 for(const [i,[id,label,price,unit,facts]] of approved.entries()){
  const [,actualId,heading,card]=cards[i];
  assert.equal(actualId,id);
  assert.equal(heading,id+'-heading');
  assert.equal(decode(card.match(/<h4[^>]*>([^<]+)<\/h4>/)[1]),label);
  assert.ok(card.includes('<p class="catalogue-price">PKR '+price+' <span>/ '+unit+'</span></p>'));
  for(const fact of facts) assert.ok(decode(card).includes(fact),id+': '+fact);
 }
});
test('catalogue has appropriate scope notes, unique group anchors and no false guarantees',()=>{
 assert.match(html,/href="#service-catalogue">Browse standalone services/);
 for(const id of ['service-catalogue','branding-setup','content-advertising','website-development']){
  assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id);
  assert.ok(html.includes('href="#'+id+'"'));
 }
 assert.match(html,/Account and listing approvals, verification and search rankings are controlled by the platforms/);
 assert.match(html,/No guaranteed reach, conversions or revenue/);
 assert.match(html,/Domain, hosting, renewals, paid plugins, advanced SEO, integrated checkout, custom integrations and ongoing maintenance are separately quoted/);
 assert.match(html,/Confirm footage rights/);
 assert.match(html,/provide handover guidance and agreed account access/);
});
test('each standalone WhatsApp inquiry carries the selected service, rate and billing period',()=>{
 for(const [i,[id,label,price,unit]] of approved.entries()){
  const card=cards[i][3];
  const m=card.match(/<a class="catalogue-inquiry" href="([^"]+)" target="_blank" rel="noopener noreferrer">([^<]+)<\/a>/);
  assert.ok(m,id);
  const url=new URL(decode(m[1]));
  assert.equal(url.origin,'https://wa.me');
  assert.equal(url.pathname,'/923270880908');
  assert.equal(url.searchParams.get('text'),"Hi BazUp Media! I'm interested in "+label+" (PKR "+price+"/"+unit+").");
  assert.equal(decode(m[2]),'Enquire about '+label);
 }
});
