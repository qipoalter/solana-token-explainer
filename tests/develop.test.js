const test=require('node:test'),assert=require('node:assert');
const T=require('../src/translate');
const BONK_INFO={is_honeypot:'unknown',mint_authority:'no',freeze_authority:'no',
 holders:{count:1015252,distribution_percentage:{top_10:'40.4'}}};
const CHIP_INFO={is_honeypot:'unknown',mint_authority:'no',freeze_authority:'no',
 holders:{count:2,distribution_percentage:{top_10:'100.0'}}};

test('verdict: one plain sentence, no score, no recommendation',()=>{
 const v=T.verdictLine(BONK_INFO,{total_reserve_in_usd:'1252866'});
 assert.match(v,/deep pool money \(\$1\.25M\)/);
 assert.match(v,/1,015,252 holders, top 10 hold 40\.4%/);
 assert.match(v,/no safety warnings/);
 assert.match(v,/1 check not reported \(unknown does not mean scam\)/);
 assert.match(v,/not a recommendation/);
 assert.doesNotMatch(v,/not safe|score|buy|sell now/i)});

test('verdict: problem token warns first, missing data stays honest',()=>{
 const v=T.verdictLine(CHIP_INFO,{total_reserve_in_usd:'2481'});
 assert.match(v,/very thin pool money/);
 assert.match(v,/4 safety warnings to read first/);
 const bare=T.verdictLine(null,{});
 assert.match(bare,/pool money not reported/);
 assert.match(bare,/holder count not reported/)});

test('whereTrades: DEX pools sorted, plain note, no trade affordance',()=>{
 const w=T.whereTrades([
  {name:'Bonk / USDC',dex:'meteora',address:'31p1',reserve:'145961',volume24:'41531',change24:'-1.15'},
  {name:'Bonk / SOL',dex:'orca',address:'5zpy',reserve:'180371',volume24:'76630',change24:'-0.54'},
  {name:'CHIPS / SOL',dex:'pump-fun',address:'7cVz',reserve:null,volume24:null}],1,'USD');
 assert.equal(w.rows[0].dex,'Orca');
 assert.equal(w.rows[1].dex,'Meteora');
 assert.equal(w.rows[2].dex,'pump.fun');
 assert.match(w.rows[0].reserveText,/\$180\.4k/);
 assert.match(w.rows[0].volumeText,/\$76\.6k in 24h/);
 assert.match(w.rows[0].shareText,/55% of listed pool money/);
 assert.equal(w.rows[2].reserveText,'not reported');
 assert.equal(w.rows[2].volumeText,'not reported');
 assert.match(w.note,/cannot trade on CoinGecko/);
 assert.match(w.note,/Trading happens in these DEX pools/);
 assert.doesNotMatch(JSON.stringify(w),/https?:|affiliate|buy now/i)});

test('dexName: known and generic ids, missing stays not reported',()=>{
 assert.equal(T.dexName('raydium'),'Raydium');
 assert.equal(T.dexName('some-new-dex'),'Some New Dex');
 assert.equal(T.dexName(null),'not reported')});

test('priceChange24 + chartPoints: real math, missing stays null/empty',()=>{
 assert.equal(T.priceChange24([100,110]).toFixed(1),'10.0');
 assert.equal(T.priceChange24([100,50]).toFixed(1),'-50.0');
 assert.equal(T.priceChange24([100]),null);
 assert.equal(T.priceChange24(null),null);
 assert.equal(T.priceChange24([0,'x',null]),null);
 const pts=T.chartPoints([1,2,3],100,50);
 assert.equal(pts.length,3);
 assert.equal(pts[0].x,0);assert.equal(pts[2].x,100);
 assert.ok(pts[2].y<pts[0].y); // higher price drawn higher
 assert.deepEqual(T.chartPoints([1]),[])});
