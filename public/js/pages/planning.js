// Emploi du temps au format C-Tech : par groupe (filière ou filières regroupées), par mois,
// semaine par semaine (lundi → samedi), cours datés, jours fériés et calendrier de session.
import { store } from '../data/store.js';
import { can, me, isSuper } from '../auth.js';
import { esc, iso, parseDate, addMonths, byId, DAYS, MONTHS, options } from '../utils.js';
import { toast, formModal, confirmDialog, empty, printHTML, modal, dropdown } from '../ui.js';
import { docHeader, docFooter, sessionTitle } from '../print.js';
import { sessionPeriods, dayStatus, PERIOD_TONES, calendarHTML } from '../calendar.js';

const JOURS = [1, 2, 3, 4, 5, 6]; // lundi → samedi
const ddmm = d => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
const hh = t => String(t || '').slice(0, 5).replace(':', 'H'); // 09:00 → 09H00
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const mondayOf = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const toMin = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
const groupKey = ids => [...new Set(ids || [])].sort().join('+');
const idsOf = r => (r.filiere_ids?.length ? r.filiere_ids : [r.filiere_id]).filter(Boolean);

/** Semaines (lundi → samedi) d'un mois : une semaine appartient au mois qui contient la majorité de ses jours
 *  (ex. novembre 2026 : du 02/11 au 28/11 ; la semaine du 30/11 au 05/12 va avec décembre) */
function weeksOfMonth(year, month) {
  const first = new Date(year, month, 1), last = new Date(year, month + 1, 0);
  const out = [];
  for (let m = addDays(mondayOf(first), -7); m <= last; m = addDays(m, 7)) {
    let n = 0; for (let i = 0; i < 6; i++) if (addDays(m, i).getMonth() === month) n++;
    if (n >= 4 || (n === 3 && addDays(m, 5).getMonth() === month)) out.push(m);
  }
  return out;
}

