# Audit mayor/minor — 14 Des 2026

## Mayor (diperbaiki)
1. Nilai hilang terbaca nol: `Number(null)`/`Number('')` = 0 membuat market
   cap/reserve kosong tampil "$0.00" dan rupiah "Rp0.00". `num()` kini
   mengembalikan null untuk null/undefined/''; UI menampilkan "not reported".
   Terbukti oleh test yang gagal sebelum perbaikan.
2. Anti-klon: hasil search CoinGecko adalah pool lintas jaringan (BONK di BSC
   muncul). Kandidat kini Solana saja, digroup per base token, diurut total
   reserve; alamat penuh selalu tampil.
3. XSS: nama token dari API dirender dengan escape HTML di semua interpolasi.
4. Path traversal pada static file diblokir; alamat token divalidasi regex
   base58 sebelum diteruskan ke API; query dibatasi 60 karakter.

## Minor (diperbaiki)
Cache 60 detik per endpoint, timeout upstream 15 detik, error ramah tanpa
membocorkan detail upstream, header nosniff, kunci hanya di server (.env).

## Uji
6/6 test offline lulus. Live: BONK $0.00000188 · Rp0.0347, market cap
$165.64M, pool $1.25M (deep), volume 24j $174.3k, kurs $1 ≈ Rp18.412;
BONK2.0 pool $5.9k → checklist pool money ⚠️. Scan secret bersih.


## Audit pengembangan 14 Des malam
Mayor: preset chips BONK/WIF/POPCAT di layar awal dihapus (search-first kosong sesuai feedback user). Compare dua token ditambah dengan alamat lengkap + anti-klon yang sama. Sparkline dari OHLCV jam-an pool terdalam, gagal-aman bila endpoint kosong. Test 8/8. Demo v2 dirender replika UI setia karena Chrome headless tidak tersedia di VM ini; angka/alur persis aplikasi live.

## Audit pengembangan 14 Des malam (dengar/favorit/PNG)
Mayor: riwayat localStorage adalah data tak tepercaya (bisa diedit user) —
entri disanitasi (regex alamat base58, nama/simbol dipotong, render di-escape)
sebelum tampil; chip selalu membawa alamat lengkap anti-klon. Kurs live gagal
sebelumnya membuat semua angka "not reported" padahal CoinGecko melaporkan —
kini fallback jujur ke USD. Race search/load: respons lama bisa menimpa yang
baru — ditambah sequence guard per slot.
Minor: mime text/javascript untuk features.js, guard traversal diperketat
(prefix + separator + isFile), Referrer-Policy, kandidat bisa diakses keyboard
(role=button, Enter/Space), aria-live status, speech dibatalkan saat load baru
dan unload, localStorage gagal-aman (private mode), canvas tanpa gambar
eksternal (tidak tainted), Web Share hanya bila canShare files.
Uji: 21/21 test offline (11 fitur baru). Harness DOM stub membuktikan wiring
listen (teks Inggris + rupiah, stop toggle), chip alamat lengkap, favorit,
dan baris kartu PNG + atribusi. Live 14 Des malam: search BONK 5 kandidat
(Bonk $544,555 teratas), Bonk $0.00000188 · Rp0,034662, market cap Rp3050.09B,
pool Rp23.05B, volume Rp3.13B, kurs $1 ≈ Rp18.411, sparkline 24 titik;
dogwifhat via alamat lengkap €0.10507, pool €2.13M. Scan secret bersih
(kunci hanya env server-side). Demo v6 replika UI setia (Chrome headless tidak
tersedia), angka persis live, voiceover suara default yang sama.

