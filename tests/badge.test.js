const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'public','index.html'),'utf8');

test('attribution badge: official CoinGecko logo, header + footer, linked',()=>{
 const badges=html.match(/<a class="cgbadge[^"]*" href="https:\/\/www\.coingecko\.com"[^>]*><span class="cgby">Data powered by<\/span><img src="coingecko-logo-white\.svg" alt="CoinGecko"><\/a>/g);
 assert.equal(badges&&badges.length,2,'header and footer badges use the official logo asset');
 // the old home-drawn gecko icon and hand-typed wordmark must be gone
 assert.doesNotMatch(html,/id="cgg"|class="cgtext"|<b>CoinGecko<\/b>/);
 // the asset ships in public/ and is the official combination mark
 const svg=fs.readFileSync(path.join(root,'public','coingecko-logo-white.svg'),'utf8');
 assert.match(svg,/<svg width="2344" height="512" viewBox="0 0 2344 512"/);
 assert.match(svg,/fill="#4BCC00"/); // official symbol green, unmodified
 // server must serve it as an image, not plain text
 const server=fs.readFileSync(path.join(root,'src','server.js'),'utf8');
 assert.match(server,/endsWith\('\.svg'\)\?'image\/svg\+xml/);
});
