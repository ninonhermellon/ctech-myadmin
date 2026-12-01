// Mode affichage Smart TV : plein écran, rotation automatique, navigable à la télécommande
import { store } from '../data/store.js';
import { can } from '../auth.js';
import { esc, num, iso, fdate, sum, parseDate } from '../utils.js';
import { TYPES_EVALUATION } from '../data/catalog.js';

const PHOTOS = [
  ['assets/img/ceremonie-1.jpg', 'Cérémonie de remise des diplômes — nos lauréats'],
  ['assets/img/ceremonie-2.jpg', 'Fiers de nos diplômés · Institut C-Tech'],
  ['assets/img/ceremonie-3.jpg', 'Former aujourd\'hui les professionnels de demain'],
  ['assets/img/ceremonie-4.jpg', 'Une promotion qui fait la fierté du Congo'],
  ['assets/img/ceremonie-5.jpg', 'Brazzaville · Pointe-Noire — rejoignez-nous !'],
];

export async function render({ el, app }) {
  const [settings, sites, filieres, secteurs, studentsAll, evaluationsAll, diplomasAll] = await Promise.all([
    store.settings(), ...['sites', 'filieres', 'secteurs', 'students', 'evaluations', 'diplomas'].map(t => store.all(t))]);
  const students = app.bySite(studentsAll), evaluations = app.bySite(evaluationsAll), diplomas = app.bySite(diplomasAll);
  const F = Object.fromEntries(filieres.map(f => [f.id, f]));
  const upcoming = evaluations.filter(e => e.date >= iso()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
  const scope = app.site ? app.siteName(app.site) : (store.user.site_id && store.user.role !== 'super_admin' ? app.siteName(store.user.site_id) : `${sites.length} sites · Brazzaville & Pointe-Noire`);

  el.innerHTML = `<div class="tv" tabindex="-1">
    <a class="btn btn-sm tv-exit" style="background:#fff;color:#111" href="#/tableau-de-bord"><i class="fa-solid fa-xmark"></i> Quitter</a>
    <header class="tv-head"><img src="assets/img/logo.png" alt=""><div><h1>INSTITUT C-TECH</h1><p style="opacity:.75;font-size:1.1vw">${esc(scope)} · Agrément ${esc(settings.agrement || '')}</p></div>
      <div class="clock"><b id="tv-time"></b><span id="tv-date"></span></div></header>
    <section class="tv-slide">${PHOTOS.map(([src], i) => `<img src="${src}" alt="" class="${i === 0 ? 'on' : ''}">`).join('')}<div class="caption" id="tv-caption">${esc(PHOTOS[0][1])}</div></section>
    <aside class="tv-side">
      <div class="tv-kpis">
        <div class="tv-kpi"><span>Étudiants en formation</span><b>${num(students.filter(s => s.statut === 'actif').length)}</b></div>
        <div class="tv-kpi"><span>Diplômés</span><b>${num(diplomas.length || students.filter(s => s.statut === 'diplome').length)}</b></div>
        <div class="tv-kpi"><span>Filières</span><b>${filieres.filter(f => f.actif !== false).length}</b></div>
        <div class="tv-kpi"><span>Sites</span><b>${sites.filter(s => s.actif !== false).length}</b></div>
      </div>
      <div class="tv-news"><h3><i class="fa-solid fa-bullhorn"></i> ${upcoming.length ? 'Prochaines évaluations' : 'Nos secteurs'}</h3>
        ${upcoming.length ? upcoming.map(e => `<div class="item"><b>${fdate(e.date, { weekday: 'long', day: 'numeric', month: 'long' })} — ${esc(TYPES_EVALUATION[e.type].label)}</b>${esc(e.module)} · ${esc(F[e.filiere_id]?.nom || '')}</div>`).join('')
          : secteurs.map(s => `<div class="item"><b style="color:${s.couleur}">${esc(s.nom)}</b>Inscription ${num(s.frais_inscription)} FCFA · Mensualité ${num(s.mensualite)} FCFA</div>`).join('')}
      </div>
    </aside>
    <div class="tv-ticker"><span>${esc(settings.annonce_tv || '')} &nbsp;★&nbsp; ${secteurs.map(s => esc(s.nom)).join(' · ')} &nbsp;★&nbsp; ${esc(settings.telephones || '')}</span></div>
  </div>`;

  const tick = () => {
    const d = new Date();
    el.querySelector('#tv-time').textContent = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    el.querySelector('#tv-date').textContent = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  };
  tick();
  const t1 = setInterval(tick, 1000 * 15);
  const imgs = el.querySelectorAll('.tv-slide img'); let i = 0;
  const t2 = setInterval(() => { imgs[i].classList.remove('on'); i = (i + 1) % imgs.length; imgs[i].classList.add('on'); el.querySelector('#tv-caption').textContent = PHOTOS[i][1]; }, 7000);
  const t3 = setInterval(() => { store.invalidate(); app.refresh(); }, 1000 * 60 * 10); // rafraîchit les chiffres
  const onKey = e => { if (['Escape', 'Backspace', 'GoBack', 'BrowserBack'].includes(e.key)) location.hash = '#/tableau-de-bord'; };
  document.addEventListener('keydown', onKey);
  try { if (innerWidth >= 1200 && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {}); } catch { }
  el.querySelector('.tv').focus();

  return () => {
    clearInterval(t1); clearInterval(t2); clearInterval(t3); document.removeEventListener('keydown', onKey);
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    el.innerHTML = '';
  };
}
