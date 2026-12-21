// Optional hosted browser test: npm install --no-save --no-package-lock playwright@1.56.1
// npx playwright install chromium; start a static server, then node tests/mobile-browser.cjs
const playwright = require('playwright');
const engine = process.env.TEST_BROWSER || 'chromium';
assertBrowser(engine);
function assertBrowser(name) { if (!['chromium', 'firefox', 'webkit'].includes(name)) throw new Error('Unsupported browser: '+name); }
const assert = require('node:assert/strict');
const base = process.env.TEST_SITE || 'http://127.0.0.1:8080';
const fs=require('node:fs');
const path=require('node:path');
const pages=fs.readdirSync(path.join(__dirname,'..')).filter(p=>p.endsWith('.html')&&p!=='404.html').sort();
const servicePages=pages.filter(p=>p.startsWith('service-'));
const sizes = [
  { width: 320, height: 568 }, { width: 360, height: 640 },
  { width: 390, height: 844 }, { width: 768, height: 1024 },
  { width: 844, height: 390 }, { width: 860, height: 900 },
  { width: 861, height: 900 }, { width: 1280, height: 800 }
];
(async () => {
  const browser = await playwright[engine].launch({ headless: true, ...(process.env.TEST_BROWSER_EXECUTABLE ? {executablePath:process.env.TEST_BROWSER_EXECUTABLE} : {}) });
  console.log('Browser matrix: '+engine+' '+browser.version());
  try {
    // Task 31's cache benchmark is deliberately Chromium-specific.
    if (engine === 'chromium') await require('./cache-browser.cjs').verifyCachePerformance(browser);
    // Task 27: validate the browser really loads local fonts and selects small WebP candidates.
    for (const [width, dpr, candidate] of [[390, 1, 'home-campaign-480.webp'], [390, 2, 'home-campaign-768.webp']]) {
      const assetPage = await browser.newPage({ viewport: { width, height: 844 }, deviceScaleFactor: dpr });
      const requests = [];
      assetPage.on('request', r => requests.push(r.url()));
      try {
        await assetPage.goto(base + '/index.html', { waitUntil: 'load' });
        await assetPage.evaluate(() => document.fonts.ready);
        const assets = await assetPage.evaluate(() => ({
          image: document.querySelector('.home-image-frame img').currentSrc,
          loaded: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family),
          complete: document.querySelector('.home-image-frame img').naturalWidth > 0
        }));
        assert.ok(assets.image.endsWith(candidate), assets.image);
        assert.ok(assets.complete, 'hero image decoded');
        for (const family of ['Inter','Plus Jakarta Sans']) assert.ok(assets.loaded.some(f=>f.replace(/['"]/g,'')===family), family + ' font loaded');
        assert.ok(!requests.some(u => /fonts\.(googleapis|gstatic)\.com/.test(u)), 'no external font requests');
      } finally { await assetPage.close(); }
    }
    console.log('PASS local variable fonts and responsive hero image candidates at 1x and 2x');
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    // Task 29: check discovery files over HTTP, and validate XML using a real parser.
    const robotsResponse=await page.request.get(base+'/robots.txt');
    assert.equal(robotsResponse.status(),200);
    assert.match(robotsResponse.headers()['content-type'],/^text\/plain/);
    assert.equal(await robotsResponse.text(),fs.readFileSync(path.join(__dirname,'../robots.txt'),'utf8'));
    const sitemapResponse=await page.request.get(base+'/sitemap.xml');
    assert.equal(sitemapResponse.status(),200);
    assert.match(sitemapResponse.headers()['content-type'],/^(?:application|text)\/xml/);
    const sitemapText=await sitemapResponse.text();
    const parsed=await page.evaluate(xml=>{
      const document=new DOMParser().parseFromString(xml,'application/xml');
      return {valid:!document.querySelector('parsererror'), namespace:document.documentElement.namespaceURI,
        urls:[...document.getElementsByTagNameNS('http://www.sitemaps.org/schemas/sitemap/0.9','loc')].map(el=>el.textContent)};
    },sitemapText);
    assert.ok(parsed.valid,'valid sitemap XML');
    assert.equal(parsed.namespace,'http://www.sitemaps.org/schemas/sitemap/0.9');
    assert.deepEqual(parsed.urls,require('../scripts/sitemap.cjs').discover().urls);
    for(const url of parsed.urls) {
      const response=await page.request.get(base+new URL(url).pathname);
      assert.equal(response.status(),200,url);
      const html=await response.text();
      assert.ok(html.includes('rel="canonical" href="'+url+'"'),url+' canonical');
    }
    for(const name of require('../scripts/sitemap.cjs').discover().excluded) {
      const response=await page.request.get(base+'/'+name);
      assert.equal(response.status(),200,name);
      assert.match(await response.text(),/<meta[^>]*name="robots"[^>]*content="[^"]*noindex/i,name);
    }
    console.log('PASS crawl discovery: robots.txt, valid XML sitemap, 15 canonical HTTP pages and four noindex exclusions');
    for (const size of sizes) {
      await page.setViewportSize(size);
      for (const name of pages) {
        await page.goto(base + '/' + name, { waitUntil: 'domcontentloaded' });
        await page.locator('.nav-ready').waitFor();
        const layout = await page.evaluate(() => {
          const width = document.documentElement.clientWidth;
          const overflow = [...document.querySelectorAll('main *, footer *, .nav-inner *')]
            .filter(el => el.getClientRects().length && getComputedStyle(el).position !== 'fixed')
            .filter(el => { const rect = el.getBoundingClientRect(); return rect.width > 0 && (rect.left < -2 || rect.right > width + 2); })
            .map(el => el.tagName + '.' + (typeof el.className === 'string' ? el.className : '')).slice(0, 15);
          return { width, scrollWidth: document.documentElement.scrollWidth, overflow,
            toggle: getComputedStyle(document.querySelector('.nav-toggle')).display,
            desktop: getComputedStyle(document.querySelector('.nav-links')).display };
        });
        assert.ok(layout.scrollWidth <= layout.width + 1, name + ' at ' + size.width + ' document overflow');
        assert.deepEqual(layout.overflow, [], name + ' at ' + size.width + ' element overflow');
        assert.equal(layout.toggle === 'flex', size.width <= 860);
        assert.equal(layout.desktop === 'none', size.width <= 860);
        const tagline = page.locator('.footer-brand .logo-tagline');
        assert.ok(await tagline.isVisible(), name+' footer tagline');
        assert.equal((await tagline.innerText()).replace(/\s+/g,' ').trim(),'Empowering Businesses. Inspiring Entrepreneurs.');
        const brandBounds = await page.evaluate(()=>{
          const brand=document.querySelector('.nav-logo').getBoundingClientRect();
          const nav=document.querySelector('.nav-inner').getBoundingClientRect();
          const neighbor=document.querySelector(innerWidth<=860?'.nav-toggle':'.nav-links').getBoundingClientRect();
          return {fits:brand.top>=nav.top-1 && brand.bottom<=nav.bottom+1 && brand.right<=neighbor.left+1};
        });
        assert.ok(brandBounds.fits,name+' brand fits navigation at '+size.width);
        if(name==='about.html'){
          assert.ok(await page.getByRole('heading',{name:'Our mission',exact:true}).isVisible());
          assert.ok(await page.getByRole('heading',{name:'Our vision',exact:true}).isVisible());
          assert.equal(await page.locator('.approach-panel dt').count(),4);
        }
        if (size.width <= 860) {
          await page.evaluate(() => window.scrollTo(0, Math.min(500, document.documentElement.scrollHeight - innerHeight)));
          await page.waitForFunction(() => document.querySelector('.nav').getBoundingClientRect().top >= -1);
          const toggle = page.locator('.nav-toggle');
          assert.ok((await toggle.boundingBox()).height >= 44);
          await toggle.click();
          await page.locator('.mobile-menu.open').waitFor();
          assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
          assert.equal(await page.locator('main').getAttribute('aria-hidden'), 'true');
          assert.equal(await page.evaluate(() => document.documentElement.style.overflow), 'hidden');
          assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Home');
          const menu = page.locator('.mobile-menu');
          assert.ok(await menu.evaluate(el => Math.abs(el.getBoundingClientRect().top - document.querySelector('.nav').getBoundingClientRect().bottom) < 2));
          const cta = menu.getByRole('link', {name: 'Request a Free Consultation'});
          assert.ok((await cta.boundingBox()).height >= 48);
          await menu.locator('.mobile-socials a').last().scrollIntoViewIfNeeded();
          assert.ok(await menu.locator('.mobile-socials a').last().isVisible());
          await page.keyboard.press('Escape');
          assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
          assert.equal(await page.evaluate(() => document.activeElement.id), 'nav-toggle-btn');
          assert.equal(await page.evaluate(() => document.documentElement.style.overflow), '');
        }
      }
      console.log('PASS all '+pages.length+' canonical pages at ' + size.width + '×' + size.height);
    }
    // C06: homepage links, status distinctions, same-page mobile navigation and sharing asset.
    for (const width of [320, 861, 1280]) {
      await page.setViewportSize({width,height:900});
      await page.goto(base+'/index.html');
      assert.equal((await page.locator('#hero-heading').innerText()).replace(/\s+/g,' ').trim(),'Empowering Businesses. Inspiring Entrepreneurs.');
      assert.deepEqual(await page.locator('.home-stage').allInnerTexts(),['Available now','In development','Future initiative']);
      assert.match(await page.locator('.home-hero-note').innerText(),/PKR 9,000/);
      for (const [label,target] of [['Compare our monthly plans','plan-comparison'],['Explore standalone services','service-catalogue']]) {
        await page.getByRole('link',{name:label,exact:true}).click();
        await page.waitForURL(base+'/services.html#'+target);
        assert.ok(await page.locator('#'+target).isVisible());
        await page.goto(base+'/index.html');
      }
      if(width<=860) {
        await page.locator('#nav-toggle-btn').click();
        await page.locator('.mobile-menu').getByRole('link',{name:'Roadmap',exact:true}).click();
      } else {
        await page.locator('.nav-links').getByRole('link',{name:'Roadmap',exact:true}).click();
      }
      await page.waitForURL(base+'/about.html#business-pillars');
      assert.ok(await page.locator('#business-pillars').isVisible());
      assert.equal(await page.locator('.nav-links [aria-current="page"]').innerText(),'About');
      if(width<=860) {
        await page.locator('#nav-toggle-btn').click();
        await page.locator('.mobile-menu').getByRole('link',{name:'Roadmap',exact:true}).click();
        assert.equal(await page.locator('#nav-toggle-btn').getAttribute('aria-expanded'),'false');
        assert.equal(await page.locator('main').getAttribute('aria-hidden'),null);
      }
    }
    const previewPaths = new Set();
    for(const name of pages) {
      const doc=await page.request.get(base+'/'+name);
      assert.equal(doc.status(),200);
      const html=await doc.text();
      const preview=html.match(/<meta property="og:image"\s+content="([^"]+)"/)?.[1];
      const twitter=html.match(/<meta name="twitter:image"\s+content="([^"]+)"/)?.[1];
      assert.ok(preview,name+' sharing preview');
      assert.equal(preview,twitter);
      const url=new URL(preview);
      assert.equal(url.origin,'https://www.bazupmedia.online');
      previewPaths.add(url.pathname);
      const og=await page.request.get(base+url.pathname);
      assert.equal(og.status(),200);
      assert.match(og.headers()['content-type'],/^image\/png/);
      const ogBytes=await og.body();
      assert.equal(ogBytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
      assert.equal(ogBytes.readUInt32BE(16),1200);
      assert.equal(ogBytes.readUInt32BE(20),630);
      // Decode the real HTTP response in Chromium, independent of the metadata.
      const decoded=await page.evaluate(async data=>{
        const image=new Image();
        image.src='data:image/png;base64,'+data;
        await image.decode();
        return [image.naturalWidth,image.naturalHeight];
      },ogBytes.toString('base64'));
      assert.deepEqual(decoded,[1200,630]);
    }
    assert.equal(previewPaths.size,15);
    console.log('PASS homepage message, pricing/catalogue, roadmap desktop/mobile navigation and 15 unique decoded sharing previews');
    // Task 22: every detail page is discoverable, keyboard accessible and linked to current pricing.
    const staticDetail=await browser.newPage({viewport:{width:320,height:800},javaScriptEnabled:false,reducedMotion:'reduce'});
    for(const name of servicePages){
      await page.setViewportSize({width:390,height:844});
      await page.goto(base+'/services.html');
      const entry=page.locator('.service-detail-entry[href="'+name+'"]').first();
      assert.ok(await entry.isVisible(),name+' local discovery link');
      await entry.focus();
      assert.notEqual(await entry.evaluate(e=>getComputedStyle(e).outlineStyle),'none');
      await entry.press('Enter');
      await page.waitForURL(base+'/'+name);
      assert.equal(await page.locator('h1').count(),1);
      assert.equal(await page.locator('.nav-links a[href="services.html"]').getAttribute('aria-current'),'location');
      assert.equal(await page.locator('.detail-feature').count(),4);
      assert.equal(await page.locator('.detail-breadcrumb [aria-current="page"]').innerText(),await page.locator('h1').innerText());
      await page.locator('.detail-actions a[href="#service-pricing"]').click();
      await page.waitForURL(base+'/'+name+'#service-pricing');
      const priceLink=page.locator('.detail-pricing .detail-links a').first();
      const href=await priceLink.getAttribute('href');
      await priceLink.click();
      await page.waitForURL(base+'/'+href);
      assert.ok(await page.locator('#'+href.split('#')[1]).isVisible());
      await staticDetail.goto(base+'/'+name);
      assert.ok(await staticDetail.locator('h1').isVisible());
      assert.ok(await staticDetail.locator('.detail-actions a[href^="contact.html?service="]').isVisible());
      const staticPrice=staticDetail.locator('.detail-pricing .detail-links a').first();
      await staticPrice.focus();
      await staticPrice.press('Enter');
      await staticDetail.waitForURL(base+'/'+href);
    }
    await staticDetail.close();
    console.log('PASS individual service pages, breadcrumbs, parent navigation, keyboard and no-JS pricing links');
    // Read the rendered text/background colors, including alpha compositing.
    // Large text requires 3:1; normal text requires 4.5:1. Disabled controls,
    // hidden content, decorative SVG and pseudo elements are not text samples.
    const readableText = () => {
      const rgb = value => {
        const parts = value.match(/[\d.]+/g).map(Number);
        return [parts[0], parts[1], parts[2], parts[3] ?? 1];
      };
      const composite = (top, bottom) => top.slice(0,3).map((v,i) => v*top[3]+bottom[i]*(1-top[3]));
      const luminance = c => c.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
        .reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
      const contrast = (a,b) => (Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
      const background = el => {
        const chain = [];
        for(let ancestor=el; ancestor; ancestor=ancestor.parentElement) chain.unshift(rgb(getComputedStyle(ancestor).backgroundColor));
        return chain.reduce((bg,fg)=>composite(fg,bg),[255,255,255]);
      };
      const failures = [], samples = [];
      for(const el of document.querySelectorAll('body *')) {
        if(el.closest('svg,script,style,noscript,[inert],:disabled') || !el.getClientRects().length) continue;
        if(!Array.from(el.childNodes).some(n=>n.nodeType===3&&n.textContent.trim())) continue;
        if(!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})) continue;
        const style = getComputedStyle(el), bg = background(el);
        const ratio = contrast(composite(rgb(style.color),bg),bg);
        const size = parseFloat(style.fontSize);
        const minimum = size>=24 || (size>=18.67&&Number(style.fontWeight)>=700) ? 3 : 4.5;
        const sample = {text:el.textContent.trim().slice(0,55),ratio:Math.round(ratio*100)/100,minimum};
        samples.push(sample);
        if(ratio<minimum) failures.push(sample);
      }
      return {count:samples.length,failures};
    };
    for (const width of [320,1280]) {
      await page.setViewportSize({width,height:800});
      for (const name of [...pages,'404.html']) {
        await page.goto(base+'/'+name);
        if(name==='index.html'||name==='services.html') await page.locator('details summary').first().click();
        const audit = await page.evaluate(readableText);
        assert.ok(audit.count>=(name==='404.html'?6:10), name+' contrast samples');
        assert.deepEqual(audit.failures,[], name+' at '+width+' text contrast');
        if(name==='contact.html') {
          const controls = await page.locator('#contact-name,#contact-message').evaluateAll(elements=>elements.map(el=>({
            size:parseFloat(getComputedStyle(el).fontSize),border:getComputedStyle(el).borderTopColor
          })));
          for(const c of controls) { assert.ok(c.size>=16); assert.equal(c.border,'rgb(120, 129, 141)'); }
        }
        if(width===320&&name!=='404.html') {
          await page.locator('.nav-toggle').click();
          const menuAudit=await page.evaluate(readableText);
          assert.deepEqual(menuAudit.failures,[],name+' mobile menu contrast');
          await page.keyboard.press('Escape');
        }
      }
    }
    console.log('PASS rendered text contrast on all pages at mobile and desktop widths, including mobile menus and form controls');
    // About role cards are informative, accessible and link to the correct service.
    for (const width of [320,390,1280]) {
      await page.setViewportSize({width,height:800});
      await page.goto(base+'/about.html');
      const founder=page.locator('.about-founder');
      assert.ok(await founder.getByRole('heading',{name:'Muhammad Mudassir Shah',exact:true}).isVisible());
      assert.match(await founder.innerText(),/BS Economics student at the University of Malakand/);
      assert.match(await founder.innerText(),/Malakand Entrepreneurship Club leadership/);
      assert.equal(await founder.locator('img,svg,iframe').count(),0);
      const founderBoxes=await founder.locator('.founder-identity,.founder-bio').evaluateAll(els=>els.map(e=>({x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,right:e.getBoundingClientRect().right,bottom:e.getBoundingClientRect().bottom})));
      if(width<=740) assert.ok(founderBoxes[1].y>=founderBoxes[0].bottom);
      else assert.ok(founderBoxes[1].x>=founderBoxes[0].right);
      const roadmap=page.locator('.about-roadmap');
      assert.ok(await roadmap.getByRole('heading',{name:'Our three business pillars',exact:true}).isVisible());
      assert.deepEqual(await roadmap.locator('.pillar-status').allInnerTexts(),['Available now','In development','Future initiative']);
      assert.equal(await roadmap.locator('.pillar-card').count(),3);
      assert.match(await roadmap.locator('#pillar-education').innerText(),/Pashto first, with English subtitles and gradual Urdu expansion/);
      assert.match(await roadmap.locator('#pillar-entrepreneurship').innerText(),/No programmes or enrolment dates are announced/);
      assert.equal(await roadmap.locator('#pillar-education a,#pillar-entrepreneurship a').count(),0);
      const pillarBoxes=await roadmap.locator('.pillar-card').evaluateAll(els=>els.map(e=>({x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,right:e.getBoundingClientRect().right,bottom:e.getBoundingClientRect().bottom})));
      assert.ok(pillarBoxes.every(c=>c.x>=0&&c.right<=width));
      if(width<=740) assert.ok(pillarBoxes.every((c,i)=>i===0||c.y>=pillarBoxes[i-1].bottom));
      else assert.ok(pillarBoxes[1].x>=pillarBoxes[0].right&&pillarBoxes[2].x>=pillarBoxes[1].right);
      const currentServices=roadmap.getByRole('link',{name:'Explore current services',exact:true});
      await currentServices.focus();
      assert.ok((await currentServices.boundingBox()).height>=44);
      assert.notEqual(await currentServices.evaluate(el=>getComputedStyle(el).outlineStyle),'none');
      assert.equal(await currentServices.getAttribute('href'),'services.html');
      const roleSection=page.locator('.about-roles');
      assert.equal(await roleSection.locator('.about-role-card').count(),3);
      assert.equal(await page.getByRole('heading',{name:'What you can expect'}).count(),1);
      assert.equal(await roleSection.locator('img').count(),0);
      const cardBoxes=await roleSection.locator('.about-role-card').evaluateAll(cards=>cards.map(c=>({x:c.getBoundingClientRect().x,y:c.getBoundingClientRect().y,w:c.getBoundingClientRect().width})));
      if(width<=600) assert.ok(cardBoxes.every(c=>Math.abs(c.x-cardBoxes[0].x)<1)&&cardBoxes[2].y>cardBoxes[1].y);
      else assert.ok(cardBoxes.every(c=>Math.abs(c.y-cardBoxes[0].y)<1));
      for (const target of ['account-management','content-creation','social-media-growth']) {
        await page.goto(base+'/about.html');
        const link=roleSection.locator('a[href="services.html#'+target+'"]');
        await link.focus();
        assert.ok((await link.boundingBox()).height>=44);
        assert.notEqual(await link.evaluate(el=>getComputedStyle(el).outlineStyle),'none');
        await page.keyboard.press('Enter');
        await page.waitForURL(base+'/services.html#'+target);
        assert.equal(await page.locator('#'+target).count(),1);
      }
      await page.goto(base+'/about.html');
      assert.deepEqual((await page.evaluate(readableText)).failures,[],'About page contrast at '+width);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
    }
    const noAboutScript=await browser.newPage({javaScriptEnabled:false});
    try {
      await noAboutScript.goto(base+'/about.html');
      assert.equal(await noAboutScript.locator('.about-role-card:visible').count(),3);
      assert.equal(await noAboutScript.locator('.pillar-card:visible').count(),3);
      assert.ok(await noAboutScript.getByRole('heading',{name:'Muhammad Mudassir Shah',exact:true}).isVisible());
      assert.ok(await noAboutScript.getByRole('link',{name:'Explore account management'}).isVisible());
      assert.ok(await noAboutScript.getByRole('link',{name:'Request a Free Consultation',exact:true}).last().isVisible());
    } finally { await noAboutScript.close(); }
    console.log('PASS About mission, role layout and service links, keyboard focus, contrast and no-JS content');

    // Compare approved public prices and package inclusions in a responsive semantic table.
    for (const width of [320,390,768,1280]) {
      await page.setViewportSize({width,height:800});
      await page.goto(base+'/services.html');
      const jump=page.getByRole('link',{name:'Compare monthly plans',exact:true});
      await jump.focus();
      await page.keyboard.press('Enter');
      await page.waitForURL(base+'/services.html#plan-comparison');
      const comparison=page.getByRole('table',{name:'Compare monthly plans'});
      assert.ok(await comparison.isVisible());
      assert.equal(await comparison.getByRole('columnheader').count(),4);
      assert.equal(await comparison.getByRole('rowheader').count(),10);
      assert.equal(await comparison.getByRole('cell').count(),30);
      for (const row of await comparison.locator('tbody tr').all()) {
        const rect=await row.locator('th,td').evaluateAll(cells=>cells.map(el=>({left:el.getBoundingClientRect().left,top:el.getBoundingClientRect().top,right:el.getBoundingClientRect().right})));
        assert.ok(rect.every(r=>r.left>=0&&r.right<=width));
        assert.ok(rect.slice(1).every(r=>Math.abs(r.top-rect[1].top)<1));
        if(width<=680) assert.ok(rect[0].top<rect[1].top);
        else assert.ok(Math.abs(rect[0].top-rect[1].top)<1);
      }
      assert.match(await page.locator('.plan-quote-note').innerText(),/Advertising spend is separate from the package fee/);
      const prices=await page.locator('.tier-price').allInnerTexts();
      assert.deepEqual(prices.map(v=>v.replace(/\s+/g,' ').trim()),['PKR 9,000 / month','PKR 18,000 / month','PKR 30,000 / month']);
      for(const plan of ['Starter','Growth','Premium']){
        const url=new URL(await page.getByRole('link',{name:'Enquire about '+plan,exact:true}).getAttribute('href'));
        assert.equal(url.pathname,'/923270880908');
        assert.match(url.searchParams.get('text'),new RegExp(plan+' plan'));
      }
      assert.deepEqual((await page.evaluate(readableText)).failures,[],'comparison contrast at '+width);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
    }
    const noComparisonScript=await browser.newPage({javaScriptEnabled:false});
    try {
      await noComparisonScript.goto(base+'/services.html');
      assert.equal(await noComparisonScript.getByRole('table',{name:'Compare monthly plans'}).getByRole('cell').count(),30);
      assert.equal(await noComparisonScript.locator('.tier-cta:visible').count(),3);
      assert.equal(await noComparisonScript.locator('.tier-price:visible').count(),3);
    } finally { await noComparisonScript.close(); }
    console.log('PASS service comparison: all package inclusions, responsive rows, keyboard jump, public rates and plan inquiries, contrast and no-JS content');

    // Public standalone catalogue: responsive group cards and keyboard-reachable inquiry links.
    const cataloguePrices=['PKR 3,000 / project','PKR 7,000 / project','PKR 1,800 / project','PKR 1,500 / project','PKR 2,500 / project','PKR 1,000 / project','PKR 700 / project','PKR 6,500 / month','PKR 12,000 / project','PKR 20,000 / project','PKR 30,000 / project'];
    for(const width of [320,390,768,1280]){
      await page.setViewportSize({width,height:800});
      await page.goto(base+'/services.html');
      const jump=page.getByRole('link',{name:'Browse standalone services',exact:true});
      await jump.focus();
      await page.keyboard.press('Enter');
      await page.waitForURL(base+'/services.html#service-catalogue');
      const catalogue=page.locator('.service-catalogue');
      assert.equal(await catalogue.locator('.catalogue-card').count(),11);
      assert.deepEqual((await catalogue.locator('.catalogue-price').allInnerTexts()).map(t=>t.replace(/\s+/g,' ').trim()),cataloguePrices);
      for(const group of await catalogue.locator('.catalogue-grid').all()){
        const cards=await group.locator('.catalogue-card').evaluateAll(els=>els.map(e=>({x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,right:e.getBoundingClientRect().right,bottom:e.getBoundingClientRect().bottom})));
        assert.ok(cards.every(c=>c.x>=0&&c.right<=width));
        if(width<=600) assert.ok(cards.every((c,i)=>i===0||c.y>=cards[i-1].bottom));
        else assert.ok(cards[1].x>=cards[0].right);
      }
      for(const link of await catalogue.locator('.catalogue-inquiry').all()){
        await link.focus();
        assert.ok((await link.boundingBox()).height>=44);
        assert.notEqual(await link.evaluate(el=>getComputedStyle(el).outlineStyle),'none');
        assert.equal(new URL(await link.getAttribute('href')).pathname,'/923270880908');
      }
      assert.deepEqual((await page.evaluate(readableText)).failures,[],'standalone catalogue contrast at '+width);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
    }
    const noCatalogueScript=await browser.newPage({javaScriptEnabled:false});
    try {
      await noCatalogueScript.goto(base+'/services.html');
      assert.equal(await noCatalogueScript.locator('.catalogue-card:visible').count(),11);
      assert.equal(await noCatalogueScript.locator('.catalogue-inquiry:visible').count(),11);
    } finally { await noCatalogueScript.close(); }
    console.log('PASS standalone rates: eleven cards, group layout, links, keyboard focus, contrast and no-JS content');

    // Real loaded media, intact attribution and keyboard-operable sample storyboard.
    for (const width of [320,390,1280]) {
      await page.setViewportSize({width,height:800});
      await page.goto(base+'/portfolio.html');
      assert.equal(await page.locator('.sample-disclosure').count(),2);
      for (const img of await page.locator('.sample-poster img').all()) {
        await img.scrollIntoViewIfNeeded();
        // Firefox can reject decode() while the lazy request is still pending.
        await page.waitForFunction(el=>el.complete && el.naturalWidth>0, await img.elementHandle());
        await img.evaluate(el=>el.decode());
        const data=await img.evaluate(el=>({w:el.naturalWidth,h:el.naturalHeight,ratio:el.width/el.height,loaded:el.complete,src:el.getAttribute('src'),current:el.currentSrc}));
        // naturalWidth/naturalHeight are density-corrected for width-descriptor srcsets.
        // The source test separately validates the actual encoded candidate dimensions.
        const chosen=new URL(data.current).pathname.split('/').pop();
        const original=data.src.split('/').pop();
        assert.ok([original,original.replace('.webp','-420.webp')].includes(chosen),chosen);
        assert.ok(data.loaded && data.w>0 && data.h>0);
        assert.ok(Math.abs(data.w/data.h-.75)<.01,'decoded image aspect ratio');
        assert.ok(Math.abs(data.ratio-.75)<.01);
      }
      const script=page.locator('.sample-script');
      const summary=script.locator('summary');
      assert.equal(await script.getAttribute('open'),null);
      await summary.focus(); await page.keyboard.press('Enter');
      assert.notEqual(await script.getAttribute('open'),null);
      assert.equal(await script.locator('li:visible').count(),3);
      const contrastAudit=await page.evaluate(readableText);
      assert.deepEqual(contrastAudit.failures,[],'portfolio storyboard contrast at '+width);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
      await page.keyboard.press('Space');
      assert.equal(await script.getAttribute('open'),null);
    }
    console.log('PASS portfolio samples: loaded optimized images, visible attribution and accessible storyboard at three widths');
    // Strategy cases remain navigable without scripting, distinct from client results.
    for (const width of [320,390,1280]) {
      await page.setViewportSize({width,height:800});
      await page.goto(base+'/portfolio.html');
      assert.equal(await page.locator('.case-study-card').count(),2);
      for (const theme of ['cafe','skincare']) {
        const link=page.locator('a.case-study-link[href="#'+theme+'-case-study"]');
        await link.focus();
        await page.keyboard.press('Enter');
        await page.waitForURL(base+'/portfolio.html#'+theme+'-case-study');
        const card=page.locator('#'+theme+'-case-study');
        assert.equal(await card.locator('dt').count(),4);
        assert.match(await card.locator('.case-study-status').innerText(),/Not client work/);
        assert.match(await card.locator('.case-study-result').innerText(),/Not launched or measured/);
        assert.ok(await card.evaluate(el=>el.getBoundingClientRect().top>=-2));
        const backlink=card.locator('a[href="#'+theme+'-sample-heading"]');
        await backlink.click();
        await page.waitForURL(base+'/portfolio.html#'+theme+'-sample-heading');
      }
      const contrastAudit=await page.evaluate(readableText);
      assert.deepEqual(contrastAudit.failures,[],'case study contrast at '+width);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
    }
    console.log('PASS case study disclosures, linked creative samples, keyboard navigation and contrast at three widths');


    await page.setViewportSize({width:390,height:844});
    await page.goto(base + '/index.html');
    await page.locator('.nav-toggle').click();
    await page.locator('.mobile-menu .mobile-socials a').last().focus();
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'nav-toggle-btn');
    await page.keyboard.press('Shift+Tab');
    assert.ok(await page.locator('.mobile-menu .mobile-socials a').last().evaluate(el=>document.activeElement===el));
    await page.setViewportSize({width:1280,height:800});
    await page.waitForFunction(() => !document.querySelector('.mobile-menu').classList.contains('open'));
    assert.equal(await page.evaluate(() => document.documentElement.style.overflow), '');
    // Empty production data stays hidden; test records are provided through a
    // browser-only route and are never written into the published homepage.
    const testimonialSection = page.locator('#client-testimonials');
    const testimonialCards = page.locator('#testimonial-list .testimonial-card');
    const fixtureHome = require('node:fs').readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
    const fixtureRoute = base+'/index.html';
    const renderFixture = raw => async route => route.fulfill({
      status:200, contentType:'text/html; charset=utf-8',
      body:fixtureHome.replace('<script type="application/json" id="testimonial-data">[]</script>',
        '<script type="application/json" id="testimonial-data">'+raw+'</script>')
    });
    for (const width of [320,390,1280]) {
      await page.setViewportSize({width,height:800});
      await page.goto(fixtureRoute);
      assert.equal(await testimonialSection.isVisible(), false);
      assert.equal(await testimonialCards.count(),0);
      assert.equal(await page.getByRole('heading',{name:'What our clients say'}).count(),0);
      assert.equal(await testimonialSection.evaluate(el=>el.getBoundingClientRect().height),0);
      const quote = 'TEST ONLY <img src=x onerror=alert(1)> '+ 'longword'.repeat(12);
      const raw = JSON.stringify([
        {approved:false,quote:'UNAPPROVED TEST',attribution:'TEST'},
        {approved:true,quote,attribution:'TEST AUTHOR',context:'TEST SERVICE'},
        {approved:true,quote:'SECOND TEST',attribution:'TEST ANONYMOUS'}
      ]).replace(/</g,'\\u003c');
      const approved = renderFixture(raw);
      await page.route(fixtureRoute,approved);
      try {
        await page.goto(fixtureRoute);
        await testimonialSection.waitFor({state:'visible'});
        assert.equal(await testimonialCards.count(),2);
        assert.equal(await testimonialCards.first().locator('blockquote p').textContent(),quote);
        assert.equal(await testimonialSection.locator('img').count(),0);
        assert.equal(await testimonialSection.getByText('UNAPPROVED TEST').count(),0);
        assert.equal(await testimonialCards.last().locator('figcaption span').count(),0);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
        assert.deepEqual((await page.evaluate(readableText)).failures,[],'testimonial contrast at '+width);
      } finally { await page.unroute(fixtureRoute,approved); }
    }
    for (const raw of ['invalid', '[{"approved":false,"quote":"TEST","attribution":"TEST"}]']) {
      const invalid=renderFixture(raw);
      await page.route(fixtureRoute,invalid);
      try {
        await page.goto(fixtureRoute);
        assert.equal(await testimonialSection.isVisible(),false);
        assert.equal(await testimonialCards.count(),0);
      } finally { await page.unroute(fixtureRoute,invalid); }
    }
    const noTestimonialScript=await browser.newPage({javaScriptEnabled:false});
    try {
      await noTestimonialScript.goto(fixtureRoute);
      assert.equal(await noTestimonialScript.locator('#client-testimonials').isVisible(),false);
    } finally { await noTestimonialScript.close(); }
    console.log('PASS testimonial publication gate: hidden empty, invalid and unapproved states; approved cards, plain text, contrast and no-JS fallback');

    // Verify the actual rendered icons and FAQ state, including at narrow widths.
    for (const width of [320, 390, 1280]) {
      await page.setViewportSize({width, height: 800});
      await page.goto(base + '/index.html');
      assert.equal(await page.locator('.home-service-card .service-card-icon svg').count(), 3);
      assert.equal(await page.locator('.ui-icon-arrow').count(), 9);
      assert.equal(await page.locator('.faq-icon').count(), 6);
      const faq = page.locator('.faq-q').first();
      assert.equal(await faq.locator('.icon-vertical').evaluate(el => getComputedStyle(el).visibility), 'visible');
      await faq.click();
      assert.equal(await faq.locator('.icon-vertical').evaluate(el => getComputedStyle(el).visibility), 'hidden');
      await faq.press('Space');
      assert.equal(await faq.locator('.icon-vertical').evaluate(el => getComputedStyle(el).visibility), 'visible');
      await page.goto(base + '/services.html');
      assert.equal(await page.locator('.service-chip .service-card-icon svg').count(),5);
      assert.ok(await page.locator('.service-card-icon svg').first().evaluate(el => el.getBoundingClientRect().width === 24));
    }
    console.log('PASS icon rendering and FAQ indicators at phone and desktop widths');
    // Test the form's plain-text handoff locally; never open an external WhatsApp window.
    await page.addInitScript(() => { window.open = url => { window.__testHandoff = String(url); return null; }; });
    // Task 23: service context is preselected only from a public, approved identifier.
    for(const name of servicePages){
      const slug=name.slice(8,-5);
      await page.setViewportSize({width:390,height:844});
      await page.goto(base+'/'+name);
      await page.locator('.detail-actions a[href^="contact.html?service="]').click();
      await page.waitForURL(base+'/contact.html?service='+slug+'#inquiry-heading');
      assert.equal(await page.locator('#contact-service').inputValue(),slug);
      assert.equal(await page.locator('#contact-name').inputValue(),'');
      assert.equal(await page.evaluate(()=>window.__testHandoff),undefined);
    }
    await page.goto(base+'/service-website-development.html');
    await page.locator('#nav-toggle-btn').click();
    await page.locator('#mobile-contact-cta').click();
    await page.waitForURL(base+'/contact.html?service=website-development#inquiry-heading');
    assert.equal(await page.locator('#contact-service').inputValue(),'website-development');
    assert.equal(await page.locator('#nav-toggle-btn').getAttribute('aria-expanded'),'false');
    // Same-page mobile consultation link must retain edited form data and service query.
    await page.locator('#contact-name').fill('Test Person');
    await page.locator('#nav-toggle-btn').click();
    await page.locator('#mobile-contact-cta').click();
    assert.equal(await page.locator('#contact-name').inputValue(),'Test Person');
    assert.equal(await page.locator('#contact-service').inputValue(),'website-development');
    await page.setViewportSize({width:1280,height:800});
    await page.goto(base+'/index.html');
    await page.locator('#hero-get-started-btn').click();
    await page.waitForURL(base+'/contact.html#inquiry-heading');
    assert.equal(await page.locator('#contact-service').inputValue(),'');
    for(const query of ['service=unknown','service=%3Cscript%3E','service=website-development&service=branding','service=not-sure']){
      await page.goto(base+'/contact.html?'+query+'#inquiry-heading');
      assert.equal(await page.locator('#contact-service').inputValue(),'');
      assert.equal(await page.evaluate(()=>window.__testHandoff),undefined);
    }
    console.log('PASS nine service-aware consultation routes, mobile CTA, safe query allowlist and generic consultation');
    await page.setViewportSize({width:320,height:700});
    await page.goto(base + '/contact.html');
    await page.locator('#contact-submit-btn').click();
    assert.equal(await page.locator('[aria-invalid="true"]').count(),4);
    assert.equal(await page.evaluate(() => document.activeElement.id),'contact-name');
    assert.equal(await page.evaluate(() => window.__testHandoff),undefined);
    assert.equal(await page.locator('#form-whatsapp-link').getAttribute('href'),null);
    assert.ok(await page.locator('#contact-name-error').isVisible());
    await page.locator('#contact-name').fill('Test Person');
    await page.locator('#contact-business').fill('Example Business');
    await page.locator('#contact-email').fill('bad@email');
    await page.locator('#contact-phone').fill('12');
    await page.locator('#contact-message').fill('Test inquiry & details');
    await page.locator('#contact-submit-btn').click();
    assert.equal(await page.locator('[aria-invalid="true"]').count(),2);
    assert.ok(await page.locator('#contact-email-error').isVisible());
    assert.ok(await page.locator('#contact-phone-error').isVisible());
    assert.equal(await page.evaluate(() => window.__testHandoff),undefined);
    await page.locator('#contact-email').fill('test@example.com');
    await page.locator('#contact-phone').fill('+12025550123');
    await page.locator('#contact-message').fill('Test inquiry & details');
    await page.locator('#contact-service').selectOption('website-development');
    const group = page.getByRole('group', {name:'Select platforms'});
    await group.getByRole('button',{name:'Instagram'}).click();
    await group.getByRole('button',{name:'Facebook'}).click();
    assert.equal(await page.locator('#contact-platform').inputValue(),'Instagram, Facebook');
    await group.getByRole('button',{name:'Not yet on social media'}).click();
    assert.equal(await page.locator('#contact-platform').inputValue(),'Not yet on social media');
    assert.equal(await group.getByRole('button',{name:'Instagram'}).getAttribute('aria-pressed'),'false');
    await group.getByRole('button',{name:'Instagram'}).click();
    assert.equal(await page.locator('#contact-platform').inputValue(),'Instagram');
    assert.equal(await group.getByRole('button',{name:'Not yet on social media'}).getAttribute('aria-pressed'),'false');
    await page.locator('#contact-submit-btn').click();
    const handoff = new URL(await page.evaluate(() => window.__testHandoff));
    assert.equal(handoff.origin, 'https://wa.me');
    assert.equal(handoff.pathname, '/923270880908');
    const message = handoff.searchParams.get('text');
    for (const field of ['Name: Test Person','Business: Example Business','Email: test@example.com','My WhatsApp/Phone: +12025550123','Platforms: Instagram','Service of interest: Website development','Message:\nTest inquiry & details']) assert.ok(message.includes(field), field);
    assert.doesNotMatch(message, /\p{Extended_Pictographic}/u);
    assert.equal(await page.locator('#form-whatsapp-link').getAttribute('href'), handoff.href);
    assert.ok(await page.locator('#form-status').isVisible());
    assert.equal(await page.locator('#contact-message').inputValue(),'Test inquiry & details');
    await page.locator('#contact-service').selectOption('branding');
    assert.equal(await page.locator('#form-whatsapp-link').getAttribute('href'),null);
    assert.equal(await page.locator('#form-status').isVisible(),false);
    await page.locator('#contact-submit-btn').click();
    const editedServiceMessage = new URL(await page.evaluate(() => window.__testHandoff)).searchParams.get('text');
    assert.ok(editedServiceMessage.includes('Service of interest: Logo and branding'));
    assert.ok(!editedServiceMessage.includes('Service of interest: Website development'));
    await page.locator('#contact-message').fill('Edited inquiry');
    assert.equal(await page.locator('#form-whatsapp-link').getAttribute('href'),null);
    assert.equal(await page.locator('#form-status').isVisible(),false);
    // Optional fields can be omitted and the old handoff must be replaced.
    await page.locator('#contact-email').fill('');
    await page.locator('#contact-service').selectOption('');
    await group.getByRole('button',{name:'Instagram'}).click();
    await page.locator('#contact-submit-btn').click();
    const updatedMessage = new URL(await page.evaluate(() => window.__testHandoff)).searchParams.get('text');
    assert.ok(updatedMessage.includes('Message:\nEdited inquiry'));
    assert.ok(!updatedMessage.includes('Email:') && !updatedMessage.includes('Platforms:') && !updatedMessage.includes('Service of interest:'));
    assert.equal(await page.locator('[aria-invalid="true"]').count(),0);
    await page.setViewportSize({width:1280,height:800});
    assert.ok(await page.locator('#contact-submit-btn').isVisible());
    console.log('PASS required/optional validation, exclusive platforms, editable plain-text WhatsApp handoff (no message sent)');
    await page.close();
    const fallback = await browser.newPage({ viewport:{width:320,height:568}, javaScriptEnabled:false });
    // Explicit 404 layout and navigation, including keyboard and no-JS.
    await fallback.goto(base+'/404.html');
    assert.ok(await fallback.getByRole('heading',{name:'Page not found'}).isVisible());
    assert.equal(await fallback.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    await fallback.getByRole('link',{name:'Back to home'}).focus();
    await fallback.keyboard.press('Enter');
    await fallback.waitForURL(base+'/');
    await fallback.goto(base + '/index.html');
    assert.ok(await fallback.locator('.nav-links a').first().isVisible());
    assert.equal(await fallback.locator('.nav-toggle').isVisible(), false);
    await fallback.locator('.nav-links a').filter({hasText:'Services'}).click();
    assert.ok(fallback.url().endsWith('/services.html'));
    await fallback.locator('.nav-links a').filter({hasText:'Roadmap'}).click();
    assert.ok(fallback.url().endsWith('/about.html#business-pillars'));
    await fallback.goto(base + '/contact.html');
    assert.equal(await fallback.locator('#contact-name').isDisabled(),true);
    assert.equal(await fallback.locator('#contact-service').isDisabled(),true);
    assert.equal(await fallback.locator('#contact-submit-btn').isDisabled(),true);
    assert.equal(await fallback.getByRole('link',{name:'Message us on WhatsApp'}).isVisible(),true);
    await fallback.goto(base+'/portfolio.html');
    assert.equal(await fallback.locator('.sample-disclosure:visible').count(),2);
    await fallback.locator('.sample-script summary').click();
    assert.equal(await fallback.locator('.sample-script li:visible').count(),3);
    await fallback.locator('a.case-study-link[href="#cafe-case-study"]').click();
    assert.ok(fallback.url().endsWith('#cafe-case-study'));
    assert.equal(await fallback.locator('#cafe-case-study .case-study-result').isVisible(),true);
    await fallback.close();
    // 200% user text-size preference; this is not a physical-device pinch-zoom test.
    const zoom = await browser.newPage({ viewport:{width:320,height:700}, reducedMotion:'reduce' });
    for (const name of ['404.html', ...pages]) {
      await zoom.goto(base+'/'+name);
      if (name !== '404.html') await zoom.locator('.nav-ready').waitFor();
      await zoom.evaluate(()=>document.documentElement.style.fontSize='200%');
      assert.ok(await zoom.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' at 200% root text size');
    }
    await zoom.close();
    const touch = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
    await touch.goto(base+'/index.html');
    await touch.locator('.nav-toggle').tap();
    await touch.locator('.mobile-menu.open').waitFor();
    await touch.locator('.mobile-menu').getByRole('link',{name:'Services',exact:true}).tap();
    await touch.waitForURL(base+'/services.html');
    await touch.close();
    console.log('PASS keyboard, desktop resize, 404, 200% text-size, touch and no-JavaScript navigation/form fallback');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
