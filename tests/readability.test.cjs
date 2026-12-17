const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const css = fs.readFileSync(path.join(__dirname,'../css/style.css'),'utf8');
const token = name => css.match(new RegExp('--'+name+':\\s*(#[a-f0-9]{6})','i'))[1];
const lum = hex => hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255)
  .map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
  .reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);
const contrast = (a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
test('brand text, secondary text and dark surfaces meet 4.5:1',()=>{
  for(const bg of [token('bg'),'#ffffff','#f5edcc']) {
    for(const fg of [token('navy'),token('navy-60'),token('gold-dark')]) assert.ok(contrast(fg,bg)>=4.5,fg+' on '+bg);
  }
  for(const fg of [token('bg'),token('dark-muted'),token('gold')]) assert.ok(contrast(fg,token('navy'))>=4.5);
  assert.ok(contrast(token('navy'),token('gold'))>=4.5);
  assert.ok(contrast(token('navy'),token('gold-hover'))>=4.5);
});
test('interactive control borders and WhatsApp foreground are distinguishable',()=>{
  for(const bg of [token('bg'),'#ffffff','#fffdf9']) assert.ok(contrast(token('control-border'),bg)>=3);
  for(const bg of [token('whatsapp-green'),token('whatsapp-hover')]) assert.ok(contrast('#ffffff',bg)>=4.5);
});
test('root font follows browser preferences and shared type and spacing use relative tokens',()=>{
  assert.match(css,/html\s*\{[^}]*font-size: 100%/);
  assert.match(css,/--text-body:\s*1rem/);
  assert.match(css,/--text-small:\s*\.875rem/);
  assert.match(css,/--space-4:\s*1rem/);
  assert.match(css,/body\s*\{[^}]*font-size: var\(--text-body\)/);
});
