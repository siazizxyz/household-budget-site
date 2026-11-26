// DompetKeluarga — data.js
//
// Satu sumber kebenaran untuk seluruh situs: profil keluarga contoh,
// sumber pemasukan, kategori belanja, angka bulanan Januari–November 2026,
// target tabungan, dan buku kas. Angka keluarga contoh disusun agar saling
// konsisten (pemasukan − belanja = tabungan setiap bulan); angka acuan
// nasional berasal dari publikasi BPS dan dicantumkan sumbernya.
//
// Semua angka dalam rupiah, kecuali dinyatakan lain.

export const HOUSEHOLD = {
  name: 'Keluarga Wijaya',
  city: 'Jakarta Selatan',
  members: 4,
  note: 'Ayah (karyawan swasta), Ibu (desainer lepas), dua anak usia sekolah.',
  monthLabel: 'November 2026',
  monthIndex: 10,
};

// Sumber pemasukan bulanan (November 2026). Jumlahnya sama dengan angka
// pemasukan bulan November pada MONTHS di bawah.
export const INCOME_SOURCES = [
  { source: 'Gaji ayah — PT Maju Bersama', detail: 'Karyawan tetap, dibayar tiap tanggal 2', amount: 7500000 },
  { source: 'Gaji ibu — Studio Desain Kirana', detail: 'Desainer lepas, kontrak bulanan', amount: 3500000 },
  { source: 'Usaha kue rumahan ibu', detail: 'Pesanan kue, rata-rata sebulan', amount: 1000000 },
];

// Kategori belanja. kind: kebutuhan (50/30/20), keinginan, atau tabungan.
// color dipakai grafik donat dan batang kategori.
export const CATEGORIES = [
  { id: 'pangan', name: 'Pangan', kind: 'kebutuhan', color: '#2f7d4f' },
  { id: 'perumahan', name: 'Perumahan', kind: 'kebutuhan', color: '#14532d' },
  { id: 'transportasi', name: 'Transportasi', kind: 'kebutuhan', color: '#0e7490' },
  { id: 'pendidikan', name: 'Pendidikan', kind: 'kebutuhan', color: '#7c3aed' },
  { id: 'kesehatan', name: 'Kesehatan', kind: 'kebutuhan', color: '#be185d' },
  { id: 'listrik', name: 'Listrik & Air', kind: 'kebutuhan', color: '#b45309' },
  { id: 'komunikasi', name: 'Komunikasi', kind: 'kebutuhan', color: '#475569' },
  { id: 'hiburan', name: 'Hiburan', kind: 'keinginan', color: '#d97706' },
  { id: 'pakaian', name: 'Pakaian', kind: 'keinginan', color: '#65a30d' },
  { id: 'lain', name: 'Lain-lain', kind: 'keinginan', color: '#94a3b8' },
];

// Angka bulanan Januari–November 2026. cats mengikuti urutan CATEGORIES
// dan jumlahnya sama dengan expenses pada bulan itu. Pemasukan Maret
// melonjak karena THR Lebaran; belanja Maret naik karena Lebaran
// (Idulfitri 2026 jatuh sekitar 20 Maret); Juli naik karena tahun ajaran
// baru; Agustus naik karena biaya berobat.
export const MONTHS = [
  { month: 'Jan', label: 'Januari 2026', income: 11800000, expenses: 10100000, cats: [3050000, 2500000, 1050000, 850000, 400000, 600000, 350000, 500000, 300000, 500000] },
  { month: 'Feb', label: 'Februari 2026', income: 12100000, expenses: 10250000, cats: [3100000, 2500000, 1050000, 850000, 420000, 620000, 350000, 550000, 310000, 500000] },
  { month: 'Mar', label: 'Maret 2026', income: 19500000, expenses: 13800000, cats: [4200000, 2500000, 1400000, 900000, 500000, 700000, 350000, 1500000, 800000, 950000] },
  { month: 'Apr', label: 'April 2026', income: 12000000, expenses: 10300000, cats: [3150000, 2500000, 1050000, 850000, 430000, 630000, 350000, 520000, 320000, 500000] },
  { month: 'Mei', label: 'Mei 2026', income: 12200000, expenses: 10500000, cats: [3200000, 2500000, 1100000, 900000, 450000, 650000, 350000, 650000, 300000, 400000] },
  { month: 'Jun', label: 'Juni 2026', income: 12000000, expenses: 10600000, cats: [3250000, 2500000, 1100000, 900000, 460000, 680000, 350000, 600000, 350000, 410000] },
  { month: 'Jul', label: 'Juli 2026', income: 12000000, expenses: 11400000, cats: [3300000, 2500000, 1150000, 1500000, 480000, 700000, 350000, 650000, 350000, 420000] },
  { month: 'Agu', label: 'Agustus 2026', income: 12300000, expenses: 10900000, cats: [3250000, 2500000, 1100000, 900000, 900000, 680000, 350000, 550000, 300000, 370000] },
  { month: 'Sep', label: 'September 2026', income: 12000000, expenses: 10400000, cats: [3200000, 2500000, 1100000, 900000, 450000, 650000, 350000, 550000, 300000, 400000] },
  { month: 'Okt', label: 'Oktober 2026', income: 12100000, expenses: 10350000, cats: [3150000, 2500000, 1050000, 850000, 430000, 640000, 350000, 580000, 300000, 500000] },
  { month: 'Nov', label: 'November 2026', income: 12000000, expenses: 10450000, cats: [3200000, 2500000, 1100000, 900000, 450000, 650000, 350000, 600000, 300000, 400000] },
];

