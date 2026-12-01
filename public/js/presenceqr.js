// Prise de présence des étudiants par QR code (côté formateur / administration) et taux d'assiduité
import { store } from './data/store.js';
import { me } from './auth.js';
import { esc, iso, fdate, byId } from './utils.js';
import { toast, modal, empty } from './ui.js';
import { qrSVG, appURL } from './qr.js';
import { filierePicker, bindPicker, pickedIds } from './teaching.js';
import { fullName } from './domain.js';

const hm = t => String(t || '').slice(0, 5);

/** Ouvre le panneau des présences QR pour un site */
export async function presencePanel({ site_id, app }) {
  const [schedules, filieres, secteurs, students, sessionsP, presences] = await Promise.all([store.all('schedules'), store.all('filieres'), store.all('secteurs'), store.all('students'),
    store.all('presence_sessions', { force: true }), store.all('presences', { force: true })]);
  const F = byId(filieres);
  const today = iso();
  const cours = schedules.filter(s => s.site_id === site_id && s.date === today).sort((a, b) => a.heure_debut.localeCompare(b.heure_debut));
  const mine = sessionsP.filter(p => p.site_id === site_id).sort((a, b) => b.created_at.localeCompare(a.created_at));
  const enrolled = ids => students.filter(s => s.site_id === site_id && ids.includes(s.filiere_id) && ['actif', 'preinscrit'].includes(s.statut));
  // Assiduité par filière (séances QR des 60 derniers jours)
  const since = iso(new Date(Date.now() - 60 * 864e5));
  const recent = mine.filter(p => p.date >= since);
  const assid = filieres.map(f => {
    const ss = recent.filter(p => p.filiere_ids.includes(f.id)); const st = enrolled([f.id]);
    if (!ss.length || !st.length) return null;
    const pres = presences.filter(x => ss.some(p => p.id === x.presence_session_id) && st.some(s => s.id === x.student_id)).length;
    return { f, seances: ss.length, taux: pres / (ss.length * st.length) * 100, eff: st.length };
  }).filter(Boolean).sort((a, b) => a.taux - b.taux);

  const m = modal({
    title: '<i class="fa-solid fa-qrcode c-primary"></i> Présence des étudiants par QR code', size: 'lg',
    body: `<div class="stack">
      <div class="form-section"><h4>Ouvrir une prise de présence</h4>
        ${cours.length ? `<div class="list">${cours.map(c => `<button class="list-item" data-open-sch="${c.id}" style="width:100%;text-align:left"><span class="tag">${hm(c.heure_debut)}–${hm(c.heure_fin)}</span><span class="grow"><b>${esc(c.module)}</b><span>${esc((c.filiere_ids || [c.filiere_id]).map(id => F[id]?.sigle || F[id]?.nom).join(' & '))}${c.formateur ? ' · ' + esc(c.formateur) : ''}</span></span><i class="fa-solid fa-qrcode"></i></button>`).join('')}</div>`
          : '<p class="small muted">Aucun cours au programme aujourd\'hui sur ce site — utilisez la saisie libre ci-dessous.</p>'}
        <details class="mt-1"><summary class="small bold" style="cursor:pointer">Saisie libre (autre séance)</summary>
          <div class="field mt-1"><label for="pq-mod">Cours / module</label><input class="input" id="pq-mod" placeholder="Ex. Bureautique — Word"></div>
          <div class="field"><label>Filière(s)</label>${filierePicker(filieres, secteurs, [], 'pqf')}</div>
          <button class="btn btn-primary mt-1" id="pq-free"><i class="fa-solid fa-qrcode"></i> Générer le QR code</button></details>
      </div>
      <div class="form-section"><h4>Séances récentes</h4>
        ${mine.length ? `<div class="list">${mine.slice(0, 12).map(p => { const n = presences.filter(x => x.presence_session_id === p.id).length, tot = enrolled(p.filiere_ids).length; const open = new Date(p.expire_at) > new Date();
          return `<button class="list-item" data-show="${p.id}" style="width:100%;text-align:left"><span class="kpi-icon tone-${open ? 'success' : 'primary'}"><i class="fa-solid ${open ? 'fa-qrcode' : 'fa-clipboard-check'}"></i></span><span class="grow"><b>${esc(p.module || 'Séance')} — ${fdate(p.date)}</b><span>${n} / ${tot} présent(s) · ${open ? '<b class="c-success">ouverte</b>' : 'fermée'}</span></span></button>`; }).join('')}</div>` : '<p class="small muted">Aucune séance QR pour le moment.</p>'}
      </div>
      <div class="form-section"><h4>Taux d'assiduité par filière (60 derniers jours)</h4>
        ${assid.length ? assid.map(a => `<div class="bar-item"><div class="row"><b>${esc(a.f.nom)}</b><span class="muted small">${a.seances} séance(s) · ${a.eff} étudiant(s) · <b class="c-${a.taux >= 80 ? 'success' : a.taux >= 60 ? 'warning' : 'danger'}">${Math.round(a.taux)} %</b></span></div>
          <div class="progress"><span style="width:${Math.min(100, a.taux)}%;background:var(--${a.taux >= 80 ? 'success' : a.taux >= 60 ? 'warning' : 'danger'})"></span></div></div>`).join('') : '<p class="small muted">Les taux apparaîtront après les premières séances QR.</p>'}
      </div></div>`,
  });
  bindPicker(m.el, 'pqf');
  const open = async (row) => {
    try { const p = await store.insert('presence_sessions', { ...row, site_id, date: today, ouverte_par: me().nom_complet, expire_at: new Date(Date.now() + 3 * 3600e3).toISOString() }); m.close(); showQR(p, { students, F }); }
    catch (e) { toast(e.message, 'error'); }
  };
  m.el.addEventListener('click', e => {
    const sc = e.target.closest('[data-open-sch]'); if (sc) { const c = cours.find(x => x.id === sc.dataset.openSch); open({ schedule_id: c.id, module: c.module, filiere_ids: c.filiere_ids?.length ? c.filiere_ids : [c.filiere_id] }); }
    if (e.target.closest('#pq-free')) { const ids = pickedIds(m.el, 'pqf'); if (!ids.length) return toast('Choisissez au moins une filière', 'error'); open({ module: m.el.querySelector('#pq-mod').value.trim() || 'Séance', filiere_ids: ids }); }
    const sh = e.target.closest('[data-show]'); if (sh) { m.close(); showQR(mine.find(p => p.id === sh.dataset.show), { students, F }); }
  });
}

