// Cours : catalogue des modules (un cours peut être suivi par une ou plusieurs filières)
import { store } from '../data/store.js';
import { can } from '../auth.js';
import { esc, normalize, downloadCSV, iso, byId, sum, options } from '../utils.js';
import { toast, formModal, confirmDialog, empty } from '../ui.js';
import { formateurName, filieresChips, filierePicker, bindPicker, pickedIds, dureeMin } from '../teaching.js';

export async function render({ el, app }) {
  let q = '', fil = '';
  const [secteurs, filieres] = await store.many('secteurs', 'filieres');
  const F = byId(filieres);

  async function draw() {
    const [cours, formateurs, schedules, emargements] = await store.many('cours', 'formateurs', 'schedules', 'emargements');
    const FM = byId(formateurs);
    let list = [...cours];
    if (fil) list = list.filter(c => (c.filiere_ids || []).includes(fil));
    if (q) { const n = normalize(q); list = list.filter(c => normalize(`${c.intitule} ${c.code || ''} ${c.description || ''}`).includes(n)); }
    list.sort((a, b) => (b.actif !== false) - (a.actif !== false) || a.intitule.localeCompare(b.intitule));
    const sch = app.bySite(schedules), ema = app.bySite(emargements);
    const hours = rows => Math.round(sum(rows, r => dureeMin(r.heure_debut, r.heure_fin)) / 60 * 10) / 10;

    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Scolarité · catalogue des modules enseignés</p><h1>Cours</h1></div>
        <div class="page-actions"><button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button>
          ${can('cours', 'c') ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-plus"></i> Nouveau cours</button>' : ''}</div></div>
      <div class="card solid">
        <div class="filters mb-2"><div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Intitulé, code…" value="${esc(q)}" aria-label="Rechercher"></div>
          <select class="select" id="f-fil" aria-label="Filière"><option value="">Toutes les filières</option>${options([...filieres].sort((a, b) => a.nom.localeCompare(b.nom)), fil, { label: f => `${f.nom}${f.sigle ? ` (${f.sigle})` : ''}` })}</select>
          <span class="small muted">${list.length} cours</span></div>
        ${list.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Cours</th><th>Filière(s)</th><th>Formateur</th><th>Volume prévu</th><th>Programmé</th><th>Réalisé</th><th></th></tr></thead><tbody>
          ${list.map(c => {
            const s = sch.filter(x => x.cours_id === c.id), e = ema.filter(x => x.cours_id === c.id);
            const done = hours(e), vol = Number(c.volume_horaire) || 0;
            return `<tr style="${c.actif === false ? 'opacity:.55' : ''}"><td class="cell-main"><b>${esc(c.intitule)}</b>${c.code ? ` <span class="tag">${esc(c.code)}</span>` : ''}${c.description ? `<div class="small muted truncate" style="max-width:22rem">${esc(c.description)}</div>` : ''}</td>
              <td data-label="Filières">${filieresChips(c.filiere_ids, F) || '<span class="muted">—</span>'}${(c.filiere_ids || []).length > 1 ? '<div class="tiny muted">cours commun</div>' : ''}</td>
              <td data-label="Formateur" class="small">${esc(formateurName(FM[c.formateur_id]) || '—')}</td>
              <td data-label="Volume">${vol ? vol + ' h' : '—'}</td>
              <td data-label="Programmé">${hours(s)} h <span class="tiny muted">(${s.length})</span></td>
              <td data-label="Réalisé" style="min-width:7rem">${done} h${vol ? `<div class="progress mt-1"><span style="width:${Math.min(100, done / vol * 100)}%"></span></div>` : ''}</td>
              <td><div class="actions">${can('cours', 'u') ? `<button class="icon-btn sm" data-edit="${c.id}" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ''}
                ${can('cours', 'd') ? `<button class="icon-btn sm" data-del="${c.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ''}</div></td></tr>`;
          }).join('')}</tbody></table></div>`
        : empty('Aucun cours au catalogue', 'fa-book-open', can('cours', 'c') ? '<button class="btn btn-primary" data-add>Créer un cours</button>' : '')}
      </div>`;

    el.querySelector('#q').addEventListener('input', e => { q = e.target.value; draw().then(() => { const i = el.querySelector('#q'); i.focus(); i.setSelectionRange(q.length, q.length); }); });
    el.querySelector('#f-fil').onchange = e => { fil = e.target.value; draw(); };
    el.querySelectorAll('#add,[data-add]').forEach(b => b.onclick = () => form(null, formateurs));
    el.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => form(cours.find(c => c.id === b.dataset.edit), formateurs));
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      const c = cours.find(x => x.id === b.dataset.del);
      const used = schedules.filter(s => s.cours_id === c.id).length + emargements.filter(s => s.cours_id === c.id).length;
      if (!(await confirmDialog({ title: 'Supprimer ce cours ?', message: `<b>${esc(c.intitule)}</b>${used ? `<br>${used} séance(s) y font référence : elles seront conservées mais détachées du catalogue.` : ''}`, confirmLabel: 'Supprimer' }))) return;
      try { await store.remove('cours', c.id, `Cours ${c.intitule}`); toast('Cours supprimé'); draw(); } catch (e) { toast(e.message, 'error'); }
    });
    el.querySelector('#csv').onclick = () => downloadCSV(`cours-${iso()}.csv`, list, [
      { label: 'Intitulé', value: 'intitule' }, { label: 'Code', value: 'code' }, { label: 'Filières', value: c => (c.filiere_ids || []).map(id => F[id]?.sigle || F[id]?.nom).join(' & ') },
      { label: 'Volume horaire', value: 'volume_horaire' }, { label: 'Formateur', value: c => formateurName(FM[c.formateur_id]) },
    ]);
  }

  function form(c, formateurs) {
    const isNew = !c; c = c || { filiere_ids: fil ? [fil] : [], actif: true };
    formModal({
      title: isNew ? '<i class="fa-solid fa-book-open c-primary"></i> Nouveau cours' : `Modifier — ${esc(c.intitule)}`, size: 'lg',
      body: `<div class="stack"><div class="form-grid">
        <div class="field"><label for="c-int">Intitulé *</label><input class="input" id="c-int" name="intitule" required maxlength="120" value="${esc(c.intitule || '')}" placeholder="Ex. Microsoft Word"></div>
        <div class="field"><label for="c-code">Code</label><input class="input" id="c-code" name="code" maxlength="20" value="${esc(c.code || '')}" placeholder="Ex. BUR-01"></div>
        <div class="field"><label for="c-vol">Volume horaire prévu (h)</label><input class="input" id="c-vol" name="volume_horaire" type="number" min="0" step="0.5" value="${c.volume_horaire ?? ''}"></div>
        <div class="field"><label for="c-for">Formateur principal</label><select class="select" id="c-for" name="formateur_id">${options(formateurs.filter(f => f.actif !== false || f.id === c.formateur_id).sort((a, b) => a.nom.localeCompare(b.nom)), c.formateur_id, { label: formateurName, empty: '— Aucun —' })}</select></div>
        <div class="field full"><label for="c-desc">Description / objectifs</label><textarea class="textarea" id="c-desc" name="description">${esc(c.description || '')}</textarea></div>
        <label class="field full flex"><span class="switch"><input type="checkbox" name="actif" ${c.actif !== false ? 'checked' : ''}><span></span></span><span class="small bold">Cours actif</span></label></div>
        <div class="field"><label>Filière(s) qui suivent ce cours * <span class="hint">— plusieurs filières = cours commun (ex. AD &amp; SB)</span></label>
        ${filierePicker(filieres, secteurs, c.filiere_ids || [])}</div></div>`,
      onMount(fm) { bindPicker(fm); },
      async onSubmit(fm) {
        const filiere_ids = pickedIds(fm);
        if (!filiere_ids.length) throw new Error('Cochez au moins une filière.');
        const v = { intitule: fm.intitule.value.trim(), code: fm.code.value.trim() || null, volume_horaire: fm.volume_horaire.value === '' ? null : Number(fm.volume_horaire.value),
          formateur_id: fm.formateur_id.value || null, description: fm.description.value.trim() || null, actif: fm.actif.checked, filiere_ids };
        if (isNew) await store.insert('cours', v, `Cours ${v.intitule}`); else await store.update('cours', c.id, v, `Cours ${v.intitule}`);
        toast('Cours enregistré'); draw();
      },
    });
  }

  await draw();
}
