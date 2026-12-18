const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const script = readFileSync(path.join(root, 'js/main.js'), 'utf8');
const css = readFileSync(path.join(root, 'css/style.css'), 'utf8');

function harness({ mobile = true, matchMedia = true, pathname = "/", clean = false } = {}) {
  let document;
  let frame;
  function events(obj) {
    const listeners = new Map();
    obj.addEventListener = (name, callback) => {
      if (!listeners.has(name)) listeners.set(name, []);
      listeners.get(name).push(callback);
    };
    obj.emit = (name, data = {}) => (listeners.get(name) || []).forEach(fn => fn(data));
    return obj;
  }
  function element(name, attrs = {}) {
    const classes = new Set();
    const attributes = new Map(Object.entries(attrs));
    return events({
      name, inert: false, scrollTop: 100, children: [],
      classList: {
        add: x => classes.add(x), remove: x => classes.delete(x), contains: x => classes.has(x),
        toggle(x, force) { if (force) classes.add(x); else classes.delete(x); return force; }
      },
      getAttribute: x => attributes.get(x) ?? null,
      setAttribute: (x, v) => attributes.set(x, v),
      removeAttribute: x => attributes.delete(x),
      contains(el) { return this === el || this.children.includes(el); },
      focus() { document.activeElement = this; }
    });
  }
  const toggle = element('toggle', { 'aria-expanded': 'false' });
  const menu = element('menu', { 'aria-hidden': 'true' });
  menu.inert = true;
  const logo = element('logo');
  const nav = element('nav');
  const main = element('main', { 'aria-hidden': 'false' });
  const footer = element('footer');
  const wa = element('whatsapp');
  const desktop = element('desktop');
  const cta = element('cta');
  const links = [element('home', {href:'./'}), element('services', {href:clean?'/services':'services.html'}), element('last', {href:clean?'/contact':'contact.html'})];
  nav.children = [toggle, logo, desktop, cta];
  menu.children = links;
  menu.querySelectorAll = () => links;
  const background = [main, footer, wa, logo, desktop, cta];
  const media = events({ matches: mobile });
  const window = events({
    location: { pathname }, scrollY: 0,
    requestAnimationFrame(fn) { frame = fn; },
    ...(matchMedia ? { matchMedia: () => media } : {})
  });
  const selectors = { '.nav': nav, '.nav-toggle': toggle, '.mobile-menu': menu, '.nav-logo': logo, '.nav-links a[aria-current="page"]': desktop };
  document = events({
    activeElement: logo,
    body: { style: { overflow: 'visible' } },
    documentElement: { style: { overflow: 'auto' } },
    querySelector: sel => selectors[sel] || null,
    querySelectorAll: sel => sel.startsWith('main, footer') ? background : sel === '.nav-links a, .mobile-menu > a' ? links : [],
    getElementById: () => null
  });
  vm.runInNewContext(script, { window, document });
  document.emit('DOMContentLoaded');
  return { nav, menu, toggle, logo, desktop, main, footer, wa, background, links, window, document, media,
    scroll(y) { window.scrollY = y; window.emit('scroll'); if (frame) { const f = frame; frame = null; f(); } },
    resize(mobile) { media.matches = mobile; media.emit('change', { matches: mobile }); },
    key(key, shiftKey = false) { let prevented = false; document.emit('keydown', { key, shiftKey, preventDefault() { prevented = true; } }); return prevented; }
  };
}

