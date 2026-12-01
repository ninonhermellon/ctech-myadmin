import { store } from '../data/store.js';
import { can } from '../auth.js';
import { esc, fcfa, num, formData, options } from '../utils.js';
import { toast, formModal, confirmDialog, badge, empty } from '../ui.js';
import { feesFor } from '../domain.js';
import { DIPLOMES } from '../data/catalog.js';

const ICONS = ['fa-briefcase', 'fa-server', 'fa-pen-nib', 'fa-helmet-safety', 'fa-laptop-code', 'fa-stethoscope', 'fa-truck-fast', 'fa-calculator', 'fa-camera', 'fa-bolt', 'fa-utensils', 'fa-scissors'];

export async function render({ el, app }) {
  let q = '';
  async function draw() {
    const [secteurs, filieres, studentsAll] = await store.many('secteurs', 'filieres', 'students');
    const students = app.bySite(studentsAll).filter(s => s.statut === 'actif');
    const count = id => students.filter(s => s.filiere_id === id).length;
    const ql = q.toLowerCase();
    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Scolarité · offre de formation et tarifs</p><h1>Secteurs & filières</h1></div>
        <div class="page-actions">
          <div class="search" style="min-width:14rem"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Rechercher une filière…" value="${esc(q)}"></div>
          ${can('filieres', 'c') ? '<button class="btn btn-ghost" id="add-sec"><i class="fa-solid fa-folder-plus"></i> Secteur</button><button class="btn btn-primary" id="add-fil"><i class="fa-solid fa-plus"></i> Filière</button>' : ''}
        </div></div>
      <div class="grid grid-3" style="margin-bottom:1.25rem">
        <div class="card kpi"><div class="kpi-top"><span class="kpi-label">Durée des formations</span><span class="kpi-icon tone-accent"><i class="fa-solid fa-clock"></i></span></div><div class="kpi-value">06 / 10 mois</div></div>
        <div class="card kpi"><div class="kpi-top"><span class="kpi-label">Diplômes délivrés</span><span class="kpi-icon tone-violet"><i class="fa-solid fa-award"></i></span></div><div class="small"><b>CQP</b> — ${DIPLOMES[6]}<br><b>DQP</b> — ${DIPLOMES[10]}</div></div>
        <div class="card kpi"><div class="kpi-top"><span class="kpi-label">Offre</span><span class="kpi-icon tone-primary"><i class="fa-solid fa-layer-group"></i></span></div><div class="kpi-value">${secteurs.length} secteurs · ${filieres.filter(f => f.actif !== false).length} filières</div></div>
      </div>
      <div class="grid grid-2">${[...secteurs].sort((a, b) => (a.ordre || 0) - (b.ordre || 0)).map(s => {
        const list = filieres.filter(f => f.secteur_id === s.id && (!ql || f.nom.toLowerCase().includes(ql))).sort((a, b) => a.nom.localeCompare(b.nom));
        if (ql && !list.length) return '';
        const total = filieres.filter(f => f.secteur_id === s.id).reduce((a, f) => a + count(f.id), 0);
        return `<div class="card sector-card" style="border-top:4px solid ${s.couleur}">
          <div class="flex between"><div class="flex"><span class="sector-icon" style="background:${s.couleur}"><i class="fa-solid ${s.icone}"></i></span>
            <div><h3>${esc(s.nom)}</h3><span class="small muted">${list.length} filière(s) · ${total} étudiant(s) actif(s)</span></div></div>
            ${can('filieres', 'u') ? `<div class="flex" style="gap:.3rem"><button class="icon-btn sm" data-esec="${s.id}" aria-label="Modifier le secteur"><i class="fa-solid fa-pen"></i></button>${can('filieres', 'd') ? `<button class="icon-btn sm" data-dsec="${s.id}" aria-label="Supprimer le secteur"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ''}</div>` : ''}</div>
          <div class="price-row mt-2"><div class="price-pill"><span>Inscription</span><b>${fcfa(s.frais_inscription)}</b></div><div class="price-pill"><span>Mensualité</span><b>${fcfa(s.mensualite)}</b></div></div>
          <ul>${list.map(f => { const fe = feesFor(f, s); const custom = f.frais_inscription != null || f.mensualite != null; return `<li style="${f.actif === false ? 'opacity:.5' : ''}">
            <span class="grow"><b style="font-weight:600">${esc(f.nom)}</b>${f.sigle ? ` <span class="tag">${esc(f.sigle)}</span>` : ''}<br><span class="tiny muted">${f.duree_mois} mois · ${f.duree_mois >= 10 ? 'DQP' : 'CQP'}${custom ? ` · ${num(fe.ins)} / ${num(fe.men)} FCFA` : ''}${f.actif === false ? ' · inactive' : ''}</span></span>
            <span class="tag">${count(f.id)} <i class="fa-solid fa-user-graduate" style="margin-left:.3rem"></i></span>
            ${can('filieres', 'u') ? `<button class="icon-btn sm" data-efil="${f.id}" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ''}
            ${can('filieres', 'd') ? `<button class="icon-btn sm" data-dfil="${f.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ''}</li>`; }).join('') || '<li class="muted">Aucune filière</li>'}</ul>
          ${can('filieres', 'c') ? `<button class="btn btn-sm btn-soft" data-addto="${s.id}"><i class="fa-solid fa-plus"></i> Ajouter une filière</button>` : ''}
        </div>`;
      }).join('') || `<div class="card">${empty('Aucun résultat')}</div>`}</div>`;

    el.querySelector('#q').addEventListener('input', e => { q = e.target.value; draw().then(() => { const i = el.querySelector('#q'); i.focus(); i.setSelectionRange(q.length, q.length); }); });
    el.querySelector('#add-sec')?.addEventListener('click', () => secteurForm());
    el.querySelector('#add-fil')?.addEventListener('click', () => filiereForm(null, secteurs));
    el.querySelectorAll('[data-esec]').forEach(b => b.onclick = () => secteurForm(secteurs.find(s => s.id === b.dataset.esec)));
    el.querySelectorAll('[data-efil]').forEach(b => b.onclick = () => filiereForm(filieres.find(f => f.id === b.dataset.efil), secteurs));
    el.querySelectorAll('[data-addto]').forEach(b => b.onclick = () => filiereForm({ secteur_id: b.dataset.addto, duree_mois: 6, actif: true }, secteurs, true));
    el.querySelectorAll('[data-dfil]').forEach(b => b.onclick = async () => {
      const f = filieres.find(x => x.id === b.dataset.dfil);
      const used = studentsAll.filter(s => s.filiere_id === f.id).length;
      if (used) return toast(`Impossible : ${used} étudiant(s) inscrit(s) dans cette filière. Désactivez-la plutôt.`, 'error', 5000);
      if (await confirmDialog({ title: 'Supprimer la filière ?', message: `<b>${esc(f.nom)}</b> sera supprimée définitivement.`, confirmLabel: 'Supprimer' })) { await store.remove('filieres', f.id, `Filière ${f.nom}`); toast('Filière supprimée'); draw(); }
    });
    el.querySelectorAll('[data-dsec]').forEach(b => b.onclick = async () => {
      const s = secteurs.find(x => x.id === b.dataset.dsec);
      if (filieres.some(f => f.secteur_id === s.id)) return toast('Supprimez ou déplacez d\'abord les filières de ce secteur.', 'error', 5000);
      if (await confirmDialog({ title: 'Supprimer le secteur ?', message: `<b>${esc(s.nom)}</b>`, confirmLabel: 'Supprimer' })) { await store.remove('secteurs', s.id, `Secteur ${s.nom}`); toast('Secteur supprimé'); draw(); }
    });
  }

  function secteurForm(s) {
    const isNew = !s; s = s || { couleur: '#1e4fa1', icone: 'fa-briefcase', frais_inscription: 15000, mensualite: 25000, ordre: 9 };
    formModal({
      title: isNew ? 'Nouveau secteur' : `Modifier — ${esc(s.nom)}`,
      body: `<div class="form-grid">
        <div class="field full"><label>Nom *</label><input class="input" name="nom" required value="${esc(s.nom || '')}" placeholder="Secteur …"></div>
        <div class="field"><label>Frais d'inscription (FCFA) *</label><input class="input" type="number" min="0" name="frais_inscription" required value="${s.frais_inscription}"></div>
        <div class="field"><label>Mensualité (FCFA) *</label><input class="input" type="number" min="0" name="mensualite" required value="${s.mensualite}"></div>
        <div class="field"><label>Couleur</label><input class="input" type="color" name="couleur" value="${esc(s.couleur)}" style="padding:.3rem;height:2.75rem"></div>
        <div class="field"><label>Ordre d'affichage</label><input class="input" type="number" name="ordre" value="${s.ordre ?? 9}"></div>
        <div class="field full"><label>Icône</label><div class="flex flex-wrap" style="gap:.4rem">${ICONS.map(i => `<label class="chip-check"><input type="radio" name="icone" value="${i}" ${s.icone === i ? 'checked' : ''}><i class="fa-solid ${i}"></i></label>`).join('')}</div></div>
      </div>`,
      async onSubmit(form) {
        const v = formData(form); v.icone = form.querySelector('[name=icone]:checked')?.value || s.icone;
        delete v.undefined;
        if (isNew) await store.insert('secteurs', v, `Secteur ${v.nom}`); else await store.update('secteurs', s.id, v, `Secteur ${v.nom}`);
        toast('Secteur enregistré'); draw();
      },
    });
  }

  function filiereForm(f, secteurs, presetNew = false) {
    const isNew = !f?.id; f = f || { duree_mois: 6, actif: true };
    formModal({
      title: isNew ? 'Nouvelle filière' : `Modifier — ${esc(f.nom)}`,
      body: `<div class="form-grid">
        <div class="field"><label>Nom de la filière *</label><input class="input" name="nom" required value="${esc(f.nom || '')}"></div>
        <div class="field"><label>Sigle</label><input class="input" name="sigle" maxlength="10" value="${esc(f.sigle || '')}" placeholder="Ex. AD, OGC, VP" style="text-transform:uppercase"><span class="hint">Utilisé dans les emplois du temps (« AD &amp; SB »)</span></div>
        <div class="field"><label>Secteur *</label><select class="select" name="secteur_id" required>${options(secteurs, f.secteur_id)}</select></div>
        <div class="field"><label>Durée *</label><select class="select" name="duree_mois"><option value="6" ${f.duree_mois == 6 ? 'selected' : ''}>6 mois — CQP</option><option value="10" ${f.duree_mois == 10 ? 'selected' : ''}>10 mois — DQP</option></select></div>
        <div class="field"><label>Frais d'inscription spécifiques</label><input class="input" type="number" min="0" name="frais_inscription" value="${f.frais_inscription ?? ''}" placeholder="Tarif du secteur"><span class="hint">Laisser vide pour appliquer le tarif du secteur</span></div>
        <div class="field"><label>Mensualité spécifique</label><input class="input" type="number" min="0" name="mensualite" value="${f.mensualite ?? ''}" placeholder="Tarif du secteur"></div>
        <div class="field full flex"><label class="switch"><input type="checkbox" name="actif" ${f.actif !== false ? 'checked' : ''}><span></span></label><span class="small bold">Filière ouverte aux inscriptions</span></div>
      </div>`,
      async onSubmit(form) {
        const v = formData(form); v.duree_mois = Number(v.duree_mois); v.sigle = v.sigle ? v.sigle.toUpperCase() : null;
        if (isNew) await store.insert('filieres', v, `Filière ${v.nom}`); else await store.update('filieres', f.id, v, `Filière ${v.nom}`);
        toast('Filière enregistrée'); draw();
      },
    });
  }
  await draw();
}
