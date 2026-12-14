
// Plain-language translation of token metrics. Pure functions, unit-tested.
function num(v){if(v===null||v===undefined||v==='')return null;const n=Number(v);return Number.isFinite(n)?n:null}
function money(v){const n=num(v);if(n===null)return 'not reported';
 const a=Math.abs(n);
 if(a>=1e9)return '$'+(n/1e9).toFixed(2)+'B';
 if(a>=1e6)return '$'+(n/1e6).toFixed(2)+'M';
 if(a>=1e3)return '$'+(n/1e3).toFixed(1)+'k';
 return '$'+n.toFixed(2)}
function price(v){const n=num(v);if(n===null)return 'not reported';
 if(n>=1)return '$'+n.toFixed(4).replace(/0+$/,'').replace(/\.$/,'');
 if(n>=0.01)return '$'+n.toFixed(4);
 return '$'+n.toPrecision(3)}
const CURRENCIES=['USD','IDR','EUR','GBP','JPY','SGD','MYR','PHP','THB','VND','INR','BRL'];
function fmtCur(v,cur,rate){const n=num(v),r=num(rate);if(n===null||r===null)return null;
 const x=n*r;try{return new Intl.NumberFormat(cur==='IDR'?'id-ID':'en-US',{style:'currency',currency:cur,
  maximumFractionDigits:x>=100?0:x>=1?2:6,minimumFractionDigits:0}).format(x).replace(/^Rp\s+/,'Rp')}
 catch{return cur+' '+x.toPrecision(3)}}
function moneyCur(v,cur,rate){const n=num(v),r=num(rate);if(n===null||r===null)return 'not reported';
 const x=n*r,a=Math.abs(x);let sym=fmtCur(0,cur,1).replace(/[0-9.,\s]/g,'')||cur;if(sym.length>2)sym+=' ';
 if(a>=1e9)return sym+(x/1e9).toFixed(2)+'B';if(a>=1e6)return sym+(x/1e6).toFixed(2)+'M';
 if(a>=1e3)return sym+(x/1e3).toFixed(1)+'k';return fmtCur(n,cur,r)}
function rupiah(usd,rate){return fmtCur(usd,'IDR',rate)}
function sizeWord(mcap){const n=num(mcap);if(n===null)return 'unknown size';
 if(n>=1e9)return 'a giant'; if(n>=1e8)return 'large'; if(n>=1e7)return 'mid-sized';
 if(n>=1e6)return 'small'; if(n>=1e5)return 'very small'; return 'tiny'}
function liquidityWord(res){const n=num(res);if(n===null)return 'unknown';
 if(n>=1e6)return 'deep'; if(n>=1e5)return 'healthy'; if(n>=1e4)return 'thin';
 if(n>=1e3)return 'very thin'; return 'almost empty'}
function explain(t,rate,cur='USD'){
 // If the live rate failed, fall back to honest USD figures instead of
 // labelling every amount "not reported" when CoinGecko did report it.
 const mc=v=>(rate===null||rate===undefined)&&cur!=='USD'?money(v):moneyCur(v,cur,rate);
 const out=[];
 out.push({icon:'🏷️',title:'What one token costs',
  big:price(t.price_usd)+(cur!=='USD'&&fmtCur(t.price_usd,cur,rate)?'  ·  '+fmtCur(t.price_usd,cur,rate):''),
  text:'That is the price of a single token right now. A tiny price does not mean "cheap" — what matters is how many tokens exist.'});
 out.push({icon:'🎂',title:'How big the whole token is',
  big:mc(t.market_cap_usd,cur,rate)+' market cap',
  text:'If you bought every token at today\'s price, it would cost about '+mc(t.market_cap_usd,cur,rate)+'. That makes it '+sizeWord(t.market_cap_usd)+' compared with other tokens.'});
 out.push({icon:'💧',title:'Money in the pool (liquidity)',
  big:mc(t.total_reserve_in_usd,cur,rate)+' in pools',
  text:'This is the real money sitting in trading pools. It is '+liquidityWord(t.total_reserve_in_usd)+'. The thinner it is, the more the price jumps when someone buys or sells.'});
 const vol=t.volume_usd&&t.volume_usd.h24;
 out.push({icon:'🔁',title:'Trading in the last 24 hours',
  big:mc(vol,cur,rate)+' traded',
  text:num(vol)===null?'CoinGecko did not report trading volume for this token.':
   num(vol)<100?'Almost nobody traded it in the last day. Quiet tokens can be hard to sell later.':
   'That is how much value changed hands in the last day — a sign of how active the market for it is.'});
 return out}
