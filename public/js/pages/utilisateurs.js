import { store } from '../data/store.js';
import { can, me, isSuper, ROLES, MODULES, ACTIONS, canManageUser, assignableRoles, DEFAULT_STANDARD_PERMS } from '../auth.js';
import { esc, formData, options, normalize, ago } from '../utils.js';
import { toast, formModal, confirmDialog, avatar, badge, empty } from '../ui.js';
import { userPic, displayName } from '../avatars.js';

export async function render({ el, app }) {
  const state = { q: '', role: '' };
  const sites = await store.all('sites');
  const siteName = id => sites.find(s => s.id === id)?.nom || '—';

  async function draw() {
    const [all, activity] = await store.many('profiles', 'activity');
    let users = app.site ? all.filter(u => u.site_id === app.site || u.role === 'super_admin') : all;
    if (state.role) users = users.filter(u => u.role === state.role);
    if (state.q) { const q = normalize(state.q); users = users.filter(u => normalize(`${u.nom_complet} ${u.username || ''} ${u.email} ${u.fonction}`).includes(q)); }
    const order = { super_admin: 0, admin: 1, standard: 2 };
    users.sort((a, b) => order[a.role] - order[b.role] || a.nom_complet.localeCompare(b.nom_complet));
    const lastSeen = id => activity.filter(a => a.user_id === id && a.action === 'connexion').sort((a, b) => b.created_at.localeCompare(a.created_at))[0]?.created_at;
    const counts = r => all.filter(u => u.role === r).length;

    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Comptes, rôles et autorisations</p><h1>Utilisateurs</h1></div>
        <div class="page-actions">${can('utilisateurs', 'c') ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-user-plus"></i> Nouvel utilisateur</button>' : ''}</div></div>
      <div class="grid grid-3" style="margin-bottom:1.25rem">${Object.entries(ROLES).map(([k, r]) => `
        <button class="card kpi" data-role="${k}" style="text-align:left;cursor:pointer;${state.role === k ? 'outline:2px solid var(--primary)' : ''}"><div class="kpi-top"><span class="kpi-label">${r.label}</span><span class="kpi-icon tone-${r.tone}"><i class="fa-solid ${r.icon}"></i></span></div>
        <div class="kpi-value">${counts(k)}</div><div class="kpi-foot">${esc(r.desc)}</div></button>`).join('')}</div>
      <div class="card solid">
        <div class="filters mb-2"><div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Nom, email, fonction…" value="${esc(state.q)}"></div>
          <select class="select" id="f-role"><option value="">Tous les rôles</option>${Object.entries(ROLES).map(([k, r]) => `<option value="${k}" ${state.role === k ? 'selected' : ''}>${r.label}</option>`).join('')}</select></div>
        ${users.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Utilisateur</th><th>Rôle</th><th>Site</th><th>Accès</th><th>Dernière connexion</th><th>Statut</th><th></th></tr></thead><tbody>
          ${users.map(u => { const r = ROLES[u.role]; const manage = canManageUser(u) && u.id !== me().id; return `<tr>
            <td class="cell-main"><div class="person">${avatar(displayName(u), userPic(u))}<span><b>${esc(displayName(u))} ${u.id === me().id ? '<span class="tag">vous</span>' : ''}</b><span>${u.username ? '@' + esc(u.username) + ' · ' : ''}${esc(u.email)}${u.fonction ? ' · ' + esc(u.fonction) : ''}</span></span></div></td>
            <td data-label="Rôle">${badge(r.label, r.tone)}</td>
            <td data-label="Site" class="nowrap">${u.role === 'super_admin' ? '<span class="muted">Tous les sites</span>' : esc(siteName(u.site_id))}</td>
            <td data-label="Accès" class="small">${u.role === 'standard' ? permSummary(u.permissions) : u.role === 'admin' ? 'Tous modules (son site)' : 'Accès total'}</td>
            <td data-label="Connexion" class="small muted">${lastSeen(u.id) ? ago(lastSeen(u.id)) : '—'}</td>
            <td data-label="Statut">${u.actif !== false ? badge('Actif', 'success') : badge('Désactivé', 'danger')}</td>
            <td><div class="actions">${manage && can('utilisateurs', 'u') ? `<button class="icon-btn sm" data-edit="${u.id}" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button><button class="icon-btn sm" data-pw="${u.id}" title="Réinitialiser le mot de passe" aria-label="Mot de passe"><i class="fa-solid fa-key"></i></button>` : ''}
              ${manage && can('utilisateurs', 'd') ? `<button class="icon-btn sm" data-del="${u.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ''}</div></td></tr>`; }).join('')}
        </tbody></table></div>` : empty('Aucun utilisateur')}
      </div>`;
    el.querySelector('#q').addEventListener('input', e => { state.q = e.target.value; draw().then(() => { const i = el.querySelector('#q'); i.focus(); i.setSelectionRange(state.q.length, state.q.length); }); });
    el.querySelector('#f-role').onchange = e => { state.role = e.target.value; draw(); };
    el.querySelector('#add')?.addEventListener('click', () => userForm());
    el.querySelectorAll('[data-role]').forEach(b => b.onclick = () => { state.role = state.role === b.dataset.role ? '' : b.dataset.role; draw(); });
    el.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => userForm(all.find(u => u.id === b.dataset.edit)));
    el.querySelectorAll('[data-pw]').forEach(b => b.onclick = () => resetPassword(all.find(u => u.id === b.dataset.pw)));
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      const u = all.find(x => x.id === b.dataset.del);
      if (await confirmDialog({ title: 'Supprimer ce compte ?', message: `<b>${esc(u.nom_complet)}</b> (${esc(u.email)}) ne pourra plus se connecter.<br>Astuce : vous pouvez aussi simplement le désactiver.`, confirmLabel: 'Supprimer' })) {
        try { await store.deleteUser(u.id); store.log('suppression', 'profiles', u.nom_complet, u.site_id).catch(() => {}); toast('Compte supprimé'); draw(); } catch (e) { toast(e.message, 'error'); }
      }
    });
  }

  function permSummary(p = {}) {
    const mods = MODULES.filter(m => p?.[m.key]);
    return mods.length ? mods.map(m => `<span class="tag" title="${[...p[m.key]].map(a => ACTIONS[a]).join(', ')}" style="margin:.1rem">${esc(m.label.split(' ')[0])} · ${esc(p[m.key].toUpperCase())}</span>`).join('') : '<span class="muted">Aucun</span>';
  }

  function userForm(u) {
    const isNew = !u; const self = me();
    const roles = assignableRoles();
    u = u || { role: 'standard', site_id: app.site || self.site_id || sites[0]?.id, actif: true, permissions: { ...DEFAULT_STANDARD_PERMS } };
    const siteList = isSuper() ? sites : sites.filter(s => s.id === self.site_id);
    // On ne peut accorder que les droits que l'on possède soi-même
    const grantable = (mod, a) => can(mod, a);

    formModal({
      title: isNew ? '<i class="fa-solid fa-user-plus c-primary"></i> Nouvel utilisateur' : `Modifier — ${esc(u.nom_complet)}`,
      size: 'lg', submitLabel: isNew ? 'Créer le compte' : 'Enregistrer',
      body: `<div class="stack"><div class="form-section"><h4>Informations</h4><div class="form-grid">
        <div class="field"><label>Nom complet *</label><input class="input" name="nom_complet" required value="${esc(u.nom_complet || '')}"></div>
        <div class="field"><label>Fonction</label><input class="input" name="fonction" value="${esc(u.fonction || '')}" placeholder="Secrétaire, caissier, chef de centre…" list="fonctions"><datalist id="fonctions">${['Directeur Général', 'Chef de centre', 'Superviseur', 'Secrétaire', 'Caissier(ère)', 'Comptable', 'Responsable pédagogique', 'Agent d\'accueil'].map(f => `<option value="${f}">`).join('')}</datalist></div>
        <div class="field"><label>Email (identifiant) *</label><input class="input" type="email" name="email" required value="${esc(u.email || '')}" ${isNew ? '' : 'readonly'}></div>
        <div class="field"><label>Téléphone</label><input class="input" type="tel" name="telephone" value="${esc(u.telephone || '')}"></div>
        ${isNew ? '<div class="field"><label>Mot de passe initial *</label><input class="input" type="text" name="password" required minlength="8" autocomplete="new-password" placeholder="8 caractères minimum"></div>' : ''}
        <div class="field ${isNew ? '' : 'full'} flex"><label class="switch"><input type="checkbox" name="actif" ${u.actif !== false ? 'checked' : ''}><span></span></label><span class="small bold">Compte actif</span></div>
      </div></div>
      <div class="form-section"><h4>Rôle & site</h4><div class="form-grid">
        <div class="field full"><div class="grid grid-3" style="gap:.6rem">${Object.entries(ROLES).filter(([k]) => roles.includes(k) || k === u.role).map(([k, r]) => `
          <label class="list-item" style="cursor:pointer;align-items:flex-start"><input type="radio" name="role" value="${k}" ${u.role === k ? 'checked' : ''} ${roles.includes(k) ? '' : 'disabled'} style="accent-color:var(--primary);margin-top:.25rem">
          <span class="grow"><b><i class="fa-solid ${r.icon}"></i> ${r.label}</b><span>${esc(r.desc)}</span></span></label>`).join('')}</div></div>
        <div class="field" id="site-field"><label>Site d'affectation *</label><select class="select" name="site_id" ${siteList.length === 1 ? 'disabled' : ''}>${options(siteList, u.site_id, { label: s => `${s.nom} — ${s.ville}` })}</select></div>
      </div></div>
      <div class="form-section" id="perm-section"><h4>Autorisations (rôle Standard)</h4>
        <p class="small muted mb-2">Cochez ce que ce membre du personnel peut faire. Il n'aura accès qu'aux données de son site.</p>
        <div class="table-wrap"><table class="table"><thead><tr><th>Module</th>${Object.values(ACTIONS).map(a => `<th class="text-center">${a}</th>`).join('')}</tr></thead><tbody>
        ${MODULES.map(m => `<tr><td><b class="small">${esc(m.label)}</b><div class="tiny muted">${esc(m.group)}</div></td>${Object.keys(ACTIONS).map(a => m.actions.includes(a)
          ? `<td class="text-center"><input type="checkbox" data-perm="${m.key}" data-act="${a}" ${(u.permissions?.[m.key] || '').includes(a) ? 'checked' : ''} ${grantable(m.key, a) ? '' : 'disabled title="Vous ne disposez pas de ce droit"'} style="width:1.1rem;height:1.1rem;accent-color:var(--primary)" aria-label="${esc(m.label)} — ${ACTIONS[a]}"></td>`
          : '<td class="text-center muted">—</td>').join('')}</tr>`).join('')}
        </tbody></table></div>
        <div class="flex mt-1"><button type="button" class="btn btn-sm btn-ghost" id="p-read">Lecture seule partout</button><button type="button" class="btn btn-sm btn-ghost" id="p-none">Tout décocher</button></div>
      </div></div>`,
      onMount(form) {
        const sync = () => {
          const role = form.querySelector('[name=role]:checked')?.value;
          form.querySelector('#perm-section').classList.toggle('hidden', role !== 'standard');
          form.querySelector('#site-field').classList.toggle('hidden', role === 'super_admin');
        };
        form.querySelectorAll('[name=role]').forEach(r => r.onchange = sync); sync();
        // cocher une action implique la lecture
        form.addEventListener('change', e => { const c = e.target; if (c.dataset.perm && c.checked && c.dataset.act !== 'r') { const r = form.querySelector(`[data-perm="${c.dataset.perm}"][data-act="r"]`); if (r && !r.disabled) r.checked = true; } });
        form.querySelector('#p-read').onclick = () => form.querySelectorAll('[data-perm]').forEach(c => { if (!c.disabled) c.checked = c.dataset.act === 'r'; });
        form.querySelector('#p-none').onclick = () => form.querySelectorAll('[data-perm]').forEach(c => { if (!c.disabled) c.checked = false; });
      },
      async onSubmit(form) {
        const v = formData(form);
        v.role = form.querySelector('[name=role]:checked')?.value || u.role;
        if (!roles.includes(v.role) && v.role !== u.role) throw new Error('Rôle non autorisé');
        v.site_id = v.role === 'super_admin' ? null : (siteList.length === 1 ? siteList[0].id : form.site_id.value);
        if (v.role !== 'super_admin' && !v.site_id) throw new Error('Choisissez un site d\'affectation.');
        const perms = {};
        form.querySelectorAll('[data-perm]:checked').forEach(c => { perms[c.dataset.perm] = (perms[c.dataset.perm] || '') + c.dataset.act; });
        // conserver les droits existants que l'éditeur ne peut pas accorder
        if (!isNew) for (const [k, acts] of Object.entries(u.permissions || {})) for (const a of acts) if (!can(k, a) && !(perms[k] || '').includes(a)) perms[k] = (perms[k] || '') + a;
        v.permissions = v.role === 'standard' ? perms : {};
        if (isNew || v.nom_complet !== u.nom_complet) { const parts = v.nom_complet.trim().split(/\s+/); v.prenom = parts.shift() || null; v.nom = parts.join(' ') || null; }
        if (isNew) {
          v.email = v.email.toLowerCase();
          await store.createUser(v); toast('Compte créé — communiquez l\'identifiant et le mot de passe à l\'utilisateur', 'success', 5000);
        } else {
          delete v.email; delete v.password;
          await store.update('profiles', u.id, v, `Utilisateur ${v.nom_complet}`); toast('Utilisateur mis à jour');
        }
        draw();
      },
    });
  }

  function resetPassword(u) {
    formModal({
      title: `<i class="fa-solid fa-key"></i> Nouveau mot de passe — ${esc(u.nom_complet)}`, size: 'sm', submitLabel: 'Réinitialiser',
      body: `<div class="field"><label>Nouveau mot de passe *</label><input class="input" type="text" name="password" required minlength="8" autocomplete="new-password"></div>`,
      async onSubmit(form) { await store.setPassword(u.id, form.password.value); toast('Mot de passe réinitialisé'); },
    });
  }

  await draw();
}

export function changeOwnPassword() {
  formModal({
    title: '<i class="fa-solid fa-key"></i> Changer mon mot de passe', size: 'sm', submitLabel: 'Mettre à jour',
    body: `<div class="stack"><div class="field"><label>Nouveau mot de passe *</label><input class="input" type="password" name="p1" required minlength="8" autocomplete="new-password"></div>
      <div class="field"><label>Confirmer *</label><input class="input" type="password" name="p2" required minlength="8" autocomplete="new-password"></div></div>`,
    async onSubmit(form) {
      if (form.p1.value !== form.p2.value) throw new Error('Les mots de passe ne correspondent pas.');
      await store.updateOwnPassword(form.p1.value);
      toast('Mot de passe modifié');
    },
  });
}
