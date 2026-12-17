const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('services.html');
const cards=[...html.matchAll(/<article class="tier-card[^"]*"[^>]*>([\s\S]*?)<\/article>/g)].map(m=>m[1]);
const table=html.match(/<table class="plan-comparison-table"[\s\S]*?<\/table>/)[0];
const rows=[...table.matchAll(/<tr role="row"><th role="rowheader" scope="row">([^<]+)<\/th>([\s\S]*?)<\/tr>/g)].map(([,label,cells])=>[label,[...cells.matchAll(/<td role="cell"[^>]*>([^<]+)<\/td>/g)].map(m=>m[1])]);
const expected=[
  ['Monthly price (PKR)',['9,000','18,000','30,000']],
  ['Reels / month',['8','12','20']],
  ['Shoots / month',['2','4','9']],
  ['Long videos (up to 5 min each)',['Not included','2','4']],
  ['Image posts / month',['3','4','8']],
  ['Captions and posting',['Included','Included','Included']],
  ['Community management',['Included','Included','Included']],
  ['Content calendar',['Not included','Included','Included']],
  ['Monthly report',['Not included','Included','Detailed']],
  ['Ads management',['Not included','Not included','Included']]
];
const names=['Starter','Growth','Premium'];
test('cards and comparison match every approved rate-card deliverable and public monthly price',()=>{
  assert.deepEqual(rows,expected);
  assert.equal(cards.length,3);
  for(const [index,card] of cards.entries()){
    const name=names[index];
    const [price,reels,shoots,longs,images,captions,community,calendar,report,ads]=expected.map(row=>row[1][index]);
    const features=[...card.matchAll(/<li class="tier-feature" role="listitem">([^<]+)<\/li>/g)].map(m=>m[1]);
    const expectedFeatures=[reels+' reels per month',shoots+' shoots per month',
      ...(longs!=='Not included'?[longs+' long videos (up to 5 min each)']:[]),
      images+' image posts per month',
      ...(captions==='Included'?['Captions and posting']:[]),
      ...(community==='Included'?['Community management']:[]),
      ...(calendar==='Included'?['Content calendar']:[]),
      ...(report==='Included'?['Monthly report']:report==='Detailed'?['Detailed monthly report']:[]),
      ...(ads==='Included'?['Ads management']:[])];
    assert.deepEqual(features,expectedFeatures,name);
    assert.match(card,new RegExp('<h3 class="tier-name">'+name+'</h3>'));
    assert.ok(card.includes('<p class="tier-price">PKR '+price+' <span>/ month</span></p>'));
    assert.match(card,new RegExp('Enquire about '+name));
  }
});
test('comparison remains semantic and public rates clarify advertising spend and scope',()=>{
  assert.match(table,/role="table" aria-labelledby="comparison-heading" aria-describedby="comparison-note"/);
  assert.equal((table.match(/scope="col"/g)||[]).length,4);
  assert.equal((table.match(/scope="row"/g)||[]).length,10);
  assert.equal((table.match(/role="cell"/g)||[]).length,30);
  assert.match(html,/href="#plan-comparison">Compare monthly plans/);
  assert.match(html,/id="plan-comparison" aria-labelledby="comparison-heading"/);
  assert.match(html,/“Not included” means the deliverable is not part/);
  assert.match(html,/Ads management is included in Premium only/);
  assert.match(html,/Advertising spend is separate from the package fee/);
  assert.match(html,/Confirm platforms, shoot scheduling, approvals/);
  assert.doesNotMatch(html,/Standard|Contact us for pricing|Prices are provided privately|Request a private quote/);
  assert.match(read('contact.html'),/Monthly package prices are published/);
});
test('plan inquiry links preserve the WhatsApp destination and specify approved plan and price',()=>{
  for(const [i,plan] of names.entries()){
    const anchor=html.match(new RegExp('<a href="([^"]+)"[^>]*id="'+plan.toLowerCase()+'-plan-btn"'));
    assert.ok(anchor);
    const url=new URL(anchor[1]);
    assert.equal(url.origin,'https://wa.me');
    assert.equal(url.pathname,'/923270880908');
    assert.equal(url.searchParams.get('text'),"Hi BazUp Media! I'm interested in the "+plan+" plan (PKR "+expected[0][1][i]+"/month).");
  }
});
