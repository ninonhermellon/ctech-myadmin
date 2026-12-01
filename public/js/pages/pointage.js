// Pointage des formateurs (lié aux Finances) :
// 1 séance = 2 h de cours = 5 000 FCFA par défaut (modifiable) → salaire cumulé, paiement = décaissement.
import { store } from '../data/store.js';
import { can, me, isSuper } from '../auth.js';
import { esc, iso, fdate, fcfa, num, byId, options, sum, MONTHS, DAYS, parseDate, numberToFrench, downloadCSV } from '../utils.js';
import { toast, formModal, confirmDialog, empty, printHTML, modal, avatar, badge } from '../ui.js';
import { officialPage } from '../docs.js';
import { nextNumber, lockInfo, lockBadge } from '../domain.js';
import { MODES_PAIEMENT } from '../data/catalog.js';
import { formateurName, formateurShort, filieresChips, filieresSigles, hhmm, dureeMin, fmtDuree, nbSeances, tauxFor, DEFAULT_TAUX } from '../teaching.js';
import { nbS } from '../teaching.js';

export async function render({ el, app, query }) {
  const [sites, filieres, settings] = await Promise.all([store.all('sites'), store.all('filieres'), store.settings()]);
  const F = byId(filieres);
  const visibleSites = app.site ? sites.filter(s => s.id === app.site) : isSuper() ? sites : sites.filter(s => s.id === me().site_id);
  const state = { month: query.mois || iso().slice(0, 7), formateur: query.formateur || '', statut: '', all: false };
  let D = {};
  const load = async () => {
    const [pointages, formateurs, schedules, expenses] = await store.many('pointages', 'formateurs', 'schedules', 'expenses');
    D = { pointages: app.bySite(pointages), formateurs, FM: byId(formateurs), schedules: app.bySite(schedules), expenses };
  };
  await load();

  function draw() {
    let rows = D.pointages.filter(p => state.all || p.date.startsWith(state.month));
    if (state.formateur) rows = rows.filter(p => p.formateur_id === state.formateur);
    if (state.statut) rows = rows.filter(p => p.statut === state.statut);
    rows.sort((a, b) => (b.date + (b.heure_debut || '')).localeCompare(a.date + (a.heure_debut || '')));
    const [y, m] = state.month.split('-').map(Number);
    const byF = {};
    for (const p of rows) (byF[p.formateur_id] ||= []).push(p);
    const allTime = id => D.pointages.filter(p => p.formateur_id === id);
    const canPay = can('decaissements', 'c');

    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Scolarité · Finances — 1 séance de ${Math.round((settings.duree_seance_min || 120) / 60)} h = ${fcfa(settings.taux_seance || DEFAULT_TAUX)}</p><h1>Pointage des formateurs</h1></div>
        <div class="page-actions">
          <button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button>
          ${can('pointage', 'c') ? '<button class="btn btn-ghost" id="from-tt"><i class="fa-solid fa-calendar-check"></i> Pointer depuis l\'emploi du temps</button><button class="btn btn-primary" id="add"><i class="fa-solid fa-plus"></i> Nouveau pointage</button>' : ''}
        </div></div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${kpi('Séances pointées', nbS(sum(rows, p => p.nb_seances)), 'fa-user-clock', 'primary', `${rows.length} pointage(s)`)}
        ${kpi('Montant pointé', fcfa(sum(rows, p => p.montant)), 'fa-sack-dollar', 'accent', state.all ? 'depuis le début' : `${MONTHS[m - 1]} ${y}`)}
        ${kpi('Déjà payé', fcfa(sum(rows.filter(p => p.statut === 'paye'), p => p.montant)), 'fa-circle-check', 'success', 'versé aux formateurs')}
        ${kpi('Reste à payer', fcfa(sum(rows.filter(p => p.statut !== 'paye'), p => p.montant)), 'fa-hand-holding-dollar', 'danger', 'à régler')}
      </div>
      <div class="card solid" style="margin-bottom:1.25rem">
        <div class="tt-monthbar" style="margin-bottom:1rem">
          <button class="icon-btn" data-month="-1" aria-label="Mois précédent" ${state.all ? 'disabled' : ''}><i class="fa-solid fa-chevron-left"></i></button>
          <div class="grow text-center"><b style="font-size:1.1rem;text-transform:capitalize">${state.all ? 'Toutes les périodes' : `${MONTHS[m - 1]} ${y}`}</b></div>
          <button class="icon-btn" data-month="1" aria-label="Mois suivant" ${state.all ? 'disabled' : ''}><i class="fa-solid fa-chevron-right"></i></button></div>
        <div class="filters mb-2">
          <select class="select" id="f-form" aria-label="Formateur"><option value="">Tous les formateurs</option>${options([...D.formateurs].sort((a, b) => a.nom.localeCompare(b.nom)), state.formateur, { label: formateurName })}</select>
          <select class="select" id="f-st" aria-label="Statut"><option value="">Tous</option><option value="a_payer" ${state.statut === 'a_payer' ? 'selected' : ''}>À payer</option><option value="paye" ${state.statut === 'paye' ? 'selected' : ''}>Payés</option></select>
          <label class="chip-check"><input type="checkbox" id="f-all" ${state.all ? 'checked' : ''}> Toutes les périodes</label>
        </div>
        <h3 class="mb-1" style="font-size:1rem">Salaire par formateur</h3>
        ${Object.keys(byF).length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Formateur</th><th>Séances</th><th>Heures</th><th class="text-right">Montant de la période</th><th class="text-right">Payé</th><th class="text-right">Reste à payer</th><th class="text-right">Cumul total</th><th></th></tr></thead><tbody>
          ${Object.entries(byF).sort((a, b) => (D.FM[a[0]]?.nom || '').localeCompare(D.FM[b[0]]?.nom || '')).map(([fid, list]) => {
            const f = D.FM[fid]; const due = sum(list.filter(p => p.statut !== 'paye'), p => p.montant);
            return `<tr><td class="cell-main"><div class="person">${avatar(`${f?.prenom || ''} ${f?.nom || '?'}`, f?.photo)}<span><b>${esc(formateurName(f) || 'Formateur supprimé')}</b><span>${fcfa(tauxFor(f, settings))} / séance</span></span></div></td>
              <td data-label="Séances">${nbS(sum(list, p => p.nb_seances))}</td>
              <td data-label="Heures">${fmtDuree(sum(list, p => dureeMin(p.heure_debut, p.heure_fin)))}</td>
              <td data-label="Montant" class="text-right bold">${fcfa(sum(list, p => p.montant))}</td>
              <td data-label="Payé" class="text-right c-success">${fcfa(sum(list.filter(p => p.statut === 'paye'), p => p.montant))}</td>
              <td data-label="Reste" class="text-right ${due ? 'c-danger bold' : 'muted'}">${fcfa(due)}</td>
              <td data-label="Cumul" class="text-right small">${fcfa(sum(allTime(fid), p => p.montant))}</td>
              <td><div class="actions"><button class="btn btn-sm btn-ghost" data-etat="${fid}"><i class="fa-solid fa-print"></i> État</button>
                ${due && canPay ? `<button class="btn btn-sm btn-primary" data-pay="${fid}"><i class="fa-solid fa-money-bill-wave"></i> Payer</button>` : ''}</div></td></tr>`;
          }).join('')}</tbody></table></div>` : empty('Aucun pointage sur cette période', 'fa-user-clock')}
      </div>
      <div class="card solid"><h3 class="mb-1" style="font-size:1rem">Détail des séances pointées</h3>
        ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Date</th><th>Formateur</th><th>Cours</th><th>Filière(s)</th><th>Horaire</th><th>Séances</th><th>Taux</th><th class="text-right">Montant</th><th>Statut</th><th></th></tr></thead><tbody>
          ${rows.map(p => `<tr><td data-label="Date" class="nowrap">${fdate(p.date, { day: '2-digit', month: 'short', year: 'numeric' })}</td>
            <td class="cell-main"><b>${esc(formateurShort(D.FM[p.formateur_id]))}</b></td>
            <td data-label="Cours" class="small">${esc(p.module || '—')}${p.emargement_id ? ' <i class="fa-solid fa-book-bookmark muted" title="Lié au cahier d\'émargement"></i>' : ''}</td>
            <td data-label="Filières">${filieresChips(p.filiere_ids, F)}</td>
            <td data-label="Horaire" class="nowrap small">${p.heure_debut ? `${hhmm(p.heure_debut)}-${hhmm(p.heure_fin)}` : '—'}</td>
            <td data-label="Séances">${nbS(p.nb_seances)}</td><td data-label="Taux" class="small">${num(p.taux)}</td>
            <td data-label="Montant" class="text-right bold">${num(p.montant)}</td>
            <td data-label="Statut">${p.statut === 'paye' ? `${badge('Payé', 'success')}<div class="tiny muted">${fdate(p.date_paiement)}</div>` : badge('À payer', 'warning')}</td>
            <td><div class="actions">${lockInfo(p).locked ? lockBadge(p) : ''}${!lockInfo(p).locked && p.statut !== 'paye' && can('pointage', 'u') ? `<button class="icon-btn sm" data-edit="${p.id}" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ''}
              ${!lockInfo(p).locked && p.statut !== 'paye' && can('pointage', 'd') ? `<button class="icon-btn sm" data-del="${p.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ''}</div></td></tr>`).join('')}
          </tbody></table></div>` : empty('Aucune séance pointée', 'fa-list')}
      </div>`;
    bind(rows, byF);
  }

  function bind(rows, byF) {
    el.querySelectorAll('[data-month]').forEach(b => b.onclick = () => { const [y, m] = state.month.split('-').map(Number); state.month = iso(new Date(y, m - 1 + Number(b.dataset.month), 1)).slice(0, 7); draw(); });
    el.querySelector('#f-form').onchange = e => { state.formateur = e.target.value; draw(); };
    el.querySelector('#f-st').onchange = e => { state.statut = e.target.value; draw(); };
    el.querySelector('#f-all').onchange = e => { state.all = e.target.checked; draw(); };
    el.querySelector('#add')?.addEventListener('click', () => form());
    el.querySelector('#from-tt')?.addEventListener('click', fromTimetable);
    el.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => form(D.pointages.find(p => p.id === b.dataset.edit)));
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      const p = D.pointages.find(x => x.id === b.dataset.del);
      if (!(await confirmDialog({ title: 'Supprimer ce pointage ?', message: `${esc(formateurShort(D.FM[p.formateur_id]))} — ${fdate(p.date)} — ${fcfa(p.montant)}`, confirmLabel: 'Supprimer' }))) return;
      try { await store.remove('pointages', p.id, `Pointage ${p.date} (${num(p.montant)} FCFA)`, p.site_id); toast('Pointage supprimé'); await load(); draw(); } catch (e) { toast(e.message, 'error'); }
    });
    el.querySelectorAll('[data-pay]').forEach(b => b.onclick = () => pay(b.dataset.pay, byF[b.dataset.pay]));
    el.querySelectorAll('[data-etat]').forEach(b => b.onclick = () => printEtat(b.dataset.etat, byF[b.dataset.etat]));
    el.querySelector('#csv').onclick = () => downloadCSV(`pointage-${state.all ? 'tout' : state.month}.csv`, rows, [
      { label: 'Date', value: 'date' }, { label: 'Formateur', value: p => formateurName(D.FM[p.formateur_id]) }, { label: 'Cours', value: 'module' },
      { label: 'Filières', value: p => filieresSigles(p.filiere_ids, F) }, { label: 'Début', value: 'heure_debut' }, { label: 'Fin', value: 'heure_fin' },
      { label: 'Séances', value: 'nb_seances' }, { label: 'Taux', value: 'taux' }, { label: 'Montant', value: 'montant' }, { label: 'Statut', value: p => (p.statut === 'paye' ? 'Payé' : 'À payer') }, { label: 'Site', value: p => app.siteName(p.site_id) },
    ]);
  }

  /* ------------------------------ Saisie ------------------------------ */
  function form(p) {
    const isNew = !p;
    p = p || { date: iso(), heure_debut: '08:00', heure_fin: '10:00', formateur_id: state.formateur, site_id: visibleSites[0]?.id };
    const forms = D.formateurs.filter(f => f.actif !== false || f.id === p.formateur_id).sort((a, b) => a.nom.localeCompare(b.nom));
    formModal({
      title: isNew ? '<i class="fa-solid fa-user-clock c-primary"></i> Nouveau pointage' : 'Modifier le pointage',
      body: `<div class="form-grid">
        <div class="field full"><label for="p-f">Formateur *</label><select class="select" id="p-f" name="formateur_id" required>${options(forms, p.formateur_id, { label: formateurName, empty: '— Choisir —' })}</select></div>
        <div class="field"><label for="p-d">Date *</label><input class="input" type="date" id="p-d" name="date" required value="${esc(p.date)}"></div>
        ${visibleSites.length > 1 ? `<div class="field"><label for="p-s">Site *</label><select class="select" id="p-s" name="site_id">${options(visibleSites, p.site_id)}</select></div>` : '<div></div>'}
        <div class="field"><label for="p-hd">Début</label><input class="input" type="time" id="p-hd" name="heure_debut" value="${esc(String(p.heure_debut || '').slice(0, 5))}"></div>
        <div class="field"><label for="p-hf">Fin</label><input class="input" type="time" id="p-hf" name="heure_fin" value="${esc(String(p.heure_fin || '').slice(0, 5))}"></div>
        <div class="field full"><label for="p-m">Cours</label><input class="input" id="p-m" name="module" value="${esc(p.module || '')}"></div>
        <div class="field"><label for="p-nb">Nombre de séances *</label><input class="input" type="number" id="p-nb" name="nb_seances" required min="0" step="0.5" value="${p.nb_seances ?? 1}"><span class="hint">1 séance = ${Math.round((settings.duree_seance_min || 120) / 60)} h</span></div>
        <div class="field"><label for="p-t">Taux / séance (FCFA) *</label><input class="input" type="number" id="p-t" name="taux" required min="0" step="500" value="${p.taux ?? ''}"></div>
        <div class="field"><label for="p-mt">Montant (FCFA) *</label><input class="input" type="number" id="p-mt" name="montant" required min="0" step="500" value="${p.montant ?? ''}" style="font-weight:700"></div>
        <div class="field"><label for="p-o">Observation</label><input class="input" id="p-o" name="observation" value="${esc(p.observation || '')}"></div>
      </div>`,
      onMount(fm) {
        const sync = () => { fm.montant.value = Math.round(Number(fm.nb_seances.value || 0) * Number(fm.taux.value || 0)); };
        const hrs = () => { if (fm.heure_debut.value && fm.heure_fin.value && fm.heure_fin.value > fm.heure_debut.value) { fm.nb_seances.value = nbSeances(fm.heure_debut.value, fm.heure_fin.value, settings); sync(); } };
        fm.formateur_id.onchange = () => { fm.taux.value = tauxFor(D.FM[fm.formateur_id.value], settings); sync(); };
        fm.nb_seances.oninput = sync; fm.taux.oninput = sync; fm.heure_debut.oninput = hrs; fm.heure_fin.oninput = hrs;
        if (isNew) { fm.taux.value = tauxFor(D.FM[fm.formateur_id.value], settings); hrs(); sync(); }
      },
      async onSubmit(fm) {
        const v = {
          formateur_id: fm.formateur_id.value, date: fm.date.value, site_id: fm.site_id?.value || p.site_id || visibleSites[0]?.id,
          heure_debut: fm.heure_debut.value || null, heure_fin: fm.heure_fin.value || null, module: fm.module.value.trim() || null,
          nb_seances: Number(fm.nb_seances.value), taux: Number(fm.taux.value), montant: Number(fm.montant.value), observation: fm.observation.value.trim() || null,
        };
        if (!v.formateur_id) throw new Error('Choisissez un formateur.');
        if (isNew) { v.statut = 'a_payer'; v.filiere_ids = []; v.saisi_par = me().nom_complet; await store.insert('pointages', v, `Pointage ${formateurShort(D.FM[v.formateur_id])} (${num(v.montant)} FCFA)`); }
        else await store.update('pointages', p.id, v, `Pointage ${v.date}`);
        toast('Pointage enregistré'); await load(); draw();
      },
    });
  }

  /** Pointer plusieurs cours de l'emploi du temps d'un coup */
  function fromTimetable() {
    let date = iso();
    const m = modal({ title: '<i class="fa-solid fa-calendar-check c-primary"></i> Pointer depuis l\'emploi du temps', size: 'lg', body: '', footer: '<button class="btn btn-ghost" data-close>Annuler</button><button class="btn btn-primary" id="go"><i class="fa-solid fa-check"></i> Pointer la sélection</button>' });
    const paint = () => {
      const done = new Set(D.pointages.map(p => p.schedule_id).filter(Boolean));
      const list = D.schedules.filter(s => s.date === date && s.formateur_id).sort((a, b) => a.heure_debut.localeCompare(b.heure_debut));
      const noF = D.schedules.filter(s => s.date === date && !s.formateur_id).length;
      m.body.innerHTML = `<div class="flex mb-2"><label for="ft-d" class="small bold">Date</label><input class="input" type="date" id="ft-d" value="${date}" style="width:auto"></div>
        ${list.length ? `<div class="list">${list.map(s => { const f = D.FM[s.formateur_id]; const nb = nbSeances(s.heure_debut, s.heure_fin, settings); const ok = done.has(s.id);
          return `<label class="list-item" style="cursor:${ok ? 'default' : 'pointer'};${ok ? 'opacity:.55' : ''}"><input type="checkbox" value="${s.id}" ${ok ? 'disabled' : 'checked'} style="accent-color:var(--primary)">
            <span class="grow"><b>${esc(s.module)}</b><span>${hhmm(s.heure_debut)}-${hhmm(s.heure_fin)} · ${esc(filieresSigles(s.filiere_ids || [s.filiere_id], F))} · ${esc(formateurShort(f))} · ${esc(app.siteName(s.site_id))}</span></span>
            <b class="nowrap">${ok ? 'Déjà pointé' : `${nbS(nb)} × ${num(tauxFor(f, settings))} = ${num(nb * tauxFor(f, settings))}`}</b></label>`; }).join('')}</div>` : empty('Aucun cours avec formateur ce jour-là', 'fa-calendar-xmark')}
        ${noF ? `<p class="small c-warning mt-1"><i class="fa-solid fa-triangle-exclamation"></i> ${noF} cours sans formateur associé (à corriger dans l'emploi du temps).</p>` : ''}
        <p class="small muted mt-1">Astuce : émargez de préférence les séances dans « Suivi des cours » — le pointage y est créé avec le contenu du cours.</p>`;
      m.body.querySelector('#ft-d').onchange = e => { date = e.target.value; paint(); };
    };
    paint();
    m.el.querySelector('#go').onclick = async () => {
      const ids = [...m.body.querySelectorAll('input[type=checkbox]:checked')].map(c => c.value);
      if (!ids.length) return toast('Rien à pointer', 'info');
      const rows = ids.map(id => D.schedules.find(s => s.id === id)).map(s => {
        const f = D.FM[s.formateur_id]; const nb = nbSeances(s.heure_debut, s.heure_fin, settings); const taux = tauxFor(f, settings);
        return { site_id: s.site_id, formateur_id: s.formateur_id, schedule_id: s.id, date: s.date, heure_debut: s.heure_debut, heure_fin: s.heure_fin, module: s.module, filiere_ids: s.filiere_ids || [s.filiere_id], nb_seances: nb, taux, montant: Math.round(nb * taux), statut: 'a_payer', saisi_par: me().nom_complet };
      });
      try {
        await store.insertMany('pointages', rows);
        store.log('création', 'pointages', `${rows.length} séance(s) pointée(s) le ${date}`).catch(() => {});
        m.close(); toast(`${rows.length} séance(s) pointée(s)`); await load(); draw();
      } catch (e) { toast(e.message, 'error'); }
    };
  }

  /* ------------------------------ Paiement → décaissement ------------------------------ */
  function pay(fid, list) {
    const f = D.FM[fid];
    const unpaid = list.filter(p => p.statut !== 'paye').sort((a, b) => a.date.localeCompare(b.date));
    const periode = state.all ? 'toutes périodes' : `${MONTHS[Number(state.month.slice(5)) - 1]} ${state.month.slice(0, 4)}`;
    formModal({
      title: `<i class="fa-solid fa-money-bill-wave c-success"></i> Payer ${esc(formateurName(f))}`, size: 'lg', submitLabel: 'Payer et enregistrer le décaissement',
      body: `<p class="small muted mb-2">Le paiement crée automatiquement un <b>décaissement</b> (catégorie « Salaires & honoraires ») dans les Finances et marque les séances comme payées.</p>
        <div class="list mb-2" style="max-height:16rem;overflow:auto">${unpaid.map(p => `<label class="list-item" style="cursor:pointer"><input type="checkbox" name="pt" value="${p.id}" checked style="accent-color:var(--primary)">
          <span class="grow"><b>${fdate(p.date)} — ${esc(p.module || 'Séance')}</b><span>${nbS(p.nb_seances)} séance(s) × ${num(p.taux)} · ${esc(app.siteName(p.site_id))}</span></span><b>${num(p.montant)}</b></label>`).join('')}</div>
        <div class="form-grid">
          <div class="field"><label>Total à payer</label><div class="kpi-value" id="pay-total" style="font-size:1.5rem">${fcfa(sum(unpaid, p => p.montant))}</div></div>
          <div class="field"><label for="pay-d">Date du paiement *</label><input class="input" type="date" id="pay-d" name="date" required value="${iso()}" max="${iso()}"></div>
          <div class="field"><label for="pay-m">Mode de paiement</label><select class="select" id="pay-m" name="mode">${Object.entries(MODES_PAIEMENT).map(([k, v]) => `<option value="${k}" ${(f?.mode_paiement || 'especes') === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select></div>
          <div class="field"><label for="pay-r">Référence</label><input class="input" id="pay-r" name="ref" placeholder="N° transaction, chèque…"></div>
        </div>`,
      onMount(fm) {
        fm.querySelectorAll('[name=pt]').forEach(c => c.onchange = () => {
          const ids = [...fm.querySelectorAll('[name=pt]:checked')].map(x => x.value);
          fm.querySelector('#pay-total').textContent = fcfa(sum(unpaid.filter(p => ids.includes(p.id)), p => p.montant));
        });
      },
      async onSubmit(fm) {
        const ids = [...fm.querySelectorAll('[name=pt]:checked')].map(x => x.value);
        const chosen = unpaid.filter(p => ids.includes(p.id));
        if (!chosen.length) throw new Error('Sélectionnez au moins une séance.');
        const bySite = {};
        chosen.forEach(p => (bySite[p.site_id] ||= []).push(p));
        const allExp = await store.all('expenses', { force: true });
        const created = [];
        for (const [site_id, ps] of Object.entries(bySite)) {
          const montant = sum(ps, p => p.montant);
          const exp = await store.insert('expenses', {
            piece_no: nextNumber([...allExp, ...created], 'piece_no', 'D'), site_id, categorie: 'salaires',
            libelle: `Honoraires formateur ${formateurName(f)} — ${nbS(sum(ps, p => p.nb_seances))} séance(s) (${periode})`,
            beneficiaire: formateurName(f), montant, mode: fm.mode.value, date_depense: fm.date.value, justificatif: fm.ref.value.trim() || 'Pointage formateur', saisi_par: me().nom_complet,
          }, `Paiement formateur ${formateurShort(f)} (${num(montant)} FCFA)`);
          created.push(exp);
          for (const p of ps) await store.update('pointages', p.id, { statut: 'paye', expense_id: exp.id, date_paiement: fm.date.value });
        }
        toast(`Paiement enregistré — ${fcfa(sum(chosen, p => p.montant))}`);
        await load(); draw();
        if (await confirmDialog({ title: 'Paiement enregistré', message: 'Imprimer l\'état de paiement signé par le formateur ?', confirmLabel: 'Imprimer', cancelLabel: 'Fermer', tone: 'success', icon: 'fa-check' }))
          printEtat(fid, chosen.map(p => ({ ...p, statut: 'paye', date_paiement: fm.date.value })), true);
      },
    });
  }

  /* ------------------------------ État de paiement ------------------------------ */
  function printEtat(fid, list, recu = false) {
    const f = D.FM[fid];
    const rows = [...list].sort((a, b) => a.date.localeCompare(b.date));
    const total = sum(rows, p => p.montant), paid = sum(rows.filter(p => p.statut === 'paye'), p => p.montant);
    const periode = state.all ? 'Toutes périodes' : `${MONTHS[Number(state.month.slice(5)) - 1]} ${state.month.slice(0, 4)}`;
    const body = `<table class="doc-table doc-id"><tr><th>Formateur</th><td><b>${esc(formateurName(f))}</b></td><th>Période</th><td style="text-transform:capitalize">${esc(periode)}</td></tr>
        <tr><th>Téléphone</th><td>${esc(f?.telephone || '—')}</td><th>Taux / séance</th><td>${fcfa(tauxFor(f, settings))} (${Math.round((settings.duree_seance_min || 120) / 60)} h)</td></tr></table>
      <table class="doc-grid"><thead><tr><th>Date</th><th>Cours</th><th>Filière(s)</th><th>Horaire</th><th>Séances</th><th>Taux</th><th>Montant</th></tr></thead><tbody>
        ${rows.map(p => `<tr><td class="nowrap">${esc(DAYS[parseDate(p.date).getDay()].slice(0, 3))}. ${fdate(p.date, { day: '2-digit', month: '2-digit', year: 'numeric' })}</td><td>${esc(p.module || '')}</td><td>${esc(filieresSigles(p.filiere_ids, F))}</td><td class="nowrap">${p.heure_debut ? `${hhmm(p.heure_debut)}-${hhmm(p.heure_fin)}` : ''}</td><td class="c">${nbS(p.nb_seances)}</td><td class="r">${num(p.taux)}</td><td class="r">${num(p.montant)}</td></tr>`).join('')}
        <tr class="doc-grp"><td colspan="4">TOTAL</td><td class="c">${nbS(sum(rows, p => p.nb_seances))}</td><td></td><td class="r">${num(total)}</td></tr></tbody></table>
      <table class="doc-table doc-total"><tr><th>Montant total</th><td><b>${fcfa(total)}</b></td><th>Payé</th><td>${fcfa(paid)}</td><th>Reste</th><td>${fcfa(total - paid)}</td></tr></table>
      <p>Arrêté le présent état à la somme de <b>${esc(numberToFrench(recu ? paid : total))} francs CFA</b>.</p>
      <div class="doc-signs"><div><b>Le formateur</b><div class="doc-stamp">${recu ? 'Pour acquit' : 'Signature'}</div></div><div><b>Le chef de centre</b><div class="doc-stamp">Signature et cachet</div></div></div>`;
    printHTML(officialPage({ settings, sites, title: recu ? 'ÉTAT DE PAIEMENT — HONORAIRES FORMATEUR' : 'ÉTAT DE POINTAGE DU FORMATEUR', body }), { title: `État — ${formateurName(f)}` });
  }

  draw();
}

function kpi(label, value, icon, tone, foot) {
  return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value" style="font-size:1.45rem">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
}
