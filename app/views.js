// DompetKeluarga — views.js
//
// Template halaman. Setiap halaman menerima state (bulan terpilih,
// transaksi, target tabungan, filter dan urutan) dan mengembalikan HTML.
// Angka selalu diformat dengan rupiah() dari data.js; nilai dari pengguna
// selalu di-escape sebelum masuk ke halaman.

import { CATEGORIES, GOALS, HOUSEHOLD, MONTHS, NATIONAL, SOURCES, esc, rupiah, rupiahShort } from './data.js';
import { donutChart, groupedBars, rankBars, savingsLine } from './charts.js';

export function navLink(href, label, current) {
  const cls = current === href ? ' class="active" aria-current="page"' : '';
  return `<a href="${href}"${cls}>${label}</a>`;
}

export function kpiCard(label, value, sub, id) {
  return `<div class="kpi"><p class="kpi-label">${label}</p><p class="kpi-value" id="${id}">${value}</p><p class="kpi-sub">${sub}</p></div>`;
}

function monthOf(state) {
  return MONTHS[state.month];
}

function catRows(state) {
  const m = monthOf(state);
  return CATEGORIES.map((c, i) => ({
    ...c,
    value: m.cats[i],
    share: m.expenses ? (m.cats[i] / m.expenses) * 100 : 0,
  }));
}

function split5030(state) {
  const m = monthOf(state);
  const needs = catRows(state).filter((c) => c.kind === 'kebutuhan').reduce((a, c) => a + c.value, 0);
  const wants = catRows(state).filter((c) => c.kind === 'keinginan').reduce((a, c) => a + c.value, 0);
  const saving = m.income - m.expenses;
  return { needs, wants, saving };
}

// ------------------------------------------------------------ dashboard
export function dashboard(state) {
  const m = monthOf(state);
  const saving = m.income - m.expenses;
  const rate = Math.round((saving / m.income) * 100);
  const rows = catRows(state).slice().sort((a, b) => b.value - a.value);
  const top = rows.slice(0, 3);
  const recent = state.tx.slice(0, 5);
  const totalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);
  return `
  <h1>Anggaran ${esc(HOUSEHOLD.name)}</h1>
  <p class="lede">Satu halaman untuk melihat uang keluarga: pemasukan, belanja, dan tabungan bulan ${esc(m.label)} — ${esc(HOUSEHOLD.city)}, ${HOUSEHOLD.members} anggota keluarga.</p>
  <section class="kpi-grid kpi-4" aria-label="Ringkasan bulan ini">
    ${kpiCard('Pemasukan', rupiah(m.income), '3 sumber pemasukan', 'kpi-income')}
    ${kpiCard('Belanja', rupiah(m.expenses), '10 kategori belanja', 'kpi-expense')}
    ${kpiCard('Tabungan', rupiah(saving), `${rate}% dari pemasukan`, 'kpi-saving')}
    ${kpiCard('Target tabungan', rupiahShort(totalSaved), `dari ${rupiahShort(totalTarget)} total target`, 'kpi-goals')}
  </section>
  <div class="two-col">
    <section class="card">
      <h2>Ke mana uang belanja pergi?</h2>
      <div class="donut-wrap">${donutChart(rows)}</div>
      <ul class="legend">${rows.map((r) => `<li><span class="swatch" style="background:${r.color}"></span>${esc(r.name)} — <strong>${rupiah(r.value)}</strong> (${r.share.toFixed(1).replace('.', ',')}%)</li>`).join('')}</ul>
    </section>
    <section class="card">
      <h2>Tiga pos terbesar</h2>
      <ol class="top-list">${top.map((r) => `<li><span>${esc(r.name)}</span><strong>${rupiah(r.value)}</strong><small>${r.share.toFixed(1).replace('.', ',')}% dari belanja</small></li>`).join('')}</ol>
      <p class="note">Pangan keluarga ini ${top[0].share.toFixed(0)}% dari belanja — di bawah rata-rata nasional 50,1% (BPS, Susenas 2024), wajar untuk keluarga menengah Jakarta yang porsi perumahannya besar.</p>
      <h2>Target tabungan terdekat</h2>
      ${state.goals.map((g) => goalBar(g, true)).join('')}
      <p><a class="btn" href="#/tabungan">Lihat semua target tabungan →</a></p>
    </section>
  </div>
  <section class="card">
    <h2>Transaksi terakhir</h2>
    ${txTable(recent)}
    <p><a class="btn" href="#/pengeluaran">Buka buku kas &amp; tambah transaksi →</a></p>
  </section>`;
}

