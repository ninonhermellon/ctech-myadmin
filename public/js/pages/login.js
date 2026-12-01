import { store } from '../data/store.js';
import { toast } from '../ui.js';
import { esc } from '../utils.js';

const PHOTOS = [1, 2, 3, 4, 5].map(i => `assets/img/ceremonie-${i}.jpg`);

export async function render({ el }) {
  document.title = 'Connexion · C-Tech MyAdmin';
  el.innerHTML = `
  <div class="auth">
    <section class="auth-visual" aria-hidden="true">
      <div class="slides">${PHOTOS.map((p, i) => `<img src="${p}" alt="" class="${i === 0 ? 'on' : ''}">`).join('')}</div>
      <span class="badge plain" style="background:rgba(255,255,255,.18);color:#fff;align-self:flex-start;margin-bottom:1rem"><i class="fa-solid fa-award"></i> Agrément définitif N° 0360/METP-CAB/DGAS/DEPETP</span>
      <h2>Former aujourd'hui les professionnels de demain.</h2>
      <p><b>C-Tech MyAdmin</b>, la plateforme d'administration de l'Institut Congo Technologie — inscriptions, scolarité, finances et diplômes de tous nos sites de Brazzaville et Pointe-Noire.</p>
      <div class="auth-stats">
        <div><b>4</b><span>secteurs de formation</span></div>
        <div><b>19</b><span>filières professionnelles</span></div>
        <div><b>6 / 10</b><span>mois de formation</span></div>
      </div>
    </section>
    <section class="auth-form">
      <div class="auth-card">
        <img class="logo" src="assets/img/logo.png" alt="Logo C-Tech MyAdmin" width="88" height="88">
        <p class="small bold" style="letter-spacing:.08em;color:var(--primary);margin-bottom:.4rem">C-TECH <span style="color:var(--accent)">MYADMIN</span></p>
        <h1>Bienvenue 👋</h1>
        <p class="sub">Connectez-vous à votre espace d'administration.</p>
        <form id="login" class="stack" novalidate>
          <div class="field"><label for="email">Adresse email</label>
            <input class="input" id="email" name="email" type="email" autocomplete="username" required placeholder="nom@ctech.cg"></div>
          <div class="field"><label for="password">Mot de passe</label>
            <div style="position:relative"><input class="input" id="password" name="password" type="password" autocomplete="current-password" required placeholder="••••••••" style="padding-right:3rem">
            <button type="button" class="icon-btn sm" id="toggle-pw" style="position:absolute;right:.4rem;top:50%;transform:translateY(-50%);border:0" aria-label="Afficher le mot de passe"><i class="fa-regular fa-eye"></i></button></div></div>
          <button class="btn btn-primary btn-lg btn-block" type="submit"><i class="fa-solid fa-right-to-bracket"></i> Se connecter</button>
        </form>
        <p class="tiny muted mt-2"><i class="fa-solid fa-lock"></i> Mot de passe oublié ? Contactez votre administrateur de site.</p>
        <p class="tiny muted mt-3 text-center">© ${new Date().getFullYear()} C-Tech MyAdmin · Institut Congo Technologie · Brazzaville · Pointe-Noire</p>
      </div>
    </section>
  </div>`;

  // Diaporama des photos de cérémonie
  const imgs = el.querySelectorAll('.slides img'); let i = 0;
  const timer = setInterval(() => { imgs[i].classList.remove('on'); i = (i + 1) % imgs.length; imgs[i].classList.add('on'); }, 5000);

  const form = el.querySelector('#login');
  el.querySelector('#toggle-pw').onclick = e => {
    const pw = form.password; pw.type = pw.type === 'password' ? 'text' : 'password';
    e.currentTarget.innerHTML = `<i class="fa-regular ${pw.type === 'password' ? 'fa-eye' : 'fa-eye-slash'}"></i>`;
  };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const btn = form.querySelector('button[type=submit]'); btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Connexion…';
    try {
      const u = await store.signIn(form.email.value, form.password.value);
      clearInterval(timer);
      toast(`Bienvenue, ${u.nom_complet}`);
      const next = sessionStorage.getItem('ctech.next'); sessionStorage.removeItem('ctech.next');
      el.innerHTML = '';
      location.hash = next && !next.includes('connexion') ? next : '#/tableau-de-bord';
      if (location.hash === (next || '#/tableau-de-bord')) window.dispatchEvent(new HashChangeEvent('hashchange'));
    } catch (err) {
      if (err.code === 'MFA_REQUIRED') { clearInterval(timer); return mfaStep(el, err.factorId); }
      toast(err.message, 'error', 5000);
      btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Se connecter';
    }
  });
  return () => clearInterval(timer);
}

/** Deuxième étape : code de l'application d'authentification (double authentification) */
function mfaStep(el, factorId) {
  const card = el.querySelector('#login').parentElement;
  card.innerHTML = `<div class="text-center"><div class="dialog-icon tone-primary" style="margin:0 auto 1rem"><i class="fa-solid fa-shield-halved"></i></div>
    <h2>Double authentification</h2><p class="muted small">Saisissez le code à 6 chiffres affiché dans votre application d'authentification (Google Authenticator, Microsoft Authenticator…).</p></div>
    <form id="mfa" class="stack mt-2"><input class="input otp-input" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required placeholder="000000" aria-label="Code à 6 chiffres">
    <button class="btn btn-primary btn-block" type="submit"><i class="fa-solid fa-unlock"></i> Vérifier</button>
    <button class="btn btn-ghost btn-block" type="button" id="mfa-cancel">Annuler</button></form>`;
  const f = card.querySelector('#mfa'); f.code.focus();
  card.querySelector('#mfa-cancel').onclick = async () => { await store.signOut(); location.reload(); };
  f.onsubmit = async e => {
    e.preventDefault(); if (!f.reportValidity()) return;
    const b = f.querySelector('[type=submit]'); b.disabled = true;
    try {
      const u = await store.verifyMfa(factorId, f.code.value);
      toast(`Bienvenue, ${u.nom_complet}`);
      const next = sessionStorage.getItem('ctech.next'); sessionStorage.removeItem('ctech.next');
      el.innerHTML = ''; location.hash = next && !next.includes('connexion') ? next : '#/tableau-de-bord';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    } catch (err) { toast(err.message, 'error', 5000); b.disabled = false; f.code.select(); }
  };
}
