// Centre de notifications : lues / non lues, filtres, lecture en fenêtre, envoi (direction), résumé du jour au DG
import { store } from '../data/store.js';
import { isSuper, isAdmin, me } from '../auth.js';
import { esc, num, iso, normalize, sum, fcfa } from '../utils.js';
import { toast, empty, formModal, confirmDialog } from '../ui.js';
import { myNotifications, openNotification, notifRow, markRead, NIVEAUX, TYPES_NOTIF, refreshBell } from '../notify.js';
import { netMontant, partDG } from '../domain.js';

export async function render({ el, app }) {
  const state = { tab: 'non_lues', type: '', q: '' };
  let list = await myNotifications(true);

  const draw = () => {
    const unread = list.filter(n => !n.lu_at).length;
    const q = normalize(state.q);
    const rows = list.filter(n => (state.tab === 'toutes' || (state.tab === 'non_lues' ? !n.lu_at : n.lu_at))
      && (!state.type || n.type === state.type) && (!q || normalize(`${n.titre} ${n.message}`).includes(q)));
    const byType = Object.entries(TYPES_NOTIF).map(([k, t]) => [k, t, list.filter(n => n.type === k && !n.lu_at).length]);
    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Tout ce qui vous concerne, en temps réel</p><h1>Notifications</h1></div>
        <div class="page-actions">
          <button class="btn btn-ghost" id="read-all" ${unread ? '' : 'disabled'}><i class="fa-solid fa-check-double"></i> Tout marquer comme lu</button>
          <button class="btn btn-ghost" id="purge"><i class="fa-regular fa-trash-can"></i> Supprimer les lues</button>
          ${isSuper() || isAdmin() ? '<button class="btn btn-primary" id="send"><i class="fa-solid fa-paper-plane"></i> Envoyer une notification</button>' : ''}
        </div></div>
      ${isSuper() ? `<div class="card solid mb-2 flex flex-wrap between" style="gap:.75rem"><div><b><i class="fa-solid fa-chart-line c-primary"></i> Résumé du jour pour le DG</b><p class="small muted">Encaissements, décaissements, Fonds DG, clôtures et validations en attente — à envoyer par WhatsApp, SMS ou e-mail.</p></div>
        <button class="btn btn-soft" id="resume"><i class="fa-brands fa-whatsapp"></i> Préparer le résumé</button></div>` : ''}
      <div class="grid" style="grid-template-columns:minmax(0,15rem) minmax(0,1fr);gap:1rem" id="ngrid">
        <div class="card solid stack" style="align-self:start">
          <button class="notif-filter ${!state.type ? 'active' : ''}" data-type=""><i class="fa-solid fa-inbox"></i> Toutes catégories <span class="tag">${unread}</span></button>
          ${byType.map(([k, t, n]) => `<button class="notif-filter ${state.type === k ? 'active' : ''}" data-type="${k}"><i class="fa-solid ${t.icon}"></i> ${t.label} ${n ? `<span class="tag">${n}</span>` : ''}</button>`).join('')}
        </div>
        <div class="card solid">
          <div class="filters mb-2">
            <div class="segmented">${[['non_lues', `Non lues (${unread})`], ['lues', `Lues (${list.length - unread})`], ['toutes', `Toutes (${list.length})`]].map(([k, l]) => `<button data-tab="${k}" class="${state.tab === k ? 'active' : ''}">${l}</button>`).join('')}</div>
            <div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Rechercher…" value="${esc(state.q)}" aria-label="Rechercher"></div>
          </div>
          <div class="notif-list big">${rows.length ? rows.map(notifRow).join('') : empty(state.tab === 'non_lues' ? 'Aucune notification non lue — vous êtes à jour' : 'Aucune notification', 'fa-bell-slash')}</div>
        </div>
      </div>`;
    if (innerWidth < 900) el.querySelector('#ngrid').style.gridTemplateColumns = '1fr';
  };
  draw();

  const reload = async () => { list = await myNotifications(true); draw(); };
  el.addEventListener('click', async e => {
    const t = e.target.closest('[data-tab]'); if (t) { state.tab = t.dataset.tab; draw(); return; }
    const ty = e.target.closest('[data-type]'); if (ty) { state.type = ty.dataset.type; draw(); return; }
    const r = e.target.closest('[data-notif]'); if (r) { openNotification(list.find(n => n.id === r.dataset.notif), { onChange: reload }); setTimeout(draw, 50); return; }
    if (e.target.closest('#read-all')) { await markRead(list.filter(n => !n.lu_at).map(n => n.id)); toast('Toutes les notifications sont marquées comme lues'); return reload(); }
    if (e.target.closest('#purge')) {
      const lues = list.filter(n => n.lu_at); if (!lues.length) return toast('Aucune notification lue à supprimer', 'info');
      if (!(await confirmDialog({ title: `Supprimer ${lues.length} notification(s) lue(s) ?`, confirmLabel: 'Supprimer' }))) return;
      for (const n of lues) { try { await store.remove('notifications', n.id); } catch { } }
      toast('Notifications supprimées'); await refreshBell(); return reload();
    }
    if (e.target.closest('#send')) return sendForm(app);
    if (e.target.closest('#resume')) return resumeDG(app);
  });
  el.addEventListener('input', e => { if (e.target.id === 'q') { state.q = e.target.value; draw(); const i = el.querySelector('#q'); i.focus(); i.setSelectionRange(state.q.length, state.q.length); } });
  return store.on(t => { if (t === 'notifications') reload(); });
}

function sendForm(app) {
  const u = me();
  const sites = app.sites.filter(s => isSuper() || s.id === u.site_id);
  formModal({
    title: '<i class="fa-solid fa-paper-plane c-primary"></i> Envoyer une notification',
    submitLabel: 'Envoyer',
    body: `<div class="form-grid">
      <div class="field full"><label for="n-cible">Destinataires *</label><select class="select" id="n-cible" name="cible">
        ${isSuper() ? '<option value="all">Tous les utilisateurs (tous les sites)</option>' : ''}
        <option value="site">Tout le personnel d'un site</option><option value="site_admins">Les chefs de centre d'un site</option>${isSuper() ? '<option value="supers">Les Super Administrateurs</option>' : ''}</select></div>
      <div class="field full" id="n-site-f"><label for="n-site">Site</label><select class="select" id="n-site" name="site">${sites.map(s => `<option value="${s.id}">${esc(s.nom)} — ${esc(s.ville)}</option>`).join('')}</select></div>
      <div class="field"><label for="n-niv">Niveau</label><select class="select" id="n-niv" name="niveau">${Object.entries(NIVEAUX).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}</select></div>
      <div class="field full"><label for="n-t">Titre *</label><input class="input" id="n-t" name="titre" required maxlength="120"></div>
      <div class="field full"><label for="n-m">Message *</label><textarea class="input" id="n-m" name="message" rows="4" required></textarea></div>
    </div>`,
    onMount(f) { const c = f.querySelector('#n-cible'); const s = () => f.querySelector('#n-site-f').classList.toggle('hidden', ['all', 'supers'].includes(c.value)); c.onchange = s; s(); },
    async onSubmit(f) {
      const n = await store.rpc('envoyer_notification', { p_cible: f.cible.value, p_site: ['all', 'supers'].includes(f.cible.value) ? null : f.site.value, p_titre: f.titre.value.trim(), p_message: f.message.value.trim(), p_niveau: f.niveau.value });
      toast(`Notification envoyée à ${n} utilisateur(s)`);
      store.invalidate('notifications'); refreshBell();
    },
  });
}

/** Résumé de la journée à transmettre au DG (WhatsApp, SMS, e-mail) */
async function resumeDG(app) {
  const today = iso();
  const [payments, expenses, clotures, demandes, transferts, students, settings] = await Promise.all([store.all('payments'), store.all('expenses'), store.all('clotures').catch(() => []),
    store.all('demandes_decaissement').catch(() => []), store.all('fonds_dg_transferts').catch(() => []), store.all('students'), store.settings()]);
  const lines = [`*Institut C-Tech — Résumé du ${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}*`, ''];
  let tEnc = 0, tDec = 0, tDg = 0;
  for (const s of app.sites.filter(x => x.actif !== false)) {
    const p = payments.filter(x => x.site_id === s.id && x.date_paiement === today), d = expenses.filter(x => x.site_id === s.id && x.date_depense === today);
    const enc = sum(p, netMontant), dec = sum(d, x => x.montant), dg = sum(p, partDG); tEnc += enc; tDec += dec; tDg += dg;
    const c = clotures.find(x => x.site_id === s.id && x.date === today);
    const ins = students.filter(x => x.site_id === s.id && x.date_inscription === today).length;
    if (!p.length && !d.length && !ins) continue;
    lines.push(`📍 *${s.nom}* : +${num(enc)} / −${num(dec)} FCFA · Fonds DG ${num(dg)}${ins ? ` · ${ins} inscription(s)` : ''} · Caisse ${c ? (c.statut === 'validee' ? 'clôturée ✅' : 'clôture à valider') : 'non clôturée ⚠️'}${c?.ecart ? ` (écart ${num(c.ecart)})` : ''}`);
  }
  lines.push('', `💰 Encaissements : *${num(tEnc)} FCFA*`, `💸 Décaissements : *${num(tDec)} FCFA*`, `🏦 Part Fonds DG du jour : *${num(tDg)} FCFA*`, `📊 Caisse principale du jour : *${num(tEnc - tDg - tDec)} FCFA*`);
  const soldeDG = sum(payments, partDG) - sum(transferts, t => t.montant);
  lines.push(`🔐 Solde Fonds spécial DG : *${num(soldeDG)} FCFA*`);
  const att = demandes.filter(x => x.statut === 'en_attente');
  if (att.length) lines.push(`⏳ ${att.length} décaissement(s) à valider : ${num(sum(att, x => x.montant))} FCFA`);
  lines.push('', '— C-Tech MyAdmin');
  const text = lines.join('\n');
  const tel = (settings.telephone_dg || '').replace(/\D/g, '');
  formModal({
    title: '<i class="fa-solid fa-chart-line c-primary"></i> Résumé du jour pour le DG', submitLabel: 'Copier le texte', size: 'lg',
    body: `<textarea class="input" id="rs" rows="16" style="font-family:inherit;font-size:.85rem">${esc(text)}</textarea>
      <div class="flex flex-wrap mt-2" style="gap:.5rem">
        <a class="btn btn-soft" target="_blank" rel="noopener" id="wa" href="https://wa.me/${tel}?text=${encodeURIComponent(text)}"><i class="fa-brands fa-whatsapp"></i> WhatsApp${tel ? '' : ' (choisir le contact)'}</a>
        <a class="btn btn-ghost" id="sms" href="sms:${tel ? '+' + tel : ''}?body=${encodeURIComponent(text.replace(/\*/g, ''))}"><i class="fa-solid fa-comment-sms"></i> SMS</a>
        <a class="btn btn-ghost" id="mail" href="mailto:${esc(settings.email_dg || '')}?subject=${encodeURIComponent('Résumé du jour — Institut C-Tech')}&body=${encodeURIComponent(text.replace(/\*/g, ''))}"><i class="fa-regular fa-envelope"></i> E-mail</a>
      </div>${!tel ? '<p class="tiny muted mt-1">Renseignez le téléphone et l\'e-mail du DG dans Paramètres → Institut pour pré-remplir le destinataire.</p>' : ''}`,
    onMount(f) {
      const ta = f.querySelector('#rs');
      ta.oninput = () => { const t = ta.value; f.querySelector('#wa').href = `https://wa.me/${tel}?text=${encodeURIComponent(t)}`; f.querySelector('#sms').href = `sms:${tel ? '+' + tel : ''}?body=${encodeURIComponent(t.replace(/\*/g, ''))}`; f.querySelector('#mail').href = `mailto:${settings.email_dg || ''}?subject=${encodeURIComponent('Résumé du jour — Institut C-Tech')}&body=${encodeURIComponent(t.replace(/\*/g, ''))}`; };
    },
    async onSubmit(f) { await navigator.clipboard.writeText(f.querySelector('#rs').value); toast('Résumé copié'); },
  });
}
