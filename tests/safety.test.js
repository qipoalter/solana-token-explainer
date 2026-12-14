// Safety panel: plain-words explanations, three levels, nothing invented.
const test=require('node:test'),assert=require('node:assert');
const T=require('../src/translate');
const byKey=s=>Object.fromEntries(s.items.map(x=>[x.key,x]));

test('safety: revoked authorities + spread holders + deep pool look okay',()=>{
 const s=T.safety({mint_authority:'no',freeze_authority:'no',is_honeypot:'no',
  holders:{count:1015257,distribution_percentage:{top_10:'40.3602'}},
  developer_holding_percentage:0},
  {total_reserve_in_usd:1250000});
 const m=byKey(s);
 assert.equal(s.items.length,7);
 assert.equal(m.mint.level,'ok');assert.match(m.mint.status,/Switched off/);
 assert.equal(m.freeze.level,'ok');
 assert.equal(m.honeypot.level,'ok');assert.match(m.honeypot.status,/not a guarantee/);
 assert.equal(m.holders.level,'ok');assert.match(m.holders.status,/40\.4%/);
 assert.match(m.holders.status,/1,015,257 holders/);
 assert.equal(m.pool.level,'ok');
 assert.deepEqual(s.counts,{ok:7,warn:0,unknown:0});
 assert.match(s.summary,/not a safety score/)});

test('safety: honeypot unknown is honest, never "safe"',()=>{
 const s=T.safety({is_honeypot:'unknown'},{}),m=byKey(s);
 assert.equal(m.honeypot.level,'unknown');
 assert.match(m.honeypot.status,/unknown does not mean scam/);
 assert.match(m.honeypot.status,/not a guarantee you can sell/);
 assert.match(m.honeypot.status,/real sell trades/);
 assert.match(m.honeypot.plain,/selling is blocked/)});
test('safety: flagged honeypot warns',()=>{
 const m=byKey(T.safety({is_honeypot:'yes'},{}));
 assert.equal(m.honeypot.level,'warn');assert.match(m.honeypot.status,/flags this token/)});
test('safety: live mint/freeze authority warns and names the holder',()=>{
 const addr='DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';
 const m=byKey(T.safety({mint_authority:addr,freeze_authority:addr},{}));
 assert.equal(m.mint.level,'warn');assert.ok(m.mint.status.includes(addr));
 assert.equal(m.freeze.level,'warn');assert.match(m.freeze.status,/lock your tokens/)});
test('safety: concentrated holders and thin pool warn',()=>{
 const m=byKey(T.safety({holders:{count:2,distribution_percentage:{top_10:'100.0'}},
  developer_holding_percentage:12.5},{total_reserve_in_usd:2481}));
 assert.equal(m.holders.level,'warn');assert.match(m.holders.status,/100\.0%/);
 assert.match(m.holders.status,/developer wallet still holds 12\.5%/);
 assert.equal(m.pool.level,'warn');assert.match(m.pool.status,/very thin/)});
test('safety: missing info reports unknown, invents nothing',()=>{
 const s=T.safety(null,{}),m=byKey(s);
 assert.equal(s.counts.unknown,7);
 for(const x of s.items){assert.equal(x.level,'unknown');
  assert.match(x.status,/Not reported|not reported/)}
 assert.equal(T.authorityState(undefined),'unknown');
 assert.equal(T.authorityState('no'),'off');
 assert.equal(T.authorityState('SomeAddress'),'on')});
const {holderDetail}=require('../src/translate');
test('holderDetail: real buckets, missing stays not reported',()=>{
 const h=holderDetail({holders:{count:1015252,distribution_percentage:{top_10:'40.3602','11_20':'9.8132','21_40':'11.681',rest:'38.1456'}}});
 assert.equal(h.countText,'1,015,252 wallets');assert.equal(h.top10Text,'40.4% in top 10');
 assert.deepEqual(h.buckets.map(b=>b.pct),[40.3602,9.8132,11.681,38.1456]);
 const bad=holderDetail({holders:{count:2,distribution_percentage:{top_10:'100.0','11_20':null,'21_40':null,rest:'0.0'}}});
 assert.equal(bad.buckets[1].pct,null);assert.match(bad.verdict,/Almost everything/);
 const none=holderDetail(null);
 assert.equal(none.countText,'not reported');assert.equal(none.top10,null);
 assert.ok(none.buckets.every(b=>b.pct===null))});
test('clone + rugpull education items with honest levels',()=>{
 const real=byKey(T.safety({mint_authority:'no',freeze_authority:'no',
  holders:{count:1015251,distribution_percentage:{top_10:'40.4'}}},
  {total_reserve_in_usd:1252616}));
 assert.equal(real.clone.level,'ok');assert.equal(real.rugpull.level,'ok');
 assert.match(real.clone.status,/not official verification/);
 const clone=byKey(T.safety({holders:{count:85,distribution_percentage:{top_10:'100.0'}}},
  {total_reserve_in_usd:20.6}));
 assert.equal(clone.clone.level,'warn');assert.equal(clone.rugpull.level,'warn');
 assert.match(clone.rugpull.status,/rugpull signs/);
 const thin=byKey(T.safety(null,{}));
 assert.equal(thin.clone.level,'unknown')});
test('authenticity: holders beat an inflated clone pool reserve',()=>{
 const out=T.authenticity([
  {address:'clone',name:'Bonk',reserve:1718675,pools:1,holders:85},
  {address:'real',name:'Bonk',reserve:544817,pools:12,holders:1015251,mintOff:true,freezeOff:true}]);
 assert.equal(out[0].address,'real');
 assert.equal(out[0].badge.kind,'real');
 assert.match(out[0].badge.reason,/Not official verification/);
 assert.equal(out[1].badge.kind,'clone')});
test('topHolders: labels only when reported, never invented',()=>{
 const out=T.topHolders({data:{attributes:{holders:[
  {rank:1,address:'A'.repeat(32),label:null,percentage:'10.6207',value:'17558521.73'},
  {rank:2,address:'B'.repeat(32),label:'Wallet 3',percentage:'9.4858'}]}}});
 assert.equal(out.length,2);assert.equal(out[0].label,null);
 assert.equal(out[0].pct,10.6207);assert.equal(out[1].label,'Wallet 3');
 assert.equal(T.topHolders(null),null);assert.equal(T.topHolders({}),null)});
