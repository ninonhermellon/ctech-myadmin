// Centre d'alertes : convocations de réunion et annonces envoyées à tous les utilisateurs.
// Tant que la date n'est pas passée, un pop-up de rappel s'affiche à chaque ouverture de l'application.
import { store } from '../data/store.js';
import { isSuper, isAdmin, me } from '../auth.js';
import { esc, iso } from '../utils.js';
import { toast, empty, formModal, confirmDialog, modal } from '../ui.js';
import { showAlertPopups } from '../notify.js';

const TYPES = { reunion: ['Réunion', 'fa-people-group', 'primary'], info: ['Annonce', 'fa-bullhorn', 'info'], urgent: ['Alerte urgente', 'fa-triangle-exclamation', 'danger'] };
const pad = n => String(n).padStart(2, '0');
const localInput = d => { const x = new Date(d); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}T${pad(x.getHours())}:${pad(x.getMinutes())}`; };

export async function render({ el, app }) {
  const manage = isSuper() || isAdmin();
  let tab = 'avenir';
  let [alertes, vues, profiles] = await Promise.all([store.all('alertes', { force: true }), store.all('alertes_vues', { force: true }).catch(() => []), store.all('profiles')]);

  const draw = () => {
    const now = Date.now();
    const list = alertes.filter(a => tab === 'avenir' ? !a.annulee && new Date(a.date_reunion) > now : tab === 'passees' ? new Date(a.date_reunion) <= now : a.annulee)
      .sort((a, b) => tab === 'avenir' ? a.date_reunion.localeCompare(b.date_reunion) : b.date_reunion.localeCompare(a.date_reunion));
    const nAv = alertes.filter(a => !a.annulee && new Date(a.date_reunion) > now).length;
    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Convocations et annonces diffusées à tout le personnel</p><h1>Centre d'alertes</h1></div>
        <div class="page-actions">${nAv ? '<button class="btn btn-ghost" id="replay"><i class="fa-solid fa-rotate"></i> Revoir les rappels</button>' : ''}
          ${manage ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-bullhorn"></i> Nouvelle alerte / réunion</button>' : ''}</div></div>
      <div class="card solid">
        <div class="segmented mb-2">${[['avenir', `À venir (${nAv})`], ['passees', 'Passées'], ['annulees', 'Annulées']].map(([k, l]) => `<button data-tab="${k}" class="${tab === k ? 'active' : ''}">${l}</button>`).join('')}</div>
        ${list.length ? `<div class="alert-cards">${list.map(a => card(a)).join('')}</div>` : empty(tab === 'avenir' ? 'Aucune réunion programmée' : 'Rien à afficher', 'fa-bullhorn', manage && tab === 'avenir' ? '<button class="btn btn-primary" data-add2>Convoquer une réunion</button>' : '')}
      </div>`;
  };
  const card = a => {
    const [lbl, ico, tone] = TYPES[a.type] || TYPES.info;
    const d = new Date(a.date_reunion);
    const mine = isSuper() || a.created_by === me().id;
    const v = vues.filter(x => x.alerte_id === a.id);
    const target = a.site_ids ? a.site_ids.map(id => app.siteName(id)).join(', ') : 'Tous les sites';
    return `<div class="alert-card tone-border-${tone} ${a.annulee ? 'annulee' : ''}">
      <div class="alert-date"><b>${d.getDate()}</b><span>${d.toLocaleDateString('fr-FR', { month: 'short' })}</span><small>${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</small></div>
      <div class="grow"><div class="flex flex-wrap" style="gap:.35rem"><span class="badge tone-${tone}"><i class="fa-solid ${ico}"></i> ${lbl}</span>${a.annulee ? '<span class="badge tone-danger plain">Annulée</span>' : ''}<span class="badge tone-primary plain"><i class="fa-solid fa-location-dot"></i> ${esc(target)}</span></div>
        <h3 style="margin:.4rem 0 .2rem">${esc(a.titre)}</h3>${a.message ? `<p class="small">${esc(a.message)}</p>` : ''}
        <p class="small muted">${d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} à ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}${a.lieu ? ` · ${esc(a.lieu)}` : ''}${a.lien_visio ? ` · <a href="${esc(a.lien_visio)}" target="_blank" rel="noopener">visioconférence</a>` : ''}</p>
        <p class="tiny muted">Par ${esc(a.created_by_nom || '—')}${mine ? ` · <button class="link-btn" data-vues="${a.id}"><i class="fa-regular fa-eye"></i> ${v.filter(x => x.confirme).length} confirmation(s), ${v.length} vu(s)</button>` : ''}</p></div>
      ${mine && manage && !a.annulee ? `<div class="actions"><button class="icon-btn sm" data-edit="${a.id}" title="Modifier / reporter" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>
        ${new Date(a.date_reunion) > Date.now() ? `<button class="icon-btn sm" data-cancel="${a.id}" title="Annuler la réunion" aria-label="Annuler"><i class="fa-solid fa-ban c-danger"></i></button>` : ''}</div>` : ''}
    </div>`;
  };
  draw();

  const reload = async () => { [alertes, vues] = await Promise.all([store.all('alertes', { force: true }), store.all('alertes_vues', { force: true }).catch(() => [])]); draw(); };
  el.addEventListener('click', async e => {
    const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; draw(); return; }
    if (e.target.closest('#add,[data-add2]')) return form(null, app, reload);
    if (e.target.closest('#replay')) { await showAlertPopups({ force: true }); return; }
    const ed = e.target.closest('[data-edit]'); if (ed) return form(alertes.find(a => a.id === ed.dataset.edit), app, reload);
    const c = e.target.closest('[data-cancel]');
    if (c) {
      const a = alertes.find(x => x.id === c.dataset.cancel);
      if (!(await confirmDialog({ title: 'Annuler cette réunion ?', message: `« ${esc(a.titre)} » — tous les destinataires seront notifiés.`, confirmLabel: 'Annuler la réunion' }))) return;
      try { await store.update('alertes', a.id, { annulee: true }); toast('Réunion annulée — destinataires notifiés'); reload(); } catch (err) { toast(err.message, 'error'); }
    }
    const v = e.target.closest('[data-vues]');
    if (v) {
      const a = alertes.find(x => x.id === v.dataset.vues); const vv = vues.filter(x => x.alerte_id === a.id);
      const concerned = profiles.filter(p => p.actif !== false && (!a.site_ids || p.role === 'super_admin' || a.site_ids.includes(p.site_id)));
      modal({ title: `<i class="fa-regular fa-eye"></i> Accusés de lecture — ${esc(a.titre)}`, size: 'lg',
        body: `<div class="table-wrap"><table class="table"><thead><tr><th>Utilisateur</th><th>Site</th><th>Statut</th><th>Affichages</th><th>Dernière vue</th></tr></thead><tbody>
          ${concerned.map(p => { const x = vv.find(y => y.user_id === p.id); return `<tr><td><b>${esc(p.nom_complet)}</b><div class="tiny muted">${esc(p.fonction || '')}</div></td><td>${esc(app.siteName(p.site_id) === '—' ? 'Direction' : app.siteName(p.site_id))}</td>
            <td>${x?.confirme ? '<span class="badge tone-success">Confirmé</span>' : x ? '<span class="badge tone-warning">Vu</span>' : '<span class="badge tone-danger plain">Pas encore vu</span>'}</td><td>${x?.vues || 0}</td><td class="small">${x ? new Date(x.derniere_vue).toLocaleString('fr-FR') : '—'}</td></tr>`; }).join('')}
          </tbody></table></div>`, footer: '<button class="btn btn-primary" data-close>Fermer</button>' });
    }
  });
  return store.on(t => { if (t === 'alertes' || t === 'alertes_vues') reload(); });
}

