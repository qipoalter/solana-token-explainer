# Solana Token Explainer

**Any Solana token, translated into plain words.**

Search-first: nothing is pre-loaded, and the action button simply says **Search**.
At the top of every result, a one-sentence **short version** sums up pool depth,
holder spread and safety counts in plain words — no score, no recommendation.
A **"Where does it trade?"** panel lists the DEX pools (DEX, pair, pool money,
24h volume, share of listed pool money) and says plainly: CoinGecko only
reports data, you cannot trade on CoinGecko or here; trading happens in those
DEX pools. No buy button, no wallet, no affiliate links. A sticky header keeps the **Currency** dropdown (12 options, USD by default) visible at all times, and results, cards and the compare view fade/slide in smoothly. Type a token name or paste its address and get a clear answer without jargon: what one
token costs in **US dollars and your chosen currency** (12 options, US dollars by default), how big the whole token
really is, how much real money sits in its trading pools, and a short
"before you buy, understand this" checklist. No wallet, no trading, no
predictions, no buy/sell advice — built for people new to crypto.

![Search and plain-language cards](docs/screenshots/home.svg)
![Checklist and pools](docs/screenshots/checklist.svg)
![Safety, in plain words](docs/screenshots/safety.svg)

## Design

CoinGecko green is the primary brand accent, blended tastefully with the
Solana purple-to-green gradient over a deep-ink background with soft glows:
glass sticky header with a "Data powered by" attribution pill carrying the
official CoinGecko logo (combination mark: coloured symbol + white wordmark),
linked to https://www.coingecko.com — the same badge repeats in the footer —
gradient headline, deep shadowed
cards with hover lift, colour-coded safety panels, and a compare view where
the healthy column glows green and the problem column amber. Compact, one
scrolling page, readable for a first-time user.

## Why

Token pages show market cap, liquidity and volume as raw numbers. A beginner
cannot tell whether "$165M market cap, $1.25M reserve" is big or tiny, safe
or fragile. This app turns each number into one honest sentence, and ranks
same-name search results by real pool money so empty-pool clones sink — while
always showing the full contract address to compare with the official source.

## Run it

```bash
cp .env.example .env   # add your CoinGecko API key
npm start              # http://localhost:3210
npm test               # 38 offline tests
```

Zero dependencies; Node 18+ only. The key stays server-side in `.env`
(git-ignored) and is never sent to the browser.

## How CoinGecko API is used

- `GET /onchain/search/pools?query=` — find pools by name; results are grouped
  by base token (Solana only) and ranked by total reserve as anti-clone basics.
- `GET /onchain/networks/solana/tokens/{address}?include=top_pools` — price,
  market cap, FDV, total reserve, 24h volume and the top pools.
- `GET /simple/price?ids=usd-coin&vs_currencies=<cur>,usd` — live rate for the
  user-selected currency (USD, IDR, EUR, GBP, JPY, SGD, MYR, PHP, THB, VND,
  INR, BRL; default USD). Price, market cap, pool money, volume, pool table
  and compare cards all follow the selector.
- `GET /onchain/networks/solana/pools/{pool}/ohlcv/hour` — 24 hourly closes of
  the deepest pool for the interactive 24-hour price chart (hover any hour; 24h change badge, history not a promise).
- `GET /onchain/networks/solana/tokens/{address}/info` — safety fields for the
  plain-words panel: `is_honeypot`, `mint_authority`, `freeze_authority`,
  holder count/distribution and developer holding. If this call fails, the
  panel reports "not reported" instead of breaking the translation.

Responses are cached for 60 seconds. Missing values are shown as
"not reported", never as zero. Explanation labels ("deep", "very thin", …)
are ours, not CoinGecko fields, and the UI says so. Data is attributed to
CoinGecko wherever it is shown, with a "Data powered by" badge using the
official CoinGecko logo in the header and footer, linked to
https://www.coingecko.com. The logo asset ships unmodified as
`public/coingecko-logo-white.svg`, copied as-is (no recolouring, no reshaping)
from CoinGecko's official static asset
https://static.coingecko.com/s/coingecko-logo-white-750bdea438e850281f784dffc8f4fd498415754f088d655a1140849745cb66ac.svg
(the Brand Kit at brand.coingecko.com was Cloudflare-blocked for direct
download, so the official static asset was used instead).

## How Solana is used

Everything is Solana onchain data: tokens and DEX pools on the `solana`
network, identified by their Solana contract address. The app is read-only —
it never connects a wallet or signs anything.

## Compare two tokens

Pick a second token in the compare slot and both appear side by side in one
scrolling page, each column complete with the same structure: identity and
full address, price in USD + selected currency, market cap, pool money, 24h
trading, at-a-glance facts (age, buys vs sells, FDV, holders), checklist,
safety panel, and pools — then one plain comparison sentence. Bigger/deeper
is explained as sturdier numbers — never as a reason to buy.

## Watchlist, price alerts, copy address

- **⭐ Watchlist + recents** — tokens you picked yourself appear as clickable
  chips (full contract address on every chip, anti-clone), saved only in this
  browser's `localStorage`. First-time visitors still see the empty
  search-first screen — no preset tokens. Star a token from its card;
  "Clear history" removes recents and keeps the watchlist.
- **🔔 Local price alerts** — set "tell me here if it moves ±5/10/25/50%"
  from today's USD price. The alert is saved in this browser and checked
  whenever the page opens or the token data refreshes; the chip and the
  token page show the move since you set it and flag "alert hit". Honest
  limit: there is no backend, so it cannot email or push you.