test('mobile header stays reachable, desktop scroll behavior remains', () => {
  const h = harness();
  h.document.activeElement = h.main;
  h.scroll(300);
  assert.equal(h.nav.classList.contains('hidden'), false);
  h.resize(false);
  h.scroll(500);
  assert.equal(h.nav.classList.contains('hidden'), true);
  h.scroll(450);
  assert.equal(h.nav.classList.contains('hidden'), false);
  h.scroll(600);
  h.resize(true);
  assert.equal(h.nav.classList.contains('hidden'), false);
});
test('menu isolates background, locks both scroll roots and restores state', () => {
  const h = harness();
  h.footer.inert = true;
  assert.ok(h.nav.classList.contains('nav-ready'));
  h.toggle.emit('click');
  assert.equal(h.toggle.getAttribute('aria-expanded'), 'true');
  assert.equal(h.menu.inert, false);
  assert.equal(h.menu.scrollTop, 0);
  assert.equal(h.menu.getAttribute('aria-hidden'), null);
  assert.equal(h.document.activeElement, h.links[0]);
  assert.equal(h.document.body.style.overflow, 'hidden');
  assert.equal(h.document.documentElement.style.overflow, 'hidden');
  assert.ok(h.background.every(e => e.inert && e.getAttribute('aria-hidden') === 'true'));
  h.toggle.emit('click');
  assert.equal(h.menu.inert, true);
  assert.equal(h.document.activeElement, h.toggle);
  assert.equal(h.document.body.style.overflow, 'visible');
  assert.equal(h.document.documentElement.style.overflow, 'auto');
  assert.equal(h.main.getAttribute('aria-hidden'), 'false');
  assert.equal(h.wa.getAttribute('aria-hidden'), null);
  assert.equal(h.footer.inert, true);
  assert.equal(h.toggle.getAttribute('aria-expanded'), 'false');
});
test('keyboard cycle, Escape, resize and cached page return close cleanly', () => {
  const h = harness();
  h.toggle.emit('click');
  h.links.at(-1).focus();
  assert.ok(h.key('Tab'));
  assert.equal(h.document.activeElement, h.toggle);
  assert.ok(h.key('Tab', true));
  assert.equal(h.document.activeElement, h.links.at(-1));
  assert.ok(h.key('Escape'));
  assert.equal(h.document.activeElement, h.toggle);
  h.toggle.emit('click');
  h.resize(false);
  assert.equal(h.document.activeElement, h.desktop);
  assert.equal(h.menu.inert, true);
  h.resize(true);
  h.toggle.emit('click');
  h.window.emit('pageshow', { persisted: true });
  assert.equal(h.menu.inert, true);
  assert.equal(h.document.documentElement.style.overflow, 'auto');
});
test('unavailable media-query support leaves HTML navigation fallback enabled', () => {
  const h = harness({ matchMedia: false });
  assert.equal(h.nav.classList.contains('nav-ready'), false);
  assert.match(css, /\.nav:not\(\.nav-ready\) \.nav-links\s*\{[^}]*display: flex/);
});
test('mobile CSS targets, menu scrolling, and input font sizing', () => {
  assert.match(css, /\.nav-ready \.nav-toggle\s*\{[^}]*width: 48px;[^}]*height: 48px/);
  assert.match(css, /\.mobile-menu\s*\{[^}]*max-height: calc\(100dvh - var\(--nav-height\)\);[^}]*overscroll-behavior-y: contain/);
  assert.match(css, /\.mobile-menu \.mobile-cta \.btn-outline\s*\{[^}]*background: var\(--gold\);[^}]*color: var\(--navy\)/);
  assert.match(css, /\.contact-page main \.form-group textarea\s*\{ font-size: 16px/);
});

test('service parent and page highlighting works on static and extensionless host routes', () => {
 for (const clean of [false,true]) {
  const suffix=clean?'':'.html';
  const detail=harness({pathname:'/service-website-development'+suffix,clean});
  assert.equal(detail.links[1].getAttribute('aria-current'),'location');
  assert.ok(detail.links[1].classList.contains('active'));
  assert.equal(detail.links[0].getAttribute('aria-current'),null);
  const services=harness({pathname:'/services'+suffix,clean});
  assert.equal(services.links[1].getAttribute('aria-current'),'page');
  const contact=harness({pathname:'/contact'+suffix,clean});
  assert.equal(contact.links[2].getAttribute('aria-current'),'page');
 }
});
