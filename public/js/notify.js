// Centre de notifications (cloche) et rappels de réunion en pop-up
import { store } from './data/store.js';
import { esc, ago } from './utils.js';
import { modal, toast, dropdown } from './ui.js';

export const NIVEAUX = {
  info: { label: 'Information', tone: 'primary', icon: 'fa-circle-info' },
  succes: { label: 'Succès', tone: 'success', icon: 'fa-circle-check' },
  attention: { label: 'Attention', tone: 'warning', icon: 'fa-triangle-exclamation' },
  urgent: { label: 'Urgent', tone: 'danger', icon: 'fa-bell' },
};
export const TYPES_NOTIF = {
  info: { label: 'Information', icon: 'fa-circle-info' }, finance: { label: 'Finances', icon: 'fa-sack-dollar' },
  validation: { label: 'Validation', icon: 'fa-stamp' }, cloture: { label: 'Clôture de caisse', icon: 'fa-cash-register' },
  budget: { label: 'Budget', icon: 'fa-chart-pie' }, reunion: { label: 'Réunions & alertes', icon: 'fa-people-group' },
  systeme: { label: 'Système', icon: 'fa-gear' },
};

export async function myNotifications(force = false) {
  try { return (await store.all('notifications', { force })).filter(n => n.user_id === store.user?.id).sort((a, b) => b.created_at.localeCompare(a.created_at)); }
  catch { return []; }
}

/** Met à jour le compteur de la cloche */
export async function refreshBell() {
  const list = await myNotifications();
  const n = list.filter(x => !x.lu_at).length;
  const b = document.getElementById('notif-count');
  if (b) { b.textContent = n > 99 ? '99+' : String(n); b.classList.toggle('hidden', !n); }
  const btn = document.querySelector('[data-action=notifs]');
  if (btn) btn.setAttribute('aria-label', `Notifications${n ? ` (${n} non lue${n > 1 ? 's' : ''})` : ''}`);
  document.title = document.title.replace(/^\(\d+\+?\) /, '');
  if (n) document.title = `(${n > 99 ? '99+' : n}) ${document.title}`;
  return n;
}

export async function markRead(ids) {
  const now = new Date().toISOString();
  for (const id of ids) { try { await store.update('notifications', id, { lu_at: now }); } catch { /* ignoré */ } }
  await refreshBell();
}
export async function markUnread(id) { await store.update('notifications', id, { lu_at: null }); await refreshBell(); }

/** Ouvre une notification dans une fenêtre et la marque comme lue */
export function openNotification(n, { onChange } = {}) {
  const nv = NIVEAUX[n.niveau] || NIVEAUX.info; const t = TYPES_NOTIF[n.type] || TYPES_NOTIF.info;
  const m = modal({
    size: 'sm',
    body: `<div class="notif-modal">
      <div class="dialog-icon tone-${nv.tone}"><i class="fa-solid ${t.icon}"></i></div>
      <div class="flex" style="justify-content:center;gap:.4rem;flex-wrap:wrap"><span class="badge tone-${nv.tone}">${nv.label}</span><span class="badge tone-primary plain">${t.label}</span></div>
      <h3>${esc(n.titre)}</h3>
      <p class="notif-msg">${esc(n.message || '')}</p>
      ${n.data?.par ? `<p class="small muted">Envoyée par ${esc(n.data.par)}</p>` : ''}
      <p class="tiny muted"><i class="fa-regular fa-clock"></i> ${new Date(n.created_at).toLocaleString('fr-FR', { dateStyle: 'full', timeStyle: 'short' })}</p>
      <div class="dialog-actions">
        <button class="btn btn-ghost" data-unread><i class="fa-regular fa-envelope"></i> Marquer non lue</button>
        ${n.lien ? `<a class="btn btn-primary" href="${esc(n.lien)}" data-close><i class="fa-solid fa-arrow-right"></i> Ouvrir</a>` : '<button class="btn btn-primary" data-close>Fermer</button>'}
      </div></div>`,
  });
  m.el.classList.add('center-sm');
  if (!n.lu_at) { n.lu_at = new Date().toISOString(); markRead([n.id]).then(() => onChange?.()); }
  m.el.querySelector('[data-unread]').onclick = async () => { n.lu_at = null; await markUnread(n.id); m.close(); onChange?.(); };
}