function form(a, app, onDone) {
  const isNew = !a; const u = me();
  const sites = isSuper() ? app.sites.filter(s => s.actif !== false) : app.sites.filter(s => s.id === u.site_id);
  const d0 = a ? new Date(a.date_reunion) : (() => { const x = new Date(); x.setDate(x.getDate() + 1); x.setHours(10, 0, 0, 0); return x; })();
  formModal({
    title: isNew ? '<i class="fa-solid fa-bullhorn c-primary"></i> Nouvelle alerte / réunion' : '<i class="fa-solid fa-pen c-primary"></i> Modifier / reporter',
    submitLabel: isNew ? 'Diffuser à tous' : 'Enregistrer', size: 'lg',
    body: `<div class="form-grid">
      <div class="field"><label for="a-type">Type *</label><select class="select" id="a-type" name="type">${Object.entries(TYPES).map(([k, [l]]) => `<option value="${k}" ${a?.type === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="field"><label for="a-date">Date et heure *</label><input class="input" type="datetime-local" id="a-date" name="date" required value="${localInput(d0)}" min="${localInput(new Date())}"></div>
      <div class="field full"><label for="a-titre">Objet *</label><input class="input" id="a-titre" name="titre" required maxlength="140" value="${esc(a?.titre || '')}" placeholder="Ex. Réunion du personnel — bilan du mois"></div>
      <div class="field full"><label for="a-msg">Message / ordre du jour</label><textarea class="input" id="a-msg" name="message" rows="4">${esc(a?.message || '')}</textarea></div>
      <div class="field"><label for="a-lieu">Lieu</label><input class="input" id="a-lieu" name="lieu" value="${esc(a?.lieu || '')}" placeholder="Salle de réunion, site de Poto-Poto"></div>
      <div class="field"><label for="a-visio">Lien de visioconférence</label><input class="input" type="url" id="a-visio" name="lien_visio" value="${esc(a?.lien_visio || '')}" placeholder="https://meet…"></div>
      <div class="field full"><label>Destinataires *</label>
        ${isSuper() ? `<label class="chip-check"><input type="checkbox" id="a-all" ${!a || !a.site_ids ? 'checked' : ''}> Tous les sites (tout le personnel)</label>` : ''}
        <div class="flex flex-wrap mt-1" id="a-sites" style="gap:.4rem">${sites.map(s => `<label class="chip-check"><input type="checkbox" value="${s.id}" ${!isSuper() || a?.site_ids?.includes(s.id) ? 'checked' : ''} ${!isSuper() ? 'disabled' : ''}> ${esc(s.nom)}</label>`).join('')}</div></div>
    </div>
    <p class="small muted mt-1"><i class="fa-solid fa-circle-info"></i> Chaque destinataire reçoit une notification immédiate, un pop-up s'affiche sur l'écran des utilisateurs connectés, puis à chaque ouverture de l'application jusqu'à la date de la réunion. Rappel automatique la veille.</p>`,
    onMount(f) { const all = f.querySelector('#a-all'); const s = () => f.querySelector('#a-sites').classList.toggle('hidden', !!all?.checked); if (all) { all.onchange = s; s(); } },
    async onSubmit(f) {
      const date = new Date(f.date.value);
      if (!(date > new Date())) throw new Error('La date doit être dans le futur.');
      const all = isSuper() && f.querySelector('#a-all').checked;
      const site_ids = isSuper() ? (all ? null : [...f.querySelectorAll('#a-sites input:checked')].map(i => i.value)) : [u.site_id];
      if (site_ids && !site_ids.length) throw new Error('Choisissez au moins un site.');
      const row = { type: f.type.value, titre: f.titre.value.trim(), message: f.message.value.trim() || null, lieu: f.lieu.value.trim() || null, lien_visio: f.lien_visio.value.trim() || null, date_reunion: date.toISOString(), site_ids };
      if (isNew) { await store.insert('alertes', row); toast('Alerte diffusée à tous les destinataires'); }
      else { await store.update('alertes', a.id, row); toast('Alerte mise à jour — destinataires notifiés'); }
      await onDone();
    },
  });
}
