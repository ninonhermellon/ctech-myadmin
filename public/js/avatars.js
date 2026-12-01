// Avatars illustrés (SVG intégrés, fonctionnent hors-ligne)
// Chaque avatar : fond, teint, coiffure, couleur de cheveux, tenue.
const SKIN = ['#5b3a29', '#7a4a2f', '#8d5a3b', '#a8714a', '#c68e5e', '#e0ac7e'];
const DEF = [
  // [fond1, fond2, peau, coiffure, cheveux, tenue, accessoire]
  ['#1e4fa1', '#4f86e0', 1, 'afro', '#1b1210', '#f47a20', ''],
  ['#f47a20', '#ffb27a', 0, 'braids', '#14100e', '#1e4fa1', ''],
  ['#7c3aed', '#b794f6', 2, 'short', '#1b1210', '#0f172a', 'glasses'],
  ['#0891b2', '#67d6ea', 1, 'bun', '#21160f', '#e5484d', 'earrings'],
  ['#16a34a', '#6fd99a', 3, 'fade', '#120d0b', '#f8fafc', ''],
  ['#e5484d', '#ff9a9e', 0, 'headwrap', '#f47a20', '#1e4fa1', ''],
  ['#0f172a', '#334155', 2, 'cap', '#1b1210', '#f47a20', ''],
  ['#d99a06', '#fcd34d', 1, 'long', '#1b1210', '#7c3aed', 'earrings'],
  ['#1e4fa1', '#93c5fd', 4, 'short', '#3b2414', '#16a34a', ''],
  ['#db2777', '#f9a8d4', 2, 'afro', '#2b1a12', '#0f172a', 'earrings'],
  ['#475569', '#94a3b8', 0, 'bald', '#000', '#1e4fa1', 'beard'],
  ['#0891b2', '#a5f3fc', 3, 'braids', '#21160f', '#f47a20', 'glasses'],
  ['#16a34a', '#bbf7d0', 5, 'long', '#5b3a1e', '#e5484d', ''],
  ['#7c3aed', '#ddd6fe', 1, 'fade', '#120d0b', '#d99a06', 'beard'],
  ['#f47a20', '#fed7aa', 2, 'headwrap', '#16a34a', '#f8fafc', 'earrings'],
  ['#1e4fa1', '#f47a20', 0, 'grad', '#1b1210', '#1e4fa1', ''], // tenue de diplômé·e C-Tech
];