/** Affiche le QR code en grand (à projeter) avec la liste des présents en direct */
function showQR(p, { students, F }) {
  const url = `${appURL()}#/presence/${p.id}`;
  const expected = students.filter(s => s.site_id === p.site_id && p.filiere_ids.includes(s.filiere_id) && ['actif', 'preinscrit'].includes(s.statut)).sort((a, b) => fullName(a).localeCompare(fullName(b)));
  const m = modal({
    title: `<i class="fa-solid fa-qrcode"></i> ${esc(p.module || 'Séance')} — ${fdate(p.date)}`, size: 'lg',
    body: `<div class="qr-presence">
      <div class="qr-box"><div class="qr-img">${qrSVG(url, { margin: 1 })}</div><p class="small muted text-center">Scannez avec l'appareil photo, puis saisissez votre matricule et votre code d'accès.</p>
        <p class="tiny text-center" style="word-break:break-all"><a href="${esc(url)}" target="_blank" rel="noopener">${esc(url)}</a></p>
        <p class="text-center small" id="qr-exp"></p></div>
      <div class="qr-list"><div class="flex between"><b>Présents</b><span class="badge tone-success" id="qr-count">0 / ${expected.length}</span></div><div id="qr-names" class="mt-1"></div></div></div>`,
    footer: `<button class="btn btn-ghost" id="qr-full"><i class="fa-solid fa-expand"></i> Plein écran</button><button class="btn btn-ghost" id="qr-manual"><i class="fa-solid fa-user-check"></i> Pointer manuellement</button><button class="btn btn-danger" id="qr-close"><i class="fa-solid fa-lock"></i> Fermer la présence</button>`,
    onClose: () => clearInterval(timer),
  });
  const refresh = async () => {
    const pr = (await store.all('presences', { force: true })).filter(x => x.presence_session_id === p.id);
    const ids = new Set(pr.map(x => x.student_id));
    m.el.querySelector('#qr-count').textContent = `${ids.size} / ${expected.length}`;
    m.el.querySelector('#qr-names').innerHTML = expected.length ? expected.map(s => `<div class="qr-name ${ids.has(s.id) ? 'ok' : ''}"><i class="fa-solid ${ids.has(s.id) ? 'fa-circle-check' : 'fa-circle'}"></i> ${esc(fullName(s))}${ids.has(s.id) ? `<small>${new Date(pr.find(x => x.student_id === s.id).created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}${pr.find(x => x.student_id === s.id).mode === 'manuel' ? ' · manuel' : ''}</small>` : ''}</div>`).join('') : empty('Aucun étudiant inscrit dans ces filières', 'fa-users');
    const left = new Date(p.expire_at) - Date.now();
    m.el.querySelector('#qr-exp').innerHTML = left > 0 ? `<span class="badge tone-success">Ouverte · ferme dans ${Math.ceil(left / 60000)} min</span>` : '<span class="badge tone-danger">Fermée</span>';
  };
  refresh();
  const timer = setInterval(refresh, 5000);
  m.el.querySelector('#qr-full').onclick = () => m.el.querySelector('.modal').requestFullscreen?.();
  m.el.querySelector('#qr-close').onclick = async () => { try { await store.update('presence_sessions', p.id, { expire_at: new Date().toISOString() }); p.expire_at = new Date().toISOString(); toast('Prise de présence fermée'); refresh(); } catch (e) { toast(e.message, 'error'); } };
  m.el.querySelector('#qr-manual').onclick = async () => {
    const pr = new Set((await store.all('presences', { force: true })).filter(x => x.presence_session_id === p.id).map(x => x.student_id));
    const mm = modal({ title: 'Pointer manuellement', body: `<div class="list">${expected.filter(s => !pr.has(s.id)).map(s => `<label class="list-item"><input type="checkbox" value="${s.id}"><span class="grow"><b>${esc(fullName(s))}</b><span>${esc(s.matricule)}</span></span></label>`).join('') || '<p class="small muted">Tous les étudiants sont présents.</p>'}</div>`,
      footer: '<button class="btn btn-ghost" data-close>Annuler</button><button class="btn btn-primary" id="mm-ok">Enregistrer</button>' });
    mm.el.querySelector('#mm-ok').onclick = async () => {
      const ids = [...mm.el.querySelectorAll('input:checked')].map(i => i.value);
      try { for (const id of ids) await store.insert('presences', { presence_session_id: p.id, student_id: id, site_id: p.site_id, date: p.date, mode: 'manuel' }); toast(`${ids.length} présence(s) ajoutée(s)`); mm.close(); refresh(); } catch (e) { toast(e.message, 'error'); }
    };
  };
}