// ------------------------------------------------------------ pemasukan
export function income(state) {
  const m = monthOf(state);
  const total = state.incomeSources.reduce((a, s) => a + s.amount, 0);
  return `
  <h1>Pemasukan</h1>
  <p class="lede">Dari mana uang keluarga berasal — ${esc(m.label)}. Total <strong>${rupiah(total)}</strong> per bulan dari tiga sumber.</p>
  <section class="kpi-grid kpi-3" aria-label="Ringkasan pemasukan">
    ${kpiCard('Total pemasukan', rupiah(total), esc(m.label), 'income-total')}
    ${kpiCard('UMP Jakarta 2025', rupiah(NATIONAL.umpJakarta2025), 'Kepgub DKI Jakarta 829/2024', 'income-ump')}
    ${kpiCard('Gaji ayah ÷ UMP', `${(7500000 / NATIONAL.umpJakarta2025).toFixed(2).replace('.', ',')}× UMP`, 'gaji pokok ayah di atas UMP', 'income-ratio')}
  </section>
  <section class="card">
    <h2>Sumber pemasukan</h2>
    <table class="tbl">
      <thead><tr><th>Sumber</th><th>Keterangan</th><th class="num">Per bulan</th><th class="num">Pangsa</th></tr></thead>
      <tbody id="income-body">
      ${state.incomeSources.map((s) => `<tr><td>${esc(s.source)}</td><td>${esc(s.detail)}</td><td class="num">${rupiah(s.amount)}</td><td class="num">${Math.round((s.amount / total) * 100)}%</td></tr>`).join('')}
      </tbody>
    </table>
    <p class="note">Pemasukan Maret 2026 melonjak ke ${rupiah(19500000)} karena THR Lebaran satu bulan gaji ayah — lihat halaman <a href="#/bulanan">Bulanan</a>.</p>
  </section>
  <section class="card">
    <h2>Pemasukan sepanjang tahun</h2>
    ${groupedBars(MONTHS)}
    <p class="note">Total pemasukan Januari–November 2026: <strong>${rupiah(MONTHS.reduce((a, x) => a + x.income, 0))}</strong>. Rata-rata per bulan ${rupiah(Math.round(MONTHS.reduce((a, x) => a + x.income, 0) / MONTHS.length))}.</p>
  </section>`;
}