function hair(style, c) {
  switch (style) {
    case 'afro': return `<circle cx="50" cy="38" r="26" fill="${c}"/><circle cx="30" cy="44" r="12" fill="${c}"/><circle cx="70" cy="44" r="12" fill="${c}"/>`;
    case 'braids': return `<path d="M24 44c0-18 11-28 26-28s26 10 26 28v4H24z" fill="${c}"/><path d="M27 46v36M33 48v36M67 48v36M73 46v36" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
    case 'short': return `<path d="M27 46c-1-19 10-28 23-28s25 8 23 28c-3-9-10-13-23-13s-20 4-23 13z" fill="${c}"/>`;
    case 'fade': return `<path d="M29 42c0-14 9-22 21-22s21 8 21 22c-5-6-12-8-21-8s-16 2-21 8z" fill="${c}"/>`;
    case 'bun': return `<circle cx="50" cy="15" r="10" fill="${c}"/><path d="M26 46c0-17 10-27 24-27s24 10 24 27c-4-9-12-14-24-14s-20 5-24 14z" fill="${c}"/>`;
    case 'long': return `<path d="M23 50c0-22 11-33 27-33s27 11 27 33v32H66V50H34v32H23z" fill="${c}"/>`;
    case 'headwrap': return `<path d="M24 44c0-18 11-29 26-29s26 11 26 29c-6-4-15-6-26-6s-20 2-26 6z" fill="${c}"/><circle cx="64" cy="18" r="9" fill="${c}"/><path d="M28 40h44" stroke="rgba(255,255,255,.35)" stroke-width="3"/>`;
    case 'cap': return `<path d="M27 40c0-14 10-22 23-22s23 8 23 22z" fill="${c === '#1b1210' ? '#f47a20' : c}"/><path d="M50 38h30c2 0 2 4 0 4H50z" fill="#c2410c"/><path d="M29 44c2-3 5-4 7-4" stroke="#1b1210" stroke-width="3"/>`;
    case 'grad': return `<path d="M50 10 84 22 50 34 16 22z" fill="#0f172a"/><rect x="34" y="24" width="32" height="10" fill="#0f172a"/><path d="M78 24v14" stroke="#f47a20" stroke-width="2.5"/><circle cx="78" cy="40" r="3" fill="#f47a20"/>`;
    default: return '';
  }
}
function extra(acc) {
  switch (acc) {
    case 'glasses': return `<g fill="none" stroke="#0f172a" stroke-width="2.2"><circle cx="41" cy="49" r="6"/><circle cx="59" cy="49" r="6"/><path d="M47 49h6"/></g>`;
    case 'earrings': return `<circle cx="27" cy="58" r="3" fill="#fbbf24"/><circle cx="73" cy="58" r="3" fill="#fbbf24"/>`;
    case 'beard': return `<path d="M34 56c2 12 8 17 16 17s14-5 16-17c-4 5-9 7-16 7s-12-2-16-7z" fill="#120d0b"/>`;
    default: return '';
  }
}

function svg([b1, b2, skin, style, hairC, shirt, acc], id) {
  const s = SKIN[skin];
  const neckline = style === 'grad'
    ? `<path d="M36 80 50 100 64 80" fill="none" stroke="#f47a20" stroke-width="7"/>`
    : `<path d="M40 79c3 6 7 8 10 8s7-2 10-8" fill="${s}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b1}"/><stop offset="1" stop-color="${b2}"/></linearGradient></defs>
<rect width="100" height="100" fill="url(#g${id})"/>
${style === 'long' || style === 'braids' ? hair(style, hairC) : ''}
<path d="M14 100c2-17 17-26 36-26s34 9 36 26z" fill="${shirt}"/>
${neckline}
<rect x="43" y="62" width="14" height="14" rx="6" fill="${s}"/>
<ellipse cx="50" cy="50" rx="21" ry="23" fill="${s}"/>
<circle cx="28.5" cy="52" r="4" fill="${s}"/><circle cx="71.5" cy="52" r="4" fill="${s}"/>
${style === 'long' || style === 'braids' ? `<path d="M27 46c0-17 10-27 23-27s23 10 23 27c-5-8-13-12-23-12s-18 4-23 12z" fill="${hairC}"/>` : hair(style, hairC)}
<circle cx="42" cy="50" r="2.4" fill="#0f172a"/><circle cx="58" cy="50" r="2.4" fill="#0f172a"/>
<path d="M43 61c4 4 10 4 14 0" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
${extra(acc)}
</svg>`;
}

const CACHE = {};
export const AVATAR_KEYS = DEF.map((_, i) => `av-${i + 1}`);

/** URL (data:) de l'avatar illustré */
export function avatarURL(key) {
  const i = Number(String(key || '').replace('av-', '')) - 1;
  if (!(i >= 0 && i < DEF.length)) return null;
  return CACHE[key] ||= 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(DEF[i], i).replace(/\n/g, ''));
}

/** Image à afficher pour un utilisateur : photo, avatar ou rien (initiales) */
export function userPic(u) {
  if (!u) return null;
  if (u.avatar && u.avatar.startsWith('av-')) return avatarURL(u.avatar);
  if (u.avatar === 'initiales') return null;
  return u.photo || null;
}

/** Nom affiché */
export function displayName(u) {
  if (!u) return '';
  const full = [u.prenom, u.nom].filter(Boolean).join(' ').trim();
  return full || u.nom_complet || u.email || '';
}