function checklist(t){
 const res=num(t.total_reserve_in_usd),vol=num(t.volume_usd&&t.volume_usd.h24),mcap=num(t.market_cap_usd);
 const items=[];
 items.push({ok:res!==null&&res>=1e5,label:'Pool money',
  text:res===null?'Not reported — treat unknown as unchecked, not as a scam verdict.':
   res>=1e5?'At least $100k sits in pools, so ordinary trades move the price less.':
   'Under $100k in pools. Even a small buy or sell can swing the price a lot.'});
 items.push({ok:vol!==null&&vol>=1e3,label:'Recent trading',
  text:vol===null?'Not reported.':vol>=1e3?'People actually traded it in the last 24 hours.':
   'Very little trading in the last 24 hours. Getting out may be slow or costly.'});
 items.push({ok:mcap!==null&&mcap>=1e6,label:'Overall size',
  text:mcap===null?'Not reported.':mcap>=1e6?'Market cap above $1M — still small in crypto terms, but not microscopic.':
   'Market cap under $1M. Tiny tokens can multiply or vanish quickly; both happen often.'});
 items.push({ok:false,label:'Same name, different token',
  text:'Anyone can launch a token with the same name and logo. Always compare the full contract address shown above with the official source.'});
 return items}
function rankCandidates(pools){
 // Anti-clone basics: Solana only, group by base token, rank by total reserve.
 const by={};
 for(const p of pools||[]){
  const id=p.relationships&&p.relationships.base_token&&p.relationships.base_token.data&&p.relationships.base_token.data.id;
  if(!id||!id.startsWith('solana_'))continue;
  const addr=id.slice(7),res=num(p.attributes&&p.attributes.reserve_in_usd)||0;
  if(!by[addr])by[addr]={address:addr,name:(p.attributes.name||'').split('/')[0].trim(),reserve:0,pools:0};
  by[addr].reserve+=res;by[addr].pools++}
 return Object.values(by).sort((a,b)=>b.reserve-a.reserve)}
function compareSentence(a,b){
 const ra=num(a.total_reserve_in_usd),rb=num(b.total_reserve_in_usd);
 const ma=num(a.market_cap_usd),mb=num(b.market_cap_usd);
 if(ra===null||rb===null)return 'Pool money is not reported for one of these, so treat the comparison as incomplete.';
 const big=ra>=rb?a:b,small=ra>=rb?b:a,ratio=Math.max(ra,rb)/Math.max(1,Math.min(ra,rb));
 let s=big.name+' has about '+ratio.toFixed(ratio>=10?0:1)+'x more money in its pools than '+small.name+
  ' ('+money(Math.max(ra,rb))+' vs '+money(Math.min(ra,rb))+'), so ordinary trades usually move its price less.';
 if(ma!==null&&mb!==null)s+=' By overall size, '+(ma>=mb?a.name:b.name)+' is the bigger token ('+
  money(Math.max(ma,mb))+' vs '+money(Math.min(ma,mb))+' market cap).';
 return s+' Bigger and deeper does not mean it will go up — it only means the numbers are sturdier.'}
function sparkPoints(closes,w=260,h=64){
 const v=(closes||[]).map(num).filter(x=>x!==null&&x>0);
 if(v.length<2)return '';
 const lo=Math.min(...v),hi=Math.max(...v),rg=hi-lo||hi*0.01||1;
 return v.map((x,i)=>(i/(v.length-1)*w).toFixed(1)+','+(h-4-(x-lo)/rg*(h-8)).toFixed(1)).join(' ')}
// Safety, in plain words. Explains what each trap means and what the data
// says about THIS token. Three levels only: 'ok' (looks okay), 'warn'
// (be careful), 'unknown' (not reported by the data source). No score,
// no verdict, no recommendation — this is an explanation, not due diligence.
// info = CoinGecko token /info attributes (may be null if the call failed),
// t = token attributes (reserve etc.). Missing data is never invented.
function authorityState(v){
 if(v===null||v===undefined||v===''||v==='unknown')return 'unknown';
 if(v==='no'||v===false)return 'off';
 return 'on'} // an address (or 'yes'): somebody still holds the power
