// Controlled repeat-navigation comparison: real site files, identical local
// server and Chromium settings, only the asset Cache-Control header changes.
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const config=JSON.parse(fs.readFileSync(path.join(root,'vercel.json'),'utf8'));
const rules=config.headers.filter(rule=>rule.headers.some(h=>h.key==='Cache-Control')).map(rule=>[rule.source.replace(':path*',''),rule.headers.find(h=>h.key==='Cache-Control').value]);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.ico':'image/x-icon'};
const baseline='public, max-age=0, must-revalidate';
async function benchmark(browser,viewport,deviceScaleFactor,optimized){
  const hits=new Map(), records=new Map();
  const server=http.createServer((req,res)=>{
    try {
      const pathname=new URL(req.url,'http://localhost').pathname;
      const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
      if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()) {res.writeHead(404);res.end();return;}
      const rule=rules.find(([prefix])=>pathname.startsWith(prefix));
      let record=records.get(file);
      if(!record){
        const data=fs.readFileSync(file);
        record={data,etag:'"'+crypto.createHash('sha256').update(data).digest('hex')+'"'};
        records.set(file,record);
      }
      const headers={'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':optimized&&rule?rule[1]:baseline,ETag:record.etag};
      const status=req.headers['if-none-match']===record.etag?304:200;
      if(rule){
        const stat=hits.get(pathname)||{requests:0,bodyBytes:0,revalidations:0};
        stat.requests++;if(status===304)stat.revalidations++;else stat.bodyBytes+=record.data.length;
        hits.set(pathname,stat);
      }
      res.writeHead(status,headers);res.end(status===304?undefined:record.data);
    } catch {res.writeHead(500);res.end();}
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  const origin='http://127.0.0.1:'+server.address().port;
  const context=await browser.newContext({viewport,deviceScaleFactor,reducedMotion:'reduce'});
  const page=await context.newPage();
  try{
    for(const route of ['/','/services.html','/portfolio.html','/']){
      await page.goto(origin+route,{waitUntil:'load'});
      // Native lazy-loading timing varies across runners. Explicitly load and
      // decode all page images in this test only, so both runs transfer the
      // same asset set independently of scroll and scheduler timing.
      await page.evaluate(async()=>{
        const images=[...document.images];
        for(const image of images) image.loading='eager';
        await Promise.all(images.map(image=>image.decode()));
        await document.fonts.ready;
      });
      await page.locator('.nav-ready').waitFor();
    }
    const totals=[...hits.values()].reduce((acc,x)=>({requests:acc.requests+x.requests,bodyBytes:acc.bodyBytes+x.bodyBytes,revalidations:acc.revalidations+x.revalidations}),{requests:0,bodyBytes:0,revalidations:0});
    return {totals,assetPaths:[...hits.keys()].sort(),common:[...hits.entries()].filter(([p])=>p.includes('/fonts/')||p.includes('/brand-tile.svg')).map(([p,x])=>({path:p,...x}))};
  }finally{
    await context.close();
    await new Promise(resolve=>server.close(resolve));
  }
}
async function verifyCachePerformance(browser){
  for(const {viewport,deviceScaleFactor} of [{viewport:{width:390,height:844},deviceScaleFactor:2},{viewport:{width:1280,height:800},deviceScaleFactor:1}]){
    const before=await benchmark(browser,viewport,deviceScaleFactor,false);
    const after=await benchmark(browser,viewport,deviceScaleFactor,true);
    console.log('Cache benchmark '+viewport.width+'px '+JSON.stringify({before,after}));
    assert.deepEqual(after.assetPaths,before.assetPaths,'same asset workload in both runs');
    assert.ok(before.totals.requests>after.totals.requests,'repeat-navigation asset network requests must decrease');
    assert.ok(after.totals.bodyBytes<=before.totals.bodyBytes,'asset bytes must not increase');
    for(const asset of after.common)assert.equal(asset.requests,1,asset.path+' reused within cache window');
    assert.ok(after.common.some(asset=>asset.path.endsWith('inter-latin.woff2')));
    assert.ok(after.common.some(asset=>asset.path.endsWith('plus-jakarta-sans-latin.woff2')));
    console.log('PASS cache repeat-navigation '+viewport.width+'px '+JSON.stringify({before:before.totals,after:after.totals,common:after.common}));
  }
}
module.exports={verifyCachePerformance};