## Audit panel keamanan 14 Des malam (Safety, in plain words)
Mayor yang dihindari: (1) honeypot tidak bisa dibuktikan dari data CoinGecko
— field is_honeypot sering "unknown" (termasuk BONK live), jadi statusnya
"not reported by the data source" + penjelasan tanda risiko + cara cek pool
sendiri, bukan klaim aman; (2) /info gagal tidak boleh menjatuhkan seluruh
halaman — fail-safe ke panel unknown; (3) bukan skor risiko ala AIDA Lens —
tiga tingkat penjelasan saja, tanpa rekomendasi; (4) nilai hilang tetap
unknown, tidak pernah nol/aman.
Field nyata terverifikasi live: is_honeypot, mint_authority,
freeze_authority ("no" = revoked, alamat = masih aktif dan ditampilkan),
holders.count, holders.distribution_percentage.top_10,
developer_holding_percentage. GT Score sengaja tidak ditampilkan agar tidak
terbaca sebagai skor keamanan.
Uji live: BONK honeypot unknown, mint/freeze revoked, top-10 40,4% dari
1.015.254 holder, pool $1,25M (4 okay + 1 not reported); CHIPS tipis
(6zgR...pump) top-10 100% dari 2 holder, pool $2,5k (2 warn + 1 not
reported). Test 28/28 (7 baru panel keamanan + speakText), scan secret
bersih. Demo v7 replika UI setia 134 detik, voiceover default sama.

## Audit final 14 Des malam — tanpa Listen, compact lengkap, compare dua kolom
Mayor: fitur Listen dihapus total (tombol, Web Speech, speakText, test
terkait) atas feedback user. Kelengkapan penjelasan satu halaman scroll
diaudit: identitas+alamat+DEX, harga 12 mata uang+sparkline, market cap,
pool money, volume, at-a-glance baru (umur pool tertua, buys vs sells 24j
dari transaksi pool teratas, FDV, holder+konsentrasi), checklist, Safety
(honeypot/mint/freeze/holders/pool), tabel pool+DEX, compare side-by-side
dua kolom lengkap struktur sama, kalimat perbandingan, method/limitations/
atribusi. Data kosong tetap "not reported". Live: BONK ~7 bulan, 3.927/4.951
buys/sells, 1.015.254 holder; CHIPS 6zgR...pump ~2 jam, 34/18, 2 holder
top-10 100%, pool $2.481, honeypot unknown, mint/freeze revoked.
Demo v9 dibangun scene-locked: satu kalimat TTS per adegan, durasi adegan =
durasi kalimat terukur + 0,8 dtk jeda, satu halaman scroll halus (scrollbar
terlihat, header sticky), tanpa slide terpisah. Test 26/26.

Demo v9 (iterasi kualitas terakhir): default mata uang USD (selector 12 pilihan tetap), hook 3 detik pertama, caption Inggris burned-in karaoke sama dengan narasi, aksi visual dipicu pada fraksi kata kunci kalimat, 30fps, highlight elemen yang dibicarakan. Test 26/26.

## Audit celah v9 → v10 (14 Des malam, kritik user)
Celah v9 terverifikasi frame-by-frame: (1) tombol sudah "★ Favorited"
sejak token tampil, chip favorit tidak pernah muncul, klik bintang tanpa
hasil terlihat; (2) klik Share tanpa preview kartu/download tampil;
(3) kursor tidak di elemen yang diklik (klik favorit/share/candidate);
(4) holder cuma angka count, tanpa distribusi; (5) kandidat klon alamat
placeholder; (6) sparkline label menimpa kartu; (7) compare safety warn
terpotong caption; (8) wording unknown yang ambigu membingungkan.
Perbaikan v10: kausalitas keras (elemen hanya muncul setelah aksi kursor
penyebabnya; setiap klik ada hasil terlihat: Translate→kandidat,
candidate→header+stat strip, star→chip favorit beralamat, Share→preview
kartu+Download→"Saved as picture", paste→kandidat persis alamat,
Compare→dua kolom, currency→angka berubah); holder detail distribusi
bucket CoinGecko Solana (top10/11–20/21–40/rest, bar visual; BONK live
40.4/9.8/11.7/38.1 dari 1.015.252 holder); stat strip header ala
token-explorer (price/mcap/pool/volume/holders/top10); wording status
tidak ambigu: "Checked: not a honeypot" / "Honeypot detected — be
careful" / "Not reported — the data source has not checked this; unknown
does not mean scam" (frasa ambigu untuk unknown dihapus di UI, narasi,
caption, docs). Pencarian honeypot jelas 14 Des malam: 28 token populer
+ 60 token baru megafilter dicek /info — SEMUA is_honeypot="unknown";
field ini tampaknya belum terisi untuk Solana di CoinGecko, jadi contoh
tetap BONK vs Chip Chameleon dengan status apa adanya, tidak dikarang.
Test 27/27, scan secret bersih. Demo v10: output/demo-v10.mp4.

