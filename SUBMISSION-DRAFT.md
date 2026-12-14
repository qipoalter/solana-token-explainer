# Submission draft — Consumer Apps (copy-ready)

Listing: https://superteam.fun/earn/listing/long-tail-consumer-apps-with-coingecko-data/
Deadline: 16 Dec 2026 06:59 WIB. Submit manual oleh user; cek kredit di form.

## Title
Solana Token Explainer — any Solana token, in plain words

## Description
Paste any Solana token and get a clear answer without jargon: price in USD
and your chosen currency (12 options, US dollars by default, live
CoinGecko rate), how big the token really is, how much real money sits in
its pools, and a "before you buy, understand this" checklist. Search by
name or contract address; results are grouped by token and ranked by pool
money so same-name clones with empty pools sink, with the full contract
address always shown. Compare two tokens side by side — a healthy token
against a problem token, safety lines included — save a watchlist with local price alerts, copy any address
a summary card as a PNG. A "Safety, in
plain words" panel explains honeypots, mint/freeze authority, big holders
and thin pool money — looks okay, be careful, or honestly "not reported"
when CoinGecko lists honeypot status as unknown; no score, no verdict. A one-sentence short version sits at the top of every result, an interactive
24-hour price chart (hover any hour, change badge) shows history without
promising anything, and a "Where does it trade?" panel lists the DEX pools
with pool money and 24h volume — CoinGecko only reports data, trading happens
in those DEX pools, never here. Attribution is a "Data powered by" badge
with the official CoinGecko logo, linked to coingecko.com, in the header
and footer. No wallet,
no trading, no predictions, no advice — built for people new to crypto.
Live CoinGecko Onchain data, zero dependencies, 38 offline tests, missing
values shown as "not reported", never zero.
(Koreksi 14 Des malam: versi lama menyebut 6 test dan USD+IDR saja.)

## Form fields
- Link to Your Submission: github.com/qipoalter/solana-token-explainer (setelah repo dibuat)
- Public GitHub repository: sama
- Demo video: youtu.be/<link setelah upload Unlisted>
- Tweet Link: x.com/qipoalter/status/<setelah posting>
- Project name and one-line pitch: Solana Token Explainer — paste any Solana token and understand it in plain words: price in USD by default (12 currencies), real size, pool money, and what to check before buying. No jargon, no advice, no wallet.
- What role does Coingecko API play: Sole live data source — onchain pool search (grouped/ranked anti-clone), Solana token + top pools (price, market cap, reserve, volume), and simple price for the USD→IDR rate. Cached 60s; missing values never read as zero; labels are ours and the UI says so. Attribution badge uses the official CoinGecko logo ("Data powered by", linked to coingecko.com) in header and footer.
- How does your project use Solana: All data is Solana onchain tokens/DEX pools identified by contract address; read-only, no wallet connection.
- Team X handles: @qipoalter
- Feedback: Search returns pools, not tokens, so grouping/ranking by base token is on the builder; a token-level search with reserve would help consumer apps. Missing numeric fields must be excluded, never zero.
- Anything Else: Separate project from my AI Agents (AIDA Lens), Analytics (Survival Index) and Trading entries, per multi-track rules.

## Demo script (~90 detik)
1. (0–15s) Masalah: halaman token penuh jargon; pemula tidak tahu angka itu besar atau kecil.
2. (15–35s) Ketik BONK, hasil pencarian terurut pool money, klon tenggelam, alamat tampil penuh.
3. (35–60s) Kartu bahasa awam: harga USD + Rupiah, market cap, pool money, volume 24 jam.
4. (60–80s) Checklist "before you buy" + tabel pool.
5. (80–90s) Method/limitations, atribusi CoinGecko, reproduce dari repo.


## Update 14 Des malam — search-first + compare
Layar awal kosong (preset chips dihapus); user mengetik token, hasil tampil dengan alamat lengkap. Fitur compare dua token berdampingan (USD+Rupiah, pool money, market cap, volume, checklist, sparkline 24 jam dari OHLCV pool terdalam, kalimat perbandingan awam). Demo v5: output/demo-v5.mp4 (100 detik).

## Update 14 Des malam — demo v3 lengkap + pilihan mata uang
Selector mata uang 12 pilihan (USD, USD default, EUR, GBP, JPY, SGD, MYR, PHP, THB, VND, INR, BRL) dengan kurs live CoinGecko; semua angka uang termasuk compare mengikuti pilihan. Selector mata uang kini persisten di sticky header (label "Currency" + dropdown 12 mata uang, selalu terlihat sejak layar kosong sampai compare) dan transisi UI halus (hasil/kartu/compare fade-slide bertahap, angka flash saat ganti mata uang). Demo v5 (output/demo-v4.mp4, 93 detik) menunjukkan alur pemakaian smooth: kursor bergerak, mengetik BONK huruf demi huruf, klik hasil beralamat, kartu tampil bertahap, buka dropdown currency yang selalu terlihat, pilih EUR, angka berubah, ketik compare dogwifhat, perbandingan masuk halus, checklist, tabel pool, method, penutup.

