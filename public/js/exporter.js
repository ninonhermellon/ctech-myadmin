// Import / export des données : PDF, Word (DOCX), Excel (XLSX) et CSV.
// Les bibliothèques (jsPDF, ExcelJS, JSZip) sont chargées à la demande depuis /vendor (fonctionnent hors-ligne une fois en cache).
import { store } from './data/store.js';
import { me } from './auth.js';
import { esc, iso, normalize } from './utils.js';
import { modal, toast } from './ui.js';

const VENDOR = 'vendor/';
const loaded = {};
function loadScript(file) {
  return (loaded[file] ||= new Promise((res, rej) => {
    const sc = document.createElement('script'); sc.src = VENDOR + file; sc.onload = res;
    sc.onerror = () => { delete loaded[file]; rej(new Error('Module d\'export indisponible (connexion requise au premier usage).')); };
    document.head.appendChild(sc);
  }));
}
const loadPDF = async () => { await loadScript('jspdf.umd.min.js'); await loadScript('jspdf.plugin.autotable.min.js'); return window.jspdf.jsPDF; };
const loadExcel = async () => { await loadScript('exceljs.min.js'); return window.ExcelJS; };
const loadZip = async () => { await loadScript('jszip.min.js'); return window.JSZip; };

export const FORMATS = {
  pdf: { label: 'PDF', icon: 'fa-file-pdf', color: '#dc2626', desc: 'Document imprimable, mis en page' },
  docx: { label: 'Word (DOCX)', icon: 'fa-file-word', color: '#2563eb', desc: 'Modifiable dans Word / LibreOffice' },
  xlsx: { label: 'Excel (XLSX)', icon: 'fa-file-excel', color: '#16a34a', desc: 'Tableur, calculs et filtres' },
  csv: { label: 'CSV', icon: 'fa-file-csv', color: '#64748b', desc: 'Texte séparé par « ; », universel' },
};

const TITLES = {
  etudiants: 'Inscriptions — liste des étudiants', formateurs: 'Formateurs', cours: 'Cours', filieres: 'Secteurs et filières', 'emploi-du-temps': 'Emploi du temps',
  'suivi-des-cours': 'Suivi des cours (cahier d\'émargement)', pointage: 'Pointage des formateurs', evaluations: 'Devoirs, examens et exposés', notes: 'Notes',
  encaissements: 'Encaissements', decaissements: 'Décaissements', solde: 'Solde et trésorerie', 'fonds-dg': 'Fonds spécial DG', clotures: 'Clôtures de caisse',
  rapports: 'Rapports financiers', budgets: 'Budgets', utilisateurs: 'Utilisateurs', diplomes: 'Diplômes', 'comparatif-sites': 'Comparatif des sites', audit: 'Journal d\'audit',
  relances: 'Relances des impayés', rapprochement: 'Rapprochement Mobile Money',
};
export function titleFromFilename(filename) {
  const base = filename.replace(/\.[a-z]+$/i, '');
  const key = Object.keys(TITLES).sort((a, b) => b.length - a.length).find(k => base.startsWith(k));
  const rest = key ? base.slice(key.length).replace(/^-/, '') : '';
  return (key ? TITLES[key] : base.replace(/[-_]/g, ' ')) + (rest ? ` (${rest.replace(/_/g, ' → ')})` : '');
}

/** Tableau → valeurs brutes */
function matrix(rows, columns) {
  return rows.map(r => columns.map(c => { const v = typeof c.value === 'function' ? c.value(r) : r[c.value]; return v == null ? '' : v; }));
}
const clean = v => String(v ?? '').replace(/[  ]/g, ' ').replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, '').trim();
const isNum = v => typeof v === 'number' || (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v.trim()) && v.trim().length < 15 && !/^0\d/.test(v.trim()));
const save = (blob, filename) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
const b64 = s => btoa(unescape(encodeURIComponent(s)));
const unb64 = s => decodeURIComponent(escape(atob(s)));