// ------------------------------------------------------------ pengeluaran
export function expenses(state) {
  const m = monthOf(state);
  const rows = catRows(state);
  const filtered = rows.filter((r) => state.kind === 'all' || r.kind === state.kind);
  const sorted = filtered.slice().sort((a, b) => {
    if (state.sort === 'amount-asc') return a.value - b.value;
    if (state.sort === 'name') return a.name.localeCompare(b.name, 'id');
    return b.value - a.value;
  });
  return `
  <h1>Belanja per Kategori</h1>
  <p class="lede">Sepuluh pos belanja ${esc(m.label)} — total <strong>${rupiah(m.expenses)}</strong>. Saring menurut jenisnya atau urutkan tabelnya; semua angka ikut berubah.</p>
  <div class="controls" role="group" aria-label="Saring kategori">
    <span class="ctl-label">Jenis:</span>
    ${['all', 'kebutuhan', 'keinginan'].map((k) => `<button type="button" data-kind="${k}" class="${state.kind === k ? 'active' : ''}">${k === 'all' ? 'Semua' : k === 'kebutuhan' ? 'Kebutuhan' : 'Keinginan'}</button>`).join('')}
    <span class="ctl-label">Urutkan:</span>
    ${[['amount-desc', 'Terbesar'], ['amount-asc', 'Terkecil'], ['name', 'Nama A–Z']].map(([v, l]) => `<button type="button" data-sort="${v}" class="${state.sort === v ? 'active' : ''}">${l}</button>`).join('')}
  </div>
  <p id="cat-count" class="count">Menampilkan ${sorted.length} dari ${rows.length} kategori</p>
  <div class="two-col">
    <section class="card">
      <h2>Peringkat kategori</h2>
      ${rankBars(sorted)}
    </section>
    <section class="card">
      <h2>Tabel kategori</h2>
      <table class="tbl">
        <thead><tr><th>Kategori</th><th>Jenis</th><th class="num">Jumlah</th><th class="num">Pangsa</th></tr></thead>
        <tbody id="cat-body">
        ${sorted.map((r) => `<tr><td><span class="swatch" style="background:${r.color}"></span>${esc(r.name)}</td><td>${esc(r.kind)}</td><td class="num">${rupiah(r.value)}</td><td class="num">${r.share.toFixed(1).replace('.', ',')}%</td></tr>`).join('')}
        </tbody>
      </table>
    </section>
  </div>
  <section class="card">
    <h2>Buku kas — tambah transaksi</h2>
    <p class="note">Catat pemasukan atau belanja baru; daftar dan total tercatat di bawah langsung berubah. Data tersimpan di peramban ini saja.</p>
    <form id="tx-form" class="form" action="#">
      <label>Tanggal <input id="tx-date" type="text" value="26 Nov" required></label>
      <label>Keterangan <input id="tx-desc" type="text" placeholder="cth. Belanja sayur" required></label>
      <label>Kategori
        <select id="tx-cat">
          <option>Pemasukan</option>
          ${CATEGORIES.map((c) => `<option>${esc(c.name)}</option>`).join('')}
          <option>Tabungan</option>
        </select>
      </label>
      <label>Jenis
        <select id="tx-type"><option value="out">Belanja</option><option value="in">Pemasukan</option></select>
      </label>
      <label>Jumlah (Rp) <input id="tx-amount" type="number" min="1000" step="1000" value="100000" required></label>
      <button type="submit" class="btn btn-primary">Tambah transaksi</button>
    </form>
    <p id="tx-summary" class="count"></p>
    <div id="tx-list">${txTable(state.tx)}</div>
  </section>`;
}

