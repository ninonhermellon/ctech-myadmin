// Formateurs : fiches, sites d'intervention, taux de la séance, salaire cumulé (pointages)
import { store } from '../data/store.js';
import { can, me, isSuper } from '../auth.js';
import { esc, fcfa, num, normalize, downloadCSV, iso, sum } from '../utils.js';
import { toast, formModal, confirmDialog, avatar, badge, empty } from '../ui.js';
import { MODES_PAIEMENT } from '../data/catalog.js';
import { formateurName, tauxFor, DEFAULT_TAUX, nbS } from '../teaching.js';

export async function render({ el, app }) {
  let q = '', showInactive = false;
  const [sites, settings] = await Promise.all([store.all('sites'), store.settings()]);
  const siteName = id => sites.find(s => s.id === id)?.nom || id;

  async function draw() {
    const [formateurs, pointages, cours, schedules] = await store.many('formateurs', 'pointages', 'cours', 'schedules');
    let list = formateurs.filter(f => !app.site || (f.site_ids || []).includes(app.site));
    if (!showInactive) list = list.filter(f => f.actif !== false);
    if (q) { const n = normalize(q); list = list.filter(f => normalize(`${f.nom} ${f.prenom} ${f.telephone} ${f.specialites}`).includes(n)); }
    list.sort((a, b) => a.nom.localeCompare(b.nom));
    const pt = id => pointages.filter(p => p.formateur_id === id);
    const month = iso().slice(0, 7);
    const totals = { du: sum(pointages.filter(p => p.statut !== 'paye'), p => p.montant), mois: sum(pointages.filter(p => p.date.startsWith(month)), p => p.montant) };

    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Scolarité · intervenants de l'Institut</p><h1>Formateurs</h1></div>
        <div class="page-actions">
          <button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button>
          ${can('formateurs', 'c') ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-user-plus"></i> Nouveau formateur</button>' : ''}
        </div></div>
      <div class="grid grid-3" style="margin-bottom:1.25rem">
        <div class="card kpi"><div class="kpi-top"><span class="kpi-label">Formateurs actifs</span><span class="kpi-icon tone-primary"><i class="fa-solid fa-chalkboard-user"></i></span></div><div class="kpi-value">${formateurs.filter(f => f.actif !== false).length}</div><div class="kpi-foot">${cours.length} cours au catalogue</div></div>
        <div class="card kpi"><div class="kpi-top"><span class="kpi-label">Pointé ce mois</span><span class="kpi-icon tone-accent"><i class="fa-solid fa-user-clock"></i></span></div><div class="kpi-value" style="font-size:1.5rem">${fcfa(totals.mois)}</div><div class="kpi-foot">1 séance de ${Math.round((settings.duree_seance_min || 120) / 60)} h = ${fcfa(settings.taux_seance || DEFAULT_TAUX)}</div></div>
        <div class="card kpi"><div class="kpi-top"><span class="kpi-label">Reste à payer</span><span class="kpi-icon tone-danger"><i class="fa-solid fa-hand-holding-dollar"></i></span></div><div class="kpi-value" style="font-size:1.5rem">${fcfa(totals.du)}</div><div class="kpi-foot"><a href="#/scolarite/pointage">Voir le pointage</a></div></div>
      </div>
      <div class="card solid">
        <div class="filters mb-2"><div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Nom, téléphone, spécialité…" value="${esc(q)}" aria-label="Rechercher"></div>
          <label class="chip-check"><input type="checkbox" id="inact" ${showInactive ? 'checked' : ''}> Afficher les inactifs</label></div>
        ${list.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Formateur</th><th>Spécialités</th><th>Sites</th><th>Taux / séance</th><th>Séances</th><th class="text-right">Cumul pointé</th><th class="text-right">Reste à payer</th><th></th></tr></thead><tbody>
          ${list.map(f => {
            const p = pt(f.id); const due = sum(p.filter(x => x.statut !== 'paye'), x => x.montant);
            const nbCours = schedules.filter(s => s.formateur_id === f.id && s.date >= iso()).length;
            return `<tr style="${f.actif === false ? 'opacity:.55' : ''}"><td class="cell-main"><div class="person">${avatar(`${f.prenom || ''} ${f.nom}`, f.photo)}<span><b>${esc(formateurName(f))}</b><span>${esc(f.telephone || '')}${f.email ? ' · ' + esc(f.email) : ''}</span></span></div></td>
              <td data-label="Spécialités" class="small">${esc(f.specialites || '—')}</td>
              <td data-label="Sites" class="small">${(f.site_ids || []).map(id => `<span class="tag">${esc(siteName(id))}</span>`).join(' ')}</td>
              <td data-label="Taux">${fcfa(tauxFor(f, settings))}${f.taux_seance ? '' : '<div class="tiny muted">taux standard</div>'}</td>
              <td data-label="Séances">${nbS(sum(p, x => x.nb_seances))}<div class="tiny muted">${nbCours} cours à venir</div></td>
              <td data-label="Cumul" class="text-right bold">${fcfa(sum(p, x => x.montant))}</td>
              <td data-label="Reste" class="text-right ${due ? 'c-danger bold' : 'muted'}">${fcfa(due)}</td>
              <td><div class="actions">
                ${can('pointage', 'r') ? `<a class="icon-btn sm" href="#/scolarite/pointage?formateur=${f.id}" title="Pointages et salaire" aria-label="Pointages"><i class="fa-solid fa-user-clock"></i></a>` : ''}
                ${can('formateurs', 'u') ? `<button class="icon-btn sm" data-edit="${f.id}" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ''}
                ${can('formateurs', 'd') ? `<button class="icon-btn sm" data-del="${f.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ''}</div></td></tr>`;
          }).join('')}</tbody></table></div>`
        : empty('Aucun formateur enregistré', 'fa-chalkboard-user', can('formateurs', 'c') ? '<button class="btn btn-primary" data-add>Ajouter un formateur</button>' : '')}
      </div>`;

    el.querySelector('#q').addEventListener('input', e => { q = e.target.value; draw().then(() => { const i = el.querySelector('#q'); i.focus(); i.setSelectionRange(q.length, q.length); }); });
    el.querySelector('#inact').onchange = e => { showInactive = e.target.checked; draw(); };
    el.querySelectorAll('#add,[data-add]').forEach(b => b.onclick = () => form());
    el.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => form(formateurs.find(f => f.id === b.dataset.edit)));
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      const f = formateurs.find(x => x.id === b.dataset.del);
      if (pt(f.id).length) return toast('Ce formateur a des pointages : désactivez-le plutôt que de le supprimer.', 'error', 5000);
      if (!(await confirmDialog({ title: 'Supprimer ce formateur ?', message: `<b>${esc(formateurName(f))}</b>`, confirmLabel: 'Supprimer' }))) return;
      try { await store.remove('formateurs', f.id, `Formateur ${formateurName(f)}`); toast('Formateur supprimé'); draw(); } catch (e) { toast(e.message, 'error'); }
    });
    el.querySelector('#csv').onclick = () => downloadCSV(`formateurs-${iso()}.csv`, list, [
      { label: 'Civilité', value: 'civilite' }, { label: 'Nom', value: 'nom' }, { label: 'Prénom', value: 'prenom' }, { label: 'Téléphone', value: 'telephone' },
      { label: 'Email', value: 'email' }, { label: 'Spécialités', value: 'specialites' }, { label: 'Sites', value: f => (f.site_ids || []).map(siteName).join(', ') },
      { label: 'Taux séance', value: f => tauxFor(f, settings) }, { label: 'Cumul pointé', value: f => sum(pt(f.id), x => x.montant) }, { label: 'Reste à payer', value: f => sum(pt(f.id).filter(x => x.statut !== 'paye'), x => x.montant) },
    ]);
  }

  function form(f) {
    const isNew = !f;
    const mySite = me().site_id;
    const siteList = isSuper() ? sites : sites.filter(s => s.id === mySite);
    f = f || { civilite: 'M.', site_ids: app.site ? [app.site] : mySite ? [mySite] : [], actif: true, mode_paiement: 'especes' };
    formModal({
      title: isNew ? '<i class="fa-solid fa-user-plus c-primary"></i> Nouveau formateur' : `Modifier — ${esc(formateurName(f))}`, size: 'lg',
      body: `<div class="form-grid">
        <div class="field"><label for="f-civ">Civilité</label><select class="select" id="f-civ" name="civilite">${['M.', 'Mme', 'Mlle', 'Dr', 'Ing.'].map(c => `<option ${f.civilite === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
        <div class="field"><label for="f-nom">Nom *</label><input class="input" id="f-nom" name="nom" required maxlength="60" value="${esc(f.nom || '')}" style="text-transform:uppercase"></div>
        <div class="field"><label for="f-pre">Prénom(s)</label><input class="input" id="f-pre" name="prenom" maxlength="60" value="${esc(f.prenom || '')}"></div>
        <div class="field"><label for="f-tel">Téléphone</label><input class="input" id="f-tel" name="telephone" type="tel" value="${esc(f.telephone || '+242 ')}"></div>
        <div class="field"><label for="f-mail">Email</label><input class="input" id="f-mail" name="email" type="email" value="${esc(f.email || '')}"></div>
        <div class="field"><label for="f-adr">Adresse</label><input class="input" id="f-adr" name="adresse" value="${esc(f.adresse || '')}"></div>
        <div class="field full"><label for="f-spe">Spécialités / modules enseignés</label><input class="input" id="f-spe" name="specialites" value="${esc(f.specialites || '')}" placeholder="Ex. Microsoft Word, Comptabilité, Communication…"></div>
        <div class="field full"><label>Sites d'intervention *</label><div class="fil-picker">${siteList.map(s => `<label class="chip-check ${(f.site_ids || []).includes(s.id) ? 'on' : ''}"><input type="checkbox" name="site" value="${s.id}" ${(f.site_ids || []).includes(s.id) || siteList.length === 1 ? 'checked' : ''} ${siteList.length === 1 ? 'disabled' : ''}> ${esc(s.nom)} <span class="tiny muted">${esc(s.ville)}</span></label>`).join('')}</div></div>
        <div class="field"><label for="f-taux">Taux de la séance (FCFA)</label><input class="input" id="f-taux" name="taux_seance" type="number" min="0" step="500" value="${f.taux_seance ?? ''}" placeholder="${settings.taux_seance || DEFAULT_TAUX} (taux standard)"><span class="hint">Laisser vide pour appliquer le taux standard de l'institut</span></div>
        <div class="field"><label for="f-mode">Mode de paiement habituel</label><select class="select" id="f-mode" name="mode_paiement">${Object.entries(MODES_PAIEMENT).map(([k, v]) => `<option value="${k}" ${f.mode_paiement === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select></div>
        <div class="field full"><label for="f-obs">Observations</label><textarea class="textarea" id="f-obs" name="observations">${esc(f.observations || '')}</textarea></div>
        <label class="field full flex"><span class="switch"><input type="checkbox" name="actif" ${f.actif !== false ? 'checked' : ''}><span></span></span><span class="small bold">Formateur actif</span></label>
      </div>`,
      onMount(fm) { fm.querySelectorAll('[name=site]').forEach(c => c.onchange = () => c.parentElement.classList.toggle('on', c.checked)); },
      async onSubmit(fm) {
        const site_ids = siteList.length === 1 ? [siteList[0].id] : [...fm.querySelectorAll('[name=site]:checked')].map(c => c.value);
        if (!site_ids.length) throw new Error('Choisissez au moins un site.');
        const v = {
          civilite: fm.civilite.value, nom: fm.nom.value.trim().toUpperCase(), prenom: fm.prenom.value.trim() || null,
          telephone: fm.telephone.value.trim().replace(/^\+242$/, '') || null, email: fm.email.value.trim() || null, adresse: fm.adresse.value.trim() || null,
          specialites: fm.specialites.value.trim() || null, site_ids, taux_seance: fm.taux_seance.value === '' ? null : Number(fm.taux_seance.value),
          mode_paiement: fm.mode_paiement.value, observations: fm.observations.value.trim() || null, actif: fm.actif.checked,
        };
        if (isNew) await store.insert('formateurs', v, `Formateur ${formateurName(v)}`); else await store.update('formateurs', f.id, v, `Formateur ${formateurName(v)}`);
        toast('Formateur enregistré'); draw();
      },
    });
  }

  await draw();
}
