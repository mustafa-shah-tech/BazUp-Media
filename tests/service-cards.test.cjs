const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const home = read('index.html');
const services = read('services.html');
const css = read('css/style.css');
const cards = (html, className) => [...html.matchAll(new RegExp('<article class="' + className + '[^"]*"[^>]*>([\\s\\S]*?)</article>', 'g'))];

test('all eight cards use native closed disclosures, distinct labels and meaningful details', () => {
  const homeCards = cards(home, 'home-service-card');
  const coreCards = cards(services, 'service-chip');
  assert.equal(homeCards.length, 3);
  assert.equal(coreCards.length, 5);
  const labels = new Set();
  for (const [, card] of [...homeCards, ...coreCards]) {
    assert.match(card, /<h3>[^<]+<\/h3>/);
    const disclosure = card.match(/<details class="service-details">\s*<summary>([^<]+)<span class="service-toggle-icon" aria-hidden="true"><\/span><\/summary>([\s\S]*?)<\/details>/);
    assert.ok(disclosure, 'native disclosure with summary first');
    const label = disclosure[1].trim();
    assert.ok(label && !labels.has(label), 'unique accessible label');
    labels.add(label);
    assert.ok((disclosure[2].match(/<li>[^<]+<\/li>/g) || []).length >= 2);
    assert.doesNotMatch(disclosure[0], /\s(?:hidden|inert|role="button")\b|onclick=/);
  }
});

test('homepage service links land on unique matching services', () => {
  const anchors = ['content-creation', 'social-media-growth', 'account-management'];
  cards(home, 'home-service-card').forEach(([, card], i) => {
    assert.ok(card.includes('href="services.html#' + anchors[i] + '"'));
    assert.equal(services.split('id="' + anchors[i] + '"').length, 2);
  });
  assert.match(home, /href="services.html#plan-comparison">Compare our monthly plans/);
});

test('all three existing plan inquiries still point to their intended WhatsApp plan', () => {
  for (const plan of ['Starter', 'Growth', 'Premium']) {
    const link = services.match(new RegExp('<a href="(https://wa\\.me/[^"]+)"[^>]+id="' + plan.toLowerCase() + '-plan-btn"'));
    assert.ok(link);
    const url = new URL(link[1]);
    assert.equal(url.pathname, '/923270880908');
    assert.ok(url.searchParams.get('text').includes(plan + ' plan'));
  }
});

test('disclosures have touch-size targets, visible keyboard focus and open-state feedback', () => {
  assert.match(css, /\.service-details summary\s*\{[^}]*min-height:\s*48px/);
  assert.match(css, /\.service-details summary:focus-visible\s*\{[^}]*outline:\s*3px solid/);
  assert.match(css, /\.service-details\[open\] \.service-toggle-icon/);
  assert.match(css, /\.service-chip\s*\{\s*scroll-margin-top:\s*100px/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*transition: none !important/);
});
