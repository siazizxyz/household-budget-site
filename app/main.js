// DompetKeluarga — main.js
//
// Router hash dan semua kendali interaktif: pemilih bulan, saring dan
// urut kategori, formulir tambah transaksi, formulir tambah tabungan, dan
// kalkulator perencana 50/30/20. State disimpan di memori halaman ini;
// menambah transaksi atau tabungan langsung memperbarui angka di layar.

import { CATEGORIES, GOALS, HOUSEHOLD, INCOME_SOURCES, MONTHS, TRANSACTIONS, rupiah } from './data.js';
import * as views from './views.js';
import { txSummary } from './views.js';

const app = document.getElementById('app');

const state = {
  month: HOUSEHOLD.monthIndex,
  tx: TRANSACTIONS.map((t) => ({ ...t })),
  goals: GOALS.map((g) => ({ ...g })),
  incomeSources: INCOME_SOURCES.map((s) => ({ ...s })),
  kind: 'all',
  sort: 'amount-desc',
  planIncome: 12000000,
};

const ROUTES = [
  { hash: '#/', label: 'Beranda', render: () => views.dashboard(state) },
  { hash: '#/pemasukan', label: 'Pemasukan', render: () => views.income(state) },
  { hash: '#/pengeluaran', label: 'Belanja', render: () => views.expenses(state) },
  { hash: '#/bulanan', label: 'Bulanan', render: () => views.monthly(state) },
  { hash: '#/tabungan', label: 'Tabungan', render: () => views.savings(state) },
  { hash: '#/perencana', label: 'Perencana', render: () => views.planner(state) },
  { hash: '#/tentang', label: 'Tentang', render: () => views.about() },
];

const TITLES = {
  '#/': 'DompetKeluarga — Anggaran Rumah Tangga',
  '#/pemasukan': 'Pemasukan — DompetKeluarga',
  '#/pengeluaran': 'Belanja per Kategori — DompetKeluarga',
  '#/bulanan': 'Bulanan — DompetKeluarga',
  '#/tabungan': 'Target Tabungan — DompetKeluarga',
  '#/perencana': 'Perencana Anggaran 50/30/20 — DompetKeluarga',
  '#/tentang': 'Tentang & Metode — DompetKeluarga',
};

function currentHash() {
  const h = window.location.hash || '#/';
  return ROUTES.some((r) => r.hash === h) ? h : '#/';
}

function render() {
  window.__shotReady = false;
  const hash = currentHash();
  const route = ROUTES.find((r) => r.hash === hash);
  document.title = TITLES[hash] ?? TITLES['#/'];
  document.querySelectorAll('.site-nav a').forEach((a) => {
    if (a.getAttribute('href') === hash) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    } else {
      a.classList.remove('active');
      a.removeAttribute('aria-current');
    }
  });
  app.innerHTML = route.render();
  wire(hash);
  window.__shotReady = true;
}

function wire(hash) {
  if (hash === '#/pengeluaran') wireExpenses();
  if (hash === '#/bulanan') wireMonthly();
  if (hash === '#/tabungan') wireSavings();
  if (hash === '#/perencana') wirePlanner();
}

function wireExpenses() {
  document.querySelectorAll('[data-kind]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.kind = btn.getAttribute('data-kind');
      render();
    });
  });
  document.querySelectorAll('[data-sort]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.sort = btn.getAttribute('data-sort');
      render();
    });
  });
  const summary = document.getElementById('tx-summary');
  if (summary) summary.textContent = txSummary(state.tx);
  const form = document.getElementById('tx-form');
  if (form) {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const date = document.getElementById('tx-date').value.trim() || '26 Nov';
      const desc = document.getElementById('tx-desc').value.trim();
      const cat = document.getElementById('tx-cat').value;
      const type = document.getElementById('tx-type').value;
      const amount = Math.round(Number(document.getElementById('tx-amount').value));
      if (!desc || !Number.isFinite(amount) || amount <= 0) return;
      state.tx.unshift({ date, desc, cat, type, amount });
      render();
      const msg = document.getElementById('tx-summary');
      if (msg) msg.textContent = `Ditambahkan: ${desc} — ${type === 'in' ? '+' : '−'}${rupiah(amount)}. ${txSummary(state.tx)}`;
    });
  }
}

function wireMonthly() {
  const select = document.getElementById('month-select');
  if (select) {
    select.addEventListener('change', () => {
      state.month = Number(select.value);
      render();
    });
  }
}

function wireSavings() {
  const form = document.getElementById('goal-form');
  if (form) {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const id = document.getElementById('goal-select').value;
      const amount = Math.round(Number(document.getElementById('goal-amount').value));
      const goal = state.goals.find((g) => g.id === id);
      if (!goal || !Number.isFinite(amount) || amount <= 0) return;
      goal.saved += amount;
      render();
      const msg = document.getElementById('goal-msg');
      if (msg) msg.textContent = `Ditambahkan ${rupiah(amount)} ke “${goal.name}” — terkumpul ${rupiah(goal.saved)} dari ${rupiah(goal.target)}.`;
    });
  }
}

function wirePlanner() {
  const form = document.getElementById('plan-form');
  const input = document.getElementById('plan-income');
  const update = () => {
    const income = Math.round(Number(input.value));
    if (!Number.isFinite(income) || income <= 0) return;
    state.planIncome = income;
    const needs = Math.round(income * 0.5);
    const wants = Math.round(income * 0.3);
    const save = income - needs - wants;
    const set = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.textContent = rupiah(v);
    };
    set('plan-needs', needs);
    set('plan-wants', wants);
    set('plan-save', save);
  };
  if (input) input.addEventListener('input', update);
  if (form) {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      update();
    });
  }
}

window.addEventListener('hashchange', render);
render();
