/* Deterministic offline checks for local HTML targets, anchors and JS syntax. */
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const root=path.join(__dirname,'..');
const ignored=new Set(['node_modules','scripts','tests','docs']);
const walk=(dir)=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{
  const file=path.join(dir,e.name);
  return e.name.startsWith('.')||ignored.has(e.name)?[]:e.isDirectory()?walk(file):e.isFile()?[file]:[];
});
function audit(dir=root){
  const files=walk(dir);
  const htmlFiles=files.filter(f=>f.endsWith('.html'));
  const source=new Map(htmlFiles.map(f=>[f,fs.readFileSync(f,'utf8')]));
  let count=0;
  for(const [file,html] of source){
    const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length,'Duplicate HTML ID in '+path.relative(dir,file));
    // Scope to actual HTML tags; ignore data attributes, script text and SVG references.
    for(const match of html.matchAll(/<(?:a|link|img|script|source)\b[^>]*?\s(?:href|src)="([^"]+)"[^>]*>/gi)){
      const raw=match[1];
      if(/^(?:https?:|mailto:|tel:|data:|\/\/)/i.test(raw)) continue;
      assert.doesNotMatch(raw,/^\s*javascript:/i,'Unsafe link '+raw);
      const route=path.relative(dir,file).split(path.sep).join('/');
      const url=new URL(raw.replaceAll('&amp;','&'),'https://local.invalid/'+route);
      let target=path.resolve(dir,'.'+decodeURIComponent(url.pathname));
      if(fs.existsSync(target)&&fs.statSync(target).isDirectory())target=path.join(target,'index.html');
      assert.ok(target.startsWith(dir+path.sep)&&fs.existsSync(target)&&fs.statSync(target).isFile(),route+' missing local link: '+raw);
      if(url.hash&&target.endsWith('.html')){
        const targetHtml=source.get(target)||fs.readFileSync(target,'utf8');
        assert.ok([...targetHtml.matchAll(/\sid="([^"]+)"/g)].some(m=>m[1]===decodeURIComponent(url.hash.slice(1))),route+' missing anchor: '+raw);
      }
      count++;
    }
  }
  for(const f of files.filter(f=>f.endsWith('.js'))){
    const r=spawnSync(process.execPath,['--check',f],{encoding:'utf8'});
    assert.equal(r.status,0,path.relative(dir,f)+': '+r.stderr);
  }
  return {pages:htmlFiles.length,links:count};
}
if(require.main===module){const r=audit();console.log('Verified '+r.pages+' HTML pages and '+r.links+' local links/assets/anchors; browser JavaScript syntax passed.');}
module.exports={audit};
