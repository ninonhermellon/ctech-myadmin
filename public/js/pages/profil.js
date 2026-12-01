// Menu Profil : informations personnelles, photo, avatar, sécurité
import { store } from '../data/store.js';
import { ROLES, MODULES, ACTIONS } from '../auth.js';
import { esc, fdate, readFileAsDataURL, ago } from '../utils.js';
import { toast, avatar, badge, confirmDialog } from '../ui.js';
import { AVATAR_KEYS, avatarURL, userPic, displayName } from '../avatars.js';
import { refreshUserChip } from '../app.js';

const USERNAME_RE = /^[a-z0-9._-]{3,30}$/;

export async function render({ el, app, query }) {
  let tab = ['infos', 'apparence', 'securite'].includes(query.tab) ? query.tab : 'infos';
  const u = () => store.user;
  // brouillon pour la photo / l'avatar (appliqué au clic sur Enregistrer)
  let draft = { photo: u().photo || null, avatar: u().avatar || (u().photo ? 'photo' : null) };

  function splitName(p) {
    if (p.prenom || p.nom) return [p.prenom || '', p.nom || ''];
    const parts = (p.nom_complet || '').trim().split(/\s+/);
    return [parts.shift() || '', parts.join(' ')];
  }

  function header() {
    const p = u(); const r = ROLES[p.role];
    const site = app.sites.find(s => s.id === p.site_id);
    return `<div class="card profile-card">
      <div class="profile-cover"></div>
      <div class="profile-id">
        <div class="profile-pic">${avatar(displayName(p), userPic(p), 'xl')}
          <button class="icon-btn sm profile-pic-edit" data-goto="apparence" aria-label="Changer la photo ou l'avatar" title="Changer la photo ou l'avatar"><i class="fa-solid fa-camera"></i></button></div>
        <h2>${esc(displayName(p))}</h2>
        <p class="muted">${p.username ? '@' + esc(p.username) : '<span class="small">Aucun nom d\'utilisateur</span>'}</p>
        <div class="flex mt-1" style="justify-content:center;flex-wrap:wrap;gap:.4rem">${badge(r.label, r.tone)}${p.fonction ? `<span class="tag">${esc(p.fonction)}</span>` : ''}</div>
      </div>
      <div class="list mt-2">
        <div class="flex small"><i class="fa-regular fa-envelope muted" style="width:1.2rem"></i><span class="truncate">${esc(p.email)}</span></div>
        <div class="flex small"><i class="fa-solid fa-phone muted" style="width:1.2rem"></i><span>${esc(p.telephone || '—')}</span></div>
        <div class="flex small"><i class="fa-solid fa-location-dot muted" style="width:1.2rem"></i><span>${esc(p.adresse || '—')}</span></div>
        <div class="flex small"><i class="fa-solid fa-building muted" style="width:1.2rem"></i><span>${p.role === 'super_admin' ? 'Tous les sites' : esc(site ? `${site.nom} — ${site.ville}` : '—')}</span></div>
        <div class="flex small"><i class="fa-regular fa-calendar muted" style="width:1.2rem"></i><span>Membre depuis ${fdate(p.created_at, { month: 'long', year: 'numeric' })}</span></div>
      </div>
    </div>`;
  }

  function infosTab() {
    const p = u(); const [prenom, nom] = splitName(p);
    return `<form id="f-infos" class="stack" novalidate>
      <div class="form-section"><h4>Identité</h4><div class="form-grid">
        <div class="field"><label for="p-prenom">Prénom *</label><input class="input" id="p-prenom" name="prenom" required maxlength="60" value="${esc(prenom)}" autocomplete="given-name"></div>
        <div class="field"><label for="p-nom">Nom *</label><input class="input" id="p-nom" name="nom" required maxlength="60" value="${esc(nom)}" autocomplete="family-name"></div>
        <div class="field full"><label for="p-user">Nom d'utilisateur</label>
          <div style="position:relative"><span style="position:absolute;left:1rem;top:50%;transform:translateY(-50%);color:var(--muted);font-weight:600">@</span>
          <input class="input" id="p-user" name="username" maxlength="30" value="${esc(p.username || '')}" autocomplete="username" placeholder="prenom.nom" style="padding-left:2rem" spellcheck="false" autocapitalize="off"></div>
          <span class="hint" id="user-hint">3 à 30 caractères : lettres minuscules, chiffres, point, tiret ou tiret bas. Unique dans tout l'institut.</span></div>
      </div></div>
      <div class="form-section"><h4>Coordonnées</h4><div class="form-grid">
        <div class="field"><label for="p-tel">Téléphone</label><input class="input" id="p-tel" name="telephone" type="tel" maxlength="30" value="${esc(p.telephone || '')}" autocomplete="tel" placeholder="+242 06 000 00 00"></div>
        <div class="field"><label>Email</label><div class="flex"><input class="input" value="${esc(p.email)}" readonly aria-label="Email actuel"><button type="button" class="btn btn-ghost btn-sm" data-goto="securite">Modifier</button></div></div>
        <div class="field full"><label for="p-adr">Adresse</label><textarea class="textarea" id="p-adr" name="adresse" maxlength="250" rows="2" placeholder="Quartier, rue, ville" autocomplete="street-address">${esc(p.adresse || '')}</textarea></div>
      </div></div>
      <div class="flex" style="justify-content:flex-end"><button class="btn btn-primary" type="submit"><i class="fa-solid fa-check"></i> Enregistrer</button></div>
    </form>`;
  }

  function apparenceTab() {
    const current = userPic({ ...u(), ...draft });
    return `<div class="stack">
      <div class="form-section"><h4>Aperçu</h4>
        <div class="flex flex-wrap" style="gap:1.25rem">${avatar(displayName(u()), current, 'xl')}
          <div class="grow"><b>${esc(displayName(u()))}</b><p class="small muted">${draft.avatar && draft.avatar.startsWith('av-') ? 'Avatar illustré' : draft.avatar === 'initiales' || !current ? 'Initiales' : 'Photo de profil'}</p></div></div></div>
      <div class="form-section"><h4>Photo de profil</h4>
        <div class="flex flex-wrap">
          <label class="btn btn-soft" style="cursor:pointer"><i class="fa-solid fa-upload"></i> Importer une photo<input type="file" accept="image/*" id="ph-file" hidden></label>
          <label class="btn btn-ghost" style="cursor:pointer"><i class="fa-solid fa-camera"></i> Prendre une photo<input type="file" accept="image/*" capture="user" id="ph-cam" hidden></label>
          ${draft.photo ? `<button type="button" class="btn ${draft.avatar === 'photo' || (!draft.avatar && draft.photo) ? 'btn-dark' : 'btn-ghost'}" data-use="photo"><i class="fa-solid fa-image"></i> Utiliser ma photo</button>
          <button type="button" class="btn btn-ghost" data-rm-photo><i class="fa-regular fa-trash-can c-danger"></i> Supprimer la photo</button>` : ''}
        </div><p class="hint small muted mt-1">JPG ou PNG. L'image est recadrée et compressée automatiquement.</p></div>
      <div class="form-section"><h4>Avatars</h4>
        <div class="avatar-grid" role="radiogroup" aria-label="Choisir un avatar">
          <button type="button" class="avatar-opt ${draft.avatar === 'initiales' || (!draft.avatar && !draft.photo) ? 'on' : ''}" data-use="initiales" role="radio" aria-checked="${draft.avatar === 'initiales'}" title="Initiales">${avatar(displayName(u()), null, 'lg')}</button>
          ${AVATAR_KEYS.map(k => `<button type="button" class="avatar-opt ${draft.avatar === k ? 'on' : ''}" data-use="${k}" role="radio" aria-checked="${draft.avatar === k}" aria-label="Avatar ${k.slice(3)}"><img src="${avatarURL(k)}" alt=""></button>`).join('')}
        </div></div>
      <div class="flex" style="justify-content:flex-end"><button class="btn btn-ghost" data-reset type="button">Annuler</button><button class="btn btn-primary" data-save-pic type="button"><i class="fa-solid fa-check"></i> Enregistrer</button></div>
    </div>`;
  }

  function securiteTab() {
    const p = u();
    const perms = p.role === 'standard' ? MODULES.filter(m => p.permissions?.[m.key]) : [];
    return `<div class="stack">
      <form id="f-email" class="form-section" novalidate><h4>Adresse email</h4>
        <p class="small muted mb-2">C'est votre identifiant de connexion.${store.mode === 'supabase' ? ' Un lien de confirmation sera envoyé à la nouvelle adresse : le changement prend effet après validation.' : ''}</p>
        <div class="form-grid"><div class="field"><label for="e-new">Nouvel email *</label><input class="input" id="e-new" name="email" type="email" required autocomplete="email" placeholder="${esc(p.email)}"></div>
        <div class="field" style="justify-content:flex-end"><button class="btn btn-primary" type="submit"><i class="fa-solid fa-envelope"></i> Changer l'email</button></div></div></form>
      <form id="f-pw" class="form-section" novalidate><h4>Mot de passe</h4><div class="form-grid">
        <div class="field"><label for="pw1">Nouveau mot de passe *</label><input class="input" id="pw1" name="p1" type="password" required minlength="8" autocomplete="new-password"></div>
        <div class="field"><label for="pw2">Confirmer *</label><input class="input" id="pw2" name="p2" type="password" required minlength="8" autocomplete="new-password"></div>
        <div class="full"><div class="progress"><span id="pw-meter" style="width:0"></span></div><span class="hint small muted" id="pw-hint">8 caractères minimum. Mélangez majuscules, chiffres et symboles.</span></div>
        </div><div class="flex mt-2" style="justify-content:flex-end"><button class="btn btn-primary" type="submit"><i class="fa-solid fa-key"></i> Mettre à jour</button></div></form>
      <div class="form-section" id="mfa-box"><h4><i class="fa-solid fa-shield-halved c-primary"></i> Double authentification (2FA)</h4>
        <p class="small muted">Protégez votre compte : à chaque connexion, en plus du mot de passe, un code à 6 chiffres généré par une application (Google Authenticator, Microsoft Authenticator, Authy…) vous sera demandé.</p>
        <div id="mfa-state" class="mt-1"><div class="spinner"></div></div></div>
      <div class="form-section"><h4>Mes accès</h4>
        <p class="small">${esc(ROLES[p.role].label)} — ${esc(ROLES[p.role].desc)}.</p>
        ${p.role === 'standard' ? (perms.length ? `<div class="flex flex-wrap mt-1" style="gap:.35rem">${perms.map(m => `<span class="tag" title="${[...p.permissions[m.key]].map(a => ACTIONS[a]).join(', ')}">${esc(m.label)} · ${esc(p.permissions[m.key].toUpperCase())}</span>`).join('')}</div>` : '<p class="small muted">Aucun module autorisé.</p>') : ''}
        <p class="tiny muted mt-1">Seul un administrateur peut modifier votre rôle, votre site et vos autorisations.</p></div>
    </div>`;
  }

  function draw() {
    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Mon compte</p><h1>Profil</h1></div></div>
      <div class="grid profile-grid">
        <div>${header()}</div>
        <div class="card solid">
          <div class="tabs" role="tablist">${[['infos', 'fa-id-card', 'Informations'], ['apparence', 'fa-image', 'Photo & avatar'], ['securite', 'fa-shield-halved', 'Sécurité']]
            .map(([k, i, l]) => `<button role="tab" aria-selected="${tab === k}" data-tab="${k}" class="${tab === k ? 'active' : ''}"><i class="fa-solid ${i}"></i> ${l}</button>`).join('')}</div>
          <div id="tab">${tab === 'infos' ? infosTab() : tab === 'apparence' ? apparenceTab() : securiteTab()}</div>
        </div>
      </div>`;
    bind();
  }

  const go = t => { tab = t; history.replaceState(null, '', `#/profil?tab=${t}`); draw(); };

  function bind() {
    el.querySelectorAll('[data-tab],[data-goto]').forEach(b => b.onclick = () => go(b.dataset.tab || b.dataset.goto));

    // ---- Informations
    const fi = el.querySelector('#f-infos');
    if (fi) {
      const uIn = fi.querySelector('#p-user'), hint = fi.querySelector('#user-hint');
      uIn.addEventListener('input', () => {
        const v = uIn.value = uIn.value.toLowerCase().replace(/\s+/g, '.').normalize('NFD').replace(/[̀-ͯ]/g, '');
        const ok = !v || USERNAME_RE.test(v);
        uIn.setCustomValidity(ok ? '' : 'Format invalide');
        hint.classList.toggle('c-danger', !ok);
      });
      fi.addEventListener('submit', async e => {
        e.preventDefault();
        if (!fi.reportValidity()) return;
        const btn = fi.querySelector('[type=submit]'); btn.disabled = true;
        try {
          const prenom = fi.prenom.value.trim(), nom = fi.nom.value.trim().toUpperCase();
          const username = fi.username.value.trim() || null;
          if (username && username !== (u().username || '') && !(await store.usernameAvailable(username))) {
            uIn.setCustomValidity('Ce nom d\'utilisateur est déjà pris'); fi.reportValidity(); uIn.setCustomValidity('');
            throw new Error(`Le nom d'utilisateur « ${username} » est déjà pris.`);
          }
          await store.updateOwnProfile({
            prenom, nom, nom_complet: `${prenom} ${nom}`.trim(), username,
            telephone: fi.telephone.value.trim() || null, adresse: fi.adresse.value.trim() || null,
          });
          store.log('modification', 'profiles', 'Profil mis à jour').catch(() => {});
          refreshUserChip(); toast('Profil mis à jour'); draw();
        } catch (err) { toast(friendly(err), 'error', 5000); btn.disabled = false; }
      });
    }

    // ---- Photo & avatar
    const onFile = async e => {
      const f = e.target.files[0]; if (!f) return;
      if (!f.type.startsWith('image/')) return toast('Choisissez une image', 'error');
      try { draft.photo = await readFileAsDataURL(f, 512); draft.avatar = 'photo'; draw(); }
      catch { toast('Impossible de lire cette image', 'error'); }
    };
    el.querySelector('#ph-file')?.addEventListener('change', onFile);
    el.querySelector('#ph-cam')?.addEventListener('change', onFile);
    el.querySelectorAll('[data-use]').forEach(b => b.onclick = () => { draft.avatar = b.dataset.use; draw(); });
    el.querySelector('[data-rm-photo]')?.addEventListener('click', async () => {
      if (!(await confirmDialog({ title: 'Supprimer la photo ?', message: 'Vos initiales ou votre avatar seront affichés à la place.', confirmLabel: 'Supprimer' }))) return;
      draft.photo = null; if (draft.avatar === 'photo') draft.avatar = 'initiales'; draw();
    });
    el.querySelector('[data-reset]')?.addEventListener('click', () => { draft = { photo: u().photo || null, avatar: u().avatar || (u().photo ? 'photo' : null) }; draw(); });
    el.querySelector('[data-save-pic]')?.addEventListener('click', async e => {
      const btn = e.currentTarget; btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enregistrement…';
      try {
        let photo = draft.photo;
        if (photo && photo.startsWith('data:')) photo = await store.uploadPhoto(`profils/${u().id}.jpg`, photo);
        await store.updateOwnProfile({ photo, avatar: draft.avatar || (photo ? 'photo' : 'initiales') });
        draft = { photo: u().photo || null, avatar: u().avatar };
        refreshUserChip(); toast('Photo de profil mise à jour'); draw();
      } catch (err) { toast(friendly(err), 'error', 5000); btn.disabled = false; }
    });

    // ---- Sécurité
    el.querySelector('#f-email')?.addEventListener('submit', async e => {
      e.preventDefault(); const f = e.currentTarget; if (!f.reportValidity()) return;
      const email = f.email.value.trim().toLowerCase();
      if (email === u().email.toLowerCase()) return toast('C\'est déjà votre adresse actuelle', 'info');
      if (!(await confirmDialog({ title: 'Changer d\'adresse email ?', message: `Votre identifiant de connexion deviendra <b>${esc(email)}</b>.`, confirmLabel: 'Confirmer', tone: 'primary', icon: 'fa-envelope' }))) return;
      try {
        const r = await store.updateOwnEmail(email);
        refreshUserChip();
        toast(r.pending ? `Lien de confirmation envoyé à ${email}. Le changement sera effectif après validation.` : 'Adresse email modifiée', 'success', 7000);
        f.reset(); if (!r.pending) draw();
      } catch (err) { toast(friendly(err), 'error', 6000); }
    });
    if (el.querySelector('#mfa-state')) mfaSection(el.querySelector('#mfa-state'));
    const pw = el.querySelector('#f-pw');
    if (pw) {
      pw.p1.addEventListener('input', () => {
        const v = pw.p1.value; let sc = 0;
        if (v.length >= 8) sc++; if (v.length >= 12) sc++; if (/[A-Z]/.test(v) && /[a-z]/.test(v)) sc++; if (/\d/.test(v)) sc++; if (/[^\w]/.test(v)) sc++;
        const m = pw.querySelector('#pw-meter');
        m.style.width = (sc / 5 * 100) + '%'; m.style.background = sc < 2 ? 'var(--danger)' : sc < 4 ? 'var(--warning)' : 'var(--success)';
        pw.querySelector('#pw-hint').textContent = ['Trop court', 'Faible', 'Moyen', 'Correct', 'Fort', 'Très fort'][sc];
      });
      pw.addEventListener('submit', async e => {
        e.preventDefault(); if (!pw.reportValidity()) return;
        if (pw.p1.value !== pw.p2.value) return toast('Les mots de passe ne correspondent pas', 'error');
        try { await store.updateOwnPassword(pw.p1.value); toast('Mot de passe modifié'); pw.reset(); pw.querySelector('#pw-meter').style.width = '0'; }
        catch (err) { toast(friendly(err), 'error', 5000); }
      });
    }
  }

  draw();
}

/** Activation / désactivation de la double authentification (TOTP) */
async function mfaSection(box) {
  const mfa = store.mfa;
  if (!mfa) { box.innerHTML = '<p class="small muted">Disponible avec la base Supabase (non disponible en mode développement local).</p>'; return; }
  const { data, error } = await mfa.listFactors();
  if (error) { box.innerHTML = `<p class="small c-danger">${esc(error.message)}</p>`; return; }
  const active = (data?.totp || []).find(f => f.status === 'verified');
  if (active) {
    box.innerHTML = `<div class="list-item" style="background:var(--success-100)"><i class="fa-solid fa-circle-check c-success"></i><span class="grow"><b>Activée</b><span>Application : ${esc(active.friendly_name || 'Authentificateur')} · depuis le ${new Date(active.created_at).toLocaleDateString('fr-FR')}</span></span>
      <button class="btn btn-sm btn-ghost" id="mfa-off"><i class="fa-solid fa-power-off"></i> Désactiver</button></div>`;
    box.querySelector('#mfa-off').onclick = async () => {
      if (!(await confirmDialog({ title: 'Désactiver la double authentification ?', message: 'Votre compte ne sera plus protégé que par le mot de passe.', confirmLabel: 'Désactiver' }))) return;
      const { error: e } = await mfa.unenroll({ factorId: active.id });
      if (e) return toast(e.message, 'error'); toast('Double authentification désactivée'); mfaSection(box);
    };
    return;
  }
  box.innerHTML = `<div class="list-item"><i class="fa-solid fa-circle-exclamation c-warning"></i><span class="grow"><b>Non activée</b><span>Recommandé pour les comptes Direction, chefs de centre et caisse.</span></span><button class="btn btn-sm btn-primary" id="mfa-on"><i class="fa-solid fa-shield-halved"></i> Activer</button></div>`;
  box.querySelector('#mfa-on').onclick = async () => {
    for (const f of (data?.totp || []).filter(x => x.status !== 'verified')) await mfa.unenroll({ factorId: f.id }).catch(() => {});
    const { data: en, error: e } = await mfa.enroll({ factorType: 'totp', friendlyName: `C-Tech MyAdmin ${new Date().toLocaleDateString('fr-FR')}` });
    if (e) return toast(e.message, 'error', 6000);
    box.innerHTML = `<div class="mfa-setup"><div class="mfa-qr"><img src="${esc(en.totp.qr_code)}" alt="QR code à scanner"></div>
      <div class="stack"><p class="small"><b>1.</b> Ouvrez votre application d'authentification et scannez ce QR code.<br><span class="muted">Ou saisissez la clé : <code style="word-break:break-all">${esc(en.totp.secret)}</code></span></p>
      <p class="small"><b>2.</b> Saisissez le code à 6 chiffres affiché :</p>
      <form id="mfa-v" class="flex" style="gap:.5rem"><input class="input otp-input" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required style="max-width:12rem;font-size:1.3rem" autocomplete="one-time-code">
      <button class="btn btn-primary">Vérifier et activer</button></form><button class="btn btn-ghost btn-sm" id="mfa-x" type="button">Annuler</button></div></div>`;
    box.querySelector('#mfa-x').onclick = async () => { await mfa.unenroll({ factorId: en.id }).catch(() => {}); mfaSection(box); };
    box.querySelector('#mfa-v').onsubmit = async ev => {
      ev.preventDefault(); if (!ev.target.reportValidity()) return;
      const { error: ve } = await mfa.challengeAndVerify({ factorId: en.id, code: ev.target.code.value.trim() });
      if (ve) return toast('Code incorrect, réessayez', 'error');
      toast('Double authentification activée ✔'); mfaSection(box);
    };
  };
}

function friendly(err) {
  const m = String(err?.message || err);
  if (/profiles_username_key|duplicate key/i.test(m)) return 'Ce nom d\'utilisateur est déjà pris.';
  if (/username_format/i.test(m)) return 'Nom d\'utilisateur invalide (3 à 30 caractères : a-z, 0-9, . _ -).';
  if (/same.*password|should be different/i.test(m)) return 'Le nouveau mot de passe doit être différent de l\'ancien.';
  if (/weak|at least/i.test(m)) return 'Mot de passe trop faible : 8 caractères minimum, avec chiffres et lettres.';
  return m;
}
