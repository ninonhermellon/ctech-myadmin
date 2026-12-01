import { store } from '../data/store.js';
import { can, me, isSuper } from '../auth.js';
import { esc, fcfa, num, iso, fdate, normalize, downloadCSV, formData, options, debounce, numberToFrench, sum } from '../utils.js';
import { toast, formModal, confirmDialog, avatar, badge, empty, paginate, pager, printHTML } from '../ui.js';
import { makeCtx, studentBalance, BALANCE_STATES, fullName, studentFees, nextNumber, lockInfo, lockBadge, refundInfo, netMontant } from '../domain.js';
import { MODES_PAIEMENT, TYPES_ENCAISSEMENT } from '../data/catalog.js';
import { qrSVG, recuURL, recuCode } from '../qr.js';
import { dateRangePicker } from '../daterange.js';

export async function render({ el, app, query }) {
  const state = { q: '', type: '', mode: '', page: 1, view: query.vue === 'impayes' ? 'impayes' : 'liste', range: monthRange() };
  let D = await load(app);

  el.innerHTML = `
    <div class="page-head">
      <div><p class="eyebrow">Finances · recettes de scolarité et autres recettes</p><h1>Encaissements</h1></div>
      <div class="page-actions">
        <div class="segmented"><button data-v="liste">Journal</button><button data-v="impayes">Impayés & relances</button></div>
        ${can('encaissements', 'c') ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-plus"></i> Encaisser</button>' : ''}
      </div>
    </div>
    <div id="body"></div>`;

  const body = el.querySelector('#body');

  function drawList() {
    const [from, to] = state.range;
    const q = normalize(state.q);
    let rows = D.payments.filter(p => p.date_paiement >= from && p.date_paiement <= to);
    if (state.type) rows = rows.filter(p => p.type === state.type);
    if (state.mode) rows = rows.filter(p => p.mode === state.mode);
    if (q) rows = rows.filter(p => { const s = D.st[p.student_id]; return normalize(`${p.recu_no} ${s ? fullName(s) + ' ' + s.matricule : ''} ${p.libelle || ''} ${p.reference || ''}`).includes(q); });
    rows.sort((a, b) => (b.date_paiement + b.created_at).localeCompare(a.date_paiement + a.created_at));
    const total = sum(rows, p => p.montant);
    const byMode = Object.keys(MODES_PAIEMENT).map(k => [k, sum(rows.filter(p => p.mode === k), p => p.montant)]).filter(x => x[1]);
    const p = paginate(rows, state.page, 20); state.page = p.page;

    body.innerHTML = `
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${kpi('Total encaissé', fcfa(total), 'fa-sack-dollar', 'success', `${rows.length} opération(s)`)}
        ${kpi('Scolarité', fcfa(sum(rows.filter(x => ['inscription', 'mensualite'].includes(x.type)), x => x.montant)), 'fa-graduation-cap', 'primary', 'inscriptions + mensualités')}
        ${kpi('Mobile Money', fcfa(sum(rows.filter(x => x.mode === 'mtn_momo' || x.mode === 'airtel_money'), x => x.montant)), 'fa-mobile-screen', 'accent', 'MTN + Airtel')}
        ${kpi('Espèces', fcfa(sum(rows.filter(x => x.mode === 'especes'), x => x.montant)), 'fa-money-bill-wave', 'info', 'à remettre en caisse')}
      </div>
      <div class="card solid">
        <div class="filters mb-2">
          <div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Reçu, étudiant, matricule, référence…" value="${esc(state.q)}" aria-label="Rechercher"></div>
          <select class="select" id="f-type" aria-label="Type"><option value="">Tous les types</option>${Object.entries(TYPES_ENCAISSEMENT).map(([k, v]) => `<option value="${k}" ${state.type === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
          <select class="select" id="f-mode" aria-label="Mode"><option value="">Tous les modes</option>${Object.entries(MODES_PAIEMENT).map(([k, v]) => `<option value="${k}" ${state.mode === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
          <span id="drp"></span>
          <button class="btn btn-ghost btn-sm" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button>
        </div>
        ${byMode.length ? `<div class="flex flex-wrap mb-2" style="gap:.4rem">${byMode.map(([k, v]) => `<span class="tag"><i class="fa-solid ${MODES_PAIEMENT[k].icon}"></i>&nbsp;${MODES_PAIEMENT[k].label} : <b>&nbsp;${num(v)}</b></span>`).join('')}</div>` : ''}
        ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Reçu</th><th>Date</th><th>Payeur</th><th>Objet</th>${!app.site && isSuper() ? '<th>Site</th>' : ''}<th>Mode</th><th class="text-right">Montant</th><th></th></tr></thead><tbody>
          ${p.rows.map(x => { const s = D.st[x.student_id]; return `<tr>
            <td data-label="Reçu" class="bold nowrap">${esc(x.recu_no)}</td><td data-label="Date" class="nowrap">${fdate(x.date_paiement)}</td>
            <td class="cell-main">${s ? `<a class="person" href="#/inscription/${s.id}">${avatar(fullName(s), s.photo)}<span><b>${esc(fullName(s))}</b><span>${esc(s.matricule)}</span></span></a>` : `<div class="person">${avatar(x.libelle || 'R')}<span><b>${esc(x.libelle || 'Recette diverse')}</b><span>${esc(x.payeur || '')}</span></span></div>`}</td>
            <td data-label="Objet">${esc(TYPES_ENCAISSEMENT[x.type] || x.type)}${x.mois_index ? ` n°${x.mois_index}` : ''}</td>
            ${!app.site && isSuper() ? `<td data-label="Site" class="nowrap">${esc(app.siteName(x.site_id))}</td>` : ''}
            <td data-label="Mode"><span class="tag"><i class="fa-solid ${MODES_PAIEMENT[x.mode]?.icon || 'fa-money-bill'}"></i>&nbsp;${esc(MODES_PAIEMENT[x.mode]?.label || x.mode)}</span>${x.reference ? `<div class="tiny muted">${esc(x.reference)}</div>` : ''}</td>
            <td data-label="Montant" class="text-right bold c-success nowrap">+ ${num(x.montant)}${x.montant_rembourse ? `<div class="tiny c-danger">remboursé −${num(x.montant_rembourse)}</div>` : ''}</td>
            <td><div class="actions"><button class="icon-btn sm" data-print="${x.id}" title="Reçu" aria-label="Imprimer le reçu"><i class="fa-solid fa-print"></i></button>
              ${refundInfo(x, D.settings).ok && (can('encaissements', 'u') || can('decaissements', 'c')) ? `<button class="icon-btn sm" data-refund="${x.id}" title="Rembourser — ${refundInfo(x, D.settings).label}" aria-label="Rembourser"><i class="fa-solid fa-rotate-left c-accent"></i></button>` : ''}
              ${lockInfo(x).locked ? lockBadge(x) : `<span title="${lockInfo(x).label}" style="display:contents">${can('encaissements', 'u') ? `<button class="icon-btn sm" data-edit="${x.id}" title="Modifier" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ''}
              ${can('encaissements', 'd') ? `<button class="icon-btn sm" data-del="${x.id}" title="Annuler" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ''}</span>`}</div></td></tr>`; }).join('')}
          </tbody></table></div>${pager(p)}` : empty('Aucun encaissement sur cette période', 'fa-wallet')}
      </div>`;
    dateRangePicker(body.querySelector('#drp'), state.range, r => { state.range = r; state.page = 1; drawList(); });
    body.querySelector('#q').addEventListener('input', debounce(e => { state.q = e.target.value; state.page = 1; drawList(); const i = body.querySelector('#q'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 300));
    body.querySelector('#f-type').onchange = e => { state.type = e.target.value; state.page = 1; drawList(); };
    body.querySelector('#f-mode').onchange = e => { state.mode = e.target.value; state.page = 1; drawList(); };
    body.querySelector('#csv').onclick = () => {
      downloadCSV(`encaissements-${state.range[0]}_${state.range[1]}.csv`, rows, [
        { label: 'Reçu', value: 'recu_no' }, { label: 'Date', value: 'date_paiement' }, { label: 'Matricule', value: x => D.st[x.student_id]?.matricule },
        { label: 'Payeur', value: x => D.st[x.student_id] ? fullName(D.st[x.student_id]) : (x.payeur || x.libelle) }, { label: 'Type', value: x => TYPES_ENCAISSEMENT[x.type] },
        { label: 'Mois', value: 'mois_index' }, { label: 'Site', value: x => app.siteName(x.site_id) }, { label: 'Mode', value: x => MODES_PAIEMENT[x.mode]?.label },
        { label: 'Référence', value: 'reference' }, { label: 'Montant', value: 'montant' }, { label: 'Encaissé par', value: 'encaisse_par' },
      ]);
    };
  }

  function drawArrears() {
    const rows = D.students.filter(s => s.statut === 'actif').map(s => ({ s, b: studentBalance(s, D.payments, D.ctx) })).filter(r => r.b.arrears > 0).sort((a, b) => b.b.arrears - a.b.arrears);
    const total = sum(rows, r => r.b.arrears);
    body.innerHTML = `
      <div class="grid grid-3" style="margin-bottom:1.25rem">
        ${kpi('Total des impayés', fcfa(total), 'fa-triangle-exclamation', 'danger', `${rows.length} étudiant(s) concerné(s)`)}
        ${kpi('En retard (≥ 1 mois)', num(rows.filter(r => r.b.state === 'retard').length), 'fa-clock', 'warning', 'à relancer en priorité')}
        ${kpi('Partiels', num(rows.filter(r => r.b.state === 'partiel').length), 'fa-circle-half-stroke', 'info', 'mensualité incomplète')}
      </div>
      <div class="card solid">${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Étudiant</th><th>Filière</th>${!app.site && isSuper() ? '<th>Site</th>' : ''}<th>Mois dus / payés</th><th class="text-right">Impayé</th><th>État</th><th></th></tr></thead><tbody>
        ${rows.map(({ s, b }) => `<tr><td class="cell-main"><a class="person" href="#/inscription/${s.id}">${avatar(fullName(s), s.photo)}<span><b>${esc(fullName(s))}</b><span>${esc(s.matricule)} · ${esc(s.telephone || '')}</span></span></a></td>
          <td data-label="Filière" class="small">${esc(D.ctx.filieres[s.filiere_id]?.nom || '')}</td>
          ${!app.site && isSuper() ? `<td data-label="Site" class="nowrap">${esc(app.siteName(s.site_id))}</td>` : ''}
          <td data-label="Mois">${b.monthsDue} / ${b.monthsPaid}</td><td data-label="Impayé" class="text-right bold c-danger nowrap">${num(b.arrears)} FCFA</td>
          <td data-label="État">${badge(BALANCE_STATES[b.state].label, BALANCE_STATES[b.state].tone)}</td>
          <td><div class="actions">
            ${s.telephone ? `<a class="icon-btn sm" target="_blank" rel="noopener" title="Relancer par WhatsApp" aria-label="WhatsApp" href="https://wa.me/${s.telephone.replace(/\D/g, '')}?text=${encodeURIComponent(`Bonjour ${s.prenom}, l'Institut C-Tech vous rappelle qu'un montant de ${num(b.arrears)} FCFA reste dû sur votre scolarité (${D.ctx.filieres[s.filiere_id]?.nom}). Merci de régulariser au plus vite. Cordialement.`)}"><i class="fa-brands fa-whatsapp c-success"></i></a>` : ''}
            ${s.telephone ? `<a class="icon-btn sm" href="tel:${esc(s.telephone)}" title="Appeler" aria-label="Appeler"><i class="fa-solid fa-phone"></i></a>` : ''}
            ${can('encaissements', 'c') ? `<button class="btn btn-sm btn-soft" data-pay="${s.id}">Encaisser</button>` : ''}</div></td></tr>`).join('')}
        </tbody></table></div>` : empty('Aucun impayé, bravo ! 🎉', 'fa-face-smile')}</div>`;
  }

  const draw = () => {
    el.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('active', b.dataset.v === state.view));
    state.view === 'liste' ? drawList() : drawArrears();
  };
  draw();
  const reload = async () => { D = await load(app); draw(); };

  el.addEventListener('click', async e => {
    const v = e.target.closest('[data-v]'); if (v) { state.view = v.dataset.v; draw(); }
    if (e.target.closest('[data-page]')) { state.page = Number(e.target.closest('[data-page]').dataset.page); drawList(); }
    const rf = e.target.closest('[data-refund]');
    if (rf) refundForm(D.payments.find(x => x.id === rf.dataset.refund), D, reload);
    const pr = e.target.closest('[data-print]');
    if (pr) { const p = D.payments.find(x => x.id === pr.dataset.print); printHTML(await receiptHTML(p, D.st[p.student_id], D.ctx, D.payments)); }
    const ed = e.target.closest('[data-edit]');
    if (ed) openPaymentForm({ payment: D.payments.find(x => x.id === ed.dataset.edit), onDone: reload });
    const pay = e.target.closest('[data-pay]');
    if (pay) openPaymentForm({ student: D.st[pay.dataset.pay], onDone: reload });
    const del = e.target.closest('[data-del]');
    if (del) {
      const p = D.payments.find(x => x.id === del.dataset.del);
      if (await confirmDialog({ title: 'Supprimer cet encaissement ?', message: `Reçu <b>${esc(p.recu_no)}</b> — ${fcfa(p.montant)}.<br>Cette action est irréversible.`, confirmLabel: 'Supprimer' })) {
        await store.remove('payments', p.id, `Reçu ${p.recu_no} (${num(p.montant)} FCFA)`, p.site_id); toast('Encaissement supprimé'); reload();
      }
    }
  });
  el.querySelector('#add')?.addEventListener('click', () => openPaymentForm({ onDone: reload }));
  if (query.nouveau && can('encaissements', 'c')) { history.replaceState(null, '', '#/finances/encaissements'); openPaymentForm({ onDone: reload }); }
}

async function load(app) {
  const [sites, secteurs, filieres, sessions, students, payments] = await store.many('sites', 'secteurs', 'filieres', 'sessions', 'students', 'payments');
  const settings = await store.settings();
  return { students: app.bySite(students), st: Object.fromEntries(students.map(s => [s.id, s])), payments: app.bySite(payments), allPayments: payments, ctx: makeCtx({ sites, secteurs, filieres, sessions }), sites, settings };
}

function monthRange() { const d = new Date(); return [iso(new Date(d.getFullYear(), d.getMonth(), 1)), iso(d)]; }

function kpi(label, value, icon, tone, foot) {
  return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value" style="font-size:1.45rem">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
}

/* ============ Formulaire d'encaissement (réutilisable) ============ */
export async function openPaymentForm({ student = null, payment = null, preset = null, onDone } = {}) {
  const app = window.ctechApp;
  const D = await load(app);
  const isNew = !payment;
  const p = payment || { type: preset || 'mensualite', mode: 'especes', date_paiement: iso(), student_id: student?.id || '' };
  const u = me();
  const studs = D.students.filter(s => s.statut !== 'abandon' || s.id === p.student_id).sort((a, b) => fullName(a).localeCompare(fullName(b)));
  const sites = isSuper() ? D.sites : D.sites.filter(s => s.id === u.site_id);

  formModal({
    title: isNew ? '<i class="fa-solid fa-circle-arrow-down c-success"></i> Nouvel encaissement' : `Modifier le reçu ${esc(p.recu_no)}`,
    submitLabel: isNew ? 'Encaisser' : 'Enregistrer',
    body: `<div class="form-grid">
      <div class="field full"><label>Type de recette *</label><select class="select" name="type" id="type" required>${Object.entries(TYPES_ENCAISSEMENT).map(([k, v]) => `<option value="${k}" ${p.type === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <div class="field full" id="stud-field"><label>Étudiant *</label>
        <input class="input mb-1" id="stud-search" type="search" placeholder="Filtrer par nom ou matricule…" ${student ? 'hidden' : ''}>
        <select class="select" name="student_id" id="student" size="${student ? 1 : 5}" style="${student ? '' : 'min-height:9rem'}">${options(studs, p.student_id, { label: s => `${fullName(s)} — ${s.matricule}`, empty: '— Sélectionner —' })}</select></div>
      <div class="full" id="situation"></div>
      <div class="field hidden" id="libelle-field"><label>Libellé *</label><input class="input" name="libelle" value="${esc(p.libelle || '')}" placeholder="Ex. location de salle"></div>
      <div class="field hidden" id="payeur-field"><label>Payeur</label><input class="input" name="payeur" value="${esc(p.payeur || '')}"></div>
      <div class="field hidden" id="site-field"><label>Site *</label><select class="select" name="site_id">${options(sites, p.site_id || app.site || u.site_id || sites[0]?.id)}</select></div>
      <div class="field" id="mois-field"><label>Mois n°</label><input class="input" type="number" min="1" max="12" name="mois_index" id="mois" value="${p.mois_index ?? ''}"></div>
      <div class="field"><label>Montant (FCFA) *</label><input class="input" type="number" min="1" step="1" name="montant" id="montant" required value="${p.montant ?? ''}" style="font-weight:700;font-size:1.05rem"></div>
      <div class="field"><label>Mode de paiement *</label><select class="select" name="mode" id="mode">${Object.entries(MODES_PAIEMENT).map(([k, v]) => `<option value="${k}" ${p.mode === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select></div>
      <div class="field"><label>Référence transaction</label><input class="input" name="reference" value="${esc(p.reference || '')}" placeholder="ID MoMo / Airtel, n° chèque…"></div>
      <div class="field"><label>Date *</label><input class="input" type="date" name="date_paiement" required value="${esc(p.date_paiement)}" max="${iso()}"></div>
      <div class="field" id="nb-field"><label>Nombre de mois</label><input class="input" type="number" min="1" max="10" id="nb" value="1"><span class="hint">Génère un reçu par mois</span></div>
    </div>`,
    onMount(form) {
      const type = form.querySelector('#type'), sel = form.querySelector('#student'), mt = form.querySelector('#montant'), mois = form.querySelector('#mois');
      if (!isNew) form.querySelector('#nb-field').classList.add('hidden');
      const search = form.querySelector('#stud-search');
      search.addEventListener('input', () => {
        const q = normalize(search.value);
        sel.innerHTML = options(studs.filter(s => normalize(fullName(s) + ' ' + s.matricule).includes(q)), sel.value, { label: s => `${fullName(s)} — ${s.matricule}`, empty: '— Sélectionner —' });
      });
      const sync = () => {
        const withStudent = ['inscription', 'mensualite', 'examen', 'diplome', 'tenue', 'polo'].includes(type.value);
        form.querySelector('#stud-field').classList.toggle('hidden', !withStudent);
        sel.required = withStudent;
        ['#libelle-field', '#payeur-field', '#site-field'].forEach(f => form.querySelector(f).classList.toggle('hidden', withStudent));
        form.querySelector('[name=libelle]').required = !withStudent;
        form.querySelector('#mois-field').classList.toggle('hidden', type.value !== 'mensualite');
        form.querySelector('#nb-field').classList.toggle('hidden', type.value !== 'mensualite' || !isNew);
        const s = D.st[sel.value];
        const box = form.querySelector('#situation');
        if (s && withStudent) {
          const b = studentBalance(s, D.allPayments, D.ctx);
          const f = studentFees(s, D.ctx);
          box.innerHTML = `<div class="price-row"><div class="price-pill"><span>Inscription</span><b>${fcfa(f.ins)}</b></div><div class="price-pill"><span>Mensualité</span><b>${fcfa(f.men)}</b></div>
            <div class="price-pill"><span>Payé</span><b class="c-success">${fcfa(b.paid)}</b></div><div class="price-pill"><span>Impayé à ce jour</span><b class="${b.arrears ? 'c-danger' : ''}">${fcfa(b.arrears)}</b></div></div>`;
          if (isNew) {
            if (type.value === 'inscription') mt.value = f.ins;
            if (type.value === 'mensualite') { mt.value = f.men; mois.value = b.nextMonth; }
            if (type.value === 'polo') mt.value = D.settings?.frais_polo || 5000;
          }
        } else box.innerHTML = '';
      };
      type.onchange = sync; sel.onchange = sync; sync();
    },
    async onSubmit(form) {
      const v = formData(form);
      const nb = Number(form.querySelector('#nb')?.value || 1);
      const s = D.st[v.student_id];
      if (s) { v.site_id = s.site_id; v.libelle = null; v.payeur = null; } else v.student_id = null;
      if (v.type !== 'mensualite') v.mois_index = null;
      if (!v.site_id) throw new Error('Site requis');
      if (isNew) {
        const created = [];
        const count = v.type === 'mensualite' ? Math.max(1, nb) : 1;
        for (let i = 0; i < count; i++) {
          const recu_no = nextNumber([...D.allPayments, ...created], 'recu_no', 'R');
          created.push(await store.insert('payments', { ...v, mois_index: v.mois_index ? v.mois_index + i : null, recu_no, encaisse_par: me().nom_complet },
            `Reçu ${recu_no} — ${num(v.montant)} FCFA${s ? ' — ' + fullName(s) : ''}`));
        }
        toast(`${created.length} encaissement(s) enregistré(s) — ${fcfa(v.montant * created.length)}`);
        await onDone?.();
        if (await confirmDialog({ title: 'Encaissement réussi', message: `Imprimer le${created.length > 1 ? 's' : ''} reçu${created.length > 1 ? 's' : ''} ?`, confirmLabel: 'Imprimer', cancelLabel: 'Fermer', tone: 'success', icon: 'fa-check' })) {
          const html = (await Promise.all(created.map(c => receiptHTML(c, s, D.ctx, [...D.allPayments, ...created])))).join('<div style="height:8mm"></div>');
          printHTML(html);
        }
      } else {
        await store.update('payments', p.id, v, `Reçu ${p.recu_no}`);
        toast('Encaissement modifié'); await onDone?.();
      }
    },
  });
}

/* ============ Reçu imprimable ============ */
export async function receiptHTML(p, s, ctx, allPayments = []) {
  const settings = await store.settings();
  const site = ctx.sites[p.site_id];
  const fil = s && ctx.filieres[s.filiere_id];
  const b = s ? studentBalance(s, allPayments.length ? allPayments : (await store.all('payments')), ctx) : null;
  const objet = (TYPES_ENCAISSEMENT[p.type] || p.type) + (p.mois_index ? ` — mois n°${p.mois_index}` : '') + (p.libelle && !s ? ` — ${p.libelle}` : '');
  const copy = label => `<div class="receipt doc">
    <div class="r-head"><img src="assets/img/logo.png" alt=""><div style="flex:1"><b style="font-size:1.2rem;color:#1e4fa1">INSTITUT C-TECH</b><div style="font-size:.75rem;color:#555">Institut Congo Technologie · Agrément ${esc(settings.agrement || '')}<br>${esc(site?.nom || '')} — ${esc(site?.adresse || '')} · ${esc(site?.telephone || '')}</div></div>
      <div style="text-align:right"><b>REÇU N° ${esc(p.recu_no)}</b><div style="font-size:.75rem;color:#555">${fdate(p.date_paiement, { day: '2-digit', month: 'long', year: 'numeric' })}</div><div style="font-size:.65rem;color:#999;text-transform:uppercase">${label}</div></div></div>
    <table>
      <tr><td style="width:38%;color:#555">Reçu de</td><td><b>${esc(s ? fullName(s) : (p.payeur || '—'))}</b>${s ? ` — ${esc(s.matricule)}` : ''}</td></tr>
      ${fil ? `<tr><td style="color:#555">Filière</td><td>${esc(fil.nom)} (${s.duree_mois} mois)</td></tr>` : ''}
      <tr><td style="color:#555">Objet</td><td>${esc(objet)}</td></tr>
      <tr><td style="color:#555">Mode de paiement</td><td>${esc(MODES_PAIEMENT[p.mode]?.label || p.mode)}${p.reference ? ` — Réf. ${esc(p.reference)}` : ''}</td></tr>
      <tr><td style="color:#555">Somme en lettres</td><td style="font-style:italic">${esc(numberToFrench(p.montant))} francs CFA</td></tr>
      ${p.montant_rembourse ? `<tr><td style="color:#555">Remboursé</td><td style="color:#c00000"><b>− ${num(p.montant_rembourse)} FCFA</b> (voir bon de remboursement)</td></tr>` : ''}
      ${b ? `<tr><td style="color:#555">Situation après paiement</td><td>Payé ${num(b.paid)} / ${num(b.total)} FCFA · Reste ${num(b.remaining)} FCFA</td></tr>` : ''}
    </table>
    <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:1rem">
      <div><div style="font-size:.75rem;color:#555">MONTANT</div><div class="amount">${num(p.montant)} FCFA</div></div>
      <div style="text-align:center;font-size:.8rem">Le caissier<br><br><b>${esc(p.encaisse_par || '')}</b></div>
      ${p.id && p.recu_no ? `<div style="text-align:center;width:24mm"><div style="width:22mm;height:22mm;margin:0 auto">${qrSVG(recuURL(p), { margin: 0 })}</div><div style="font-size:.55rem;color:#777;line-height:1.2;margin-top:1mm">Authenticité : scannez<br>code ${recuCode(p)}</div></div>` : ''}</div>
    <p style="font-size:.65rem;color:#888;margin-top:.75rem;text-align:center">Les frais versés ne sont ni remboursables ni transférables. Merci de votre confiance.</p></div>`;
  return `<div style="display:flex;flex-direction:column;gap:6mm">${copy('Exemplaire étudiant')}<div style="border-top:1px dashed #999"></div>${copy('Souche administration')}</div>`;
}

/* ============ Remboursement d'un encaissement (au plus 72 h après) ============ */
export function refundForm(p, D, onDone) {
  const info = refundInfo(p, D.settings);
  if (!info.ok) return toast(info.label, 'error');
  const s = D.st[p.student_id];
  const payeur = s ? fullName(s) : (p.payeur || '');
  formModal({
    title: `<i class="fa-solid fa-rotate-left c-accent"></i> Rembourser le reçu ${esc(p.recu_no)}`,
    submitLabel: 'Enregistrer le remboursement',
    body: `<div class="list-item mb-2" style="background:var(--warning-100);border-color:transparent"><i class="fa-solid fa-circle-info c-warning"></i>
        <span class="grow small">Le remboursement est enregistré comme un <b>décaissement</b> lié à cet encaissement (l'encaissement d'origine reste dans le journal). ${esc(info.label)}.</span></div>
      <div class="price-row mb-2"><div class="price-pill"><span>Encaissé le ${fdate(p.date_paiement)}</span><b>${fcfa(p.montant)}</b></div>
        <div class="price-pill"><span>Déjà remboursé</span><b>${fcfa(p.montant_rembourse || 0)}</b></div>
        <div class="price-pill" style="border-color:var(--accent)"><span>Remboursable</span><b class="c-accent">${fcfa(info.reste)}</b></div></div>
      <div class="form-grid">
        <div class="field"><label for="rb-m">Montant à rembourser (FCFA) *</label><input class="input" type="number" id="rb-m" name="montant" required min="1" max="${info.reste}" value="${info.reste}" style="font-weight:700"></div>
        <div class="field"><label for="rb-d">Date *</label><input class="input" type="date" id="rb-d" name="date_depense" required value="${iso()}" max="${iso()}"></div>
        <div class="field"><label for="rb-mode">Mode de remboursement</label><select class="select" id="rb-mode" name="mode">${Object.entries(MODES_PAIEMENT).map(([k, v]) => `<option value="${k}" ${p.mode === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select></div>
        <div class="field"><label for="rb-b">Bénéficiaire</label><input class="input" id="rb-b" name="beneficiaire" value="${esc(payeur)}"></div>
        <div class="field full"><label for="rb-motif">Motif du remboursement *</label><textarea class="textarea" id="rb-motif" name="motif" required rows="2" placeholder="Ex. erreur de montant, désistement avant le début des cours, double paiement…"></textarea></div>
      </div>`,
    async onSubmit(fm) {
      const montant = Number(fm.montant.value);
      if (!(montant > 0) || montant > info.reste) throw new Error(`Le montant doit être compris entre 1 et ${num(info.reste)} FCFA.`);
      const motif = fm.motif.value.trim(); if (!motif) throw new Error('Le motif est obligatoire.');
      const all = await store.all('expenses', { force: true });
      const exp = await store.insert('expenses', {
        piece_no: nextNumber(all, 'piece_no', 'D'), site_id: p.site_id, payment_id: p.id, categorie: 'remboursement',
        libelle: `Remboursement du reçu ${p.recu_no}${payeur ? ' — ' + payeur : ''}`, montant, motif,
        beneficiaire: fm.beneficiaire.value.trim() || null, mode: fm.mode.value, date_depense: fm.date_depense.value, saisi_par: me().nom_complet,
      }, `Remboursement ${p.recu_no} (${num(montant)} FCFA)`);
      store.invalidate('payments');
      toast(`Remboursement enregistré — ${fcfa(montant)}`);
      await onDone?.();
      if (await confirmDialog({ title: 'Remboursement enregistré', message: 'Imprimer le bon de remboursement à faire signer ?', confirmLabel: 'Imprimer', cancelLabel: 'Fermer', tone: 'success', icon: 'fa-print' })) {
        const settings = await store.settings(); const site = D.ctx.sites[p.site_id];
        printHTML(`<div class="receipt doc"><div class="r-head"><img src="assets/img/logo.png" alt=""><div style="flex:1"><b style="font-size:1.2rem;color:#1e4fa1">INSTITUT C-TECH</b><div style="font-size:.75rem;color:#555">${esc(site?.nom || '')} — ${esc(site?.ville || '')} · Agrément ${esc(settings.agrement || '')}</div></div>
          <div style="text-align:right"><b>BON DE REMBOURSEMENT</b><br><b>N° ${esc(exp.piece_no)}</b><div style="font-size:.75rem">${fdate(exp.date_depense, { day: '2-digit', month: 'long', year: 'numeric' })}</div></div></div>
          <table><tr><td style="width:38%;color:#555">Reçu d'origine</td><td><b>${esc(p.recu_no)}</b> du ${fdate(p.date_paiement)} — ${fcfa(p.montant)}</td></tr>
          <tr><td style="color:#555">Bénéficiaire</td><td><b>${esc(exp.beneficiaire || payeur)}</b>${s ? ` — ${esc(s.matricule)}` : ''}</td></tr>
          <tr><td style="color:#555">Motif</td><td>${esc(motif)}</td></tr><tr><td style="color:#555">Mode</td><td>${esc(MODES_PAIEMENT[exp.mode]?.label || exp.mode)}</td></tr>
          <tr><td style="color:#555">Somme en lettres</td><td style="font-style:italic">${esc(numberToFrench(montant))} francs CFA</td></tr></table>
          <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:1.2rem"><div class="amount">${num(montant)} FCFA</div>
          <div style="display:flex;gap:3rem;font-size:.8rem;text-align:center"><div>Le bénéficiaire<br><br><br>&nbsp;</div><div>Le caissier<br><br><b>${esc(me().nom_complet)}</b></div></div></div></div>`, { title: `Bon de remboursement ${exp.piece_no}` });
      }
    },
  });
}
