// Sélecteur de période sur deux mois (inspiré de la maquette « Select date »)
import { iso, parseDate, MONTHS, fdate } from './utils.js';

export function dateRangePicker(host, [from, to], onChange) {
  let start = from, end = to, view = parseDate(to); view = new Date(view.getFullYear(), view.getMonth() - 1, 1);
  const label = () => `${fdate(start, { day: '2-digit', month: 'short' })} → ${fdate(end, { day: '2-digit', month: 'short', year: 'numeric' })}`;
  host.classList.add('drp');
  host.innerHTML = `<button type="button" class="drp-trigger" aria-haspopup="dialog"><i class="fa-regular fa-calendar"></i><span>${label()}</span><i class="fa-solid fa-chevron-down" style="color:var(--muted);font-size:.7rem"></i></button>`;
  const trigger = host.querySelector('.drp-trigger');
  let panel = null;

  const today = new Date();
  const presets = [
    ['Aujourd\'hui', () => [iso(), iso()]],
    ['7 derniers jours', () => { const d = new Date(); d.setDate(d.getDate() - 6); return [iso(d), iso()]; }],
    ['Ce mois', () => [iso(new Date(today.getFullYear(), today.getMonth(), 1)), iso()]],
    ['Mois dernier', () => [iso(new Date(today.getFullYear(), today.getMonth() - 1, 1)), iso(new Date(today.getFullYear(), today.getMonth(), 0))]],
    ['3 derniers mois', () => [iso(new Date(today.getFullYear(), today.getMonth() - 2, 1)), iso()]],
    ['Cette année', () => [iso(new Date(today.getFullYear(), 0, 1)), iso()]],
    ['12 derniers mois', () => [iso(new Date(today.getFullYear(), today.getMonth() - 11, 1)), iso()]],
    ['Tout', () => ['2000-01-01', iso()]],
  ];

  function month(d, second) {
    const y = d.getFullYear(), m = d.getMonth();
    const first = (new Date(y, m, 1).getDay() + 6) % 7;
    const days = new Date(y, m + 1, 0).getDate();
    let cells = '';
    for (let i = 0; i < first; i++) { const dd = new Date(y, m, i - first + 1); cells += `<button type="button" class="out" data-d="${iso(dd)}">${dd.getDate()}</button>`; }
    for (let i = 1; i <= days; i++) {
      const v = iso(new Date(y, m, i));
      const cls = [v === start && 'start', v === end && 'end', start && end && v > start && v < end && 'in-range', v === iso() && 'today'].filter(Boolean).join(' ');
      cells += `<button type="button" class="${cls}" data-d="${v}">${i}</button>`;
    }
    return `<div class="cal ${second ? 'second' : ''}"><div class="cal-head">
      ${!second ? '<button type="button" class="icon-btn sm" data-nav="-1" aria-label="Mois précédent"><i class="fa-solid fa-chevron-left"></i></button>' : '<span></span>'}
      <span style="text-transform:capitalize">${MONTHS[m]} ${y}</span>
      ${second || innerWidth < 768 ? '<button type="button" class="icon-btn sm" data-nav="1" aria-label="Mois suivant"><i class="fa-solid fa-chevron-right"></i></button>' : '<span></span>'}</div>
      <div class="cal-grid">${['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'].map(x => `<span class="dow">${x}</span>`).join('')}${cells}</div></div>`;
  }

  let picking = false;
  function draw() {
    panel.innerHTML = `<div class="drp-presets">${presets.map((p, i) => `<button type="button" data-preset="${i}">${p[0]}</button>`).join('')}</div>
      ${month(view)}${month(new Date(view.getFullYear(), view.getMonth() + 1, 1), true)}`;
  }
  function close() { panel?.remove(); panel = null; document.removeEventListener('mousedown', outside); }
  function outside(e) { if (panel && !host.contains(e.target)) close(); }
  function apply() { trigger.querySelector('span').textContent = label(); onChange([start, end]); }

  trigger.addEventListener('click', () => {
    if (panel) return close();
    panel = document.createElement('div'); panel.className = 'drp-panel'; panel.setAttribute('role', 'dialog');
    host.appendChild(panel); draw();
    setTimeout(() => document.addEventListener('mousedown', outside));
    panel.addEventListener('click', e => {
      const nav = e.target.closest('[data-nav]'); if (nav) { view = new Date(view.getFullYear(), view.getMonth() + Number(nav.dataset.nav), 1); draw(); return; }
      const pr = e.target.closest('[data-preset]'); if (pr) { [start, end] = presets[pr.dataset.preset][1](); close(); apply(); return; }
      const d = e.target.closest('[data-d]')?.dataset.d; if (!d) return;
      if (!picking) { start = d; end = d; picking = true; draw(); }
      else { if (d < start) { end = start; start = d; } else end = d; picking = false; draw(); setTimeout(() => { close(); apply(); }, 180); }
    });
  });
}