## v11 development + redesign (14 Dec 2026 evening)
- Renamed to Solana Token Explainer everywhere
  (app, demo, README, draft, kit, planned repo solana-token-explainer);
  search buttons labelled "Search" in both slots (Trading already was).
- New: one-sentence short-version verdict, interactive 24h chart with hover
  readout + change badge, "Where does it trade?" DEX pool panel (CoinGecko
  only reports data; no trade button/wallet/affiliate link; pool address as
  plain text; no official pool URL exists in the data, none invented).
- Full visual redesign: CoinGecko green primary accent + Solana gradient,
  glass header with Data by CoinGecko pill, gradient headline, shadowed
  cards, hover micro-interactions, colour-coded safety, compare contrast.
- Demo v11 QA gaps found and closed before delivery: verdict text overlap,
  missing-glyph emoji in replica, closing line under caption, compare title
  clipped by scroll glide, header orb/attribution missing after rename patch.
- Tests 32/32 (5 new). Live: BONK change24 -0.77%, Orca/Meteora/ZeroFi
  pools; CHIPS pump.fun only, chart honestly not reported (1 hourly point).

## v12 — badge, typing, watchlist alert, copy (14 Dec 2026 malam)
- Atribusi teks asimetris diganti badge simetris: ikon gecko SVG buatan
  sendiri (bukan logo resmi, tidak mengklaim afiliasi) + DATA BY/CoinGecko
  di header dan footer.
- Share PNG dihapus (kurang bermanfaat), diganti watchlist + price alert
  lokal (±5/10/25/50%, localStorage, dicek saat halaman dibuka/refresh,
  tanpa backend/email — batasan ditulis jujur). Favorit digabung jadi
  watchlist, tidak dobel fungsi.
- Hint hero: "Just search a token name — or — paste its contract address."
- Tombol Copy di alamat hasil/compare/pool/kandidat, feedback "✓ Copied",
  fallback execCommand, handler teruji (copyAddress).
- Demo v12: mengetik ritme manusia + caret berkedip, hasil muncul setelah
  Search, klik copy + Copied terlihat, alert set terlihat. Test 34/34.

- Badge keaslian berbasis bukti (holder berbobot terbesar; reserve pool
  klon CLMM bisa terlihat besar): search BONK live menempatkan BONK asli
  DezXAZ8z...B263 "Likely the real one" (1.015.251 holder, 12 pool) di
  atas klon Bonk BonkUg9t...hwWY "Clone risk" (85 holder, top-10 100%,
  total reserve $20,60) yang sebelumnya muncul pertama. Bukan verifikasi
  resmi, wording eksplisit.
- Panel risiko 7 item: honeypot, mint, freeze, big holders, pool money,
  clone token, rugpull — arti, tanda di data, status.
- Top holders dari /top_holders: alamat + % + label hanya bila dilaporkan
  (BONK #1 10,62% label null, #2 9,49% "Wallet 3"); label exchange
  dijelaskan artinya, tidak dikarang.
- Demo v12 compare BONK asli vs klon BONK, narasi clone+rugpull, copy
  address asli. Test 37/37.
