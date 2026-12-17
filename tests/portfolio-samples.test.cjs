const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('portfolio.html');
const css=read('css/pages.css');
const gallery=html.match(/<section class="portfolio-samples"[\s\S]*?<\/section>/)[0];
test('gallery distinguishes original fictional concepts from commissioned work',()=>{
  assert.match(gallery,/Original AI-assisted concept samples for hypothetical businesses/);
  assert.match(gallery,/not commissioned work, published campaigns or measured client results/);
  assert.equal((gallery.match(/Concept sample · Not client work/g)||[]).length,2);
  assert.match(gallery,/Example caption/);
  assert.match(gallery,/Example ad copy/);
  assert.match(gallery,/script only, not a filmed reel/);
  assert.match(html,/AI-generated illustration is a design concept, not commissioned client work/);
});
test('two optimized WebP samples have real accessible images and reserved 3:4 dimensions',()=>{
  const sources=[...gallery.matchAll(/<img src="([^"]+)" width="840" height="1120" loading="lazy" decoding="async" alt="([^"]+)"/g)];
  assert.equal(sources.length,2);
  for(const [,src,alt] of sources) {
    const data=fs.readFileSync(path.join(__dirname,'..',src));
    assert.equal(data.toString('ascii',0,4),'RIFF');
    assert.equal(data.toString('ascii',8,12),'WEBP');
    assert.ok(data.length<100*1024,src);
    assert.ok(alt.length>30);
    // Lossy VP8: the frame header contains the encoded width and height.
    assert.equal(data.toString('ascii',12,16),'VP8 ');
    assert.equal(data.readUInt16LE(26)&0x3fff,840);
    assert.equal(data.readUInt16LE(28)&0x3fff,1120);
  }
  assert.match(css,/\.sample-poster\s*\{[^}]*aspect-ratio: 3 \/ 4/);
});
test('storyboard uses an accessible native disclosure instead of a fake playable video',()=>{
  assert.match(gallery,/<details class="sample-script">\s*<summary>View sample reel storyboard<\/summary>/);
  assert.match(gallery,/0–4s/);
  assert.match(gallery,/4–10s/);
  assert.match(gallery,/10–15s/);
  assert.doesNotMatch(gallery,/<video|<iframe|<script/i);
  assert.match(css,/\.sample-script summary:focus-visible\s*\{[^}]*outline: 3px solid/);
});
