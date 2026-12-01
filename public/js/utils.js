// Utilitaires généraux
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const nf = new Intl.NumberFormat('fr-FR');
export const num = n => nf.format(Math.round(Number(n) || 0));
export const fcfa = n => `${num(n)} FCFA`;
export function compact(n) {
  n = Number(n) || 0;
  if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.', ',') + ' M';
  if (Math.abs(n) >= 1e3) return Math.round(n / 1e3) + ' k';
  return String(Math.round(n));
}

export const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const MONTHS_SHORT = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
export const DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

export function iso(d = new Date()) {
  d = new Date(d);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function parseDate(s) {
  if (!s) return null;
  if (s instanceof Date) return s;
  const [y, m, d] = String(s).slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d || 1);
}
export function fdate(s, opts = { day: '2-digit', month: 'short', year: 'numeric' }) {
  const d = parseDate(s);
  return d ? d.toLocaleDateString('fr-FR', opts) : '—';
}
export const fmonth = s => { const d = parseDate(s); return d ? `${MONTHS[d.getMonth()]} ${d.getFullYear()}` : '—'; };
export function addMonths(d, n) { d = new Date(d); d.setMonth(d.getMonth() + n); return d; }
export function monthsBetween(a, b) {
  a = parseDate(a); b = parseDate(b);
  if (!a || !b) return 0;
  let m = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  if (b.getDate() >= a.getDate()) m += 1; // le mois entamé est dû
  return Math.max(0, m);
}
export function ago(ts) {
  const s = (Date.now() - new Date(ts).getTime()) / 1000;
  if (s < 60) return "à l'instant";
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`;
  if (s < 86400 * 30) return `il y a ${Math.floor(s / 86400)} j`;
  return fdate(ts);
}

export function uid() {
  return (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2));
}
export function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase() || '?';
}
export function debounce(fn, ms = 250) {
  let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}
export function groupBy(arr, key) {
  const f = typeof key === 'function' ? key : x => x[key];
  return arr.reduce((acc, x) => { const k = f(x); (acc[k] ||= []).push(x); return acc; }, {});
}
export const sum = (arr, f = x => x) => arr.reduce((a, x) => a + (Number(f(x)) || 0), 0);
export const byId = arr => Object.fromEntries(arr.map(x => [x.id, x]));
export function normalize(s) {
  return String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export function downloadCSV(filename, rows, columns) {
  const head = columns.map(c => c.label);
  const lines = [head, ...rows.map(r => columns.map(c => (typeof c.value === 'function' ? c.value(r) : r[c.value])))]
    .map(line => line.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';'));
  const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function readFileAsDataURL(file, maxSize = 360) {
  // Redimensionne l'image pour ne pas surcharger la base
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', .82));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function formData(form) {
  const out = {};
  for (const el of form.elements) {
    if (!el.name || el.disabled) continue;
    if (el.type === 'checkbox') out[el.name] = el.checked;
    else if (el.type === 'number') out[el.name] = el.value === '' ? null : Number(el.value);
    else out[el.name] = el.value.trim() === '' ? null : el.value.trim();
  }
  return out;
}

export function options(list, selected, { value = 'id', label = 'nom', empty } = {}) {
  const lab = typeof label === 'function' ? label : x => x[label];
  return (empty !== undefined ? `<option value="">${esc(empty)}</option>` : '') +
    list.map(x => `<option value="${esc(x[value])}" ${String(x[value]) === String(selected ?? '') ? 'selected' : ''}>${esc(lab(x))}</option>`).join('');
}

// Montant en lettres (pour les reçus)
export function numberToFrench(n) {
  n = Math.floor(Math.abs(Number(n) || 0));
  if (n === 0) return 'zéro';
  const u = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'];
  const t = ['', 'dix', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'];
  const below100 = x => {
    if (x < 17) return u[x];
    if (x < 20) return 'dix-' + u[x - 10];
    if (x < 70) { const d = Math.floor(x / 10), r = x % 10; return t[d] + (r === 1 ? '-et-un' : r ? '-' + u[r] : ''); }
    if (x < 80) return 'soixante' + (x === 71 ? '-et-onze' : '-' + below100(x - 60));
    const r = x - 80; return 'quatre-vingt' + (r === 0 ? 's' : '-' + below100(r));
  };
  const below1000 = x => {
    const c = Math.floor(x / 100), r = x % 100;
    let s = c === 0 ? '' : c === 1 ? 'cent' : u[c] + '-cent' + (r === 0 ? 's' : '');
    if (r) s += (s ? '-' : '') + below100(r);
    return s;
  };
  const parts = [];
  const millions = Math.floor(n / 1e6), thousands = Math.floor((n % 1e6) / 1000), rest = n % 1000;
  if (millions) parts.push(millions === 1 ? 'un million' : below1000(millions) + ' millions');
  if (thousands) parts.push(thousands === 1 ? 'mille' : below1000(thousands).replace(/cents$/, 'cent') + '-mille');
  if (rest) parts.push(below1000(rest));
  return parts.join(' ');
}
