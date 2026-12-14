
const http=require('http'),fs=require('fs'),path=require('path'),{execFile}=require('child_process');
const T=require('./translate');
const PORT=process.env.PORT||3210,KEY=process.env.COINGECKO_API_KEY||'',HELPER=process.env.COINGECKO_HELPER||'';
const cache=new Map();
function cg(p){
 const hit=cache.get(p); if(hit&&Date.now()-hit.t<60000)return Promise.resolve(hit.v);
 const done=v=>{cache.set(p,{t:Date.now(),v});return v};
 if(HELPER)return new Promise((res,rej)=>execFile('python3',[HELPER,p],{timeout:30000,maxBuffer:8e6},
  (e,so)=>e?rej(new Error('upstream')):res(done(JSON.parse(so)))));
 if(!KEY)return Promise.reject(Object.assign(new Error('no-key'),{code:'NO_KEY'}));
 return fetch('https://pro-api.coingecko.com'+p,{headers:{'x-cg-pro-api-key':KEY},
  signal:AbortSignal.timeout(15000)}).then(async r=>{
   if(!r.ok)throw new Error('upstream '+r.status);return done(await r.json())})}
async function rate(cur){const c=cur.toLowerCase();
 try{const d=await cg('/api/v3/simple/price?ids=usd-coin&vs_currencies='+c+',usd');
 const u=d['usd-coin'];return u&&u.usd&&u[c]?u[c]/u.usd:null}catch{return null}}
function send(res,code,obj){res.writeHead(code,{'Content-Type':'application/json',
 'X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(obj))}
const ADDR=/^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const server=http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://x');
 try{
  if(u.pathname==='/api/health')return send(res,200,{ok:true,live:!!(KEY||HELPER)});
  if(u.pathname==='/api/search'){
   const q=(u.searchParams.get('q')||'').trim().slice(0,60);
   if(!q)return send(res,400,{error:'Type a token name or paste a contract address.'});
   if(ADDR.test(q)){const d=await cg('/api/v3/onchain/networks/solana/tokens/'+q+'?include=top_pools');
    const t=d.data.attributes;const pools=(d.included||[]).length;
    return send(res,200,{candidates:[{address:t.address||q,name:t.name||'Token',symbol:t.symbol||'',
     reserve:T.num(t.total_reserve_in_usd),pools}]})}
   const d=await cg('/api/v3/onchain/search/pools?query='+encodeURIComponent(q));
   const cands=T.rankCandidates(d.data).slice(0,6);
   // Enrich with holder/authority evidence so same-name clones can be
   // told apart from the established token (fail-safe per candidate).
   await Promise.all(cands.map(async c=>{
    try{const info=await cg('/api/v3/onchain/networks/solana/tokens/'+c.address+'/info')
      .then(x=>x&&x.data&&x.data.attributes||null);
     if(info){c.holders=T.num(info.holders&&info.holders.count);
      c.mintOff=T.authorityState(info.mint_authority)==='off';
      c.freezeOff=T.authorityState(info.freeze_authority)==='off'}}catch{}}));
   return send(res,200,{candidates:T.authenticity(cands)})}
  if(u.pathname==='/api/token'){
   const a=u.searchParams.get('address')||'';
   const cur=(u.searchParams.get('currency')||'USD').toUpperCase();
   if(!T.CURRENCIES.includes(cur))return send(res,400,{error:'Unsupported currency.'});
   if(!ADDR.test(a))return send(res,400,{error:'That does not look like a Solana token address.'});
   const [d,r,info,topH]=await Promise.all([
     cg('/api/v3/onchain/networks/solana/tokens/'+a+'?include=top_pools'),rate(cur),
     // Safety fields (mint/freeze authority, honeypot flag, holder spread).
     // Fail-safe: if /info does not answer, the panel says "not reported"
     // instead of breaking the whole translation.
     cg('/api/v3/onchain/networks/solana/tokens/'+a+'/info')
       .then(x=>x&&x.data&&x.data.attributes||null).catch(()=>null),
     cg('/api/v3/onchain/networks/solana/tokens/'+a+'/top_holders').catch(()=>null)]);
   const t=d.data.attributes;
   const pools=(d.included||[]).map(p=>({name:p.attributes.name,address:p.attributes.address,
     dex:p.relationships&&p.relationships.dex&&p.relationships.dex.data&&p.relationships.dex.data.id||null,
     reserve:T.num(p.attributes.reserve_in_usd),
     volume24:T.num(p.attributes.volume_usd&&p.attributes.volume_usd.h24),
     change24:T.num(p.attributes.price_change_percentage&&p.attributes.price_change_percentage.h24),
     txns24:p.attributes.transactions&&p.attributes.transactions.h24||null,
     created:p.attributes.pool_created_at}));
   let spark=null;const deep=pools.filter(p=>p.address&&p.reserve!==null).sort((x,y)=>y.reserve-x.reserve)[0];
   if(deep){try{const o=await cg('/api/v3/onchain/networks/solana/pools/'+deep.address+'/ohlcv/hour?aggregate=1&limit=24');
    spark=(o.data.attributes.ohlcv_list||[]).slice().reverse().map(c=>c[4])}catch{spark=null}}
   return send(res,200,{spark,token:{name:t.name,symbol:t.symbol,address:t.address,
     image:t.image_url,price_usd:t.price_usd,market_cap_usd:t.market_cap_usd,
     fdv_usd:t.fdv_usd,total_reserve_in_usd:t.total_reserve_in_usd,volume_usd:t.volume_usd},
     currency:cur,rate:r,idrRate:cur==='IDR'?r:null,cards:T.explain(t,r,cur),checklist:T.checklist(t),
     safety:T.safety(info,t),topHolders:T.topHolders(topH),facts:T.facts(t,pools,info,r,cur),holders:T.holderDetail(info),pools,
     verdict:T.verdictLine(info,t),where:T.whereTrades(pools,r,cur),
     change24:T.priceChange24(spark)??(deep?deep.change24:null),
     fetchedAt:new Date().toISOString()})}
  const file=u.pathname==='/'?'index.html':u.pathname.slice(1);
  const pub=path.join(__dirname,'..','public');
  const fp=path.join(pub,path.normalize(file));
  if(!(fp===pub||fp.startsWith(pub+path.sep))||!fs.existsSync(fp)||!fs.statSync(fp).isFile())
   return send(res,404,{error:'not found'});
  const mime=fp.endsWith('.html')?'text/html; charset=utf-8':
   fp.endsWith('.js')?'text/javascript; charset=utf-8':
   fp.endsWith('.svg')?'image/svg+xml; charset=utf-8':'text/plain; charset=utf-8';
  res.writeHead(200,{'Content-Type':mime,'X-Content-Type-Options':'nosniff',
   'Referrer-Policy':'no-referrer'});res.end(fs.readFileSync(fp));
 }catch(e){send(res,e.code==='NO_KEY'?503:502,
   {error:e.code==='NO_KEY'?'Add COINGECKO_API_KEY to .env to load live data.':'CoinGecko did not answer. Try again in a moment.'})}});
if(require.main===module)server.listen(PORT,()=>console.log('Solana Token Explainer on http://localhost:'+PORT));
module.exports=server;