// Target tabungan keluarga. saved adalah saldo yang sudah terkumpul.
export const GOALS = [
  { id: 'darurat', name: 'Dana Darurat', target: 30000000, saved: 18500000, note: 'Setara 3 bulan belanja — target 6 bulan (Rp 60 jt).' },
  { id: 'rumah', name: 'DP Rumah', target: 150000000, saved: 42000000, note: 'Menabung Rp 1,5 jt per bulan sejak Januari 2025.' },
  { id: 'pendidikan', name: 'Pendidikan Anak', target: 50000000, saved: 9500000, note: 'Untuk biaya masuk SMP tahun 2028.' },
  { id: 'liburan', name: 'Liburan Keluarga', target: 12000000, saved: 7800000, note: 'Rencana ke Yogyakarta, Desember 2026.' },
];

// Buku kas November 2026 — transaksi yang tercatat. type: 'in' atau 'out'.
// Total tercatat: pemasukan Rp 12.000.000, pengeluaran Rp 8.400.000.
export const TRANSACTIONS = [
  { date: '02 Nov', desc: 'Gaji ayah — PT Maju Bersama', cat: 'Pemasukan', type: 'in', amount: 7500000 },
  { date: '02 Nov', desc: 'Gaji ibu — Studio Desain Kirana', cat: 'Pemasukan', type: 'in', amount: 3500000 },
  { date: '03 Nov', desc: 'Belanja pasar mingguan', cat: 'Pangan', type: 'out', amount: 850000 },
  { date: '05 Nov', desc: 'Cicilan KPR', cat: 'Perumahan', type: 'out', amount: 2500000 },
  { date: '06 Nov', desc: 'Bensin & parkir', cat: 'Transportasi', type: 'out', amount: 350000 },
  { date: '08 Nov', desc: 'SPP sekolah anak', cat: 'Pendidikan', type: 'out', amount: 900000 },
  { date: '09 Nov', desc: 'Belanja bulanan supermarket', cat: 'Pangan', type: 'out', amount: 1150000 },
  { date: '11 Nov', desc: 'Tagihan listrik PLN', cat: 'Listrik & Air', type: 'out', amount: 420000 },
  { date: '12 Nov', desc: 'Paket internet & pulsa', cat: 'Komunikasi', type: 'out', amount: 350000 },
  { date: '14 Nov', desc: 'Berobat & vitamin', cat: 'Kesehatan', type: 'out', amount: 280000 },
  { date: '16 Nov', desc: 'Makan di luar bersama keluarga', cat: 'Hiburan', type: 'out', amount: 320000 },
  { date: '18 Nov', desc: 'Top-up e-money KRL', cat: 'Transportasi', type: 'out', amount: 250000 },
  { date: '20 Nov', desc: 'Pakaian anak', cat: 'Pakaian', type: 'out', amount: 300000 },
  { date: '22 Nov', desc: 'Pesanan kue — usaha rumahan', cat: 'Pemasukan', type: 'in', amount: 1000000 },
  { date: '24 Nov', desc: 'Tagihan air PAM', cat: 'Listrik & Air', type: 'out', amount: 230000 },
  { date: '25 Nov', desc: 'Transfer ke dana darurat', cat: 'Tabungan', type: 'out', amount: 500000 },
];

// Angka acuan nasional (BPS) untuk halaman Tentang dan Perencana.
export const NATIONAL = {
  perCapitaMonthly: 1500556,
  foodPerCapita: 751789,
  nonFoodPerCapita: 748767,
  foodSharePct: 50.1,
  middleFoodSharePct: 41.67,
  middleHousingSharePct: 28.52,
  umpJakarta2025: 5396761,
  umpJakarta2024: 5067381,
  householdSize: 3.84,
};

export const SOURCES = [
  { text: 'BPS, Pengeluaran untuk Konsumsi Penduduk Indonesia, September 2024 (Susenas): rata-rata pengeluaran per kapita sebulan Rp 1.500.556 — makanan Rp 751.789 (50,10%), bukan makanan Rp 748.767 (49,90%).', url: 'bps.go.id' },
  { text: 'BPS, Indikator Kesejahteraan Rakyat 2024: pangsa pangan kelas menengah 41,67% dan perumahan 28,52% pada 2024.', url: 'bps.go.id' },
  { text: 'Keputusan Gubernur DKI Jakarta Nomor 829 Tahun 2024: UMP DKI Jakarta 2025 Rp 5.396.761 per bulan, naik 6,5% dari Rp 5.067.381 pada 2024.', url: 'jakarta.go.id' },
  { text: 'Susenas 2024: rata-rata anggota rumah tangga 3,84 orang.', url: 'bps.go.id' },
  { text: 'Angka Keluarga Wijaya adalah keluarga contoh yang disusun untuk situs ini: konsisten antar halaman, bukan data survei.', url: '' },
];

// Format rupiah: 1250000 -> "Rp 1.250.000".
export function rupiah(n) {
  const sign = n < 0 ? '-' : '';
  const s = String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}Rp ${s}`;
}

// Format ringkas: 1500000 -> "Rp 1,5 jt".
export function rupiahShort(n) {
  if (Math.abs(n) >= 1000000) {
    const v = Math.round((n / 1000000) * 10) / 10;
    return `Rp ${String(v).replace('.', ',')} jt`;
  }
  if (Math.abs(n) >= 1000) return `Rp ${Math.round(n / 1000)} rb`;
  return rupiah(n);
}

// Escape HTML sebelum nilai dimasukkan ke template.
export function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
