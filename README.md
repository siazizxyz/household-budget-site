# household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/siazizxyz/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/siazizxyz/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

DompetKeluarga — anggaran rumah tangga Keluarga Wijaya di Jakarta Selatan:
pemasukan dari tiga sumber, belanja 10 kategori, pandangan bulanan
Januari–November 2026, empat target tabungan, dan perencana 50/30/20.
Setiap angka bisa dihitung ulang dari `app/data.js`; angka acuan nasional
berasal dari BPS (Susenas September 2024) dan UMP DKI Jakarta 2025.
Statis sepenuhnya: tanpa build step, tanpa permintaan jaringan, tanpa
pelacak. Grafik digambar di peramban dari angka di `app/data.js`; tabel
kategori bisa disaring dan diurutkan, pemilih bulan mengganti angka,
formulir tambah transaksi memperbarui buku kas, dan kalkulator perencana
menghitung pembagian dari pemasukan yang dimasukkan.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `app/index.html` directly in a browser (ES modules need
`--allow-file-access-from-files` for `file://` in Chrome; the server is the
easy path).

## Structure

- `app/index.html` — page shell
- `app/data.js` — keluarga contoh, angka bulanan, target tabungan, buku kas, angka acuan BPS
- `app/charts.js` — grafik SVG tanpa pustaka: donat, batang berkelompok, batang peringkat, garis tabungan
- `app/views.js` — template halaman (Beranda, Pemasukan, Belanja, Bulanan, Tabungan, Perencana, Tentang)
- `app/main.js` — router hash dan kendali: pemilih bulan, saring/urut, tambah transaksi, tambah tabungan, perencana
- `app/style.css` — desain hijau/krem/kunyit, responsif sampai ponsel
- `main.ts` — entrypoint: copies `app/` and `screenshots/` to the output and
  writes `dossier.json`
- `serve.ts` — tiny static server for local testing
- `screenshots/` — the four judged screenshots (desktop dashboard, expenses,
  planner; phone dashboard)
- `shots.json` — which screenshot is which page and viewport

## Sources

BPS — Statistics Indonesia (bps.go.id): Susenas September 2024 and
Indikator Kesejahteraan Rakyat 2024; Keputusan Gubernur DKI Jakarta Nomor
829 Tahun 2024 (UMP 2025). See the About page in the site for the full
source list.

---

<sub>Entered on [make.fun](https://make.fun/?ref=0ey3csgv&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