export function notifRow(n) {
  const nv = NIVEAUX[n.niveau] || NIVEAUX.info; const t = TYPES_NOTIF[n.type] || TYPES_NOTIF.info;
  return `<button class="notif-row ${n.lu_at ? '' : 'unread'}" data-notif="${n.id}">
    <span class="kpi-icon tone-${nv.tone}"><i class="fa-solid ${t.icon}"></i></span>
    <span class="grow"><b>${esc(n.titre)}</b><span class="notif-sub">${esc(n.message || '')}</span><small>${ago(n.created_at)}</small></span>
    ${n.lu_at ? '' : '<span class="unread-dot" aria-label="Non lue"></span>'}</button>`;
}

/** Panneau déroulant de la cloche */
export async function bellPanel(anchor) {
  let tab = 'non_lues';
  let list = await myNotifications(true);
  const box = dropdown(anchor, '<div class="notif-panel"></div>', { width: 'min(26rem, 94vw)' });
  const panel = box.querySelector('.notif-panel');
  const draw = () => {
    const unread = list.filter(n => !n.lu_at).length;
    const rows = list.filter(n => tab === 'toutes' || (tab === 'non_lues' ? !n.lu_at : n.lu_at)).slice(0, 30);
    panel.innerHTML = `<div class="notif-head"><b>Notifications</b>${unread ? `<span class="badge tone-danger">${unread} non lue${unread > 1 ? 's' : ''}</span>` : ''}
        <button class="btn btn-sm btn-ghost" data-all ${unread ? '' : 'disabled'}><i class="fa-solid fa-check-double"></i> Tout marquer comme lu</button></div>
      <div class="segmented notif-tabs">${[['non_lues', `Non lues (${unread})`], ['lues', 'Lues'], ['toutes', `Toutes (${list.length})`]].map(([k, l]) => `<button data-tab="${k}" class="${tab === k ? 'active' : ''}">${l}</button>`).join('')}</div>
      <div class="notif-list">${rows.length ? rows.map(notifRow).join('') : `<div class="empty small" style="padding:1.5rem"><i class="fa-regular fa-bell-slash"></i><p>${tab === 'non_lues' ? 'Vous êtes à jour : aucune notification non lue.' : 'Aucune notification.'}</p></div>`}</div>
      <a class="notif-foot" href="#/notifications"><i class="fa-solid fa-inbox"></i> Ouvrir le centre de notifications</a>`;
  };
  draw();
  panel.addEventListener('click', async e => {
    e.stopPropagation();
    const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; draw(); return; }
    if (e.target.closest('[data-all]')) { await markRead(list.filter(n => !n.lu_at).map(n => n.id)); list.forEach(n => { n.lu_at ||= new Date().toISOString(); }); draw(); toast('Toutes les notifications sont marquées comme lues'); return; }
    const r = e.target.closest('[data-notif]');
    if (r) { box.remove(); openNotification(list.find(n => n.id === r.dataset.notif)); }
    if (e.target.closest('.notif-foot')) box.remove();
  });
}

/* ------------------- Rappels de réunion (pop-up à chaque ouverture) ------------------- */
const shownThisLoad = new Set();
export async function upcomingAlerts(force = false) {
  try {
    const now = Date.now();
    return (await store.all('alertes', { force })).filter(a => !a.annulee && new Date(a.date_reunion).getTime() > now
      && (!a.site_ids || !store.user?.site_id || store.user.role === 'super_admin' || a.site_ids.includes(store.user.site_id)))
      .sort((a, b) => a.date_reunion.localeCompare(b.date_reunion));
  } catch { return []; }
}

