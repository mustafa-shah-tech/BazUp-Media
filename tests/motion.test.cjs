const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const script = readFileSync(path.join(root, 'js/main.js'), 'utf8');
const css = readFileSync(path.join(root, 'css/style.css'), 'utf8');

function createHarness({ reduced = false, supportsObserver = true, supportsMedia = true, count = 3 } = {}) {
  let boot;
  let observer;
  let change;
  let query = '';
  const elements = Array.from({ length: count }, () => {
    const names = new Set();
    return {
      classList: {
        add(name) { names.add(name); },
        remove(name) { names.delete(name); },
        contains(name) { return names.has(name); }
      }
    };
  });
  const media = {
    matches: reduced,
    addEventListener(name, listener) {
      if (name === 'change') change = listener;
    }
  };
  const window = {
    location: { pathname: '/index.html' },
    ...(supportsMedia ? { matchMedia: () => media } : {})
  };
  if (supportsObserver) window.IntersectionObserver = class {
    constructor(callback, options) {
      this.callback = callback;
      this.options = options;
      this.observed = new Set();
      this.unobserved = [];
      this.disconnected = 0;
      observer = this;
    }
    observe(el) { this.observed.add(el); }
    unobserve(el) { this.observed.delete(el); this.unobserved.push(el); }
    disconnect() { this.observed.clear(); this.disconnected++; }
    fire(el, isIntersecting) { this.callback([{ target: el, isIntersecting }]); }
  };
  const document = {
    querySelector: () => null,
    getElementById: () => null,
    querySelectorAll(selector) {
      if (selector.includes('.home-hero-copy')) {
        query = selector;
        return elements;
      }
      return [];
    },
    addEventListener(name, listener) { if (name === 'DOMContentLoaded') boot = listener; }
  };
  vm.runInNewContext(script, { window, document });
  boot();
  return {
    elements, observer, query,
    setReduced(value) { media.matches = value; change?.({ matches: value }); }
  };
}

test('motion is progressively enhanced: no observer, no media query, no targets', () => {
  for (const options of [{ supportsObserver: false }, { supportsMedia: false }, { count: 0 }]) {
    const h = createHarness(options);
    assert.equal(h.observer, undefined);
    assert.ok(h.elements.every(el => !el.classList.contains('motion-enter')));
  }
});
test('reduced motion at boot never schedules entrance motion', () => {
  const h = createHarness({ reduced: true });
  assert.equal(h.observer, undefined);
  assert.ok(h.elements.every(el => !el.classList.contains('motion-enter')));
});
test('only intersecting targets animate, each once, then observer disconnects', () => {
  const h = createHarness();
  assert.equal(h.observer.observed.size, 3);
  assert.ok(h.query.includes('.home-service-card'));
  assert.ok(h.query.includes('.contact-form'));
  assert.ok(h.query.includes('.tier-card'));
  assert.ok(h.elements.every(el => !el.classList.contains('motion-enter')));
  const [first, second, third] = h.elements;
  h.observer.fire(first, false);
  assert.equal(first.classList.contains('motion-enter'), false);
  h.observer.fire(first, true);
  assert.equal(first.classList.contains('motion-enter'), true);
  assert.equal(h.observer.observed.has(first), false);
  h.observer.fire(first, true);
  assert.equal(h.observer.unobserved.length, 1);
  h.observer.fire(second, true);
  h.observer.fire(third, true);
  assert.ok(h.elements.every(el => el.classList.contains('motion-enter')));
  assert.equal(h.observer.disconnected, 1);
});
test('switching reduced motion on stops future reveals and clears active classes', () => {
  const h = createHarness();
  h.observer.fire(h.elements[0], true);
  h.setReduced(true);
  assert.equal(h.observer.disconnected, 1);
  assert.ok(h.elements.every(el => !el.classList.contains('motion-enter')));
  h.observer.fire(h.elements[1], true);
  assert.equal(h.elements[1].classList.contains('motion-enter'), false);
  h.setReduced(false);
  h.observer.fire(h.elements[2], true);
  assert.equal(h.elements[2].classList.contains('motion-enter'), false);
});
test('no hidden baseline or looping WhatsApp animation; focused content is stable', () => {
  assert.doesNotMatch(script, /document\.createElement\('style'\)/);
  assert.doesNotMatch(css, /wa-pulse/);
  assert.match(css, /\.motion-enter:focus-within\s*\{\s*animation:\s*none/);
  assert.match(css, /@keyframes bazup-enter\s*\{\s*from \{ opacity: \.82/);
  assert.match(css, /@keyframes bazup-hero-enter\s*\{\s*from \{ translate:/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?animation:\s*none\s*!important/);
  assert.match(css, /@media \(hover: none\)/);
});
