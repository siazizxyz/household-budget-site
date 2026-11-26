// DompetKeluarga — charts.js
//
// Grafik SVG tanpa pustaka, digambar dari data.js. Donat untuk pangsa
// kategori, batang berkelompok untuk pemasukan lawan belanja per bulan,
// dan batang horizontal untuk peringkat kategori. Semua label dipotong
// agar tidak keluar dari area gambar.

const INK = '#1f2937';
const MUTED = '#6b7280';
const GRID = '#e5e7eb';

function fmtShort(v) {
  if (Math.abs(v) >= 1000000) {
    const n = Math.round((v / 1000000) * 10) / 10;
    return `${String(n).replace('.', ',')} jt`;
  }
  if (Math.abs(v) >= 1000) return `${Math.round(v / 1000)} rb`;
  return String(v);
}

function niceMax(values) {
  const hi = Math.max(0, ...values);
  if (hi <= 0) return 1;
  const step = 10 ** Math.floor(Math.log10(hi));
  return Math.ceil(hi / step) * step;
}

// Donat: pangsa tiap kategori dari total belanja bulan berjalan.
export function donutChart(rows, { size = 260 } = {}) {
  const total = rows.reduce((a, r) => a + r.value, 0) || 1;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const inner = r - 34;
  let angle = -Math.PI / 2;
  let paths = '';
  rows.forEach((row) => {
    const frac = row.value / total;
    const a0 = angle;
    const a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const ix0 = cx + inner * Math.cos(a0);
    const iy0 = cy + inner * Math.sin(a0);
    const ix1 = cx + inner * Math.cos(a1);
    const iy1 = cy + inner * Math.sin(a1);
    paths += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${ix1.toFixed(1)} ${iy1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${ix0.toFixed(1)} ${iy0.toFixed(1)} Z" fill="${row.color}"><title>${row.name}: ${fmtShort(row.value)} (${Math.round(frac * 100)}%)</title></path>`;
  });
  const pct = Math.round((rows[0] ? rows[0].value / total : 0) * 100);
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Pangsa belanja per kategori" style="max-width:100%;height:auto">${paths}<text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">${fmtShort(total)}</text><text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="11" fill="${MUTED}">total belanja</text><text x="${cx}" y="${cy + 30}" text-anchor="middle" font-size="11" fill="${MUTED}">terbesar ${pct}%</text></svg>`;
}

// Batang berkelompok: pemasukan (hijau) lawan belanja (oranye) per bulan.
export function groupedBars(months, { height = 240 } = {}) {
  const width = 640;
  const padL = 52;
  const padR = 12;
  const padT = 24;
  const padB = 30;
  const values = months.flatMap((m) => [m.income, m.expenses]);
  const hi = niceMax(values);
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const y = (v) => padT + plotH - (v / hi) * plotH;
  const slot = plotW / months.length;
  const barW = Math.min(22, slot * 0.3);
  let svg = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Pemasukan dan belanja per bulan">`;
  for (let g = 0; g <= 4; g += 1) {
    const gv = (hi * g) / 4;
    const gy = y(gv);
    svg += `<line x1="${padL}" y1="${gy}" x2="${width - padR}" y2="${gy}" stroke="${GRID}" stroke-width="1"/>`;
    svg += `<text x="${padL - 6}" y="${gy + 4}" text-anchor="end" font-size="11" fill="${MUTED}">${fmtShort(gv)}</text>`;
  }
  months.forEach((m, i) => {
    const cx = padL + slot * i + slot / 2;
    svg += `<rect x="${(cx - barW - 2).toFixed(1)}" y="${y(m.income).toFixed(1)}" width="${barW}" height="${(y(0) - y(m.income)).toFixed(1)}" rx="2" fill="#2f7d4f"><title>${m.label}: pemasukan ${fmtShort(m.income)}</title></rect>`;
    svg += `<rect x="${(cx + 2).toFixed(1)}" y="${y(m.expenses).toFixed(1)}" width="${barW}" height="${(y(0) - y(m.expenses)).toFixed(1)}" rx="2" fill="#d97706"><title>${m.label}: belanja ${fmtShort(m.expenses)}</title></rect>`;
    svg += `<text x="${cx.toFixed(1)}" y="${height - 10}" text-anchor="middle" font-size="11" fill="${MUTED}">${m.month}</text>`;
  });
  svg += `<g font-size="12" fill="${INK}"><rect x="${padL}" y="2" width="12" height="12" rx="2" fill="#2f7d4f"/><text x="${padL + 18}" y="12">Pemasukan</text><rect x="${padL + 118}" y="2" width="12" height="12" rx="2" fill="#d97706"/><text x="${padL + 136}" y="12">Belanja</text></g>`;
  return `${svg}</svg>`;
}

// Batang horizontal: peringkat kategori dari yang terbesar.
export function rankBars(rows, { height = 300 } = {}) {
  const width = 640;
  const padL = 120;
  const padR = 116;
  const padT = 8;
  const padB = 8;
  const max = Math.max(...rows.map((r) => r.value), 1);
  const rowH = (height - padT - padB) / rows.length;
  const barH = Math.min(22, rowH * 0.55);
  let svg = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Peringkat kategori belanja">`;
  rows.forEach((row, i) => {
    const y = padT + rowH * i + (rowH - barH) / 2;
    const w = ((width - padL - padR) * row.value) / max;
    const label = fmtShort(row.value);
    svg += `<text x="${padL - 8}" y="${(y + barH / 2 + 4).toFixed(1)}" text-anchor="end" font-size="12" fill="${INK}">${row.name}</text>`;
    svg += `<rect x="${padL}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${barH}" rx="3" fill="${row.color}"><title>${row.name}: ${label}</title></rect>`;
    // A value label that would run past the right edge goes inside the bar
    // instead, right-aligned in white, so no digit is ever clipped.
    if (padL + w + 8 + label.length * 7 > width - 4) {
      svg += `<text x="${(padL + w - 8).toFixed(1)}" y="${(y + barH / 2 + 4).toFixed(1)}" text-anchor="end" font-size="12" font-weight="600" fill="#ffffff">${label}</text>`;
    } else {
      svg += `<text x="${(padL + w + 8).toFixed(1)}" y="${(y + barH / 2 + 4).toFixed(1)}" font-size="12" font-weight="600" fill="${INK}">${label}</text>`;
    }
  });
  return `${svg}</svg>`;
}

// Garis tabungan bulanan (pemasukan − belanja) sepanjang tahun.
export function savingsLine(months, { height = 200 } = {}) {
  const width = 640;
  const padL = 52;
  const padR = 16;
  const padT = 24;
  const padB = 30;
  const vals = months.map((m) => m.income - m.expenses);
  const lo = Math.min(0, ...vals);
  const hi = Math.max(...vals);
  const span = hi - lo || 1;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const x = (i) => padL + (plotW * i) / Math.max(1, months.length - 1);
  const y = (v) => padT + plotH - ((v - lo) / span) * plotH;
  let svg = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Tabungan per bulan">`;
  for (let g = 0; g <= 4; g += 1) {
    const gv = lo + (span * g) / 4;
    const gy = y(gv);
    svg += `<line x1="${padL}" y1="${gy}" x2="${width - padR}" y2="${gy}" stroke="${GRID}" stroke-width="1"/>`;
    svg += `<text x="${padL - 6}" y="${gy + 4}" text-anchor="end" font-size="11" fill="${MUTED}">${fmtShort(gv)}</text>`;
  }
  if (lo < 0) {
    svg += `<line x1="${padL}" y1="${y(0)}" x2="${width - padR}" y2="${y(0)}" stroke="#9ca3af" stroke-width="1"/>`;
  }
  const points = vals.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  svg += `<polyline points="${points}" fill="none" stroke="#14532d" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  vals.forEach((v, i) => {
    svg += `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="4" fill="#f6f1e7" stroke="#14532d" stroke-width="2.5"><title>${months[i].label}: tabungan ${fmtShort(v)}</title></circle>`;
    svg += `<text x="${x(i).toFixed(1)}" y="${height - 10}" text-anchor="middle" font-size="11" fill="${MUTED}">${months[i].month}</text>`;
  });
  return `${svg}</svg>`;
}
