/* Public data only. Never put client records, credentials or secrets in business.json. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const config=require('./business.json');
const ROOT=path.join(__dirname,'..');
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const price=n=>n.toLocaleString('en-US');
const uri=s=>encodeURIComponent(s).replace(/['()]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase());
const replaceOne=(html,pattern,value,label)=>{
  assert.equal([...html.matchAll(new RegExp(pattern.source,pattern.flags.includes('g')?pattern.flags:pattern.flags+'g'))].length,1,label);
  return html.replace(pattern,typeof value==='function'?value:()=>value);
};
function validate(c){
  assert.equal(new URL(c.site).protocol,'https:');
  assert.match(c.whatsapp,/^[1-9]\d{6,14}$/);
  assert.match(c.email,/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  assert.equal(c.tagline.split('. ').length,2);
  assert.equal(c.plans.length,3);
  assert.equal(c.catalogue.length,11);
  assert.equal(c.services.length,9);
  for(const x of [c.catalogue,c.services]) {
    assert.equal(new Set(x.map(a=>a.id)).size,x.length);
    for(const a of x) assert.match(a.id,/^[a-z0-9-]+$/);
  }
  for(const x of [...c.plans,...c.catalogue,{price:c.extraProductUploadPrice}]) assert.ok(Number.isSafeInteger(x.price)&&x.price>0);
  for(const x of c.catalogue) assert.ok(['project','month'].includes(x.unit));
  for(const [host,url] of Object.entries(c.socials)) assert.equal(new URL(url).hostname,host+'.com');
  assert.equal(c.founder.bio.length,3);
}
function inquiry(c,label,n,unit){
  return 'https://wa.me/'+c.whatsapp+'?text='+uri("Hi "+c.name+"! I'm interested in "+label+" (PKR "+price(n)+"/"+unit+").");
}
function renderService(html,c){
  for(const p of c.plans){
    const pattern=new RegExp('<article class="tier-card[^"]*"[^>]*>\\s*<h3 class="tier-name">'+p.label+'<\\/h3>[\\s\\S]*?<\\/article>');
    html=replaceOne(html,pattern,card=>card
      .replace(/<p class="tier-price">PKR [\d,]+ <span>\/ month<\/span><\/p>/,'<p class="tier-price">PKR '+price(p.price)+' <span>/ month</span></p>')
      .replace(/href="https:\/\/wa\.me\/[^"]+"/,'href="'+inquiry(c,'the '+p.label+' plan',p.price,'month')+'"'),p.label+' tier');
  }
  html=replaceOne(html,/<tr role="row"><th role="rowheader" scope="row">Monthly price \(PKR\)<\/th>[\s\S]*?<\/tr>/,'<tr role="row"><th role="rowheader" scope="row">Monthly price (PKR)</th>'+c.plans.map(p=>'<td role="cell">'+price(p.price)+'</td>').join('')+'</tr>','comparison row');
  for(const p of c.catalogue){
    const pattern=new RegExp('<article class="catalogue-card" id="'+p.id+'"[^>]*>[\\s\\S]*?<\\/article>');
    html=replaceOne(html,pattern,card=>card
      .replace(/<h4([^>]*)>[^<]*<\/h4>/,(_,attrs)=>'<h4'+attrs+'>'+escape(p.label)+'</h4>')
      .replace(/<p class="catalogue-price">PKR [\d,]+ <span>\/ \w+<\/span><\/p>/,'<p class="catalogue-price">PKR '+price(p.price)+' <span>/ '+p.unit+'</span></p>')
      .replace(/href="https:\/\/wa\.me\/[^"]+"/,'href="'+inquiry(c,p.label,p.price,p.unit)+'"'),p.id+' catalogue');
  }
  return replaceOne(html,/Extra product uploads: PKR [\d,]+ each\./,'Extra product uploads: PKR '+price(c.extraProductUploadPrice)+' each.','extra product rate');
}
function renderPage(html,page,c){
  html=html.replace(/https:\/\/wa\.me\/\d+/g,'https://wa.me/'+c.whatsapp);
  // Existing social links are all first-party brand profiles, never new destinations.
  for(const [network,url] of Object.entries(c.socials)){
    html=html.replace(new RegExp('https://'+network+'\\.com/[^"\\s<]+','g'),url);
  }
  html=html.replace(/(?:bazupmedia[\w.+-]*@gmail\.com)/g,c.email);
  html=html.replace(/(plans (?:start at|from) PKR )([\d,]+)/g,(_,prefix)=>prefix+price(c.plans[0].price));
  if(page==='index.html'){
    html=html.replace(/"slogan": "[^"]*"/,'"slogan": '+JSON.stringify(c.tagline))
      .replace(/"telephone": "\+\d+"/,'"telephone": "+'+c.whatsapp+'"')
      .replace(/"email": "[^"]*"/,'"email": '+JSON.stringify(c.email))
      .replace(/Monthly social media plans from PKR [\d,]+/,'Monthly social media plans from PKR '+price(c.plans[0].price))
      .replace(/Starter is PKR [\d,]+, Growth is PKR [\d,]+ and Premium is PKR [\d,]+ per month\./,c.plans[0].label+' is PKR '+price(c.plans[0].price)+', '+c.plans[1].label+' is PKR '+price(c.plans[1].price)+' and '+c.plans[2].label+' is PKR '+price(c.plans[2].price)+' per month.');
  }
  if(page==='services.html') html=renderService(html,c);
  if(page==='about.html'){
    html=replaceOne(html,/(<h2 class="section-heading" id="founder-heading">)[^<]*(<\/h2>)/,(_,a,b)=>a+escape(c.founder.name)+b,'founder name');
    html=replaceOne(html,/(<p class="founder-location">)[^<]*(<\/p>)/,(_,a,b)=>a+escape(c.founder.location)+b,'founder location');
    html=replaceOne(html,/<div class="founder-bio">[\s\S]*?<\/div>/,'<div class="founder-bio">\n        <p>'+escape(c.founder.bio[0])+'</p>\n        <p>'+escape(c.founder.bio[1])+'</p>\n        <p class="founder-stage">'+escape(c.founder.bio[2])+'</p>\n      </div>','founder biography');
  }
  if(page==='contact.html'){
    html=replaceOne(html,/(<option value="">Choose a service<\/option>\n)[\s\S]*?(              <option value="not-sure">)/,(_,a,b)=>a+c.services.map(x=>'              <option value="'+x.id+'">'+escape(x.label)+'</option>\n').join('')+b,'service options');
  }
  return html;
}
function sync(mode,root=ROOT,c=config){
  validate(c);assert.ok(['--check','--write'].includes(mode),'Use --check or --write');
  const changes=[];
  for(const page of fs.readdirSync(root).filter(x=>x.endsWith('.html'))){
    const file=path.join(root,page),old=fs.readFileSync(file,'utf8'),next=renderPage(old,page,c);
    if(page!=='404.html'){
      const expected=new URL(page==='index.html'?'':page,c.site).href;
      assert.ok(next.includes('rel="canonical" href="'+expected+'"'),page+' canonical'); 
      assert.match(next,new RegExp('<meta property="og:site_name"\\s+content="'+c.name+'"'),page+' brand metadata');
    }
    if(old!==next)changes.push({file,next});
  }
  const js=path.join(root,'js','main.js'),old=fs.readFileSync(js,'utf8'),next=old.replace(/https:\/\/wa\.me\/\d+/g,'https://wa.me/'+c.whatsapp);
  if(old!==next)changes.push({file:js,next});
  if(mode==='--write') for(const x of changes) fs.writeFileSync(x.file,x.next);
  else assert.deepEqual(changes.map(x=>path.relative(root,x.file)),[],'Public configuration drift; run --write and review');
  return changes.length;
}
if(require.main===module){sync(process.argv[2]);console.log('Verified public business data, 3 plans, 11 catalogue prices, 9 service choices, metadata and contact destinations.');}
module.exports={validate,renderPage,sync,inquiry,config};