// ------------------------------------------------------------ bulanan
export function monthly(state) {
  const m = monthOf(state);
  const saving = m.income - m.expenses;
  const rows = catRows(state).slice().sort((a, b) => b.value - a.value);
  const ytdIncome = MONTHS.slice(0, state.month + 1).reduce((a, x) => a + x.income, 0);
  const ytdExpenses = MONTHS.slice(0, state.month + 1).reduce((a, x) => a + x.expenses, 0);
  return `
  <h1>Bulanan</h1>
  <p class="lede">Pilih bulan dan lihat angka bulan itu — pemasukan, belanja per kategori, dan sisa yang ditabung.</p>
  <div class="controls">
    <label class="ctl-label" for="month-select">Bulan:</label>
    <select id="month-select">
      ${MONTHS.map((x, i) => `<option value="${i}"${i === state.month ? ' selected' : ''}>${esc(x.label)}</option>`).join('')}
    </select>
  </div>
  <section class="kpi-grid kpi-4" aria-label="Ringkasan bulan terpilih">
    ${kpiCard('Pemasukan', rupiah(m.income), esc(m.label), 'month-income')}
    ${kpiCard('Belanja', rupiah(m.expenses), `${CATEGORIES.length} kategori`, 'month-expense')}
    ${kpiCard('Tabungan', rupiah(saving), `${Math.round((saving / m.income) * 100)}% dari pemasukan`, 'month-saving')}
    ${kpiCard('Tabungan s.d. bulan ini', rupiah(ytdIncome - ytdExpenses), `dari ${MONTHS.length} bulan tercatat`, 'month-ytd')}
  </section>
  <div class="two-col">
    <section class="card">
      <h2>Pemasukan lawan belanja, ${esc(m.label)}</h2>
      ${groupedBars(MONTHS)}
      <p class="note">Lonjakan Maret adalah THR Lebaran; Juli naik karena tahun ajaran baru. Total tabungan Januari–November 2026: <strong>${rupiah(MONTHS.reduce((a, x) => a + x.income - x.expenses, 0))}</strong>.</p>
    </section>
    <section class="card">
      <h2>Belanja ${esc(m.label)} per kategori</h2>
      <table class="tbl">
        <thead><tr><th>Kategori</th><th class="num">Jumlah</th><th class="num">Pangsa</th></tr></thead>
        <tbody id="month-cats">
        ${rows.map((r) => `<tr><td><span class="swatch" style="background:${r.color}"></span>${esc(r.name)}</td><td class="num">${rupiah(r.value)}</td><td class="num">${r.share.toFixed(1).replace('.', ',')}%</td></tr>`).join('')}
        </tbody>
      </table>
    </section>
  </div>
  <section class="card">
    <h2>Tabungan tiap bulan</h2>
    ${savingsLine(MONTHS)}
    <p class="note">Bulan paling hemat: Maret 2026 (${rupiah(5700000)}) berkat THR; bulan paling tipis: Juli 2026 (${rupiah(600000)}) karena biaya tahun ajaran baru.</p>
  </section>`;
}

// ------------------------------------------------------------ tabungan
export function goalBar(g, compact = false) {
  const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
  return `<div class="goal${compact ? ' compact' : ''}" data-goal="${esc(g.id)}">
    <div class="goal-head"><strong>${esc(g.name)}</strong><span class="goal-pct">${pct}%</span></div>
    <div class="goal-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(g.name)}"><div class="goal-fill" style="width:${pct}%"></div></div>
    <p class="goal-amount"><span class="goal-saved">${rupiah(g.saved)}</span> dari ${rupiah(g.target)} · kurang ${rupiah(Math.max(0, g.target - g.saved))}</p>
    ${compact ? '' : `<p class="note">${esc(g.note)}</p>`}
  </div>`;
}

export function savings(state) {
  const totalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);
  const overall = Math.round((totalSaved / totalTarget) * 100);
  return `
  <h1>Target Tabungan</h1>
  <p class="lede">Empat target keluarga — total terkumpul <strong>${rupiah(totalSaved)}</strong> dari ${rupiah(totalTarget)} (${overall}%). Tambah tabungan ke target mana pun lewat formulir di bawah.</p>
  <section class="kpi-grid kpi-3" aria-label="Ringkasan tabungan">
    ${kpiCard('Total terkumpul', rupiah(totalSaved), `${overall}% dari semua target`, 'goals-total')}
    ${kpiCard('Dana darurat', rupiah(state.goals[0].saved), `target ${rupiahShort(state.goals[0].target)}`, 'goals-emergency')}
    ${kpiCard('Sisa menabung / bulan', rupiah(1550000), 'rata-rata Nov 2026', 'goals-monthly')}
  </section>
  <section class="card">
    <h2>Tambah tabungan</h2>
    <form id="goal-form" class="form" action="#">
      <label>Target
        <select id="goal-select">
          ${state.goals.map((g) => `<option value="${esc(g.id)}">${esc(g.name)}</option>`).join('')}
        </select>
      </label>
      <label>Jumlah (Rp) <input id="goal-amount" type="number" min="1000" step="1000" value="500000" required></label>
      <button type="submit" class="btn btn-primary">Tambah tabungan</button>
    </form>
    <p id="goal-msg" class="count" aria-live="polite"></p>
  </section>
  <div class="goal-grid">
    ${state.goals.map((g) => `<section class="card">${goalBar(g)}</section>`).join('')}
  </div>`;
}