- **⧉ Copy address** — every address (search results, token page, both
  compare columns, DEX pool addresses) has a one-tap Copy button with
  visible "✓ Copied" feedback, so a found address can be pasted anywhere.

The pure logic (`public/features.js`) is shared by the page and the offline
tests, so history capping, alert triggering and copy handling are pinned
by unit tests.

## Safety, in plain words

Every token gets a safety panel that explains each trap in one sentence and
then says what the data shows for this token:

- **Honeypot** — a token you can buy but cannot sell. CoinGecko flags some
  tokens and lists others as `unknown`; when it is unknown the panel says
  "not reported by the data source", explains that nobody here has proven you
  can sell, lists the warning signs (almost no recent sells, tiny pool money,
  one wallet holding nearly everything) and how to check the pool yourself.
  This app never runs a live sell test, and it says so.
- **Mint authority** — the power to print new tokens and dilute everyone.
- **Freeze authority** — the power to lock tokens in other people's wallets.
- **Big holders** — top-10 wallet share and holder count, in plain words.
- **Pool money** — whether there is anything real to sell into.

Three answers only: looks okay, be careful, or not reported. No score, no
verdict, no recommendation — an explanation, not due diligence. The compare
view shows the same five lines in both columns, so a healthy token and a
problem token can be compared line by line.

## Limitations

Pool reserve is a snapshot, not a promise you can sell at that price. Market
cap can be missing for brand-new tokens. Same-name clones exist; ranking by
pool money helps but the address check is the real protection. This is an
explainer, not financial advice.

Built during the Superteam Long Tail hackathon (Consumer Apps track), Dec 2026.


Update 14 Des malam: placeholder kedua kolom token "Type token name or contract address…"; pencarian via contract address Solana berfungsi (hasil menampilkan nama, alamat lengkap, pool money). Demo v5 (output/demo-v5.mp4, 100 detik) menunjukkan paste contract address di slot compare.

Update 14 Des malam (pengembangan): tombol dengar penjelasan (Web Speech API
Inggris + stop + indikator berbicara, gagal-aman), riwayat + favorit
localStorage (chip beralamat lengkap, layar awal tetap kosong untuk pengunjung
baru, hapus riwayat mempertahankan favorit), dan bagikan kartu ringkasan PNG
1200×630 (canvas, sparkline, atribusi CoinGecko, download + Web Share).
Test 21/21. Demo v6: output/demo-v6.mp4 (126 detik).

Update 14 Des malam (keamanan): panel "Safety, in plain words" per token +
ringkas di compare — honeypot (jujur: tidak bisa dibuktikan dari data ini,
status unknown = "not reported", tanda risiko + cara cek sendiri), mint
authority, freeze authority, konsentrasi holder teratas, pool money tipis.
Data nyata dari CoinGecko token /info (is_honeypot, mint/freeze authority,
holders distribution, developer holding); tiga tingkat: looks okay / be
careful / not reported. Tanpa skor risiko, tanpa rekomendasi. Uji live:
BONK 4 okay + honeypot not reported; token tipis CHIPS 2 warn (top-10 100%,
pool $2.5k). Test 28/28. Demo v7: output/demo-v7.mp4 (134 detik).

Update 14 Des malam (final): fitur Listen dihapus atas feedback user. Panel
"At a glance" compact ditambah dari data nyata: umur pool tertua, buys vs
sells 24 jam (transaksi pool teratas), FDV, jumlah holder + konsentrasi
top-10; tabel pool menampilkan DEX. Satu halaman scroll: identitas, harga
multi-mata-uang + sparkline, kartu metrik, at-a-glance, checklist, Safety,
pool, lalu compare side-by-side dua kolom lengkap (aman vs bermasalah),
kalimat perbandingan, method/limitations/atribusi. Contoh live: BONK umur
pool ~7 bulan, 3.927 buys vs 4.951 sells, 1.015.254 holder; Chip
Chameleon (CHIPS, 6zgR2j1Ba19egjWKKFkMq7x8WNoTpsBpWVcocLRTpump) umur
~2 jam, 34 buys vs 18 sells, 2 holder top-10 100%, pool $2.481, honeypot
unknown, mint/freeze revoked. Test 37/37. Demo v12: output/demo-v12.mp4 (125 detik, badge gecko CoinGecko simetris, hint search/paste, mengetik ritme manusia + caret, watchlist + copy address + price alert, verdict, hover chart, where-it-trades, compare BONK asli vs klon BONK).

Update 14 Des malam (logo resmi): badge atribusi header + footer kini teks
"Data powered by" + logo resmi CoinGecko (combination mark simbol berwarna +
wordmark putih), hyperlink https://www.coingecko.com, simetris — menggantikan
ikon gecko SVG buatan sendiri dan teks CoinGecko manual. Aset
public/coingecko-logo-white.svg disalin apa adanya dari aset static resmi
CoinGecko https://static.coingecko.com/s/coingecko-logo-white-750bdea438e850281f784dffc8f4fd498415754f088d655a1140849745cb66ac.svg
(Brand Kit brand.coingecko.com terhalang Cloudflare untuk unduhan langsung);
server menyajikannya sebagai image/svg+xml. Test 38/38 (termasuk
tests/badge.test.js yang mengunci badge header+footer dan aset resmi).
Demo v13: output/demo-v13.mp4 (125 detik, badge logo resmi simetris tampil
persisten di header dan besar di penutup; alur, kausalitas kursor, caption
karaoke sinkron, dan narasi sama seperti v12).
