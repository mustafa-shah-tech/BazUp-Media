const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const pages = fs.readdirSync(path.join(__dirname,'..')).filter(p=>p.endsWith('.html')&&p!=='404.html');
const home = read('index.html');
const services = read('services.html');
const js = read('js/main.js');
const css = read('css/style.css');

test('all canonical pages use decorative, non-focusable inline icons with accessible surrounding names', () => {
  for (const file of [...pages, '404.html']) {
    const source = read(file);
    const icons = [...source.matchAll(/<svg\b[^>]*>/g)].map(m=>m[0]);
    if (file !== '404.html') assert.ok(icons.length >= 10, file);
    for (const icon of icons) {
      assert.match(icon, /aria-hidden="true"/, file);
      assert.match(icon, /focusable="false"/, file);
      assert.match(icon, /viewBox="0 0 24 24"/, file);
    }
    const visibleSource = source.replace(/<!--[\s\S]*?-->/g, '').replace(/[©®™]/g, '');
    assert.doesNotMatch(visibleSource, /\p{Extended_Pictographic}|\uFE0F/gu, file);
  }
});

test('all eight service icons, nine action arrows and six FAQ indicators share a consistent SVG system', () => {
  assert.equal((home.match(/class="home-service-icon service-card-icon"/g)||[]).length,3);
  assert.equal((services.match(/class="service-card-icon"/g)||[]).length,5);
  assert.equal((home.match(/class="ui-icon ui-icon-arrow"/g)||[]).length,9);
  assert.equal((home.match(/class="ui-icon faq-icon"/g)||[]).length,6);
  assert.equal((home.match(/class="icon-vertical"/g)||[]).length,6);
  const lineIcons = [...(home+services).matchAll(/<svg class="ui-icon[^"]*"[^>]*>/g)].map(m=>m[0]);
  assert.equal(lineIcons.length,23);
  for (const icon of lineIcons) {
    assert.match(icon, /fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/);
  }
  assert.doesNotMatch(home, /↗|<span class="faq-icon"[^>]*>\+<\/span>/);
  assert.match(css, /details\[open\] \.faq-icon \.icon-vertical\s*\{\s*visibility: hidden/);
});

test('the outgoing WhatsApp inquiry has plain-text field labels with the same destination and encoding', () => {
  const section = js.slice(js.indexOf('var text ='),js.indexOf('var waUrl ='));
  assert.doesNotMatch(section, /\\uD[89AB][0-9A-F]{2}\\uD[CDEF][0-9A-F]{2}/i);
  for (const label of ['Name:', 'Business:', 'Email:', 'My WhatsApp/Phone:', 'Platforms:', 'Message:']) {
    assert.ok(section.includes(label));
  }
  assert.match(js, /'https:\/\/wa\.me\/923270880908\?text=' \+ encodeURIComponent\(text\)/);
});
