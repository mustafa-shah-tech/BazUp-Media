const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = f => fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html = read('contact.html');
const js = read('js/main.js');
const css = read('css/pages.css');
const form = html.match(/<form id="contact-form"[\s\S]*?<\/form>/)[0];

test('contact form preserves the required and optional fields, semantic groups and error associations', () => {
  assert.match(form, /aria-labelledby="inquiry-heading"/);
  assert.equal((form.match(/<fieldset[^>]+data-contact-fields disabled>/g)||[]).length,2);
  assert.match(form, /<legend>Your details<\/legend>/);
  assert.match(form, /<legend>Your goals<\/legend>/);
  const controls = [...form.matchAll(/<(input|textarea)\b[^>]*>/g)].map(m=>m[0]);
  assert.equal(controls.length,6);
  for (const name of ['name','business','phone','message','email']) {
    const tag=controls.find(c=>c.includes('name="'+name+'"'));
    assert.ok(tag);
    assert.equal(/\srequired(?:\s|>)/.test(tag),name!=='email');
    assert.ok(form.includes('for="contact-'+name+'"'));
    assert.ok(tag.includes('contact-'+name+'-error'));
    assert.ok(form.includes('id="contact-'+name+'-error" hidden'));
  }
  assert.ok(controls.some(c=>c.includes('type="hidden"')&&c.includes('name="platforms"')));
  assert.match(form, /<select id="contact-service" name="service" aria-describedby="contact-service-hint" disabled>/);
  assert.match(form, /<label for="contact-service">Service of interest/);
  assert.match(form, /<button type="submit" disabled/);
  assert.match(form, /<noscript>[\s\S]*?direct WhatsApp link/);
  assert.match(form, /href="https:\/\/wa\.me\/923270880908"/);
  assert.match(form, /aria-describedby="contact-phone-hint contact-phone-error"/);
});
test('platform toggles support multi-select and an exclusive not-yet option', () => {
  const callbacks = {};
  const hidden = {value:''};
  function chip(value) {
    const classes = new Set(), attrs = new Map([['aria-pressed','false']]);
    return {dataset:{value},classList:{
      contains(x){return classes.has(x)},
      remove(x){classes.delete(x)},
      toggle(x,force){if(force) classes.add(x);else classes.delete(x)}
    },setAttribute(k,v){attrs.set(k,v)},getAttribute(k){return attrs.get(k)},closest(){return this}};
  }
  const items = ['Instagram','Facebook','TikTok','LinkedIn','Not yet on social media'].map(chip);
  const container = {querySelectorAll(sel){return sel==='.pchip.selected'?items.filter(c=>c.classList.contains('selected')):items},addEventListener(type,f){callbacks[type]=f}};
  const document = {querySelector:()=>null,querySelectorAll:()=>[],getElementById(id){return id==='platform-chips'?container:id==='contact-platform'?hidden:null},addEventListener(type,f){callbacks[type]=f}};
  vm.runInNewContext(js,{document,window:{location:{pathname:'/contact.html'}}});
  callbacks.DOMContentLoaded();
  const click=i=>callbacks.click({target:items[i]});
  click(0);click(1);
  assert.equal(hidden.value,'Instagram, Facebook');
  click(4);
  assert.equal(hidden.value,'Not yet on social media');
  assert.equal(items[0].getAttribute('aria-pressed'),'false');
  assert.equal(items[1].getAttribute('aria-pressed'),'false');
  click(2);
  assert.equal(hidden.value,'TikTok');
  assert.equal(items[4].getAttribute('aria-pressed'),'false');
  click(2);
  assert.equal(hidden.value,'');
});
test('handoff remains transparent and the form styling has visible focus and touch targets', () => {
  assert.match(form,/entered details will be included in a message opened in WhatsApp/);
  assert.match(form,/href="privacy.html"/);
  assert.match(form,/Your message is ready, but has not been sent\./);
  assert.match(js,/\$\$\('\[data-contact-fields\]', form\)\.forEach/);
  assert.match(js,/window\.open\(waUrl, '_blank', 'noopener,noreferrer'\)/);
  assert.match(css,/\.form-submit\s*\{[^}]*min-height: 54px/);
  assert.match(css,/\.form-group textarea:focus-visible\s*\{[^}]*outline: 2px solid/);
  assert.match(css,/\.pchip\[aria-pressed="true"\]::after/);
});