function safety(info,t){
 const i=info||{},items=[];
 // Honeypot: the data source flags some tokens, lists others as unknown.
 // Nothing here can prove you can sell — say so plainly.
 const hp=i.is_honeypot;
 items.push({key:'honeypot',icon:'🍯',label:'Honeypot — can you sell it back?',
  plain:'A honeypot is a trap token: buying works, but selling is blocked, so your money gets stuck inside.',
  level:(hp==='yes'||hp===true)?'warn':(hp==='no'||hp===false)?'ok':'unknown',
  status:(hp==='yes'||hp===true)?'Honeypot detected — be careful. CoinGecko\'s data flags this token; selling may be blocked. That is the trap working as designed.':
   (hp==='no'||hp===false)?'Checked: not a honeypot, according to CoinGecko\'s data. A good sign, not a guarantee: this page cannot run a live sell test for you.':
   'Not reported — the data source has not checked this; unknown does not mean scam. It also is not a guarantee you can sell. To check yourself, open the pool and look for real sell trades by other people before you put money in.'});
 const mint=authorityState(i.mint_authority);
 items.push({key:'mint',icon:'🖨️',label:'Mint authority — can they print more?',
  plain:'Mint authority is the power to create brand-new tokens out of thin air. If it still exists, whoever holds it can dilute everyone else\'s share.',
  level:mint==='off'?'ok':mint==='on'?'warn':'unknown',
  status:mint==='off'?'Switched off (revoked). Nobody can print more of this token.':
   mint==='on'?'Still switched on'+(typeof i.mint_authority==='string'&&i.mint_authority.length>12?' (held by '+i.mint_authority+')':'')+'. That key can create new tokens and shrink what your share is worth.':
   'Not reported by the data source, so we cannot tell whether more tokens can still be printed. The data source has not checked this; unknown does not mean scam.'});
 const freeze=authorityState(i.freeze_authority);
 items.push({key:'freeze',icon:'🧊',label:'Freeze authority — can they lock your tokens?',
  plain:'Freeze authority is the power to lock tokens inside other people\'s wallets, so they cannot move or sell them.',
  level:freeze==='off'?'ok':freeze==='on'?'warn':'unknown',
  status:freeze==='off'?'Switched off (revoked). Nobody can freeze your tokens in your wallet.':
   freeze==='on'?'Still switched on'+(typeof i.freeze_authority==='string'&&i.freeze_authority.length>12?' (held by '+i.freeze_authority+')':'')+'. That key could lock your tokens so you cannot sell them.':
   'Not reported by the data source, so we cannot tell whether your tokens could be frozen. The data source has not checked this; unknown does not mean scam.'});
 const holders=i.holders||{},dist=holders.distribution_percentage||{};
 const top10=num(dist.top_10),count=num(holders.count),dev=num(i.developer_holding_percentage);
 let hStatus;
 if(top10===null)hStatus='Not reported by the data source, so we cannot tell how concentrated ownership is.';
 else if(top10>=80)hStatus='The 10 biggest wallets hold '+top10.toFixed(1)+'% of this token'+(count!==null?' (only '+count.toLocaleString('en-US')+' holders reported)':'')+'. If they sell, there is almost nobody on the other side.';
 else if(top10>=50)hStatus='The 10 biggest wallets hold '+top10.toFixed(1)+'% — more than half'+(count!==null?', across '+count.toLocaleString('en-US')+' holders':'')+'. A few sellers could crash the price.';
 else hStatus='The 10 biggest wallets hold '+top10.toFixed(1)+'%'+(count!==null?', spread across '+count.toLocaleString('en-US')+' holders':'')+'. No small group controls it outright.';
 if(dev!==null&&dev>0)hStatus+=' The developer wallet still holds '+dev.toFixed(1)+'%.';
 items.push({key:'holders',icon:'🐋',label:'Big holders — who owns most of it?',
  plain:'If a few wallets own most of a token, they can crash the price by selling, and everyone else is at their mercy.',
  level:top10===null?'unknown':top10>=50?'warn':'ok',status:hStatus});
 const res=num(t&&t.total_reserve_in_usd);
 items.push({key:'pool',icon:'🕳️',label:'Pool money — is there anything to sell into?',
  plain:'Pool money is what you sell into. If it is tiny, selling even a little can crash the price — or there may be almost nothing to get back.',
  level:res===null?'unknown':res>=1e5?'ok':'warn',
  status:res===null?'Not reported by the data source. Unknown pool money means unchecked, not automatically a scam.':
   res>=1e5?money(res)+' sits in its pools, so ordinary sells have something real to sell into.':
   res>=1e4?'Only '+money(res)+' in its pools. Selling can move the price a lot, so what you get back may be far less than the screen price.':
   'Only '+money(res)+' in its pools — very thin. Even a small sell can crash the price, and getting out may return almost nothing.'});
 // Clone token: same name, different address. Judged by evidence, and the
 // search results carry the per-candidate badge; here we teach the check.
 items.push({key:'clone',icon:'👥',label:'Clone token — is this the real one?',
  plain:'Anyone can launch a token with the same name and logo as a famous one. The name proves nothing — the contract address and the data behind it do.',
  level:count!==null&&count>=10000&&top10!==null&&top10<60?'ok':
   count!==null&&count<1000?'warn':'unknown',
  status:count!==null&&count>=10000?
   count.toLocaleString('en-US')+' holders and deep pools are hard to fake — evidence this is the established token. Still compare the full address with the official source; this is evidence, not official verification.':
   count!==null&&count<1000?
   'Only '+count.toLocaleString('en-US')+' holders. If you searched a famous name, this is likely a same-name clone — check the address against the official source before anything else.':
   'Holder data is thin or not reported, so we cannot tell established from clone here. Compare the full address with the official source.'});
 // Rugpull: liquidity pulled / insiders dump. Signs, not proof.
 const res2=num(t&&t.total_reserve_in_usd);
 const rugSigns=[res2!==null&&res<10000,top10!==null&&top10>=80,mint==='on'||freeze==='on']
  .filter(Boolean).length;
 items.push({key:'rugpull',icon:'🧨',label:'Rugpull — could the money vanish?',
  plain:'A rugpull is when the people behind a token pull the pool money out or dump their tokens, and the price collapses to near zero in minutes.',
  level:rugSigns>=2?'warn':rugSigns===1||res2===null||top10===null?'unknown':'ok',
  status:rugSigns>=2?'Several rugpull signs together: '+
   [res2!==null&&res<10000?'tiny pool money ('+money(res2)+')':null,
    top10!==null&&top10>=80?'top 10 wallets hold '+top10.toFixed(1)+'%':null,
    mint==='on'||freeze==='on'?'print/freeze powers still on':null].filter(Boolean).join(', ')+
   '. That combination is how rugpulls usually look before they happen.':
   rugSigns===1?'One rugpull sign is present, the rest look ordinary. Not proof of a scam — a reason to look closer before buying.':
   res2===null||top10===null?'Pool or holder data is not reported, so rugpull signs cannot be checked here. Unknown does not mean scam — it means unchecked.':
   'No classic rugpull signs in this data: real pool money, spread-out holders, print/freeze powers off. That lowers the risk; it never removes it.'});
 const counts={ok:0,warn:0,unknown:0};
 items.forEach(x=>counts[x.level]++);
 return {items,counts,
  summary:counts.warn+' to be careful about, '+counts.unknown+' not reported, '+
   counts.ok+' looking okay — explanations, not a safety score.'}}

