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
  ['Platforms managed',['2','3','4']],
  ['Posts / month',['14','20','28']],
  ['Reels / month',['4','6','10']],
  ['Content &amp; hashtags',['Captions + hashtag research','Captions + hashtag strategy','Full content suite + hashtag strategy']],
  ['Comment &amp; inbox handling',['4 days/week','5 days/week','5 days/week, priority response']],
  ['Story management',['Not listed','Included','Included']],
  ['Monthly reporting',['Performance check-in','KPI report','KPI report']],
  ['Monthly strategy call',['Not listed','Not listed','Included']]
];
test('comparison matches all existing package commitments and unknown features',()=>{
  assert.deepEqual(rows,expected);
  assert.equal(cards.length,3);
  for(const [index,card] of cards.entries()){
    const name=['Starter','Standard','Premium'][index];
    const features=[...card.matchAll(/<li class="tier-feature" role="listitem">([^<]+)<\/li>/g)].map(m=>m[1]);
    const [platforms,posts,reels,content,inbox,stories,report,call]=expected.map(row=>row[1][index]);
    const expectedFeatures=[platforms+' platforms managed',posts+' posts + '+reels+' reels/month',content,
      'Comment &amp; inbox handling ('+inbox+')',
      ...(stories==='Included'?['Story management']:[]),
      ...(call==='Included'?['Monthly strategy call']:[]),
      'Monthly '+report.toLowerCase().replace('kpi','KPI')];
    assert.deepEqual([...features].sort(),expectedFeatures.sort(),name);
    assert.match(card,new RegExp('Request '+name+' Quote'));
    assert.match(card,/Contact us for pricing/);
  }
});
test('comparison uses semantic row and column headers, an accessible anchor and a clear qualification',()=>{
  assert.match(table,/role="table" aria-labelledby="comparison-heading" aria-describedby="comparison-note"/);
  assert.equal((table.match(/scope="col"/g)||[]).length,4);
  assert.equal((table.match(/scope="row"/g)||[]).length,8);
  assert.equal((table.match(/role="cell"/g)||[]).length,24);
  assert.match(html,/href="#plan-comparison">Compare monthly plans/);
  assert.match(html,/id="plan-comparison" aria-labelledby="comparison-heading"/);
  assert.match(html,/“Not listed” means the feature is not specified/);
  assert.match(html,/Prices are provided privately/);
  assert.match(html,/Paid campaign management and advertising spend are not specified/);
  assert.doesNotMatch(html,/(?:PKR|USD|Rs\.)\s*\d|\$\s*\d/);
});
test('existing plan links preserve the exact destination and quote-request text',()=>{
  for(const plan of ['Starter','Standard','Premium']){
    const anchor=html.match(new RegExp('<a href="([^"]+)"[^>]*id="'+plan.toLowerCase()+'-plan-btn"'));
    assert.ok(anchor);
    assert.equal(anchor[1],"https://wa.me/923270880908?text=Hi%20BazUp%20Media!%20I%27m%20interested%20in%20the%20"+plan+"%20plan.");
  }
});
