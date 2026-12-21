/* Exercise the exact staged policy in a loopback browser; no real messages sent. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const headers=Object.fromEntries(require('../vercel.json').headers.find(r=>r.source==='/(.*)').headers.map(h=>[h.key,h.value]));
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.webp':'image/webp','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/__probe'){
    res.writeHead(200,{...headers,'Content-Type':'text/html'});
    return res.end('<!doctype html><p>Probe</p><script>window.inlineWasExecuted=true</script><script src="/__probe.js"></script>');
  }
  if(url.pathname==='/__probe.js'){
    res.writeHead(200,{...headers,'Content-Type':'text/javascript'});return res.end('window.sameOriginExecuted=true');
  }
  if(url.pathname==='/__frame'){
    res.writeHead(200,{'Content-Type':'text/html'});return res.end('<iframe src="/index.html"></iframe>');
  }
  let name=url.pathname==='/'?'/index.html':url.pathname;
  if(name.endsWith('/'))name+='index.html';
  const file=path.resolve(root,'.'+name);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404,headers);return res.end();}
  res.writeHead(200,{...headers,'Content-Type':mime[path.extname(file)]||'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});
(async()=>{
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
  const base='http://127.0.0.1:'+server.address().port;
  let browser;
  try{
    browser=await chromium.launch();
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    await page.addInitScript(()=>{
      window.violations=[];
      document.addEventListener('securitypolicyviolation',e=>window.violations.push(e.effectiveDirective));
      window.open=url=>{window.handoff=url;};
      window.print=()=>{window.printInvoked=true;};
    });
    for(const route of ['index.html','contact.html','services.html','portfolio.html','about.html','privacy.html','service-branding.html','404.html','brand-kit/index.html','brand-kit/templates/stationery.html','brand-kit/templates/social-post.html']){
      const response=await page.goto(base+'/'+route,{waitUntil:'load'});
      assert.equal(response.status(),200,route);
      await page.evaluate(async()=>{await document.fonts.ready;for(const img of document.images){img.loading='eager';await img.decode();}});
      assert.deepEqual(await page.evaluate(()=>window.violations),[],route+' CSP violations');
      if(route==='index.html'){
        await page.locator('.nav-toggle').click();await page.locator('.mobile-menu.open').waitFor();
        await page.keyboard.press('Escape');
      }
      if(route==='contact.html'){
        await page.locator('#contact-submit-btn').click();
        assert.equal(await page.locator('[aria-invalid="true"]').count(),4);
        await page.locator('#contact-name').fill('Synthetic Example');
        await page.locator('#contact-business').fill('Synthetic Business');
        await page.locator('#contact-phone').fill('+12025550123');
        await page.locator('#contact-message').fill('Synthetic test, no message sent');
        await page.locator('#contact-submit-btn').click();
        assert.match(await page.evaluate(()=>window.handoff),/^https:\/\/wa\.me\//);
      }
      if(route.endsWith('stationery.html')){
        await page.getByRole('button',{name:'Print stationery'}).click();
        assert.equal(await page.evaluate(()=>window.printInvoked),true);
      }
      assert.deepEqual(await page.evaluate(()=>window.violations),[],route+' after interaction');
    }
    await page.goto(base+'/__probe');
    assert.equal(await page.evaluate(()=>window.inlineWasExecuted),undefined);
    assert.equal(await page.evaluate(()=>window.sameOriginExecuted),true);
    await page.waitForFunction(()=>window.violations.includes('script-src-elem'));
    await page.goto(base+'/__frame');
    assert.ok(!page.frames().some(f=>f!==page.mainFrame()&&f.url()===base+'/index.html'),'framing is denied');
    console.log('PASS staged headers: 11 routes, local assets, mobile navigation, synthetic inquiry, stationery printing, blocked inline script and framing');
  }finally{
    if(browser)await browser.close();
    await new Promise(resolve=>server.close(resolve));
  }
})().catch(e=>{console.error(e);process.exitCode=1});