// Compact "at a glance" facts: age, buys vs sells, FDV, holders. One plain
// line each; missing data stays "not reported", never invented.
function ageWord(iso,now){
 const t=Date.parse(iso||'');if(!Number.isFinite(t))return null;
 const h=Math.max(0,((now||Date.now())-t)/36e5);
 if(h<1)return 'under an hour old';if(h<48)return 'about '+Math.round(h)+' hours old';
 const d=h/24;if(d<60)return 'about '+Math.round(d)+' days old';
 if(d<730)return 'about '+Math.round(d/30.4)+' months old';
 return 'about '+(d/365).toFixed(1)+' years old'}
function facts(t,pools,info,rate,cur='USD',now){
 const mc=v=>(rate===null||rate===undefined)&&cur!=='USD'?money(v):moneyCur(v,cur,rate);
 const created=(pools||[]).map(x=>x&&x.created).filter(Boolean).sort()[0];
 const age=ageWord(created,now);
 let buys=null,sells=null;
 for(const x of pools||[]){const tx=x&&x.txns24;if(!tx)continue;
  if(num(tx.buys)!==null)buys=(buys||0)+num(tx.buys);
  if(num(tx.sells)!==null)sells=(sells||0)+num(tx.sells)}
 const holders=info&&info.holders?num(info.holders.count):null;
 const top10=info&&info.holders&&info.holders.distribution_percentage?
  num(info.holders.distribution_percentage.top_10):null;
 return [
  {icon:'🎂',title:'Age (oldest pool)',big:age||'not reported',
   text:age?'How long its oldest trading pool has existed. Brand-new tokens have no track record yet.':
    'CoinGecko did not report when its pools were created.'},
  {icon:'🛒',title:'Buys vs sells (24h)',
   big:(buys===null&&sells===null)?'not reported':
    (buys||0).toLocaleString('en-US')+' buys · '+(sells||0).toLocaleString('en-US')+' sells',
   text:(buys===null&&sells===null)?'CoinGecko did not report trade counts for its top pools.':
    'Real sell trades matter: a token nobody can sell shows buys but almost no sells.'},
  {icon:'🧮',title:'Fully diluted value (FDV)',big:mc(t&&t.fdv_usd,cur,rate),
   text:num(t&&t.fdv_usd)===null?'CoinGecko did not report FDV for this token.':
    'What it would cost if every token that can ever exist were already out. Far above market cap means many tokens are still to come.'},
  {icon:'👥',title:'Holders',
   big:holders===null?'not reported':holders.toLocaleString('en-US')+' wallets',
   text:holders===null?'CoinGecko did not report a holder count.':
    top10===null?'How many wallets hold it. More holders usually means ownership is spread wider.':
    'How many wallets hold it; the top 10 hold '+top10.toFixed(1)+'%.'}]}