// ------------------------------------------------------------ perencana
export function planner(state) {
  const income = state.planIncome;
  const needs = Math.round(income * 0.5);
  const wants = Math.round(income * 0.3);
  const save = income - needs - wants;
  const actual = split5030(state);
  const actualNeedsPct = Math.round((actual.needs / MONTHS[state.month].income) * 100);
  const actualWantsPct = Math.round((actual.wants / MONTHS[state.month].income) * 100);
  const actualSavePct = Math.round((actual.saving / MONTHS[state.month].income) * 100);
  return `
  <h1>Perencana Anggaran 50/30/20</h1>
  <p class="lede">Aturan praktis: 50% pemasukan untuk kebutuhan, 30% untuk keinginan, 20% untuk tabungan. Masukkan pemasukanmu dan lihat pembagiannya — lalu bandingkan dengan anggaran nyata ${esc(HOUSEHOLD.name)}.</p>
  <section class="card">
    <h2>Hitung anggaranmu</h2>
    <form id="plan-form" class="form" action="#">
      <label>Pemasukan per bulan (Rp)
        <input id="plan-income" type="number" min="100000" step="10000" value="${income}" required>
      </label>
      <button type="submit" class="btn btn-primary">Hitung pembagian</button>
    </form>
    <div class="plan-results" aria-live="polite">
      <div class="plan-row"><span>Kebutuhan (50%)</span><strong id="plan-needs">${rupiah(needs)}</strong></div>
      <div class="plan-row"><span>Keinginan (30%)</span><strong id="plan-wants">${rupiah(wants)}</strong></div>
      <div class="plan-row"><span>Tabungan (20%)</span><strong id="plan-save">${rupiah(save)}</strong></div>
    </div>
    <p class="note">Untuk pemasukan ${rupiah(income)}: kebutuhan ${rupiah(needs)}, keinginan ${rupiah(wants)}, tabungan ${rupiah(save)} per bulan. Dalam setahun, tabunganmu menjadi ${rupiah(save * 12)}.</p>
  </section>
  <section class="card">
    <h2>Bandingkan dengan Keluarga Wijaya</h2>
    <table class="tbl">
      <thead><tr><th>Pos</th><th class="num">Aturan 50/30/20</th><th class="num">Nyata (Nov 2026)</th><th>Catatan</th></tr></thead>
      <tbody>
        <tr><td>Kebutuhan</td><td class="num">50%</td><td class="num" id="cmp-needs">${actualNeedsPct}%</td><td>Perumahan Jakarta mendorong kebutuhan di atas 50% — wajar di kota besar.</td></tr>
        <tr><td>Keinginan</td><td class="num">30%</td><td class="num" id="cmp-wants">${actualWantsPct}%</td><td>Keluarga ini menekan keinginan ke ${actualWantsPct}% agar tabungan tetap jalan.</td></tr>
        <tr><td>Tabungan</td><td class="num">20%</td><td class="num" id="cmp-save">${actualSavePct}%</td><td>${actualSavePct}% dari pemasukan — di bawah target 20%, tapi stabil tiap bulan.</td></tr>
      </tbody>
    </table>
    <p class="note">Acuan nasional: rata-rata pengeluaran per kapita sebulan Rp 1.500.556 (BPS, Susenas September 2024), dengan pangsa pangan 50,1%. Keluarga berpendapatan menengah biasanya di bawah itu — kelas menengah 41,67% untuk pangan (BPS 2024).</p>
  </section>`;
}

