const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const pages=fs.readdirSync(root).filter(p=>p.endsWith('.html'));
const home=read('index.html'),services=read('services.html'),portfolio=read('portfolio.html'),contact=read('contact.html');
test('public pages avoid previously identified unsubstantiated promises and claims',()=>{
 const unsupported=/\b(?:within 24 hours|15.minute consultation|maximum impact|scroll.stopping|the best plan|you always know|convert followers into customers|TikTok ads|work directly with our team|drive follows|drive faster reach|guaranteed results in)\b/i;
 for(const page of pages)assert.doesNotMatch(read(page),unsupported,page);
});
test('paid campaign coverage matches approved catalogue and results are not promised',()=>{
 assert.match(home,/Meta advertising and campaign creative/);
 assert.match(home,/Paid Meta ads use a separate budget/);
 assert.match(home,/Neither approach guarantees reach, followers or sales/);
 assert.match(portfolio,/Meta ads management with agreed objectives, targeting, creative scope and budget\. Advertising spend is separate; results are not guaranteed/);
 assert.match(services,/Ads management is included in Premium only\. Advertising spend is separate/);
 assert.match(services,/We Grow <em>Your Sales\.<\/em>/);
 assert.match(services,/designed to support customer acquisition, not guarantee sales/);
});
test('reporting and community coverage are distinguished from universal guarantees',()=>{
 assert.match(home,/Monthly reports with Growth and Premium/);
 assert.match(home,/Reports are provided when included in your plan/);
 assert.match(home,/Monthly reports are included in Growth and Premium/);
 assert.match(portfolio,/Monthly reports with Growth and Premium, covering available reach, engagement and other agreed metrics/);
 assert.match(portfolio,/Comment and inbox management within agreed coverage/);
 assert.match(services,/Monthly report<\/th>\s*<td\b[^>]*>Not included<\/td>\s*<td\b[^>]*>Included<\/td>\s*<td\b[^>]*>Detailed<\/td>/);
});
test('consultation wording sets expectations without a promised appointment or response time',()=>{
 assert.match(home,/Request a free initial consultation through WhatsApp or the contact form/);
 assert.match(contact,/Your consultation is a request, not a confirmed appointment/);
 assert.match(services,/Request a free initial consultation to discuss suitable services/);
 assert.match(contact,/The initial consultation is free/);
});
test('client evidence and approved identity remain distinct from illustrative work',()=>{
 assert.match(portfolio,/No campaigns were run and no performance results are claimed/);
 assert.equal((portfolio.match(/Concept only\. Not launched or measured\./g)||[]).length,2);
 assert.match(home,/id="client-testimonials"[^>]*hidden/);
 assert.match(read('about.html'),/BazUp Media is at an early stage of market validation/);
 assert.match(read('README.md'),/retain private evidence outside this repository/);
});
