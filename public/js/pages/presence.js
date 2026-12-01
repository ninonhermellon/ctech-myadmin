// Présence par QR code (public) : l'étudiant scanne le QR projeté en salle, saisit son matricule et son code
import { store } from '../data/store.js';
import { esc, fdate } from '../utils.js';
import { toast } from '../ui.js';

const KEY = 'ctech.presence.id';

export async function render({ el, params }) {
  document.title = 'Présence · Institut C-Tech';
  const token = params[0] || '';
  const shell = inner => `<div class="public-wrap"><header class="public-head"><img src="assets/img/logo.png" alt="" width="44" height="44"><div><b>Institut C-Tech</b><span>Présence au cours</span></div></header>${inner}</div>`;
  let info = null;
  try { info = token ? await store.rpc('presence_info', { p_token: token }) : null; } catch { }
  if (!info) { el.innerHTML = shell('<div class="card solid public-card"><div class="verify-ko"><i class="fa-solid fa-circle-xmark"></i><h2>QR code inconnu</h2><p>Scannez le QR code affiché par votre formateur.</p></div></div>'); return; }
  if (!info.ouverte) { el.innerHTML = shell(`<div class="card solid public-card"><div class="verify-ko"><i class="fa-solid fa-clock"></i><h2>Prise de présence fermée</h2><p>${esc(info.module || '')} — ${fdate(info.date)}</p></div></div>`); return; }
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { }
  el.innerHTML = shell(`<div class="card solid public-card">
    <div class="text-center"><div class="dialog-icon tone-success" style="margin:0 auto .75rem"><i class="fa-solid fa-clipboard-check"></i></div>
      <h2>${esc(info.module || 'Séance')}</h2><p class="small muted">${fdate(info.date, { weekday: 'long', day: 'numeric', month: 'long' })} · ${esc(info.site || '')}<br>${esc((info.filieres || []).join(' · '))}</p></div>
    <form id="prf" class="stack mt-2">
      <div class="field"><label for="m">Matricule</label><input class="input" id="m" name="m" required value="${esc(saved.m || '')}" style="text-transform:uppercase" autocomplete="username"></div>
      <div class="field"><label for="c">Code d'accès (verso de la carte)</label><input class="input otp-input" id="c" name="c" required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" value="${esc(saved.c || '')}" autocomplete="current-password"></div>
      <label class="flex small"><input type="checkbox" id="mem" ${saved.m ? 'checked' : ''}> Se souvenir de moi sur ce téléphone</label>
      <button class="btn btn-primary btn-block" type="submit"><i class="fa-solid fa-hand"></i> Je suis présent(e)</button>
    </form></div>`);
  const f = el.querySelector('#prf');
  f.onsubmit = async e => {
    e.preventDefault(); if (!f.reportValidity()) return;
    const b = f.querySelector('[type=submit]'); b.disabled = true;
    try {
      const r = await store.rpc('marquer_presence', { p_token: token, p_matricule: f.m.value.trim().toUpperCase(), p_code: f.c.value.trim() });
      try { if (f.querySelector('#mem').checked) localStorage.setItem(KEY, JSON.stringify({ m: f.m.value.trim().toUpperCase(), c: f.c.value.trim() })); else localStorage.removeItem(KEY); } catch { }
      el.querySelector('.public-card').innerHTML = `<div class="verify-ok"><i class="fa-solid fa-circle-check"></i><h2>Présence enregistrée</h2><p><b>${esc(r.nom)}</b><br>${esc(r.module || '')} · ${esc(r.heure)}</p></div>`;
      try { navigator.vibrate?.(80); } catch { }
    } catch (err) { toast(err.message, 'error', 6000); b.disabled = false; }
  };
}