function countdown(d) {
  const ms = new Date(d) - Date.now(); if (ms <= 0) return 'maintenant';
  const j = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), mn = Math.floor(ms % 36e5 / 6e4);
  return j ? `dans ${j} jour${j > 1 ? 's' : ''} ${h} h` : h ? `dans ${h} h ${String(mn).padStart(2, '0')} min` : `dans ${mn} min`;
}

/** Affiche, l'une après l'autre, les réunions à venir (à chaque connexion, ouverture ou rafraîchissement) */
export async function showAlertPopups({ only = null, force = false } = {}) {
  const list = only ? [only] : await upcomingAlerts(true);
  const queue = list.filter(a => force || !shownThisLoad.has(a.id));
  for (const a of queue) {
    shownThisLoad.add(a.id);
    await new Promise(resolve => {
      const urgent = a.type === 'urgent';
      const m = modal({
        size: 'sm',
        body: `<div class="alert-pop ${urgent ? 'urgent' : ''}">
          <div class="alert-pop-band"><i class="fa-solid ${a.type === 'reunion' ? 'fa-people-group' : urgent ? 'fa-triangle-exclamation' : 'fa-bullhorn'}"></i>
            <span>${a.type === 'reunion' ? 'RAPPEL DE RÉUNION' : urgent ? 'ALERTE URGENTE' : 'ANNONCE'}</span></div>
          <h3>${esc(a.titre)}</h3>
          ${a.message ? `<p>${esc(a.message)}</p>` : ''}
          <div class="alert-pop-when">
            <div><i class="fa-regular fa-calendar"></i><b class="cap">${new Date(a.date_reunion).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</b></div>
            <div><i class="fa-regular fa-clock"></i><b>${new Date(a.date_reunion).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</b> <span class="tag" data-cd>${countdown(a.date_reunion)}</span></div>
            ${a.lieu ? `<div><i class="fa-solid fa-location-dot"></i><b>${esc(a.lieu)}</b></div>` : ''}
            ${a.lien_visio ? `<div><i class="fa-solid fa-video"></i><a href="${esc(a.lien_visio)}" target="_blank" rel="noopener">Rejoindre en visioconférence</a></div>` : ''}
          </div>
          <p class="tiny muted">Convoquée par ${esc(a.created_by_nom || 'la Direction')} · ce rappel s'affichera à chaque ouverture de l'application jusqu'à la date de la réunion.</p>
          <div class="dialog-actions"><button class="btn btn-ghost" data-close>Me le rappeler</button><button class="btn btn-primary" data-ok><i class="fa-solid fa-check"></i> J'ai pris connaissance</button></div>
        </div>`,
        onClose: resolve,
      });
      m.el.classList.add('center-sm');
      const t = setInterval(() => { const c = m.el.querySelector('[data-cd]'); if (c) c.textContent = countdown(a.date_reunion); else clearInterval(t); }, 30000);
      store.rpc('alerte_vue', { p_id: a.id, p_confirme: false }).catch(() => {});
      m.el.querySelector('[data-ok]').onclick = () => { store.rpc('alerte_vue', { p_id: a.id, p_confirme: true }).catch(() => {}); m.close(); };
    });
  }
}

/** Branche le temps réel : nouvelle notification → toast + cloche ; nouvelle alerte → pop-up immédiat */
export function wireRealtime() {
  return store.on(async (table, payload) => {
    if (table === 'notifications') {
      const n = await refreshBell();
      if (payload?.eventType === 'INSERT' && payload.new?.user_id === store.user?.id) {
        toast(`🔔 ${payload.new.titre}`, payload.new.niveau === 'urgent' ? 'error' : 'info', 6000);
        try { navigator.vibrate?.(120); } catch { }
      }
      return n;
    }
    if (table === 'alertes' && payload?.eventType === 'INSERT' && store.user) {
      const a = payload.new;
      if (!a.annulee && new Date(a.date_reunion) > new Date() && (!a.site_ids || store.user.role === 'super_admin' || a.site_ids.includes(store.user.site_id))) showAlertPopups({ only: a });
    }
  });
}
