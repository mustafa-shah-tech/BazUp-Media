const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {audit}=require('../scripts/check-site.cjs');
test('all 19 public and utility HTML pages pass local reference and syntax validation',()=>{
  const r=audit();assert.equal(r.pages,19);assert.ok(r.links>=600);
});
test('audit rejects missing local files, missing anchors and duplicate IDs',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bazup-links-'));
  try{
    const file=path.join(dir,'index.html');
    fs.writeFileSync(file,'<a href="missing.html">test</a>');assert.throws(()=>audit(dir),/missing local link/);
    fs.writeFileSync(file,'<a href="#missing">test</a>');assert.throws(()=>audit(dir),/missing anchor/);
    fs.writeFileSync(file,'<p id="x">One</p><p id="x">Two</p>');assert.throws(()=>audit(dir),/Duplicate HTML ID/);
    fs.writeFileSync(file,'<a href="#x">test</a><p id="x">Target</p>');assert.equal(audit(dir).links,1);
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