// Authenticity evidence for same-name search results. Evidence, never
// official verification: holders are hard to fake, a single pool reserve
// figure is not (clone CLMM pools can look huge), so holders weigh most.
function authenticity(cands){
 const scored=(cands||[]).map(c=>{
  const holders=num(c.holders),pools=num(c.pools)||0,res=num(c.reserve);
  let score=0;const why=[];
  if(holders!==null){score+=Math.log10(holders+1)*3;
   why.push(holders.toLocaleString('en-US')+' holders')}
  if(pools>0){score+=Math.min(pools,12)*0.35;why.push(pools+' pools')}
  if(c.mintOff){score+=1.5;why.push('print power off')}
  if(c.freezeOff){score+=1.5;why.push('freeze power off')}
  if(res!==null&&res>0)score+=Math.min(Math.log10(res+1),6)*0.5;
  return {...c,score:Math.round(score*10)/10,evidence:why}});
 scored.sort((a,b)=>b.score-a.score);
 const top=scored[0];
 return scored.map((c,i)=>{
  const holders=num(c.holders),topH=top?num(top.holders):null;
  let badge=null;
  if(i===0&&scored.length>1&&top.score-(scored[1].score||0)>=2)
   badge={kind:'real',label:'Likely the real one',
    reason:'Evidence: '+c.evidence.join(', ')+'. Not official verification — still check the address.'};
  else if(i>0&&holders!==null&&topH!==null&&holders<Math.max(1000,topH*0.01))
   badge={kind:'clone',label:'Clone risk — same name, tiny following',
    reason:'Only '+holders.toLocaleString('en-US')+' holders vs '+
     topH.toLocaleString('en-US')+' for the strongest match. Same name proves nothing.'};
  return {...c,badge}})}

// Top holders list: address + % + label ONLY when CoinGecko reports one.
// Labels are never invented; null stays "label not reported".
function topHolders(raw){
 const list=raw&&raw.data&&raw.data.attributes&&raw.data.attributes.holders;
 if(!Array.isArray(list)||!list.length)return null;
 return list.slice(0,10).map(h=>({
  rank:num(h.rank),address:String(h.address||''),
  pct:num(h.percentage),value:num(h.value),
  label:(typeof h.label==='string'&&h.label.trim())?h.label.trim():null}))}
module.exports={authenticity,topHolders,ageWord,facts,holderDetail,num,money,price,rupiah,CURRENCIES,fmtCur,moneyCur,sizeWord,liquidityWord,explain,checklist,rankCandidates,compareSentence,sparkPoints,safety,authorityState,verdictLine,whereTrades,dexName,priceChange24,chartPoints};

// Holder detail: count + distribution buckets CoinGecko reports for Solana
// (top_10, 11_20, 21_40, rest). No top-1/top-5 split exists in the source,
// so none is invented; missing buckets stay null -> "not reported".
function holderDetail(info){
 const h=(info&&info.holders)||{},dist=h.distribution_percentage||{};
 const buckets=[['Top 10 wallets',num(dist.top_10)],['Wallets 11–20',num(dist['11_20'])],
  ['Wallets 21–40',num(dist['21_40'])],['Everyone else',num(dist.rest)]]
  .map(([label,pct])=>({label,pct}));
 const count=num(h.count),top10=buckets[0].pct,dev=num(info&&info.developer_holding_percentage);
 const verdict=top10===null?'CoinGecko did not report how ownership is spread, so treat concentration as unchecked — unknown does not mean scam.':
  top10>=80?'Almost everything sits in 10 wallets. If they sell, there is almost nobody on the other side.':
  top10>=50?'More than half sits in 10 wallets. A few sellers could crash the price.':
  'Ownership is spread out: no small group of wallets controls this token outright.';
 return {count,top10,buckets,dev,verdict,
  countText:count===null?'not reported':count.toLocaleString('en-US')+' wallets',
  top10Text:top10===null?'not reported':top10.toFixed(1)+'% in top 10'}}

