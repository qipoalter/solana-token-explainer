const {test}=require('node:test'),assert=require('node:assert'),T=require('../src/translate');
test('money formats and missing stays missing',()=>{
 assert.equal(T.money(165625726),'$165.63M');assert.equal(T.money(null),'not reported');
 assert.equal(T.money(''),'not reported');assert.equal(T.price(0.00000188),'$0.00000188')});
test('rupiah conversion',()=>{assert.equal(T.rupiah(2,18400),'Rp36.800');
 assert.equal(T.rupiah(1,null),null)});
test('explain never invents missing volume',()=>{
 const c=T.explain({price_usd:'1',market_cap_usd:null,total_reserve_in_usd:null,volume_usd:{}},null);
 assert.match(c[3].text,/did not report/);assert.equal(c[1].big,'not reported market cap')});
test('checklist warns on thin pool and clones',()=>{
 const c=T.checklist({total_reserve_in_usd:'500',volume_usd:{h24:'10'},market_cap_usd:'9000'});
 assert.equal(c[0].ok,false);assert.match(c[3].text,/same name/)});
test('rankCandidates: Solana only, grouped, reserve-ranked',()=>{
 const pools=[
  {attributes:{name:'BONK / SOL',reserve_in_usd:'100'},relationships:{base_token:{data:{id:'solana_AAA'}}}},
  {attributes:{name:'BONK / USDC',reserve_in_usd:'50'},relationships:{base_token:{data:{id:'solana_AAA'}}}},
  {attributes:{name:'BONK / USDT',reserve_in_usd:'99999'},relationships:{base_token:{data:{id:'bsc_0x1'}}}},
  {attributes:{name:'BONK2 / SOL',reserve_in_usd:'5'},relationships:{base_token:{data:{id:'solana_BBB'}}}}];
 const r=T.rankCandidates(pools);assert.equal(r.length,2);
 assert.equal(r[0].address,'AAA');assert.equal(r[0].reserve,150)});
test('size and liquidity words',()=>{assert.equal(T.sizeWord(2e9),'a giant');
 assert.equal(T.liquidityWord(500),'almost empty');assert.equal(T.liquidityWord(null),'unknown')});
test('compareSentence is plain and non-advisory',()=>{
 const s=T.compareSentence({name:'BONK',total_reserve_in_usd:'1250000',market_cap_usd:'165000000'},
  {name:'CHIPS',total_reserve_in_usd:'2679',market_cap_usd:'9000'});
 assert.match(s,/BONK has about 467x more money/);assert.match(s,/does not mean it will go up/);
 assert.match(T.compareSentence({name:'A',total_reserve_in_usd:null},{name:'B',total_reserve_in_usd:'5'}),/incomplete/)});
test('sparkPoints normalizes and rejects thin data',()=>{
 assert.equal(T.sparkPoints([1]),'');assert.match(T.sparkPoints([1,2,3]),/^0\.0,60\.0 /)});
const {fmtCur,moneyCur,CURRENCIES}=require('../src/translate');
test('currency formatting converts and respects symbol',()=>{
 assert.ok(CURRENCIES.includes('EUR')&&CURRENCIES.includes('IDR'));
 assert.match(fmtCur(2,'EUR',0.9),/€1\.8/);
 assert.match(moneyCur(2e6,'IDR',18000),/Rp36\.00B/);
 assert.equal(fmtCur(null,'EUR',0.9),null);});
test('explain falls back to USD when the live rate failed',()=>{
 const c=T.explain({price_usd:'1',market_cap_usd:'2000000',total_reserve_in_usd:'500000',volume_usd:{h24:'9000'}},null,'EUR');
 assert.equal(c[1].big,'$2.00M market cap');assert.equal(c[2].big,'$500.0k in pools')});

test('facts: age, buys vs sells, FDV, holders — compact and honest',()=>{
 const now=Date.parse('2026-12-14T12:00:00Z');
 const f=T.facts({fdv_usd:6452.77},
  [{created:'2026-12-14T09:50:27Z',txns24:{buys:12,sells:3}},
   {created:'2026-12-13T12:00:00Z',txns24:{buys:5,sells:2}}],
  {holders:{count:2,distribution_percentage:{top_10:'100.0'}}},18426,'IDR',now);
 assert.equal(f.length,4);
 assert.match(f[0].big,/about 24 hours old/);
 assert.equal(f[1].big,'17 buys · 5 sells');
 assert.match(f[2].big,/Rp/);assert.match(f[3].big,/2 wallets/);
 assert.match(f[3].text,/top 10 hold 100\.0%/);
 const g=T.facts({},[],null,null,'IDR',now);
 assert.ok(g.every(x=>x.big==='not reported'),'missing stays not reported');
 assert.equal(T.ageWord('2020-01-01T00:00:00Z',now),'about 7.0 years old');
 assert.equal(T.ageWord(null,now),null)});
test('USD is the default currency',()=>{
 const c=T.explain({price_usd:'1',market_cap_usd:'2000000',total_reserve_in_usd:'500000',volume_usd:{h24:'9000'}},1);
 assert.equal(c[1].big,'$2.00M market cap');assert.doesNotMatch(c[0].big,/Rp|€/)});
