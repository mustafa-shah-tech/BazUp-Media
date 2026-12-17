const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('portfolio.html');
const css=read('css/pages.css');
const section=html.match(/<section class="portfolio-case-studies"[\s\S]*?<\/section>/)[0];
const studies=[...section.matchAll(/<article class="case-study-card" id="([^"]+)" aria-labelledby="([^"]+)" tabindex="-1">([\s\S]*?)<\/article>/g)];

test('illustrative case studies distinguish proposed plans from actual client work and outcomes',()=>{
  assert.match(section,/not completed client engagements/);
  assert.match(section,/No campaigns were run and no performance results are claimed/);
  assert.equal(studies.length,2);
  for(const [,id,heading,body] of studies) {
    assert.match(body,/Illustrative case study · Not client work/);
    assert.match(body,/hypothetical/);
    assert.match(body,/Proposed channels:/);
    assert.match(body,/Concept only\. Not launched or measured\./);
    assert.ok(body.includes('id="'+heading+'"'),id);
    for(const label of ['Business brief','Proposed strategy','Creative work demonstrated','How success would be measured']){
      assert.ok(body.includes('<dt>'+label+'</dt>'),label+' in '+id);
    }
  }
  assert.match(section,/only with client approval and supporting campaign evidence/);
});
test('each campaign concept and case study cross-link to unique valid local targets',()=>{
  for(const theme of ['cafe','skincare']){
    for(const target of [theme+'-case-study',theme+'-sample-heading']) {
      assert.equal([...html.matchAll(new RegExp('id="'+target+'"','g'))].length,1,target);
      assert.ok(html.includes('href="#'+target+'"'),target);
    }
  }
  assert.match(css,/\.case-study-card\s*\{[^}]*scroll-margin-top:/);
  assert.match(css,/\.case-study-card:target, \.case-study-card:focus-visible\s*\{[^}]*outline:/);
});
test('the publishing checklist requires evidence, dates and consent',()=>{
  const docs=read('README.md');
  for(const phrase of ['publication permission','campaign dates','data source','baseline and comparison windows','metric definitions','measured outcomes']){
    assert.ok(docs.includes(phrase),phrase);
  }
  assert.match(docs,/If publication consent or reliable evidence is missing, do not publish it as a client case study/);
});
