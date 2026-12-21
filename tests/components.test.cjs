const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {loadPartials,pages,render,sync,variables}=require('../scripts/components.cjs');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'about.html'),'utf8');
test('all fifteen committed public pages match canonical shared components',()=>assert.equal(sync('--check'),15));
test('render is deterministic, leaves page-specific content and metadata intact',()=>{
  for(const page of pages()) {
    const original=fs.readFileSync(path.join(root,page),'utf8');
    assert.equal(render(original,page,loadPartials()),original,page);
  }
});
test('consultation target is page-specific and retains the service query',()=>{
  assert.equal(variables('contact.html').consultationHref,'#inquiry-heading');
  assert.equal(variables('index.html').consultationHref,'contact.html#inquiry-heading');
  assert.equal(variables('service-website-development.html').consultationHref,'contact.html?service=website-development#inquiry-heading');
});
test('shared component changes can be regenerated; missing or duplicate boundaries fail closed',()=>{
  const partials=loadPartials();
  partials.footer=partials.footer.replace('Get In Touch','Contact us');
  assert.match(render(html,'about.html',partials),/<h4>Contact us<\/h4>/);
  assert.throws(()=>render(html.replace(/<footer role="contentinfo">[\s\S]*?<\/footer>/,''),'about.html',partials),/exactly one footer/);
  assert.throws(()=>render(html+partials.nav,'about.html',partials),/exactly one nav/);
});
test('unknown template variables fail instead of leaking placeholders to public pages',()=>{
  const partials=loadPartials();
  partials.nav+='{{unknownVariable}}';
  assert.throws(()=>render(html,'about.html',partials),/Unknown component variable/);
});
