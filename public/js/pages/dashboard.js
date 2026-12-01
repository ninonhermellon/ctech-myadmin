import { store } from '../data/store.js';
import { can, me, isSuper } from '../auth.js';
import { esc, fcfa, num, iso, fdate, MONTHS_SHORT, sum, groupBy, parseDate, compact } from '../utils.js';
import { donut, legend, lineChart, barChart, barList, bindTips } from '../charts.js';
import { avatar, badge, empty } from '../ui.js';
import { makeCtx, studentBalance, BALANCE_STATES, fullName, partDG } from '../domain.js';
import { TYPES_EVALUATION } from '../data/catalog.js';

const PERIODS = { jour: "Aujourd'hui", semaine: 'Cette semaine', mois: 'Ce mois', annee: 'Cette année' };
export function periodRange(p, now = new Date()) {
  const s = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (p === 'semaine') s.setDate(s.getDate() - ((s.getDay() + 6) % 7));
  if (p === 'mois') s.setDate(1);
  if (p === 'annee') { s.setMonth(0, 1); }
  return [iso(s), iso(now)];
}

export async function render({ el, app }) {
  let period = localStorage.getItem('ctech.period') || 'mois';
  const [sites, secteurs, filieres, sessions, studentsAll, paymentsAll, expensesAll, evaluationsAll] =
    await store.many('sites', 'secteurs', 'filieres', 'sessions', 'students', 'payments', 'expenses', 'evaluations');
  const students = app.bySite(studentsAll), payments = app.bySite(paymentsAll), expenses = app.bySite(expensesAll), evaluations = app.bySite(evaluationsAll);
  const ctx = makeCtx({ sites, secteurs, filieres, sessions });
  const u = me();
  const showFin = can('encaissements', 'r') || can('solde', 'r');

  function draw() {
    const [from, to] = periodRange(period);
    const inRange = d => d >= from && d <= to;
    const actifs = students.filter(s => s.statut === 'actif');
    const newIns = students.filter(s => inRange(s.date_inscription));
    const inc = payments.filter(p => inRange(p.date_paiement));
    const out = expenses.filter(e => inRange(e.date_depense));
    const incT = sum(inc, p => p.montant), outT = sum(out, e => e.montant), dgT = sum(inc, p => partDG(p));

    // 12 derniers mois
    const now = new Date();
    const months = Array.from({ length: 12 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - 11 + i, 1));
    const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const incBy = groupBy(payments, p => p.date_paiement.slice(0, 7));
    const outBy = groupBy(expenses, e => e.date_depense.slice(0, 7));
    const incSeries = months.map(m => sum(incBy[key(m)] || [], p => p.montant));
    const outSeries = months.map(m => sum(outBy[key(m)] || [], e => e.montant));

    // Répartition par secteur
    const bySec = secteurs.sort((a, b) => a.ordre - b.ordre).map(s => ({
      label: s.nom.replace('Secteur ', ''), color: s.couleur,
      value: actifs.filter(st => ctx.filieres[st.filiere_id]?.secteur_id === s.id).length,
    }));

    // Situation financière des étudiants actifs
    const balances = actifs.map(st => ({ st, b: studentBalance(st, payments, ctx) }));
    const states = Object.entries(BALANCE_STATES).map(([k, v]) => {
      const list = balances.filter(x => x.b.state === k);
      return { label: v.label, color: v.color, value: list.length, max: Math.max(1, balances.length), right: `${list.length} étudiant(s) │ ${k === 'retard' || k === 'partiel' ? fcfa(sum(list, x => x.b.arrears)) + ' dus' : fcfa(sum(list, x => x.b.paid))}` };
    });
    const late = balances.filter(x => x.b.arrears > 0).sort((a, b) => b.b.arrears - a.b.arrears).slice(0, 5);

    // Effectifs par site
    const siteList = app.site ? sites.filter(s => s.id === app.site) : (isSuper() ? sites : sites.filter(s => s.id === u.site_id));
    const upcoming = evaluations.filter(e => e.date >= iso()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
    const recent = [...payments].sort((a, b) => (b.date_paiement + b.created_at).localeCompare(a.date_paiement + a.created_at)).slice(0, 6);
    const stById = Object.fromEntries(studentsAll.map(s => [s.id, s]));
    const firstName = (u.nom_complet || '').split(' ')[0];
    const scopeLabel = app.site ? app.siteName(app.site) : isSuper() ? 'tous les sites' : app.siteName(u.site_id);

    el.innerHTML = `
    <div class="page-head">
      <div><p class="eyebrow">Pilotez et suivez votre centre — ${esc(scopeLabel)}</p><h1>Tableau de bord</h1></div>
      <div class="segmented" role="tablist">${Object.entries(PERIODS).map(([k, v]) => `<button data-p="${k}" class="${k === period ? 'active' : ''}" role="tab" aria-selected="${k === period}">${v}</button>`).join('')}</div>
    </div>

    <div class="grid" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr);margin-bottom:1.25rem" id="hero-row">
      <div class="hero" style="--hero-img:url('${new URL('assets/img/ceremonie-3.jpg', location.href).href}')">
        <span class="tag"><i class="fa-solid fa-sparkles fa-star"></i> ${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
        <h2>Bonjour ${esc(firstName)}, prêt(e) à former les professionnels de demain ?</h2>
        <p>${num(actifs.length)} étudiants actifs · ${num(newIns.length)} inscription(s) ${PERIODS[period].toLowerCase()} · ${siteList.length} site(s)</p>
        ${can('inscriptions', 'c') ? '<a class="btn btn-accent" href="#/inscription?nouveau=1"><i class="fa-solid fa-user-plus"></i> Nouvelle inscription</a>' : ''}
      </div>
      <div class="card" style="display:flex;flex-direction:column">
        <div class="card-head"><h3>Raccourcis</h3></div>
        <div class="list" style="flex:1">
          ${can('encaissements', 'c') ? '<a class="list-item" href="#/finances/encaissements?nouveau=1"><span class="kpi-icon tone-success"><i class="fa-solid fa-circle-arrow-down"></i></span><span class="grow"><b>Encaisser un paiement</b><span>Inscription, mensualité, frais…</span></span><i class="fa-solid fa-chevron-right muted"></i></a>' : ''}
          ${can('evaluations', 'r') ? '<a class="list-item" href="#/scolarite/evaluations"><span class="kpi-icon tone-violet"><i class="fa-solid fa-file-pen"></i></span><span class="grow"><b>Devoirs & examens</b><span>Saisir les notes</span></span><i class="fa-solid fa-chevron-right muted"></i></a>' : ''}
          ${can('emploi_temps', 'r') ? '<a class="list-item" href="#/scolarite/emploi-du-temps"><span class="kpi-icon tone-info"><i class="fa-solid fa-calendar-week"></i></span><span class="grow"><b>Emploi du temps</b><span>Planning de la semaine</span></span><i class="fa-solid fa-chevron-right muted"></i></a>' : ''}
        </div>
      </div>
    </div>

    <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
      ${kpi('Étudiants actifs', num(actifs.length), 'fa-user-graduate', 'primary', `${num(students.length)} au total`)}
      ${kpi('Inscriptions', num(newIns.length), 'fa-user-plus', 'accent', PERIODS[period])}
      ${showFin ? kpi('Encaissements', compactMoney(incT), 'fa-circle-arrow-down', 'success', `${inc.length} opération(s)`) : kpi('Diplômés', num(students.filter(s => s.statut === 'diplome').length), 'fa-graduation-cap', 'success', 'depuis l\'ouverture')}
      ${can('decaissements', 'r') ? kpi('Solde caisse principale', compactMoney(incT - dgT - outT), 'fa-scale-balanced', incT - dgT - outT >= 0 ? 'info' : 'danger', `Fonds DG : ${fcfa(dgT)} · Décaissements : ${fcfa(outT)}`) : kpi('Évaluations à venir', num(upcoming.length), 'fa-file-pen', 'info', 'devoirs, examens, exposés')}
    </div>

    <div class="grid grid-3" style="margin-bottom:1.25rem">
      ${showFin ? `<div class="card span-2">
        <div class="card-head"><div><h3>Encaissements vs Décaissements</h3><p class="sub">12 derniers mois</p></div>
          ${legend([{ label: 'Encaissements', color: 'var(--primary)' }, ...(can('decaissements', 'r') ? [{ label: 'Décaissements', color: 'var(--accent)' }] : [])])}</div>
        ${lineChart(months.map(m => MONTHS_SHORT[m.getMonth()]), [{ label: 'Encaissements', color: '#1e4fa1', values: incSeries }, ...(can('decaissements', 'r') ? [{ label: 'Décaissements', color: '#f47a20', values: outSeries }] : [])])}
      </div>` : `<div class="card span-2"><div class="card-head"><h3>Prochaines évaluations</h3></div>${upcomingList(upcoming, ctx, app)}</div>`}
      <div class="card">
        <div class="card-head"><div><h3>Étudiants par secteur</h3><p class="sub">Étudiants actifs</p></div>${can('filieres', 'r') ? '<a class="icon-btn sm" href="#/scolarite/filieres" aria-label="Voir les filières"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>' : ''}</div>
        ${donut(bySec, { center: num(actifs.length), sub: 'actifs' })}
        <div class="mt-2">${legend(bySec.map(s => ({ ...s, value: s.value })))}</div>
      </div>
    </div>

    <div class="grid grid-3" style="margin-bottom:1.25rem">
      ${showFin ? `<div class="card span-2">
        <div class="card-head"><div><h3>Situation des paiements</h3><p class="sub">Scolarité des étudiants actifs</p></div><a class="icon-btn sm" href="#/finances/encaissements?vue=impayes" aria-label="Voir les impayés"><i class="fa-solid fa-sliders"></i></a></div>
        ${barList(states)}
      </div>` : ''}
      <div class="card ${showFin ? '' : 'span-3'}">
        <div class="card-head"><div><h3>Effectifs par site</h3><p class="sub">Actifs / total</p></div></div>
        <div class="list">${siteList.map(s => {
          const all = students.filter(x => x.site_id === s.id); const a = all.filter(x => x.statut === 'actif').length;
          return `<div class="list-item"><span class="kpi-icon tone-${s.ville === 'Brazzaville' ? 'primary' : 'accent'}"><i class="fa-solid fa-building"></i></span>
            <span class="grow"><b>${esc(s.nom)}</b><span>${esc(s.ville)}</span><div class="progress mt-1"><span style="width:${all.length ? a / all.length * 100 : 0}%"></span></div></span><b>${a}<span class="muted small">/${all.length}</span></b></div>`;
        }).join('') || empty('Aucun site')}</div>
      </div>
    </div>

    <div class="grid grid-3">
      ${showFin ? `<div class="card">
        <div class="card-head"><h3>Derniers encaissements</h3><a class="small" href="#/finances/encaissements">Tout voir <i class="fa-solid fa-chevron-right"></i></a></div>
        <div class="list">${recent.map(p => { const s = stById[p.student_id]; return `<div class="list-item">${avatar(fullName(s) || p.libelle || 'Recette', s?.photo)}<span class="grow"><b class="truncate">${esc(s ? fullName(s) : p.libelle || 'Recette diverse')}</b><span>${esc(p.type === 'mensualite' ? 'Mensualité ' + (p.mois_index || '') : p.type)} · ${fdate(p.date_paiement)}</span></span><b class="c-success nowrap">+${num(p.montant)}</b></div>`; }).join('') || empty('Aucun encaissement')}</div>
      </div>
      <div class="card">
        <div class="card-head"><h3>Retards de paiement</h3>${badge(balances.filter(x => x.b.state === 'retard').length + ' en retard', 'danger', true)}</div>
        <div class="list">${late.map(({ st, b }) => `<a class="list-item" href="#/inscription/${st.id}">${avatar(fullName(st), st.photo)}<span class="grow"><b class="truncate">${esc(fullName(st))}</b><span>${esc(ctx.filieres[st.filiere_id]?.nom || '')}</span></span><b class="c-danger nowrap">${num(b.arrears)}</b></a>`).join('') || empty('Aucun retard 🎉', 'fa-face-smile')}</div>
      </div>` : ''}
      <div class="card ${showFin ? '' : 'span-3'}">
        <div class="card-head"><h3>Prochaines évaluations</h3>${can('evaluations', 'r') ? '<a class="small" href="#/scolarite/evaluations">Tout voir <i class="fa-solid fa-chevron-right"></i></a>' : ''}</div>
        ${upcomingList(upcoming, ctx, app)}
      </div>
    </div>`;

    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { period = b.dataset.p; localStorage.setItem('ctech.period', period); draw(); });
    bindTips(el);
    // Sur petit écran le hero passe en une colonne
    const hr = el.querySelector('#hero-row'); if (innerWidth < 900) hr.style.gridTemplateColumns = '1fr';
  }
  draw();
}

function compactMoney(n) { return Math.abs(n) >= 1e6 ? `${compact(n)} <small class="muted" style="font-size:.9rem">FCFA</small>` : `${num(n)} <small class="muted" style="font-size:.9rem">FCFA</small>`; }

function kpi(label, value, icon, tone, foot) {
  return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div>
    <div class="kpi-value">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
}

function upcomingList(list, ctx, app) {
  if (!list.length) return empty('Aucune évaluation planifiée', 'fa-calendar-check');
  return `<div class="list">${list.map(e => {
    const t = TYPES_EVALUATION[e.type]; const d = parseDate(e.date);
    return `<div class="list-item"><span class="kpi-icon tone-${t.tone}" style="flex-direction:column;line-height:1;gap:0"><b style="font-size:1rem">${d.getDate()}</b><span class="tiny">${MONTHS_SHORT[d.getMonth()]}</span></span>
      <span class="grow"><b class="truncate">${esc(e.titre)} — ${esc(e.module)}</b><span class="truncate">${esc(ctx.filieres[e.filiere_id]?.nom || '')} · ${esc(app.siteName(e.site_id))}</span></span>${badge(t.label.replace('Examen de ', 'Exam. '), t.tone, true)}</div>`;
  }).join('')}</div>`;
}
