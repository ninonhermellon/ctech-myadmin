import { store } from '../data/store.js';
import { can, isSuper } from '../auth.js';
import { esc, iso, fdate, num, byId, normalize, monthsBetween, downloadCSV } from '../utils.js';
import { toast, confirmDialog, badge, empty, avatar, printHTML, formModal } from '../ui.js';
import { makeCtx, studentAverage, studentBalance, fullName } from '../domain.js';
import { DIPLOMES, MENTIONS } from '../data/catalog.js';

export async function render({ el, app }) {
  let tab = 'eligibles', q = '';
  let D;
  const load = async () => {
    const [sites, secteurs, filieres, sessions, students, payments, evaluations, grades, diplomas, settings] =
      await Promise.all([...['sites', 'secteurs', 'filieres', 'sessions', 'students', 'payments', 'evaluations', 'grades', 'diplomas'].map(t => store.all(t)), store.settings()]);
    D = { sites, filieres, sessions, students: app.bySite(students), st: byId(students), payments, ev: byId(evaluations), grades, diplomas: app.bySite(diplomas), allDiplomas: diplomas, settings, ctx: makeCtx({ sites, secteurs, filieres, sessions }) };
  };
  await load();

  function eligibles() {
    const has = new Set(D.allDiplomas.map(d => d.student_id));
    return D.students.filter(s => !has.has(s.id) && ['actif', 'diplome'].includes(s.statut)).map(s => {
      const ses = D.ctx.sessions[s.session_id];
      const elapsed = monthsBetween(ses?.date_debut || s.date_inscription, new Date());
      return { s, elapsed, finished: elapsed >= s.duree_mois, avg: studentAverage(s.id, D.grades, D.ev), bal: studentBalance(s, D.payments, D.ctx) };
    }).filter(x => x.elapsed >= x.s.duree_mois - 1).sort((a, b) => (b.avg?.moyenne ?? 0) - (a.avg?.moyenne ?? 0));
  }

  function draw() {
    const el2 = eligibles();
    const ql = normalize(q);
    const delivered = D.diplomas.map(d => ({ d, s: D.st[d.student_id] })).filter(x => x.s && (!ql || normalize(`${fullName(x.s)} ${x.s.matricule} ${x.d.numero}`).includes(ql))).sort((a, b) => b.d.date_delivrance.localeCompare(a.d.date_delivrance));
    const elig = el2.filter(x => !ql || normalize(`${fullName(x.s)} ${x.s.matricule}`).includes(ql));
    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">CQP (6 mois) · DQP (10 mois)</p><h1>Diplômes</h1></div>
        <div class="page-actions"><div class="search" style="min-width:15rem"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Nom, matricule, n° diplôme…" value="${esc(q)}"></div>
        <button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button></div></div>
      <div class="hero" style="--hero-img:url('${new URL('assets/img/ceremonie-1.jpg', location.href).href}');margin-bottom:1.25rem;min-height:9rem">
        <span class="tag"><i class="fa-solid fa-graduation-cap"></i> Cérémonie de remise des diplômes</span>
        <h2>${num(D.diplomas.length)} diplômes délivrés · ${num(el2.filter(x => x.finished).length)} étudiants en fin de parcours</h2>
        <p>Vérifiez la moyenne et la situation financière, éditez puis imprimez les parchemins en un clic.</p></div>
      <div class="card solid">
        <div class="tabs"><button data-tab="eligibles" class="${tab === 'eligibles' ? 'active' : ''}"><i class="fa-solid fa-user-check"></i> Fin de formation <span class="tag">${el2.length}</span></button>
          <button data-tab="delivres" class="${tab === 'delivres' ? 'active' : ''}"><i class="fa-solid fa-award"></i> Diplômes édités <span class="tag">${D.diplomas.length}</span></button></div>
        ${tab === 'eligibles' ? (elig.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Étudiant</th><th>Filière</th>${!app.site && isSuper() ? '<th>Site</th>' : ''}<th>Diplôme</th><th>Moyenne</th><th>Scolarité</th><th>Conditions</th><th></th></tr></thead><tbody>
          ${elig.map(({ s, finished, avg, bal }) => {
            const okNote = avg && avg.moyenne >= 10, okPay = bal.remaining <= 0;
            return `<tr><td class="cell-main"><a class="person" href="#/inscription/${s.id}">${avatar(fullName(s), s.photo)}<span><b>${esc(fullName(s))}</b><span>${esc(s.matricule)}</span></span></a></td>
              <td data-label="Filière" class="small">${esc(D.ctx.filieres[s.filiere_id]?.nom || '')}</td>
              ${!app.site && isSuper() ? `<td data-label="Site" class="small nowrap">${esc(app.siteName(s.site_id))}</td>` : ''}
              <td data-label="Diplôme">${badge(s.duree_mois >= 10 ? 'DQP' : 'CQP', 'violet', true)}</td>
              <td data-label="Moyenne" class="bold ${okNote ? 'c-success' : 'c-danger'}">${avg ? avg.moyenne.toFixed(2) : '—'}</td>
              <td data-label="Scolarité" class="small">${okPay ? '<span class="c-success"><i class="fa-solid fa-check"></i> Soldée</span>' : `<span class="c-danger">Reste ${num(bal.remaining)}</span>`}</td>
              <td data-label="Conditions">${!finished ? badge('En cours', 'info') : okNote && okPay ? badge('Éligible', 'success') : badge('À vérifier', 'warning')}</td>
              <td><div class="actions">${can('diplomes', 'c') ? `<button class="btn btn-sm btn-primary" data-issue="${s.id}"><i class="fa-solid fa-award"></i> Éditer</button>` : ''}</div></td></tr>`;
          }).join('')}</tbody></table></div>` : empty('Aucun étudiant en fin de formation', 'fa-user-graduate'))
        : (delivered.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>N° diplôme</th><th>Lauréat</th><th>Filière</th><th>Type</th><th>Moyenne</th><th>Délivré le</th><th>Statut</th><th></th></tr></thead><tbody>
          ${delivered.map(({ d, s }) => `<tr><td data-label="N°" class="bold nowrap">${esc(d.numero)}</td>
            <td class="cell-main"><a class="person" href="#/inscription/${s.id}">${avatar(fullName(s), s.photo)}<span><b>${esc(fullName(s))}</b><span>${esc(s.matricule)}</span></span></a></td>
            <td data-label="Filière" class="small">${esc(D.ctx.filieres[s.filiere_id]?.nom || '')}</td><td data-label="Type">${badge(d.type, 'violet', true)}</td>
            <td data-label="Moyenne">${Number(d.moyenne).toFixed(2)} · <span class="small">${esc(d.mention)}</span></td><td data-label="Délivré le">${fdate(d.date_delivrance)}</td>
            <td data-label="Statut">${d.statut === 'remis' ? badge('Remis', 'success') : badge('Édité', 'info')}</td>
            <td><div class="actions"><button class="icon-btn sm" data-print="${d.id}" title="Imprimer le parchemin" aria-label="Imprimer"><i class="fa-solid fa-print"></i></button>
              ${can('diplomes', 'u') && d.statut !== 'remis' ? `<button class="btn btn-sm btn-soft" data-remis="${d.id}">Marquer remis</button>` : ''}
              ${can('diplomes', 'd') ? `<button class="icon-btn sm" data-del="${d.id}" aria-label="Annuler"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ''}</div></td></tr>`).join('')}
          </tbody></table></div>` : empty('Aucun diplôme édité', 'fa-award'))}
      </div>`;
    el.querySelector('#q').addEventListener('input', e => { q = e.target.value; draw(); const i = el.querySelector('#q'); i.focus(); i.setSelectionRange(q.length, q.length); });
    el.querySelector('#csv').onclick = () => downloadCSV(`diplomes-${iso()}.csv`, delivered, [{ label: 'Numéro', value: x => x.d.numero }, { label: 'Matricule', value: x => x.s.matricule }, { label: 'Nom', value: x => fullName(x.s) }, { label: 'Filière', value: x => D.ctx.filieres[x.s.filiere_id]?.nom }, { label: 'Type', value: x => x.d.type }, { label: 'Moyenne', value: x => x.d.moyenne }, { label: 'Mention', value: x => x.d.mention }, { label: 'Date', value: x => x.d.date_delivrance }, { label: 'Statut', value: x => x.d.statut }]);
  }

  el.addEventListener('click', async e => {
    const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; draw(); }
    const iss = e.target.closest('[data-issue]'); if (iss) issue(D.st[iss.dataset.issue]);
    const pr = e.target.closest('[data-print]'); if (pr) { const d = D.diplomas.find(x => x.id === pr.dataset.print); printHTML(certificateHTML(d, D.st[d.student_id], D), { landscape: true }); }
    const rm = e.target.closest('[data-remis]'); if (rm) { await store.update('diplomas', rm.dataset.remis, { statut: 'remis' }, 'Diplôme remis'); toast('Diplôme marqué comme remis'); await load(); draw(); }
    const del = e.target.closest('[data-del]');
    if (del) {
      const d = D.diplomas.find(x => x.id === del.dataset.del);
      if (await confirmDialog({ title: 'Annuler ce diplôme ?', message: `Le diplôme <b>${esc(d.numero)}</b> sera supprimé du registre.`, confirmLabel: 'Supprimer' })) { await store.remove('diplomas', d.id, `Diplôme ${d.numero}`, d.site_id); toast('Diplôme annulé'); await load(); draw(); }
    }
  });

  function issue(s) {
    const avg = studentAverage(s.id, D.grades, D.ev); const bal = studentBalance(s, D.payments, D.ctx);
    const y = new Date().getFullYear();
    const n = D.allDiplomas.filter(d => d.numero?.includes(`/${y}/`)).map(d => parseInt(d.numero.split('/').pop(), 10) || 0).reduce((a, b) => Math.max(a, b), 0) + 1;
    const moy = avg?.moyenne ?? 10;
    formModal({
      title: `<i class="fa-solid fa-award c-accent"></i> Éditer le diplôme — ${esc(fullName(s))}`, submitLabel: 'Éditer le diplôme',
      body: `${bal.remaining > 0 ? `<div class="list-item mb-2" style="background:var(--warning-100)"><i class="fa-solid fa-triangle-exclamation c-warning"></i><span class="grow small">Scolarité non soldée : reste <b>${num(bal.remaining)} FCFA</b>.</span></div>` : ''}
        ${!avg || avg.moyenne < 10 ? `<div class="list-item mb-2" style="background:var(--danger-100)"><i class="fa-solid fa-circle-exclamation c-danger"></i><span class="grow small">Moyenne ${avg ? avg.moyenne.toFixed(2) : 'non disponible'} — inférieure à 10/20.</span></div>` : ''}
        <div class="form-grid">
          <div class="field"><label>Numéro *</label><input class="input" name="numero" required value="CTECH/${y}/${String(n).padStart(4, '0')}"></div>
          <div class="field"><label>Type</label><select class="select" name="type"><option value="CQP" ${s.duree_mois < 10 ? 'selected' : ''}>${DIPLOMES[6]}</option><option value="DQP" ${s.duree_mois >= 10 ? 'selected' : ''}>${DIPLOMES[10]}</option></select></div>
          <div class="field"><label>Moyenne générale</label><input class="input" type="number" step="0.01" min="0" max="20" name="moyenne" value="${moy}"></div>
          <div class="field"><label>Date de délivrance</label><input class="input" type="date" name="date_delivrance" value="${iso()}"></div>
        </div>`,
      async onSubmit(form) {
        const v = { numero: form.numero.value.trim(), type: form.type.value, moyenne: Number(form.moyenne.value), date_delivrance: form.date_delivrance.value, student_id: s.id, site_id: s.site_id, statut: 'edite' };
        if (D.allDiplomas.some(d => d.numero === v.numero)) throw new Error('Ce numéro de diplôme existe déjà.');
        v.mention = MENTIONS(v.moyenne);
        const d = await store.insert('diplomas', v, `Diplôme ${v.numero} — ${fullName(s)}`);
        if (s.statut !== 'diplome') await store.update('students', s.id, { statut: 'diplome' });
        toast('Diplôme édité'); await load(); tab = 'delivres'; draw();
        if (await confirmDialog({ title: 'Imprimer le parchemin ?', message: `${esc(fullName(s))} — ${esc(v.numero)}`, confirmLabel: 'Imprimer', tone: 'success', icon: 'fa-print' })) printHTML(certificateHTML(d, s, D), { landscape: true });
      },
    });
  }
  draw();
}