export async function render({ el, app, query }) {
  const [sites, secteurs, filieres, sessions] = await store.many('sites', 'secteurs', 'filieres', 'sessions');
  const F = byId(filieres), S = byId(secteurs);
  const visibleSites = app.site ? sites.filter(s => s.id === app.site) : isSuper() ? sites : sites.filter(s => s.id === me().site_id);
  const sortedSessions = [...sessions].sort((a, b) => b.date_debut.localeCompare(a.date_debut));
  const today = new Date();
  const defaultSession = sortedSessions.find(s => s.statut === 'en_cours' && s.date_debut <= iso() && (!s.date_fin || s.date_fin >= iso()))
    || sortedSessions.find(s => s.statut === 'en_cours') || sortedSessions[0];

  const state = {
    site: visibleSites[0]?.id || '',
    session: defaultSession?.id || '',
    group: localStorage.getItem('ctech.tt.group') || '',
    formateur: '',
    month: query.mois || `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`,
  };

  const label = ids => {
    const fs = (ids || []).map(id => F[id]).filter(Boolean);
    if (!fs.length) return '—';
    const names = fs.map(f => f.nom).join(' & ');
    const sig = fs.map(f => f.sigle).filter(Boolean).join(' & ');
    return sig ? `${names} (${sig})` : names;
  };
  const sig = ids => (ids || []).map(id => F[id]?.sigle || F[id]?.nom || '?').join(' & ');
  const isGreen = ids => (ids || []).some(id => (F[id]?.duree_mois || 6) >= 10);

  let all = [], feries = [];
  const load = async () => { [all, feries] = await store.many('schedules', 'jours_feries'); };
  await load();

  const scoped = () => all.filter(r => r.date && r.site_id === state.site && (!state.session || r.session_id === state.session));

  /** Groupes : combinaisons de filières déjà utilisées + chaque filière seule */
  function groups() {
    const map = new Map();
    for (const r of scoped()) { const ids = idsOf(r); map.set(groupKey(ids), ids); }
    const list = [...map.entries()].map(([key, ids]) => ({ key, ids, label: label(ids), used: true }));
    for (const f of filieres.filter(f => f.actif !== false)) if (!map.has(f.id)) list.push({ key: f.id, ids: [f.id], label: label([f.id]), used: false });
    return list.sort((a, b) => (b.used - a.used) || a.label.localeCompare(b.label));
  }
  /** Cours d'un groupe : un cours commun apparaît pour chacune de ses filières */
  function rowsFor(groupIds, formateur) {
    const rows = scoped();
    if (formateur) return rows.filter(r => (r.formateur || '').toLowerCase() === formateur.toLowerCase());
    if (!groupIds?.length) return rows;
    return rows.filter(r => idsOf(r).some(id => groupIds.includes(id)));
  }

  function draw() {
    const gl = groups();
    if (!gl.some(g => g.key === state.group)) state.group = gl.find(g => g.used)?.key || gl[0]?.key || '';
    const g = gl.find(x => x.key === state.group);
    const [y, m] = state.month.split('-').map(Number);
    const weeks = weeksOfMonth(y, m - 1);
    const ses = sessions.find(s => s.id === state.session);
    const periods = sessionPeriods(ses);
    const rows = rowsFor(g?.ids, state.formateur);
    const formateurs = [...new Set(scoped().map(r => r.formateur).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    const green = !state.formateur && isGreen(g?.ids);
    const canC = can('emploi_temps', 'c');
    const monthRows = rows.filter(r => r.date.startsWith(state.month));
    const hours = monthRows.reduce((a, r) => a + Math.max(0, (toMin(r.heure_fin) - toMin(r.heure_debut)) / 60), 0);
    const monthName = MONTHS[m - 1];

    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Scolarité · ${esc(ses?.nom || 'Aucune session')}</p><h1>Emploi du temps</h1></div>
        <div class="page-actions">
          <button class="btn btn-ghost" id="feries"><i class="fa-solid fa-umbrella-beach"></i> Jours fériés</button>
          <button class="btn btn-ghost" id="cal"><i class="fa-solid fa-calendar-days"></i> Calendrier de formation</button>
          <button class="btn btn-ghost" id="print"><i class="fa-solid fa-print"></i> Imprimer</button>
          ${canC ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-plus"></i> Ajouter un cours</button>' : ''}
        </div></div>
      <div class="card solid">
        <div class="filters mb-2">
          ${visibleSites.length > 1 ? `<select class="select" id="f-site" aria-label="Site">${options(visibleSites, state.site, { label: s => `${s.nom} — ${s.ville}` })}</select>` : `<span class="badge tone-primary"><i class="fa-solid fa-location-dot"></i> ${esc(visibleSites[0]?.nom || '')}</span>`}
          <select class="select" id="f-session" aria-label="Session">${options(sortedSessions, state.session)}</select>
          <select class="select" id="f-group" aria-label="Groupe ou filière" ${state.formateur ? 'disabled' : ''} style="max-width:24rem">
            ${gl.some(x => x.used) ? `<optgroup label="Groupes ayant des cours">${gl.filter(x => x.used).map(x => `<option value="${esc(x.key)}" ${x.key === state.group ? 'selected' : ''}>${esc(x.label)}</option>`).join('')}</optgroup>` : ''}
            <optgroup label="Autres filières">${gl.filter(x => !x.used).map(x => `<option value="${esc(x.key)}" ${x.key === state.group ? 'selected' : ''}>${esc(x.label)}</option>`).join('')}</optgroup>
          </select>
          <select class="select" id="f-form" aria-label="Formateur"><option value="">Vue par groupe</option>${formateurs.map(f => `<option ${state.formateur === f ? 'selected' : ''} value="${esc(f)}">Formateur : ${esc(f)}</option>`).join('')}</select>
        </div>
        <div class="tt-monthbar">
          <button class="icon-btn" data-month="-1" aria-label="Mois précédent"><i class="fa-solid fa-chevron-left"></i></button>
          <div class="tt-title ${green ? 'green' : ''}">
            <b>EMPLOIS DU TEMPS ${esc(sessionTitle(ses?.nom))}</b>
            <span>${esc(state.formateur ? `FORMATEUR : ${state.formateur.toUpperCase()}` : (g?.label || '').toUpperCase())}</span>
          </div>
          <button class="icon-btn" data-month="1" aria-label="Mois suivant"><i class="fa-solid fa-chevron-right"></i></button>
        </div>
        <div class="flex between flex-wrap mb-2 small muted">
          <span><b style="color:var(--text)">Mois ${/^[aeiou]/i.test(monthName) ? 'd\'' : 'de '}${monthName} ${y}</b> · ${monthRows.length} cours · ${Math.round(hours)} h</span>
          <span class="tt-legend"><i style="background:#0f172a"></i>Pas de cours <i style="background:${PERIOD_TONES.ferie.screen}"></i>Férié <i style="background:${PERIOD_TONES.conge.screen}"></i>Congé <i style="background:${PERIOD_TONES.eval.screen}"></i>Évaluation</span>
        </div>
        ${weeks.map(w => weekHTML(w, rows, periods, m - 1, canC, green)).join('')}
        ${!rows.length ? `<p class="small muted mt-2"><i class="fa-solid fa-circle-info"></i> Aucun cours pour ce groupe sur cette session.${canC ? ' Cliquez sur un jour pour ajouter un cours.' : ''}</p>` : ''}
      </div>`;
    bind(g);
  }

  function weekHTML(monday, rows, periods, mo, canC, green) {
    const sat = addDays(monday, 5);
    return `<div class="tt-week">
      <div class="tt-weekbar"><span>SEMAINE DU ${ddmm(monday)} AU ${ddmm(sat)}/${sat.getFullYear()}</span>
        ${canC && !state.formateur ? `<button class="tt-copy" data-copy="${iso(monday)}" title="Recopier les cours de la semaine précédente"><i class="fa-regular fa-copy"></i> Copier la semaine précédente</button>` : ''}</div>
      <div class="tt-grid ${green ? 'green' : ''}">${JOURS.map(j => `<div class="tt-dayhead">${DAYS[j].toUpperCase()}<small>${ddmm(addDays(monday, j - 1))}</small></div>`).join('')}
      ${JOURS.map(j => {
        const d = addDays(monday, j - 1), ds = iso(d);
        const out = d.getMonth() !== mo;
        const st = dayStatus(ds, feries, periods, state.site);
        const list = rows.filter(r => r.date === ds).sort((a, b) => a.heure_debut.localeCompare(b.heure_debut));
        const tone = st ? PERIOD_TONES[st.tone] : null;
        if (st && st.blocking && !list.length) return `<div class="tt-cell status ${out ? 'out' : ''}" style="background:${tone.screen};color:${tone.fg}">${esc(st.label).replace(/\n/g, '<br>')}</div>`;
        return `<div class="tt-cell ${list.length ? '' : 'none'} ${out ? 'out' : ''}" data-day="${ds}" ${canC && !list.length ? `role="button" tabindex="0" aria-label="Ajouter un cours le ${ds}"` : ''}>
          ${st ? `<div class="tt-tag" style="background:${tone.screen};color:${tone.fg}">${esc(st.label.replace('\n', ' — '))}</div>` : ''}
          ${list.map(r => `<button class="tt-course" data-id="${r.id}">
              <b>${esc(r.module)}</b><span class="tt-time">${hh(r.heure_debut)}-${hh(r.heure_fin)}</span>
              <span class="tt-prof">${esc(r.formateur || '')}</span>
              ${state.formateur || idsOf(r).length > 1 ? `<span class="tt-grp">${esc(sig(idsOf(r)))}</span>` : ''}
              ${r.salle ? `<span class="tt-room">${esc(r.salle)}</span>` : ''}</button>`).join('')}
          ${canC && list.length ? `<button class="tt-plus" data-add-day="${ds}" aria-label="Ajouter un cours"><i class="fa-solid fa-plus"></i></button>` : ''}
        </div>`;
      }).join('')}</div></div>`;
  }

  function bind(g) {
    el.querySelector('#f-site')?.addEventListener('change', e => { state.site = e.target.value; draw(); });
    el.querySelector('#f-session').onchange = e => {
      state.session = e.target.value;
      const s = sessions.find(x => x.id === state.session);
      if (s && (state.month < s.date_debut.slice(0, 7) || (s.date_fin && state.month > s.date_fin.slice(0, 7)))) state.month = s.date_debut.slice(0, 7);
      draw();
    };
    el.querySelector('#f-group').onchange = e => { state.group = e.target.value; localStorage.setItem('ctech.tt.group', state.group); draw(); };
    el.querySelector('#f-form').onchange = e => { state.formateur = e.target.value; draw(); };
    el.querySelectorAll('[data-month]').forEach(b => b.onclick = () => {
      const [y, m] = state.month.split('-').map(Number); const d = addMonths(new Date(y, m - 1, 1), Number(b.dataset.month));
      state.month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; draw();
    });
    el.querySelector('#add')?.addEventListener('click', () => courseForm({ date: firstWorkingDay() }, g));
    if (can('emploi_temps', 'c')) el.querySelectorAll('.tt-cell.none[data-day]').forEach(c => {
      const open = () => courseForm({ date: c.dataset.day }, g);
      c.onclick = open; c.onkeydown = e => { if (e.key === 'Enter') open(); };
    });
    el.querySelectorAll('[data-add-day]').forEach(b => b.onclick = e => { e.stopPropagation(); courseForm({ date: b.dataset.addDay }, g); });
    el.querySelectorAll('.tt-course').forEach(b => b.onclick = e => { e.stopPropagation(); courseForm(all.find(r => r.id === b.dataset.id), g); });
    el.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => copyPrevWeek(parseDate(b.dataset.copy), g));
    el.querySelector('#print').onclick = e => printMenu(e.currentTarget, g);
    el.querySelector('#cal').onclick = showCalendar;
    el.querySelector('#feries').onclick = feriesModal;
  }

  function firstWorkingDay() {
    const [y, m] = state.month.split('-').map(Number);
    const t = new Date();
    if (t.getFullYear() === y && t.getMonth() === m - 1 && t.getDay() !== 0) return iso(t);
    const d = new Date(y, m - 1, 1); while (d.getDay() === 0) d.setDate(d.getDate() + 1); return iso(d);
  }

  /* ----------------------------- Formulaire ----------------------------- */
  function courseForm(r, g) {
    const isNew = !r?.id;
    const editable = isNew ? can('emploi_temps', 'c') : can('emploi_temps', 'u');
    const ids = r.id ? idsOf(r) : (g?.ids || []);
    r = { heure_debut: '08:00', heure_fin: '10:00', site_id: state.site, session_id: state.session, ...r };
    const dayName = d => DAYS[parseDate(d).getDay()];
    const sesList = sortedSessions.filter(s => s.statut !== 'cloturee' || s.id === r.session_id);
    const knownModules = [...new Set(all.map(x => x.module).filter(Boolean))].sort();
    const knownProfs = [...new Set(all.map(x => x.formateur).filter(Boolean))].sort();
    const fils = [...filieres].filter(f => f.actif !== false || ids.includes(f.id))
      .sort((a, b) => (S[a.secteur_id]?.ordre || 9) - (S[b.secteur_id]?.ordre || 9) || a.nom.localeCompare(b.nom));
    const ses = sessions.find(s => s.id === r.session_id);
    const defaultUntil = ses?.calendrier?.fin_cours || ses?.date_fin || iso(addMonths(parseDate(r.date), 1));

    formModal({
      title: isNew ? '<i class="fa-solid fa-calendar-plus c-primary"></i> Ajouter un cours' : (editable ? 'Modifier le cours' : 'Détail du cours'),
      size: 'lg', submitLabel: isNew ? 'Ajouter' : 'Enregistrer',
      extraFooter: !isNew && can('emploi_temps', 'd') ? '<button class="btn btn-ghost" type="button" id="del" style="margin-right:auto;color:var(--danger)"><i class="fa-regular fa-trash-can"></i> Supprimer</button>' : '',
      body: `<fieldset ${editable ? '' : 'disabled'} style="border:0;padding:0;margin:0" class="stack">
        <div class="form-grid">
          <div class="field full"><label for="c-mod">Module / matière *</label><input class="input" id="c-mod" name="module" required maxlength="120" value="${esc(r.module || '')}" list="dl-mod" placeholder="Ex. Microsoft Word"><datalist id="dl-mod">${knownModules.map(x => `<option value="${esc(x)}">`).join('')}</datalist></div>
          <div class="field"><label for="c-date">Date *</label><input class="input" type="date" name="date" id="c-date" required value="${esc(r.date)}"><span class="hint" id="c-day">${r.date ? dayName(r.date) : ''}</span></div>
          <div class="field"><label for="c-prof">Formateur *</label><input class="input" id="c-prof" name="formateur" required maxlength="80" value="${esc(r.formateur || '')}" list="dl-prof" placeholder="Ex. M. BAKA, Mme ABARAKA"><datalist id="dl-prof">${knownProfs.map(x => `<option value="${esc(x)}">`).join('')}</datalist></div>
          <div class="field"><label for="c-hd">Début *</label><input class="input" type="time" id="c-hd" name="heure_debut" required step="900" value="${esc(String(r.heure_debut).slice(0, 5))}"></div>
          <div class="field"><label for="c-hf">Fin *</label><input class="input" type="time" id="c-hf" name="heure_fin" required step="900" value="${esc(String(r.heure_fin).slice(0, 5))}"></div>
          <div class="field"><label for="c-salle">Salle</label><input class="input" id="c-salle" name="salle" maxlength="60" value="${esc(r.salle || '')}"></div>
          <div class="field"><label for="c-ses">Session *</label><select class="select" id="c-ses" name="session_id" required>${options(sesList, r.session_id)}</select></div>
          ${visibleSites.length > 1 ? `<div class="field"><label for="c-site">Site *</label><select class="select" id="c-site" name="site_id">${options(visibleSites, r.site_id)}</select></div>` : ''}
        </div>
        <div class="field"><label>Filière(s) concernée(s) * <span class="hint">— cochez plusieurs filières pour un cours commun (ex. AD &amp; SB)</span></label>
          <div class="fil-picker">${fils.map(f => `<label class="chip-check ${ids.includes(f.id) ? 'on' : ''}" title="${esc(f.nom)}"><input type="checkbox" name="fil" value="${f.id}" ${ids.includes(f.id) ? 'checked' : ''}> ${esc(f.sigle || f.nom)}</label>`).join('')}</div></div>
        ${isNew ? `<div class="form-section"><h4>Répétition</h4>
          <label class="flex"><span class="switch"><input type="checkbox" id="rep"><span></span></span><span class="small bold">Répéter chaque semaine (même jour, même horaire)</span></label>
          <div class="form-grid mt-1 hidden" id="rep-box"><div class="field"><label for="rep-until">Jusqu'au</label><input class="input" type="date" id="rep-until" value="${esc(defaultUntil)}"></div>
          <p class="small muted" style="align-self:center">Les jours fériés et les congés de la session sont sautés automatiquement.</p></div></div>`
        : `<label class="flex small"><input type="checkbox" id="apply-next"> Appliquer aussi aux cours identiques des semaines suivantes (même module, même jour, même groupe)</label>`}
      </fieldset>`,
      onMount(form, m) {
        if (!editable) m.el.querySelector('[data-submit]').remove();
        form.querySelector('#c-date').oninput = e => { form.querySelector('#c-day').textContent = e.target.value ? dayName(e.target.value) : ''; };
        form.querySelector('#rep')?.addEventListener('change', e => form.querySelector('#rep-box').classList.toggle('hidden', !e.target.checked));
        form.querySelectorAll('[name=fil]').forEach(c => c.onchange = () => c.parentElement.classList.toggle('on', c.checked));
        m.el.querySelector('#del')?.addEventListener('click', async () => {
          const same = similar(r);
          let scope = 'one';
          if (same.length) {
            const ok = await confirmDialog({ title: 'Supprimer ce cours ?', message: `${esc(r.module)} — ${esc(dayName(r.date))} ${hh(r.heure_debut)}.<br>${same.length} cours identique(s) les semaines suivantes.`, confirmLabel: 'Celui-ci et les suivants', cancelLabel: 'Seulement celui-ci' });
            scope = ok ? 'all' : 'one';
          } else if (!(await confirmDialog({ title: 'Supprimer ce cours ?', message: `${esc(r.module)} — ${esc(dayName(r.date))} ${hh(r.heure_debut)}`, confirmLabel: 'Supprimer' }))) return;
          try {
            for (const x of [r, ...(scope === 'all' ? same : [])]) await store.remove('schedules', x.id);
            store.log('suppression', 'schedules', `Cours ${r.module} (${scope === 'all' ? same.length + 1 : 1})`, r.site_id).catch(() => {});
            m.close(); toast('Cours supprimé'); await load(); draw();
          } catch (err) { toast(err.message, 'error'); }
        });
      },
      async onSubmit(form) {
        const fd = new FormData(form);
        const filIds = fd.getAll('fil');
        if (!filIds.length) throw new Error('Cochez au moins une filière.');
        const v = {
          module: fd.get('module').trim(), date: fd.get('date'), formateur: fd.get('formateur').trim(), salle: (fd.get('salle') || '').trim() || null,
          heure_debut: fd.get('heure_debut'), heure_fin: fd.get('heure_fin'), session_id: fd.get('session_id'),
          site_id: fd.get('site_id') || state.site, filiere_ids: filIds, filiere_id: filIds[0],
        };
        if (v.heure_fin <= v.heure_debut) throw new Error('L\'heure de fin doit être après l\'heure de début.');
        v.jour = parseDate(v.date).getDay();
        if (v.jour === 0) throw new Error('Pas de cours le dimanche.');
        const periods = sessionPeriods(sessions.find(s => s.id === v.session_id));

        let dates = [v.date];
        if (isNew && form.querySelector('#rep')?.checked) {
          const until = form.querySelector('#rep-until').value;
          if (!until || until < v.date) throw new Error('Date de fin de répétition invalide.');
          dates = [];
          for (let d = parseDate(v.date); iso(d) <= until; d = addDays(d, 7)) if (!dayStatus(iso(d), feries, periods, v.site_id)?.blocking) dates.push(iso(d));
          if (!dates.length) throw new Error('Aucune date disponible sur cette période.');
        } else {
          const st = dayStatus(v.date, feries, periods, v.site_id);
          if (st?.blocking && !(await confirmDialog({ title: 'Jour non ouvré', message: `Le ${esc(v.date.split('-').reverse().join('/'))} : <b>${esc(st.label.replace('\n', ' — '))}</b>.<br>Ajouter le cours quand même ?`, confirmLabel: 'Ajouter', tone: 'warning', icon: 'fa-triangle-exclamation' }))) throw new Error('Enregistrement annulé');
        }
        // Conflits formateur / salle
        const clash = all.find(x => x.id !== r.id && dates.includes(x.date) && x.heure_debut < v.heure_fin && v.heure_debut < x.heure_fin
          && ((v.formateur && x.formateur?.toLowerCase() === v.formateur.toLowerCase()) || (v.salle && x.site_id === v.site_id && x.salle?.toLowerCase() === v.salle.toLowerCase())));
        if (clash) {
          const who = clash.formateur?.toLowerCase() === v.formateur.toLowerCase() ? v.formateur : `La salle ${v.salle}`;
          if (!(await confirmDialog({ title: 'Conflit détecté', message: `${esc(who)} est déjà pris(e) le ${esc(clash.date.split('-').reverse().join('/'))} : <b>${esc(clash.module)}</b> (${hh(clash.heure_debut)}-${hh(clash.heure_fin)}, ${esc(sig(idsOf(clash)))}).<br>Enregistrer quand même ?`, confirmLabel: 'Enregistrer', tone: 'warning', icon: 'fa-triangle-exclamation' }))) throw new Error('Enregistrement annulé');
        }

        if (isNew) {
          if (dates.length === 1) await store.insert('schedules', v, `Cours ${v.module} — ${v.date}`);
          else {
            await store.insertMany('schedules', dates.map(date => ({ ...v, date, jour: parseDate(date).getDay() })));
            store.log('création', 'schedules', `Cours ${v.module} × ${dates.length}`, v.site_id).catch(() => {});
          }
          toast(dates.length > 1 ? `${dates.length} cours ajoutés` : 'Cours ajouté');
        } else {
          const same = form.querySelector('#apply-next')?.checked ? similar(r) : [];
          await store.update('schedules', r.id, v, `Cours ${v.module} — ${v.date}`);
          const shift = Math.round((parseDate(v.date) - parseDate(r.date)) / 86400000);
          const { date: _d, ...rest } = v;
          for (const x of same) {
            const nd = iso(addDays(parseDate(x.date), shift));
            await store.update('schedules', x.id, { ...rest, date: nd, jour: parseDate(nd).getDay() });
          }
          toast(same.length ? `${same.length + 1} cours modifiés` : 'Cours modifié');
        }
        state.group = groupKey(v.filiere_ids);
        localStorage.setItem('ctech.tt.group', state.group);
        state.site = v.site_id; state.session = v.session_id; state.month = v.date.slice(0, 7);
        await load(); draw();
      },
    });
  }

  /** Cours identiques les semaines suivantes (même module, jour, heure, groupe) */
  function similar(r) {
    const k = groupKey(idsOf(r));
    return all.filter(x => x.id !== r.id && x.date > r.date && x.site_id === r.site_id && x.session_id === r.session_id
      && x.module === r.module && x.heure_debut === r.heure_debut && parseDate(x.date).getDay() === parseDate(r.date).getDay()
      && groupKey(idsOf(x)) === k);
  }

  async function copyPrevWeek(monday, g) {
    const prevMon = addDays(monday, -7);
    const src = rowsFor(g?.ids).filter(r => r.date >= iso(prevMon) && r.date <= iso(addDays(prevMon, 5)));
    if (!src.length) return toast('La semaine précédente ne contient aucun cours pour ce groupe', 'info');
    const periods = sessionPeriods(sessions.find(s => s.id === state.session));
    const existing = new Set(scoped().map(r => `${r.date}|${r.heure_debut}|${r.module}|${groupKey(idsOf(r))}`));
    const toCreate = src.map(r => ({ ...r, date: iso(addDays(parseDate(r.date), 7)) }))
      .filter(r => !existing.has(`${r.date}|${r.heure_debut}|${r.module}|${groupKey(idsOf(r))}`) && !dayStatus(r.date, feries, periods, r.site_id)?.blocking)
      .map(({ id, created_at, updated_at, ...rest }) => rest);
    if (!toCreate.length) return toast('Rien à copier (cours déjà présents ou jours fériés)', 'info');
    if (!(await confirmDialog({ title: 'Copier la semaine précédente ?', message: `${toCreate.length} cours seront ajoutés à la semaine du ${ddmm(monday)}.`, confirmLabel: 'Copier', tone: 'primary', icon: 'fa-copy' }))) return;
    try {
      await store.insertMany('schedules', toCreate);
      store.log('création', 'schedules', `Copie de semaine (${toCreate.length} cours)`, state.site).catch(() => {});
      toast(`${toCreate.length} cours copiés`); await load(); draw();
    } catch (err) { toast(err.message, 'error'); }
  }

  /* ----------------------------- Impression ----------------------------- */
  function printMenu(anchor, g) {
    const dd = dropdown(anchor, `<button data-p="one"><i class="fa-solid fa-file"></i> ${state.formateur ? 'Ce formateur' : 'Ce groupe'} — ce mois</button>
      <button data-p="all"><i class="fa-solid fa-copy"></i> Tous les groupes du site — ce mois</button>
      <button data-p="cal"><i class="fa-solid fa-calendar-days"></i> Calendrier de formation de la session</button>`);
    dd.addEventListener('click', async e => {
      const p = e.target.closest('[data-p]')?.dataset.p; if (!p) return;
      const settings = await store.settings();
      const ses = sessions.find(s => s.id === state.session);
      if (p === 'cal') return printHTML(calendarHTML(ses, settings, sites));
      const list = p === 'one' ? [state.formateur ? { ids: null, label: `Formateur : ${state.formateur}`, formateur: state.formateur } : g]
        : groups().filter(x => x.used && rowsFor(x.ids).some(r => r.date.startsWith(state.month)));
      if (!list.length || !list[0]) return toast('Aucun cours à imprimer ce mois-ci', 'info');
      printHTML(list.map(x => monthDoc(x, ses, settings)).join(''));
    });
  }

  function monthDoc(g, ses, settings) {
    const [y, m] = state.month.split('-').map(Number);
    const rows = rowsFor(g.ids, g.formateur);
    const periods = sessionPeriods(ses);
    const green = !g.formateur && isGreen(g.ids);
    const notes = (settings.note_emploi_temps || 'Pour des raisons organisationnelles, cet emploi du temps peut être modifié.').split('\n').filter(Boolean);
    const wk = weeksOfMonth(y, m - 1);
    return `<div class="od-page tt-doc ${green ? 'green' : ''} ${wk.length > 4 ? 'w5' : ''}">
      ${docHeader(settings)}
      <div class="od-title"><div class="od-title-main">EMPLOIS DU TEMPS ${esc(sessionTitle(ses?.nom))}</div><div class="od-title-sub">${esc((g.label || '').toUpperCase())}</div></div>
      ${wk.map(w => {
        const sat = addDays(w, 5);
        return `<div class="od-week"><div class="od-weekbar">SEMAINE DU ${ddmm(w)} AU ${ddmm(sat)}/${sat.getFullYear()}</div>
          <table class="od-tt"><thead><tr>${JOURS.map(j => `<th>${DAYS[j].toUpperCase()}</th>`).join('')}</tr></thead><tbody><tr>
          ${JOURS.map(j => {
            const ds = iso(addDays(w, j - 1));
            const list = rows.filter(r => r.date === ds).sort((a, b) => a.heure_debut.localeCompare(b.heure_debut));
            const st = dayStatus(ds, feries, periods, state.site);
            if (st && !list.length) { const t = PERIOD_TONES[st.tone]; return `<td class="st" style="background:${t.bg};color:${t.fg}">${esc(st.label).replace(/\n/g, '<br>')}</td>`; }
            if (!list.length) return '<td class="off"></td>';
            return `<td class="${list.length > 1 ? 'multi' : ''}">${list.map(r => `<div class="od-c"><div class="od-mod">${esc(r.module)}</div><div class="od-h"><span>${hh(r.heure_debut)}-${hh(r.heure_fin)}</span></div><div class="od-prof">${esc(r.formateur || '')}</div>${g.formateur ? `<div class="od-grp">${esc(sig(idsOf(r)))}</div>` : ''}</div>`).join('')}</td>`;
          }).join('')}</tr></tbody></table></div>`;
      }).join('')}
      <div class="od-nb"><u>N.B</u> :<ul>${notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>
      ${docFooter(sites)}
    </div>`;
  }

  /* ----------------------- Calendrier & jours fériés ----------------------- */
  async function showCalendar() {
    const ses = sessions.find(s => s.id === state.session);
    if (!ses) return toast('Choisissez une session', 'info');
    const settings = await store.settings();
    const has = Object.values(ses.calendrier || {}).some(Boolean);
    const m = modal({
      title: `<i class="fa-solid fa-calendar-days c-primary"></i> Calendrier — ${esc(ses.nom)}`, size: 'lg',
      body: has ? `<div class="cal-preview">${calendarHTML(ses, settings, sites)}</div>` : empty('Le calendrier de cette session n\'est pas encore renseigné.', 'fa-calendar-xmark'),
      footer: `<button class="btn btn-ghost" data-close>Fermer</button>${isSuper() ? '<a class="btn btn-ghost" href="#/parametres?tab=sessions"><i class="fa-solid fa-pen"></i> Modifier dans Paramètres</a>' : ''}${has ? '<button class="btn btn-primary" id="pcal"><i class="fa-solid fa-print"></i> Imprimer</button>' : ''}`,
    });
    m.el.querySelector('#pcal')?.addEventListener('click', () => printHTML(calendarHTML(ses, settings, sites)));
    m.el.querySelectorAll('a[href^="#/"]').forEach(a => a.addEventListener('click', () => m.close()));
  }

  function feriesModal() {
    const canAdd = isSuper() || can('emploi_temps', 'c');
    const year = Number(state.month.slice(0, 4));
    const typeLabel = { ferie: 'Jour férié', evenement: 'Événement', fermeture: 'Fermeture du centre' };
    const m = modal({ title: '<i class="fa-solid fa-umbrella-beach c-accent"></i> Jours fériés & fermetures', size: 'lg', body: '', footer: '<button class="btn btn-ghost" data-close>Fermer</button>' });
    const paint = () => {
      const list = feries.filter(f => Number(f.date.slice(0, 4)) >= year - 1 && Number(f.date.slice(0, 4)) <= year + 1).sort((a, b) => a.date.localeCompare(b.date));
      m.body.innerHTML = `<p class="small muted mb-2">Ces journées apparaissent dans tous les emplois du temps et sont sautées lors des répétitions de cours.${isSuper() ? '' : ' Vous pouvez ajouter des événements ou fermetures pour votre site.'}</p>
        ${canAdd ? `<form id="jf" class="jf-form mb-2">
          <div class="field"><label for="jf-d">Date</label><input class="input" id="jf-d" type="date" name="date" required></div>
          <div class="field"><label for="jf-l">Libellé</label><input class="input" id="jf-l" name="libelle" required maxlength="80" placeholder="Ex. Fête de la République"></div>
          <div class="field"><label for="jf-t">Type</label><select class="select" id="jf-t" name="type">${Object.entries(typeLabel).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
          ${isSuper() ? `<div class="field"><label for="jf-s">Portée</label><select class="select" id="jf-s" name="site"><option value="">Tous les sites</option>${options(sites, '')}</select></div>` : ''}
          <button class="btn btn-primary" type="submit" aria-label="Ajouter"><i class="fa-solid fa-plus"></i> Ajouter</button></form>` : ''}
        <div class="list">${list.map(f => {
          const d = parseDate(f.date); const t = PERIOD_TONES[f.type || 'ferie'];
          const canDel = isSuper() || (f.site_id && f.site_id === me().site_id && can('emploi_temps', 'd'));
          return `<div class="list-item"><span class="kpi-icon" style="background:${t.screen};color:#fff;flex-direction:column;line-height:1"><b>${d.getDate()}</b><span class="tiny">${MONTHS[d.getMonth()].slice(0, 4)}</span></span>
            <span class="grow"><b>${esc(f.libelle)}</b><span>${DAYS[d.getDay()]} ${esc(f.date.split('-').reverse().join('/'))} · ${typeLabel[f.type || 'ferie']} · ${f.site_id ? esc(app.siteName(f.site_id)) : 'Tous les sites'}</span></span>
            ${canDel ? `<button class="icon-btn sm" data-jfdel="${f.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ''}</div>`;
        }).join('') || empty('Aucun jour férié')}</div>`;
      m.body.querySelector('#jf')?.addEventListener('submit', async e => {
        e.preventDefault(); const f = e.currentTarget;
        try {
          const site_id = isSuper() ? (f.site?.value || null) : me().site_id;
          await store.insert('jours_feries', { date: f.date.value, libelle: f.libelle.value.trim(), type: f.type.value, site_id }, `Jour férié ${f.libelle.value}`);
          await load(); paint(); draw(); toast('Ajouté');
        } catch (err) { toast(err.message, 'error'); }
      });
      m.body.querySelectorAll('[data-jfdel]').forEach(b => b.onclick = async () => {
        if (!(await confirmDialog({ title: 'Supprimer cette journée ?', confirmLabel: 'Supprimer' }))) return;
        try { await store.remove('jours_feries', b.dataset.jfdel); await load(); paint(); draw(); toast('Supprimé'); } catch (err) { toast(err.message, 'error'); }
      });
    };
    paint();
  }

  draw();
}