// ------------------------------------------------------------ tentang
export function about() {
  return `
  <h1>Tentang &amp; Metode</h1>
  <p class="lede">DompetKeluarga adalah situs anggaran rumah tangga untuk keluarga Indonesia: angka nyata, bisa dihitung ulang, dan semua kendali di halaman-halaman ini benar-benar bekerja.</p>
  <section class="card">
    <h2>Keluarga contoh</h2>
    <p>${esc(HOUSEHOLD.name)} tinggal di ${esc(HOUSEHOLD.city)} — ${esc(HOUSEHOLD.note)} Pemasukan Rp 12.000.000 per bulan, belanja Rp 10.450.000, tabungan Rp 1.550.000 (November 2026). Setiap angka di situs ini berasal dari tabel yang sama, jadi ringkasan, grafik, dan halaman bulanan selalu cocok.</p>
    <p>Angka ini <strong>bukan data survei</strong>: ini keluarga contoh yang disusun agar konsisten, dipakai untuk menunjukkan cara kerja anggaran. Angka acuan nasional di bawah berasal dari publikasi resmi.</p>
  </section>
  <section class="card">
    <h2>Angka acuan nasional</h2>
    <ul class="sources">
      <li>Rata-rata pengeluaran per kapita sebulan: <strong>${rupiah(NATIONAL.perCapitaMonthly)}</strong> — makanan ${rupiah(NATIONAL.foodPerCapita)} (${NATIONAL.foodSharePct}% dari total), bukan makanan ${rupiah(NATIONAL.nonFoodPerCapita)}.</li>
      <li>Kelas menengah: pangsa pangan ${NATIONAL.middleFoodSharePct}%, perumahan ${NATIONAL.middleHousingSharePct}% (2024).</li>
      <li>UMP DKI Jakarta 2025: <strong>${rupiah(NATIONAL.umpJakarta2025)}</strong>, naik 6,5% dari ${rupiah(NATIONAL.umpJakarta2024)} pada 2024.</li>
      <li>Rata-rata anggota rumah tangga: ${String(NATIONAL.householdSize).replace('.', ',')} orang.</li>
    </ul>
  </section>
  <section class="card">
    <h2>Sumber</h2>
    <ul class="sources">
      ${SOURCES.map((s) => `<li>${esc(s.text)}${s.url ? ` <span class="src-url">${esc(s.url)}</span>` : ''}</li>`).join('')}
    </ul>
    <p class="note">Situs ini statis: tidak ada permintaan jaringan, tidak ada pelacak, tidak ada akun. Semua perhitungan berjalan di perambanmu.</p>
  </section>`;
}

// ------------------------------------------------------------ bersama
export function txTable(list) {
  if (!list.length) return '<p class="note">Belum ada transaksi tercatat.</p>';
  return `<table class="tbl">
    <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead>
    <tbody id="tx-body">
    ${list.map((t) => `<tr><td>${esc(t.date)}</td><td>${esc(t.desc)}</td><td>${esc(t.cat)}</td><td class="num ${t.type === 'in' ? 'in' : 'out'}">${t.type === 'in' ? '+' : '−'}${rupiah(t.amount)}</td></tr>`).join('')}
    </tbody>
  </table>`;
}

export function txSummary(list) {
  const inn = list.filter((t) => t.type === 'in').reduce((a, t) => a + t.amount, 0);
  const out = list.filter((t) => t.type === 'out').reduce((a, t) => a + t.amount, 0);
  return `${list.length} transaksi tercatat · pemasukan ${rupiah(inn)} · pengeluaran ${rupiah(out)} · saldo ${rupiah(inn - out)}`;
}

export function missing() {
  return `<h1>Halaman tidak ditemukan</h1><p class="lede">Tautan ini tidak ada di DompetKeluarga. <a href="#/">Kembali ke Beranda</a>.</p>`;
}
