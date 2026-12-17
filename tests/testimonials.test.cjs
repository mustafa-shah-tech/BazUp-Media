const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const code=read('js/testimonials.js');

function render(raw) {
  const node=(tag)=>({tag,children:[],textContent:'',appendChild(child){this.children.push(child);},append(...children){this.children.push(...children);}});
  const section={hidden:true};
  const list=node('div');
  const data={textContent:raw};
  vm.runInNewContext(code,{document:{
    getElementById:id=>({'client-testimonials':section,'testimonial-list':list,'testimonial-data':data})[id],
    createElement:node,createDocumentFragment:()=>node('fragment')
  }});
  return {hidden:section.hidden,cards:list.children.flatMap(fragment=>fragment.children)};
}

test('production testimonial data is empty and section ships hidden',()=>{
  const html=read('index.html');
  const data=html.match(/<script type="application\/json" id="testimonial-data">([\s\S]*?)<\/script>/);
  assert.deepEqual(JSON.parse(data[1]),[]);
  assert.match(html,/<section class="home-section home-testimonials" id="client-testimonials" aria-labelledby="testimonials-heading" hidden>/);
  assert.match(html,/<script src="js\/testimonials\.js"><\/script>/);
  assert.match(read('css/home.css'),/\.home-testimonials\[hidden\]\s*\{\s*display:\s*none\s*!important/);
  assert.doesNotMatch(read('css/style.css'),/testimonial-placeholder|tp-stars/);
  for (const page of ['index','portfolio','about','services','contact','privacy','404']) {
    assert.doesNotMatch(read(page+'.html'),/"(?:aggregateRating|ratingValue|reviewRating)"\s*:/i);
  }
});

test('empty, malformed, incomplete, or non-approved records never reveal the section',()=>{
  for (const raw of ['[]','null','{}','invalid',JSON.stringify([
    null,{}, {approved:'true',quote:'TEST',attribution:'TEST'},
    {approved:false,quote:'TEST',attribution:'TEST'},
    {approved:true,quote:'   ',attribution:'TEST'},
    {approved:true,quote:'TEST',attribution:42}
  ])]) assert.deepEqual(render(raw),{hidden:true,cards:[]},raw);
});

test('only approved complete records render as semantic plain text, preserving quote content',()=>{
  const quote='TEST ONLY <img src=x onerror=alert(1)> & feedback';
  const {hidden,cards}=render(JSON.stringify([
    {approved:false,quote:'UNAPPROVED',attribution:'TEST'},
    {approved:true,quote,attribution:'TEST AUTHOR',context:'TEST SERVICE'},
    {approved:true,quote:'SECOND TEST',attribution:'TEST ANONYMOUS'}
  ]));
  assert.equal(hidden,false);
  assert.equal(cards.length,2);
  assert.equal(cards[0].tag,'figure');
  assert.equal(cards[0].children[0].tag,'blockquote');
  assert.equal(cards[0].children[0].children[0].textContent,quote);
  assert.equal(cards[0].children[1].tag,'figcaption');
  assert.equal(cards[0].children[1].children[0].textContent,'TEST AUTHOR');
  assert.equal(cards[0].children[1].children[1].textContent,'TEST SERVICE');
  assert.equal(cards[1].children[1].children.length,1);
});

test('publication workflow requires genuine engagement, exact consent and private evidence',()=>{
  const docs=read('README.md');
  for (const phrase of ['verify the engagement','explicit written publication consent','exact quote','privately outside the public GitHub repository','manual publication gate','consent is withdrawn']) assert.ok(docs.includes(phrase),phrase);
});