## Update 14 Des malam — dengar, favorit, kartu PNG
Tiga fitur consumer baru: (1) tombol "Listen to the explanation" — Web Speech
API bahasa Inggris membacakan ringkasan awam (nama, harga mata uang terpilih,
pool money, checklist inti, tanpa rekomendasi), indikator berbicara + tombol
stop, pesan ramah bila browser tidak mendukung; (2) riwayat token terakhir +
favorit di localStorage — chip bisa diklik dengan alamat lengkap (anti-klon),
layar awal tetap search-first kosong untuk pengunjung baru karena chip hanya
dari pilihan user sendiri, tombol favorit di kartu, hapus riwayat
mempertahankan favorit; (3) bagikan kartu ringkasan sebagai gambar PNG
1200×630 via canvas (nama, alamat singkat, harga, pool money, market cap,
volume 24j, sparkline, atribusi CoinGecko) dengan tombol download + Web Share
bila tersedia. Logika murni di public/features.js ditest offline; total
21/21 test lulus, scan secret bersih. Demo v6: output/demo-v6.mp4 (126 detik)
menunjukkan alur v5 + segmen dengar/favorit/kartu PNG/chip riwayat.

## Update 14 Des malam — panel keamanan bahasa awam
"Safety, in plain words" per token + ringkas di compare + dibacakan tombol
listen: honeypot (bisa dibeli tidak bisa dijual; data CoinGecko sering
"unknown" → ditampilkan jujur "not reported by the data source", tanda-tanda
risiko, cara user memeriksa pool sendiri; tidak ada tes jual langsung dan
itu dinyatakan terbuka), mint authority (cetak token baru), freeze authority
(bekukan token orang), konsentrasi 10 holder teratas + jumlah holder, pool
money sangat tipis. Field nyata: /info is_honeypot, mint_authority,
freeze_authority, holders.distribution_percentage.top_10, holders.count,
developer_holding_percentage. Tiga tingkat: looks okay / be careful / not
reported. Bukan skor risiko ala AIDA Lens, tanpa rekomendasi. Uji live BONK:
mint/freeze revoked, top-10 40,4% dari 1.015.254 holder, pool $1,25M,
honeypot not reported. Token tipis CHIPS: top-10 100% (2 holder), pool
$2,5k → 2 warn. Test 28/28, scan secret bersih. Demo v7:
output/demo-v7.mp4 (134 detik).

## Update 14 Des malam — final: tanpa Listen, at-a-glance, compare dua kolom
Fitur Listen dihapus. Ditambah panel compact "At a glance" (umur pool
tertua, buys vs sells 24 jam, FDV, holder + konsentrasi) dan kolom DEX di
tabel pool, semua data nyata CoinGecko, "not reported" bila kosong. Layout
satu halaman scroll; compare side-by-side dua kolom lengkap struktur sama
(BONK asli DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263 vs klon BONK
BonkUg9t46HnxF4erZzmnB4Ae6oEcDS4V66zqUoUhwWY: 85 holder, top-10 100%,
total reserve $20,60, honeypot/mint/freeze not reported). Badge
"Likely the real one" vs "Clone risk" berbasis bukti holder/pool/authority,
bukan verifikasi resmi. Panel risiko 7 item termasuk clone + rugpull,
daftar top holders berlabel hanya bila dilaporkan. Demo v12 output/demo-v12.mp4 (125 detik): tombol Search, verdict satu kalimat, chart hover + badge -0.77%, panel Where does it trade (Orca/Meteora/ZeroFi, CoinGecko hanya data), kausalitas kursor, compare BONK asli vs klon BONK, wording honeypot tidak ambigu.
wording honeypot tidak ambigu. Test 37/37, scan secret bersih.

## Update 14 Des malam — logo resmi CoinGecko, demo v13
Badge atribusi header + footer diganti: teks "Data powered by" + logo resmi
CoinGecko (aset public/coingecko-logo-white.svg disalin apa adanya dari aset
static resmi CoinGecko, tanpa modifikasi warna/bentuk; sumber persis dicatat
di README), hyperlink https://www.coingecko.com, simetris. Ikon gecko buatan
sendiri dan teks CoinGecko manual dihapus. Demo v13 output/demo-v13.mp4
(125 detik): badge logo resmi tampil persisten di header dan besar di
penutup; alur, kausalitas kursor, caption karaoke, narasi sama seperti v12.
Test 38/38, scan secret bersih.
