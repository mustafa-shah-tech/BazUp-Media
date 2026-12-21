/* Author shared static markup once; publish ordinary HTML with no runtime template library. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const ROOT = path.join(__dirname, '..');
const business = require('./business.json');
const patterns = {
  nav: /<nav class="nav"[^>]*>[\s\S]*?<\/nav>/g,
  'mobile-menu': /<div class="mobile-menu"[^>]*>[\s\S]*?^<\/div>/gm,
  footer: /<footer role="contentinfo">[\s\S]*?<\/footer>/g,
  whatsapp: /<a [^>]*class="wa-float"[^>]*>[\s\S]*?<\/a>/g,
  icons: /  <link rel="icon" type="image\/png"[\s\S]*?<link rel="apple-touch-icon"[^>]* \/>/g,
  fonts: /  <link rel="preload" href="assets\/fonts\/plus-jakarta-sans-latin\.woff2"[\s\S]*?inter-latin\.woff2[^>]* \/>/g
};
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function variables(page) {
  const home = page === 'index.html';
  return {
    whatsapp: business.whatsapp,
    email: business.email,
    ...business.socials,
    brandName: business.name,
    taglineFirst: business.tagline.split('. ')[0]+'.',
    taglineSecond: business.tagline.split('. ')[1],
    consultationHref: page === 'contact.html' ? '#inquiry-heading' :
      page.startsWith('service-') ? 'contact.html?service='+encodeURIComponent(page.slice(8,-5))+'#inquiry-heading' : 'contact.html#inquiry-heading',
    footerSocialPrefix: home ? 'Follow '+business.name+' on ' : '',
    whatsappLabel: home ? 'Chat with '+business.name+' on WhatsApp' : 'Chat on WhatsApp'
  };
}
function render(html, page, partials) {
  const values = variables(page);
  for (const [name, pattern] of Object.entries(patterns)) {
    const matches = [...html.matchAll(pattern)];
    assert.equal(matches.length, 1, page+' must have exactly one '+name+' component');
    const rendered = partials[name].replace(/\{\{(\w+)\}\}/g, (_,key)=>{
      assert.ok(Object.hasOwn(values,key), 'Unknown component variable: '+key);
      return escape(values[key]);
    });
    html = html.replace(pattern, ()=>rendered);
  }
  return html;
}
function loadPartials(root=ROOT) {
  return Object.fromEntries(Object.keys(patterns).map(name=>[name,fs.readFileSync(path.join(root,'scripts','partials',name+'.fragment'),'utf8').trimEnd()]));
}
function pages(root=ROOT) { return fs.readdirSync(root).filter(name=>name.endsWith('.html')&&name!=='404.html').sort(); }
function sync(mode,root=ROOT) {
  assert.ok(['--check','--write'].includes(mode),'Use --check or --write');
  const partials=loadPartials(root);
  // Render every page first to avoid writing anything if an authoring invariant fails.
  const results=pages(root).map(page=>{
    const file=path.join(root,page),original=fs.readFileSync(file,'utf8');
    return {page,file,original,next:render(original,page,partials)};
  });
  const stale=results.filter(x=>x.original!==x.next);
  if(mode==='--write') for(const x of stale) fs.writeFileSync(x.file,x.next);
  else assert.deepEqual(stale.map(x=>x.page),[],'Shared components have drifted; run --write and review the diff');
  return results.length;
}
if(require.main===module) console.log('Verified '+sync(process.argv[2])+' static pages.');
module.exports={loadPartials,pages,render,sync,variables};
