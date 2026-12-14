const {test}=require('node:test'),assert=require('node:assert');
const F=require('../public/features.js');
const A='DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';
const B='EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm';
const addr=n=>('1'.repeat(31)+String(n)).slice(-32).padStart(32,'1');

test('history: user-picked only, deduped, most recent first, full address kept',()=>{
 let h=F.addHistory([],{address:A,name:'Bonk',symbol:'BONK'},100);
 h=F.addHistory(h,{address:B,name:'dogwifhat',symbol:'WIF'},200);
 h=F.addHistory(h,{address:A,name:'Bonk',symbol:'BONK'},300);
 assert.equal(h.length,2);assert.equal(h[0].address,A);assert.equal(h[0].ts,300);
 assert.equal(h[1].address,B)});
test('history: invalid / injected entries are dropped, names truncated',()=>{
 const h=F.sanitizeList([{address:'x"><script>',name:'evil'},null,'junk',
  {address:A,name:'N'.repeat(200),symbol:'S'.repeat(50)}]);
 assert.equal(h.length,1);assert.equal(h[0].name.length,60);assert.equal(h[0].symbol.length,20);
 assert.deepEqual(F.addHistory([],{address:'not-an-address'}),[])});
test('history cap evicts old recents but never favorites',()=>{
 let h=F.toggleFavorite([],{address:A,name:'Bonk'},1);
 for(let i=0;i<12;i++)h=F.addHistory(h,{address:addr(i+2),name:'T'+i},10+i);
 assert.ok(F.isFavorite(h,A));
 assert.equal(h.filter(e=>!e.fav).length,F.MAX_HISTORY)});
test('favorite toggle + re-pick keeps the star + clear keeps favorites',()=>{
 let h=F.addHistory([],{address:A,name:'Bonk'},1);
 h=F.toggleFavorite(h,{address:A,name:'Bonk'},2);assert.ok(F.isFavorite(h,A));
 h=F.addHistory(h,{address:A,name:'Bonk'},3);assert.ok(F.isFavorite(h,A));
 h=F.addHistory(h,{address:B,name:'dogwifhat'},4);
 h=F.clearHistory(h);assert.deepEqual(h.map(e=>e.address),[A]);
 h=F.toggleFavorite(h,{address:A,name:'Bonk'},5);assert.ok(!F.isFavorite(h,A))});

test('alert: set implies watchlisted, status tracks move both ways',()=>{
 let h=F.addHistory([],{address:A,name:'Bonk'},1);
 h=F.setAlert(h,A,10,0.00000188,2);
 assert.ok(F.isFavorite(h,A));
 const e=h.find(x=>x.address===A);
 assert.deepEqual(e.alert,{pct:10,base:0.00000188,ts:2});
 let st=F.alertStatus(e,0.00000188*1.05);
 assert.equal(st.triggered,false);assert.equal(st.direction,'up');
 assert.ok(Math.abs(st.change-5)<1e-9);
 st=F.alertStatus(e,0.00000188*0.88);
 assert.equal(st.triggered,true);assert.equal(st.direction,'down')});
test('alert: invalid pct/base/address rejected, unknown price stays null',()=>{
 let h=F.addHistory([],{address:A,name:'Bonk'},1);
 assert.equal(F.setAlert(h,A,0,1)[0].alert,null);
 assert.equal(F.setAlert(h,A,10,0)[0].alert,null);
 assert.equal(F.setAlert(h,B,10,1).length,1);
 h=F.setAlert(h,A,25,2,3);
 assert.equal(F.alertStatus(h[0],null),null);
 assert.equal(F.alertStatus(h[0],0),null);
 assert.equal(F.alertStatus({address:A},3),null)});
test('alert survives re-pick + notePrice + clear keeps watchlist',()=>{
 let h=F.setAlert(F.addHistory([],{address:A,name:'Bonk'},1),A,10,100,2);
 h=F.addHistory(h,{address:A,name:'Bonk'},3);
 assert.equal(h[0].alert.pct,10);
 h=F.notePrice(h,A,115);
 assert.equal(F.alertStatus(h[0],h[0].lastPrice).triggered,true);
 h=F.clearAlert(h,A);
 assert.equal(h[0].alert,null);assert.ok(F.isFavorite(h,A))});
test('alert sanitized from storage: junk dropped, valid kept',()=>{
 const h=F.sanitizeList([{address:A,name:'Bonk',fav:true,alert:{pct:9999,base:1}},
  {address:B,name:'WIF',fav:true,alert:{pct:10,base:0.1},lastPrice:0.12}]);
 assert.equal(h[0].alert,null);
 assert.deepEqual(h[1].alert,{pct:10,base:0.1,ts:0});
 assert.equal(h[1].lastPrice,0.12)});
test('shortAddress',()=>{
 assert.equal(F.shortAddress(A),'DezXAZ…pPB263');
 assert.equal(F.shortAddress('abc'),'abc')});
test('copyAddress: writes valid address, rejects junk, reports failure',async()=>{
 let got=null;
 assert.equal(await F.copyAddress(A,{writeText:async t=>{got=t}}),true);
 assert.equal(got,A);
 assert.equal(await F.copyAddress('not an address',{writeText:async()=>{}}),false);
 assert.equal(await F.copyAddress(A,{writeText:async()=>{throw new Error('denied')}}),false);
 assert.equal(await F.copyAddress(A,null),false)});
