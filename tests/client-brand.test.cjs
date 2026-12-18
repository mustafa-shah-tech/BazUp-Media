const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const plain=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const brand='Empowering Businesses. Inspiring Entrepreneurs.';
test('shared brand identity uses exact corporate tagline and shared eagle artwork on every main page',()=>{
  for(const page of ['index','about','services','portfolio','contact','privacy']){
    const html=read(page+'.html');
    const tags=[...html.matchAll(/<span class="logo-tagline">([\s\S]*?)<\/span>/g)];
    assert.equal(tags.length,2,page);
    for(const tag of tags) assert.equal(plain(tag[1]),brand,page);
    assert.equal((html.match(/class="brand-mark" src="assets\/brand\/web\/brand-tile\.svg"/g)||[]).length,2,page);
    assert.doesNotMatch(html,/We Grow Your Business/);
    assert.match(html,/business education in development/);
  }
  const css=read('css/style.css');
  for(const [token,color] of [['bg','faf7f0'],['navy','0a1628'],['gold','d4b100']]) assert.match(css,new RegExp('--'+token+':\\s*#'+color,'i'));
});
test('About page communicates approved mission, vision and four values without claiming future services',()=>{
  const html=read('about.html');
  assert.equal(plain(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]),brand);
  assert.match(html,/To make business knowledge, digital technology and affordable growth solutions accessible to entrepreneurs, small businesses and underserved communities\./);
  assert.match(html,/To become a leading business growth and educational media company that empowers entrepreneurs and businesses to succeed in the digital economy\./);
  assert.deepEqual([...html.matchAll(/<dt>(Accessibility|Integrity|Practicality|Customer focus)<\/dt>/g)].map(m=>m[1]),['Accessibility','Integrity','Practicality','Customer focus']);
  assert.match(html,/business education is in development/);
});
test('marketing tagline is qualified as an objective rather than a guarantee',()=>{
  const html=read('services.html');
  assert.equal(plain(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]),'We Grow Your Sales.');
  assert.match(html,/support customer acquisition, not guarantee sales/);
});
