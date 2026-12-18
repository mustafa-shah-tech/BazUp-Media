const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root,f),'utf8');
const pages = fs.readdirSync(root).filter(p=>p.endsWith('.html')&&p!=='404.html');
test('all 15 pages preload only the two local Latin variable fonts, no Google font request',()=>{
  assert.equal(pages.length,15);
  const css=read('css/style.css');
  assert.doesNotMatch(css,/fonts\.googleapis|fonts\.gstatic|@import/);
  for(const page of pages){
    const html=read(page);
    assert.doesNotMatch(html,/fonts\.googleapis|fonts\.gstatic/);
    for(const family of ['inter','plus-jakarta-sans']){
      assert.match(html,new RegExp('rel="preload" href="assets/fonts/'+family+'-latin\\.woff2" as="font" type="font/woff2" crossorigin'));
    }
    assert.equal((html.match(/as="font"/g)||[]).length,2);
  }
  for(const family of ['inter','plus-jakarta-sans']){
    for(const subset of ['latin','latin-ext']){
      const name=family+'-'+subset+'.woff2';
      const buf=fs.readFileSync(path.join(root,'assets/fonts',name));
      assert.equal(buf.toString('ascii',0,4),'wOF2');
      assert.ok(buf.length<90*1024);
      assert.match(css,new RegExp('font-weight: 300 800;\\s*font-display: swap;\\s*src: url\\(\\.\\./assets/fonts/'+name+'\\)'));
    }
  }
  for(const file of ['inter-OFL.txt','plusjakartasans-OFL.txt']) assert.match(read('assets/fonts/'+file),/SIL OPEN FONT LICENSE/);
});
test('responsive WebP variants have verified dimensions and reduce transfer size',()=>{
  for(const [name,width,height] of [['home-campaign-480',480,480],['home-campaign-768',768,768],['portfolio-cafe-concept-420',420,560],['portfolio-skincare-concept-420',420,560]]){
    const buf=fs.readFileSync(path.join(root,'assets','images',name.startsWith('home-')?'home':'portfolio',name+'.webp'));
    const original=fs.readFileSync(path.join(root,'assets','images',name.startsWith('home-')?'home':'portfolio',name.replace(/-\d+$/,'')+'.webp'));
    assert.equal(buf.toString('ascii',8,16),'WEBPVP8 ');
    assert.equal(buf.readUInt16LE(26)&0x3fff,width);
    assert.equal(buf.readUInt16LE(28)&0x3fff,height);
    assert.ok(buf.length<original.length*.85,name);
  }
  const home=read('index.html'), portfolio=read('portfolio.html');
  assert.match(home,/<img src="assets\/images\/home\/home-campaign\.webp"[^>]*fetchpriority="high"[^>]*srcset="[^"]*480w[^"]*768w[^"]*1200w"[^>]*sizes="/);
  assert.doesNotMatch(home,/<img src="assets\/images\/home\/home-campaign\.webp"[^>]*loading="lazy"/);
  assert.match(portfolio,/<img src="assets\/images\/home\/home-campaign\.webp"[^>]*loading="lazy"[^>]*srcset=/);
  assert.equal((portfolio.match(/srcset="assets\/images\/portfolio\/portfolio-[^"]+420w[^"]+840w"/g)||[]).length,2);
});
test('footer logos are lazy; primary navigation logos retain eager loading',()=>{
  for(const page of pages){
    const logos=read(page).match(/<img class="brand-mark"[^>]+>/g);
    assert.equal(logos.length,2,page);
    assert.doesNotMatch(logos[0],/loading="lazy"/);
    assert.match(logos[1],/loading="lazy"/);
  }
});