function certificateHTML(d, s, D) {
  const fil = D.ctx.filieres[s.filiere_id]; const site = D.ctx.sites[s.site_id]; const ses = D.ctx.sessions[s.session_id];
  const title = d.type === 'DQP' ? 'Diplôme de Qualification Professionnelle' : 'Certificat de Qualification Professionnelle';
  return `<div class="certificate doc">
    <div style="display:flex;justify-content:space-between;width:100%;font-size:.72rem;font-family:var(--font)"><span>RÉPUBLIQUE DU CONGO<br>Unité * Travail * Progrès</span><span style="text-align:right">Agrément définitif<br>${esc(D.settings.agrement || 'N° 0360/METP-CAB/DGAS/DEPETP')}</span></div>
    <img class="c-logo" src="assets/img/logo.png" alt="">
    <div><p style="letter-spacing:.3em;font-size:.8rem">INSTITUT CONGO TECHNOLOGIE</p><h1>${title}</h1></div>
    <div><p>Le Directeur Général de l'Institut C-Tech certifie que</p>
      <h2>${esc(s.sexe === 'F' ? 'Mme' : 'M.')} ${esc(s.prenom)} ${esc(s.nom)}</h2>
      <p>né(e) le ${fdate(s.date_naissance, { day: '2-digit', month: 'long', year: 'numeric' })}${s.lieu_naissance ? ' à ' + esc(s.lieu_naissance) : ''}, matricule ${esc(s.matricule)},</p>
      <p>a suivi avec succès la formation de <b>${s.duree_mois} mois</b> en</p>
      <p style="font-size:1.35rem;font-weight:bold;color:#1e4fa1;margin:.3rem 0">${esc(fil?.nom || '')}</p>
      <p>${esc(ses?.nom || '')} — avec la mention <b>${esc(d.mention)}</b> (moyenne ${Number(d.moyenne).toFixed(2)}/20)</p></div>
    <div class="c-meta"><div style="text-align:left">N° ${esc(d.numero)}<br>Fait à ${esc(site?.ville || 'Brazzaville')}, le ${fdate(d.date_delivrance, { day: '2-digit', month: 'long', year: 'numeric' })}</div>
      <div class="c-sign">Le Chef de centre</div><div class="c-sign">Le Directeur Général</div></div>
  </div>`;
}