// One-sentence plain verdict at the top of the result: safety counts + pool
// depth + holder spread. No score, no recommendation — a reading guide.
function verdictLine(info,t){
 const s=safety(info,t),c=s.counts,res=num(t&&t.total_reserve_in_usd);
 const h=holderDetail(info);
 const pool=res===null?'pool money not reported':liquidityWord(res)+' pool money ('+money(res)+')';
 const holders=h.count===null?'holder count not reported':
  h.count.toLocaleString('en-US')+' holders'+(h.top10===null?'':', top 10 hold '+h.top10.toFixed(1)+'%');
 const warn=c.warn===0?'no safety warnings':c.warn+' safety warning'+(c.warn>1?'s':'')+' to read first';
 const unk=c.unknown===0?'every check reported':c.unknown+' check'+(c.unknown>1?'s':'')+' not reported (unknown does not mean scam)';
 return 'In one line: '+pool+', '+holders+', '+warn+', and '+unk+
  '. That is a summary of the numbers below, not a recommendation.'}

// "Where does it trade?" CoinGecko only reports data — nobody can trade on
// CoinGecko or on this page. Trading happens in these DEX pools on Solana.
// No trade buttons, no wallet, no affiliate links; pool address is plain
// text the user can verify. Missing volume/reserve stays "not reported".
const DEX_NAMES={'pump-fun':'pump.fun','pump-swap':'PumpSwap','raydium':'Raydium',
 'orca':'Orca','meteora':'Meteora','zerofi':'ZeroFi','phoenix':'Phoenix',
 'openbook':'OpenBook','lifinity':'Lifinity','saber':'Saber','mercurial':'Mercurial'};
function dexName(id){
 if(!id)return 'not reported';
 if(DEX_NAMES[id])return DEX_NAMES[id];
 return String(id).split(/[-_]/).map(w=>w?w[0].toUpperCase()+w.slice(1):w).join(' ')}
function whereTrades(pools,rate,cur='USD'){
 const mc=v=>(rate===null||rate===undefined)&&cur!=='USD'?money(v):moneyCur(v,cur,rate);
 const rows=(pools||[]).filter(p=>p&&p.name).map(p=>({
  dex:dexName(p.dex),pair:p.name,address:p.address||null,
  reserve:num(p.reserve),volume24:num(p.volume24),change24:num(p.change24)}))
  .sort((a,b)=>(b.reserve||0)-(a.reserve||0));
 const total=rows.reduce((s,r)=>s+(r.reserve||0),0);
 return {note:'CoinGecko only reports this data — you cannot trade on CoinGecko, '+
   'and this page cannot trade either. Trading happens in these DEX pools on Solana. '+
   'There is no buy button here on purpose: read first, decide elsewhere.',
  rows:rows.map(r=>({...r,
   reserveText:r.reserve===null?'not reported':mc(r.reserve,cur,rate),
   volumeText:r.volume24===null?'not reported':mc(r.volume24,cur,rate)+' in 24h',
   shareText:(r.reserve===null||total<=0)?'not reported':
    Math.round(r.reserve/total*100)+'% of listed pool money'}))}}

// 24h price change from hourly closes of the deepest pool. Null when the
// data does not support it — never invented.
function priceChange24(closes){
 const v=(closes||[]).map(num).filter(x=>x!==null&&x>0);
 if(v.length<2)return null;
 return (v[v.length-1]/v[0]-1)*100}
// Interactive chart geometry: points with values for hover readout.
function chartPoints(closes,w=720,h=220){
 const v=(closes||[]).map(num).filter(x=>x!==null&&x>0);
 if(v.length<2)return [];
 const lo=Math.min(...v),hi=Math.max(...v),rg=hi-lo||hi*0.01||1;
 return v.map((x,i)=>({x:+(i/(v.length-1)*w).toFixed(1),
  y:+(h-14-(x-lo)/rg*(h-28)).toFixed(1),v:x}))}
