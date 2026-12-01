// Composants d'interface : toasts, modales, dialogues de confirmation, tiroirs, menus
import { esc, initials } from './utils.js';

export function toast(message, type = 'success', ms = 3200) {
  const icons = { success: 'fa-circle-check', error: 'fa-circle-exclamation', info: 'fa-circle-info' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><span>${esc(message)}</span>`;
  document.getElementById('toasts').appendChild(el);
  setTimeout(() => { el.style.transition = 'opacity .3s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 300); }, ms);
}

let openCount = 0;
/**
 * Ouvre une modale.
 * @returns {{el, close, body}}
 */
export function modal({ title = '', body = '', footer = '', size = '', drawer = false, onClose } = {}) {
  const overlay = document.createElement('div');
  overlay.className = `overlay ${drawer ? 'drawer-overlay' : ''}`;
  overlay.innerHTML = `
    <div class="${drawer ? 'drawer' : 'modal'} ${size}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      ${title ? `<div class="modal-head"><h3>${title}</h3><button class="icon-btn sm" data-close aria-label="Fermer"><i class="fa-solid fa-xmark"></i></button></div>` : ''}
      <div class="modal-body">${body}</div>
      ${footer ? `<div class="modal-foot">${footer}</div>` : ''}
    </div>`;
  const prevFocus = document.activeElement;
  const close = () => {
    overlay.remove(); document.removeEventListener('keydown', onKey);
    if (--openCount <= 0) { openCount = 0; document.body.style.overflow = ''; }
    prevFocus?.focus?.(); onClose?.();
  };
  const onKey = e => { if (e.key === 'Escape' && overlay === document.querySelector('.overlay:last-of-type')) close(); };
  overlay.addEventListener('mousedown', e => { if (e.target === overlay) close(); });
  overlay.addEventListener('click', e => { if (e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden'; openCount++;
  setTimeout(() => overlay.querySelector('input:not([type=hidden]):not([readonly]), select, textarea, .btn-primary, [data-close]')?.focus(), 50);
  return { el: overlay, body: overlay.querySelector('.modal-body'), close };
}

/** Dialogue de confirmation (style « Delete article ») */
export function confirmDialog({ title = 'Confirmer', message = '', confirmLabel = 'Confirmer', cancelLabel = 'Annuler', tone = 'danger', icon = 'fa-exclamation' } = {}) {
  return new Promise(resolve => {
    let done = false;
    const m = modal({
      size: 'sm',
      body: `<div class="dialog">
        <div class="dialog-icon tone-${tone}"><i class="fa-solid ${icon}"></i></div>
        <h3>${esc(title)}</h3><p>${message}</p>
        <div class="dialog-actions">
          <button class="btn btn-ghost" data-act="no">${esc(cancelLabel)}</button>
          <button class="btn ${tone === 'danger' ? 'btn-danger' : 'btn-primary'}" data-act="yes">${esc(confirmLabel)}</button>
        </div></div>`,
      onClose: () => { if (!done) resolve(false); },
    });
    m.el.classList.add('center-sm');
    m.el.querySelector('.modal').style.borderRadius = '1.75rem';
    m.el.querySelector('[data-act=no]').onclick = () => { done = true; resolve(false); m.close(); };
    m.el.querySelector('[data-act=yes]').onclick = () => { done = true; resolve(true); m.close(); };
    setTimeout(() => m.el.querySelector('[data-act=no]').focus(), 60);
  });
}

/** Modale contenant un formulaire. onSubmit(form) peut lever une erreur pour rester ouvert */
export function formModal({ title, body, submitLabel = 'Enregistrer', size = '', onSubmit, onMount, drawer = false, extraFooter = '' }) {
  const m = modal({
    title, size, drawer,
    body: `<form id="mf" novalidate>${body}<button type="submit" hidden></button></form>`,
    footer: `${extraFooter}<button class="btn btn-ghost" data-close type="button">Annuler</button>
             <button class="btn btn-primary" type="button" data-submit><i class="fa-solid fa-check"></i> ${esc(submitLabel)}</button>`,
  });
  const form = m.el.querySelector('#mf');
  const btn = m.el.querySelector('[data-submit]');
  const submit = async () => {
    if (!form.reportValidity()) return;
    btn.disabled = true; const prev = btn.innerHTML; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enregistrement…';
    try { await onSubmit(form, m); m.close(); }
    catch (e) { console.error(e); toast(e.message || 'Une erreur est survenue', 'error', 5000); }
    finally { btn.disabled = false; btn.innerHTML = prev; }
  };
  btn.onclick = submit;
  form.addEventListener('submit', e => { e.preventDefault(); submit(); });
  onMount?.(form, m);
  return m;
}

/** Menu déroulant ancré à un élément */
export function dropdown(anchor, html, { align = 'right', width } = {}) {
  document.querySelectorAll('.dropdown').forEach(d => d.remove());
  const dd = document.createElement('div');
  dd.className = 'dropdown'; dd.innerHTML = html;
  if (width) dd.style.width = width;
  document.body.appendChild(dd);
  const r = anchor.getBoundingClientRect();
  const w = dd.offsetWidth;
  let left = align === 'right' ? r.right - w : r.left;
  left = Math.max(8, Math.min(left, innerWidth - w - 8));
  dd.style.left = left + 'px';
  dd.style.top = Math.min(r.bottom + 8, innerHeight - dd.offsetHeight - 8) + scrollY + 'px';
  const off = e => { if (!dd.contains(e.target) && !anchor.contains(e.target)) { dd.remove(); document.removeEventListener('mousedown', off); } };
  setTimeout(() => document.addEventListener('mousedown', off));
  dd.addEventListener('click', e => { if (e.target.closest('a,button')) setTimeout(() => dd.remove(), 0); });
  return dd;
}

export function avatar(name, photo, cls = '') {
  return `<span class="avatar ${cls}">${photo ? `<img src="${esc(photo)}" alt="" loading="lazy">` : esc(initials(name))}</span>`;
}

export const badge = (label, tone = 'primary', plain = false) => `<span class="badge tone-${tone} ${plain ? 'plain' : ''}">${esc(label)}</span>`;

export function empty(text = 'Aucune donnée', icon = 'fa-inbox', action = '') {
  return `<div class="empty"><i class="fa-solid ${icon}"></i><p>${esc(text)}</p>${action ? `<div class="mt-2">${action}</div>` : ''}</div>`;
}

export function loading() { return '<div class="spinner" role="status" aria-label="Chargement"></div>'; }

/** Document HTML autonome pour l'impression (cadre isolé, styles de l'application) */
function printDoc(html, { landscape = false, title = 'Document' } = {}) {
  const base = new URL('.', location.href).href;
  return `<!doctype html><html lang="fr" data-theme="light"><head><meta charset="utf-8"><title>${esc(title)}</title>
<base href="${base}">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap">
<link rel="stylesheet" href="css/app.css">
<style>@page{size:A4 ${landscape ? 'landscape' : 'portrait'};margin:8mm}
html,body{background:#fff!important;margin:0}
body.printing{padding:6mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body.printing .print-area{display:block!important}
@media print{body.printing{padding:0}}
@media screen{body.printing .od-page,body.printing .doc-page{box-shadow:0 2px 14px rgba(0,0,0,.12);padding:6mm;margin:0 auto 8mm;max-width:${landscape ? '281mm' : '194mm'}}}</style>
</head><body class="printing"><div class="print-area">${html}</div></body></html>`;
}

function whenReady(frame) {
  return new Promise(resolve => {
    const doc = frame.contentDocument;
    const imgs = [...doc.images];
    const fonts = doc.fonts ? doc.fonts.ready.catch(() => {}) : Promise.resolve();
    Promise.all([fonts, ...imgs.map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; }))])
      .then(() => setTimeout(resolve, 150));
  });
}

function printFrame(frame, title) {
  try {
    frame.contentWindow.focus();
    frame.contentWindow.print();
  } catch (e) {
    // repli : nouvelle fenêtre
    const w = window.open('', '_blank');
    if (!w) return toast('Autorisez les fenêtres pop-up pour imprimer', 'error');
    w.document.write(frame.contentDocument.documentElement.outerHTML); w.document.close();
    w.onload = () => { w.focus(); w.print(); };
  }
}

/**
 * Aperçu + impression d'un document (reçu, carte, attestation, diplôme…).
 * Le document est rendu dans un cadre isolé : il ne disparaît pas pendant l'impression
 * (fonctionne aussi sur téléphone, tablette et en PDF).
 */
export function printHTML(html, { landscape = false, title = 'Aperçu avant impression', direct = false } = {}) {
  const m = modal({
    title: `<i class="fa-solid fa-print c-primary"></i> ${esc(title)}`, size: 'xl',
    body: `<div class="print-preview"><iframe title="Aperçu du document"></iframe></div>`,
    footer: `<span class="small muted grow"><i class="fa-solid fa-circle-info"></i> Format A4 ${landscape ? 'paysage' : 'portrait'} · choisissez « Enregistrer en PDF » pour obtenir un fichier.</span>
      <button class="btn btn-ghost" data-close>Fermer</button><button class="btn btn-primary" data-print disabled><i class="fa-solid fa-print"></i> Imprimer / PDF</button>`,
  });
  const frame = m.el.querySelector('iframe');
  const btn = m.el.querySelector('[data-print]');
  frame.srcdoc = printDoc(html, { landscape, title });
  frame.onload = async () => {
    await whenReady(frame);
    btn.disabled = false;
    if (direct) printFrame(frame, title);
  };
  btn.onclick = () => printFrame(frame, title);
  return m;
}

/** Pagination simple côté client */
export function paginate(rows, page, perPage = 15) {
  const pages = Math.max(1, Math.ceil(rows.length / perPage));
  page = Math.min(Math.max(1, page), pages);
  return { rows: rows.slice((page - 1) * perPage, page * perPage), page, pages, total: rows.length, from: rows.length ? (page - 1) * perPage + 1 : 0, to: Math.min(page * perPage, rows.length) };
}
export function pager(p) {
  return `<div class="pagination"><span>${p.from}–${p.to} sur ${p.total}</span>
    <div class="flex"><button class="icon-btn sm" data-page="${p.page - 1}" ${p.page <= 1 ? 'disabled' : ''} aria-label="Page précédente"><i class="fa-solid fa-chevron-left"></i></button>
    <span>Page ${p.page} / ${p.pages}</span>
    <button class="icon-btn sm" data-page="${p.page + 1}" ${p.page >= p.pages ? 'disabled' : ''} aria-label="Page suivante"><i class="fa-solid fa-chevron-right"></i></button></div></div>`;
}