/* --------------------------------- EXPORT --------------------------------- */
export function writeCSV(filename, rows, columns) {
  const lines = [columns.map(c => c.label), ...matrix(rows, columns)].map(l => l.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';'));
  save(new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' }), filename.replace(/\.\w+$/, '') + '.csv');
}

async function writeXLSX(filename, rows, columns, title) {
  const ExcelJS = await loadExcel();
  const settings = await store.settings().catch(() => ({}));
  const wb = new ExcelJS.Workbook(); wb.creator = 'C-Tech MyAdmin'; wb.created = new Date();
  const ws = wb.addWorksheet(title.slice(0, 31).replace(/[\\/*?:[\]]/g, ' '), { views: [{ state: 'frozen', ySplit: 4 }] });
  ws.mergeCells(1, 1, 1, Math.max(1, columns.length)); ws.getCell(1, 1).value = `${settings.nom_long || 'Institut Congo Technologie'} — ${title}`;
  ws.getCell(1, 1).font = { bold: true, size: 14, color: { argb: 'FF1E4FA1' } };
  ws.mergeCells(2, 1, 2, Math.max(1, columns.length)); ws.getCell(2, 1).value = `Exporté le ${new Date().toLocaleString('fr-FR')} par ${me()?.nom_complet || ''} · ${rows.length} ligne(s)`;
  ws.getCell(2, 1).font = { italic: true, size: 9, color: { argb: 'FF64748B' } };
  const head = ws.getRow(4); columns.forEach((c, i) => { const cell = head.getCell(i + 1); cell.value = c.label; cell.font = { bold: true, color: { argb: 'FFFFFFFF' } }; cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E4FA1' } }; cell.alignment = { vertical: 'middle', wrapText: true }; });
  head.height = 22;
  matrix(rows, columns).forEach((vals, ri) => {
    const row = ws.getRow(5 + ri);
    vals.forEach((v, i) => { const cell = row.getCell(i + 1); cell.value = isNum(v) ? Number(v) : clean(v); if (isNum(v) && Math.abs(Number(v)) >= 1000) cell.numFmt = '#,##0'; if (ri % 2) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } }; });
  });
  ws.autoFilter = { from: { row: 4, column: 1 }, to: { row: 4 + rows.length, column: columns.length } };
  columns.forEach((c, i) => { const len = Math.max(c.label.length, ...matrix(rows.slice(0, 300), [c]).map(v => String(v[0]).length)); ws.getColumn(i + 1).width = Math.min(60, Math.max(8, len + 2)); });
  // Données brutes pour réimportation fidèle
  const raw = wb.addWorksheet('_donnees', { state: 'veryHidden' }); raw.getCell(1, 1).value = 'CTECH-DATA'; raw.getCell(1, 2).value = b64(JSON.stringify({ columns: columns.map(c => c.label), rows: matrix(rows, columns) }));
  save(new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), filename.replace(/\.\w+$/, '') + '.xlsx');
}

const xml = s => clean(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
async function writeDOCX(filename, rows, columns, title) {
  const JSZip = await loadZip();
  const settings = await store.settings().catch(() => ({}));
  const land = columns.length > 6;
  const W = land ? 15840 : 12240, H = land ? 12240 : 15840, margin = 720, usable = W - 2 * margin;
  const cw = Math.floor(usable / Math.max(1, columns.length));
  const para = (t, { b = false, sz = 20, color = '000000', align = 'left' } = {}) => `<w:p><w:pPr><w:jc w:val="${align}"/><w:spacing w:after="60"/></w:pPr><w:r><w:rPr>${b ? '<w:b/>' : ''}<w:color w:val="${color}"/><w:sz w:val="${sz}"/></w:rPr><w:t xml:space="preserve">${xml(t)}</w:t></w:r></w:p>`;
  const cell = (t, head, shade) => `<w:tc><w:tcPr><w:tcW w:w="${cw}" w:type="dxa"/>${head ? '<w:shd w:val="clear" w:color="auto" w:fill="1E4FA1"/>' : shade ? '<w:shd w:val="clear" w:color="auto" w:fill="F1F5F9"/>' : ''}</w:tcPr><w:p><w:pPr><w:spacing w:after="0"/></w:pPr><w:r><w:rPr>${head ? '<w:b/><w:color w:val="FFFFFF"/>' : ''}<w:sz w:val="${columns.length > 8 ? 14 : 17}"/></w:rPr><w:t xml:space="preserve">${xml(t)}</w:t></w:r></w:p></w:tc>`;
  const border = s => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="94A3B8"/>`;
  const table = `<w:tbl><w:tblPr><w:tblW w:w="${usable}" w:type="dxa"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(border).join('')}</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr>
    <w:tblGrid>${columns.map(() => `<w:gridCol w:w="${cw}"/>`).join('')}</w:tblGrid>
    <w:tr><w:trPr><w:tblHeader/></w:trPr>${columns.map(c => cell(c.label, true)).join('')}</w:tr>
    ${matrix(rows, columns).map((r, i) => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${r.map(v => cell(v, false, i % 2)).join('')}</w:tr>`).join('')}</w:tbl>`;
  const body = para('RÉPUBLIQUE DU CONGO', { b: true, sz: 18, align: 'center' }) + para((settings.nom_long || 'Institut Congo Technologie').toUpperCase(), { b: true, sz: 26, color: '1E4FA1', align: 'center' })
    + para(title.toUpperCase(), { b: true, sz: 24, align: 'center' }) + para(`Exporté le ${new Date().toLocaleString('fr-FR')} · ${rows.length} ligne(s)`, { sz: 16, color: '64748B', align: 'center' }) + table
    + para(`CTECH-DATA:${b64(JSON.stringify({ columns: columns.map(c => c.label), rows: matrix(rows, columns) }))}`, { sz: 2, color: 'FFFFFF' });
  const zip = new JSZip();
  zip.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  zip.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  zip.file('word/document.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="${W}" w:h="${H}"${land ? ' w:orient="landscape"' : ''}/><w:pgMar w:top="${margin}" w:right="${margin}" w:bottom="${margin}" w:left="${margin}" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>`);
  save(await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), filename.replace(/\.\w+$/, '') + '.docx');
}

async function writePDF(filename, rows, columns, title) {
  const jsPDF = await loadPDF();
  const settings = await store.settings().catch(() => ({}));
  const land = columns.length > 6;
  const doc = new jsPDF({ orientation: land ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  try { const img = await fetch('assets/img/logo.png').then(r => r.blob()).then(b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); })); doc.addImage(img, 'PNG', 12, 8, 16, 16); } catch { }
  doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(30, 79, 161); doc.text(clean((settings.nom_long || 'Institut Congo Technologie').toUpperCase()), W / 2, 13, { align: 'center' });
  doc.setFontSize(12); doc.setTextColor(0); doc.text(clean(title.toUpperCase()), W / 2, 20, { align: 'center' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(100); doc.text(clean(`Exporté le ${new Date().toLocaleString('fr-FR')} par ${me()?.nom_complet || ''} · ${rows.length} ligne(s)`), W / 2, 25, { align: 'center' });
  window.autoTable(doc, {
    startY: 29, head: [columns.map(c => clean(c.label))], body: matrix(rows, columns).map(r => r.map(clean)),
    styles: { fontSize: columns.length > 9 ? 6.5 : columns.length > 6 ? 7.5 : 8.5, cellPadding: 1.4, overflow: 'linebreak' },
    headStyles: { fillColor: [30, 79, 161], textColor: 255, fontStyle: 'bold' }, alternateRowStyles: { fillColor: [241, 245, 249] }, margin: { left: 10, right: 10 },
    didDrawPage: d => { doc.setFontSize(7); doc.setTextColor(120); doc.text(`C-Tech MyAdmin · page ${d.pageNumber}`, W - 10, doc.internal.pageSize.getHeight() - 6, { align: 'right' }); },
  });
  // Données intégrées pour pouvoir réimporter ce PDF dans l'application
  doc.setDocumentProperties({ title: clean(title), author: 'C-Tech MyAdmin', keywords: 'CTECH-DATA:' + b64(JSON.stringify({ columns: columns.map(c => c.label), rows: matrix(rows, columns) })) });
  doc.save(filename.replace(/\.\w+$/, '') + '.pdf');
}

export async function exportAs(format, filename, rows, columns, title = titleFromFilename(filename)) {
  if (!rows.length) toast('Aucune ligne à exporter : le fichier ne contiendra que les en-têtes', 'info');
  if (format === 'csv') return writeCSV(filename, rows, columns);
  if (format === 'xlsx') return writeXLSX(filename, rows, columns, title);
  if (format === 'docx') return writeDOCX(filename, rows, columns, title);
  if (format === 'pdf') return writePDF(filename, rows, columns, title);
}

/** Fenêtre de choix du format d'export */
export function exportDialog(filename, rows, columns, { title } = {}) {
  title ||= titleFromFilename(filename);
  const m = modal({
    title: `<i class="fa-solid fa-file-export c-primary"></i> Exporter — ${esc(title)}`,
    body: `<p class="small muted mb-2">${rows.length} ligne(s) · ${columns.length} colonne(s)</p>
      <div class="export-grid">${Object.entries(FORMATS).map(([k, f]) => `<button class="export-opt" data-fmt="${k}"><i class="fa-solid ${f.icon}" style="color:${f.color}"></i><b>${f.label}</b><span>${f.desc}</span></button>`).join('')}</div>`,
  });
  m.el.addEventListener('click', async e => {
    const b = e.target.closest('[data-fmt]'); if (!b) return;
    b.disabled = true; const old = b.innerHTML; b.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i><b>Préparation…</b>';
    try { await exportAs(b.dataset.fmt, filename, rows, columns, title); toast(`Export ${FORMATS[b.dataset.fmt].label} téléchargé`); m.close(); }
    catch (err) { console.error(err); toast(err.message, 'error', 6000); b.disabled = false; b.innerHTML = old; }
  });
}

/* --------------------------------- IMPORT --------------------------------- */
function parseCSV(text) {
  const first = text.split(/\r?\n/)[0] || '';
  const sep = [';', '\t', ','].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; continue; }
    if (c === '"') q = true; else if (c === sep) { row.push(cur.trim()); cur = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur.trim()); if (row.some(Boolean)) rows.push(row); row = []; cur = ''; } else cur += c;
  }
  row.push(cur.trim()); if (row.some(Boolean)) rows.push(row);
  return rows;
}
const embedded = s => { const m = String(s).match(/CTECH-DATA:([A-Za-z0-9+/=]+)/); if (!m) return null; const d = JSON.parse(unb64(m[1])); return [d.columns, ...d.rows]; };

/** Lit un fichier (CSV, XLSX, DOCX, PDF exporté par l'application) → tableau de lignes (1re ligne = en-têtes) */
export async function readTable(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (ext === 'csv' || ext === 'txt') return parseCSV((await file.text()).replace(/^﻿/, ''));
  if (ext === 'xlsx') {
    const ExcelJS = await loadExcel(); const wb = new ExcelJS.Workbook(); await wb.xlsx.load(await file.arrayBuffer());
    const raw = wb.getWorksheet('_donnees'); if (raw && raw.getCell(1, 1).value === 'CTECH-DATA') { const d = JSON.parse(unb64(raw.getCell(1, 2).value)); return [d.columns, ...d.rows]; }
    const ws = wb.worksheets.find(w => w.state === 'visible' || !w.state) || wb.worksheets[0];
    const out = [];
    ws.eachRow({ includeEmpty: false }, row => {
      const vals = []; row.eachCell({ includeEmpty: true }, (c, i) => { let v = c.value; if (v && typeof v === 'object') v = v instanceof Date ? iso(v) : v.text ?? v.result ?? v.richText?.map(t => t.text).join('') ?? ''; vals[i - 1] = v == null ? '' : String(v).trim(); });
      if (vals.some(Boolean)) out.push(vals);
    });
    return out;
  }
  if (ext === 'docx') {
    const JSZip = await loadZip(); const zip = await JSZip.loadAsync(await file.arrayBuffer());
    const x = await zip.file('word/document.xml').async('string');
    const emb = embedded(x); if (emb) return emb;
    const dom = new DOMParser().parseFromString(x, 'application/xml'); const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    const tbl = dom.getElementsByTagNameNS(W, 'tbl')[0]; if (!tbl) throw new Error('Aucun tableau trouvé dans ce document Word.');
    return [...tbl.getElementsByTagNameNS(W, 'tr')].map(tr => [...tr.getElementsByTagNameNS(W, 'tc')].map(tc => [...tc.getElementsByTagNameNS(W, 't')].map(t => t.textContent).join('').trim()));
  }
  if (ext === 'pdf') {
    const txt = new TextDecoder('latin1').decode(await file.arrayBuffer());
    const emb = embedded(txt);
    if (!emb) throw new Error('Ce PDF ne contient pas de données lisibles : seuls les PDF exportés par C-Tech MyAdmin peuvent être réimportés. Utilisez de préférence Excel, Word ou CSV.');
    return emb;
  }
  throw new Error('Format non pris en charge : utilisez un fichier PDF, DOCX, XLSX ou CSV.');
}

/**
 * Fenêtre d'import.
 * spec = { title, columns: [{ key, label, required, aliases }], build(obj, ctx) → enregistrement ou exception, save(records) → nombre, sample: [{...}] }
 */
export function importDialog(spec) {
  let parsed = null;
  const m = modal({
    title: `<i class="fa-solid fa-file-import c-primary"></i> Importer — ${esc(spec.title)}`, size: 'lg',
    body: `<div class="stack">
      <p class="small muted">Formats acceptés : <b>Excel (XLSX)</b>, <b>Word (DOCX, premier tableau)</b>, <b>CSV</b> et <b>PDF exporté par C-Tech MyAdmin</b>. La première ligne doit contenir les en-têtes de colonnes.</p>
      <div class="small"><b>Colonnes reconnues :</b> ${spec.columns.map(c => `<span class="tag" style="margin:.1rem">${esc(c.label)}${c.required ? ' *' : ''}</span>`).join(' ')}</div>
      <div class="flex flex-wrap" style="gap:.5rem"><label class="btn btn-primary" style="cursor:pointer"><i class="fa-solid fa-folder-open"></i> Choisir un fichier<input type="file" id="imp-file" accept=".xlsx,.csv,.docx,.pdf,.txt" hidden></label>
        <button class="btn btn-ghost" id="imp-model"><i class="fa-solid fa-file-excel"></i> Télécharger le modèle Excel</button></div>
      <div id="imp-prev"></div></div>`,
    footer: '<button class="btn btn-ghost" data-close>Annuler</button><button class="btn btn-primary" id="imp-go" disabled><i class="fa-solid fa-check"></i> Importer</button>',
  });
  const prev = m.el.querySelector('#imp-prev'), go = m.el.querySelector('#imp-go');
  m.el.querySelector('#imp-model').onclick = () => exportAs('xlsx', `modele-import-${normalize(spec.title).replace(/\s+/g, '-')}.xlsx`, spec.sample || [], spec.columns.map(c => ({ label: c.label, value: c.key })), `Modèle d'import — ${spec.title}`).catch(e => toast(e.message, 'error'));
  m.el.querySelector('#imp-file').onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    prev.innerHTML = '<div class="spinner"></div>'; go.disabled = true;
    try {
      const table = await readTable(file);
      if (table.length < 2) throw new Error('Le fichier ne contient aucune ligne de données.');
      const head = table[0].map(h => normalize(String(h).replace(/\s*\*$/, '')));
      const idx = spec.columns.map(c => head.findIndex(h => [c.label, c.key, ...(c.aliases || [])].map(x => normalize(x)).includes(h)));
      const missing = spec.columns.filter((c, i) => c.required && idx[i] < 0);
      if (missing.length) throw new Error(`Colonne(s) obligatoire(s) absente(s) : ${missing.map(c => c.label).join(', ')}`);
      const ctx = spec.context ? await spec.context() : {};
      parsed = table.slice(1).map((r, n) => {
        const obj = Object.fromEntries(spec.columns.map((c, i) => [c.key, idx[i] >= 0 ? String(r[idx[i]] ?? '').trim() : '']));
        try { const miss = spec.columns.filter(c => c.required && !obj[c.key]); if (miss.length) throw new Error(`${miss.map(c => c.label).join(', ')} manquant(s)`); return { n: n + 2, obj, rec: spec.build(obj, ctx) }; }
        catch (err) { return { n: n + 2, obj, error: err.message }; }
      });
      const ok = parsed.filter(p => !p.error), ko = parsed.filter(p => p.error);
      const shown = spec.columns.filter((c, i) => idx[i] >= 0).slice(0, 6);
      prev.innerHTML = `<div class="flex flex-wrap" style="gap:.5rem"><span class="badge tone-success">${ok.length} ligne(s) valide(s)</span>${ko.length ? `<span class="badge tone-danger">${ko.length} ligne(s) en erreur (ignorées)</span>` : ''}<span class="badge tone-primary plain">${esc(file.name)}</span></div>
        <div class="table-wrap mt-1" style="max-height:20rem;overflow:auto"><table class="table"><thead><tr><th>Ligne</th>${shown.map(c => `<th>${esc(c.label)}</th>`).join('')}<th>Contrôle</th></tr></thead><tbody>
        ${parsed.slice(0, 200).map(p => `<tr><td>${p.n}</td>${shown.map(c => `<td class="small">${esc(p.obj[c.key])}</td>`).join('')}<td class="small ${p.error ? 'c-danger' : 'c-success'}">${p.error ? esc(p.error) : '<i class="fa-solid fa-check"></i> OK'}</td></tr>`).join('')}</tbody></table></div>
        ${parsed.length > 200 ? `<p class="tiny muted">… ${parsed.length - 200} ligne(s) supplémentaire(s) non affichée(s).</p>` : ''}`;
      go.disabled = !ok.length; go.innerHTML = `<i class="fa-solid fa-check"></i> Importer ${ok.length} ligne(s)`;
    } catch (err) { prev.innerHTML = `<div class="list-item" style="background:var(--danger-100,#fee2e2)"><i class="fa-solid fa-triangle-exclamation c-danger"></i><span class="grow small">${esc(err.message)}</span></div>`; }
  };
  go.onclick = async () => {
    const recs = parsed.filter(p => !p.error).map(p => p.rec);
    go.disabled = true; go.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Import en cours…';
    try { const n = await spec.save(recs); toast(`${n ?? recs.length} ligne(s) importée(s)`); m.close(); spec.onDone?.(); }
    catch (err) { toast(err.message, 'error', 7000); go.disabled = false; go.innerHTML = `<i class="fa-solid fa-check"></i> Réessayer`; }
  };
}

/** Enregistre par paquets (limite les requêtes) */
export async function saveChunks(table, recs, size = 200) {
  let n = 0;
  for (let i = 0; i < recs.length; i += size) { const part = recs.slice(i, i + size); await store.insertMany(table, part); n += part.length; }
  return n;
}
