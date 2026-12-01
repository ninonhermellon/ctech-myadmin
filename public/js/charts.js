// Graphiques SVG légers (sans dépendance, fonctionnent hors-ligne)
import { esc, compact, num } from './utils.js';

let tip;
function showTip(e, html) {
  if (!tip) { tip = document.createElement('div'); tip.className = 'chart-tip'; document.body.appendChild(tip); }
  tip.innerHTML = html; tip.style.display = 'block';
  const x = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8);
  tip.style.left = x + 'px'; tip.style.top = (e.clientY - tip.offsetHeight - 10) + 'px';
}
function hideTip() { if (tip) tip.style.display = 'none'; }
export function bindTips(root) {
  root.querySelectorAll('[data-tip]').forEach(el => {
    el.addEventListener('mousemove', e => showTip(e, el.dataset.tip));
    el.addEventListener('mouseleave', hideTip);
  });
}

/** Anneau : segments [{label, value, color}] */
export function donut(segments, { center = '', sub = '', thickness = 22 } = {}) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  const R = 80, C = 2 * Math.PI * R;
  let offset = 0;
  const gap = segments.filter(s => s.value > 0).length > 1 ? 3 : 0;
  const arcs = segments.map(s => {
    const len = (s.value / total) * C;
    const dash = Math.max(0, len - gap);
    const el = `<circle r="${R}" cx="100" cy="100" fill="none" stroke="${s.color}" stroke-width="${thickness}" stroke-linecap="butt"
      stroke-dasharray="${dash} ${C - dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 100 100)"
      data-tip="${esc(s.label)} : <b>${num(s.value)}</b> (${Math.round(s.value / total * 100)}%)" style="cursor:pointer"></circle>`;
    offset += len; return el;
  }).join('');
  return `<div class="donut-wrap"><svg viewBox="0 0 200 200" class="chart" role="img">
    <circle r="${R}" cx="100" cy="100" fill="none" stroke="var(--surface-3)" stroke-width="${thickness}"></circle>${arcs}</svg>
    <div class="donut-center"><b>${center}</b><span>${esc(sub)}</span></div></div>`;
}

export function legend(items) {
  return `<div class="legend">${items.map(i => `<span><i style="background:${i.color}"></i>${esc(i.label)}${i.value !== undefined ? ` : <b>${i.value}</b>` : ''}</span>`).join('')}</div>`;
}

/** Courbes : series [{label, color, values[]}], labels[] */
export function lineChart(labels, series, { height = 220, money = true, area = true } = {}) {
  const W = 640, H = height, P = { l: 44, r: 12, t: 14, b: 26 };
  const all = series.flatMap(s => s.values);
  const max = Math.max(1, ...all) * 1.12;
  const min = Math.min(0, ...all) * 1.12;
  const n = labels.length;
  const x = i => P.l + (n === 1 ? (W - P.l - P.r) / 2 : i * (W - P.l - P.r) / (n - 1));
  const y = v => H - P.b - ((v - min) / (max - min)) * (H - P.t - P.b);
  const ticks = 4;
  let grid = '';
  for (let i = 0; i <= ticks; i++) {
    const v = min + (max - min) / ticks * i;
    grid += `<line class="grid-line" x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${P.l - 8}" y="${y(v) + 4}" text-anchor="end">${compact(v)}</text>`;
  }
  const xl = labels.map((l, i) => `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${esc(l)}</text>`).join('');
  const smooth = pts => pts.reduce((d, p, i, a) => {
    if (i === 0) return `M${p[0]},${p[1]}`;
    const [px, py] = a[i - 1]; const cx = (px + p[0]) / 2;
    return d + ` C${cx},${py} ${cx},${p[1]} ${p[0]},${p[1]}`;
  }, '');
  const paths = series.map((s, si) => {
    const pts = s.values.map((v, i) => [x(i), y(v)]);
    const d = smooth(pts);
    const gid = `g${Math.random().toString(36).slice(2, 8)}`;
    return `${area ? `<defs><linearGradient id="${gid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity=".22"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient></defs>
      <path d="${d} L${x(n - 1)},${y(Math.max(0, min))} L${x(0)},${y(Math.max(0, min))} Z" fill="url(#${gid})"/>` : ''}
      <path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.5" ${si > 0 ? 'stroke-dasharray="6 5"' : ''}/>`;
  }).join('');
  const hits = labels.map((l, i) => {
    const html = `<b>${esc(l)}</b><br>` + series.map(s => `<span style="color:${s.color}">●</span> ${esc(s.label)} : ${money ? num(s.values[i]) + ' FCFA' : num(s.values[i])}`).join('<br>');
    const w = (W - P.l - P.r) / Math.max(1, n - 1);
    return `<rect x="${x(i) - w / 2}" y="${P.t}" width="${w}" height="${H - P.t - P.b}" fill="transparent" data-tip="${esc(html)}"/>
      ${series.map(s => `<circle cx="${x(i)}" cy="${y(s.values[i])}" r="3.5" fill="var(--surface)" stroke="${s.color}" stroke-width="2" pointer-events="none"/>`).join('')}`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" preserveAspectRatio="none" style="height:auto">${grid}${xl}${paths}${hits}</svg>`;
}

/** Barres verticales groupées */
export function barChart(labels, series, { height = 220, money = true } = {}) {
  const W = 640, H = height, P = { l: 44, r: 8, t: 12, b: 28 };
  const max = Math.max(1, ...series.flatMap(s => s.values)) * 1.12;
  const n = labels.length, groupW = (W - P.l - P.r) / n, bw = Math.min(26, (groupW * .7) / series.length);
  const y = v => H - P.b - (v / max) * (H - P.t - P.b);
  let grid = '';
  for (let i = 0; i <= 4; i++) { const v = max / 4 * i; grid += `<line class="grid-line" x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${P.l - 8}" y="${y(v) + 4}" text-anchor="end">${compact(v)}</text>`; }
  const bars = labels.map((l, i) => {
    const gx = P.l + i * groupW + (groupW - bw * series.length) / 2;
    return series.map((s, si) => {
      const v = s.values[i]; const h = H - P.b - y(v);
      return `<rect x="${gx + si * bw}" y="${y(v)}" width="${bw - 3}" height="${Math.max(0, h)}" rx="5" fill="${s.color}"
        data-tip="<b>${esc(l)}</b><br>${esc(s.label)} : ${money ? num(v) + ' FCFA' : num(v)}" style="cursor:pointer"/>`;
    }).join('') + `<text x="${P.l + i * groupW + groupW / 2}" y="${H - 8}" text-anchor="middle">${esc(l.length > 12 ? l.slice(0, 11) + '…' : l)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img">${grid}${bars}</svg>`;
}

/** Barres horizontales de progression (style « Invoice overview ») */
export function barList(items, { money = false } = {}) {
  const max = Math.max(1, ...items.map(i => i.max ?? i.value));
  return `<div class="bar-list">${items.map(i => `
    <div class="bar-item"><div class="row"><b>${esc(i.label)}</b><span class="muted">${i.right ?? (money ? num(i.value) + ' FCFA' : num(i.value))}</span></div>
    <div class="progress lg striped"><span style="width:${Math.max(2, (i.value / (i.max ?? max)) * 100)}%;background-color:${i.color}"></span></div></div>`).join('')}</div>`;
}
