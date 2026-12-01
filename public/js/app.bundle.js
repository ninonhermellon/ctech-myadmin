(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // public/js/config.js
  var ENV;
  var init_config = __esm({
    "public/js/config.js"() {
      ENV = Object.assign({ SUPABASE_URL: "", SUPABASE_ANON_KEY: "" }, window.CTECH_ENV || {});
    }
  });

  // public/js/auth.js
  function setCurrentUser(p) {
    current = p;
  }
  function me() {
    return current;
  }
  function can(module, action = "r", u = current) {
    if (!u || u.actif === false) return false;
    if (u.role === "super_admin") return true;
    const mod = MODULES.find((m) => m.key === module);
    if (!mod || !mod.actions.includes(action)) return false;
    if (SUPER_ONLY[module]?.includes(action)) return false;
    if (u.role === "admin") return true;
    const perms = u.permissions || {};
    return (perms[module] || "").includes(action);
  }
  function canManageUser(target, u = current) {
    if (!u) return false;
    if (u.role === "super_admin") return true;
    if (!can("utilisateurs", "u", u)) return false;
    if (target.role === "super_admin") return false;
    if (u.role === "standard" && target.role !== "standard") return false;
    return target.site_id === u.site_id;
  }
  function assignableRoles(u = current) {
    if (u?.role === "super_admin") return ["super_admin", "admin", "standard"];
    if (u?.role === "admin") return ["standard"];
    return ["standard"];
  }
  var ROLES, ACTIONS, MODULES, SUPER_ONLY, current, isSuper, isAdmin, siteScope, DEFAULT_STANDARD_PERMS;
  var init_auth = __esm({
    "public/js/auth.js"() {
      ROLES = {
        super_admin: { label: "Super Administrateur", desc: "Directeur G\xE9n\xE9ral, administrateur de l'application", tone: "danger", icon: "fa-crown" },
        admin: { label: "Administrateur", desc: "Chef de centre, superviseur de site", tone: "primary", icon: "fa-user-shield" },
        standard: { label: "Standard", desc: "Personnel administratif", tone: "success", icon: "fa-user" }
      };
      ACTIONS = { r: "Voir", c: "Cr\xE9er", u: "Modifier", d: "Supprimer" };
      MODULES = [
        { key: "dashboard", label: "Tableau de bord", group: "G\xE9n\xE9ral", actions: "r" },
        { key: "inscriptions", label: "Inscriptions & \xE9tudiants", group: "Inscription", actions: "rcud" },
        { key: "filieres", label: "Secteurs & fili\xE8res", group: "Scolarit\xE9", actions: "rcud" },
        { key: "cours", label: "Cours (catalogue des modules)", group: "Scolarit\xE9", actions: "rcud" },
        { key: "formateurs", label: "Formateurs", group: "Scolarit\xE9", actions: "rcud" },
        { key: "emploi_temps", label: "Emploi du temps", group: "Scolarit\xE9", actions: "rcud" },
        { key: "emargement", label: "Suivi des cours (cahier d'\xE9margement)", group: "Scolarit\xE9", actions: "rcud" },
        { key: "pointage", label: "Pointage des formateurs", group: "Scolarit\xE9 \xB7 Finances", actions: "rcud" },
        { key: "evaluations", label: "Devoirs, examens & expos\xE9s", group: "Scolarit\xE9", actions: "rcud" },
        { key: "encaissements", label: "Encaissements", group: "Finances", actions: "rcud" },
        { key: "decaissements", label: "D\xE9caissements", group: "Finances", actions: "rcud" },
        { key: "solde", label: "Solde & tr\xE9sorerie", group: "Finances", actions: "r" },
        { key: "rapports", label: "Rapports financiers (caisse)", group: "Finances", actions: "rcud" },
        { key: "fonds_dg", label: "Fonds sp\xE9cial DG (transferts)", group: "Finances", actions: "rcud" },
        { key: "clotures", label: "Cl\xF4ture de caisse journali\xE8re", group: "Finances", actions: "rcu" },
        { key: "budgets", label: "Budgets mensuels", group: "Finances", actions: "r" },
        { key: "diplomes", label: "Dipl\xF4mes", group: "Dipl\xF4mes", actions: "rcud" },
        { key: "utilisateurs", label: "Utilisateurs", group: "Utilisateurs", actions: "rcud" },
        { key: "parametres", label: "Param\xE8tres", group: "Param\xE8tres", actions: "ru" }
      ];
      SUPER_ONLY = {
        filieres: "cud",
        // catalogue & tarifs communs
        parametres: "u"
        // paramètres globaux, sites, sessions
      };
      current = null;
      isSuper = (u = current) => u?.role === "super_admin";
      isAdmin = (u = current) => u?.role === "admin";
      siteScope = (u = current) => u && u.role !== "super_admin" ? u.site_id : null;
      DEFAULT_STANDARD_PERMS = { dashboard: "r", inscriptions: "rc", filieres: "r", cours: "r", formateurs: "r", emploi_temps: "r", emargement: "rc", evaluations: "r", encaissements: "rc" };
    }
  });

  // public/js/ui.js
  function toast(message, type = "success", ms = 3200) {
    const icons = { success: "fa-circle-check", error: "fa-circle-exclamation", info: "fa-circle-info" };
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><span>${esc(message)}</span>`;
    document.getElementById("toasts").appendChild(el);
    setTimeout(() => {
      el.style.transition = "opacity .3s";
      el.style.opacity = "0";
      setTimeout(() => el.remove(), 300);
    }, ms);
  }
  function modal({ title = "", body = "", footer = "", size = "", drawer = false, onClose } = {}) {
    const overlay = document.createElement("div");
    overlay.className = `overlay ${drawer ? "drawer-overlay" : ""}`;
    overlay.innerHTML = `
    <div class="${drawer ? "drawer" : "modal"} ${size}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      ${title ? `<div class="modal-head"><h3>${title}</h3><button class="icon-btn sm" data-close aria-label="Fermer"><i class="fa-solid fa-xmark"></i></button></div>` : ""}
      <div class="modal-body">${body}</div>
      ${footer ? `<div class="modal-foot">${footer}</div>` : ""}
    </div>`;
    const prevFocus = document.activeElement;
    const close = () => {
      overlay.remove();
      document.removeEventListener("keydown", onKey);
      if (--openCount <= 0) {
        openCount = 0;
        document.body.style.overflow = "";
      }
      prevFocus?.focus?.();
      onClose?.();
    };
    const onKey = (e) => {
      if (e.key === "Escape" && overlay === document.querySelector(".overlay:last-of-type")) close();
    };
    overlay.addEventListener("mousedown", (e) => {
      if (e.target === overlay) close();
    });
    overlay.addEventListener("click", (e) => {
      if (e.target.closest("[data-close]")) close();
    });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(overlay);
    document.body.style.overflow = "hidden";
    openCount++;
    setTimeout(() => overlay.querySelector("input:not([type=hidden]):not([readonly]), select, textarea, .btn-primary, [data-close]")?.focus(), 50);
    return { el: overlay, body: overlay.querySelector(".modal-body"), close };
  }
  function confirmDialog({ title = "Confirmer", message = "", confirmLabel = "Confirmer", cancelLabel = "Annuler", tone = "danger", icon = "fa-exclamation" } = {}) {
    return new Promise((resolve) => {
      let done = false;
      const m = modal({
        size: "sm",
        body: `<div class="dialog">
        <div class="dialog-icon tone-${tone}"><i class="fa-solid ${icon}"></i></div>
        <h3>${esc(title)}</h3><p>${message}</p>
        <div class="dialog-actions">
          <button class="btn btn-ghost" data-act="no">${esc(cancelLabel)}</button>
          <button class="btn ${tone === "danger" ? "btn-danger" : "btn-primary"}" data-act="yes">${esc(confirmLabel)}</button>
        </div></div>`,
        onClose: () => {
          if (!done) resolve(false);
        }
      });
      m.el.classList.add("center-sm");
      m.el.querySelector(".modal").style.borderRadius = "1.75rem";
      m.el.querySelector("[data-act=no]").onclick = () => {
        done = true;
        resolve(false);
        m.close();
      };
      m.el.querySelector("[data-act=yes]").onclick = () => {
        done = true;
        resolve(true);
        m.close();
      };
      setTimeout(() => m.el.querySelector("[data-act=no]").focus(), 60);
    });
  }
  function formModal({ title, body, submitLabel = "Enregistrer", size = "", onSubmit, onMount, drawer = false, extraFooter = "" }) {
    const m = modal({
      title,
      size,
      drawer,
      body: `<form id="mf" novalidate>${body}<button type="submit" hidden></button></form>`,
      footer: `${extraFooter}<button class="btn btn-ghost" data-close type="button">Annuler</button>
             <button class="btn btn-primary" type="button" data-submit><i class="fa-solid fa-check"></i> ${esc(submitLabel)}</button>`
    });
    const form2 = m.el.querySelector("#mf");
    const btn = m.el.querySelector("[data-submit]");
    const submit = async () => {
      if (!form2.reportValidity()) return;
      btn.disabled = true;
      const prev = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enregistrement\u2026';
      try {
        await onSubmit(form2, m);
        m.close();
      } catch (e) {
        console.error(e);
        toast(e.message || "Une erreur est survenue", "error", 5e3);
      } finally {
        btn.disabled = false;
        btn.innerHTML = prev;
      }
    };
    btn.onclick = submit;
    form2.addEventListener("submit", (e) => {
      e.preventDefault();
      submit();
    });
    onMount?.(form2, m);
    return m;
  }
  function dropdown(anchor, html, { align = "right", width } = {}) {
    document.querySelectorAll(".dropdown").forEach((d) => d.remove());
    const dd = document.createElement("div");
    dd.className = "dropdown";
    dd.innerHTML = html;
    if (width) dd.style.width = width;
    document.body.appendChild(dd);
    const r = anchor.getBoundingClientRect();
    const w = dd.offsetWidth;
    let left = align === "right" ? r.right - w : r.left;
    left = Math.max(8, Math.min(left, innerWidth - w - 8));
    dd.style.left = left + "px";
    dd.style.top = Math.min(r.bottom + 8, innerHeight - dd.offsetHeight - 8) + scrollY + "px";
    const off = (e) => {
      if (!dd.contains(e.target) && !anchor.contains(e.target)) {
        dd.remove();
        document.removeEventListener("mousedown", off);
      }
    };
    setTimeout(() => document.addEventListener("mousedown", off));
    dd.addEventListener("click", (e) => {
      if (e.target.closest("a,button")) setTimeout(() => dd.remove(), 0);
    });
    return dd;
  }
  function avatar(name, photo, cls = "") {
    return `<span class="avatar ${cls}">${photo ? `<img src="${esc(photo)}" alt="" loading="lazy">` : esc(initials(name))}</span>`;
  }
  function empty(text = "Aucune donn\xE9e", icon = "fa-inbox", action = "") {
    return `<div class="empty"><i class="fa-solid ${icon}"></i><p>${esc(text)}</p>${action ? `<div class="mt-2">${action}</div>` : ""}</div>`;
  }
  function printDoc(html, { landscape = false, title = "Document" } = {}) {
    const base2 = new URL(".", location.href).href;
    return `<!doctype html><html lang="fr" data-theme="light"><head><meta charset="utf-8"><title>${esc(title)}</title>
<base href="${base2}">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap">
<link rel="stylesheet" href="css/app.css">
<style>@page{size:A4 ${landscape ? "landscape" : "portrait"};margin:8mm}
html,body{background:#fff!important;margin:0}
body.printing{padding:6mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body.printing .print-area{display:block!important}
@media print{body.printing{padding:0}}
@media screen{body.printing .od-page,body.printing .doc-page{box-shadow:0 2px 14px rgba(0,0,0,.12);padding:6mm;margin:0 auto 8mm;max-width:${landscape ? "281mm" : "194mm"}}}</style>
</head><body class="printing"><div class="print-area">${html}</div></body></html>`;
  }
  function whenReady(frame) {
    return new Promise((resolve) => {
      const doc = frame.contentDocument;
      const imgs = [...doc.images];
      const fonts = doc.fonts ? doc.fonts.ready.catch(() => {
      }) : Promise.resolve();
      Promise.all([fonts, ...imgs.map((i) => i.complete ? 1 : new Promise((r) => {
        i.onload = i.onerror = r;
      }))]).then(() => setTimeout(resolve, 150));
    });
  }
  function printFrame(frame, title) {
    try {
      frame.contentWindow.focus();
      frame.contentWindow.print();
    } catch (e) {
      const w = window.open("", "_blank");
      if (!w) return toast("Autorisez les fen\xEAtres pop-up pour imprimer", "error");
      w.document.write(frame.contentDocument.documentElement.outerHTML);
      w.document.close();
      w.onload = () => {
        w.focus();
        w.print();
      };
    }
  }
  function printHTML(html, { landscape = false, title = "Aper\xE7u avant impression", direct = false } = {}) {
    const m = modal({
      title: `<i class="fa-solid fa-print c-primary"></i> ${esc(title)}`,
      size: "xl",
      body: `<div class="print-preview"><iframe title="Aper\xE7u du document"></iframe></div>`,
      footer: `<span class="small muted grow"><i class="fa-solid fa-circle-info"></i> Format A4 ${landscape ? "paysage" : "portrait"} \xB7 choisissez \xAB Enregistrer en PDF \xBB pour obtenir un fichier.</span>
      <button class="btn btn-ghost" data-close>Fermer</button><button class="btn btn-primary" data-print disabled><i class="fa-solid fa-print"></i> Imprimer / PDF</button>`
    });
    const frame = m.el.querySelector("iframe");
    const btn = m.el.querySelector("[data-print]");
    frame.srcdoc = printDoc(html, { landscape, title });
    frame.onload = async () => {
      await whenReady(frame);
      btn.disabled = false;
      if (direct) printFrame(frame, title);
    };
    btn.onclick = () => printFrame(frame, title);
    return m;
  }
  function paginate(rows, page, perPage = 15) {
    const pages = Math.max(1, Math.ceil(rows.length / perPage));
    page = Math.min(Math.max(1, page), pages);
    return { rows: rows.slice((page - 1) * perPage, page * perPage), page, pages, total: rows.length, from: rows.length ? (page - 1) * perPage + 1 : 0, to: Math.min(page * perPage, rows.length) };
  }
  function pager(p) {
    return `<div class="pagination"><span>${p.from}\u2013${p.to} sur ${p.total}</span>
    <div class="flex"><button class="icon-btn sm" data-page="${p.page - 1}" ${p.page <= 1 ? "disabled" : ""} aria-label="Page pr\xE9c\xE9dente"><i class="fa-solid fa-chevron-left"></i></button>
    <span>Page ${p.page} / ${p.pages}</span>
    <button class="icon-btn sm" data-page="${p.page + 1}" ${p.page >= p.pages ? "disabled" : ""} aria-label="Page suivante"><i class="fa-solid fa-chevron-right"></i></button></div></div>`;
  }
  var openCount, badge;
  var init_ui = __esm({
    "public/js/ui.js"() {
      init_utils();
      openCount = 0;
      badge = (label, tone = "primary", plain = false) => `<span class="badge tone-${tone} ${plain ? "plain" : ""}">${esc(label)}</span>`;
    }
  });

  // public/js/exporter.js
  var exporter_exports = {};
  __export(exporter_exports, {
    FORMATS: () => FORMATS,
    exportAs: () => exportAs,
    exportDialog: () => exportDialog,
    importDialog: () => importDialog,
    readTable: () => readTable,
    saveChunks: () => saveChunks,
    titleFromFilename: () => titleFromFilename,
    writeCSV: () => writeCSV
  });
  function loadScript(file) {
    return loaded[file] || (loaded[file] = new Promise((res, rej) => {
      const sc = document.createElement("script");
      sc.src = VENDOR + file;
      sc.onload = res;
      sc.onerror = () => {
        delete loaded[file];
        rej(new Error("Module d'export indisponible (connexion requise au premier usage)."));
      };
      document.head.appendChild(sc);
    }));
  }
  function titleFromFilename(filename) {
    const base2 = filename.replace(/\.[a-z]+$/i, "");
    const key = Object.keys(TITLES).sort((a, b) => b.length - a.length).find((k2) => base2.startsWith(k2));
    const rest = key ? base2.slice(key.length).replace(/^-/, "") : "";
    return (key ? TITLES[key] : base2.replace(/[-_]/g, " ")) + (rest ? ` (${rest.replace(/_/g, " \u2192 ")})` : "");
  }
  function matrix(rows, columns) {
    return rows.map((r) => columns.map((c) => {
      const v = typeof c.value === "function" ? c.value(r) : r[c.value];
      return v == null ? "" : v;
    }));
  }
  function writeCSV(filename, rows, columns) {
    const lines = [columns.map((c) => c.label), ...matrix(rows, columns)].map((l) => l.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(";"));
    save(new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" }), filename.replace(/\.\w+$/, "") + ".csv");
  }
  async function writeXLSX(filename, rows, columns, title) {
    const ExcelJS = await loadExcel();
    const settings = await store.settings().catch(() => ({}));
    const wb = new ExcelJS.Workbook();
    wb.creator = "C-Tech MyAdmin";
    wb.created = /* @__PURE__ */ new Date();
    const ws = wb.addWorksheet(title.slice(0, 31).replace(/[\\/*?:[\]]/g, " "), { views: [{ state: "frozen", ySplit: 4 }] });
    ws.mergeCells(1, 1, 1, Math.max(1, columns.length));
    ws.getCell(1, 1).value = `${settings.nom_long || "Institut Congo Technologie"} \u2014 ${title}`;
    ws.getCell(1, 1).font = { bold: true, size: 14, color: { argb: "FF1E4FA1" } };
    ws.mergeCells(2, 1, 2, Math.max(1, columns.length));
    ws.getCell(2, 1).value = `Export\xE9 le ${(/* @__PURE__ */ new Date()).toLocaleString("fr-FR")} par ${me()?.nom_complet || ""} \xB7 ${rows.length} ligne(s)`;
    ws.getCell(2, 1).font = { italic: true, size: 9, color: { argb: "FF64748B" } };
    const head = ws.getRow(4);
    columns.forEach((c, i) => {
      const cell = head.getCell(i + 1);
      cell.value = c.label;
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1E4FA1" } };
      cell.alignment = { vertical: "middle", wrapText: true };
    });
    head.height = 22;
    matrix(rows, columns).forEach((vals, ri) => {
      const row = ws.getRow(5 + ri);
      vals.forEach((v, i) => {
        const cell = row.getCell(i + 1);
        cell.value = isNum(v) ? Number(v) : clean(v);
        if (isNum(v) && Math.abs(Number(v)) >= 1e3) cell.numFmt = "#,##0";
        if (ri % 2) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1F5F9" } };
      });
    });
    ws.autoFilter = { from: { row: 4, column: 1 }, to: { row: 4 + rows.length, column: columns.length } };
    columns.forEach((c, i) => {
      const len = Math.max(c.label.length, ...matrix(rows.slice(0, 300), [c]).map((v) => String(v[0]).length));
      ws.getColumn(i + 1).width = Math.min(60, Math.max(8, len + 2));
    });
    const raw = wb.addWorksheet("_donnees", { state: "veryHidden" });
    raw.getCell(1, 1).value = "CTECH-DATA";
    raw.getCell(1, 2).value = b64(JSON.stringify({ columns: columns.map((c) => c.label), rows: matrix(rows, columns) }));
    save(new Blob([await wb.xlsx.writeBuffer()], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), filename.replace(/\.\w+$/, "") + ".xlsx");
  }
  async function writeDOCX(filename, rows, columns, title) {
    const JSZip = await loadZip();
    const settings = await store.settings().catch(() => ({}));
    const land = columns.length > 6;
    const W = land ? 15840 : 12240, H = land ? 12240 : 15840, margin = 720, usable = W - 2 * margin;
    const cw = Math.floor(usable / Math.max(1, columns.length));
    const para = (t, { b = false, sz = 20, color = "000000", align = "left" } = {}) => `<w:p><w:pPr><w:jc w:val="${align}"/><w:spacing w:after="60"/></w:pPr><w:r><w:rPr>${b ? "<w:b/>" : ""}<w:color w:val="${color}"/><w:sz w:val="${sz}"/></w:rPr><w:t xml:space="preserve">${xml(t)}</w:t></w:r></w:p>`;
    const cell = (t, head, shade) => `<w:tc><w:tcPr><w:tcW w:w="${cw}" w:type="dxa"/>${head ? '<w:shd w:val="clear" w:color="auto" w:fill="1E4FA1"/>' : shade ? '<w:shd w:val="clear" w:color="auto" w:fill="F1F5F9"/>' : ""}</w:tcPr><w:p><w:pPr><w:spacing w:after="0"/></w:pPr><w:r><w:rPr>${head ? '<w:b/><w:color w:val="FFFFFF"/>' : ""}<w:sz w:val="${columns.length > 8 ? 14 : 17}"/></w:rPr><w:t xml:space="preserve">${xml(t)}</w:t></w:r></w:p></w:tc>`;
    const border = (s) => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="94A3B8"/>`;
    const table = `<w:tbl><w:tblPr><w:tblW w:w="${usable}" w:type="dxa"/><w:tblBorders>${["top", "left", "bottom", "right", "insideH", "insideV"].map(border).join("")}</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr>
    <w:tblGrid>${columns.map(() => `<w:gridCol w:w="${cw}"/>`).join("")}</w:tblGrid>
    <w:tr><w:trPr><w:tblHeader/></w:trPr>${columns.map((c) => cell(c.label, true)).join("")}</w:tr>
    ${matrix(rows, columns).map((r, i) => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${r.map((v) => cell(v, false, i % 2)).join("")}</w:tr>`).join("")}</w:tbl>`;
    const body = para("R\xC9PUBLIQUE DU CONGO", { b: true, sz: 18, align: "center" }) + para((settings.nom_long || "Institut Congo Technologie").toUpperCase(), { b: true, sz: 26, color: "1E4FA1", align: "center" }) + para(title.toUpperCase(), { b: true, sz: 24, align: "center" }) + para(`Export\xE9 le ${(/* @__PURE__ */ new Date()).toLocaleString("fr-FR")} \xB7 ${rows.length} ligne(s)`, { sz: 16, color: "64748B", align: "center" }) + table + para(`CTECH-DATA:${b64(JSON.stringify({ columns: columns.map((c) => c.label), rows: matrix(rows, columns) }))}`, { sz: 2, color: "FFFFFF" });
    const zip = new JSZip();
    zip.file("[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
    zip.file("_rels/.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    zip.file("word/document.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="${W}" w:h="${H}"${land ? ' w:orient="landscape"' : ""}/><w:pgMar w:top="${margin}" w:right="${margin}" w:bottom="${margin}" w:left="${margin}" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>`);
    save(await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }), filename.replace(/\.\w+$/, "") + ".docx");
  }
  async function writePDF(filename, rows, columns, title) {
    const jsPDF = await loadPDF();
    const settings = await store.settings().catch(() => ({}));
    const land = columns.length > 6;
    const doc = new jsPDF({ orientation: land ? "landscape" : "portrait", unit: "mm", format: "a4" });
    const W = doc.internal.pageSize.getWidth();
    try {
      const img = await fetch("assets/img/logo.png").then((r) => r.blob()).then((b) => new Promise((r) => {
        const f = new FileReader();
        f.onload = () => r(f.result);
        f.readAsDataURL(b);
      }));
      doc.addImage(img, "PNG", 12, 8, 16, 16);
    } catch {
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(30, 79, 161);
    doc.text(clean((settings.nom_long || "Institut Congo Technologie").toUpperCase()), W / 2, 13, { align: "center" });
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(clean(title.toUpperCase()), W / 2, 20, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.text(clean(`Export\xE9 le ${(/* @__PURE__ */ new Date()).toLocaleString("fr-FR")} par ${me()?.nom_complet || ""} \xB7 ${rows.length} ligne(s)`), W / 2, 25, { align: "center" });
    window.autoTable(doc, {
      startY: 29,
      head: [columns.map((c) => clean(c.label))],
      body: matrix(rows, columns).map((r) => r.map(clean)),
      styles: { fontSize: columns.length > 9 ? 6.5 : columns.length > 6 ? 7.5 : 8.5, cellPadding: 1.4, overflow: "linebreak" },
      headStyles: { fillColor: [30, 79, 161], textColor: 255, fontStyle: "bold" },
      alternateRowStyles: { fillColor: [241, 245, 249] },
      margin: { left: 10, right: 10 },
      didDrawPage: (d) => {
        doc.setFontSize(7);
        doc.setTextColor(120);
        doc.text(`C-Tech MyAdmin \xB7 page ${d.pageNumber}`, W - 10, doc.internal.pageSize.getHeight() - 6, { align: "right" });
      }
    });
    doc.setDocumentProperties({ title: clean(title), author: "C-Tech MyAdmin", keywords: "CTECH-DATA:" + b64(JSON.stringify({ columns: columns.map((c) => c.label), rows: matrix(rows, columns) })) });
    doc.save(filename.replace(/\.\w+$/, "") + ".pdf");
  }
  async function exportAs(format, filename, rows, columns, title = titleFromFilename(filename)) {
    if (!rows.length) toast("Aucune ligne \xE0 exporter : le fichier ne contiendra que les en-t\xEAtes", "info");
    if (format === "csv") return writeCSV(filename, rows, columns);
    if (format === "xlsx") return writeXLSX(filename, rows, columns, title);
    if (format === "docx") return writeDOCX(filename, rows, columns, title);
    if (format === "pdf") return writePDF(filename, rows, columns, title);
  }
  function exportDialog(filename, rows, columns, { title } = {}) {
    title || (title = titleFromFilename(filename));
    const m = modal({
      title: `<i class="fa-solid fa-file-export c-primary"></i> Exporter \u2014 ${esc(title)}`,
      body: `<p class="small muted mb-2">${rows.length} ligne(s) \xB7 ${columns.length} colonne(s)</p>
      <div class="export-grid">${Object.entries(FORMATS).map(([k2, f]) => `<button class="export-opt" data-fmt="${k2}"><i class="fa-solid ${f.icon}" style="color:${f.color}"></i><b>${f.label}</b><span>${f.desc}</span></button>`).join("")}</div>`
    });
    m.el.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-fmt]");
      if (!b) return;
      b.disabled = true;
      const old = b.innerHTML;
      b.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i><b>Pr\xE9paration\u2026</b>';
      try {
        await exportAs(b.dataset.fmt, filename, rows, columns, title);
        toast(`Export ${FORMATS[b.dataset.fmt].label} t\xE9l\xE9charg\xE9`);
        m.close();
      } catch (err) {
        console.error(err);
        toast(err.message, "error", 6e3);
        b.disabled = false;
        b.innerHTML = old;
      }
    });
  }
  function parseCSV(text) {
    const first = text.split(/\r?\n/)[0] || "";
    const sep = [";", "	", ","].sort((a, b) => first.split(b).length - first.split(a).length)[0];
    const rows = [];
    let row = [], cur = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (c === '"') q = false;
        else cur += c;
        continue;
      }
      if (c === '"') q = true;
      else if (c === sep) {
        row.push(cur.trim());
        cur = "";
      } else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cur.trim());
        if (row.some(Boolean)) rows.push(row);
        row = [];
        cur = "";
      } else cur += c;
    }
    row.push(cur.trim());
    if (row.some(Boolean)) rows.push(row);
    return rows;
  }
  async function readTable(file) {
    const ext = file.name.split(".").pop().toLowerCase();
    if (ext === "csv" || ext === "txt") return parseCSV((await file.text()).replace(/^﻿/, ""));
    if (ext === "xlsx") {
      const ExcelJS = await loadExcel();
      const wb = new ExcelJS.Workbook();
      await wb.xlsx.load(await file.arrayBuffer());
      const raw = wb.getWorksheet("_donnees");
      if (raw && raw.getCell(1, 1).value === "CTECH-DATA") {
        const d = JSON.parse(unb64(raw.getCell(1, 2).value));
        return [d.columns, ...d.rows];
      }
      const ws = wb.worksheets.find((w) => w.state === "visible" || !w.state) || wb.worksheets[0];
      const out = [];
      ws.eachRow({ includeEmpty: false }, (row) => {
        const vals = [];
        row.eachCell({ includeEmpty: true }, (c, i) => {
          let v = c.value;
          if (v && typeof v === "object") v = v instanceof Date ? iso(v) : v.text ?? v.result ?? v.richText?.map((t) => t.text).join("") ?? "";
          vals[i - 1] = v == null ? "" : String(v).trim();
        });
        if (vals.some(Boolean)) out.push(vals);
      });
      return out;
    }
    if (ext === "docx") {
      const JSZip = await loadZip();
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const x = await zip.file("word/document.xml").async("string");
      const emb = embedded(x);
      if (emb) return emb;
      const dom = new DOMParser().parseFromString(x, "application/xml");
      const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
      const tbl = dom.getElementsByTagNameNS(W, "tbl")[0];
      if (!tbl) throw new Error("Aucun tableau trouv\xE9 dans ce document Word.");
      return [...tbl.getElementsByTagNameNS(W, "tr")].map((tr) => [...tr.getElementsByTagNameNS(W, "tc")].map((tc) => [...tc.getElementsByTagNameNS(W, "t")].map((t) => t.textContent).join("").trim()));
    }
    if (ext === "pdf") {
      const txt = new TextDecoder("latin1").decode(await file.arrayBuffer());
      const emb = embedded(txt);
      if (!emb) throw new Error("Ce PDF ne contient pas de donn\xE9es lisibles : seuls les PDF export\xE9s par C-Tech MyAdmin peuvent \xEAtre r\xE9import\xE9s. Utilisez de pr\xE9f\xE9rence Excel, Word ou CSV.");
      return emb;
    }
    throw new Error("Format non pris en charge : utilisez un fichier PDF, DOCX, XLSX ou CSV.");
  }
  function importDialog(spec) {
    let parsed = null;
    const m = modal({
      title: `<i class="fa-solid fa-file-import c-primary"></i> Importer \u2014 ${esc(spec.title)}`,
      size: "lg",
      body: `<div class="stack">
      <p class="small muted">Formats accept\xE9s : <b>Excel (XLSX)</b>, <b>Word (DOCX, premier tableau)</b>, <b>CSV</b> et <b>PDF export\xE9 par C-Tech MyAdmin</b>. La premi\xE8re ligne doit contenir les en-t\xEAtes de colonnes.</p>
      <div class="small"><b>Colonnes reconnues :</b> ${spec.columns.map((c) => `<span class="tag" style="margin:.1rem">${esc(c.label)}${c.required ? " *" : ""}</span>`).join(" ")}</div>
      <div class="flex flex-wrap" style="gap:.5rem"><label class="btn btn-primary" style="cursor:pointer"><i class="fa-solid fa-folder-open"></i> Choisir un fichier<input type="file" id="imp-file" accept=".xlsx,.csv,.docx,.pdf,.txt" hidden></label>
        <button class="btn btn-ghost" id="imp-model"><i class="fa-solid fa-file-excel"></i> T\xE9l\xE9charger le mod\xE8le Excel</button></div>
      <div id="imp-prev"></div></div>`,
      footer: '<button class="btn btn-ghost" data-close>Annuler</button><button class="btn btn-primary" id="imp-go" disabled><i class="fa-solid fa-check"></i> Importer</button>'
    });
    const prev = m.el.querySelector("#imp-prev"), go = m.el.querySelector("#imp-go");
    m.el.querySelector("#imp-model").onclick = () => exportAs("xlsx", `modele-import-${normalize(spec.title).replace(/\s+/g, "-")}.xlsx`, spec.sample || [], spec.columns.map((c) => ({ label: c.label, value: c.key })), `Mod\xE8le d'import \u2014 ${spec.title}`).catch((e) => toast(e.message, "error"));
    m.el.querySelector("#imp-file").onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      prev.innerHTML = '<div class="spinner"></div>';
      go.disabled = true;
      try {
        const table = await readTable(file);
        if (table.length < 2) throw new Error("Le fichier ne contient aucune ligne de donn\xE9es.");
        const head = table[0].map((h) => normalize(String(h).replace(/\s*\*$/, "")));
        const idx = spec.columns.map((c) => head.findIndex((h) => [c.label, c.key, ...c.aliases || []].map((x) => normalize(x)).includes(h)));
        const missing = spec.columns.filter((c, i) => c.required && idx[i] < 0);
        if (missing.length) throw new Error(`Colonne(s) obligatoire(s) absente(s) : ${missing.map((c) => c.label).join(", ")}`);
        const ctx = spec.context ? await spec.context() : {};
        parsed = table.slice(1).map((r, n) => {
          const obj = Object.fromEntries(spec.columns.map((c, i) => [c.key, idx[i] >= 0 ? String(r[idx[i]] ?? "").trim() : ""]));
          try {
            const miss = spec.columns.filter((c) => c.required && !obj[c.key]);
            if (miss.length) throw new Error(`${miss.map((c) => c.label).join(", ")} manquant(s)`);
            return { n: n + 2, obj, rec: spec.build(obj, ctx) };
          } catch (err) {
            return { n: n + 2, obj, error: err.message };
          }
        });
        const ok = parsed.filter((p) => !p.error), ko = parsed.filter((p) => p.error);
        const shown = spec.columns.filter((c, i) => idx[i] >= 0).slice(0, 6);
        prev.innerHTML = `<div class="flex flex-wrap" style="gap:.5rem"><span class="badge tone-success">${ok.length} ligne(s) valide(s)</span>${ko.length ? `<span class="badge tone-danger">${ko.length} ligne(s) en erreur (ignor\xE9es)</span>` : ""}<span class="badge tone-primary plain">${esc(file.name)}</span></div>
        <div class="table-wrap mt-1" style="max-height:20rem;overflow:auto"><table class="table"><thead><tr><th>Ligne</th>${shown.map((c) => `<th>${esc(c.label)}</th>`).join("")}<th>Contr\xF4le</th></tr></thead><tbody>
        ${parsed.slice(0, 200).map((p) => `<tr><td>${p.n}</td>${shown.map((c) => `<td class="small">${esc(p.obj[c.key])}</td>`).join("")}<td class="small ${p.error ? "c-danger" : "c-success"}">${p.error ? esc(p.error) : '<i class="fa-solid fa-check"></i> OK'}</td></tr>`).join("")}</tbody></table></div>
        ${parsed.length > 200 ? `<p class="tiny muted">\u2026 ${parsed.length - 200} ligne(s) suppl\xE9mentaire(s) non affich\xE9e(s).</p>` : ""}`;
        go.disabled = !ok.length;
        go.innerHTML = `<i class="fa-solid fa-check"></i> Importer ${ok.length} ligne(s)`;
      } catch (err) {
        prev.innerHTML = `<div class="list-item" style="background:var(--danger-100,#fee2e2)"><i class="fa-solid fa-triangle-exclamation c-danger"></i><span class="grow small">${esc(err.message)}</span></div>`;
      }
    };
    go.onclick = async () => {
      const recs = parsed.filter((p) => !p.error).map((p) => p.rec);
      go.disabled = true;
      go.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Import en cours\u2026';
      try {
        const n = await spec.save(recs);
        toast(`${n ?? recs.length} ligne(s) import\xE9e(s)`);
        m.close();
        spec.onDone?.();
      } catch (err) {
        toast(err.message, "error", 7e3);
        go.disabled = false;
        go.innerHTML = `<i class="fa-solid fa-check"></i> R\xE9essayer`;
      }
    };
  }
  async function saveChunks(table, recs, size = 200) {
    let n = 0;
    for (let i = 0; i < recs.length; i += size) {
      const part = recs.slice(i, i + size);
      await store.insertMany(table, part);
      n += part.length;
    }
    return n;
  }
  var VENDOR, loaded, loadPDF, loadExcel, loadZip, FORMATS, TITLES, clean, isNum, save, b64, unb64, xml, embedded;
  var init_exporter = __esm({
    "public/js/exporter.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      VENDOR = "vendor/";
      loaded = {};
      loadPDF = async () => {
        await loadScript("jspdf.umd.min.js");
        await loadScript("jspdf.plugin.autotable.min.js");
        return window.jspdf.jsPDF;
      };
      loadExcel = async () => {
        await loadScript("exceljs.min.js");
        return window.ExcelJS;
      };
      loadZip = async () => {
        await loadScript("jszip.min.js");
        return window.JSZip;
      };
      FORMATS = {
        pdf: { label: "PDF", icon: "fa-file-pdf", color: "#dc2626", desc: "Document imprimable, mis en page" },
        docx: { label: "Word (DOCX)", icon: "fa-file-word", color: "#2563eb", desc: "Modifiable dans Word / LibreOffice" },
        xlsx: { label: "Excel (XLSX)", icon: "fa-file-excel", color: "#16a34a", desc: "Tableur, calculs et filtres" },
        csv: { label: "CSV", icon: "fa-file-csv", color: "#64748b", desc: "Texte s\xE9par\xE9 par \xAB ; \xBB, universel" }
      };
      TITLES = {
        etudiants: "Inscriptions \u2014 liste des \xE9tudiants",
        formateurs: "Formateurs",
        cours: "Cours",
        filieres: "Secteurs et fili\xE8res",
        "emploi-du-temps": "Emploi du temps",
        "suivi-des-cours": "Suivi des cours (cahier d'\xE9margement)",
        pointage: "Pointage des formateurs",
        evaluations: "Devoirs, examens et expos\xE9s",
        notes: "Notes",
        encaissements: "Encaissements",
        decaissements: "D\xE9caissements",
        solde: "Solde et tr\xE9sorerie",
        "fonds-dg": "Fonds sp\xE9cial DG",
        clotures: "Cl\xF4tures de caisse",
        rapports: "Rapports financiers",
        budgets: "Budgets",
        utilisateurs: "Utilisateurs",
        diplomes: "Dipl\xF4mes",
        "comparatif-sites": "Comparatif des sites",
        audit: "Journal d'audit",
        relances: "Relances des impay\xE9s",
        rapprochement: "Rapprochement Mobile Money"
      };
      clean = (v) => String(v ?? "").replace(/[  ]/g, " ").replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, "").trim();
      isNum = (v) => typeof v === "number" || typeof v === "string" && /^-?\d+(\.\d+)?$/.test(v.trim()) && v.trim().length < 15 && !/^0\d/.test(v.trim());
      save = (blob, filename) => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2e3);
      };
      b64 = (s) => btoa(unescape(encodeURIComponent(s)));
      unb64 = (s) => decodeURIComponent(escape(atob(s)));
      xml = (s) => clean(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
      embedded = (s) => {
        const m = String(s).match(/CTECH-DATA:([A-Za-z0-9+/=]+)/);
        if (!m) return null;
        const d = JSON.parse(unb64(m[1]));
        return [d.columns, ...d.rows];
      };
    }
  });

  // public/js/utils.js
  function esc(v) {
    return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }
  function compact(n) {
    n = Number(n) || 0;
    if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(".", ",") + " M";
    if (Math.abs(n) >= 1e3) return Math.round(n / 1e3) + " k";
    return String(Math.round(n));
  }
  function iso(d = /* @__PURE__ */ new Date()) {
    d = new Date(d);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function parseDate(s) {
    if (!s) return null;
    if (s instanceof Date) return s;
    const [y, m, d] = String(s).slice(0, 10).split("-").map(Number);
    return new Date(y, m - 1, d || 1);
  }
  function fdate(s, opts = { day: "2-digit", month: "short", year: "numeric" }) {
    const d = parseDate(s);
    return d ? d.toLocaleDateString("fr-FR", opts) : "\u2014";
  }
  function addMonths(d, n) {
    d = new Date(d);
    d.setMonth(d.getMonth() + n);
    return d;
  }
  function monthsBetween(a, b) {
    a = parseDate(a);
    b = parseDate(b);
    if (!a || !b) return 0;
    let m = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
    if (b.getDate() >= a.getDate()) m += 1;
    return Math.max(0, m);
  }
  function ago(ts) {
    const s = (Date.now() - new Date(ts).getTime()) / 1e3;
    if (s < 60) return "\xE0 l'instant";
    if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
    if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`;
    if (s < 86400 * 30) return `il y a ${Math.floor(s / 86400)} j`;
    return fdate(ts);
  }
  function uid() {
    return crypto.randomUUID ? crypto.randomUUID() : "id-" + Date.now().toString(36) + Math.random().toString(36).slice(2);
  }
  function initials(name = "") {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "?";
  }
  function debounce(fn, ms = 250) {
    let t;
    return (...a) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...a), ms);
    };
  }
  function groupBy(arr, key) {
    const f = typeof key === "function" ? key : (x) => x[key];
    return arr.reduce((acc, x) => {
      const k2 = f(x);
      (acc[k2] || (acc[k2] = [])).push(x);
      return acc;
    }, {});
  }
  function normalize(s) {
    return String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  }
  function downloadCSV(filename, rows, columns, opts = {}) {
    Promise.resolve().then(() => (init_exporter(), exporter_exports)).then((m) => m.exportDialog(filename, rows, columns, opts));
  }
  function readFileAsDataURL(file, maxSize = 360) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * scale);
          c.height = Math.round(img.height * scale);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL("image/jpeg", 0.82));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
  function formData(form2) {
    const out = {};
    for (const el of form2.elements) {
      if (!el.name || el.disabled) continue;
      if (el.type === "checkbox") out[el.name] = el.checked;
      else if (el.type === "number") out[el.name] = el.value === "" ? null : Number(el.value);
      else out[el.name] = el.value.trim() === "" ? null : el.value.trim();
    }
    return out;
  }
  function options(list2, selected, { value = "id", label = "nom", empty: empty2 } = {}) {
    const lab = typeof label === "function" ? label : (x) => x[label];
    return (empty2 !== void 0 ? `<option value="">${esc(empty2)}</option>` : "") + list2.map((x) => `<option value="${esc(x[value])}" ${String(x[value]) === String(selected ?? "") ? "selected" : ""}>${esc(lab(x))}</option>`).join("");
  }
  function numberToFrench(n) {
    n = Math.floor(Math.abs(Number(n) || 0));
    if (n === 0) return "z\xE9ro";
    const u = ["", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize"];
    const t = ["", "dix", "vingt", "trente", "quarante", "cinquante", "soixante"];
    const below100 = (x) => {
      if (x < 17) return u[x];
      if (x < 20) return "dix-" + u[x - 10];
      if (x < 70) {
        const d = Math.floor(x / 10), r2 = x % 10;
        return t[d] + (r2 === 1 ? "-et-un" : r2 ? "-" + u[r2] : "");
      }
      if (x < 80) return "soixante" + (x === 71 ? "-et-onze" : "-" + below100(x - 60));
      const r = x - 80;
      return "quatre-vingt" + (r === 0 ? "s" : "-" + below100(r));
    };
    const below1000 = (x) => {
      const c = Math.floor(x / 100), r = x % 100;
      let s = c === 0 ? "" : c === 1 ? "cent" : u[c] + "-cent" + (r === 0 ? "s" : "");
      if (r) s += (s ? "-" : "") + below100(r);
      return s;
    };
    const parts = [];
    const millions = Math.floor(n / 1e6), thousands = Math.floor(n % 1e6 / 1e3), rest = n % 1e3;
    if (millions) parts.push(millions === 1 ? "un million" : below1000(millions) + " millions");
    if (thousands) parts.push(thousands === 1 ? "mille" : below1000(thousands).replace(/cents$/, "cent") + "-mille");
    if (rest) parts.push(below1000(rest));
    return parts.join(" ");
  }
  var nf, num, fcfa, MONTHS, MONTHS_SHORT, DAYS, sum, byId;
  var init_utils = __esm({
    "public/js/utils.js"() {
      nf = new Intl.NumberFormat("fr-FR");
      num = (n) => nf.format(Math.round(Number(n) || 0));
      fcfa = (n) => `${num(n)} FCFA`;
      MONTHS = ["janvier", "f\xE9vrier", "mars", "avril", "mai", "juin", "juillet", "ao\xFBt", "septembre", "octobre", "novembre", "d\xE9cembre"];
      MONTHS_SHORT = ["Jan", "F\xE9v", "Mar", "Avr", "Mai", "Juin", "Juil", "Ao\xFBt", "Sep", "Oct", "Nov", "D\xE9c"];
      DAYS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
      sum = (arr, f = (x) => x) => arr.reduce((a, x) => a + (Number(f(x)) || 0), 0);
      byId = (arr) => Object.fromEntries(arr.map((x) => [x.id, x]));
    }
  });

  // public/js/data/catalog.js
  var INSTITUT, SITES, SECTEURS, F, SIGLES, FILIERES, DIPLOMES, STATUTS_ETUDIANT, MODES_PAIEMENT, TYPES_ENCAISSEMENT, CATEGORIES_DEPENSE, TYPES_EVALUATION, MENTIONS, PIECES_DOSSIER;
  var init_catalog = __esm({
    "public/js/data/catalog.js"() {
      INSTITUT = {
        nom: "Institut C-Tech",
        nom_long: "Institut Congo Technologie",
        agrement: "N\xB0 0384/MESRSIT-CAB.DGESUP-DAAC",
        agrement_ouverture: "N\xB0 0422/MES-CAB.DGESUP-DAAC",
        slogan: "Former aujourd'hui les professionnels de demain",
        telephones: "+242 06 822 91 78 / 05 557 58 32 / 06 497 03 01",
        email: "formationctech380@gmail.com",
        devise: "FCFA",
        directeur: "Directeur G\xE9n\xE9ral",
        ministere: "Minist\xE8re de l'Enseignement Sup\xE9rieur",
        facebook: "C-Tech",
        note_emploi_temps: "Pour des raisons organisationnelles, cet emploi du temps peut \xEAtre modifi\xE9.\nL'acc\xE8s \xE0 la salle est interdit 30 minutes apr\xE8s le d\xE9but du cours."
      };
      SITES = [
        { id: "site-bzv-och", code: "BZV-OCH", nom: "Site OCH", ville: "Brazzaville", adresse: "233, Rue de la Lib\xE9ration, Quartier OCH Moungali III, entre l'\xE9cole Pilote et la Poissonnerie du Rail", telephone: "+242 06 497 03 01", actif: true },
        { id: "site-bzv-ptp", code: "BZV-PTP", nom: "Site Poto-Poto", ville: "Brazzaville", adresse: "Immeuble Dabo, n\xB022 rue Likouala, R\xE9f. en face de la BCH Poto-Poto (c\xF4t\xE9 \xE0 c\xF4t\xE9 avec la Commune)", telephone: "+242 05 079 57 58", actif: true },
        { id: "site-pnr-1", code: "PNR-1", nom: "Site Pointe-Noire 1", ville: "Pointe-Noire", adresse: "82, Av Nelson MANDELA, Quartier SOCOPRISE, entre le rond-point ILAMA et la station PUMA (Arr\xEAt OCI)", telephone: "+242 05 557 58 32", actif: true },
        { id: "site-pnr-2", code: "PNR-2", nom: "Site Pointe-Noire 2", ville: "Pointe-Noire", adresse: "Av. Marien Ngouabi (bord-bord), Quartier OCH, entre les arr\xEAts de bus 2 palmiers et la pharmacie La Grande", telephone: "+242 05 020 74 94", actif: true },
        { id: "site-pnr-3", code: "PNR-3", nom: "Site Pointe-Noire 3", ville: "Pointe-Noire", adresse: "Adresse \xE0 compl\xE9ter", telephone: "+242 05 020 74 94", actif: true }
      ];
      SECTEURS = [
        { id: "sec-tertiaire", nom: "Secteur Tertiaire", icone: "fa-briefcase", couleur: "#f47a20", frais_inscription: 1e4, mensualite: 2e4, ordre: 1 },
        { id: "sec-informatique", nom: "Secteur Informatique", icone: "fa-server", couleur: "#1e4fa1", frais_inscription: 15e3, mensualite: 25e3, ordre: 2 },
        { id: "sec-numerique", nom: "Secteur Num\xE9rique", icone: "fa-pen-nib", couleur: "#7c3aed", frais_inscription: 15e3, mensualite: 25e3, ordre: 3 },
        { id: "sec-genie-civil", nom: "Secteur G\xE9nie Civil", icone: "fa-helmet-safety", couleur: "#0891b2", frais_inscription: 15e3, mensualite: 25e3, ordre: 4 }
      ];
      F = (id, secteur_id, nom, duree = 6) => ({ id, secteur_id, nom, sigle: SIGLES[id] || null, duree_mois: duree, actif: true });
      SIGLES = {
        "fil-assist-direction": "AD",
        "fil-secretariat": "SB",
        "fil-assist-rh": "ARH",
        "fil-commerce-intl": "CIT",
        "fil-gestion-compta": "GC",
        "fil-caisse": "OGC",
        "fil-logistique": "LGS",
        "fil-pharmacie": "VP",
        "fil-delegation-med": "DM",
        "fil-reseaux-sys": "ARS",
        "fil-bdd": "ABD",
        "fil-maintenance": "MRI",
        "fil-design": "DG",
        "fil-dev-web": "DW",
        "fil-video": "CMV",
        "fil-architecture": "ARCH",
        "fil-topographie": "TOPO",
        "fil-geotechnique": "GEO",
        "fil-structure": "STR"
      };
      FILIERES = [
        F("fil-assist-direction", "sec-tertiaire", "Assistanat de Direction"),
        F("fil-assist-rh", "sec-tertiaire", "Assistanat des Ressources Humaines"),
        F("fil-commerce-intl", "sec-tertiaire", "Commerce International et Transit"),
        F("fil-secretariat", "sec-tertiaire", "Secr\xE9tariat Bureautique"),
        F("fil-gestion-compta", "sec-tertiaire", "Gestion & Comptabilit\xE9"),
        F("fil-caisse", "sec-tertiaire", "Organisation & Gestion de Caisse"),
        F("fil-logistique", "sec-tertiaire", "Logistique et Gestion de Stocks"),
        F("fil-pharmacie", "sec-tertiaire", "Vente en Pharmacie", 10),
        F("fil-delegation-med", "sec-tertiaire", "D\xE9l\xE9gation M\xE9dicale", 10),
        F("fil-reseaux-sys", "sec-informatique", "Administration R\xE9seaux & Syst\xE8mes"),
        F("fil-bdd", "sec-informatique", "Administration de Bases de Donn\xE9es"),
        F("fil-maintenance", "sec-informatique", "Maintenance et R\xE9seaux Informatiques"),
        F("fil-design", "sec-numerique", "Design Graphique"),
        F("fil-dev-web", "sec-numerique", "D\xE9veloppement Web"),
        F("fil-video", "sec-numerique", "Cadrage et Montage Vid\xE9o"),
        F("fil-architecture", "sec-genie-civil", "Architecture"),
        F("fil-topographie", "sec-genie-civil", "Topographie"),
        F("fil-geotechnique", "sec-genie-civil", "G\xE9otechnique"),
        F("fil-structure", "sec-genie-civil", "Structure")
      ];
      DIPLOMES = {
        6: "Certificat de Qualification Professionnelle (CQP)",
        10: "Dipl\xF4me de Qualification Professionnelle (DQP)"
      };
      STATUTS_ETUDIANT = {
        preinscrit: { label: "Pr\xE9-inscrit", tone: "info" },
        actif: { label: "Actif", tone: "success" },
        suspendu: { label: "Suspendu", tone: "warning" },
        diplome: { label: "Dipl\xF4m\xE9", tone: "violet" },
        abandon: { label: "Abandon", tone: "danger" }
      };
      MODES_PAIEMENT = {
        especes: { label: "Esp\xE8ces", icon: "fa-money-bill-wave" },
        mtn_momo: { label: "MTN Mobile Money", icon: "fa-mobile-screen" },
        airtel_money: { label: "Airtel Money", icon: "fa-mobile-screen-button" },
        virement: { label: "Virement bancaire", icon: "fa-building-columns" },
        cheque: { label: "Ch\xE8que", icon: "fa-money-check" }
      };
      TYPES_ENCAISSEMENT = {
        inscription: "Frais d'inscription",
        mensualite: "Mensualit\xE9",
        examen: "Frais d'examen",
        diplome: "Frais de dipl\xF4me",
        tenue: "Tenue / Badge",
        polo: "Frais de polo",
        autre: "Autre recette"
      };
      CATEGORIES_DEPENSE = {
        salaires: { label: "Salaires & honoraires", icon: "fa-user-tie", color: "#1e4fa1" },
        loyer: { label: "Loyer", icon: "fa-house", color: "#f47a20" },
        energie: { label: "\xC9lectricit\xE9 / Eau / Carburant", icon: "fa-bolt", color: "#d99a06" },
        internet: { label: "Internet & T\xE9l\xE9phonie", icon: "fa-wifi", color: "#0891b2" },
        fournitures: { label: "Fournitures & consommables", icon: "fa-box-open", color: "#7c3aed" },
        equipement: { label: "\xC9quipement & maintenance", icon: "fa-screwdriver-wrench", color: "#16a34a" },
        marketing: { label: "Communication & marketing", icon: "fa-bullhorn", color: "#e5484d" },
        evenement: { label: "C\xE9r\xE9monies & \xE9v\xE9nements", icon: "fa-graduation-cap", color: "#db2777" },
        taxes: { label: "Imp\xF4ts & taxes", icon: "fa-landmark", color: "#475569" },
        remboursement: { label: "Remboursements d'encaissements", icon: "fa-rotate-left", color: "#db2777", auto: true },
        autre: { label: "Autre d\xE9pense", icon: "fa-receipt", color: "#64748b" }
      };
      TYPES_EVALUATION = {
        devoir: { label: "Devoir", icon: "fa-file-pen", tone: "primary" },
        expose: { label: "Expos\xE9", icon: "fa-person-chalkboard", tone: "accent" },
        examen_mi: { label: "Examen de mi-parcours", icon: "fa-hourglass-half", tone: "violet" },
        examen_fin: { label: "Examen de fin de session", icon: "fa-flag-checkered", tone: "danger" }
      };
      MENTIONS = (n) => n >= 16 ? "Tr\xE8s bien" : n >= 14 ? "Bien" : n >= 12 ? "Assez bien" : n >= 10 ? "Passable" : "Ajourn\xE9";
      PIECES_DOSSIER = [
        { key: "acte_naissance", label: "Copie en couleur de l'acte de naissance", icon: "fa-file-image" },
        { key: "diplome", label: "Copie l\xE9galis\xE9e du dernier dipl\xF4me", icon: "fa-scroll" },
        { key: "photos", label: "2 photos format d'identit\xE9", icon: "fa-camera-retro" },
        { key: "polo", label: "Polo C-Tech", icon: "fa-shirt", frais: true },
        { key: "chemise", label: "1 chemise cartonn\xE9e", icon: "fa-folder" },
        { key: "enveloppe", label: "1 enveloppe kaki", icon: "fa-envelope" },
        { key: "rame", label: "1 rame de papier", icon: "fa-copy" },
        { key: "markers", label: "1 paquet de marker \xE0 tableau blanc", icon: "fa-marker" }
      ];
    }
  });

  // public/js/data/dev-backend.js
  var dev_backend_exports = {};
  __export(dev_backend_exports, {
    DevBackend: () => DevBackend,
    setDevRole: () => setDevRole
  });
  function lockCheck(table, row, verb, patch) {
    if (!["payments", "expenses", "pointages", "fonds_dg_transferts"].includes(table)) return;
    if (currentRole === "super_admin") return;
    if (Date.now() - new Date(row.created_at).getTime() <= 6 * 36e5) return;
    if (table === "pointages" && patch && Object.keys(patch).every((k2) => ["statut", "expense_id", "date_paiement", "updated_at"].includes(k2))) return;
    throw new Error(`Op\xE9ration verrouill\xE9e : enregistr\xE9e il y a plus de 6 heures, elle ne peut plus \xEAtre ${verb}.`);
  }
  function devNotify(db, cible, site, type, niveau, titre, message, lien = null, data = null) {
    for (const p of db.profiles.filter((x) => x.actif !== false && (cible === "all" || cible === "supers" && x.role === "super_admin" || cible === "site_admins" && (x.role === "super_admin" || x.role === "admin" && x.site_id === site) || cible === "site" && (x.role === "super_admin" || x.site_id === site) || x.id === cible))) {
      db.notifications.push({ id: uid(), user_id: p.id, type, niveau, titre, message, lien, site_id: site, data, lu_at: null, created_at: (/* @__PURE__ */ new Date()).toISOString() });
    }
  }
  function applyInsertRules(db, table, r) {
    const st = db.settings?.[0] || {};
    if (table === "expenses" && !r.payment_id && currentRole !== "super_admin" && st.seuil_validation > 0 && r.montant > st.seuil_validation && r.categorie !== "salaires")
      throw new Error(`D\xE9caissement de ${r.montant} FCFA sup\xE9rieur au seuil de ${st.seuil_validation} FCFA : soumettez une demande de validation \xE0 la Direction G\xE9n\xE9rale.`);
    if (["payments", "expenses"].includes(table) && currentRole !== "super_admin" && (db.clotures || []).some((c) => c.site_id === r.site_id && c.date === (r.date_paiement || r.date_depense) && c.statut === "validee"))
      throw new Error("La caisse de ce jour est cl\xF4tur\xE9e et valid\xE9e : aucune op\xE9ration ne peut plus y \xEAtre enregistr\xE9e.");
    if (table === "students" && !r.code_acces) r.code_acces = String(Math.floor(Math.random() * 1e6)).padStart(6, "0");
    if (table === "alertes") {
      r.created_by = currentUser?.id;
      r.created_by_nom = currentUser?.nom_complet;
      r.annulee = r.annulee || false;
      for (const p of db.profiles.filter((x) => x.actif !== false && (!r.site_ids || x.role === "super_admin" || r.site_ids.includes(x.site_id))))
        devNotify(db, p.id, null, "reunion", "attention", `${r.type === "reunion" ? "R\xE9union" : "Alerte"} : ${r.titre}`, `${r.message || ""} \u2014 ${new Date(r.date_reunion).toLocaleString("fr-FR")}${r.lieu ? " \xB7 " + r.lieu : ""}`, "#/alertes", { alerte_id: r.id });
    }
    if (table === "demandes_decaissement") {
      r.statut = "en_attente";
      r.demande_par = currentUser?.id;
      r.demande_par_nom = `${currentUser?.fonction ? currentUser.fonction + " " : ""}${currentUser?.nom_complet}`;
      devNotify(db, "supers", r.site_id, "validation", "urgent", `D\xE9caissement \xE0 valider : ${r.montant} FCFA`, `${r.demande_par_nom} demande ${r.montant} FCFA pour \xAB ${r.libelle} \xBB.`, "#/finances/decaissements?onglet=validation");
    }
    if (table === "clotures") {
      r.statut = "soumise";
      r.ecart = r.especes_comptees - r.especes_attendues;
      devNotify(db, "site_admins", r.site_id, "cloture", r.ecart ? "urgent" : "info", `Cl\xF4ture de caisse du ${r.date} \xE0 valider`, `${currentUser?.nom_complet} a cl\xF4tur\xE9 la caisse : ${r.especes_comptees} FCFA compt\xE9s${r.ecart ? ", \xE9cart de " + r.ecart + " FCFA" : ", sans \xE9cart"}.`, "#/finances/clotures");
    }
    if (table === "payments") {
      r.taux_dg = Number(db.settings?.[0]?.taux_fonds_dg ?? 10);
      r.montant_rembourse = 0;
    }
    if (table === "expenses" && r.payment_id) {
      const p = db.payments.find((x) => x.id === r.payment_id);
      if (!p) throw new Error("Encaissement introuvable.");
      const delai = Number(db.settings?.[0]?.delai_remboursement_h) || 72;
      if (currentRole !== "super_admin" && Date.now() - new Date(p.created_at).getTime() > delai * 36e5) throw new Error(`Remboursement impossible : l'encaissement ${p.recu_no} a \xE9t\xE9 enregistr\xE9 il y a plus de ${delai} heures.`);
      const reste = p.montant - (p.montant_rembourse || 0);
      if (r.montant > reste) throw new Error(`Remboursement impossible : le montant d\xE9passe le reste remboursable (${reste} FCFA).`);
      if (!String(r.motif || "").trim()) throw new Error("Le motif du remboursement est obligatoire.");
      r.categorie = "remboursement";
      r.site_id = p.site_id;
      p.montant_rembourse = (p.montant_rembourse || 0) + r.montant;
    }
  }
  function initialData() {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    return {
      settings: [{ id: "institut", ...INSTITUT, taux_seance: 5e3, duree_seance_min: 120, taux_fonds_dg: 10, delai_remboursement_h: 72, frais_polo: 5e3, seuil_validation: 1e5, seuil_alerte: 5e4, created_at: now }],
      sites: SITES.map((s) => ({ ...s, created_at: now })),
      secteurs: SECTEURS.map((s) => ({ ...s, created_at: now })),
      filieres: FILIERES.map((f) => ({ ...f, created_at: now })),
      profiles: [
        { id: "dev-caisse", email: "caisse@local", password: ENV.DEV_PASSWORD || "dev", nom_complet: "Perside CAISSE", prenom: "Perside", nom: "CAISSE", fonction: "Caissi\xE8re", role: "admin", site_id: "site-bzv-och", actif: true, created_at: now },
        { id: "dev-admin", email: ENV.DEV_EMAIL || "dev@local", password: ENV.DEV_PASSWORD || "dev", nom_complet: "D\xE9veloppeur", prenom: "D\xE9veloppeur", role: "super_admin", site_id: null, actif: true, created_at: now }
      ]
    };
  }
  var LS_DB, LS_SESSION, currentRole, currentUser, AUDITED, setDevRole, DevBackend;
  var init_dev_backend = __esm({
    "public/js/data/dev-backend.js"() {
      init_utils();
      init_config();
      init_catalog();
      LS_DB = "ctech.dev.db";
      LS_SESSION = "ctech.dev.session";
      currentRole = null;
      currentUser = null;
      AUDITED = ["payments", "expenses", "fonds_dg_transferts", "students", "profiles", "sessions", "sites", "settings", "secteurs", "filieres", "schedules", "evaluations", "grades", "diplomas", "formateurs", "cours", "emargements", "pointages", "rapports", "jours_feries"];
      setDevRole = (r) => {
        currentRole = r;
      };
      DevBackend = class {
        constructor(TABLES2) {
          var _a;
          this.mode = "dev";
          try {
            this.db = JSON.parse(localStorage.getItem(LS_DB));
          } catch {
            this.db = null;
          }
          if (!this.db || !this.db.sites) {
            this.db = initialData();
            this.persist();
          }
          for (const t of TABLES2) (_a = this.db)[t] || (_a[t] = []);
        }
        persist() {
          try {
            localStorage.setItem(LS_DB, JSON.stringify(this.db));
          } catch (e) {
            console.warn("Stockage local plein", e);
            throw new Error("Stockage local satur\xE9 : supprimez des photos ou connectez Supabase.");
          }
        }
        async session() {
          const id = localStorage.getItem(LS_SESSION);
          const p = id ? this.db.profiles.find((x) => x.id === id && x.actif !== false) || null : null;
          currentRole = p?.role || null;
          currentUser = p;
          return p;
        }
        async signIn(email, password) {
          const p = this.db.profiles.find((x) => x.email.toLowerCase() === String(email).trim().toLowerCase());
          if (!p || p.password !== password) throw new Error("Email ou mot de passe incorrect.");
          if (p.actif === false) throw new Error("Ce compte est d\xE9sactiv\xE9. Contactez votre administrateur.");
          localStorage.setItem(LS_SESSION, p.id);
          currentRole = p.role;
          currentUser = p;
          this.audit("auth", "LOGIN", null, null, p.id, p.site_id);
          return p;
        }
        /** Journal d'audit (équivalent des déclencheurs de la base) */
        audit(table, op, oldRow, newRow, rowId, siteId) {
          var _a;
          if (table !== "auth" && !AUDITED.includes(table)) return;
          const strip = (r) => r ? Object.fromEntries(Object.entries(r).filter(([k2]) => k2 !== "password")) : null;
          ((_a = this.db).audit_log || (_a.audit_log = [])).push({
            id: (this.db.audit_log.length || 0) + 1,
            created_at: (/* @__PURE__ */ new Date()).toISOString(),
            table_name: table,
            operation: op,
            row_id: rowId || newRow?.id || oldRow?.id,
            site_id: siteId ?? newRow?.site_id ?? oldRow?.site_id ?? null,
            actor_id: currentUser?.id || null,
            actor_name: currentUser?.nom_complet || "Syst\xE8me",
            actor_role: currentUser?.role || null,
            actor_fonction: currentUser?.fonction || null,
            old_data: strip(oldRow),
            new_data: strip(newRow),
            user_agent: navigator.userAgent,
            ip: "127.0.0.1"
          });
        }
        async signOut() {
          localStorage.removeItem(LS_SESSION);
        }
        async list(table) {
          let rows = this.db[table] || [];
          if (table === "notifications") rows = rows.filter((n) => n.user_id === currentUser?.id).sort((a, b) => b.created_at.localeCompare(a.created_at));
          if (table === "alertes" && currentRole !== "super_admin") rows = rows.filter((a) => !a.site_ids || a.site_ids.includes(currentUser?.site_id));
          if (table === "alertes_vues" && currentRole !== "super_admin") rows = rows.filter((a) => a.user_id === currentUser?.id);
          return structuredClone(rows);
        }
        async insert(table, row) {
          const r = { id: row.id || uid(), ...row, created_at: (/* @__PURE__ */ new Date()).toISOString() };
          applyInsertRules(this.db, table, r);
          this.db[table].push(r);
          this.audit(table, "INSERT", null, r);
          this.persist();
          return structuredClone(r);
        }
        async insertMany(table, rows) {
          const out = rows.map((row) => ({ id: row.id || uid(), created_at: (/* @__PURE__ */ new Date()).toISOString(), ...row }));
          out.forEach((r) => applyInsertRules(this.db, table, r));
          this.db[table].push(...out);
          out.forEach((r) => this.audit(table, "INSERT", null, r));
          this.persist();
          return structuredClone(out);
        }
        async update(table, id, patch) {
          const r = this.db[table].find((x) => x.id === id);
          if (!r) throw new Error("Enregistrement introuvable");
          lockCheck(table, r, "modifi\xE9", patch);
          if (table === "clotures" && patch.statut && patch.statut !== r.statut && ["validee", "rejetee"].includes(patch.statut)) {
            if (!["super_admin", "admin"].includes(currentRole)) throw new Error("Seul le chef de centre ou la Direction G\xE9n\xE9rale peut valider une cl\xF4ture.");
            patch = { ...patch, valide_par: currentUser?.nom_complet, valide_at: (/* @__PURE__ */ new Date()).toISOString() };
            devNotify(this.db, "site", r.site_id, "cloture", patch.statut === "validee" ? "succes" : "attention", `Cl\xF4ture du ${r.date} ${patch.statut === "validee" ? "valid\xE9e" : "rejet\xE9e"}`, `${currentUser?.nom_complet} a ${patch.statut === "validee" ? "valid\xE9" : "rejet\xE9"} la cl\xF4ture.`, "#/finances/clotures");
          }
          if (table === "clotures" && r.statut === "validee" && currentRole !== "super_admin") throw new Error("Cette cl\xF4ture est valid\xE9e : seule la Direction G\xE9n\xE9rale peut la modifier.");
          if (table === "clotures" && ("especes_comptees" in patch || "especes_attendues" in patch)) patch = { ...patch, ecart: (patch.especes_comptees ?? r.especes_comptees) - (patch.especes_attendues ?? r.especes_attendues) };
          if (table === "demandes_decaissement" && patch.statut && patch.statut !== r.statut && ["approuvee", "rejetee"].includes(patch.statut)) {
            if (currentRole !== "super_admin") throw new Error("Seule la Direction G\xE9n\xE9rale peut statuer sur une demande.");
            patch = { ...patch, decide_par_nom: currentUser?.nom_complet, decide_at: (/* @__PURE__ */ new Date()).toISOString() };
            if (r.demande_par) devNotify(this.db, r.demande_par, r.site_id, "validation", patch.statut === "approuvee" ? "succes" : "attention", `Demande ${r.numero || ""} ${patch.statut === "approuvee" ? "approuv\xE9e" : "rejet\xE9e"}`, `\xAB ${r.libelle} \xBB \u2014 ${r.montant} FCFA.`, "#/finances/decaissements?onglet=validation");
          }
          const before = structuredClone(r);
          Object.assign(r, patch, { updated_at: (/* @__PURE__ */ new Date()).toISOString() });
          this.audit(table, "UPDATE", before, r);
          this.persist();
          return structuredClone(r);
        }
        async remove(table, id) {
          const r0 = this.db[table].find((x) => x.id === id);
          if (r0) lockCheck(table, r0, "supprim\xE9");
          if (r0 && table === "expenses" && r0.payment_id) {
            const p = this.db.payments.find((x) => x.id === r0.payment_id);
            if (p) p.montant_rembourse = Math.max(0, (p.montant_rembourse || 0) - r0.montant);
          }
          this.db[table] = this.db[table].filter((x) => x.id !== id);
          if (r0) this.audit(table, "DELETE", r0, null);
          this.persist();
        }
        async removeWhere(table, field, value) {
          const gone = this.db[table].filter((x) => x[field] === value);
          gone.forEach((r) => lockCheck(table, r, "supprim\xE9"));
          this.db[table] = this.db[table].filter((x) => x[field] !== value);
          gone.forEach((r) => this.audit(table, "DELETE", r, null));
          this.persist();
        }
        async createUser({ password, ...profile }) {
          if (this.db.profiles.some((p) => p.email.toLowerCase() === profile.email.toLowerCase())) throw new Error("Un compte existe d\xE9j\xE0 avec cet email.");
          return this.insert("profiles", { ...profile, password });
        }
        async setPassword(id, password) {
          return this.update("profiles", id, { password });
        }
        async deleteUser(id) {
          return this.remove("profiles", id);
        }
        async updateOwnPassword(id, password) {
          return this.update("profiles", id, { password });
        }
        async usernameAvailable(id, username) {
          return !this.db.profiles.some((p) => p.id !== id && (p.username || "").toLowerCase() === username.toLowerCase());
        }
        async updateOwnEmail(id, email) {
          if (this.db.profiles.some((p) => p.id !== id && p.email.toLowerCase() === email.toLowerCase())) throw new Error("Cet email est d\xE9j\xE0 utilis\xE9 par un autre compte.");
          await this.update("profiles", id, { email });
          return { pending: false };
        }
        async uploadPhoto(_path, dataUrl) {
          return dataUrl;
        }
        get mfa() {
          return null;
        }
        /** Fonctions serveur émulées (mêmes réponses que la base Supabase) */
        async rpc(fn, a = {}) {
          const db = this.db;
          const save2 = () => this.persist();
          const st = (m) => db.students.find((x) => x.matricule === String(m || "").trim().toUpperCase());
          switch (fn) {
            case "audit_login":
              return null;
            case "alerte_vue": {
              db.alertes_vues || (db.alertes_vues = []);
              const v = db.alertes_vues.find((x) => x.alerte_id === a.p_id && x.user_id === currentUser?.id);
              if (v) {
                v.vues++;
                v.derniere_vue = (/* @__PURE__ */ new Date()).toISOString();
                v.confirme || (v.confirme = !!a.p_confirme);
              } else db.alertes_vues.push({ alerte_id: a.p_id, user_id: currentUser?.id, vues: 1, premiere_vue: (/* @__PURE__ */ new Date()).toISOString(), derniere_vue: (/* @__PURE__ */ new Date()).toISOString(), confirme: !!a.p_confirme });
              save2();
              return null;
            }
            case "envoyer_notification":
              devNotify(db, a.p_cible, a.p_site, "info", a.p_niveau || "info", a.p_titre, a.p_message, null, { par: currentUser?.nom_complet });
              save2();
              return 1;
            case "verifier_recu": {
              const p = db.payments.find((x) => x.recu_no === String(a.p_recu).toUpperCase() && x.id.replace(/-/g, "").slice(0, 8).toUpperCase() === String(a.p_code).toUpperCase());
              if (!p) return { valide: false };
              const s2 = db.students.find((x) => x.id === p.student_id);
              const si = db.sites.find((x) => x.id === p.site_id);
              return { valide: true, recu_no: p.recu_no, date: p.date_paiement, montant: p.montant, montant_rembourse: p.montant_rembourse || 0, type: p.type, mois_index: p.mois_index, mode: p.mode, site: si?.nom, ville: si?.ville, etudiant: s2 ? `${s2.prenom} ${s2.nom[0]}.` : p.payeur, matricule: s2?.matricule };
            }
            case "portail_etudiant": {
              const s2 = st(a.p_matricule);
              if (!s2 || s2.code_acces !== String(a.p_code).trim()) throw new Error("Matricule ou code d'acc\xE8s incorrect.");
              const fil = db.filieres.find((f) => f.id === s2.filiere_id);
              const { code_acces, dossier, ...pub } = s2;
              const ps = db.presence_sessions || [];
              return {
                student: pub,
                filiere: fil,
                secteur: db.secteurs.find((x) => x.id === fil?.secteur_id),
                session: db.sessions.find((x) => x.id === s2.session_id),
                site: db.sites.find((x) => x.id === s2.site_id),
                sites: db.sites,
                settings: db.settings[0],
                payments: db.payments.filter((p) => p.student_id === s2.id),
                grades: db.grades.filter((g) => g.student_id === s2.id).map((g) => ({ note: g.note, appreciation: g.appreciation, evaluation: db.evaluations.find((e) => e.id === g.evaluation_id) })).filter((g) => g.evaluation),
                evaluations: db.evaluations.filter((e) => e.filiere_id === s2.filiere_id && e.site_id === s2.site_id && e.date >= (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)),
                schedules: db.schedules.filter((x) => x.site_id === s2.site_id && (x.filiere_id === s2.filiere_id || (x.filiere_ids || []).includes(s2.filiere_id))),
                presences: (db.presences || []).filter((x) => x.student_id === s2.id).map((x) => ({ date: x.date, module: ps.find((y) => y.id === x.presence_session_id)?.module })),
                diplome: db.diplomas.find((d) => d.student_id === s2.id) || null
              };
            }
            case "presence_info": {
              const ps = (db.presence_sessions || []).find((x) => x.id === a.p_token);
              if (!ps) return null;
              return { module: ps.module, date: ps.date, site: db.sites.find((x) => x.id === ps.site_id)?.nom, ouverte: new Date(ps.expire_at) > /* @__PURE__ */ new Date(), expire_at: ps.expire_at, filieres: ps.filiere_ids.map((f) => db.filieres.find((x) => x.id === f)?.nom) };
            }
            case "marquer_presence": {
              const ps = (db.presence_sessions || []).find((x) => x.id === a.p_token);
              if (!ps) throw new Error("QR code inconnu.");
              if (new Date(ps.expire_at) < /* @__PURE__ */ new Date()) throw new Error("La prise de pr\xE9sence de cette s\xE9ance est ferm\xE9e.");
              const s2 = st(a.p_matricule);
              if (!s2 || s2.code_acces !== String(a.p_code).trim()) throw new Error("Matricule ou code d'acc\xE8s incorrect.");
              if (s2.site_id !== ps.site_id || !ps.filiere_ids.includes(s2.filiere_id)) throw new Error("Vous n'\xEAtes pas inscrit(e) \xE0 cette s\xE9ance.");
              db.presences || (db.presences = []);
              if (!db.presences.some((x) => x.presence_session_id === ps.id && x.student_id === s2.id)) db.presences.push({ id: uid(), presence_session_id: ps.id, student_id: s2.id, site_id: ps.site_id, date: ps.date, mode: "qr", created_at: (/* @__PURE__ */ new Date()).toISOString() });
              save2();
              return { ok: true, nom: `${s2.prenom} ${s2.nom}`, module: ps.module, heure: (/* @__PURE__ */ new Date()).toTimeString().slice(0, 5) };
            }
            case "faire_sauvegarde": {
              db.sauvegardes || (db.sauvegardes = []);
              const { sauvegardes, audit_log, ...rest } = db;
              const contenu = { app: "C-Tech MyAdmin", date: (/* @__PURE__ */ new Date()).toISOString(), tables: rest };
              const r = { id: uid(), auto: !!a.p_auto, contenu, lignes: Object.values(rest).reduce((n, t) => n + (t?.length || 0), 0), taille: JSON.stringify(rest).length, par: currentUser?.nom_complet, created_at: (/* @__PURE__ */ new Date()).toISOString() };
              db.sauvegardes.unshift(r);
              db.sauvegardes = db.sauvegardes.slice(0, 5);
              save2();
              return r.id;
            }
            case "liste_sauvegardes":
              return (db.sauvegardes || []).map(({ contenu, ...x }) => x);
            default:
              throw new Error("Fonction indisponible en mode d\xE9veloppement : " + fn);
          }
        }
        async auditRange(from, to) {
          return structuredClone((this.db.audit_log || []).filter((a) => a.created_at >= new Date(from).toISOString() && a.created_at < new Date(to).toISOString()).reverse());
        }
      };
    }
  });

  // public/js/data/store.js
  function emit(table, payload) {
    listeners.forEach((fn) => {
      try {
        fn(table, payload);
      } catch (e) {
        console.error(e);
      }
    });
  }
  function isNetwork(e) {
    return !navigator.onLine || /fetch|network|Failed to fetch|NetworkError|Load failed/i.test(e?.message || String(e));
  }
  var TABLES, SCOPED, OFFLINE_OK, listeners, cache, SupabaseBackend, backend, store, offline;
  var init_store = __esm({
    "public/js/data/store.js"() {
      init_config();
      init_auth();
      init_utils();
      TABLES = [
        "settings",
        "sites",
        "secteurs",
        "filieres",
        "sessions",
        "profiles",
        "students",
        "payments",
        "expenses",
        "evaluations",
        "grades",
        "schedules",
        "diplomas",
        "activity",
        "jours_feries",
        "formateurs",
        "cours",
        "emargements",
        "pointages",
        "rapports",
        "fonds_dg_transferts",
        "notifications",
        "alertes",
        "alertes_vues",
        "clotures",
        "demandes_decaissement",
        "budgets",
        "relances",
        "rapprochements",
        "presence_sessions",
        "presences"
      ];
      SCOPED = /* @__PURE__ */ new Set([
        "students",
        "payments",
        "expenses",
        "evaluations",
        "grades",
        "schedules",
        "diplomas",
        "activity",
        "emargements",
        "pointages",
        "rapports",
        "fonds_dg_transferts",
        "clotures",
        "demandes_decaissement",
        "budgets",
        "relances",
        "rapprochements",
        "presence_sessions",
        "presences"
      ]);
      OFFLINE_OK = /* @__PURE__ */ new Set(["students", "payments", "expenses", "emargements", "pointages", "relances", "presences", "grades"]);
      listeners = /* @__PURE__ */ new Set();
      cache = /* @__PURE__ */ new Map();
      SupabaseBackend = class {
        constructor(client) {
          this.mode = "supabase";
          this.sb = client;
        }
        async session() {
          const { data } = await this.sb.auth.getSession();
          if (!data.session) return null;
          if (navigator.onLine) {
            try {
              const { data: aal } = await this.sb.auth.mfa.getAuthenticatorAssuranceLevel();
              if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") return null;
            } catch {
            }
          }
          const { data: p, error } = await this.sb.from("profiles").select("*").eq("id", data.session.user.id).maybeSingle();
          if (error && isNetwork(error)) {
            const c = offline.profile();
            return c?.id === data.session.user.id ? c : null;
          }
          if (error || !p || p.actif === false) return null;
          offline.saveProfile(p);
          return p;
        }
        async rpc(fn, args = {}) {
          const { data, error } = await this.sb.rpc(fn, args);
          if (error) throw new Error(error.message);
          return data;
        }
        get mfa() {
          return this.sb.auth.mfa;
        }
        async signIn(email, password) {
          const { error } = await this.sb.auth.signInWithPassword({ email, password });
          if (error) throw new Error(error.message === "Invalid login credentials" ? "Email ou mot de passe incorrect." : error.message);
          const { data: aal } = await this.sb.auth.mfa.getAuthenticatorAssuranceLevel();
          if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
            const { data: f } = await this.sb.auth.mfa.listFactors();
            const e = new Error("Code de v\xE9rification requis");
            e.code = "MFA_REQUIRED";
            e.factorId = f?.totp?.find((x) => x.status === "verified")?.id;
            throw e;
          }
          const p = await this.session();
          if (!p) {
            await this.sb.auth.signOut();
            throw new Error("Profil introuvable ou d\xE9sactiv\xE9. Contactez votre administrateur.");
          }
          return p;
        }
        async signOut() {
          await this.sb.auth.signOut();
        }
        async list(table) {
          const out = [];
          const size = 1e3;
          try {
            for (let from = 0; ; from += size) {
              const q = this.sb.from(table).select("*").range(from, from + size - 1);
              const { data, error } = await (table === "notifications" ? q.order("created_at", { ascending: false }) : q);
              if (error) throw error;
              out.push(...data);
              if (data.length < size || table === "notifications") break;
            }
          } catch (e) {
            if (isNetwork(e)) {
              const c = await offline.get(table);
              if (c) return c;
            }
            throw new Error(e.message || String(e));
          }
          if (table !== "notifications") offline.put(table, out);
          return out;
        }
        async insert(table, row) {
          const { data, error } = await this.sb.from(table).insert(row).select().single();
          if (error) throw new Error(error.message);
          return data;
        }
        async insertMany(table, rows) {
          const { data, error } = await this.sb.from(table).insert(rows).select();
          if (error) throw new Error(error.message);
          return data;
        }
        async update(table, id, patch) {
          const { data, error } = await this.sb.from(table).update({ ...patch, updated_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", id).select().single();
          if (error) throw new Error(error.message);
          return data;
        }
        async remove(table, id) {
          const { error } = await this.sb.from(table).delete().eq("id", id);
          if (error) throw new Error(error.message);
        }
        async removeWhere(table, field, value) {
          const { error } = await this.sb.from(table).delete().eq(field, value);
          if (error) throw new Error(error.message);
        }
        async adminUsers(body) {
          const { data, error } = await this.sb.functions.invoke("admin-users", { body });
          if (error) {
            let msg = error.message;
            try {
              msg = (await error.context.json()).error || msg;
            } catch {
            }
            throw new Error(msg);
          }
          if (data?.error) throw new Error(data.error);
          return data;
        }
        async createUser(payload) {
          return (await this.adminUsers({ action: "create", ...payload })).profile;
        }
        async setPassword(id, password) {
          return this.adminUsers({ action: "password", id, password });
        }
        async deleteUser(id) {
          return this.adminUsers({ action: "delete", id });
        }
        async updateOwnPassword(_id, password) {
          const { error } = await this.sb.auth.updateUser({ password });
          if (error) throw new Error(error.message);
        }
        async usernameAvailable(_id, username) {
          const { data, error } = await this.sb.rpc("username_available", { u: username });
          if (error) throw new Error(error.message);
          return data === true;
        }
        async updateOwnEmail(_id, email) {
          const { error } = await this.sb.auth.updateUser({ email }, { emailRedirectTo: location.origin + location.pathname });
          if (error) throw new Error(/already/i.test(error.message) ? "Cet email est d\xE9j\xE0 utilis\xE9 par un autre compte." : error.message);
          return { pending: true };
        }
        async uploadPhoto(path, dataUrl) {
          const blob = await (await fetch(dataUrl)).blob();
          const { error } = await this.sb.storage.from("photos").upload(path, blob, { upsert: true, contentType: "image/jpeg" });
          if (error) return dataUrl;
          return this.sb.storage.from("photos").getPublicUrl(path).data.publicUrl + "?v=" + Date.now();
        }
        async auditRange(from, to) {
          const out = [];
          const size = 1e3;
          for (let off = 0; off < 2e4; off += size) {
            const { data, error } = await this.sb.from("audit_log").select("*").gte("created_at", from).lt("created_at", to).order("created_at", { ascending: false }).range(off, off + size - 1);
            if (error) throw new Error(error.message);
            out.push(...data);
            if (data.length < size) break;
          }
          return out;
        }
        async auditLogin() {
          try {
            await this.sb.rpc("audit_login");
          } catch {
          }
        }
        async downloadBackup(id) {
          const { data, error } = await this.sb.from("sauvegardes").select("contenu").eq("id", id).single();
          if (error) throw new Error(error.message);
          return data.contenu;
        }
        subscribe(onChange) {
          this.sb.channel("ctech-db").on("postgres_changes", { event: "*", schema: "public" }, (payload) => onChange(payload.table, payload)).subscribe();
        }
      };
      backend = null;
      store = {
        user: null,
        get mode() {
          return backend?.mode;
        },
        async init() {
          if (ENV.DEV_LOCAL) {
            const { DevBackend: DevBackend2 } = await Promise.resolve().then(() => (init_dev_backend(), dev_backend_exports));
            backend = new DevBackend2(TABLES);
          } else if (ENV.SUPABASE_URL && ENV.SUPABASE_ANON_KEY) {
            try {
              const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.117.3/+esm");
              const client = createClient(ENV.SUPABASE_URL, ENV.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
              backend = new SupabaseBackend(client);
              backend.subscribe((table, payload) => {
                cache.delete(table);
                emit(table, payload);
              });
            } catch (e) {
              console.error("Supabase indisponible", e);
              const err = new Error("Impossible de joindre le serveur Supabase. V\xE9rifiez votre connexion Internet.");
              err.code = "SUPABASE_UNREACHABLE";
              throw err;
            }
          } else {
            throw new Error("Configuration Supabase manquante (js/env.js).");
          }
          try {
            this.user = await backend.session();
          } catch (e) {
            console.error(e);
            this.user = null;
          }
          setCurrentUser(this.user);
          return this.user;
        },
        async signIn(email, password) {
          this.user = await backend.signIn(email, password);
          setCurrentUser(this.user);
          cache.clear();
          this.log("connexion", "profiles", this.user.nom_complet).catch(() => {
          });
          backend.auditLogin?.();
          return this.user;
        },
        async verifyMfa(factorId, code) {
          const { error } = await backend.mfa.challengeAndVerify({ factorId, code: String(code).trim() });
          if (error) throw new Error(/invalid|expired/i.test(error.message) ? "Code incorrect ou expir\xE9." : error.message);
          this.user = await backend.session();
          if (!this.user) throw new Error("Profil introuvable ou d\xE9sactiv\xE9.");
          setCurrentUser(this.user);
          cache.clear();
          backend.auditLogin?.();
          return this.user;
        },
        async signOut() {
          await backend.signOut();
          this.user = null;
          setCurrentUser(null);
          cache.clear();
          offline.clear();
          try {
            localStorage.removeItem("ctech.profile");
          } catch {
          }
        },
        async refreshUser() {
          this.user = await backend.session();
          setCurrentUser(this.user);
          return this.user;
        },
        /** Liste d'une table, mise en cache et cloisonnée au site de l'utilisateur */
        async all(table, { force = false } = {}) {
          if (force || !cache.has(table)) cache.set(table, backend.list(table).catch((e) => {
            cache.delete(table);
            throw e;
          }));
          let rows = await cache.get(table);
          const scope = siteScope(this.user);
          if (scope && SCOPED.has(table)) rows = rows.filter((r) => r.site_id === scope);
          if (scope && table === "profiles") rows = rows.filter((r) => r.site_id === scope || r.id === this.user.id);
          if (scope && table === "formateurs") rows = rows.filter((r) => (r.site_ids || []).includes(scope));
          return rows;
        },
        async many(...tables) {
          return Promise.all(tables.map((t) => this.all(t)));
        },
        async insert(table, row, logLabel) {
          if (backend.mode === "supabase" && !navigator.onLine && OFFLINE_OK.has(table)) return this.queueInsert(table, row);
          let r;
          try {
            r = await backend.insert(table, row);
          } catch (e) {
            if (backend.mode === "supabase" && OFFLINE_OK.has(table) && /fetch|network|Failed/i.test(e.message)) return this.queueInsert(table, row);
            throw e;
          }
          cache.delete(table);
          emit(table);
          if (logLabel) this.log("cr\xE9ation", table, logLabel, r.site_id).catch(() => {
          });
          return r;
        },
        async insertMany(table, rows) {
          const r = await backend.insertMany(table, rows);
          cache.delete(table);
          emit(table);
          return r;
        },
        async update(table, id, patch, logLabel) {
          const r = await backend.update(table, id, patch);
          cache.delete(table);
          emit(table);
          if (logLabel) this.log("modification", table, logLabel, r.site_id).catch(() => {
          });
          return r;
        },
        async remove(table, id, logLabel, site_id) {
          await backend.remove(table, id);
          cache.delete(table);
          emit(table);
          if (logLabel) this.log("suppression", table, logLabel, site_id).catch(() => {
          });
        },
        async removeWhere(table, field, value) {
          await backend.removeWhere(table, field, value);
          cache.delete(table);
          emit(table);
        },
        async settings() {
          return (await this.all("settings")).find((s) => s.id === "institut") || {};
        },
        async saveSettings(patch) {
          const cur = (await this.all("settings")).find((s) => s.id === "institut");
          return cur ? this.update("settings", "institut", patch) : this.insert("settings", { id: "institut", ...patch });
        },
        async createUser(p) {
          const r = await backend.createUser(p);
          cache.delete("profiles");
          emit("profiles");
          this.log("cr\xE9ation", "profiles", p.nom_complet, p.site_id).catch(() => {
          });
          return r;
        },
        async setPassword(id, pw) {
          return backend.setPassword(id, pw);
        },
        async updateOwnPassword(pw) {
          return backend.updateOwnPassword(this.user.id, pw);
        },
        async usernameAvailable(username) {
          return backend.usernameAvailable(this.user.id, username);
        },
        async updateOwnEmail(email) {
          const r = await backend.updateOwnEmail(this.user.id, email);
          cache.delete("profiles");
          await this.refreshUser();
          return r;
        },
        /** Mise à jour de sa propre fiche (champs personnels uniquement) */
        async updateOwnProfile(patch) {
          const allowed2 = ["prenom", "nom", "nom_complet", "username", "telephone", "adresse", "photo", "avatar"];
          const clean2 = Object.fromEntries(Object.entries(patch).filter(([k2]) => allowed2.includes(k2)));
          await backend.update("profiles", this.user.id, clean2);
          cache.delete("profiles");
          emit("profiles");
          await this.refreshUser();
          return this.user;
        },
        async deleteUser(id) {
          await backend.deleteUser(id);
          cache.delete("profiles");
          emit("profiles");
        },
        async uploadPhoto(path, dataUrl) {
          return backend.uploadPhoto(path, dataUrl);
        },
        async log(action, table, label, site_id = null) {
          if (!this.user) return;
          await backend.insert("activity", { action, table_name: table, label: String(label).slice(0, 200), user_id: this.user.id, user_name: this.user.nom_complet, site_id: site_id ?? this.user.site_id ?? null });
          cache.delete("activity");
        },
        /** Journal d'audit (Super Administrateur) sur une période [from, to[ (dates ISO) */
        async auditRange(from, to) {
          return backend.auditRange(from, to);
        },
        invalidate(table) {
          table ? cache.delete(table) : cache.clear();
        },
        async rpc(fn, args) {
          return backend.rpc(fn, args);
        },
        async downloadBackup(id) {
          return backend.downloadBackup(id);
        },
        get mfa() {
          return backend.mfa;
        },
        /* ---------- Hors-ligne : file d'attente des saisies ---------- */
        async queueInsert(table, row) {
          const r = { id: row.id || uid(), ...row, created_at: (/* @__PURE__ */ new Date()).toISOString(), _pending: true };
          offline.enqueue({ table, row: { ...r, _pending: void 0 } });
          const rows = await (cache.get(table) || offline.get(table) || []);
          cache.set(table, Promise.resolve([...rows || [], r]));
          emit(table);
          emit("_queue");
          return r;
        },
        pending() {
          return offline.queue();
        },
        /** Envoie les saisies faites hors connexion ; renvoie { ok, errors } */
        async sync() {
          const q = offline.queue();
          if (!q.length || !navigator.onLine || backend.mode !== "supabase") return { ok: 0, errors: [] };
          let ok = 0;
          const errors = [];
          const rest = [];
          for (const item of q) {
            try {
              const { _pending, ...clean2 } = item.row;
              delete clean2.created_at;
              await backend.insert(item.table, clean2);
              ok++;
              cache.delete(item.table);
              emit(item.table);
            } catch (e) {
              if (isNetwork(e)) {
                rest.push(item);
              } else errors.push({ ...item, error: e.message });
            }
          }
          offline.setQueue([...rest, ...offline.queue().slice(q.length)]);
          if (errors.length) offline.addFailed(errors);
          emit("_queue");
          return { ok, errors };
        },
        failed() {
          return offline.failed();
        },
        clearFailed() {
          offline.setFailed([]);
          emit("_queue");
        },
        on(fn) {
          listeners.add(fn);
          return () => listeners.delete(fn);
        }
      };
      offline = /* @__PURE__ */ (() => {
        let dbp = null;
        const db = () => dbp || (dbp = new Promise((res, rej) => {
          const r = indexedDB.open("ctech-offline", 1);
          r.onupgradeneeded = () => r.result.createObjectStore("tables");
          r.onsuccess = () => res(r.result);
          r.onerror = () => rej(r.error);
        }));
        const tx = async (mode, fn) => {
          try {
            const d = await db();
            return await new Promise((res, rej) => {
              const t = d.transaction("tables", mode);
              const req = fn(t.objectStore("tables"));
              t.oncomplete = () => res(req?.result);
              t.onerror = () => rej(t.error);
            });
          } catch {
            return null;
          }
        };
        const ls = (k2, v) => {
          try {
            if (v === void 0) return JSON.parse(localStorage.getItem(k2) || "null");
            localStorage.setItem(k2, JSON.stringify(v));
          } catch {
            return null;
          }
        };
        return {
          get: (table) => tx("readonly", (s) => s.get(table)),
          put: (table, rows) => tx("readwrite", (s) => s.put(rows, table)),
          clear: () => tx("readwrite", (s) => s.clear()),
          profile: () => ls("ctech.profile"),
          saveProfile: (p) => ls("ctech.profile", p),
          queue: () => ls("ctech.queue") || [],
          setQueue: (q) => ls("ctech.queue", q),
          enqueue: (item) => ls("ctech.queue", [...ls("ctech.queue") || [], item]),
          failed: () => ls("ctech.queue.failed") || [],
          setFailed: (f) => ls("ctech.queue.failed", f),
          addFailed: (f) => ls("ctech.queue.failed", [...ls("ctech.queue.failed") || [], ...f])
        };
      })();
    }
  });

  // public/js/avatars.js
  function hair(style, c) {
    switch (style) {
      case "afro":
        return `<circle cx="50" cy="38" r="26" fill="${c}"/><circle cx="30" cy="44" r="12" fill="${c}"/><circle cx="70" cy="44" r="12" fill="${c}"/>`;
      case "braids":
        return `<path d="M24 44c0-18 11-28 26-28s26 10 26 28v4H24z" fill="${c}"/><path d="M27 46v36M33 48v36M67 48v36M73 46v36" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
      case "short":
        return `<path d="M27 46c-1-19 10-28 23-28s25 8 23 28c-3-9-10-13-23-13s-20 4-23 13z" fill="${c}"/>`;
      case "fade":
        return `<path d="M29 42c0-14 9-22 21-22s21 8 21 22c-5-6-12-8-21-8s-16 2-21 8z" fill="${c}"/>`;
      case "bun":
        return `<circle cx="50" cy="15" r="10" fill="${c}"/><path d="M26 46c0-17 10-27 24-27s24 10 24 27c-4-9-12-14-24-14s-20 5-24 14z" fill="${c}"/>`;
      case "long":
        return `<path d="M23 50c0-22 11-33 27-33s27 11 27 33v32H66V50H34v32H23z" fill="${c}"/>`;
      case "headwrap":
        return `<path d="M24 44c0-18 11-29 26-29s26 11 26 29c-6-4-15-6-26-6s-20 2-26 6z" fill="${c}"/><circle cx="64" cy="18" r="9" fill="${c}"/><path d="M28 40h44" stroke="rgba(255,255,255,.35)" stroke-width="3"/>`;
      case "cap":
        return `<path d="M27 40c0-14 10-22 23-22s23 8 23 22z" fill="${c === "#1b1210" ? "#f47a20" : c}"/><path d="M50 38h30c2 0 2 4 0 4H50z" fill="#c2410c"/><path d="M29 44c2-3 5-4 7-4" stroke="#1b1210" stroke-width="3"/>`;
      case "grad":
        return `<path d="M50 10 84 22 50 34 16 22z" fill="#0f172a"/><rect x="34" y="24" width="32" height="10" fill="#0f172a"/><path d="M78 24v14" stroke="#f47a20" stroke-width="2.5"/><circle cx="78" cy="40" r="3" fill="#f47a20"/>`;
      default:
        return "";
    }
  }
  function extra(acc) {
    switch (acc) {
      case "glasses":
        return `<g fill="none" stroke="#0f172a" stroke-width="2.2"><circle cx="41" cy="49" r="6"/><circle cx="59" cy="49" r="6"/><path d="M47 49h6"/></g>`;
      case "earrings":
        return `<circle cx="27" cy="58" r="3" fill="#fbbf24"/><circle cx="73" cy="58" r="3" fill="#fbbf24"/>`;
      case "beard":
        return `<path d="M34 56c2 12 8 17 16 17s14-5 16-17c-4 5-9 7-16 7s-12-2-16-7z" fill="#120d0b"/>`;
      default:
        return "";
    }
  }
  function svg([b1, b2, skin, style, hairC, shirt, acc], id) {
    const s = SKIN[skin];
    const neckline = style === "grad" ? `<path d="M36 80 50 100 64 80" fill="none" stroke="#f47a20" stroke-width="7"/>` : `<path d="M40 79c3 6 7 8 10 8s7-2 10-8" fill="${s}"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b1}"/><stop offset="1" stop-color="${b2}"/></linearGradient></defs>
<rect width="100" height="100" fill="url(#g${id})"/>
${style === "long" || style === "braids" ? hair(style, hairC) : ""}
<path d="M14 100c2-17 17-26 36-26s34 9 36 26z" fill="${shirt}"/>
${neckline}
<rect x="43" y="62" width="14" height="14" rx="6" fill="${s}"/>
<ellipse cx="50" cy="50" rx="21" ry="23" fill="${s}"/>
<circle cx="28.5" cy="52" r="4" fill="${s}"/><circle cx="71.5" cy="52" r="4" fill="${s}"/>
${style === "long" || style === "braids" ? `<path d="M27 46c0-17 10-27 23-27s23 10 23 27c-5-8-13-12-23-12s-18 4-23 12z" fill="${hairC}"/>` : hair(style, hairC)}
<circle cx="42" cy="50" r="2.4" fill="#0f172a"/><circle cx="58" cy="50" r="2.4" fill="#0f172a"/>
<path d="M43 61c4 4 10 4 14 0" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
${extra(acc)}
</svg>`;
  }
  function avatarURL(key) {
    const i = Number(String(key || "").replace("av-", "")) - 1;
    if (!(i >= 0 && i < DEF.length)) return null;
    return CACHE[key] || (CACHE[key] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg(DEF[i], i).replace(/\n/g, "")));
  }
  function userPic(u) {
    if (!u) return null;
    if (u.avatar && u.avatar.startsWith("av-")) return avatarURL(u.avatar);
    if (u.avatar === "initiales") return null;
    return u.photo || null;
  }
  function displayName(u) {
    if (!u) return "";
    const full = [u.prenom, u.nom].filter(Boolean).join(" ").trim();
    return full || u.nom_complet || u.email || "";
  }
  var SKIN, DEF, CACHE, AVATAR_KEYS;
  var init_avatars = __esm({
    "public/js/avatars.js"() {
      SKIN = ["#5b3a29", "#7a4a2f", "#8d5a3b", "#a8714a", "#c68e5e", "#e0ac7e"];
      DEF = [
        // [fond1, fond2, peau, coiffure, cheveux, tenue, accessoire]
        ["#1e4fa1", "#4f86e0", 1, "afro", "#1b1210", "#f47a20", ""],
        ["#f47a20", "#ffb27a", 0, "braids", "#14100e", "#1e4fa1", ""],
        ["#7c3aed", "#b794f6", 2, "short", "#1b1210", "#0f172a", "glasses"],
        ["#0891b2", "#67d6ea", 1, "bun", "#21160f", "#e5484d", "earrings"],
        ["#16a34a", "#6fd99a", 3, "fade", "#120d0b", "#f8fafc", ""],
        ["#e5484d", "#ff9a9e", 0, "headwrap", "#f47a20", "#1e4fa1", ""],
        ["#0f172a", "#334155", 2, "cap", "#1b1210", "#f47a20", ""],
        ["#d99a06", "#fcd34d", 1, "long", "#1b1210", "#7c3aed", "earrings"],
        ["#1e4fa1", "#93c5fd", 4, "short", "#3b2414", "#16a34a", ""],
        ["#db2777", "#f9a8d4", 2, "afro", "#2b1a12", "#0f172a", "earrings"],
        ["#475569", "#94a3b8", 0, "bald", "#000", "#1e4fa1", "beard"],
        ["#0891b2", "#a5f3fc", 3, "braids", "#21160f", "#f47a20", "glasses"],
        ["#16a34a", "#bbf7d0", 5, "long", "#5b3a1e", "#e5484d", ""],
        ["#7c3aed", "#ddd6fe", 1, "fade", "#120d0b", "#d99a06", "beard"],
        ["#f47a20", "#fed7aa", 2, "headwrap", "#16a34a", "#f8fafc", "earrings"],
        ["#1e4fa1", "#f47a20", 0, "grad", "#1b1210", "#1e4fa1", ""]
        // tenue de diplômé·e C-Tech
      ];
      CACHE = {};
      AVATAR_KEYS = DEF.map((_, i) => `av-${i + 1}`);
    }
  });

  // public/js/notify.js
  async function myNotifications(force = false) {
    try {
      return (await store.all("notifications", { force })).filter((n) => n.user_id === store.user?.id).sort((a, b) => b.created_at.localeCompare(a.created_at));
    } catch {
      return [];
    }
  }
  async function refreshBell() {
    const list2 = await myNotifications();
    const n = list2.filter((x) => !x.lu_at).length;
    const b = document.getElementById("notif-count");
    if (b) {
      b.textContent = n > 99 ? "99+" : String(n);
      b.classList.toggle("hidden", !n);
    }
    const btn = document.querySelector("[data-action=notifs]");
    if (btn) btn.setAttribute("aria-label", `Notifications${n ? ` (${n} non lue${n > 1 ? "s" : ""})` : ""}`);
    document.title = document.title.replace(/^\(\d+\+?\) /, "");
    if (n) document.title = `(${n > 99 ? "99+" : n}) ${document.title}`;
    return n;
  }
  async function markRead(ids) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    for (const id of ids) {
      try {
        await store.update("notifications", id, { lu_at: now });
      } catch {
      }
    }
    await refreshBell();
  }
  async function markUnread(id) {
    await store.update("notifications", id, { lu_at: null });
    await refreshBell();
  }
  function openNotification(n, { onChange } = {}) {
    const nv = NIVEAUX[n.niveau] || NIVEAUX.info;
    const t = TYPES_NOTIF[n.type] || TYPES_NOTIF.info;
    const m = modal({
      size: "sm",
      body: `<div class="notif-modal">
      <div class="dialog-icon tone-${nv.tone}"><i class="fa-solid ${t.icon}"></i></div>
      <div class="flex" style="justify-content:center;gap:.4rem;flex-wrap:wrap"><span class="badge tone-${nv.tone}">${nv.label}</span><span class="badge tone-primary plain">${t.label}</span></div>
      <h3>${esc(n.titre)}</h3>
      <p class="notif-msg">${esc(n.message || "")}</p>
      ${n.data?.par ? `<p class="small muted">Envoy\xE9e par ${esc(n.data.par)}</p>` : ""}
      <p class="tiny muted"><i class="fa-regular fa-clock"></i> ${new Date(n.created_at).toLocaleString("fr-FR", { dateStyle: "full", timeStyle: "short" })}</p>
      <div class="dialog-actions">
        <button class="btn btn-ghost" data-unread><i class="fa-regular fa-envelope"></i> Marquer non lue</button>
        ${n.lien ? `<a class="btn btn-primary" href="${esc(n.lien)}" data-close><i class="fa-solid fa-arrow-right"></i> Ouvrir</a>` : '<button class="btn btn-primary" data-close>Fermer</button>'}
      </div></div>`
    });
    m.el.classList.add("center-sm");
    if (!n.lu_at) {
      n.lu_at = (/* @__PURE__ */ new Date()).toISOString();
      markRead([n.id]).then(() => onChange?.());
    }
    m.el.querySelector("[data-unread]").onclick = async () => {
      n.lu_at = null;
      await markUnread(n.id);
      m.close();
      onChange?.();
    };
  }
  function notifRow(n) {
    const nv = NIVEAUX[n.niveau] || NIVEAUX.info;
    const t = TYPES_NOTIF[n.type] || TYPES_NOTIF.info;
    return `<button class="notif-row ${n.lu_at ? "" : "unread"}" data-notif="${n.id}">
    <span class="kpi-icon tone-${nv.tone}"><i class="fa-solid ${t.icon}"></i></span>
    <span class="grow"><b>${esc(n.titre)}</b><span class="notif-sub">${esc(n.message || "")}</span><small>${ago(n.created_at)}</small></span>
    ${n.lu_at ? "" : '<span class="unread-dot" aria-label="Non lue"></span>'}</button>`;
  }
  async function bellPanel(anchor) {
    let tab = "non_lues";
    let list2 = await myNotifications(true);
    const box2 = dropdown(anchor, '<div class="notif-panel"></div>', { width: "min(26rem, 94vw)" });
    const panel = box2.querySelector(".notif-panel");
    const draw = () => {
      const unread = list2.filter((n) => !n.lu_at).length;
      const rows = list2.filter((n) => tab === "toutes" || (tab === "non_lues" ? !n.lu_at : n.lu_at)).slice(0, 30);
      panel.innerHTML = `<div class="notif-head"><b>Notifications</b>${unread ? `<span class="badge tone-danger">${unread} non lue${unread > 1 ? "s" : ""}</span>` : ""}
        <button class="btn btn-sm btn-ghost" data-all ${unread ? "" : "disabled"}><i class="fa-solid fa-check-double"></i> Tout marquer comme lu</button></div>
      <div class="segmented notif-tabs">${[["non_lues", `Non lues (${unread})`], ["lues", "Lues"], ["toutes", `Toutes (${list2.length})`]].map(([k2, l]) => `<button data-tab="${k2}" class="${tab === k2 ? "active" : ""}">${l}</button>`).join("")}</div>
      <div class="notif-list">${rows.length ? rows.map(notifRow).join("") : `<div class="empty small" style="padding:1.5rem"><i class="fa-regular fa-bell-slash"></i><p>${tab === "non_lues" ? "Vous \xEAtes \xE0 jour : aucune notification non lue." : "Aucune notification."}</p></div>`}</div>
      <a class="notif-foot" href="#/notifications"><i class="fa-solid fa-inbox"></i> Ouvrir le centre de notifications</a>`;
    };
    draw();
    panel.addEventListener("click", async (e) => {
      e.stopPropagation();
      const t = e.target.closest("[data-tab]");
      if (t) {
        tab = t.dataset.tab;
        draw();
        return;
      }
      if (e.target.closest("[data-all]")) {
        await markRead(list2.filter((n) => !n.lu_at).map((n) => n.id));
        list2.forEach((n) => {
          n.lu_at || (n.lu_at = (/* @__PURE__ */ new Date()).toISOString());
        });
        draw();
        toast("Toutes les notifications sont marqu\xE9es comme lues");
        return;
      }
      const r = e.target.closest("[data-notif]");
      if (r) {
        box2.remove();
        openNotification(list2.find((n) => n.id === r.dataset.notif));
      }
      if (e.target.closest(".notif-foot")) box2.remove();
    });
  }
  async function upcomingAlerts(force = false) {
    try {
      const now = Date.now();
      return (await store.all("alertes", { force })).filter((a) => !a.annulee && new Date(a.date_reunion).getTime() > now && (!a.site_ids || !store.user?.site_id || store.user.role === "super_admin" || a.site_ids.includes(store.user.site_id))).sort((a, b) => a.date_reunion.localeCompare(b.date_reunion));
    } catch {
      return [];
    }
  }
  function countdown(d) {
    const ms = new Date(d) - Date.now();
    if (ms <= 0) return "maintenant";
    const j = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), mn = Math.floor(ms % 36e5 / 6e4);
    return j ? `dans ${j} jour${j > 1 ? "s" : ""} ${h} h` : h ? `dans ${h} h ${String(mn).padStart(2, "0")} min` : `dans ${mn} min`;
  }
  async function showAlertPopups({ only = null, force = false } = {}) {
    const list2 = only ? [only] : await upcomingAlerts(true);
    const queue = list2.filter((a) => force || !shownThisLoad.has(a.id));
    for (const a of queue) {
      shownThisLoad.add(a.id);
      await new Promise((resolve) => {
        const urgent = a.type === "urgent";
        const m = modal({
          size: "sm",
          body: `<div class="alert-pop ${urgent ? "urgent" : ""}">
          <div class="alert-pop-band"><i class="fa-solid ${a.type === "reunion" ? "fa-people-group" : urgent ? "fa-triangle-exclamation" : "fa-bullhorn"}"></i>
            <span>${a.type === "reunion" ? "RAPPEL DE R\xC9UNION" : urgent ? "ALERTE URGENTE" : "ANNONCE"}</span></div>
          <h3>${esc(a.titre)}</h3>
          ${a.message ? `<p>${esc(a.message)}</p>` : ""}
          <div class="alert-pop-when">
            <div><i class="fa-regular fa-calendar"></i><b class="cap">${new Date(a.date_reunion).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</b></div>
            <div><i class="fa-regular fa-clock"></i><b>${new Date(a.date_reunion).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</b> <span class="tag" data-cd>${countdown(a.date_reunion)}</span></div>
            ${a.lieu ? `<div><i class="fa-solid fa-location-dot"></i><b>${esc(a.lieu)}</b></div>` : ""}
            ${a.lien_visio ? `<div><i class="fa-solid fa-video"></i><a href="${esc(a.lien_visio)}" target="_blank" rel="noopener">Rejoindre en visioconf\xE9rence</a></div>` : ""}
          </div>
          <p class="tiny muted">Convoqu\xE9e par ${esc(a.created_by_nom || "la Direction")} \xB7 ce rappel s'affichera \xE0 chaque ouverture de l'application jusqu'\xE0 la date de la r\xE9union.</p>
          <div class="dialog-actions"><button class="btn btn-ghost" data-close>Me le rappeler</button><button class="btn btn-primary" data-ok><i class="fa-solid fa-check"></i> J'ai pris connaissance</button></div>
        </div>`,
          onClose: resolve
        });
        m.el.classList.add("center-sm");
        const t = setInterval(() => {
          const c = m.el.querySelector("[data-cd]");
          if (c) c.textContent = countdown(a.date_reunion);
          else clearInterval(t);
        }, 3e4);
        store.rpc("alerte_vue", { p_id: a.id, p_confirme: false }).catch(() => {
        });
        m.el.querySelector("[data-ok]").onclick = () => {
          store.rpc("alerte_vue", { p_id: a.id, p_confirme: true }).catch(() => {
          });
          m.close();
        };
      });
    }
  }
  function wireRealtime() {
    return store.on(async (table, payload) => {
      if (table === "notifications") {
        const n = await refreshBell();
        if (payload?.eventType === "INSERT" && payload.new?.user_id === store.user?.id) {
          toast(`\u{1F514} ${payload.new.titre}`, payload.new.niveau === "urgent" ? "error" : "info", 6e3);
          try {
            navigator.vibrate?.(120);
          } catch {
          }
        }
        return n;
      }
      if (table === "alertes" && payload?.eventType === "INSERT" && store.user) {
        const a = payload.new;
        if (!a.annulee && new Date(a.date_reunion) > /* @__PURE__ */ new Date() && (!a.site_ids || store.user.role === "super_admin" || a.site_ids.includes(store.user.site_id))) showAlertPopups({ only: a });
      }
    });
  }
  var NIVEAUX, TYPES_NOTIF, shownThisLoad;
  var init_notify = __esm({
    "public/js/notify.js"() {
      init_store();
      init_utils();
      init_ui();
      NIVEAUX = {
        info: { label: "Information", tone: "primary", icon: "fa-circle-info" },
        succes: { label: "Succ\xE8s", tone: "success", icon: "fa-circle-check" },
        attention: { label: "Attention", tone: "warning", icon: "fa-triangle-exclamation" },
        urgent: { label: "Urgent", tone: "danger", icon: "fa-bell" }
      };
      TYPES_NOTIF = {
        info: { label: "Information", icon: "fa-circle-info" },
        finance: { label: "Finances", icon: "fa-sack-dollar" },
        validation: { label: "Validation", icon: "fa-stamp" },
        cloture: { label: "Cl\xF4ture de caisse", icon: "fa-cash-register" },
        budget: { label: "Budget", icon: "fa-chart-pie" },
        reunion: { label: "R\xE9unions & alertes", icon: "fa-people-group" },
        systeme: { label: "Syst\xE8me", icon: "fa-gear" }
      };
      shownThisLoad = /* @__PURE__ */ new Set();
    }
  });

  // public/js/charts.js
  function showTip(e, html) {
    if (!tip) {
      tip = document.createElement("div");
      tip.className = "chart-tip";
      document.body.appendChild(tip);
    }
    tip.innerHTML = html;
    tip.style.display = "block";
    const x = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8);
    tip.style.left = x + "px";
    tip.style.top = e.clientY - tip.offsetHeight - 10 + "px";
  }
  function hideTip() {
    if (tip) tip.style.display = "none";
  }
  function bindTips(root) {
    root.querySelectorAll("[data-tip]").forEach((el) => {
      el.addEventListener("mousemove", (e) => showTip(e, el.dataset.tip));
      el.addEventListener("mouseleave", hideTip);
    });
  }
  function donut(segments, { center = "", sub = "", thickness = 22 } = {}) {
    const total = segments.reduce((a, s) => a + s.value, 0) || 1;
    const R = 80, C = 2 * Math.PI * R;
    let offset = 0;
    const gap = segments.filter((s) => s.value > 0).length > 1 ? 3 : 0;
    const arcs = segments.map((s) => {
      const len = s.value / total * C;
      const dash = Math.max(0, len - gap);
      const el = `<circle r="${R}" cx="100" cy="100" fill="none" stroke="${s.color}" stroke-width="${thickness}" stroke-linecap="butt"
      stroke-dasharray="${dash} ${C - dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 100 100)"
      data-tip="${esc(s.label)} : <b>${num(s.value)}</b> (${Math.round(s.value / total * 100)}%)" style="cursor:pointer"></circle>`;
      offset += len;
      return el;
    }).join("");
    return `<div class="donut-wrap"><svg viewBox="0 0 200 200" class="chart" role="img">
    <circle r="${R}" cx="100" cy="100" fill="none" stroke="var(--surface-3)" stroke-width="${thickness}"></circle>${arcs}</svg>
    <div class="donut-center"><b>${center}</b><span>${esc(sub)}</span></div></div>`;
  }
  function legend(items) {
    return `<div class="legend">${items.map((i) => `<span><i style="background:${i.color}"></i>${esc(i.label)}${i.value !== void 0 ? ` : <b>${i.value}</b>` : ""}</span>`).join("")}</div>`;
  }
  function lineChart(labels, series, { height = 220, money: money2 = true, area = true } = {}) {
    const W = 640, H = height, P = { l: 44, r: 12, t: 14, b: 26 };
    const all = series.flatMap((s) => s.values);
    const max = Math.max(1, ...all) * 1.12;
    const min = Math.min(0, ...all) * 1.12;
    const n = labels.length;
    const x = (i) => P.l + (n === 1 ? (W - P.l - P.r) / 2 : i * (W - P.l - P.r) / (n - 1));
    const y = (v) => H - P.b - (v - min) / (max - min) * (H - P.t - P.b);
    const ticks = 4;
    let grid = "";
    for (let i = 0; i <= ticks; i++) {
      const v = min + (max - min) / ticks * i;
      grid += `<line class="grid-line" x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${P.l - 8}" y="${y(v) + 4}" text-anchor="end">${compact(v)}</text>`;
    }
    const xl = labels.map((l, i) => `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${esc(l)}</text>`).join("");
    const smooth = (pts) => pts.reduce((d, p, i, a) => {
      if (i === 0) return `M${p[0]},${p[1]}`;
      const [px, py] = a[i - 1];
      const cx = (px + p[0]) / 2;
      return d + ` C${cx},${py} ${cx},${p[1]} ${p[0]},${p[1]}`;
    }, "");
    const paths = series.map((s, si) => {
      const pts = s.values.map((v, i) => [x(i), y(v)]);
      const d = smooth(pts);
      const gid = `g${Math.random().toString(36).slice(2, 8)}`;
      return `${area ? `<defs><linearGradient id="${gid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity=".22"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient></defs>
      <path d="${d} L${x(n - 1)},${y(Math.max(0, min))} L${x(0)},${y(Math.max(0, min))} Z" fill="url(#${gid})"/>` : ""}
      <path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.5" ${si > 0 ? 'stroke-dasharray="6 5"' : ""}/>`;
    }).join("");
    const hits = labels.map((l, i) => {
      const html = `<b>${esc(l)}</b><br>` + series.map((s) => `<span style="color:${s.color}">\u25CF</span> ${esc(s.label)} : ${money2 ? num(s.values[i]) + " FCFA" : num(s.values[i])}`).join("<br>");
      const w = (W - P.l - P.r) / Math.max(1, n - 1);
      return `<rect x="${x(i) - w / 2}" y="${P.t}" width="${w}" height="${H - P.t - P.b}" fill="transparent" data-tip="${esc(html)}"/>
      ${series.map((s) => `<circle cx="${x(i)}" cy="${y(s.values[i])}" r="3.5" fill="var(--surface)" stroke="${s.color}" stroke-width="2" pointer-events="none"/>`).join("")}`;
    }).join("");
    return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" preserveAspectRatio="none" style="height:auto">${grid}${xl}${paths}${hits}</svg>`;
  }
  function barChart(labels, series, { height = 220, money: money2 = true } = {}) {
    const W = 640, H = height, P = { l: 44, r: 8, t: 12, b: 28 };
    const max = Math.max(1, ...series.flatMap((s) => s.values)) * 1.12;
    const n = labels.length, groupW = (W - P.l - P.r) / n, bw = Math.min(26, groupW * 0.7 / series.length);
    const y = (v) => H - P.b - v / max * (H - P.t - P.b);
    let grid = "";
    for (let i = 0; i <= 4; i++) {
      const v = max / 4 * i;
      grid += `<line class="grid-line" x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${P.l - 8}" y="${y(v) + 4}" text-anchor="end">${compact(v)}</text>`;
    }
    const bars = labels.map((l, i) => {
      const gx = P.l + i * groupW + (groupW - bw * series.length) / 2;
      return series.map((s, si) => {
        const v = s.values[i];
        const h = H - P.b - y(v);
        return `<rect x="${gx + si * bw}" y="${y(v)}" width="${bw - 3}" height="${Math.max(0, h)}" rx="5" fill="${s.color}"
        data-tip="<b>${esc(l)}</b><br>${esc(s.label)} : ${money2 ? num(v) + " FCFA" : num(v)}" style="cursor:pointer"/>`;
      }).join("") + `<text x="${P.l + i * groupW + groupW / 2}" y="${H - 8}" text-anchor="middle">${esc(l.length > 12 ? l.slice(0, 11) + "\u2026" : l)}</text>`;
    }).join("");
    return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img">${grid}${bars}</svg>`;
  }
  function barList(items, { money: money2 = false } = {}) {
    const max = Math.max(1, ...items.map((i) => i.max ?? i.value));
    return `<div class="bar-list">${items.map((i) => `
    <div class="bar-item"><div class="row"><b>${esc(i.label)}</b><span class="muted">${i.right ?? (money2 ? num(i.value) + " FCFA" : num(i.value))}</span></div>
    <div class="progress lg striped"><span style="width:${Math.max(2, i.value / (i.max ?? max) * 100)}%;background-color:${i.color}"></span></div></div>`).join("")}</div>`;
  }
  var tip;
  var init_charts = __esm({
    "public/js/charts.js"() {
      init_utils();
    }
  });

  // public/js/domain.js
  function makeCtx({ sites = [], secteurs = [], filieres = [], sessions = [] }) {
    return { sites: byId(sites), secteurs: byId(secteurs), filieres: byId(filieres), sessions: byId(sessions) };
  }
  function feesFor(filiere, secteur) {
    const ins = filiere?.frais_inscription ?? secteur?.frais_inscription ?? 0;
    const men = filiere?.mensualite ?? secteur?.mensualite ?? 0;
    return { ins, men };
  }
  function studentFees(st, ctx) {
    const fil = ctx.filieres[st.filiere_id];
    const sec = fil && ctx.secteurs[fil.secteur_id];
    const { ins, men } = feesFor(fil, sec);
    const duree = st.duree_mois || fil?.duree_mois || 6;
    return { ins, men, duree, total: ins + men * duree };
  }
  function studentBalance(st, payments, ctx, today = /* @__PURE__ */ new Date()) {
    const f = studentFees(st, ctx);
    const mine = payments.filter((p) => p.student_id === st.id);
    const scol = mine.filter((p) => p.type === "inscription" || p.type === "mensualite");
    const paid = sum(scol, (p) => netMontant(p));
    const start = ctx.sessions[st.session_id]?.date_debut || st.date_inscription;
    let monthsDue = Math.min(f.duree, monthsBetween(start, today));
    if (["abandon", "suspendu"].includes(st.statut)) monthsDue = Math.min(monthsDue, Math.ceil((paid - f.ins) / (f.men || 1)));
    const expected = f.ins + f.men * Math.max(0, monthsDue);
    const arrears = Math.max(0, expected - paid);
    const remaining = Math.max(0, f.total - paid);
    const monthsPaid = sum(scol.filter((p) => p.type === "mensualite"), (p) => p.montant) / (f.men || 1);
    let state = "a_jour";
    if (remaining <= 0) state = "solde";
    else if (arrears >= f.men && f.men > 0) state = "retard";
    else if (arrears > 0) state = "partiel";
    return { ...f, paid, expected, arrears, remaining, monthsDue, monthsPaid: Math.floor(monthsPaid), state, payments: mine, nextMonth: Math.min(f.duree, Math.floor(monthsPaid) + 1) };
  }
  function studentAverage(studentId, grades, evaluationsById) {
    let w = 0, t = 0;
    for (const g of grades) {
      if (g.student_id !== studentId || g.note === null || g.note === void 0) continue;
      const e = evaluationsById[g.evaluation_id];
      if (!e) continue;
      const c = Number(e.coefficient) || 1;
      t += g.note / (e.bareme || 20) * 20 * c;
      w += c;
    }
    if (!w) return null;
    const moy = Math.round(t / w * 100) / 100;
    return { moyenne: moy, mention: MENTIONS(moy), count: w };
  }
  function nextMatricule(site, students, date = /* @__PURE__ */ new Date()) {
    const yy = String(date.getFullYear()).slice(2);
    const prefix = `CT-${site.code}-${yy}-`;
    const max = students.filter((s) => s.matricule?.startsWith(`CT-${site.code}-`)).map((s) => parseInt(s.matricule.split("-").pop(), 10) || 0).reduce((a, b) => Math.max(a, b), 0);
    return prefix + String(max + 1).padStart(4, "0");
  }
  function nextNumber(rows, field, prefix) {
    const max = rows.map((r) => parseInt(String(r[field] || "").replace(/\D/g, ""), 10) || 0).reduce((a, b) => Math.max(a, b), 0);
    return prefix + String(max + 1).padStart(6, "0");
  }
  function lockInfo(row) {
    if (isSuper()) return { locked: false, label: "Super Administrateur : non soumis au verrou de 6 h" };
    const t = row?.created_at ? new Date(row.created_at).getTime() : Date.now();
    const left = t + LOCK_HOURS * 36e5 - Date.now();
    if (left <= 0) return { locked: true, label: "Verrouill\xE9 (enregistr\xE9 il y a plus de 6 h)" };
    const h = Math.floor(left / 36e5), m = Math.ceil(left % 36e5 / 6e4);
    return { locked: false, label: `Modifiable encore ${h ? h + " h " : ""}${m} min` };
  }
  function refundInfo(p, settings = {}) {
    const delai = Number(settings.delai_remboursement_h) || 72;
    const reste = netMontant(p);
    const left = new Date(p.created_at || Date.now()).getTime() + delai * 36e5 - Date.now();
    if (reste <= 0) return { ok: false, reste: 0, label: "Enti\xE8rement rembours\xE9" };
    if (left <= 0 && !isSuper()) return { ok: false, reste, label: `D\xE9lai de remboursement (${delai} h) d\xE9pass\xE9` };
    const h = Math.max(0, Math.floor(left / 36e5));
    return { ok: true, reste, label: isSuper() && left <= 0 ? "Remboursable (Super Administrateur)" : `Remboursable encore ${h} h` };
  }
  var BALANCE_STATES, fullName, LOCK_HOURS, lockBadge, netMontant, partDG;
  var init_domain = __esm({
    "public/js/domain.js"() {
      init_utils();
      init_catalog();
      init_auth();
      BALANCE_STATES = {
        solde: { label: "Sold\xE9", tone: "success", color: "#16a34a" },
        a_jour: { label: "\xC0 jour", tone: "primary", color: "#1e4fa1" },
        partiel: { label: "Partiel", tone: "warning", color: "#d99a06" },
        retard: { label: "En retard", tone: "danger", color: "#e5484d" }
      };
      fullName = (s) => `${s?.nom ?? ""} ${s?.prenom ?? ""}`.trim();
      LOCK_HOURS = 6;
      lockBadge = (row) => `<span class="icon-btn sm lock-ico" title="${lockInfo(row).label}" aria-label="${lockInfo(row).label}"><i class="fa-solid fa-lock"></i></span>`;
      netMontant = (p) => (Number(p?.montant) || 0) - (Number(p?.montant_rembourse) || 0);
      partDG = (p) => Math.round(netMontant(p) * (p?.taux_dg ?? 10) / 100);
    }
  });

  // public/js/pages/dashboard.js
  var dashboard_exports = {};
  __export(dashboard_exports, {
    periodRange: () => periodRange,
    render: () => render
  });
  function periodRange(p, now = /* @__PURE__ */ new Date()) {
    const s = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (p === "semaine") s.setDate(s.getDate() - (s.getDay() + 6) % 7);
    if (p === "mois") s.setDate(1);
    if (p === "annee") {
      s.setMonth(0, 1);
    }
    return [iso(s), iso(now)];
  }
  async function render({ el, app: app2 }) {
    let period = localStorage.getItem("ctech.period") || "mois";
    const [sites, secteurs, filieres, sessions, studentsAll, paymentsAll, expensesAll, evaluationsAll] = await store.many("sites", "secteurs", "filieres", "sessions", "students", "payments", "expenses", "evaluations");
    const students = app2.bySite(studentsAll), payments = app2.bySite(paymentsAll), expenses = app2.bySite(expensesAll), evaluations = app2.bySite(evaluationsAll);
    const ctx = makeCtx({ sites, secteurs, filieres, sessions });
    const u = me();
    const showFin = can("encaissements", "r") || can("solde", "r");
    function draw() {
      const [from, to] = periodRange(period);
      const inRange = (d) => d >= from && d <= to;
      const actifs = students.filter((s) => s.statut === "actif");
      const newIns = students.filter((s) => inRange(s.date_inscription));
      const inc = payments.filter((p) => inRange(p.date_paiement));
      const out = expenses.filter((e) => inRange(e.date_depense));
      const incT = sum(inc, (p) => p.montant), outT = sum(out, (e) => e.montant), dgT = sum(inc, (p) => partDG(p));
      const now = /* @__PURE__ */ new Date();
      const months = Array.from({ length: 12 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - 11 + i, 1));
      const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const incBy = groupBy(payments, (p) => p.date_paiement.slice(0, 7));
      const outBy = groupBy(expenses, (e) => e.date_depense.slice(0, 7));
      const incSeries = months.map((m) => sum(incBy[key(m)] || [], (p) => p.montant));
      const outSeries = months.map((m) => sum(outBy[key(m)] || [], (e) => e.montant));
      const bySec = secteurs.sort((a, b) => a.ordre - b.ordre).map((s) => ({
        label: s.nom.replace("Secteur ", ""),
        color: s.couleur,
        value: actifs.filter((st) => ctx.filieres[st.filiere_id]?.secteur_id === s.id).length
      }));
      const balances = actifs.map((st) => ({ st, b: studentBalance(st, payments, ctx) }));
      const states = Object.entries(BALANCE_STATES).map(([k2, v]) => {
        const list2 = balances.filter((x) => x.b.state === k2);
        return { label: v.label, color: v.color, value: list2.length, max: Math.max(1, balances.length), right: `${list2.length} \xE9tudiant(s) \u2502 ${k2 === "retard" || k2 === "partiel" ? fcfa(sum(list2, (x) => x.b.arrears)) + " dus" : fcfa(sum(list2, (x) => x.b.paid))}` };
      });
      const late = balances.filter((x) => x.b.arrears > 0).sort((a, b) => b.b.arrears - a.b.arrears).slice(0, 5);
      const siteList = app2.site ? sites.filter((s) => s.id === app2.site) : isSuper() ? sites : sites.filter((s) => s.id === u.site_id);
      const upcoming = evaluations.filter((e) => e.date >= iso()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
      const recent = [...payments].sort((a, b) => (b.date_paiement + b.created_at).localeCompare(a.date_paiement + a.created_at)).slice(0, 6);
      const stById = Object.fromEntries(studentsAll.map((s) => [s.id, s]));
      const firstName = (u.nom_complet || "").split(" ")[0];
      const scopeLabel = app2.site ? app2.siteName(app2.site) : isSuper() ? "tous les sites" : app2.siteName(u.site_id);
      el.innerHTML = `
    <div class="page-head">
      <div><p class="eyebrow">Pilotez et suivez votre centre \u2014 ${esc(scopeLabel)}</p><h1>Tableau de bord</h1></div>
      <div class="segmented" role="tablist">${Object.entries(PERIODS).map(([k2, v]) => `<button data-p="${k2}" class="${k2 === period ? "active" : ""}" role="tab" aria-selected="${k2 === period}">${v}</button>`).join("")}</div>
    </div>

    <div class="grid" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr);margin-bottom:1.25rem" id="hero-row">
      <div class="hero" style="--hero-img:url('${new URL("assets/img/ceremonie-3.jpg", location.href).href}')">
        <span class="tag"><i class="fa-solid fa-sparkles fa-star"></i> ${(/* @__PURE__ */ new Date()).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</span>
        <h2>Bonjour ${esc(firstName)}, pr\xEAt(e) \xE0 former les professionnels de demain ?</h2>
        <p>${num(actifs.length)} \xE9tudiants actifs \xB7 ${num(newIns.length)} inscription(s) ${PERIODS[period].toLowerCase()} \xB7 ${siteList.length} site(s)</p>
        ${can("inscriptions", "c") ? '<a class="btn btn-accent" href="#/inscription?nouveau=1"><i class="fa-solid fa-user-plus"></i> Nouvelle inscription</a>' : ""}
      </div>
      <div class="card" style="display:flex;flex-direction:column">
        <div class="card-head"><h3>Raccourcis</h3></div>
        <div class="list" style="flex:1">
          ${can("encaissements", "c") ? '<a class="list-item" href="#/finances/encaissements?nouveau=1"><span class="kpi-icon tone-success"><i class="fa-solid fa-circle-arrow-down"></i></span><span class="grow"><b>Encaisser un paiement</b><span>Inscription, mensualit\xE9, frais\u2026</span></span><i class="fa-solid fa-chevron-right muted"></i></a>' : ""}
          ${can("evaluations", "r") ? '<a class="list-item" href="#/scolarite/evaluations"><span class="kpi-icon tone-violet"><i class="fa-solid fa-file-pen"></i></span><span class="grow"><b>Devoirs & examens</b><span>Saisir les notes</span></span><i class="fa-solid fa-chevron-right muted"></i></a>' : ""}
          ${can("emploi_temps", "r") ? '<a class="list-item" href="#/scolarite/emploi-du-temps"><span class="kpi-icon tone-info"><i class="fa-solid fa-calendar-week"></i></span><span class="grow"><b>Emploi du temps</b><span>Planning de la semaine</span></span><i class="fa-solid fa-chevron-right muted"></i></a>' : ""}
        </div>
      </div>
    </div>

    <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
      ${kpi("\xC9tudiants actifs", num(actifs.length), "fa-user-graduate", "primary", `${num(students.length)} au total`)}
      ${kpi("Inscriptions", num(newIns.length), "fa-user-plus", "accent", PERIODS[period])}
      ${showFin ? kpi("Encaissements", compactMoney(incT), "fa-circle-arrow-down", "success", `${inc.length} op\xE9ration(s)`) : kpi("Dipl\xF4m\xE9s", num(students.filter((s) => s.statut === "diplome").length), "fa-graduation-cap", "success", "depuis l'ouverture")}
      ${can("decaissements", "r") ? kpi("Solde caisse principale", compactMoney(incT - dgT - outT), "fa-scale-balanced", incT - dgT - outT >= 0 ? "info" : "danger", `Fonds DG : ${fcfa(dgT)} \xB7 D\xE9caissements : ${fcfa(outT)}`) : kpi("\xC9valuations \xE0 venir", num(upcoming.length), "fa-file-pen", "info", "devoirs, examens, expos\xE9s")}
    </div>

    <div class="grid grid-3" style="margin-bottom:1.25rem">
      ${showFin ? `<div class="card span-2">
        <div class="card-head"><div><h3>Encaissements vs D\xE9caissements</h3><p class="sub">12 derniers mois</p></div>
          ${legend([{ label: "Encaissements", color: "var(--primary)" }, ...can("decaissements", "r") ? [{ label: "D\xE9caissements", color: "var(--accent)" }] : []])}</div>
        ${lineChart(months.map((m) => MONTHS_SHORT[m.getMonth()]), [{ label: "Encaissements", color: "#1e4fa1", values: incSeries }, ...can("decaissements", "r") ? [{ label: "D\xE9caissements", color: "#f47a20", values: outSeries }] : []])}
      </div>` : `<div class="card span-2"><div class="card-head"><h3>Prochaines \xE9valuations</h3></div>${upcomingList(upcoming, ctx, app2)}</div>`}
      <div class="card">
        <div class="card-head"><div><h3>\xC9tudiants par secteur</h3><p class="sub">\xC9tudiants actifs</p></div>${can("filieres", "r") ? '<a class="icon-btn sm" href="#/scolarite/filieres" aria-label="Voir les fili\xE8res"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>' : ""}</div>
        ${donut(bySec, { center: num(actifs.length), sub: "actifs" })}
        <div class="mt-2">${legend(bySec.map((s) => ({ ...s, value: s.value })))}</div>
      </div>
    </div>

    <div class="grid grid-3" style="margin-bottom:1.25rem">
      ${showFin ? `<div class="card span-2">
        <div class="card-head"><div><h3>Situation des paiements</h3><p class="sub">Scolarit\xE9 des \xE9tudiants actifs</p></div><a class="icon-btn sm" href="#/finances/encaissements?vue=impayes" aria-label="Voir les impay\xE9s"><i class="fa-solid fa-sliders"></i></a></div>
        ${barList(states)}
      </div>` : ""}
      <div class="card ${showFin ? "" : "span-3"}">
        <div class="card-head"><div><h3>Effectifs par site</h3><p class="sub">Actifs / total</p></div></div>
        <div class="list">${siteList.map((s) => {
        const all = students.filter((x) => x.site_id === s.id);
        const a = all.filter((x) => x.statut === "actif").length;
        return `<div class="list-item"><span class="kpi-icon tone-${s.ville === "Brazzaville" ? "primary" : "accent"}"><i class="fa-solid fa-building"></i></span>
            <span class="grow"><b>${esc(s.nom)}</b><span>${esc(s.ville)}</span><div class="progress mt-1"><span style="width:${all.length ? a / all.length * 100 : 0}%"></span></div></span><b>${a}<span class="muted small">/${all.length}</span></b></div>`;
      }).join("") || empty("Aucun site")}</div>
      </div>
    </div>

    <div class="grid grid-3">
      ${showFin ? `<div class="card">
        <div class="card-head"><h3>Derniers encaissements</h3><a class="small" href="#/finances/encaissements">Tout voir <i class="fa-solid fa-chevron-right"></i></a></div>
        <div class="list">${recent.map((p) => {
        const s = stById[p.student_id];
        return `<div class="list-item">${avatar(fullName(s) || p.libelle || "Recette", s?.photo)}<span class="grow"><b class="truncate">${esc(s ? fullName(s) : p.libelle || "Recette diverse")}</b><span>${esc(p.type === "mensualite" ? "Mensualit\xE9 " + (p.mois_index || "") : p.type)} \xB7 ${fdate(p.date_paiement)}</span></span><b class="c-success nowrap">+${num(p.montant)}</b></div>`;
      }).join("") || empty("Aucun encaissement")}</div>
      </div>
      <div class="card">
        <div class="card-head"><h3>Retards de paiement</h3>${badge(balances.filter((x) => x.b.state === "retard").length + " en retard", "danger", true)}</div>
        <div class="list">${late.map(({ st, b }) => `<a class="list-item" href="#/inscription/${st.id}">${avatar(fullName(st), st.photo)}<span class="grow"><b class="truncate">${esc(fullName(st))}</b><span>${esc(ctx.filieres[st.filiere_id]?.nom || "")}</span></span><b class="c-danger nowrap">${num(b.arrears)}</b></a>`).join("") || empty("Aucun retard \u{1F389}", "fa-face-smile")}</div>
      </div>` : ""}
      <div class="card ${showFin ? "" : "span-3"}">
        <div class="card-head"><h3>Prochaines \xE9valuations</h3>${can("evaluations", "r") ? '<a class="small" href="#/scolarite/evaluations">Tout voir <i class="fa-solid fa-chevron-right"></i></a>' : ""}</div>
        ${upcomingList(upcoming, ctx, app2)}
      </div>
    </div>`;
      el.querySelectorAll("[data-p]").forEach((b) => b.onclick = () => {
        period = b.dataset.p;
        localStorage.setItem("ctech.period", period);
        draw();
      });
      bindTips(el);
      const hr = el.querySelector("#hero-row");
      if (innerWidth < 900) hr.style.gridTemplateColumns = "1fr";
    }
    draw();
  }
  function compactMoney(n) {
    return Math.abs(n) >= 1e6 ? `${compact(n)} <small class="muted" style="font-size:.9rem">FCFA</small>` : `${num(n)} <small class="muted" style="font-size:.9rem">FCFA</small>`;
  }
  function kpi(label, value, icon, tone, foot) {
    return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div>
    <div class="kpi-value">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
  }
  function upcomingList(list2, ctx, app2) {
    if (!list2.length) return empty("Aucune \xE9valuation planifi\xE9e", "fa-calendar-check");
    return `<div class="list">${list2.map((e) => {
      const t = TYPES_EVALUATION[e.type];
      const d = parseDate(e.date);
      return `<div class="list-item"><span class="kpi-icon tone-${t.tone}" style="flex-direction:column;line-height:1;gap:0"><b style="font-size:1rem">${d.getDate()}</b><span class="tiny">${MONTHS_SHORT[d.getMonth()]}</span></span>
      <span class="grow"><b class="truncate">${esc(e.titre)} \u2014 ${esc(e.module)}</b><span class="truncate">${esc(ctx.filieres[e.filiere_id]?.nom || "")} \xB7 ${esc(app2.siteName(e.site_id))}</span></span>${badge(t.label.replace("Examen de ", "Exam. "), t.tone, true)}</div>`;
    }).join("")}</div>`;
  }
  var PERIODS;
  var init_dashboard = __esm({
    "public/js/pages/dashboard.js"() {
      init_store();
      init_auth();
      init_utils();
      init_charts();
      init_ui();
      init_domain();
      init_catalog();
      PERIODS = { jour: "Aujourd'hui", semaine: "Cette semaine", mois: "Ce mois", annee: "Cette ann\xE9e" };
    }
  });

  // node_modules/qrcode-generator/dist/qrcode.mjs
  var qrcode, QRMode, QRErrorCorrectionLevel, QRMaskPattern, QRUtil, QRMath, qrPolynomial, QRRSBlock, qrBitBuffer, qrNumber, qrAlphaNum, qr8BitByte, qrKanji, byteArrayOutputStream, base64EncodeOutputStream, base64DecodeInputStream, gifImage, createDataURL, qrcode_default, stringToBytes;
  var init_qrcode = __esm({
    "node_modules/qrcode-generator/dist/qrcode.mjs"() {
      qrcode = function(typeNumber, errorCorrectionLevel) {
        const PAD0 = 236;
        const PAD1 = 17;
        let _typeNumber = typeNumber;
        const _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
        let _modules = null;
        let _moduleCount = 0;
        let _dataCache = null;
        const _dataList = [];
        const _this = {};
        const makeImpl = function(test, maskPattern) {
          _moduleCount = _typeNumber * 4 + 17;
          _modules = function(moduleCount) {
            const modules = new Array(moduleCount);
            for (let row = 0; row < moduleCount; row += 1) {
              modules[row] = new Array(moduleCount);
              for (let col = 0; col < moduleCount; col += 1) {
                modules[row][col] = null;
              }
            }
            return modules;
          }(_moduleCount);
          setupPositionProbePattern(0, 0);
          setupPositionProbePattern(_moduleCount - 7, 0);
          setupPositionProbePattern(0, _moduleCount - 7);
          setupPositionAdjustPattern();
          setupTimingPattern();
          setupTypeInfo(test, maskPattern);
          if (_typeNumber >= 7) {
            setupTypeNumber(test);
          }
          if (_dataCache == null) {
            _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
          }
          mapData(_dataCache, maskPattern);
        };
        const setupPositionProbePattern = function(row, col) {
          for (let r = -1; r <= 7; r += 1) {
            if (row + r <= -1 || _moduleCount <= row + r) continue;
            for (let c = -1; c <= 7; c += 1) {
              if (col + c <= -1 || _moduleCount <= col + c) continue;
              if (0 <= r && r <= 6 && (c == 0 || c == 6) || 0 <= c && c <= 6 && (r == 0 || r == 6) || 2 <= r && r <= 4 && 2 <= c && c <= 4) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        };
        const getBestMaskPattern = function() {
          let minLostPoint = 0;
          let pattern = 0;
          for (let i = 0; i < 8; i += 1) {
            makeImpl(true, i);
            const lostPoint = QRUtil.getLostPoint(_this);
            if (i == 0 || minLostPoint > lostPoint) {
              minLostPoint = lostPoint;
              pattern = i;
            }
          }
          return pattern;
        };
        const setupTimingPattern = function() {
          for (let r = 8; r < _moduleCount - 8; r += 1) {
            if (_modules[r][6] != null) {
              continue;
            }
            _modules[r][6] = r % 2 == 0;
          }
          for (let c = 8; c < _moduleCount - 8; c += 1) {
            if (_modules[6][c] != null) {
              continue;
            }
            _modules[6][c] = c % 2 == 0;
          }
        };
        const setupPositionAdjustPattern = function() {
          const pos = QRUtil.getPatternPosition(_typeNumber);
          for (let i = 0; i < pos.length; i += 1) {
            for (let j = 0; j < pos.length; j += 1) {
              const row = pos[i];
              const col = pos[j];
              if (_modules[row][col] != null) {
                continue;
              }
              for (let r = -2; r <= 2; r += 1) {
                for (let c = -2; c <= 2; c += 1) {
                  if (r == -2 || r == 2 || c == -2 || c == 2 || r == 0 && c == 0) {
                    _modules[row + r][col + c] = true;
                  } else {
                    _modules[row + r][col + c] = false;
                  }
                }
              }
            }
          }
        };
        const setupTypeNumber = function(test) {
          const bits = QRUtil.getBCHTypeNumber(_typeNumber);
          for (let i = 0; i < 18; i += 1) {
            const mod = !test && (bits >> i & 1) == 1;
            _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
          }
          for (let i = 0; i < 18; i += 1) {
            const mod = !test && (bits >> i & 1) == 1;
            _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
          }
        };
        const setupTypeInfo = function(test, maskPattern) {
          const data = _errorCorrectionLevel << 3 | maskPattern;
          const bits = QRUtil.getBCHTypeInfo(data);
          for (let i = 0; i < 15; i += 1) {
            const mod = !test && (bits >> i & 1) == 1;
            if (i < 6) {
              _modules[i][8] = mod;
            } else if (i < 8) {
              _modules[i + 1][8] = mod;
            } else {
              _modules[_moduleCount - 15 + i][8] = mod;
            }
          }
          for (let i = 0; i < 15; i += 1) {
            const mod = !test && (bits >> i & 1) == 1;
            if (i < 8) {
              _modules[8][_moduleCount - i - 1] = mod;
            } else if (i < 9) {
              _modules[8][15 - i - 1 + 1] = mod;
            } else {
              _modules[8][15 - i - 1] = mod;
            }
          }
          _modules[_moduleCount - 8][8] = !test;
        };
        const mapData = function(data, maskPattern) {
          let inc = -1;
          let row = _moduleCount - 1;
          let bitIndex = 7;
          let byteIndex = 0;
          const maskFunc = QRUtil.getMaskFunction(maskPattern);
          for (let col = _moduleCount - 1; col > 0; col -= 2) {
            if (col == 6) col -= 1;
            while (true) {
              for (let c = 0; c < 2; c += 1) {
                if (_modules[row][col - c] == null) {
                  let dark = false;
                  if (byteIndex < data.length) {
                    dark = (data[byteIndex] >>> bitIndex & 1) == 1;
                  }
                  const mask = maskFunc(row, col - c);
                  if (mask) {
                    dark = !dark;
                  }
                  _modules[row][col - c] = dark;
                  bitIndex -= 1;
                  if (bitIndex == -1) {
                    byteIndex += 1;
                    bitIndex = 7;
                  }
                }
              }
              row += inc;
              if (row < 0 || _moduleCount <= row) {
                row -= inc;
                inc = -inc;
                break;
              }
            }
          }
        };
        const createBytes = function(buffer, rsBlocks) {
          let offset = 0;
          let maxDcCount = 0;
          let maxEcCount = 0;
          const dcdata = new Array(rsBlocks.length);
          const ecdata = new Array(rsBlocks.length);
          for (let r = 0; r < rsBlocks.length; r += 1) {
            const dcCount = rsBlocks[r].dataCount;
            const ecCount = rsBlocks[r].totalCount - dcCount;
            maxDcCount = Math.max(maxDcCount, dcCount);
            maxEcCount = Math.max(maxEcCount, ecCount);
            dcdata[r] = new Array(dcCount);
            for (let i = 0; i < dcdata[r].length; i += 1) {
              dcdata[r][i] = 255 & buffer.getBuffer()[i + offset];
            }
            offset += dcCount;
            const rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
            const rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);
            const modPoly = rawPoly.mod(rsPoly);
            ecdata[r] = new Array(rsPoly.getLength() - 1);
            for (let i = 0; i < ecdata[r].length; i += 1) {
              const modIndex = i + modPoly.getLength() - ecdata[r].length;
              ecdata[r][i] = modIndex >= 0 ? modPoly.getAt(modIndex) : 0;
            }
          }
          let totalCodeCount = 0;
          for (let i = 0; i < rsBlocks.length; i += 1) {
            totalCodeCount += rsBlocks[i].totalCount;
          }
          const data = new Array(totalCodeCount);
          let index = 0;
          for (let i = 0; i < maxDcCount; i += 1) {
            for (let r = 0; r < rsBlocks.length; r += 1) {
              if (i < dcdata[r].length) {
                data[index] = dcdata[r][i];
                index += 1;
              }
            }
          }
          for (let i = 0; i < maxEcCount; i += 1) {
            for (let r = 0; r < rsBlocks.length; r += 1) {
              if (i < ecdata[r].length) {
                data[index] = ecdata[r][i];
                index += 1;
              }
            }
          }
          return data;
        };
        const createData = function(typeNumber2, errorCorrectionLevel2, dataList) {
          const rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, errorCorrectionLevel2);
          const buffer = qrBitBuffer();
          for (let i = 0; i < dataList.length; i += 1) {
            const data = dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
            data.write(buffer);
          }
          let totalDataCount = 0;
          for (let i = 0; i < rsBlocks.length; i += 1) {
            totalDataCount += rsBlocks[i].dataCount;
          }
          if (buffer.getLengthInBits() > totalDataCount * 8) {
            throw "code length overflow. (" + buffer.getLengthInBits() + ">" + totalDataCount * 8 + ")";
          }
          if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
            buffer.put(0, 4);
          }
          while (buffer.getLengthInBits() % 8 != 0) {
            buffer.putBit(false);
          }
          while (true) {
            if (buffer.getLengthInBits() >= totalDataCount * 8) {
              break;
            }
            buffer.put(PAD0, 8);
            if (buffer.getLengthInBits() >= totalDataCount * 8) {
              break;
            }
            buffer.put(PAD1, 8);
          }
          return createBytes(buffer, rsBlocks);
        };
        _this.addData = function(data, mode) {
          mode = mode || "Byte";
          let newData = null;
          switch (mode) {
            case "Numeric":
              newData = qrNumber(data);
              break;
            case "Alphanumeric":
              newData = qrAlphaNum(data);
              break;
            case "Byte":
              newData = qr8BitByte(data);
              break;
            case "Kanji":
              newData = qrKanji(data);
              break;
            default:
              throw "mode:" + mode;
          }
          _dataList.push(newData);
          _dataCache = null;
        };
        _this.isDark = function(row, col) {
          if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
            throw row + "," + col;
          }
          return _modules[row][col];
        };
        _this.getModuleCount = function() {
          return _moduleCount;
        };
        _this.make = function() {
          if (_typeNumber < 1) {
            let typeNumber2 = 1;
            for (; typeNumber2 < 40; typeNumber2++) {
              const rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, _errorCorrectionLevel);
              const buffer = qrBitBuffer();
              for (let i = 0; i < _dataList.length; i++) {
                const data = _dataList[i];
                buffer.put(data.getMode(), 4);
                buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
                data.write(buffer);
              }
              let totalDataCount = 0;
              for (let i = 0; i < rsBlocks.length; i++) {
                totalDataCount += rsBlocks[i].dataCount;
              }
              if (buffer.getLengthInBits() <= totalDataCount * 8) {
                break;
              }
            }
            _typeNumber = typeNumber2;
          }
          makeImpl(false, getBestMaskPattern());
        };
        _this.createTableTag = function(cellSize, margin) {
          cellSize = cellSize || 2;
          margin = typeof margin == "undefined" ? cellSize * 4 : margin;
          let qrHtml = "";
          qrHtml += '<table style="';
          qrHtml += " border-width: 0px; border-style: none;";
          qrHtml += " border-collapse: collapse;";
          qrHtml += " padding: 0px; margin: " + margin + "px;";
          qrHtml += '">';
          qrHtml += "<tbody>";
          for (let r = 0; r < _this.getModuleCount(); r += 1) {
            qrHtml += "<tr>";
            for (let c = 0; c < _this.getModuleCount(); c += 1) {
              qrHtml += '<td style="';
              qrHtml += " border-width: 0px; border-style: none;";
              qrHtml += " border-collapse: collapse;";
              qrHtml += " padding: 0px; margin: 0px;";
              qrHtml += " width: " + cellSize + "px;";
              qrHtml += " height: " + cellSize + "px;";
              qrHtml += " background-color: ";
              qrHtml += _this.isDark(r, c) ? "#000000" : "#ffffff";
              qrHtml += ";";
              qrHtml += '"/>';
            }
            qrHtml += "</tr>";
          }
          qrHtml += "</tbody>";
          qrHtml += "</table>";
          return qrHtml;
        };
        _this.createSvgTag = function(cellSize, margin, alt, title) {
          let opts = {};
          if (typeof arguments[0] == "object") {
            opts = arguments[0];
            cellSize = opts.cellSize;
            margin = opts.margin;
            alt = opts.alt;
            title = opts.title;
          }
          cellSize = cellSize || 2;
          margin = typeof margin == "undefined" ? cellSize * 4 : margin;
          alt = typeof alt === "string" ? { text: alt } : alt || {};
          alt.text = alt.text || null;
          alt.id = alt.text ? alt.id || "qrcode-description" : null;
          title = typeof title === "string" ? { text: title } : title || {};
          title.text = title.text || null;
          title.id = title.text ? title.id || "qrcode-title" : null;
          const size = _this.getModuleCount() * cellSize + margin * 2;
          let c, mc, r, mr, qrSvg = "", rect;
          rect = "l" + cellSize + ",0 0," + cellSize + " -" + cellSize + ",0 0,-" + cellSize + "z ";
          qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
          qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : "";
          qrSvg += ' viewBox="0 0 ' + size + " " + size + '" ';
          qrSvg += ' preserveAspectRatio="xMinYMin meet"';
          qrSvg += title.text || alt.text ? ' role="img" aria-labelledby="' + escapeXml([title.id, alt.id].join(" ").trim()) + '"' : "";
          qrSvg += ">";
          qrSvg += title.text ? '<title id="' + escapeXml(title.id) + '">' + escapeXml(title.text) + "</title>" : "";
          qrSvg += alt.text ? '<description id="' + escapeXml(alt.id) + '">' + escapeXml(alt.text) + "</description>" : "";
          qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
          qrSvg += '<path d="';
          for (r = 0; r < _this.getModuleCount(); r += 1) {
            mr = r * cellSize + margin;
            for (c = 0; c < _this.getModuleCount(); c += 1) {
              if (_this.isDark(r, c)) {
                mc = c * cellSize + margin;
                qrSvg += "M" + mc + "," + mr + rect;
              }
            }
          }
          qrSvg += '" stroke="transparent" fill="black"/>';
          qrSvg += "</svg>";
          return qrSvg;
        };
        _this.createDataURL = function(cellSize, margin) {
          cellSize = cellSize || 2;
          margin = typeof margin == "undefined" ? cellSize * 4 : margin;
          const size = _this.getModuleCount() * cellSize + margin * 2;
          const min = margin;
          const max = size - margin;
          return createDataURL(size, size, function(x, y) {
            if (min <= x && x < max && min <= y && y < max) {
              const c = Math.floor((x - min) / cellSize);
              const r = Math.floor((y - min) / cellSize);
              return _this.isDark(r, c) ? 0 : 1;
            } else {
              return 1;
            }
          });
        };
        _this.createImgTag = function(cellSize, margin, alt) {
          cellSize = cellSize || 2;
          margin = typeof margin == "undefined" ? cellSize * 4 : margin;
          const size = _this.getModuleCount() * cellSize + margin * 2;
          let img = "";
          img += "<img";
          img += ' src="';
          img += _this.createDataURL(cellSize, margin);
          img += '"';
          img += ' width="';
          img += size;
          img += '"';
          img += ' height="';
          img += size;
          img += '"';
          if (alt) {
            img += ' alt="';
            img += escapeXml(alt);
            img += '"';
          }
          img += "/>";
          return img;
        };
        const escapeXml = function(s) {
          let escaped = "";
          for (let i = 0; i < s.length; i += 1) {
            const c = s.charAt(i);
            switch (c) {
              case "<":
                escaped += "&lt;";
                break;
              case ">":
                escaped += "&gt;";
                break;
              case "&":
                escaped += "&amp;";
                break;
              case '"':
                escaped += "&quot;";
                break;
              default:
                escaped += c;
                break;
            }
          }
          return escaped;
        };
        const _createHalfASCII = function(margin) {
          const cellSize = 1;
          margin = typeof margin == "undefined" ? cellSize * 2 : margin;
          const size = _this.getModuleCount() * cellSize + margin * 2;
          const min = margin;
          const max = size - margin;
          let y, x, r1, r2, p;
          const blocks = {
            "\u2588\u2588": "\u2588",
            "\u2588 ": "\u2580",
            " \u2588": "\u2584",
            "  ": " "
          };
          const blocksLastLineNoMargin = {
            "\u2588\u2588": "\u2580",
            "\u2588 ": "\u2580",
            " \u2588": " ",
            "  ": " "
          };
          let ascii = "";
          for (y = 0; y < size; y += 2) {
            r1 = Math.floor((y - min) / cellSize);
            r2 = Math.floor((y + 1 - min) / cellSize);
            for (x = 0; x < size; x += 1) {
              p = "\u2588";
              if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
                p = " ";
              }
              if (min <= x && x < max && min <= y + 1 && y + 1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
                p += " ";
              } else {
                p += "\u2588";
              }
              ascii += margin < 1 && y + 1 >= max ? blocksLastLineNoMargin[p] : blocks[p];
            }
            ascii += "\n";
          }
          if (size % 2 && margin > 0) {
            return ascii.substring(0, ascii.length - size - 1) + Array(size + 1).join("\u2580");
          }
          return ascii.substring(0, ascii.length - 1);
        };
        _this.createASCII = function(cellSize, margin) {
          cellSize = cellSize || 1;
          if (cellSize < 2) {
            return _createHalfASCII(margin);
          }
          cellSize -= 1;
          margin = typeof margin == "undefined" ? cellSize * 2 : margin;
          const size = _this.getModuleCount() * cellSize + margin * 2;
          const min = margin;
          const max = size - margin;
          let y, x, r, p;
          const white = Array(cellSize + 1).join("\u2588\u2588");
          const black = Array(cellSize + 1).join("  ");
          let ascii = "";
          let line2 = "";
          for (y = 0; y < size; y += 1) {
            r = Math.floor((y - min) / cellSize);
            line2 = "";
            for (x = 0; x < size; x += 1) {
              p = 1;
              if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
                p = 0;
              }
              line2 += p ? white : black;
            }
            for (r = 0; r < cellSize; r += 1) {
              ascii += line2 + "\n";
            }
          }
          return ascii.substring(0, ascii.length - 1);
        };
        _this.renderTo2dContext = function(context2, cellSize) {
          cellSize = cellSize || 2;
          const length = _this.getModuleCount();
          for (let row = 0; row < length; row++) {
            for (let col = 0; col < length; col++) {
              context2.fillStyle = _this.isDark(row, col) ? "black" : "white";
              context2.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
            }
          }
        };
        return _this;
      };
      qrcode.stringToBytes = function(s) {
        const bytes = [];
        for (let i = 0; i < s.length; i += 1) {
          const c = s.charCodeAt(i);
          bytes.push(c & 255);
        }
        return bytes;
      };
      qrcode.createStringToBytes = function(unicodeData, numChars) {
        const unicodeMap = function() {
          const bin = base64DecodeInputStream(unicodeData);
          const read = function() {
            const b = bin.read();
            if (b == -1) throw "eof";
            return b;
          };
          let count = 0;
          const unicodeMap2 = {};
          while (true) {
            const b0 = bin.read();
            if (b0 == -1) break;
            const b1 = read();
            const b2 = read();
            const b3 = read();
            const k2 = String.fromCharCode(b0 << 8 | b1);
            const v = b2 << 8 | b3;
            unicodeMap2[k2] = v;
            count += 1;
          }
          if (count != numChars) {
            throw count + " != " + numChars;
          }
          return unicodeMap2;
        }();
        const unknownChar = "?".charCodeAt(0);
        return function(s) {
          const bytes = [];
          for (let i = 0; i < s.length; i += 1) {
            const c = s.charCodeAt(i);
            if (c < 128) {
              bytes.push(c);
            } else {
              const b = unicodeMap[s.charAt(i)];
              if (typeof b == "number") {
                if ((b & 255) == b) {
                  bytes.push(b);
                } else {
                  bytes.push(b >>> 8);
                  bytes.push(b & 255);
                }
              } else {
                bytes.push(unknownChar);
              }
            }
          }
          return bytes;
        };
      };
      QRMode = {
        MODE_NUMBER: 1 << 0,
        MODE_ALPHA_NUM: 1 << 1,
        MODE_8BIT_BYTE: 1 << 2,
        MODE_KANJI: 1 << 3
      };
      QRErrorCorrectionLevel = {
        L: 1,
        M: 0,
        Q: 3,
        H: 2
      };
      QRMaskPattern = {
        PATTERN000: 0,
        PATTERN001: 1,
        PATTERN010: 2,
        PATTERN011: 3,
        PATTERN100: 4,
        PATTERN101: 5,
        PATTERN110: 6,
        PATTERN111: 7
      };
      QRUtil = function() {
        const PATTERN_POSITION_TABLE = [
          [],
          [6, 18],
          [6, 22],
          [6, 26],
          [6, 30],
          [6, 34],
          [6, 22, 38],
          [6, 24, 42],
          [6, 26, 46],
          [6, 28, 50],
          [6, 30, 54],
          [6, 32, 58],
          [6, 34, 62],
          [6, 26, 46, 66],
          [6, 26, 48, 70],
          [6, 26, 50, 74],
          [6, 30, 54, 78],
          [6, 30, 56, 82],
          [6, 30, 58, 86],
          [6, 34, 62, 90],
          [6, 28, 50, 72, 94],
          [6, 26, 50, 74, 98],
          [6, 30, 54, 78, 102],
          [6, 28, 54, 80, 106],
          [6, 32, 58, 84, 110],
          [6, 30, 58, 86, 114],
          [6, 34, 62, 90, 118],
          [6, 26, 50, 74, 98, 122],
          [6, 30, 54, 78, 102, 126],
          [6, 26, 52, 78, 104, 130],
          [6, 30, 56, 82, 108, 134],
          [6, 34, 60, 86, 112, 138],
          [6, 30, 58, 86, 114, 142],
          [6, 34, 62, 90, 118, 146],
          [6, 30, 54, 78, 102, 126, 150],
          [6, 24, 50, 76, 102, 128, 154],
          [6, 28, 54, 80, 106, 132, 158],
          [6, 32, 58, 84, 110, 136, 162],
          [6, 26, 54, 82, 110, 138, 166],
          [6, 30, 58, 86, 114, 142, 170]
        ];
        const G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
        const G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
        const G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
        const _this = {};
        const getBCHDigit = function(data) {
          let digit = 0;
          while (data != 0) {
            digit += 1;
            data >>>= 1;
          }
          return digit;
        };
        _this.getBCHTypeInfo = function(data) {
          let d = data << 10;
          while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
            d ^= G15 << getBCHDigit(d) - getBCHDigit(G15);
          }
          return (data << 10 | d) ^ G15_MASK;
        };
        _this.getBCHTypeNumber = function(data) {
          let d = data << 12;
          while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
            d ^= G18 << getBCHDigit(d) - getBCHDigit(G18);
          }
          return data << 12 | d;
        };
        _this.getPatternPosition = function(typeNumber) {
          return PATTERN_POSITION_TABLE[typeNumber - 1];
        };
        _this.getMaskFunction = function(maskPattern) {
          switch (maskPattern) {
            case QRMaskPattern.PATTERN000:
              return function(i, j) {
                return (i + j) % 2 == 0;
              };
            case QRMaskPattern.PATTERN001:
              return function(i, j) {
                return i % 2 == 0;
              };
            case QRMaskPattern.PATTERN010:
              return function(i, j) {
                return j % 3 == 0;
              };
            case QRMaskPattern.PATTERN011:
              return function(i, j) {
                return (i + j) % 3 == 0;
              };
            case QRMaskPattern.PATTERN100:
              return function(i, j) {
                return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 == 0;
              };
            case QRMaskPattern.PATTERN101:
              return function(i, j) {
                return i * j % 2 + i * j % 3 == 0;
              };
            case QRMaskPattern.PATTERN110:
              return function(i, j) {
                return (i * j % 2 + i * j % 3) % 2 == 0;
              };
            case QRMaskPattern.PATTERN111:
              return function(i, j) {
                return (i * j % 3 + (i + j) % 2) % 2 == 0;
              };
            default:
              throw "bad maskPattern:" + maskPattern;
          }
        };
        _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
          let a = qrPolynomial([1], 0);
          for (let i = 0; i < errorCorrectLength; i += 1) {
            a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0));
          }
          return a;
        };
        _this.getLengthInBits = function(mode, type) {
          if (1 <= type && type < 10) {
            switch (mode) {
              case QRMode.MODE_NUMBER:
                return 10;
              case QRMode.MODE_ALPHA_NUM:
                return 9;
              case QRMode.MODE_8BIT_BYTE:
                return 8;
              case QRMode.MODE_KANJI:
                return 8;
              default:
                throw "mode:" + mode;
            }
          } else if (type < 27) {
            switch (mode) {
              case QRMode.MODE_NUMBER:
                return 12;
              case QRMode.MODE_ALPHA_NUM:
                return 11;
              case QRMode.MODE_8BIT_BYTE:
                return 16;
              case QRMode.MODE_KANJI:
                return 10;
              default:
                throw "mode:" + mode;
            }
          } else if (type < 41) {
            switch (mode) {
              case QRMode.MODE_NUMBER:
                return 14;
              case QRMode.MODE_ALPHA_NUM:
                return 13;
              case QRMode.MODE_8BIT_BYTE:
                return 16;
              case QRMode.MODE_KANJI:
                return 12;
              default:
                throw "mode:" + mode;
            }
          } else {
            throw "type:" + type;
          }
        };
        _this.getLostPoint = function(qrcode2) {
          const moduleCount = qrcode2.getModuleCount();
          let lostPoint = 0;
          for (let row = 0; row < moduleCount; row += 1) {
            for (let col = 0; col < moduleCount; col += 1) {
              let sameCount = 0;
              const dark = qrcode2.isDark(row, col);
              for (let r = -1; r <= 1; r += 1) {
                if (row + r < 0 || moduleCount <= row + r) {
                  continue;
                }
                for (let c = -1; c <= 1; c += 1) {
                  if (col + c < 0 || moduleCount <= col + c) {
                    continue;
                  }
                  if (r == 0 && c == 0) {
                    continue;
                  }
                  if (dark == qrcode2.isDark(row + r, col + c)) {
                    sameCount += 1;
                  }
                }
              }
              if (sameCount > 5) {
                lostPoint += 3 + sameCount - 5;
              }
            }
          }
          ;
          for (let row = 0; row < moduleCount - 1; row += 1) {
            for (let col = 0; col < moduleCount - 1; col += 1) {
              let count = 0;
              if (qrcode2.isDark(row, col)) count += 1;
              if (qrcode2.isDark(row + 1, col)) count += 1;
              if (qrcode2.isDark(row, col + 1)) count += 1;
              if (qrcode2.isDark(row + 1, col + 1)) count += 1;
              if (count == 0 || count == 4) {
                lostPoint += 3;
              }
            }
          }
          for (let row = 0; row < moduleCount; row += 1) {
            for (let col = 0; col < moduleCount - 6; col += 1) {
              if (qrcode2.isDark(row, col) && !qrcode2.isDark(row, col + 1) && qrcode2.isDark(row, col + 2) && qrcode2.isDark(row, col + 3) && qrcode2.isDark(row, col + 4) && !qrcode2.isDark(row, col + 5) && qrcode2.isDark(row, col + 6)) {
                lostPoint += 40;
              }
            }
          }
          for (let col = 0; col < moduleCount; col += 1) {
            for (let row = 0; row < moduleCount - 6; row += 1) {
              if (qrcode2.isDark(row, col) && !qrcode2.isDark(row + 1, col) && qrcode2.isDark(row + 2, col) && qrcode2.isDark(row + 3, col) && qrcode2.isDark(row + 4, col) && !qrcode2.isDark(row + 5, col) && qrcode2.isDark(row + 6, col)) {
                lostPoint += 40;
              }
            }
          }
          let darkCount = 0;
          for (let col = 0; col < moduleCount; col += 1) {
            for (let row = 0; row < moduleCount; row += 1) {
              if (qrcode2.isDark(row, col)) {
                darkCount += 1;
              }
            }
          }
          const ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
          lostPoint += ratio * 10;
          return lostPoint;
        };
        return _this;
      }();
      QRMath = function() {
        const EXP_TABLE = new Array(256);
        const LOG_TABLE = new Array(256);
        for (let i = 0; i < 8; i += 1) {
          EXP_TABLE[i] = 1 << i;
        }
        for (let i = 8; i < 256; i += 1) {
          EXP_TABLE[i] = EXP_TABLE[i - 4] ^ EXP_TABLE[i - 5] ^ EXP_TABLE[i - 6] ^ EXP_TABLE[i - 8];
        }
        for (let i = 0; i < 255; i += 1) {
          LOG_TABLE[EXP_TABLE[i]] = i;
        }
        const _this = {};
        _this.glog = function(n) {
          if (n < 1) {
            throw "glog(" + n + ")";
          }
          return LOG_TABLE[n];
        };
        _this.gexp = function(n) {
          while (n < 0) {
            n += 255;
          }
          while (n >= 256) {
            n -= 255;
          }
          return EXP_TABLE[n];
        };
        return _this;
      }();
      qrPolynomial = function(num2, shift) {
        if (typeof num2.length == "undefined") {
          throw num2.length + "/" + shift;
        }
        const _num = function() {
          let offset = 0;
          while (offset < num2.length && num2[offset] == 0) {
            offset += 1;
          }
          const _num2 = new Array(num2.length - offset + shift);
          for (let i = 0; i < num2.length - offset; i += 1) {
            _num2[i] = num2[i + offset];
          }
          return _num2;
        }();
        const _this = {};
        _this.getAt = function(index) {
          return _num[index];
        };
        _this.getLength = function() {
          return _num.length;
        };
        _this.multiply = function(e) {
          const num3 = new Array(_this.getLength() + e.getLength() - 1);
          for (let i = 0; i < _this.getLength(); i += 1) {
            for (let j = 0; j < e.getLength(); j += 1) {
              num3[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i)) + QRMath.glog(e.getAt(j)));
            }
          }
          return qrPolynomial(num3, 0);
        };
        _this.mod = function(e) {
          if (_this.getLength() - e.getLength() < 0) {
            return _this;
          }
          const ratio = QRMath.glog(_this.getAt(0)) - QRMath.glog(e.getAt(0));
          const num3 = new Array(_this.getLength());
          for (let i = 0; i < _this.getLength(); i += 1) {
            num3[i] = _this.getAt(i);
          }
          for (let i = 0; i < e.getLength(); i += 1) {
            num3[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i)) + ratio);
          }
          return qrPolynomial(num3, 0).mod(e);
        };
        return _this;
      };
      QRRSBlock = function() {
        const RS_BLOCK_TABLE = [
          // L
          // M
          // Q
          // H
          // 1
          [1, 26, 19],
          [1, 26, 16],
          [1, 26, 13],
          [1, 26, 9],
          // 2
          [1, 44, 34],
          [1, 44, 28],
          [1, 44, 22],
          [1, 44, 16],
          // 3
          [1, 70, 55],
          [1, 70, 44],
          [2, 35, 17],
          [2, 35, 13],
          // 4
          [1, 100, 80],
          [2, 50, 32],
          [2, 50, 24],
          [4, 25, 9],
          // 5
          [1, 134, 108],
          [2, 67, 43],
          [2, 33, 15, 2, 34, 16],
          [2, 33, 11, 2, 34, 12],
          // 6
          [2, 86, 68],
          [4, 43, 27],
          [4, 43, 19],
          [4, 43, 15],
          // 7
          [2, 98, 78],
          [4, 49, 31],
          [2, 32, 14, 4, 33, 15],
          [4, 39, 13, 1, 40, 14],
          // 8
          [2, 121, 97],
          [2, 60, 38, 2, 61, 39],
          [4, 40, 18, 2, 41, 19],
          [4, 40, 14, 2, 41, 15],
          // 9
          [2, 146, 116],
          [3, 58, 36, 2, 59, 37],
          [4, 36, 16, 4, 37, 17],
          [4, 36, 12, 4, 37, 13],
          // 10
          [2, 86, 68, 2, 87, 69],
          [4, 69, 43, 1, 70, 44],
          [6, 43, 19, 2, 44, 20],
          [6, 43, 15, 2, 44, 16],
          // 11
          [4, 101, 81],
          [1, 80, 50, 4, 81, 51],
          [4, 50, 22, 4, 51, 23],
          [3, 36, 12, 8, 37, 13],
          // 12
          [2, 116, 92, 2, 117, 93],
          [6, 58, 36, 2, 59, 37],
          [4, 46, 20, 6, 47, 21],
          [7, 42, 14, 4, 43, 15],
          // 13
          [4, 133, 107],
          [8, 59, 37, 1, 60, 38],
          [8, 44, 20, 4, 45, 21],
          [12, 33, 11, 4, 34, 12],
          // 14
          [3, 145, 115, 1, 146, 116],
          [4, 64, 40, 5, 65, 41],
          [11, 36, 16, 5, 37, 17],
          [11, 36, 12, 5, 37, 13],
          // 15
          [5, 109, 87, 1, 110, 88],
          [5, 65, 41, 5, 66, 42],
          [5, 54, 24, 7, 55, 25],
          [11, 36, 12, 7, 37, 13],
          // 16
          [5, 122, 98, 1, 123, 99],
          [7, 73, 45, 3, 74, 46],
          [15, 43, 19, 2, 44, 20],
          [3, 45, 15, 13, 46, 16],
          // 17
          [1, 135, 107, 5, 136, 108],
          [10, 74, 46, 1, 75, 47],
          [1, 50, 22, 15, 51, 23],
          [2, 42, 14, 17, 43, 15],
          // 18
          [5, 150, 120, 1, 151, 121],
          [9, 69, 43, 4, 70, 44],
          [17, 50, 22, 1, 51, 23],
          [2, 42, 14, 19, 43, 15],
          // 19
          [3, 141, 113, 4, 142, 114],
          [3, 70, 44, 11, 71, 45],
          [17, 47, 21, 4, 48, 22],
          [9, 39, 13, 16, 40, 14],
          // 20
          [3, 135, 107, 5, 136, 108],
          [3, 67, 41, 13, 68, 42],
          [15, 54, 24, 5, 55, 25],
          [15, 43, 15, 10, 44, 16],
          // 21
          [4, 144, 116, 4, 145, 117],
          [17, 68, 42],
          [17, 50, 22, 6, 51, 23],
          [19, 46, 16, 6, 47, 17],
          // 22
          [2, 139, 111, 7, 140, 112],
          [17, 74, 46],
          [7, 54, 24, 16, 55, 25],
          [34, 37, 13],
          // 23
          [4, 151, 121, 5, 152, 122],
          [4, 75, 47, 14, 76, 48],
          [11, 54, 24, 14, 55, 25],
          [16, 45, 15, 14, 46, 16],
          // 24
          [6, 147, 117, 4, 148, 118],
          [6, 73, 45, 14, 74, 46],
          [11, 54, 24, 16, 55, 25],
          [30, 46, 16, 2, 47, 17],
          // 25
          [8, 132, 106, 4, 133, 107],
          [8, 75, 47, 13, 76, 48],
          [7, 54, 24, 22, 55, 25],
          [22, 45, 15, 13, 46, 16],
          // 26
          [10, 142, 114, 2, 143, 115],
          [19, 74, 46, 4, 75, 47],
          [28, 50, 22, 6, 51, 23],
          [33, 46, 16, 4, 47, 17],
          // 27
          [8, 152, 122, 4, 153, 123],
          [22, 73, 45, 3, 74, 46],
          [8, 53, 23, 26, 54, 24],
          [12, 45, 15, 28, 46, 16],
          // 28
          [3, 147, 117, 10, 148, 118],
          [3, 73, 45, 23, 74, 46],
          [4, 54, 24, 31, 55, 25],
          [11, 45, 15, 31, 46, 16],
          // 29
          [7, 146, 116, 7, 147, 117],
          [21, 73, 45, 7, 74, 46],
          [1, 53, 23, 37, 54, 24],
          [19, 45, 15, 26, 46, 16],
          // 30
          [5, 145, 115, 10, 146, 116],
          [19, 75, 47, 10, 76, 48],
          [15, 54, 24, 25, 55, 25],
          [23, 45, 15, 25, 46, 16],
          // 31
          [13, 145, 115, 3, 146, 116],
          [2, 74, 46, 29, 75, 47],
          [42, 54, 24, 1, 55, 25],
          [23, 45, 15, 28, 46, 16],
          // 32
          [17, 145, 115],
          [10, 74, 46, 23, 75, 47],
          [10, 54, 24, 35, 55, 25],
          [19, 45, 15, 35, 46, 16],
          // 33
          [17, 145, 115, 1, 146, 116],
          [14, 74, 46, 21, 75, 47],
          [29, 54, 24, 19, 55, 25],
          [11, 45, 15, 46, 46, 16],
          // 34
          [13, 145, 115, 6, 146, 116],
          [14, 74, 46, 23, 75, 47],
          [44, 54, 24, 7, 55, 25],
          [59, 46, 16, 1, 47, 17],
          // 35
          [12, 151, 121, 7, 152, 122],
          [12, 75, 47, 26, 76, 48],
          [39, 54, 24, 14, 55, 25],
          [22, 45, 15, 41, 46, 16],
          // 36
          [6, 151, 121, 14, 152, 122],
          [6, 75, 47, 34, 76, 48],
          [46, 54, 24, 10, 55, 25],
          [2, 45, 15, 64, 46, 16],
          // 37
          [17, 152, 122, 4, 153, 123],
          [29, 74, 46, 14, 75, 47],
          [49, 54, 24, 10, 55, 25],
          [24, 45, 15, 46, 46, 16],
          // 38
          [4, 152, 122, 18, 153, 123],
          [13, 74, 46, 32, 75, 47],
          [48, 54, 24, 14, 55, 25],
          [42, 45, 15, 32, 46, 16],
          // 39
          [20, 147, 117, 4, 148, 118],
          [40, 75, 47, 7, 76, 48],
          [43, 54, 24, 22, 55, 25],
          [10, 45, 15, 67, 46, 16],
          // 40
          [19, 148, 118, 6, 149, 119],
          [18, 75, 47, 31, 76, 48],
          [34, 54, 24, 34, 55, 25],
          [20, 45, 15, 61, 46, 16]
        ];
        const qrRSBlock = function(totalCount, dataCount) {
          const _this2 = {};
          _this2.totalCount = totalCount;
          _this2.dataCount = dataCount;
          return _this2;
        };
        const _this = {};
        const getRsBlockTable = function(typeNumber, errorCorrectionLevel) {
          switch (errorCorrectionLevel) {
            case QRErrorCorrectionLevel.L:
              return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
            case QRErrorCorrectionLevel.M:
              return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
            case QRErrorCorrectionLevel.Q:
              return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
            case QRErrorCorrectionLevel.H:
              return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
            default:
              return void 0;
          }
        };
        _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {
          const rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);
          if (typeof rsBlock == "undefined") {
            throw "bad rs block @ typeNumber:" + typeNumber + "/errorCorrectionLevel:" + errorCorrectionLevel;
          }
          const length = rsBlock.length / 3;
          const list2 = [];
          for (let i = 0; i < length; i += 1) {
            const count = rsBlock[i * 3 + 0];
            const totalCount = rsBlock[i * 3 + 1];
            const dataCount = rsBlock[i * 3 + 2];
            for (let j = 0; j < count; j += 1) {
              list2.push(qrRSBlock(totalCount, dataCount));
            }
          }
          return list2;
        };
        return _this;
      }();
      qrBitBuffer = function() {
        const _buffer = [];
        let _length = 0;
        const _this = {};
        _this.getBuffer = function() {
          return _buffer;
        };
        _this.getAt = function(index) {
          const bufIndex = Math.floor(index / 8);
          return (_buffer[bufIndex] >>> 7 - index % 8 & 1) == 1;
        };
        _this.put = function(num2, length) {
          for (let i = 0; i < length; i += 1) {
            _this.putBit((num2 >>> length - i - 1 & 1) == 1);
          }
        };
        _this.getLengthInBits = function() {
          return _length;
        };
        _this.putBit = function(bit) {
          const bufIndex = Math.floor(_length / 8);
          if (_buffer.length <= bufIndex) {
            _buffer.push(0);
          }
          if (bit) {
            _buffer[bufIndex] |= 128 >>> _length % 8;
          }
          _length += 1;
        };
        return _this;
      };
      qrNumber = function(data) {
        const _mode = QRMode.MODE_NUMBER;
        const _data = data;
        const _this = {};
        _this.getMode = function() {
          return _mode;
        };
        _this.getLength = function(buffer) {
          return _data.length;
        };
        _this.write = function(buffer) {
          const data2 = _data;
          let i = 0;
          while (i + 2 < data2.length) {
            buffer.put(strToNum(data2.substring(i, i + 3)), 10);
            i += 3;
          }
          if (i < data2.length) {
            if (data2.length - i == 1) {
              buffer.put(strToNum(data2.substring(i, i + 1)), 4);
            } else if (data2.length - i == 2) {
              buffer.put(strToNum(data2.substring(i, i + 2)), 7);
            }
          }
        };
        const strToNum = function(s) {
          let num2 = 0;
          for (let i = 0; i < s.length; i += 1) {
            num2 = num2 * 10 + chatToNum(s.charAt(i));
          }
          return num2;
        };
        const chatToNum = function(c) {
          if ("0" <= c && c <= "9") {
            return c.charCodeAt(0) - "0".charCodeAt(0);
          }
          throw "illegal char :" + c;
        };
        return _this;
      };
      qrAlphaNum = function(data) {
        const _mode = QRMode.MODE_ALPHA_NUM;
        const _data = data;
        const _this = {};
        _this.getMode = function() {
          return _mode;
        };
        _this.getLength = function(buffer) {
          return _data.length;
        };
        _this.write = function(buffer) {
          const s = _data;
          let i = 0;
          while (i + 1 < s.length) {
            buffer.put(
              getCode(s.charAt(i)) * 45 + getCode(s.charAt(i + 1)),
              11
            );
            i += 2;
          }
          if (i < s.length) {
            buffer.put(getCode(s.charAt(i)), 6);
          }
        };
        const getCode = function(c) {
          if ("0" <= c && c <= "9") {
            return c.charCodeAt(0) - "0".charCodeAt(0);
          } else if ("A" <= c && c <= "Z") {
            return c.charCodeAt(0) - "A".charCodeAt(0) + 10;
          } else {
            switch (c) {
              case " ":
                return 36;
              case "$":
                return 37;
              case "%":
                return 38;
              case "*":
                return 39;
              case "+":
                return 40;
              case "-":
                return 41;
              case ".":
                return 42;
              case "/":
                return 43;
              case ":":
                return 44;
              default:
                throw "illegal char :" + c;
            }
          }
        };
        return _this;
      };
      qr8BitByte = function(data) {
        const _mode = QRMode.MODE_8BIT_BYTE;
        const _data = data;
        const _bytes = qrcode.stringToBytes(data);
        const _this = {};
        _this.getMode = function() {
          return _mode;
        };
        _this.getLength = function(buffer) {
          return _bytes.length;
        };
        _this.write = function(buffer) {
          for (let i = 0; i < _bytes.length; i += 1) {
            buffer.put(_bytes[i], 8);
          }
        };
        return _this;
      };
      qrKanji = function(data) {
        const _mode = QRMode.MODE_KANJI;
        const _data = data;
        const stringToBytes2 = qrcode.stringToBytes;
        !function(c, code) {
          const test = stringToBytes2(c);
          if (test.length != 2 || (test[0] << 8 | test[1]) != code) {
            throw "sjis not supported.";
          }
        }("\u53CB", 38726);
        const _bytes = stringToBytes2(data);
        const _this = {};
        _this.getMode = function() {
          return _mode;
        };
        _this.getLength = function(buffer) {
          return ~~(_bytes.length / 2);
        };
        _this.write = function(buffer) {
          const data2 = _bytes;
          let i = 0;
          while (i + 1 < data2.length) {
            let c = (255 & data2[i]) << 8 | 255 & data2[i + 1];
            if (33088 <= c && c <= 40956) {
              c -= 33088;
            } else if (57408 <= c && c <= 60351) {
              c -= 49472;
            } else {
              throw "illegal char at " + (i + 1) + "/" + c;
            }
            c = (c >>> 8 & 255) * 192 + (c & 255);
            buffer.put(c, 13);
            i += 2;
          }
          if (i < data2.length) {
            throw "illegal char at " + (i + 1);
          }
        };
        return _this;
      };
      byteArrayOutputStream = function() {
        const _bytes = [];
        const _this = {};
        _this.writeByte = function(b) {
          _bytes.push(b & 255);
        };
        _this.writeShort = function(i) {
          _this.writeByte(i);
          _this.writeByte(i >>> 8);
        };
        _this.writeBytes = function(b, off, len) {
          off = off || 0;
          len = len || b.length;
          for (let i = 0; i < len; i += 1) {
            _this.writeByte(b[i + off]);
          }
        };
        _this.writeString = function(s) {
          for (let i = 0; i < s.length; i += 1) {
            _this.writeByte(s.charCodeAt(i));
          }
        };
        _this.toByteArray = function() {
          return _bytes;
        };
        _this.toString = function() {
          let s = "";
          s += "[";
          for (let i = 0; i < _bytes.length; i += 1) {
            if (i > 0) {
              s += ",";
            }
            s += _bytes[i];
          }
          s += "]";
          return s;
        };
        return _this;
      };
      base64EncodeOutputStream = function() {
        let _buffer = 0;
        let _buflen = 0;
        let _length = 0;
        let _base64 = "";
        const _this = {};
        const writeEncoded = function(b) {
          _base64 += String.fromCharCode(encode(b & 63));
        };
        const encode = function(n) {
          if (n < 0) {
            throw "n:" + n;
          } else if (n < 26) {
            return 65 + n;
          } else if (n < 52) {
            return 97 + (n - 26);
          } else if (n < 62) {
            return 48 + (n - 52);
          } else if (n == 62) {
            return 43;
          } else if (n == 63) {
            return 47;
          } else {
            throw "n:" + n;
          }
        };
        _this.writeByte = function(n) {
          _buffer = _buffer << 8 | n & 255;
          _buflen += 8;
          _length += 1;
          while (_buflen >= 6) {
            writeEncoded(_buffer >>> _buflen - 6);
            _buflen -= 6;
          }
        };
        _this.flush = function() {
          if (_buflen > 0) {
            writeEncoded(_buffer << 6 - _buflen);
            _buffer = 0;
            _buflen = 0;
          }
          if (_length % 3 != 0) {
            const padlen = 3 - _length % 3;
            for (let i = 0; i < padlen; i += 1) {
              _base64 += "=";
            }
          }
        };
        _this.toString = function() {
          return _base64;
        };
        return _this;
      };
      base64DecodeInputStream = function(str) {
        const _str = str;
        let _pos = 0;
        let _buffer = 0;
        let _buflen = 0;
        const _this = {};
        _this.read = function() {
          while (_buflen < 8) {
            if (_pos >= _str.length) {
              if (_buflen == 0) {
                return -1;
              }
              throw "unexpected end of file./" + _buflen;
            }
            const c = _str.charAt(_pos);
            _pos += 1;
            if (c == "=") {
              _buflen = 0;
              return -1;
            } else if (c.match(/^\s$/)) {
              continue;
            }
            _buffer = _buffer << 6 | decode(c.charCodeAt(0));
            _buflen += 6;
          }
          const n = _buffer >>> _buflen - 8 & 255;
          _buflen -= 8;
          return n;
        };
        const decode = function(c) {
          if (65 <= c && c <= 90) {
            return c - 65;
          } else if (97 <= c && c <= 122) {
            return c - 97 + 26;
          } else if (48 <= c && c <= 57) {
            return c - 48 + 52;
          } else if (c == 43) {
            return 62;
          } else if (c == 47) {
            return 63;
          } else {
            throw "c:" + c;
          }
        };
        return _this;
      };
      gifImage = function(width, height) {
        const _width = width;
        const _height = height;
        const _data = new Array(width * height);
        const _this = {};
        _this.setPixel = function(x, y, pixel) {
          _data[y * _width + x] = pixel;
        };
        _this.write = function(out) {
          out.writeString("GIF87a");
          out.writeShort(_width);
          out.writeShort(_height);
          out.writeByte(128);
          out.writeByte(0);
          out.writeByte(0);
          out.writeByte(0);
          out.writeByte(0);
          out.writeByte(0);
          out.writeByte(255);
          out.writeByte(255);
          out.writeByte(255);
          out.writeString(",");
          out.writeShort(0);
          out.writeShort(0);
          out.writeShort(_width);
          out.writeShort(_height);
          out.writeByte(0);
          const lzwMinCodeSize = 2;
          const raster = getLZWRaster(lzwMinCodeSize);
          out.writeByte(lzwMinCodeSize);
          let offset = 0;
          while (raster.length - offset > 255) {
            out.writeByte(255);
            out.writeBytes(raster, offset, 255);
            offset += 255;
          }
          out.writeByte(raster.length - offset);
          out.writeBytes(raster, offset, raster.length - offset);
          out.writeByte(0);
          out.writeString(";");
        };
        const bitOutputStream = function(out) {
          const _out = out;
          let _bitLength = 0;
          let _bitBuffer = 0;
          const _this2 = {};
          _this2.write = function(data, length) {
            if (data >>> length != 0) {
              throw "length over";
            }
            while (_bitLength + length >= 8) {
              _out.writeByte(255 & (data << _bitLength | _bitBuffer));
              length -= 8 - _bitLength;
              data >>>= 8 - _bitLength;
              _bitBuffer = 0;
              _bitLength = 0;
            }
            _bitBuffer = data << _bitLength | _bitBuffer;
            _bitLength = _bitLength + length;
          };
          _this2.flush = function() {
            if (_bitLength > 0) {
              _out.writeByte(_bitBuffer);
            }
          };
          return _this2;
        };
        const getLZWRaster = function(lzwMinCodeSize) {
          const clearCode = 1 << lzwMinCodeSize;
          const endCode = (1 << lzwMinCodeSize) + 1;
          let bitLength = lzwMinCodeSize + 1;
          const table = lzwTable();
          for (let i = 0; i < clearCode; i += 1) {
            table.add(String.fromCharCode(i));
          }
          table.add(String.fromCharCode(clearCode));
          table.add(String.fromCharCode(endCode));
          const byteOut = byteArrayOutputStream();
          const bitOut = bitOutputStream(byteOut);
          bitOut.write(clearCode, bitLength);
          let dataIndex = 0;
          let s = String.fromCharCode(_data[dataIndex]);
          dataIndex += 1;
          while (dataIndex < _data.length) {
            const c = String.fromCharCode(_data[dataIndex]);
            dataIndex += 1;
            if (table.contains(s + c)) {
              s = s + c;
            } else {
              bitOut.write(table.indexOf(s), bitLength);
              if (table.size() < 4095) {
                if (table.size() == 1 << bitLength) {
                  bitLength += 1;
                }
                table.add(s + c);
              }
              s = c;
            }
          }
          bitOut.write(table.indexOf(s), bitLength);
          bitOut.write(endCode, bitLength);
          bitOut.flush();
          return byteOut.toByteArray();
        };
        const lzwTable = function() {
          const _map = {};
          let _size = 0;
          const _this2 = {};
          _this2.add = function(key) {
            if (_this2.contains(key)) {
              throw "dup key:" + key;
            }
            _map[key] = _size;
            _size += 1;
          };
          _this2.size = function() {
            return _size;
          };
          _this2.indexOf = function(key) {
            return _map[key];
          };
          _this2.contains = function(key) {
            return typeof _map[key] != "undefined";
          };
          return _this2;
        };
        return _this;
      };
      createDataURL = function(width, height, getPixel) {
        const gif = gifImage(width, height);
        for (let y = 0; y < height; y += 1) {
          for (let x = 0; x < width; x += 1) {
            gif.setPixel(x, y, getPixel(x, y));
          }
        }
        const b = byteArrayOutputStream();
        gif.write(b);
        const base64 = base64EncodeOutputStream();
        const bytes = b.toByteArray();
        for (let i = 0; i < bytes.length; i += 1) {
          base64.writeByte(bytes[i]);
        }
        base64.flush();
        return "data:image/gif;base64," + base64;
      };
      qrcode_default = qrcode;
      stringToBytes = qrcode.stringToBytes;
    }
  });

  // public/js/qr.js
  function qrSVG(text, { size = "100%", margin = 2, ec = "M" } = {}) {
    const q = qrcode_default(0, ec);
    q.addData(text);
    q.make();
    return q.createSvgTag({ cellSize: 4, margin, scalable: true }).replace("<svg ", `<svg style="width:${size};height:${size};display:block" role="img" aria-label="QR code" `);
  }
  var appURL, recuCode, recuURL;
  var init_qr = __esm({
    "public/js/qr.js"() {
      init_qrcode();
      appURL = () => location.origin + location.pathname.replace(/index\.html$/, "");
      recuCode = (p) => String(p.id || "").replace(/-/g, "").slice(0, 8).toUpperCase();
      recuURL = (p) => `${appURL()}#/verifier/${encodeURIComponent(p.recu_no)}?c=${recuCode(p)}`;
    }
  });

  // public/js/daterange.js
  function dateRangePicker(host, [from, to], onChange) {
    let start = from, end = to, view = parseDate(to);
    view = new Date(view.getFullYear(), view.getMonth() - 1, 1);
    const label = () => `${fdate(start, { day: "2-digit", month: "short" })} \u2192 ${fdate(end, { day: "2-digit", month: "short", year: "numeric" })}`;
    host.classList.add("drp");
    host.innerHTML = `<button type="button" class="drp-trigger" aria-haspopup="dialog"><i class="fa-regular fa-calendar"></i><span>${label()}</span><i class="fa-solid fa-chevron-down" style="color:var(--muted);font-size:.7rem"></i></button>`;
    const trigger = host.querySelector(".drp-trigger");
    let panel = null;
    const today = /* @__PURE__ */ new Date();
    const presets = [
      ["Aujourd'hui", () => [iso(), iso()]],
      ["7 derniers jours", () => {
        const d = /* @__PURE__ */ new Date();
        d.setDate(d.getDate() - 6);
        return [iso(d), iso()];
      }],
      ["Ce mois", () => [iso(new Date(today.getFullYear(), today.getMonth(), 1)), iso()]],
      ["Mois dernier", () => [iso(new Date(today.getFullYear(), today.getMonth() - 1, 1)), iso(new Date(today.getFullYear(), today.getMonth(), 0))]],
      ["3 derniers mois", () => [iso(new Date(today.getFullYear(), today.getMonth() - 2, 1)), iso()]],
      ["Cette ann\xE9e", () => [iso(new Date(today.getFullYear(), 0, 1)), iso()]],
      ["12 derniers mois", () => [iso(new Date(today.getFullYear(), today.getMonth() - 11, 1)), iso()]],
      ["Tout", () => ["2000-01-01", iso()]]
    ];
    function month(d, second) {
      const y = d.getFullYear(), m = d.getMonth();
      const first = (new Date(y, m, 1).getDay() + 6) % 7;
      const days = new Date(y, m + 1, 0).getDate();
      let cells = "";
      for (let i = 0; i < first; i++) {
        const dd = new Date(y, m, i - first + 1);
        cells += `<button type="button" class="out" data-d="${iso(dd)}">${dd.getDate()}</button>`;
      }
      for (let i = 1; i <= days; i++) {
        const v = iso(new Date(y, m, i));
        const cls = [v === start && "start", v === end && "end", start && end && v > start && v < end && "in-range", v === iso() && "today"].filter(Boolean).join(" ");
        cells += `<button type="button" class="${cls}" data-d="${v}">${i}</button>`;
      }
      return `<div class="cal ${second ? "second" : ""}"><div class="cal-head">
      ${!second ? '<button type="button" class="icon-btn sm" data-nav="-1" aria-label="Mois pr\xE9c\xE9dent"><i class="fa-solid fa-chevron-left"></i></button>' : "<span></span>"}
      <span style="text-transform:capitalize">${MONTHS[m]} ${y}</span>
      ${second || innerWidth < 768 ? '<button type="button" class="icon-btn sm" data-nav="1" aria-label="Mois suivant"><i class="fa-solid fa-chevron-right"></i></button>' : "<span></span>"}</div>
      <div class="cal-grid">${["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"].map((x) => `<span class="dow">${x}</span>`).join("")}${cells}</div></div>`;
    }
    let picking = false;
    function draw() {
      panel.innerHTML = `<div class="drp-presets">${presets.map((p, i) => `<button type="button" data-preset="${i}">${p[0]}</button>`).join("")}</div>
      ${month(view)}${month(new Date(view.getFullYear(), view.getMonth() + 1, 1), true)}`;
    }
    function close() {
      panel?.remove();
      panel = null;
      document.removeEventListener("mousedown", outside);
    }
    function outside(e) {
      if (panel && !host.contains(e.target)) close();
    }
    function apply() {
      trigger.querySelector("span").textContent = label();
      onChange([start, end]);
    }
    trigger.addEventListener("click", () => {
      if (panel) return close();
      panel = document.createElement("div");
      panel.className = "drp-panel";
      panel.setAttribute("role", "dialog");
      host.appendChild(panel);
      draw();
      setTimeout(() => document.addEventListener("mousedown", outside));
      panel.addEventListener("click", (e) => {
        const nav = e.target.closest("[data-nav]");
        if (nav) {
          view = new Date(view.getFullYear(), view.getMonth() + Number(nav.dataset.nav), 1);
          draw();
          return;
        }
        const pr = e.target.closest("[data-preset]");
        if (pr) {
          [start, end] = presets[pr.dataset.preset][1]();
          close();
          apply();
          return;
        }
        const d = e.target.closest("[data-d]")?.dataset.d;
        if (!d) return;
        if (!picking) {
          start = d;
          end = d;
          picking = true;
          draw();
        } else {
          if (d < start) {
            end = start;
            start = d;
          } else end = d;
          picking = false;
          draw();
          setTimeout(() => {
            close();
            apply();
          }, 180);
        }
      });
    });
  }
  var init_daterange = __esm({
    "public/js/daterange.js"() {
      init_utils();
    }
  });

  // public/js/pages/encaissements.js
  var encaissements_exports = {};
  __export(encaissements_exports, {
    openPaymentForm: () => openPaymentForm,
    receiptHTML: () => receiptHTML,
    refundForm: () => refundForm,
    render: () => render2
  });
  async function render2({ el, app: app2, query }) {
    const state = { q: "", type: "", mode: "", page: 1, view: query.vue === "impayes" ? "impayes" : "liste", range: monthRange() };
    let D = await load(app2);
    el.innerHTML = `
    <div class="page-head">
      <div><p class="eyebrow">Finances \xB7 recettes de scolarit\xE9 et autres recettes</p><h1>Encaissements</h1></div>
      <div class="page-actions">
        <div class="segmented"><button data-v="liste">Journal</button><button data-v="impayes">Impay\xE9s & relances</button></div>
        ${can("encaissements", "c") ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-plus"></i> Encaisser</button>' : ""}
      </div>
    </div>
    <div id="body"></div>`;
    const body = el.querySelector("#body");
    function drawList() {
      const [from, to] = state.range;
      const q = normalize(state.q);
      let rows = D.payments.filter((p2) => p2.date_paiement >= from && p2.date_paiement <= to);
      if (state.type) rows = rows.filter((p2) => p2.type === state.type);
      if (state.mode) rows = rows.filter((p2) => p2.mode === state.mode);
      if (q) rows = rows.filter((p2) => {
        const s = D.st[p2.student_id];
        return normalize(`${p2.recu_no} ${s ? fullName(s) + " " + s.matricule : ""} ${p2.libelle || ""} ${p2.reference || ""}`).includes(q);
      });
      rows.sort((a, b) => (b.date_paiement + b.created_at).localeCompare(a.date_paiement + a.created_at));
      const total = sum(rows, (p2) => p2.montant);
      const byMode = Object.keys(MODES_PAIEMENT).map((k2) => [k2, sum(rows.filter((p2) => p2.mode === k2), (p2) => p2.montant)]).filter((x) => x[1]);
      const p = paginate(rows, state.page, 20);
      state.page = p.page;
      body.innerHTML = `
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${kpi2("Total encaiss\xE9", fcfa(total), "fa-sack-dollar", "success", `${rows.length} op\xE9ration(s)`)}
        ${kpi2("Scolarit\xE9", fcfa(sum(rows.filter((x) => ["inscription", "mensualite"].includes(x.type)), (x) => x.montant)), "fa-graduation-cap", "primary", "inscriptions + mensualit\xE9s")}
        ${kpi2("Mobile Money", fcfa(sum(rows.filter((x) => x.mode === "mtn_momo" || x.mode === "airtel_money"), (x) => x.montant)), "fa-mobile-screen", "accent", "MTN + Airtel")}
        ${kpi2("Esp\xE8ces", fcfa(sum(rows.filter((x) => x.mode === "especes"), (x) => x.montant)), "fa-money-bill-wave", "info", "\xE0 remettre en caisse")}
      </div>
      <div class="card solid">
        <div class="filters mb-2">
          <div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Re\xE7u, \xE9tudiant, matricule, r\xE9f\xE9rence\u2026" value="${esc(state.q)}" aria-label="Rechercher"></div>
          <select class="select" id="f-type" aria-label="Type"><option value="">Tous les types</option>${Object.entries(TYPES_ENCAISSEMENT).map(([k2, v]) => `<option value="${k2}" ${state.type === k2 ? "selected" : ""}>${v}</option>`).join("")}</select>
          <select class="select" id="f-mode" aria-label="Mode"><option value="">Tous les modes</option>${Object.entries(MODES_PAIEMENT).map(([k2, v]) => `<option value="${k2}" ${state.mode === k2 ? "selected" : ""}>${v.label}</option>`).join("")}</select>
          <span id="drp"></span>
          <button class="btn btn-ghost btn-sm" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button>
        </div>
        ${byMode.length ? `<div class="flex flex-wrap mb-2" style="gap:.4rem">${byMode.map(([k2, v]) => `<span class="tag"><i class="fa-solid ${MODES_PAIEMENT[k2].icon}"></i>&nbsp;${MODES_PAIEMENT[k2].label} : <b>&nbsp;${num(v)}</b></span>`).join("")}</div>` : ""}
        ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Re\xE7u</th><th>Date</th><th>Payeur</th><th>Objet</th>${!app2.site && isSuper() ? "<th>Site</th>" : ""}<th>Mode</th><th class="text-right">Montant</th><th></th></tr></thead><tbody>
          ${p.rows.map((x) => {
        const s = D.st[x.student_id];
        return `<tr>
            <td data-label="Re\xE7u" class="bold nowrap">${esc(x.recu_no)}</td><td data-label="Date" class="nowrap">${fdate(x.date_paiement)}</td>
            <td class="cell-main">${s ? `<a class="person" href="#/inscription/${s.id}">${avatar(fullName(s), s.photo)}<span><b>${esc(fullName(s))}</b><span>${esc(s.matricule)}</span></span></a>` : `<div class="person">${avatar(x.libelle || "R")}<span><b>${esc(x.libelle || "Recette diverse")}</b><span>${esc(x.payeur || "")}</span></span></div>`}</td>
            <td data-label="Objet">${esc(TYPES_ENCAISSEMENT[x.type] || x.type)}${x.mois_index ? ` n\xB0${x.mois_index}` : ""}</td>
            ${!app2.site && isSuper() ? `<td data-label="Site" class="nowrap">${esc(app2.siteName(x.site_id))}</td>` : ""}
            <td data-label="Mode"><span class="tag"><i class="fa-solid ${MODES_PAIEMENT[x.mode]?.icon || "fa-money-bill"}"></i>&nbsp;${esc(MODES_PAIEMENT[x.mode]?.label || x.mode)}</span>${x.reference ? `<div class="tiny muted">${esc(x.reference)}</div>` : ""}</td>
            <td data-label="Montant" class="text-right bold c-success nowrap">+ ${num(x.montant)}${x.montant_rembourse ? `<div class="tiny c-danger">rembours\xE9 \u2212${num(x.montant_rembourse)}</div>` : ""}</td>
            <td><div class="actions"><button class="icon-btn sm" data-print="${x.id}" title="Re\xE7u" aria-label="Imprimer le re\xE7u"><i class="fa-solid fa-print"></i></button>
              ${refundInfo(x, D.settings).ok && (can("encaissements", "u") || can("decaissements", "c")) ? `<button class="icon-btn sm" data-refund="${x.id}" title="Rembourser \u2014 ${refundInfo(x, D.settings).label}" aria-label="Rembourser"><i class="fa-solid fa-rotate-left c-accent"></i></button>` : ""}
              ${lockInfo(x).locked ? lockBadge(x) : `<span title="${lockInfo(x).label}" style="display:contents">${can("encaissements", "u") ? `<button class="icon-btn sm" data-edit="${x.id}" title="Modifier" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ""}
              ${can("encaissements", "d") ? `<button class="icon-btn sm" data-del="${x.id}" title="Annuler" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}</span>`}</div></td></tr>`;
      }).join("")}
          </tbody></table></div>${pager(p)}` : empty("Aucun encaissement sur cette p\xE9riode", "fa-wallet")}
      </div>`;
      dateRangePicker(body.querySelector("#drp"), state.range, (r) => {
        state.range = r;
        state.page = 1;
        drawList();
      });
      body.querySelector("#q").addEventListener("input", debounce((e) => {
        state.q = e.target.value;
        state.page = 1;
        drawList();
        const i = body.querySelector("#q");
        i.focus();
        i.setSelectionRange(i.value.length, i.value.length);
      }, 300));
      body.querySelector("#f-type").onchange = (e) => {
        state.type = e.target.value;
        state.page = 1;
        drawList();
      };
      body.querySelector("#f-mode").onchange = (e) => {
        state.mode = e.target.value;
        state.page = 1;
        drawList();
      };
      body.querySelector("#csv").onclick = () => {
        downloadCSV(`encaissements-${state.range[0]}_${state.range[1]}.csv`, rows, [
          { label: "Re\xE7u", value: "recu_no" },
          { label: "Date", value: "date_paiement" },
          { label: "Matricule", value: (x) => D.st[x.student_id]?.matricule },
          { label: "Payeur", value: (x) => D.st[x.student_id] ? fullName(D.st[x.student_id]) : x.payeur || x.libelle },
          { label: "Type", value: (x) => TYPES_ENCAISSEMENT[x.type] },
          { label: "Mois", value: "mois_index" },
          { label: "Site", value: (x) => app2.siteName(x.site_id) },
          { label: "Mode", value: (x) => MODES_PAIEMENT[x.mode]?.label },
          { label: "R\xE9f\xE9rence", value: "reference" },
          { label: "Montant", value: "montant" },
          { label: "Encaiss\xE9 par", value: "encaisse_par" }
        ]);
      };
    }
    function drawArrears() {
      const rows = D.students.filter((s) => s.statut === "actif").map((s) => ({ s, b: studentBalance(s, D.payments, D.ctx) })).filter((r) => r.b.arrears > 0).sort((a, b) => b.b.arrears - a.b.arrears);
      const total = sum(rows, (r) => r.b.arrears);
      body.innerHTML = `
      <div class="grid grid-3" style="margin-bottom:1.25rem">
        ${kpi2("Total des impay\xE9s", fcfa(total), "fa-triangle-exclamation", "danger", `${rows.length} \xE9tudiant(s) concern\xE9(s)`)}
        ${kpi2("En retard (\u2265 1 mois)", num(rows.filter((r) => r.b.state === "retard").length), "fa-clock", "warning", "\xE0 relancer en priorit\xE9")}
        ${kpi2("Partiels", num(rows.filter((r) => r.b.state === "partiel").length), "fa-circle-half-stroke", "info", "mensualit\xE9 incompl\xE8te")}
      </div>
      <div class="card solid">${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>\xC9tudiant</th><th>Fili\xE8re</th>${!app2.site && isSuper() ? "<th>Site</th>" : ""}<th>Mois dus / pay\xE9s</th><th class="text-right">Impay\xE9</th><th>\xC9tat</th><th></th></tr></thead><tbody>
        ${rows.map(({ s, b }) => `<tr><td class="cell-main"><a class="person" href="#/inscription/${s.id}">${avatar(fullName(s), s.photo)}<span><b>${esc(fullName(s))}</b><span>${esc(s.matricule)} \xB7 ${esc(s.telephone || "")}</span></span></a></td>
          <td data-label="Fili\xE8re" class="small">${esc(D.ctx.filieres[s.filiere_id]?.nom || "")}</td>
          ${!app2.site && isSuper() ? `<td data-label="Site" class="nowrap">${esc(app2.siteName(s.site_id))}</td>` : ""}
          <td data-label="Mois">${b.monthsDue} / ${b.monthsPaid}</td><td data-label="Impay\xE9" class="text-right bold c-danger nowrap">${num(b.arrears)} FCFA</td>
          <td data-label="\xC9tat">${badge(BALANCE_STATES[b.state].label, BALANCE_STATES[b.state].tone)}</td>
          <td><div class="actions">
            ${s.telephone ? `<a class="icon-btn sm" target="_blank" rel="noopener" title="Relancer par WhatsApp" aria-label="WhatsApp" href="https://wa.me/${s.telephone.replace(/\D/g, "")}?text=${encodeURIComponent(`Bonjour ${s.prenom}, l'Institut C-Tech vous rappelle qu'un montant de ${num(b.arrears)} FCFA reste d\xFB sur votre scolarit\xE9 (${D.ctx.filieres[s.filiere_id]?.nom}). Merci de r\xE9gulariser au plus vite. Cordialement.`)}"><i class="fa-brands fa-whatsapp c-success"></i></a>` : ""}
            ${s.telephone ? `<a class="icon-btn sm" href="tel:${esc(s.telephone)}" title="Appeler" aria-label="Appeler"><i class="fa-solid fa-phone"></i></a>` : ""}
            ${can("encaissements", "c") ? `<button class="btn btn-sm btn-soft" data-pay="${s.id}">Encaisser</button>` : ""}</div></td></tr>`).join("")}
        </tbody></table></div>` : empty("Aucun impay\xE9, bravo ! \u{1F389}", "fa-face-smile")}</div>`;
    }
    const draw = () => {
      el.querySelectorAll("[data-v]").forEach((b) => b.classList.toggle("active", b.dataset.v === state.view));
      state.view === "liste" ? drawList() : drawArrears();
    };
    draw();
    const reload = async () => {
      D = await load(app2);
      draw();
    };
    el.addEventListener("click", async (e) => {
      const v = e.target.closest("[data-v]");
      if (v) {
        state.view = v.dataset.v;
        draw();
      }
      if (e.target.closest("[data-page]")) {
        state.page = Number(e.target.closest("[data-page]").dataset.page);
        drawList();
      }
      const rf = e.target.closest("[data-refund]");
      if (rf) refundForm(D.payments.find((x) => x.id === rf.dataset.refund), D, reload);
      const pr = e.target.closest("[data-print]");
      if (pr) {
        const p = D.payments.find((x) => x.id === pr.dataset.print);
        printHTML(await receiptHTML(p, D.st[p.student_id], D.ctx, D.payments));
      }
      const ed = e.target.closest("[data-edit]");
      if (ed) openPaymentForm({ payment: D.payments.find((x) => x.id === ed.dataset.edit), onDone: reload });
      const pay = e.target.closest("[data-pay]");
      if (pay) openPaymentForm({ student: D.st[pay.dataset.pay], onDone: reload });
      const del = e.target.closest("[data-del]");
      if (del) {
        const p = D.payments.find((x) => x.id === del.dataset.del);
        if (await confirmDialog({ title: "Supprimer cet encaissement ?", message: `Re\xE7u <b>${esc(p.recu_no)}</b> \u2014 ${fcfa(p.montant)}.<br>Cette action est irr\xE9versible.`, confirmLabel: "Supprimer" })) {
          await store.remove("payments", p.id, `Re\xE7u ${p.recu_no} (${num(p.montant)} FCFA)`, p.site_id);
          toast("Encaissement supprim\xE9");
          reload();
        }
      }
    });
    el.querySelector("#add")?.addEventListener("click", () => openPaymentForm({ onDone: reload }));
    if (query.nouveau && can("encaissements", "c")) {
      history.replaceState(null, "", "#/finances/encaissements");
      openPaymentForm({ onDone: reload });
    }
  }
  async function load(app2) {
    const [sites, secteurs, filieres, sessions, students, payments] = await store.many("sites", "secteurs", "filieres", "sessions", "students", "payments");
    const settings = await store.settings();
    return { students: app2.bySite(students), st: Object.fromEntries(students.map((s) => [s.id, s])), payments: app2.bySite(payments), allPayments: payments, ctx: makeCtx({ sites, secteurs, filieres, sessions }), sites, settings };
  }
  function monthRange() {
    const d = /* @__PURE__ */ new Date();
    return [iso(new Date(d.getFullYear(), d.getMonth(), 1)), iso(d)];
  }
  function kpi2(label, value, icon, tone, foot) {
    return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value" style="font-size:1.45rem">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
  }
  async function openPaymentForm({ student = null, payment = null, preset = null, onDone } = {}) {
    const app2 = window.ctechApp;
    const D = await load(app2);
    const isNew = !payment;
    const p = payment || { type: preset || "mensualite", mode: "especes", date_paiement: iso(), student_id: student?.id || "" };
    const u = me();
    const studs = D.students.filter((s) => s.statut !== "abandon" || s.id === p.student_id).sort((a, b) => fullName(a).localeCompare(fullName(b)));
    const sites = isSuper() ? D.sites : D.sites.filter((s) => s.id === u.site_id);
    formModal({
      title: isNew ? '<i class="fa-solid fa-circle-arrow-down c-success"></i> Nouvel encaissement' : `Modifier le re\xE7u ${esc(p.recu_no)}`,
      submitLabel: isNew ? "Encaisser" : "Enregistrer",
      body: `<div class="form-grid">
      <div class="field full"><label>Type de recette *</label><select class="select" name="type" id="type" required>${Object.entries(TYPES_ENCAISSEMENT).map(([k2, v]) => `<option value="${k2}" ${p.type === k2 ? "selected" : ""}>${v}</option>`).join("")}</select></div>
      <div class="field full" id="stud-field"><label>\xC9tudiant *</label>
        <input class="input mb-1" id="stud-search" type="search" placeholder="Filtrer par nom ou matricule\u2026" ${student ? "hidden" : ""}>
        <select class="select" name="student_id" id="student" size="${student ? 1 : 5}" style="${student ? "" : "min-height:9rem"}">${options(studs, p.student_id, { label: (s) => `${fullName(s)} \u2014 ${s.matricule}`, empty: "\u2014 S\xE9lectionner \u2014" })}</select></div>
      <div class="full" id="situation"></div>
      <div class="field hidden" id="libelle-field"><label>Libell\xE9 *</label><input class="input" name="libelle" value="${esc(p.libelle || "")}" placeholder="Ex. location de salle"></div>
      <div class="field hidden" id="payeur-field"><label>Payeur</label><input class="input" name="payeur" value="${esc(p.payeur || "")}"></div>
      <div class="field hidden" id="site-field"><label>Site *</label><select class="select" name="site_id">${options(sites, p.site_id || app2.site || u.site_id || sites[0]?.id)}</select></div>
      <div class="field" id="mois-field"><label>Mois n\xB0</label><input class="input" type="number" min="1" max="12" name="mois_index" id="mois" value="${p.mois_index ?? ""}"></div>
      <div class="field"><label>Montant (FCFA) *</label><input class="input" type="number" min="1" step="1" name="montant" id="montant" required value="${p.montant ?? ""}" style="font-weight:700;font-size:1.05rem"></div>
      <div class="field"><label>Mode de paiement *</label><select class="select" name="mode" id="mode">${Object.entries(MODES_PAIEMENT).map(([k2, v]) => `<option value="${k2}" ${p.mode === k2 ? "selected" : ""}>${v.label}</option>`).join("")}</select></div>
      <div class="field"><label>R\xE9f\xE9rence transaction</label><input class="input" name="reference" value="${esc(p.reference || "")}" placeholder="ID MoMo / Airtel, n\xB0 ch\xE8que\u2026"></div>
      <div class="field"><label>Date *</label><input class="input" type="date" name="date_paiement" required value="${esc(p.date_paiement)}" max="${iso()}"></div>
      <div class="field" id="nb-field"><label>Nombre de mois</label><input class="input" type="number" min="1" max="10" id="nb" value="1"><span class="hint">G\xE9n\xE8re un re\xE7u par mois</span></div>
    </div>`,
      onMount(form2) {
        const type = form2.querySelector("#type"), sel = form2.querySelector("#student"), mt = form2.querySelector("#montant"), mois = form2.querySelector("#mois");
        if (!isNew) form2.querySelector("#nb-field").classList.add("hidden");
        const search = form2.querySelector("#stud-search");
        search.addEventListener("input", () => {
          const q = normalize(search.value);
          sel.innerHTML = options(studs.filter((s) => normalize(fullName(s) + " " + s.matricule).includes(q)), sel.value, { label: (s) => `${fullName(s)} \u2014 ${s.matricule}`, empty: "\u2014 S\xE9lectionner \u2014" });
        });
        const sync = () => {
          const withStudent = ["inscription", "mensualite", "examen", "diplome", "tenue", "polo"].includes(type.value);
          form2.querySelector("#stud-field").classList.toggle("hidden", !withStudent);
          sel.required = withStudent;
          ["#libelle-field", "#payeur-field", "#site-field"].forEach((f) => form2.querySelector(f).classList.toggle("hidden", withStudent));
          form2.querySelector("[name=libelle]").required = !withStudent;
          form2.querySelector("#mois-field").classList.toggle("hidden", type.value !== "mensualite");
          form2.querySelector("#nb-field").classList.toggle("hidden", type.value !== "mensualite" || !isNew);
          const s = D.st[sel.value];
          const box2 = form2.querySelector("#situation");
          if (s && withStudent) {
            const b = studentBalance(s, D.allPayments, D.ctx);
            const f = studentFees(s, D.ctx);
            box2.innerHTML = `<div class="price-row"><div class="price-pill"><span>Inscription</span><b>${fcfa(f.ins)}</b></div><div class="price-pill"><span>Mensualit\xE9</span><b>${fcfa(f.men)}</b></div>
            <div class="price-pill"><span>Pay\xE9</span><b class="c-success">${fcfa(b.paid)}</b></div><div class="price-pill"><span>Impay\xE9 \xE0 ce jour</span><b class="${b.arrears ? "c-danger" : ""}">${fcfa(b.arrears)}</b></div></div>`;
            if (isNew) {
              if (type.value === "inscription") mt.value = f.ins;
              if (type.value === "mensualite") {
                mt.value = f.men;
                mois.value = b.nextMonth;
              }
              if (type.value === "polo") mt.value = D.settings?.frais_polo || 5e3;
            }
          } else box2.innerHTML = "";
        };
        type.onchange = sync;
        sel.onchange = sync;
        sync();
      },
      async onSubmit(form2) {
        const v = formData(form2);
        const nb = Number(form2.querySelector("#nb")?.value || 1);
        const s = D.st[v.student_id];
        if (s) {
          v.site_id = s.site_id;
          v.libelle = null;
          v.payeur = null;
        } else v.student_id = null;
        if (v.type !== "mensualite") v.mois_index = null;
        if (!v.site_id) throw new Error("Site requis");
        if (isNew) {
          const created = [];
          const count = v.type === "mensualite" ? Math.max(1, nb) : 1;
          for (let i = 0; i < count; i++) {
            const recu_no = nextNumber([...D.allPayments, ...created], "recu_no", "R");
            created.push(await store.insert(
              "payments",
              { ...v, mois_index: v.mois_index ? v.mois_index + i : null, recu_no, encaisse_par: me().nom_complet },
              `Re\xE7u ${recu_no} \u2014 ${num(v.montant)} FCFA${s ? " \u2014 " + fullName(s) : ""}`
            ));
          }
          toast(`${created.length} encaissement(s) enregistr\xE9(s) \u2014 ${fcfa(v.montant * created.length)}`);
          await onDone?.();
          if (await confirmDialog({ title: "Encaissement r\xE9ussi", message: `Imprimer le${created.length > 1 ? "s" : ""} re\xE7u${created.length > 1 ? "s" : ""} ?`, confirmLabel: "Imprimer", cancelLabel: "Fermer", tone: "success", icon: "fa-check" })) {
            const html = (await Promise.all(created.map((c) => receiptHTML(c, s, D.ctx, [...D.allPayments, ...created])))).join('<div style="height:8mm"></div>');
            printHTML(html);
          }
        } else {
          await store.update("payments", p.id, v, `Re\xE7u ${p.recu_no}`);
          toast("Encaissement modifi\xE9");
          await onDone?.();
        }
      }
    });
  }
  async function receiptHTML(p, s, ctx, allPayments = []) {
    const settings = await store.settings();
    const site = ctx.sites[p.site_id];
    const fil = s && ctx.filieres[s.filiere_id];
    const b = s ? studentBalance(s, allPayments.length ? allPayments : await store.all("payments"), ctx) : null;
    const objet = (TYPES_ENCAISSEMENT[p.type] || p.type) + (p.mois_index ? ` \u2014 mois n\xB0${p.mois_index}` : "") + (p.libelle && !s ? ` \u2014 ${p.libelle}` : "");
    const copy = (label) => `<div class="receipt doc">
    <div class="r-head"><img src="assets/img/logo.png" alt=""><div style="flex:1"><b style="font-size:1.2rem;color:#1e4fa1">INSTITUT C-TECH</b><div style="font-size:.75rem;color:#555">Institut Congo Technologie \xB7 Agr\xE9ment ${esc(settings.agrement || "")}<br>${esc(site?.nom || "")} \u2014 ${esc(site?.adresse || "")} \xB7 ${esc(site?.telephone || "")}</div></div>
      <div style="text-align:right"><b>RE\xC7U N\xB0 ${esc(p.recu_no)}</b><div style="font-size:.75rem;color:#555">${fdate(p.date_paiement, { day: "2-digit", month: "long", year: "numeric" })}</div><div style="font-size:.65rem;color:#999;text-transform:uppercase">${label}</div></div></div>
    <table>
      <tr><td style="width:38%;color:#555">Re\xE7u de</td><td><b>${esc(s ? fullName(s) : p.payeur || "\u2014")}</b>${s ? ` \u2014 ${esc(s.matricule)}` : ""}</td></tr>
      ${fil ? `<tr><td style="color:#555">Fili\xE8re</td><td>${esc(fil.nom)} (${s.duree_mois} mois)</td></tr>` : ""}
      <tr><td style="color:#555">Objet</td><td>${esc(objet)}</td></tr>
      <tr><td style="color:#555">Mode de paiement</td><td>${esc(MODES_PAIEMENT[p.mode]?.label || p.mode)}${p.reference ? ` \u2014 R\xE9f. ${esc(p.reference)}` : ""}</td></tr>
      <tr><td style="color:#555">Somme en lettres</td><td style="font-style:italic">${esc(numberToFrench(p.montant))} francs CFA</td></tr>
      ${p.montant_rembourse ? `<tr><td style="color:#555">Rembours\xE9</td><td style="color:#c00000"><b>\u2212 ${num(p.montant_rembourse)} FCFA</b> (voir bon de remboursement)</td></tr>` : ""}
      ${b ? `<tr><td style="color:#555">Situation apr\xE8s paiement</td><td>Pay\xE9 ${num(b.paid)} / ${num(b.total)} FCFA \xB7 Reste ${num(b.remaining)} FCFA</td></tr>` : ""}
    </table>
    <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:1rem">
      <div><div style="font-size:.75rem;color:#555">MONTANT</div><div class="amount">${num(p.montant)} FCFA</div></div>
      <div style="text-align:center;font-size:.8rem">Le caissier<br><br><b>${esc(p.encaisse_par || "")}</b></div>
      ${p.id && p.recu_no ? `<div style="text-align:center;width:24mm"><div style="width:22mm;height:22mm;margin:0 auto">${qrSVG(recuURL(p), { margin: 0 })}</div><div style="font-size:.55rem;color:#777;line-height:1.2;margin-top:1mm">Authenticit\xE9 : scannez<br>code ${recuCode(p)}</div></div>` : ""}</div>
    <p style="font-size:.65rem;color:#888;margin-top:.75rem;text-align:center">Les frais vers\xE9s ne sont ni remboursables ni transf\xE9rables. Merci de votre confiance.</p></div>`;
    return `<div style="display:flex;flex-direction:column;gap:6mm">${copy("Exemplaire \xE9tudiant")}<div style="border-top:1px dashed #999"></div>${copy("Souche administration")}</div>`;
  }
  function refundForm(p, D, onDone) {
    const info = refundInfo(p, D.settings);
    if (!info.ok) return toast(info.label, "error");
    const s = D.st[p.student_id];
    const payeur = s ? fullName(s) : p.payeur || "";
    formModal({
      title: `<i class="fa-solid fa-rotate-left c-accent"></i> Rembourser le re\xE7u ${esc(p.recu_no)}`,
      submitLabel: "Enregistrer le remboursement",
      body: `<div class="list-item mb-2" style="background:var(--warning-100);border-color:transparent"><i class="fa-solid fa-circle-info c-warning"></i>
        <span class="grow small">Le remboursement est enregistr\xE9 comme un <b>d\xE9caissement</b> li\xE9 \xE0 cet encaissement (l'encaissement d'origine reste dans le journal). ${esc(info.label)}.</span></div>
      <div class="price-row mb-2"><div class="price-pill"><span>Encaiss\xE9 le ${fdate(p.date_paiement)}</span><b>${fcfa(p.montant)}</b></div>
        <div class="price-pill"><span>D\xE9j\xE0 rembours\xE9</span><b>${fcfa(p.montant_rembourse || 0)}</b></div>
        <div class="price-pill" style="border-color:var(--accent)"><span>Remboursable</span><b class="c-accent">${fcfa(info.reste)}</b></div></div>
      <div class="form-grid">
        <div class="field"><label for="rb-m">Montant \xE0 rembourser (FCFA) *</label><input class="input" type="number" id="rb-m" name="montant" required min="1" max="${info.reste}" value="${info.reste}" style="font-weight:700"></div>
        <div class="field"><label for="rb-d">Date *</label><input class="input" type="date" id="rb-d" name="date_depense" required value="${iso()}" max="${iso()}"></div>
        <div class="field"><label for="rb-mode">Mode de remboursement</label><select class="select" id="rb-mode" name="mode">${Object.entries(MODES_PAIEMENT).map(([k2, v]) => `<option value="${k2}" ${p.mode === k2 ? "selected" : ""}>${v.label}</option>`).join("")}</select></div>
        <div class="field"><label for="rb-b">B\xE9n\xE9ficiaire</label><input class="input" id="rb-b" name="beneficiaire" value="${esc(payeur)}"></div>
        <div class="field full"><label for="rb-motif">Motif du remboursement *</label><textarea class="textarea" id="rb-motif" name="motif" required rows="2" placeholder="Ex. erreur de montant, d\xE9sistement avant le d\xE9but des cours, double paiement\u2026"></textarea></div>
      </div>`,
      async onSubmit(fm) {
        const montant = Number(fm.montant.value);
        if (!(montant > 0) || montant > info.reste) throw new Error(`Le montant doit \xEAtre compris entre 1 et ${num(info.reste)} FCFA.`);
        const motif = fm.motif.value.trim();
        if (!motif) throw new Error("Le motif est obligatoire.");
        const all = await store.all("expenses", { force: true });
        const exp = await store.insert("expenses", {
          piece_no: nextNumber(all, "piece_no", "D"),
          site_id: p.site_id,
          payment_id: p.id,
          categorie: "remboursement",
          libelle: `Remboursement du re\xE7u ${p.recu_no}${payeur ? " \u2014 " + payeur : ""}`,
          montant,
          motif,
          beneficiaire: fm.beneficiaire.value.trim() || null,
          mode: fm.mode.value,
          date_depense: fm.date_depense.value,
          saisi_par: me().nom_complet
        }, `Remboursement ${p.recu_no} (${num(montant)} FCFA)`);
        store.invalidate("payments");
        toast(`Remboursement enregistr\xE9 \u2014 ${fcfa(montant)}`);
        await onDone?.();
        if (await confirmDialog({ title: "Remboursement enregistr\xE9", message: "Imprimer le bon de remboursement \xE0 faire signer ?", confirmLabel: "Imprimer", cancelLabel: "Fermer", tone: "success", icon: "fa-print" })) {
          const settings = await store.settings();
          const site = D.ctx.sites[p.site_id];
          printHTML(`<div class="receipt doc"><div class="r-head"><img src="assets/img/logo.png" alt=""><div style="flex:1"><b style="font-size:1.2rem;color:#1e4fa1">INSTITUT C-TECH</b><div style="font-size:.75rem;color:#555">${esc(site?.nom || "")} \u2014 ${esc(site?.ville || "")} \xB7 Agr\xE9ment ${esc(settings.agrement || "")}</div></div>
          <div style="text-align:right"><b>BON DE REMBOURSEMENT</b><br><b>N\xB0 ${esc(exp.piece_no)}</b><div style="font-size:.75rem">${fdate(exp.date_depense, { day: "2-digit", month: "long", year: "numeric" })}</div></div></div>
          <table><tr><td style="width:38%;color:#555">Re\xE7u d'origine</td><td><b>${esc(p.recu_no)}</b> du ${fdate(p.date_paiement)} \u2014 ${fcfa(p.montant)}</td></tr>
          <tr><td style="color:#555">B\xE9n\xE9ficiaire</td><td><b>${esc(exp.beneficiaire || payeur)}</b>${s ? ` \u2014 ${esc(s.matricule)}` : ""}</td></tr>
          <tr><td style="color:#555">Motif</td><td>${esc(motif)}</td></tr><tr><td style="color:#555">Mode</td><td>${esc(MODES_PAIEMENT[exp.mode]?.label || exp.mode)}</td></tr>
          <tr><td style="color:#555">Somme en lettres</td><td style="font-style:italic">${esc(numberToFrench(montant))} francs CFA</td></tr></table>
          <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:1.2rem"><div class="amount">${num(montant)} FCFA</div>
          <div style="display:flex;gap:3rem;font-size:.8rem;text-align:center"><div>Le b\xE9n\xE9ficiaire<br><br><br>&nbsp;</div><div>Le caissier<br><br><b>${esc(me().nom_complet)}</b></div></div></div></div>`, { title: `Bon de remboursement ${exp.piece_no}` });
        }
      }
    });
  }
  var init_encaissements = __esm({
    "public/js/pages/encaissements.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_domain();
      init_catalog();
      init_qr();
      init_daterange();
    }
  });

  // public/js/print.js
  function docHeader(s = {}) {
    const tel2 = (s.telephones || "").replace(/\s*·\s*/g, " / ");
    return `<div class="od-head">
    <img src="assets/img/logo.png" alt="" class="od-logo">
    <div class="od-head-txt">
      <div class="od-rep">R\xC9PUBLIQUE DU CONGO</div>
      <div class="od-min">${esc((s.ministere || "Minist\xE8re de l'Enseignement Sup\xE9rieur").toUpperCase())}</div>
      <div class="od-inst"><span>I</span>NSTITUT <span>C</span>ONGO-<span>T</span>ECHNOLOGIE</div>
      ${s.agrement_ouverture ? `<div class="od-agr">Agr\xE9ment de Cr\xE9ation <u>${esc(s.agrement || "")}</u></div><div class="od-agr">Agr\xE9ment d'Ouverture <u>${esc(s.agrement_ouverture)}</u></div>` : `<div class="od-agr">AGR\xC9MENT ${esc(s.agrement || "")}</div>`}
      <div class="od-contact">T\xE9l : ${esc(tel2)}${s.facebook ? ` \u2013 Facebook : ${esc(s.facebook)}` : ""}</div>
      ${s.email ? `<div class="od-contact">Mail : <u>${esc(s.email)}</u></div>` : ""}
    </div>
  </div><div class="od-rule"></div>`;
  }
  function docFooter(sites = []) {
    const byCity = {};
    sites.filter((s) => s.actif !== false && s.adresse && !/à compléter/i.test(s.adresse)).sort((a, b) => a.ville.localeCompare(b.ville) || a.code.localeCompare(b.code)).forEach((s) => {
      var _a;
      return (byCity[_a = s.ville] || (byCity[_a] = [])).push(s);
    });
    return `<div class="od-foot">${Object.entries(byCity).map(([v, list2]) => list2.map((s, i) => `<div>${i === 0 ? `<u>${esc(v)}</u> : ` : ""}<b>Site ${i + 1}</b> : ${esc(s.adresse)}</div>`).join("")).join("")}
    <div><u>R\xE9publique du Congo</u></div></div>`;
  }
  function sessionTitle(nom = "") {
    const rest = nom.replace(/^session\s+/i, "").trim();
    if (!rest) return "SESSION";
    const elide = /^[aeiouyàâéèêîôûh]/i.test(rest);
    return `SESSION ${elide ? "D'" : "DE "}${rest}`.toUpperCase();
  }
  var init_print = __esm({
    "public/js/print.js"() {
      init_utils();
    }
  });

  // public/js/docs.js
  var docs_exports = {};
  __export(docs_exports, {
    DOCS: () => DOCS,
    classListDocument: () => classListDocument,
    officialForm: () => officialForm,
    officialPage: () => officialPage,
    printBlankForm: () => printBlankForm,
    sessionTitle: () => sessionTitle,
    studentCardHTML: () => studentCardHTML,
    studentDocsMenu: () => studentDocsMenu,
    studentDocument: () => studentDocument
  });
  async function context() {
    const [settings, sites, secteurs, filieres, sessions] = await Promise.all([store.settings(), store.all("sites"), store.all("secteurs"), store.all("filieres"), store.all("sessions")]);
    return { settings, sites, ctx: makeCtx({ sites, secteurs, filieres, sessions }) };
  }
  function officialPage({ settings, sites, title, body, band = "#002060" }) {
    return `<div class="od-page doc-page">
    ${docHeader(settings)}
    ${title ? `<div class="od-band" style="background:${band};color:#fff;letter-spacing:.06em">${esc(title)}</div>` : ""}
    <div class="doc-body">${body}</div>
    ${docFooter(sites)}
  </div>`;
  }
  function idBlock(s, ctx) {
    const fil = ctx.filieres[s.filiere_id], sec = fil && ctx.secteurs[fil.secteur_id], ses = ctx.sessions[s.session_id], site = ctx.sites[s.site_id];
    return { fil, sec, ses, site };
  }
  function studentCardHTML(s, fil, site, ses, settings = {}) {
    const photo = s.photo ? `<img src="${esc(s.photo)}" alt="">` : esc((s.prenom?.[0] || "") + (s.nom?.[0] || ""));
    const recto = `<div class="student-card"><div class="sc-top"><img src="assets/img/logo.png" alt=""><div><b style="font-size:8.5pt">INSTITUT C-TECH</b><br>CARTE D'\xC9TUDIANT \xB7 ${esc(ses?.nom?.replace(/^Session\s+/i, "") || "")}</div></div>
    <div class="sc-body"><div class="sc-photo">${photo}</div>
    <div class="sc-info"><b>${esc(s.nom)} ${esc(s.prenom)}</b>Matricule : ${esc(s.matricule)}<br>Fili\xE8re : ${esc(fil?.nom || "")}${fil?.sigle ? ` (${esc(fil.sigle)})` : ""}<br>Site : ${esc(site?.nom || "")} \u2014 ${esc(site?.ville || "")}<br>Dur\xE9e : ${s.duree_mois} mois</div></div>
    <div class="sc-foot"><span>Agr\xE9ment ${esc(settings.agrement || "N\xB0 0360/METP-CAB/DGAS/DEPETP")}</span><span>${esc(site?.telephone || "")}</span></div></div>`;
    const verso = `<div class="student-card verso"><b style="font-size:8pt">CONDITIONS D'UTILISATION</b>
    <ol><li>Cette carte est strictement personnelle.</li><li>Elle doit \xEAtre pr\xE9sent\xE9e \xE0 toute r\xE9quisition du personnel de l'Institut.</li>
    <li>L'acc\xE8s \xE0 la salle est interdit 30 minutes apr\xE8s le d\xE9but du cours.</li><li>En cas de perte, en informer imm\xE9diatement l'administration.</li></ol>
    ${s.code_acces ? `<div style="display:flex;gap:2mm;align-items:center;margin-top:1mm"><div style="width:13mm;height:13mm;flex:none">${qrSVG(`${appURL()}#/espace-etudiant?m=${encodeURIComponent(s.matricule)}`, { margin: 0 })}</div>
      <div style="font-size:6pt;line-height:1.25">Espace \xE9tudiant (notes, paiements, emploi du temps, pr\xE9sence) : scannez puis saisissez le code <b style="font-size:7.5pt">${esc(s.code_acces)}</b></div></div>` : ""}
    <div class="sc-foot"><span>Valable : ${esc(ses?.nom?.replace(/^Session\s+/i, "") || "")}${ses?.date_fin ? " \u2192 " + fdate(ses.date_fin, { month: "short", year: "numeric" }) : ""}</span><span>Signature du DG</span></div></div>`;
    return `<div class="sc-pair">${recto}${verso}</div>`;
  }
  async function studentDocument(kind, s) {
    const { settings, sites, ctx } = await context();
    const { fil, sec, ses, site } = idBlock(s, ctx);
    const page = (title, body) => officialPage({ settings, sites, title, body });
    let html = "";
    if (kind === "carte") {
      html = `<div class="doc-cards">${studentCardHTML(s, fil, site, ses, settings)}<p class="tiny" style="color:#666;margin-top:4mm">Format carte bancaire (85,6 \xD7 54 mm). Imprimer \xE0 100 %, d\xE9couper et plastifier.</p></div>`;
    }
    if (kind === "attestation") {
      html = page("ATTESTATION D'INSCRIPTION", `
      <p>Je soussign\xE9(e), le Directeur G\xE9n\xE9ral de l'Institut Congo Technologie (C-Tech), agr\xE9\xE9 par le ${esc(settings.ministere || "Minist\xE8re de l'Enseignement Technique et Professionnel")} sous le ${esc(settings.agrement || "N\xB0 0360/METP-CAB/DGAS/DEPETP")}, atteste que :</p>
      <p class="doc-who"><b>${civ(s)} ${esc(s.nom)} ${esc(s.prenom)}</b><br>${born(s)}<br>Matricule : <b>${esc(s.matricule)}</b></p>
      <p>est r\xE9guli\xE8rement inscrit${s.sexe === "F" ? "e" : ""} \xE0 l'Institut C-Tech au titre de la <b>${esc(ses?.nom || "")}</b>, en <b>${esc(fil?.nom || "")}</b> (${esc(sec?.nom || "")}), pour une formation de <b>${s.duree_mois} mois</b> sanctionn\xE9e par un ${esc(DIPLOMES[s.duree_mois >= 10 ? 10 : 6])}, au ${esc(site?.nom || "")} de ${esc(site?.ville || "")}.</p>
      <p>En foi de quoi, la pr\xE9sente attestation lui est d\xE9livr\xE9e pour servir et valoir ce que de droit.</p>
      ${signatures("", "Le Directeur G\xE9n\xE9ral", site?.ville)}`);
    }
    if (kind === "certificat") {
      const debut = ses?.calendrier?.debut_cours || ses?.date_debut || s.date_inscription;
      html = page("CERTIFICAT DE SCOLARIT\xC9", `
      <p>Je soussign\xE9(e), le Directeur G\xE9n\xE9ral de l'Institut Congo Technologie (C-Tech), certifie que :</p>
      <p class="doc-who"><b>${civ(s)} ${esc(s.nom)} ${esc(s.prenom)}</b><br>${born(s)}<br>Matricule : <b>${esc(s.matricule)}</b></p>
      <p>${s.statut === "diplome" ? "a suivi" : "suit"} r\xE9guli\xE8rement les cours de la formation professionnelle en <b>${esc(fil?.nom || "")}</b> (${esc(sec?.nom || "")}) depuis le <b>${longDate(debut)}</b>, au titre de la <b>${esc(ses?.nom || "")}</b>${ses?.date_fin ? `, dont la fin est pr\xE9vue le <b>${longDate(ses.date_fin)}</b>` : ""}.</p>
      <p>Statut actuel : <b>${esc(STATUTS_ETUDIANT[s.statut]?.label || s.statut)}</b>.</p>
      <p>Le pr\xE9sent certificat est d\xE9livr\xE9 \xE0 l'int\xE9ress\xE9${s.sexe === "F" ? "e" : ""} pour servir et valoir ce que de droit.</p>
      ${signatures("", "Le Directeur G\xE9n\xE9ral", site?.ville)}`);
    }
    if (kind === "fiche") {
      const payments = await store.all("payments");
      html = officialForm({ s, ctx, settings, sites, payments });
    }
    if (kind === "releve") {
      const [evaluations, grades, students] = await Promise.all([store.all("evaluations"), store.all("grades"), store.all("students")]);
      const evById = byId(evaluations);
      const mine = grades.filter((g) => g.student_id === s.id && evById[g.evaluation_id]).map((g) => ({ ...g, e: evById[g.evaluation_id] })).sort((a, b) => a.e.date.localeCompare(b.e.date));
      const avg = studentAverage(s.id, grades, evById);
      const peers = students.filter((x) => x.filiere_id === s.filiere_id && x.session_id === s.session_id && x.site_id === s.site_id && x.statut !== "abandon");
      const ranked = peers.map((x) => ({ id: x.id, m: studentAverage(x.id, grades, evById)?.moyenne })).filter((x) => x.m != null).sort((a, b) => b.m - a.m);
      const rank = ranked.findIndex((x) => x.id === s.id) + 1;
      const groups = Object.keys(TYPES_EVALUATION).map((t) => [t, mine.filter((g) => g.e.type === t)]).filter(([, l]) => l.length);
      html = page("RELEV\xC9 DE NOTES", `
      <table class="doc-table doc-id"><tr><th>Nom et pr\xE9nom(s)</th><td><b>${esc(s.nom)} ${esc(s.prenom)}</b></td><th>Matricule</th><td>${esc(s.matricule)}</td></tr>
        <tr><th>Fili\xE8re</th><td>${esc(fil?.nom || "")}${fil?.sigle ? ` (${esc(fil.sigle)})` : ""}</td><th>Session</th><td>${esc(ses?.nom || "")}</td></tr></table>
      ${mine.length ? `<table class="doc-grid"><thead><tr><th>Date</th><th>\xC9valuation</th><th>Module</th><th>Coef.</th><th>Note</th><th>Note /20</th><th>Appr\xE9ciation</th></tr></thead><tbody>
        ${groups.map(([t, list2]) => `<tr class="doc-grp"><td colspan="7">${esc(TYPES_EVALUATION[t].label)}</td></tr>` + list2.map((g) => `<tr><td>${fdate(g.e.date)}</td><td>${esc(g.e.titre)}</td><td>${esc(g.e.module)}</td><td class="c">${g.e.coefficient}</td><td class="c">${g.note} / ${g.e.bareme}</td><td class="c"><b>${(g.note / (g.e.bareme || 20) * 20).toFixed(2)}</b></td><td>${esc(g.appreciation || "")}</td></tr>`).join("")).join("")}
        </tbody></table>
        <table class="doc-table doc-total"><tr><th>Moyenne g\xE9n\xE9rale</th><td><b>${avg ? avg.moyenne.toFixed(2) + " / 20" : "\u2014"}</b></td><th>Mention</th><td><b>${avg ? esc(MENTIONS(avg.moyenne)) : "\u2014"}</b></td><th>Rang</th><td><b>${rank ? `${rank}${rank === 1 ? "er" : "e"} / ${ranked.length}` : "\u2014"}</b></td></tr></table>` : '<p style="text-align:center;margin:12mm 0;color:#666">Aucune note enregistr\xE9e pour le moment.</p>'}
      ${signatures("Le Responsable p\xE9dagogique", "Le Directeur G\xE9n\xE9ral", site?.ville)}`);
    }
    if (kind === "finances") {
      const payments = await store.all("payments");
      const b = studentBalance(s, payments, ctx);
      const start = parseDate(ses?.date_debut || s.date_inscription);
      let pool = b.paid - b.ins;
      const sched = Array.from({ length: b.duree }, (_, i) => {
        const m = addMonths(start, i);
        const c = Math.max(0, Math.min(b.men, pool));
        pool -= b.men;
        return { n: i + 1, label: `${MONTHS[m.getMonth()]} ${m.getFullYear()}`, c, due: i < b.monthsDue };
      });
      const list2 = [...b.payments].sort((x, y) => x.date_paiement.localeCompare(y.date_paiement));
      html = page("SITUATION FINANCI\xC8RE", `
      <table class="doc-table doc-id"><tr><th>\xC9tudiant</th><td><b>${esc(s.nom)} ${esc(s.prenom)}</b> \u2014 ${esc(s.matricule)}</td></tr><tr><th>Formation</th><td>${esc(fil?.nom || "")} \xB7 ${esc(ses?.nom || "")} \xB7 ${s.duree_mois} mois</td></tr></table>
      <table class="doc-table doc-total"><tr><th>Co\xFBt total</th><td>${fcfa(b.total)}</td><th>Pay\xE9</th><td><b>${fcfa(b.paid)}</b></td><th>Reste \xE0 payer</th><td><b>${fcfa(b.remaining)}</b></td></tr><tr><th colspan="4">Impay\xE9 \xE0 ce jour</th><td colspan="2"><b style="color:${b.arrears ? "#c00000" : "#000"}">${fcfa(b.arrears)}</b></td></tr></table>
      <h4 class="doc-h">\xC9ch\xE9ancier</h4>
      <table class="doc-grid"><thead><tr><th>\xC9ch\xE9ance</th><th>P\xE9riode</th><th>Montant d\xFB</th><th>R\xE9gl\xE9</th><th>\xC9tat</th></tr></thead><tbody>
        <tr><td>Inscription</td><td>${longDate(s.date_inscription)}</td><td class="r">${num(b.ins)}</td><td class="r">${num(Math.min(b.ins, b.paid))}</td><td>${b.paid >= b.ins ? "Pay\xE9" : "Impay\xE9"}</td></tr>
        ${sched.map((m) => `<tr><td>Mois ${m.n}</td><td style="text-transform:capitalize">${m.label}</td><td class="r">${num(b.men)}</td><td class="r">${num(m.c)}</td><td>${m.c >= b.men ? "Pay\xE9" : m.c > 0 ? "Partiel" : m.due ? '<b style="color:#c00000">Impay\xE9</b>' : "\xC0 venir"}</td></tr>`).join("")}
      </tbody></table>
      <h4 class="doc-h">Paiements enregistr\xE9s</h4>
      ${list2.length ? `<table class="doc-grid"><thead><tr><th>Re\xE7u</th><th>Date</th><th>Objet</th><th>Mode</th><th>Montant</th></tr></thead><tbody>
        ${list2.map((p) => `<tr><td>${esc(p.recu_no)}</td><td>${fdate(p.date_paiement)}</td><td>${esc(TYPES_ENCAISSEMENT[p.type] || p.type)}${p.mois_index ? " n\xB0" + p.mois_index : ""}</td><td>${esc(MODES_PAIEMENT[p.mode]?.label || p.mode)}</td><td class="r">${num(p.montant)}</td></tr>`).join("")}
        <tr class="doc-grp"><td colspan="4">Total vers\xE9 (${esc(numberToFrench(b.paid))} francs CFA)</td><td class="r">${num(b.paid)}</td></tr></tbody></table>` : "<p>Aucun paiement.</p>"}
      ${signatures("", "Le Service financier", site?.ville)}`);
    }
    if (!html) return toast("Document inconnu", "error");
    printHTML(html, { title: `${DOCS[kind].label} \u2014 ${fullName(s)}` });
  }
  function studentDocsMenu(anchor, s) {
    const dd = dropdown(anchor, Object.entries(DOCS).map(([k2, d]) => `<button data-doc="${k2}"><i class="fa-solid ${d.icon}"></i> ${d.label}</button>`).join(""), { width: "17rem" });
    dd.addEventListener("click", (e) => {
      const k2 = e.target.closest("[data-doc]")?.dataset.doc;
      if (k2) studentDocument(k2, s);
    });
  }
  async function classListDocument(students, { title = "LISTE DE CLASSE", subtitle = "", presence = false, dates = [] } = {}) {
    const { settings, sites, ctx } = await context();
    const list2 = [...students].sort((a, b) => fullName(a).localeCompare(fullName(b)));
    const cols = presence ? dates.length ? dates : ["", "", "", "", ""] : [];
    const body = `${subtitle ? `<p style="text-align:center;font-weight:700;margin:-1mm 0 3mm">${esc(subtitle)}</p>` : ""}
    <table class="doc-grid"><thead><tr><th style="width:8mm">N\xB0</th><th>Matricule</th><th>Nom et pr\xE9nom(s)</th>${presence ? cols.map((d) => `<th style="width:18mm">${d ? esc(fdate(d, { day: "2-digit", month: "2-digit" })) : "Date : \u2026\u2026"}</th>`).join("") : "<th>Fili\xE8re</th><th>T\xE9l\xE9phone</th><th>Statut</th>"}</tr></thead><tbody>
    ${list2.map((s, i) => `<tr><td class="c">${i + 1}</td><td>${esc(s.matricule)}</td><td><b>${esc(s.nom)}</b> ${esc(s.prenom)}</td>${presence ? cols.map(() => '<td style="height:7mm"></td>').join("") : `<td>${esc(ctx.filieres[s.filiere_id]?.sigle || ctx.filieres[s.filiere_id]?.nom || "")}</td><td>${esc(s.telephone || "")}</td><td>${esc(STATUTS_ETUDIANT[s.statut]?.label || "")}</td>`}</tr>`).join("")}
    </tbody></table><p class="small" style="margin-top:2mm">Effectif : <b>${list2.length}</b></p>
    ${presence ? '<div class="doc-signs" style="margin-top:6mm"><div><b>Le formateur</b></div><div><b>Le surveillant / chef de centre</b></div></div>' : ""}`;
    printHTML(officialPage({ settings, sites, title, body }), { title: title.charAt(0) + title.slice(1).toLowerCase(), landscape: presence && cols.length > 5 });
  }
  function officialForm({ s = null, ctx = null, settings = {}, sites = [], payments = [] }) {
    const fil = s && ctx?.filieres[s.filiere_id], ses = s && ctx?.sessions[s.session_id];
    const fees = s && fil ? studentBalance(s, payments, ctx) : null;
    const dn = s?.date_naissance ? parseDate(s.date_naissance) : null;
    const polo = s && payments.some((p) => p.student_id === s.id && p.type === "polo" && p.montant > (p.montant_rembourse || 0));
    const has = (k2) => k2 === "polo" ? polo : !!s?.dossier?.[k2];
    const piece = (x) => `<tr><td>${esc(x.label)}${x.frais ? ` (${num(settings.frais_polo || 5e3)} FCFA)` : ""}</td><td class="of-yn">OUI ${box(s && has(x.key))}</td><td class="of-yn">NON ${box(s && !has(x.key))}</td></tr>`;
    const half = Math.ceil(PIECES_DOSSIER.length / 2);
    return `<div class="od-page doc-page of-page">
    ${docHeader(settings)}
    <div class="od-band of-title">FORMULAIRE D'INSCRIPTION</div>
    <div class="of-top">
      <div class="of-card"><h5>INSCRIPTION <span>(R\xE9serv\xE9 \xE0 l'administration)</span> :</h5>
        <p>Date de l'inscription : ${line(s ? fdate(s.date_inscription, { day: "2-digit", month: "2-digit", year: "numeric" }) : "")}</p>
        <p>Motif d'inscription (formation choisie) : ${line(fil ? `${fil.nom}${s.duree_mois ? ` \u2014 ${s.duree_mois} mois` : ""}` : "")}</p>
        <p>Session de : ${line(ses?.nom?.replace(/^Session\s+(de\s+)?/i, "") || "")}</p>
        <p>Frais d'inscription : ${line(fees ? num(fees.ins) : "", "30mm")} FCFA${s?.matricule ? ` &nbsp; \xB7 &nbsp; Matricule : <b>${esc(s.matricule)}</b>` : ""}</p></div>
      <div class="of-photo">${s?.photo ? `<img src="${esc(s.photo)}" alt="">` : "PHOTO"}</div>
    </div>
    <div class="of-card"><h5>IDENTIT\xC9 :</h5>
      <p>Nom(s) : ${line(s?.nom)}</p>
      <p>Pr\xE9nom(s) : ${line(s?.prenom)}</p>
      <p>\xC2ge : ${line(s ? ageOf(s.date_naissance) : "", "12mm")} ans &nbsp; Lieu de naissance : ${line(s?.lieu_naissance, "45mm")} Date de naissance : ${line(dn ? `${String(dn.getDate()).padStart(2, "0")} / ${String(dn.getMonth() + 1).padStart(2, "0")} / ${dn.getFullYear()}` : "&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;/", "30mm")}</p>
      <p>Sexe : M ${box(s?.sexe === "M")} &nbsp; F ${box(s?.sexe === "F")} (cocher) &nbsp;&nbsp; Nationalit\xE9 : ${line(s?.nationalite)}</p>
      <p>Adresse : ${line(s?.adresse, "55mm")} Quartier : ${line(s?.quartier, "30mm")} Arr. N\xB0 ${line(s?.arrondissement, "12mm")}</p>
      <p>T\xE9l\xE9phone : +242 ${line(tel(s?.telephone), "32mm")} / ${line(tel(s?.telephone2), "32mm")} / ${line(tel(s?.telephone3), "32mm")}</p>
      <p>Niveau d'\xE9tude : ${line(s?.niveau_etude, "40mm")} Dernier dipl\xF4me obtenu : ${line(s?.dernier_diplome)}</p>
      <p>Nom du Tuteur : ${line(s?.tuteur_nom, "55mm")} Profession : ${line(s?.tuteur_profession)}</p>
      <p>T\xE9l\xE9phone du Tuteur : +242 ${line(tel(s?.tuteur_telephone))}</p></div>
    <div class="of-card"><h5>COMPOSITION DU DOSSIER DE L'\xC9TUDIANT(E) :</h5>
      <div class="of-pieces"><table>${PIECES_DOSSIER.slice(0, half).map(piece).join("")}</table><table>${PIECES_DOSSIER.slice(half).map(piece).join("")}</table></div></div>
    <div class="of-card"><h5>MODALIT\xC9 DE PAIEMENT DES FRAIS D'\xC9COLAGE :</h5>
      <p class="of-rule">Les frais d'\xE9colage sont payables <u>au plus tard</u> le <u>05 de chaque mois en esp\xE8ces</u>.<br>Aucun remboursement n'est possible apr\xE8s encaissement des frais d'inscription !!!</p></div>
    <div class="of-card of-signs"><div><u>Signature apprenant(e)</u></div><div><u>Cachet et visa du Secr\xE9tariat</u></div></div>
    ${docFooter(sites)}
  </div>`;
  }
  async function printBlankForm() {
    const { settings, sites } = await context();
    printHTML(officialForm({ settings, sites }), { title: "Formulaire d'inscription vierge" });
  }
  var longDate, civ, born, signatures, DOCS, line, box, ageOf, tel;
  var init_docs = __esm({
    "public/js/docs.js"() {
      init_store();
      init_utils();
      init_ui();
      init_qr();
      init_print();
      init_domain();
      init_catalog();
      longDate = (d) => fdate(d, { day: "2-digit", month: "long", year: "numeric" });
      civ = (s) => s.sexe === "F" ? "Mademoiselle / Madame" : "Monsieur";
      born = (s) => `n\xE9${s.sexe === "F" ? "e" : ""} le ${s.date_naissance ? longDate(s.date_naissance) : "\u2026\u2026\u2026\u2026\u2026\u2026\u2026\u2026"}${s.lieu_naissance ? " \xE0 " + esc(s.lieu_naissance) : ""}`;
      signatures = (left, right, ville) => `
  <p style="text-align:right;margin-top:8mm">Fait \xE0 ${esc(ville || "Brazzaville")}, le ${longDate(iso())}</p>
  <div class="doc-signs"><div>${left ? `<b>${esc(left)}</b>` : ""}</div><div><b>${esc(right)}</b><div class="doc-stamp">Signature et cachet</div></div></div>`;
      DOCS = {
        carte: { label: "Carte d'\xE9tudiant", icon: "fa-id-card" },
        fiche: { label: "Formulaire d'inscription (officiel)", icon: "fa-file-lines" },
        attestation: { label: "Attestation d'inscription", icon: "fa-file-signature" },
        certificat: { label: "Certificat de scolarit\xE9", icon: "fa-stamp" },
        releve: { label: "Relev\xE9 de notes", icon: "fa-list-ol" },
        finances: { label: "Situation financi\xE8re", icon: "fa-wallet" }
      };
      line = (v, min = "") => `<span class="of-line" style="${min ? `min-width:${min}` : ""}">${v ? esc(v) : "&nbsp;"}</span>`;
      box = (on) => `<span class="of-box">${on ? "\u2714" : ""}</span>`;
      ageOf = (d) => {
        const b = parseDate(d);
        if (!b) return "";
        const n = /* @__PURE__ */ new Date();
        let a = n.getFullYear() - b.getFullYear();
        if (n.getMonth() < b.getMonth() || n.getMonth() === b.getMonth() && n.getDate() < b.getDate()) a--;
        return String(a);
      };
      tel = (t) => String(t || "").replace(/^\+?242\s*/, "");
    }
  });

  // public/js/pages/inscriptions.js
  var inscriptions_exports = {};
  __export(inscriptions_exports, {
    ageOf: () => ageOf2,
    dossierState: () => dossierState,
    openStudentForm: () => openStudentForm,
    render: () => render3
  });
  async function render3(ctx) {
    if (ctx.params[0]) return renderProfile(ctx, ctx.params[0]);
    return renderList(ctx);
  }
  async function load2(app2) {
    const [sites, secteurs, filieres, sessions, students, payments] = await store.many("sites", "secteurs", "filieres", "sessions", "students", "payments");
    return { sites, secteurs, filieres, sessions, students: app2.bySite(students), allStudents: students, payments, dctx: makeCtx({ sites, secteurs, filieres, sessions }) };
  }
  async function renderList({ el, app: app2, query }) {
    const state = { tab: "tous", q: "", secteur: "", filiere: "", session: "", paiement: "", page: 1, selected: /* @__PURE__ */ new Set(), sort: "recent" };
    let data = await load2(app2);
    el.innerHTML = `
    <div class="page-head">
      <div><p class="eyebrow">G\xE9rez les inscriptions et le dossier de chaque \xE9tudiant</p><h1>Inscription</h1></div>
      <div class="page-actions">
        <button class="btn btn-ghost" id="export"><i class="fa-solid fa-file-export"></i> Exporter</button>
        <button class="btn btn-ghost" id="liste"><i class="fa-solid fa-print"></i> Listes</button>
        <button class="btn btn-ghost" id="blank-form"><i class="fa-regular fa-file-lines"></i> Formulaire vierge</button>
        ${can("inscriptions", "c") ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-user-plus"></i> Nouvelle inscription</button>' : ""}
      </div>
    </div>
    <div class="grid grid-4 kpi-grid" id="kpis" style="margin-bottom:1.25rem"></div>
    <div class="card solid">
      <div class="tabs" id="tabs"></div>
      <div class="filters mb-2">
        <div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Nom, matricule, t\xE9l\xE9phone\u2026" aria-label="Rechercher"></div>
        <select class="select" id="f-secteur" aria-label="Secteur"><option value="">Tous les secteurs</option>${options(data.secteurs.sort((a, b) => a.ordre - b.ordre), "")}</select>
        <select class="select" id="f-filiere" aria-label="Fili\xE8re"><option value="">Toutes les fili\xE8res</option></select>
        <select class="select" id="f-session" aria-label="Session"><option value="">Toutes les sessions</option>${options([...data.sessions].sort((a, b) => b.date_debut.localeCompare(a.date_debut)), "")}</select>
        <select class="select" id="f-paiement" aria-label="Paiement"><option value="">Tous paiements</option>${Object.entries(BALANCE_STATES).map(([k2, v]) => `<option value="${k2}">${v.label}</option>`).join("")}</select>
      </div>
      <div id="bulk" class="flex mb-1 hidden"></div>
      <div id="table"></div>
    </div>`;
    const fillFilieres = () => {
      const list2 = data.filieres.filter((f) => !state.secteur || f.secteur_id === state.secteur).sort((a, b) => a.nom.localeCompare(b.nom));
      el.querySelector("#f-filiere").innerHTML = `<option value="">Toutes les fili\xE8res</option>${options(list2, state.filiere)}`;
    };
    fillFilieres();
    function filtered() {
      const q = normalize(state.q);
      let rows = data.students.map((s) => ({ s, b: studentBalance(s, data.payments, data.dctx) }));
      if (state.tab !== "tous") rows = rows.filter((r) => r.s.statut === state.tab);
      if (state.secteur) rows = rows.filter((r) => data.dctx.filieres[r.s.filiere_id]?.secteur_id === state.secteur);
      if (state.filiere) rows = rows.filter((r) => r.s.filiere_id === state.filiere);
      if (state.session) rows = rows.filter((r) => r.s.session_id === state.session);
      if (state.paiement) rows = rows.filter((r) => r.b.state === state.paiement);
      if (q) rows = rows.filter((r) => normalize(`${r.s.nom} ${r.s.prenom} ${r.s.matricule} ${r.s.telephone} ${r.s.tuteur_nom}`).includes(q));
      const sorters = {
        recent: (a, b) => (b.s.date_inscription || "").localeCompare(a.s.date_inscription || ""),
        nom: (a, b) => fullName(a.s).localeCompare(fullName(b.s)),
        dette: (a, b) => b.b.arrears - a.b.arrears
      };
      return rows.sort(sorters[state.sort]);
    }
    function drawKpis() {
      const s = data.students;
      const bal = s.filter((x) => x.statut === "actif").map((x) => studentBalance(x, data.payments, data.dctx));
      const m = iso().slice(0, 7);
      el.querySelector("#kpis").innerHTML = [
        ["\xC9tudiants inscrits", num(s.length), "fa-users", "primary", `${s.filter((x) => x.sexe === "F").length} filles \xB7 ${s.filter((x) => x.sexe === "M").length} gar\xE7ons`],
        ["Actifs", num(s.filter((x) => x.statut === "actif").length), "fa-user-check", "success", "en formation"],
        ["Inscrits ce mois", num(s.filter((x) => (x.date_inscription || "").startsWith(m)).length), "fa-calendar-plus", "accent", MONTHS[(/* @__PURE__ */ new Date()).getMonth()]],
        ["Impay\xE9s (actifs)", fcfa(bal.reduce((a, b) => a + b.arrears, 0)), "fa-triangle-exclamation", "danger", `${bal.filter((b) => b.state === "retard").length} en retard`]
      ].map(([l, v, i, t, f]) => `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${l}</span><span class="kpi-icon tone-${t}"><i class="fa-solid ${i}"></i></span></div><div class="kpi-value" style="font-size:1.5rem">${v}</div><div class="kpi-foot">${esc(f)}</div></div>`).join("");
    }
    function drawTabs() {
      const counts = { tous: data.students.length };
      for (const k2 of Object.keys(STATUTS_ETUDIANT)) counts[k2] = data.students.filter((s) => s.statut === k2).length;
      el.querySelector("#tabs").innerHTML = [["tous", "Tous"], ...Object.entries(STATUTS_ETUDIANT).map(([k2, v]) => [k2, v.label])].map(([k2, l]) => `<button data-tab="${k2}" class="${state.tab === k2 ? "active" : ""}">${l} <span class="tag">${counts[k2]}</span></button>`).join("");
    }
    function drawTable() {
      const rows = filtered();
      const p = paginate(rows, state.page, innerWidth > 1900 ? 25 : 15);
      state.page = p.page;
      const sel = state.selected;
      el.querySelector("#table").innerHTML = rows.length ? `
      <div class="flex between mb-1 small muted"><span>${rows.length} \xE9tudiant(s)</span>
        <label class="flex" style="gap:.4rem">Trier :<select class="select" id="sort" style="width:auto;min-height:2.2rem;padding:.3rem 2.2rem .3rem .8rem;border-radius:999px">
          <option value="recent" ${state.sort === "recent" ? "selected" : ""}>Plus r\xE9cents</option><option value="nom" ${state.sort === "nom" ? "selected" : ""}>Nom A\u2192Z</option><option value="dette" ${state.sort === "dette" ? "selected" : ""}>Impay\xE9s \u2193</option></select></label></div>
      <div class="table-wrap"><table class="table responsive">
        <thead><tr><th style="width:2rem"><input type="checkbox" id="all" aria-label="Tout s\xE9lectionner" ${p.rows.every((r) => sel.has(r.s.id)) ? "checked" : ""}></th>
          <th>\xC9tudiant</th><th>Fili\xE8re</th>${!app2.site && isSuper() ? "<th>Site</th>" : ""}<th>Session</th><th>Scolarit\xE9</th><th>Paiement</th><th>Statut</th><th></th></tr></thead>
        <tbody>${p.rows.map(({ s, b }) => {
        const fil = data.dctx.filieres[s.filiere_id];
        const sec = fil && data.dctx.secteurs[fil.secteur_id];
        const st = STATUTS_ETUDIANT[s.statut] || STATUTS_ETUDIANT.actif;
        const bs = BALANCE_STATES[b.state];
        return `<tr class="${sel.has(s.id) ? "selected" : ""}" data-id="${s.id}">
            <td data-label="S\xE9lection"><input type="checkbox" data-sel="${s.id}" ${sel.has(s.id) ? "checked" : ""} aria-label="S\xE9lectionner"></td>
            <td class="cell-main"><a class="person" href="#/inscription/${s.id}">${avatar(fullName(s), s.photo)}<span><b>${esc(fullName(s))}</b><span>${esc(s.matricule)} \xB7 ${esc(s.telephone || "")}</span></span></a></td>
            <td data-label="Fili\xE8re"><div class="truncate" style="max-width:15rem">${esc(fil?.nom || "\u2014")}</div><span class="tiny" style="color:${sec?.couleur}">${esc(sec?.nom.replace("Secteur ", "") || "")} \xB7 ${s.duree_mois} mois</span></td>
            ${!app2.site && isSuper() ? `<td data-label="Site" class="nowrap">${esc(app2.siteName(s.site_id))}</td>` : ""}
            <td data-label="Session" class="nowrap small">${esc(data.dctx.sessions[s.session_id]?.nom.replace("Session ", "") || "\u2014")}</td>
            <td data-label="Scolarit\xE9" style="min-width:8rem"><div class="small"><b>${num(b.paid)}</b> / ${num(b.total)}</div><div class="progress mt-1"><span style="width:${Math.min(100, b.paid / (b.total || 1) * 100)}%;background:${bs.color}"></span></div></td>
            <td data-label="Paiement">${badge(bs.label, bs.tone)}${b.arrears > 0 ? `<div class="tiny c-danger mt-1">${num(b.arrears)} dus</div>` : ""}</td>
            <td data-label="Statut">${badge(st.label, st.tone)}</td>
            <td><div class="actions">
              <a class="icon-btn sm" href="#/inscription/${s.id}" title="Voir le dossier" aria-label="Voir"><i class="fa-regular fa-eye"></i></a>
              ${can("inscriptions", "u") ? `<button class="icon-btn sm" data-edit="${s.id}" title="Modifier" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ""}
              ${can("inscriptions", "d") ? `<button class="icon-btn sm" data-del="${s.id}" title="Supprimer" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}
            </div></td></tr>`;
      }).join("")}</tbody></table></div>${pager(p)}` : empty("Aucun \xE9tudiant ne correspond \xE0 ces crit\xE8res", "fa-user-slash", can("inscriptions", "c") ? '<button class="btn btn-primary" data-add>Inscrire un \xE9tudiant</button>' : "");
      drawBulk();
    }
    function drawBulk() {
      const n = state.selected.size;
      const b = el.querySelector("#bulk");
      b.classList.toggle("hidden", !n);
      b.innerHTML = n ? `<span class="badge tone-accent plain">${n} s\xE9lectionn\xE9(s)</span>
      <button class="btn btn-sm btn-ghost" data-bulk="export"><i class="fa-solid fa-file-csv"></i> Exporter la s\xE9lection</button>
      ${can("inscriptions", "u") ? '<button class="btn btn-sm btn-ghost" data-bulk="status"><i class="fa-solid fa-arrows-rotate"></i> Changer le statut</button>' : ""}
      <button class="btn btn-sm btn-ghost" data-bulk="clear">D\xE9s\xE9lectionner</button>` : "";
    }
    const redraw = () => {
      drawKpis();
      drawTabs();
      drawTable();
    };
    redraw();
    el.querySelector("#q").addEventListener("input", debounce((e) => {
      state.q = e.target.value;
      state.page = 1;
      drawTable();
    }, 200));
    el.querySelector("#f-secteur").onchange = (e) => {
      state.secteur = e.target.value;
      state.filiere = "";
      fillFilieres();
      state.page = 1;
      drawTable();
    };
    el.querySelector("#f-filiere").onchange = (e) => {
      state.filiere = e.target.value;
      state.page = 1;
      drawTable();
    };
    el.querySelector("#f-session").onchange = (e) => {
      state.session = e.target.value;
      state.page = 1;
      drawTable();
    };
    el.querySelector("#f-paiement").onchange = (e) => {
      state.paiement = e.target.value;
      state.page = 1;
      drawTable();
    };
    el.querySelector("#add")?.addEventListener("click", () => openStudentForm(null, data, app2, async () => {
      data = await load2(app2);
      redraw();
    }));
    el.querySelector("#export").onclick = () => exportCSV(filtered().map((r) => r.s), data);
    el.querySelector("#liste").onclick = (e) => {
      const rows = filtered().map((r) => r.s);
      if (!rows.length) return toast("Aucun \xE9tudiant dans la s\xE9lection", "info");
      const parts = [state.filiere && data.dctx.filieres[state.filiere]?.nom, state.session && data.dctx.sessions[state.session]?.nom, app2.site && app2.siteName(app2.site)].filter(Boolean);
      const sub = parts.join(" \xB7 ") || "Tous les \xE9tudiants affich\xE9s";
      const dd = dropdown(e.currentTarget, `<button data-l="classe"><i class="fa-solid fa-list"></i> Liste de classe (${rows.length})</button><button data-l="presence"><i class="fa-solid fa-signature"></i> Feuille de pr\xE9sence</button>`);
      dd.addEventListener("click", (ev) => {
        const l = ev.target.closest("[data-l]")?.dataset.l;
        if (!l) return;
        classListDocument(rows, l === "classe" ? { title: "LISTE DE CLASSE", subtitle: sub } : { title: "FEUILLE DE PR\xC9SENCE", subtitle: sub, presence: true });
      });
    };
    el.addEventListener("click", async (e) => {
      const t = e.target;
      if (t.closest("[data-tab]")) {
        state.tab = t.closest("[data-tab]").dataset.tab;
        state.page = 1;
        drawTabs();
        drawTable();
      }
      if (t.closest("[data-page]")) {
        state.page = Number(t.closest("[data-page]").dataset.page);
        drawTable();
      }
      if (t.closest("[data-add]")) el.querySelector("#add")?.click();
      const ed = t.closest("[data-edit]");
      if (ed) openStudentForm(data.students.find((s) => s.id === ed.dataset.edit), data, app2, async () => {
        data = await load2(app2);
        redraw();
      });
      const del = t.closest("[data-del]");
      if (del) {
        const s = data.students.find((x) => x.id === del.dataset.del);
        if (await deleteStudent(s)) {
          data = await load2(app2);
          state.selected.delete(s.id);
          redraw();
        }
      }
      const bulk = t.closest("[data-bulk]")?.dataset.bulk;
      if (bulk === "clear") {
        state.selected.clear();
        drawTable();
      }
      if (bulk === "export") exportCSV(data.students.filter((s) => state.selected.has(s.id)), data);
      if (bulk === "status") {
        const dd = dropdown(t.closest("[data-bulk]"), Object.entries(STATUTS_ETUDIANT).map(([k2, v]) => `<button data-st="${k2}">${badge(v.label, v.tone)}</button>`).join(""), { align: "left" });
        dd.addEventListener("click", async (ev) => {
          const st = ev.target.closest("[data-st]")?.dataset.st;
          if (!st) return;
          for (const id of state.selected) await store.update("students", id, { statut: st });
          toast(`${state.selected.size} \xE9tudiant(s) mis \xE0 jour`);
          state.selected.clear();
          data = await load2(app2);
          redraw();
        });
      }
    });
    el.addEventListener("change", (e) => {
      if (e.target.id === "sort") {
        state.sort = e.target.value;
        drawTable();
      }
      if (e.target.id === "all") {
        el.querySelectorAll("[data-sel]").forEach((c) => e.target.checked ? state.selected.add(c.dataset.sel) : state.selected.delete(c.dataset.sel));
        drawTable();
      }
      if (e.target.dataset.sel) {
        e.target.checked ? state.selected.add(e.target.dataset.sel) : state.selected.delete(e.target.dataset.sel);
        e.target.closest("tr").classList.toggle("selected", e.target.checked);
        drawBulk();
      }
    });
    el.querySelector("#blank-form").onclick = async () => (await Promise.resolve().then(() => (init_docs(), docs_exports))).printBlankForm();
    if (query.nouveau && can("inscriptions", "c")) {
      history.replaceState(null, "", "#/inscription");
      el.querySelector("#add").click();
    }
  }
  function exportCSV(rows, data) {
    downloadCSV(`etudiants-ctech-${iso()}.csv`, rows, [
      { label: "Matricule", value: "matricule" },
      { label: "Nom", value: "nom" },
      { label: "Pr\xE9nom", value: "prenom" },
      { label: "Sexe", value: "sexe" },
      { label: "Date de naissance", value: "date_naissance" },
      { label: "Lieu de naissance", value: "lieu_naissance" },
      { label: "Nationalit\xE9", value: "nationalite" },
      { label: "T\xE9l\xE9phone", value: "telephone" },
      { label: "T\xE9l\xE9phone 2", value: "telephone2" },
      { label: "T\xE9l\xE9phone 3", value: "telephone3" },
      { label: "Email", value: "email" },
      { label: "Adresse", value: "adresse" },
      { label: "Quartier", value: "quartier" },
      { label: "Arrondissement", value: "arrondissement" },
      { label: "Niveau d'\xE9tude", value: "niveau_etude" },
      { label: "Dernier dipl\xF4me obtenu", value: "dernier_diplome" },
      { label: "Site", value: (s) => data.dctx.sites[s.site_id]?.nom },
      { label: "Fili\xE8re", value: (s) => data.dctx.filieres[s.filiere_id]?.nom },
      { label: "Session", value: (s) => data.dctx.sessions[s.session_id]?.nom },
      { label: "Dur\xE9e (mois)", value: "duree_mois" },
      { label: "Date inscription", value: "date_inscription" },
      { label: "Statut", value: (s) => STATUTS_ETUDIANT[s.statut]?.label },
      { label: "Pay\xE9", value: (s) => studentBalance(s, data.payments, data.dctx).paid },
      { label: "Reste \xE0 payer", value: (s) => studentBalance(s, data.payments, data.dctx).remaining },
      { label: "Tuteur", value: "tuteur_nom" },
      { label: "Profession du tuteur", value: "tuteur_profession" },
      { label: "T\xE9l. tuteur", value: "tuteur_telephone" }
    ]);
    toast(`${rows.length} \xE9tudiant(s) export\xE9(s)`);
  }
  async function deleteStudent(s) {
    const locked = (await store.all("payments")).filter((p) => p.student_id === s.id && lockInfo(p).locked);
    if (locked.length) {
      toast(`Suppression impossible : ${locked.length} paiement(s) de cet \xE9tudiant sont verrouill\xE9s (enregistr\xE9s il y a plus de 6 h). Passez plut\xF4t son statut \xE0 \xAB Abandon \xBB.`, "error", 7e3);
      return false;
    }
    const ok = await confirmDialog({ title: "Supprimer cet \xE9tudiant ?", message: `Le dossier de <b>${esc(fullName(s))}</b> (${esc(s.matricule)}), ses paiements et ses notes seront d\xE9finitivement supprim\xE9s.<br>Cette action est irr\xE9versible.`, confirmLabel: "Supprimer" });
    if (!ok) return false;
    try {
      await store.removeWhere("grades", "student_id", s.id);
      await store.removeWhere("payments", "student_id", s.id);
      await store.removeWhere("diplomas", "student_id", s.id);
      await store.remove("students", s.id, `\xC9tudiant ${fullName(s)}`, s.site_id);
      toast("\xC9tudiant supprim\xE9");
      return true;
    } catch (e) {
      toast(e.message, "error");
      return false;
    }
  }
  function openStudentForm(student, data, app2, onDone) {
    const isNew = !student;
    const u = me();
    const s = student || { statut: "actif", date_inscription: iso(), site_id: app2.site || u.site_id || data.sites[0]?.id, sexe: "F" };
    const curFil = data.dctx.filieres[s.filiere_id];
    const secId = curFil?.secteur_id || "";
    const sessions = [...data.sessions].filter((x) => x.statut !== "cloturee" || x.id === s.session_id).sort((a, b) => b.date_debut.localeCompare(a.date_debut));
    const defaultSession = s.session_id || sessions.find((x) => x.statut === "en_cours")?.id || sessions[0]?.id;
    const sites = isSuper() ? data.sites.filter((x) => x.actif !== false) : data.sites.filter((x) => x.id === u.site_id);
    let photo = s.photo || null;
    formModal({
      title: isNew ? '<i class="fa-solid fa-user-plus c-primary"></i> Nouvelle inscription' : `<i class="fa-solid fa-pen c-primary"></i> Modifier \u2014 ${esc(fullName(s))}`,
      size: "lg",
      submitLabel: isNew ? "Inscrire l'\xE9tudiant" : "Enregistrer",
      body: `<div class="stack">
      <div class="form-section"><h4>Identit\xE9</h4>
        <div class="photo-drop mb-2"><span id="ph">${avatar(fullName(s) || "?", photo, "lg")}</span>
          <div><label class="btn btn-sm btn-soft" style="cursor:pointer"><i class="fa-solid fa-camera"></i> ${photo ? "Changer la photo" : "Ajouter une photo"}<input type="file" accept="image/*" capture="user" id="photo" hidden></label>
          <button type="button" class="btn btn-sm btn-ghost ${photo ? "" : "hidden"}" id="rm-photo">Retirer</button><p class="hint tiny muted mt-1">JPG/PNG, recadr\xE9e automatiquement.</p></div></div>
        <div class="form-grid">
          <div class="field"><label>Nom *</label><input class="input" name="nom" required value="${esc(s.nom || "")}" style="text-transform:uppercase"></div>
          <div class="field"><label>Pr\xE9nom(s) *</label><input class="input" name="prenom" required value="${esc(s.prenom || "")}"></div>
          <div class="field"><label>Sexe *</label><select class="select" name="sexe" required><option value="F" ${s.sexe === "F" ? "selected" : ""}>F\xE9minin</option><option value="M" ${s.sexe === "M" ? "selected" : ""}>Masculin</option></select></div>
          <div class="field"><label>Nationalit\xE9</label><input class="input" name="nationalite" value="${esc(s.nationalite ?? "Congolaise")}" list="nat-list"><datalist id="nat-list">${["Congolaise", "Congolaise (RDC)", "Gabonaise", "Camerounaise", "Centrafricaine", "Angolaise", "Tchadienne", "Ivoirienne", "S\xE9n\xE9galaise", "Malienne"].map((n) => `<option value="${n}">`).join("")}</datalist></div>
          <div class="field"><label>Date de naissance</label><input class="input" type="date" name="date_naissance" id="dn" value="${esc(s.date_naissance || "")}" max="${iso()}"><span class="hint" id="age"></span></div>
          <div class="field"><label>Lieu de naissance</label><input class="input" name="lieu_naissance" value="${esc(s.lieu_naissance || "")}"></div>
          <div class="field"><label>Niveau d'\xE9tude</label><select class="select" name="niveau_etude">${["", "CEPE", "BEPC", "BAC", "BAC+2", "Licence", "Master", "Autre"].map((n) => `<option ${s.niveau_etude === n ? "selected" : ""} value="${n}">${n || "\u2014"}</option>`).join("")}</select></div>
          <div class="field"><label>Dernier dipl\xF4me obtenu</label><input class="input" name="dernier_diplome" value="${esc(s.dernier_diplome || "")}" placeholder="Ex. BAC s\xE9rie G2" list="dip-list"><datalist id="dip-list">${["CEPE", "BEPC", "BAC s\xE9rie A", "BAC s\xE9rie C", "BAC s\xE9rie D", "BAC s\xE9rie G1", "BAC s\xE9rie G2", "BAC s\xE9rie G3", "BET", "BTS", "Licence", "Master"].map((n) => `<option value="${n}">`).join("")}</datalist></div>
        </div></div>
      <div class="form-section"><h4>Coordonn\xE9es</h4><div class="form-grid">
          <div class="field"><label>T\xE9l\xE9phone *</label><input class="input" type="tel" name="telephone" required value="${esc(s.telephone || "+242 ")}"></div>
          <div class="field"><label>T\xE9l\xE9phone 2</label><input class="input" type="tel" name="telephone2" value="${esc(s.telephone2 || "")}" placeholder="+242 \u2026"></div>
          <div class="field"><label>T\xE9l\xE9phone 3</label><input class="input" type="tel" name="telephone3" value="${esc(s.telephone3 || "")}" placeholder="+242 \u2026"></div>
          <div class="field"><label>Email</label><input class="input" type="email" name="email" value="${esc(s.email || "")}"></div>
          <div class="field full"><label>Adresse (n\xB0, rue)</label><input class="input" name="adresse" value="${esc(s.adresse || "")}"></div>
          <div class="field"><label>Quartier</label><input class="input" name="quartier" value="${esc(s.quartier || "")}"></div>
          <div class="field"><label>Arrondissement N\xB0</label><input class="input" name="arrondissement" value="${esc(s.arrondissement || "")}" placeholder="Ex. 3 (Poto-Poto)"></div>
          <div class="field"><label>Nom du tuteur</label><input class="input" name="tuteur_nom" value="${esc(s.tuteur_nom || "")}"></div>
          <div class="field"><label>Profession du tuteur</label><input class="input" name="tuteur_profession" value="${esc(s.tuteur_profession || "")}"></div>
          <div class="field"><label>T\xE9l\xE9phone du tuteur</label><input class="input" type="tel" name="tuteur_telephone" value="${esc(s.tuteur_telephone || "")}" placeholder="+242 \u2026"></div>
      </div></div>
      <div class="form-section"><h4>Formation</h4><div class="form-grid">
          <div class="field"><label>Site *</label><select class="select" name="site_id" required ${sites.length === 1 ? "disabled" : ""}>${options(sites, s.site_id, { label: (x) => `${x.nom} \u2014 ${x.ville}` })}</select></div>
          <div class="field"><label>Session *</label><select class="select" name="session_id" required>${options(sessions, defaultSession)}</select></div>
          <div class="field"><label>Secteur *</label><select class="select" id="secteur" required><option value="">Choisir\u2026</option>${options([...data.secteurs].sort((a, b) => a.ordre - b.ordre), secId)}</select></div>
          <div class="field"><label>Fili\xE8re *</label><select class="select" name="filiere_id" id="filiere" required></select></div>
          <div class="field"><label>Dur\xE9e</label><select class="select" name="duree_mois" id="duree"><option value="6">6 mois \u2014 CQP</option><option value="10">10 mois \u2014 DQP</option></select></div>
          <div class="field"><label>Date d'inscription *</label><input class="input" type="date" name="date_inscription" required value="${esc(s.date_inscription || iso())}"></div>
          <div class="field"><label>Statut</label><select class="select" name="statut">${Object.entries(STATUTS_ETUDIANT).map(([k2, v]) => `<option value="${k2}" ${s.statut === k2 ? "selected" : ""}>${v.label}</option>`).join("")}</select></div>
          <div class="field"><label>Observations</label><input class="input" name="observations" value="${esc(s.observations || "")}"></div>
          <div class="full" id="fees"></div>
      </div></div>
      <div class="form-section"><h4><i class="fa-solid fa-folder-open c-primary"></i> Composition du dossier d'inscription <span class="tag" id="dossier-count"></span></h4>
        <div class="dossier-grid">${PIECES_DOSSIER.filter((x) => !x.frais).map((x) => `<label class="dossier-item"><input type="checkbox" data-piece="${x.key}" ${s.dossier?.[x.key] ? "checked" : ""}><i class="fa-solid ${x.icon}"></i><span>${esc(x.label)}</span></label>`).join("")}
          <div class="dossier-item ${poloPaid(s, data) ? "ok" : ""}" id="polo-state"><i class="fa-solid fa-shirt"></i><span>Polo C-Tech (<b class="polo-amt">5 000</b> FCFA) \u2014 ${poloPaid(s, data) ? '<b class="c-success">pay\xE9s</b>' : isNew && can("encaissements", "c") ? "\xE0 encaisser ci-dessous" : '<b class="c-danger">non pay\xE9s</b> (Encaissements \u2192 type \xAB Frais de polo \xBB)'}</span></div></div>
        <div class="flex mt-1" style="gap:.5rem"><button type="button" class="btn btn-sm btn-ghost" id="all-pieces"><i class="fa-solid fa-check-double"></i> Tout est fourni</button></div></div>
      ${isNew && can("encaissements", "c") ? `<div class="form-section"><h4>Encaissement des frais</h4>
        <div class="flex flex-wrap"><label class="switch"><input type="checkbox" id="pay-now" checked><span></span></label><label for="pay-now" class="small bold">Encaisser maintenant</label>
        <select class="select" id="pay-mode" style="width:auto">${Object.entries(MODES_PAIEMENT).map(([k2, v]) => `<option value="${k2}">${v.label}</option>`).join("")}</select>
        <label class="flex small"><input type="checkbox" id="pay-month1"> + 1\u02B3\u1D49 mensualit\xE9</label>
        <label class="flex small"><input type="checkbox" id="pay-polo" checked> + Polo C-Tech (<span class="polo-amt">5 000</span> FCFA)</label></div></div>` : ""}
    </div>`,
      onMount(form2) {
        const secSel = form2.querySelector("#secteur"), filSel = form2.querySelector("#filiere"), dur = form2.querySelector("#duree");
        const fill = () => {
          const list2 = data.filieres.filter((f) => f.secteur_id === secSel.value && (f.actif !== false || f.id === s.filiere_id)).sort((a, b) => a.nom.localeCompare(b.nom));
          filSel.innerHTML = `<option value="">Choisir\u2026</option>${options(list2, s.filiere_id)}`;
          updateFees();
        };
        const updateFees = () => {
          const fil = data.dctx.filieres[filSel.value];
          if (fil && (!s.duree_mois || filSel.value !== s.filiere_id)) dur.value = String(fil.duree_mois);
          else if (s.duree_mois) dur.value = String(s.duree_mois);
          const f = fil ? studentFees({ filiere_id: fil.id, duree_mois: Number(dur.value) }, data.dctx) : null;
          form2.querySelector("#fees").innerHTML = f ? `<div class="price-row">
          <div class="price-pill"><span>Inscription</span><b>${fcfa(f.ins)}</b></div><div class="price-pill"><span>Mensualit\xE9</span><b>${fcfa(f.men)}</b></div>
          <div class="price-pill" style="border-color:var(--primary)"><span>Co\xFBt total (${f.duree} mois)</span><b class="c-primary">${fcfa(f.total)}</b></div></div>` : "";
        };
        secSel.onchange = fill;
        filSel.onchange = updateFees;
        dur.onchange = () => {
          s.duree_mois = Number(dur.value);
          updateFees();
        };
        fill();
        form2.querySelector("#photo").onchange = async (e) => {
          const file = e.target.files[0];
          if (!file) return;
          photo = await readFileAsDataURL(file, 400);
          form2.querySelector("#ph").innerHTML = avatar("", photo, "lg");
          form2.querySelector("#rm-photo").classList.remove("hidden");
        };
        form2.querySelector("#rm-photo").onclick = () => {
          photo = null;
          form2.querySelector("#ph").innerHTML = avatar(form2.nom.value + " " + form2.prenom.value, null, "lg");
        };
        const count = () => {
          const n = form2.querySelectorAll("[data-piece]:checked").length + (poloPaid(s, data) || form2.querySelector("#pay-polo")?.checked ? 1 : 0);
          form2.querySelector("#dossier-count").textContent = `${n} / ${PIECES_DOSSIER.length}`;
        };
        form2.querySelectorAll("[data-piece], #pay-polo").forEach((c) => c.addEventListener("change", count));
        form2.querySelector("#all-pieces").onclick = () => {
          form2.querySelectorAll("[data-piece]").forEach((c) => {
            c.checked = true;
          });
          count();
        };
        count();
        const ageF = () => {
          const d = form2.querySelector("#dn").value;
          form2.querySelector("#age").textContent = d ? `\xC2ge : ${ageOf2(d)} ans` : "";
        };
        form2.querySelector("#dn").addEventListener("change", ageF);
        ageF();
        store.settings().then((st) => form2.querySelectorAll(".polo-amt").forEach((x) => {
          x.textContent = num(st.frais_polo || 5e3);
        }));
      },
      async onSubmit(form2) {
        const v = formData(form2);
        if (sites.length === 1) v.site_id = sites[0].id;
        v.nom = v.nom.toUpperCase();
        v.duree_mois = Number(v.duree_mois);
        const site = data.dctx.sites[v.site_id];
        if (isNew) {
          v.matricule = nextMatricule(site, data.allStudents, parseDate(v.date_inscription));
          if (data.allStudents.some((x) => normalize(fullName(x)) === normalize(`${v.nom} ${v.prenom}`) && x.telephone === v.telephone))
            throw new Error("Un \xE9tudiant avec ce nom et ce t\xE9l\xE9phone existe d\xE9j\xE0.");
        }
        v.dossier = { ...s.dossier || {} };
        form2.querySelectorAll("[data-piece]").forEach((c) => {
          v.dossier[c.dataset.piece] = c.checked;
        });
        if (photo && photo.startsWith("data:")) v.photo = await store.uploadPhoto(`etudiants/${v.matricule || s.matricule}.jpg`, photo);
        else v.photo = photo;
        let saved;
        if (isNew) {
          saved = await store.insert("students", v, `Inscription ${v.nom} ${v.prenom}`);
          const payNow = form2.querySelector("#pay-now")?.checked;
          if (payNow) {
            const f = studentFees(saved, data.dctx);
            const mode = form2.querySelector("#pay-mode").value;
            const pays = [{ type: "inscription", montant: f.ins, mois_index: null }];
            if (form2.querySelector("#pay-month1").checked) pays.push({ type: "mensualite", montant: f.men, mois_index: 1 });
            if (form2.querySelector("#pay-polo").checked) pays.push({ type: "polo", montant: (await store.settings()).frais_polo || 5e3, mois_index: null });
            const all = await store.all("payments");
            let n = 0;
            const created = [];
            for (const p of pays) {
              const recu = nextNumber([...all, ...created], "recu_no", "R");
              created.push(await store.insert("payments", { ...p, recu_no: recu, student_id: saved.id, site_id: saved.site_id, mode, date_paiement: iso(), encaisse_par: me().nom_complet }, `Encaissement ${p.type} ${saved.nom}`));
              n++;
            }
            toast(`Inscription enregistr\xE9e \xB7 ${n} encaissement(s)`);
            const sites2 = await store.all("sites");
            printPrompt(saved, created, data, sites2);
          } else toast("Inscription enregistr\xE9e");
        } else {
          saved = await store.update("students", s.id, v, `Dossier ${v.nom} ${v.prenom}`);
          toast("Dossier mis \xE0 jour");
        }
        await onDone?.(saved);
      }
    });
  }
  async function printPrompt(st, payments, data, sites) {
    const ok = await confirmDialog({ title: "Imprimer les re\xE7us ?", message: `Matricule attribu\xE9 : <b>${esc(st.matricule)}</b><br>Code d'acc\xE8s \xE0 l'espace \xE9tudiant : <b>${esc(st.code_acces || "\u2014")}</b>`, confirmLabel: "Imprimer", cancelLabel: "Plus tard", tone: "success", icon: "fa-print" });
    if (ok) printHTML((await Promise.all(payments.map((p) => receiptHTML(p, st, data.dctx, payments)))).join('<div style="page-break-after:always"></div>'));
    if (await confirmDialog({ title: "Imprimer le formulaire d'inscription ?", message: "Formulaire officiel pr\xE9-rempli, \xE0 faire signer par l'apprenant(e).", confirmLabel: "Imprimer", cancelLabel: "Plus tard", tone: "primary", icon: "fa-file-lines" })) studentDocument("fiche", st);
  }
  function ageOf2(d, ref = /* @__PURE__ */ new Date()) {
    const b = parseDate(d);
    if (!b) return null;
    let a = ref.getFullYear() - b.getFullYear();
    if (ref.getMonth() < b.getMonth() || ref.getMonth() === b.getMonth() && ref.getDate() < b.getDate()) a--;
    return a;
  }
  function poloPaid(s, data) {
    return !!s?.id && (data.payments || []).some((p) => p.student_id === s.id && p.type === "polo" && p.montant - (p.montant_rembourse || 0) > 0);
  }
  function dossierState(s, payments = []) {
    const polo = payments.some((p) => p.student_id === s.id && p.type === "polo" && p.montant - (p.montant_rembourse || 0) > 0);
    const items = PIECES_DOSSIER.map((x) => ({ ...x, ok: x.frais ? polo : !!s.dossier?.[x.key] }));
    return { items, n: items.filter((x) => x.ok).length, total: items.length, complet: items.every((x) => x.ok) };
  }
  async function renderProfile({ el, app: app2, query }, id) {
    let data = await load2(app2);
    const [evaluations, grades, settings] = await Promise.all([store.all("evaluations"), store.all("grades"), store.settings()]);
    const s = data.allStudents.find((x) => x.id === id);
    if (!s || app2.site && s.site_id !== app2.site && false) {
      el.innerHTML = `<div class="card">${empty("\xC9tudiant introuvable ou acc\xE8s non autoris\xE9", "fa-user-slash", '<a class="btn btn-primary" href="#/inscription">Retour \xE0 la liste</a>')}</div>`;
      return;
    }
    const b = studentBalance(s, data.payments, data.dctx);
    const fil = data.dctx.filieres[s.filiere_id];
    const sec = fil && data.dctx.secteurs[fil.secteur_id];
    const ses = data.dctx.sessions[s.session_id];
    const site = data.dctx.sites[s.site_id];
    const st = STATUTS_ETUDIANT[s.statut];
    const bs = BALANCE_STATES[b.state];
    const evById = Object.fromEntries(evaluations.map((e) => [e.id, e]));
    const myGrades = grades.filter((g) => g.student_id === s.id).map((g) => ({ ...g, e: evById[g.evaluation_id] })).filter((g) => g.e).sort((a, c) => a.e.date.localeCompare(c.e.date));
    const avg = studentAverage(s.id, grades, evById);
    let tab = query.tab || "paiements";
    const start = parseDate(ses?.date_debut || s.date_inscription);
    const paidMonths = /* @__PURE__ */ new Map();
    b.payments.filter((p) => p.type === "mensualite").forEach((p) => paidMonths.set(p.mois_index, (paidMonths.get(p.mois_index) || 0) + p.montant));
    let pool = b.paid - b.ins;
    const schedule = Array.from({ length: b.duree }, (_, i) => {
      const m = addMonths(start, i);
      const covered = Math.max(0, Math.min(b.men, pool));
      pool -= b.men;
      const due = i < b.monthsDue;
      return { n: i + 1, label: `${MONTHS[m.getMonth()]} ${m.getFullYear()}`, covered, state: covered >= b.men ? "paye" : covered > 0 ? "partiel" : due ? "du" : "avenir" };
    });
    const schedState = { paye: ["Pay\xE9", "success"], partiel: ["Partiel", "warning"], du: ["Impay\xE9", "danger"], avenir: ["\xC0 venir", "primary"] };
    el.innerHTML = `
    <div class="page-head"><div><p class="eyebrow"><a href="#/inscription"><i class="fa-solid fa-arrow-left"></i> Inscription</a> / Dossier \xE9tudiant</p><h1>${esc(fullName(s))}</h1></div>
      <div class="page-actions">
        <button class="btn btn-ghost" id="card"><i class="fa-regular fa-id-card"></i> Carte \xE9tudiant</button>
        <button class="btn btn-ghost" id="docs"><i class="fa-solid fa-print"></i> Documents <i class="fa-solid fa-chevron-down small"></i></button>
        ${can("inscriptions", "u") ? '<button class="btn btn-ghost" id="edit"><i class="fa-solid fa-pen"></i> Modifier</button>' : ""}
        ${can("encaissements", "c") && b.remaining > 0 ? '<button class="btn btn-primary" id="pay"><i class="fa-solid fa-circle-arrow-down"></i> Encaisser</button>' : ""}
      </div></div>
    <div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,2fr)" id="pgrid">
      <div class="stack">
        <div class="card">
          <div class="profile-head">${avatar(fullName(s), s.photo, "lg")}<div class="grow"><h2>${esc(fullName(s))}</h2><p class="muted small">${esc(s.matricule)}</p>
            <div class="flex flex-wrap mt-1" style="gap:.4rem">${badge(st.label, st.tone)} ${badge(bs.label, bs.tone)}</div></div></div>
          <div class="info-grid mt-3">
            <div><span>Fili\xE8re</span><b>${esc(fil?.nom || "\u2014")}</b></div><div><span>Secteur</span><b style="color:${sec?.couleur}">${esc(sec?.nom || "\u2014")}</b></div>
            <div><span>Site</span><b>${esc(site?.nom || "")} \xB7 ${esc(site?.ville || "")}</b></div><div><span>Session</span><b>${esc(ses?.nom || "\u2014")}</b></div>
            <div><span>Dur\xE9e</span><b>${s.duree_mois} mois (${s.duree_mois >= 10 ? "DQP" : "CQP"})</b></div><div><span>Inscrit le</span><b>${fdate(s.date_inscription)}</b></div>
            <div><span>T\xE9l\xE9phone</span><b><a href="tel:${esc(s.telephone)}">${esc(s.telephone || "\u2014")}</a></b></div><div><span>Email</span><b>${esc(s.email || "\u2014")}</b></div>
            <div><span>N\xE9(e) le</span><b>${fdate(s.date_naissance)} ${s.lieu_naissance ? "\xE0 " + esc(s.lieu_naissance) : ""}</b></div><div><span>Niveau</span><b>${esc(s.niveau_etude || "\u2014")}</b></div>
            <div><span>Adresse</span><b>${esc(s.adresse || "\u2014")}</b></div><div><span>Tuteur</span><b>${esc(s.tuteur_nom || "\u2014")}<br><span class="small muted">${esc(s.tuteur_telephone || "")}</span></b></div>
          </div>
          ${s.observations ? `<p class="small mt-2 muted"><i class="fa-regular fa-note-sticky"></i> ${esc(s.observations)}</p>` : ""}
          ${s.telephone ? `<a class="btn btn-soft btn-block mt-2" target="_blank" rel="noopener" href="https://wa.me/${s.telephone.replace(/\D/g, "")}?text=${encodeURIComponent(`Bonjour ${s.prenom}, ici l'Institut C-Tech.` + (b.arrears > 0 ? ` Nous vous rappelons qu'un montant de ${num(b.arrears)} FCFA reste d\xFB sur votre scolarit\xE9.` : ""))}"><i class="fa-brands fa-whatsapp"></i> Contacter sur WhatsApp</a>` : ""}
        </div>
        <div class="card"><div class="card-head"><h3>Scolarit\xE9</h3><span class="small muted">${Math.round(b.paid / (b.total || 1) * 100)}%</span></div>
          <div class="progress lg striped"><span style="width:${Math.min(100, b.paid / (b.total || 1) * 100)}%;background-color:${bs.color}"></span></div>
          <div class="info-grid mt-2"><div><span>Co\xFBt total</span><b>${fcfa(b.total)}</b></div><div><span>Pay\xE9</span><b class="c-success">${fcfa(b.paid)}</b></div>
          <div><span>Reste \xE0 payer</span><b>${fcfa(b.remaining)}</b></div><div><span>Impay\xE9 \xE0 ce jour</span><b class="${b.arrears ? "c-danger" : ""}">${fcfa(b.arrears)}</b></div></div></div>
      </div>
      <div class="card solid">
        <div class="tabs">${[["paiements", "fa-wallet", "Paiements"], ["echeancier", "fa-calendar-days", "\xC9ch\xE9ancier"], ["notes", "fa-file-pen", "Notes & \xE9valuations"], ["dossier", "fa-folder-open", `Dossier ${dossierState(s, data.payments).n}/${PIECES_DOSSIER.length}`]].map(([k2, i, l]) => `<button data-t="${k2}" class="${tab === k2 ? "active" : ""}"><i class="fa-solid ${i}"></i> ${l}</button>`).join("")}</div>
        <div id="tab"></div>
      </div>
    </div>`;
    if (innerWidth < 1100) el.querySelector("#pgrid").style.gridTemplateColumns = "1fr";
    const drawTab = () => {
      el.querySelectorAll("[data-t]").forEach((x) => x.classList.toggle("active", x.dataset.t === tab));
      const box2 = el.querySelector("#tab");
      if (tab === "paiements") {
        const list2 = [...b.payments].sort((a, c) => c.date_paiement.localeCompare(a.date_paiement));
        box2.innerHTML = list2.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Re\xE7u</th><th>Date</th><th>Objet</th><th>Mode</th><th class="text-right">Montant</th><th></th></tr></thead><tbody>
        ${list2.map((p) => `<tr><td class="cell-main"><b>${esc(p.recu_no)}</b></td><td data-label="Date">${fdate(p.date_paiement)}</td>
          <td data-label="Objet">${p.type === "mensualite" ? `Mensualit\xE9 n\xB0${p.mois_index || "?"}` : esc({ inscription: "Frais d'inscription", examen: "Frais d'examen", diplome: "Frais de dipl\xF4me", tenue: "Tenue / badge", polo: "Frais de polo" }[p.type] || p.libelle || p.type)}</td>
          <td data-label="Mode">${esc(MODES_PAIEMENT[p.mode]?.label || p.mode)}</td><td data-label="Montant" class="text-right bold">${fcfa(p.montant)}</td>
          <td><div class="actions"><button class="icon-btn sm" data-print="${p.id}" title="Imprimer le re\xE7u" aria-label="Imprimer"><i class="fa-solid fa-print"></i></button></div></td></tr>`).join("")}
        </tbody></table></div>` : empty("Aucun paiement enregistr\xE9", "fa-wallet");
      }
      if (tab === "echeancier") {
        box2.innerHTML = `<div class="grid grid-auto" style="grid-template-columns:repeat(auto-fill,minmax(11rem,1fr));gap:.75rem">
        <div class="task-card" style="background:var(--success-100)"><b>Inscription</b><p>${fcfa(b.ins)}</p>${badge(b.paid >= b.ins ? "Pay\xE9" : "Impay\xE9", b.paid >= b.ins ? "success" : "danger")}</div>
        ${schedule.map((m) => `<div class="task-card" style="background:var(--${schedState[m.state][1]}-100, var(--primary-50))"><b>Mois ${m.n}</b><p style="text-transform:capitalize">${m.label} \xB7 ${num(m.covered)}/${num(b.men)}</p>${badge(schedState[m.state][0], schedState[m.state][1])}</div>`).join("")}
      </div>`;
      }
      if (tab === "dossier") {
        const d = dossierState(s, data.payments);
        const edit = can("inscriptions", "u");
        box2.innerHTML = `<div class="flex between flex-wrap mb-2"><div class="price-pill"><span>Pi\xE8ces et fournitures</span><b class="${d.complet ? "c-success" : "c-warning"}">${d.n} / ${d.total} ${d.complet ? "\xB7 dossier complet" : "\xB7 incomplet"}</b></div>
        <div class="price-pill"><span>Code d'acc\xE8s espace \xE9tudiant</span><b>${esc(s.code_acces || "\u2014")}</b></div></div>
        <div class="progress mb-2"><span style="width:${d.n / d.total * 100}%;background:${d.complet ? "var(--success)" : "var(--warning)"}"></span></div>
        <div class="dossier-grid">${d.items.map((x) => x.frais ? `<div class="dossier-item ${x.ok ? "ok" : ""}"><i class="fa-solid ${x.icon}"></i><span>${esc(x.label)} \u2014 ${x.ok ? '<b class="c-success">pay\xE9s</b>' : `<b class="c-danger">non pay\xE9s</b>${can("encaissements", "c") ? ' <button class="btn btn-sm btn-soft" id="pay-polo">Encaisser</button>' : ""}`}</span></div>` : `<label class="dossier-item ${x.ok ? "ok" : ""}"><input type="checkbox" data-dpiece="${x.key}" ${x.ok ? "checked" : ""} ${edit ? "" : "disabled"}><i class="fa-solid ${x.icon}"></i><span>${esc(x.label)}</span></label>`).join("")}</div>`;
        box2.querySelectorAll("[data-dpiece]").forEach((c) => c.onchange = async () => {
          try {
            s.dossier = { ...s.dossier || {}, [c.dataset.dpiece]: c.checked };
            await store.update("students", s.id, { dossier: s.dossier });
            toast(c.checked ? "Pi\xE8ce re\xE7ue" : "Pi\xE8ce retir\xE9e");
            drawTab();
            el.querySelector("[data-t=dossier]").innerHTML = `<i class="fa-solid fa-folder-open"></i> Dossier ${dossierState(s, data.payments).n}/${PIECES_DOSSIER.length}`;
          } catch (e) {
            toast(e.message, "error");
            c.checked = !c.checked;
          }
        });
        box2.querySelector("#pay-polo")?.addEventListener("click", () => openPaymentForm({ student: s, preset: "polo", onDone: () => app2.refresh() }));
      }
      if (tab === "notes") {
        box2.innerHTML = myGrades.length ? `<div class="flex flex-wrap mb-2">${avg ? `<div class="price-pill"><span>Moyenne g\xE9n\xE9rale</span><b class="${avg.moyenne >= 10 ? "c-success" : "c-danger"}">${avg.moyenne.toFixed(2)} / 20</b></div><div class="price-pill"><span>Mention</span><b>${avg.mention}</b></div>` : ""}<div class="price-pill"><span>\xC9valuations</span><b>${myGrades.length}</b></div></div>
        <div class="table-wrap"><table class="table responsive"><thead><tr><th>\xC9valuation</th><th>Type</th><th>Date</th><th>Coef.</th><th class="text-right">Note</th></tr></thead><tbody>
        ${myGrades.map((g) => {
          const t = TYPES_EVALUATION[g.e.type];
          return `<tr><td class="cell-main"><b>${esc(g.e.titre)}</b><div class="small muted">${esc(g.e.module)}</div></td><td data-label="Type">${badge(t.label, t.tone, true)}</td><td data-label="Date">${fdate(g.e.date)}</td><td data-label="Coef.">${g.e.coefficient}</td><td data-label="Note" class="text-right bold ${g.note >= g.e.bareme / 2 ? "c-success" : "c-danger"}">${g.note} / ${g.e.bareme}</td></tr>`;
        }).join("")}
        </tbody></table></div>` : empty("Aucune note pour le moment", "fa-file-pen");
      }
    };
    drawTab();
    el.addEventListener("click", async (e) => {
      const t = e.target.closest("[data-t]");
      if (t) {
        tab = t.dataset.t;
        drawTab();
      }
      const pr = e.target.closest("[data-print]");
      if (pr) {
        const p = b.payments.find((x) => x.id === pr.dataset.print);
        printHTML(await receiptHTML(p, s, data.dctx, b.payments));
      }
    });
    el.querySelector("#edit")?.addEventListener("click", () => openStudentForm(s, data, app2, () => app2.refresh()));
    el.querySelector("#pay")?.addEventListener("click", () => openPaymentForm({ student: s, onDone: () => app2.refresh() }));
    el.querySelector("#card").onclick = () => studentDocument("carte", s);
    el.querySelector("#docs").onclick = (e) => studentDocsMenu(e.currentTarget, s);
  }
  var init_inscriptions = __esm({
    "public/js/pages/inscriptions.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_domain();
      init_catalog();
      init_encaissements();
      init_docs();
    }
  });

  // public/js/pages/filieres.js
  var filieres_exports = {};
  __export(filieres_exports, {
    render: () => render4
  });
  async function render4({ el, app: app2 }) {
    let q = "";
    async function draw() {
      const [secteurs, filieres, studentsAll] = await store.many("secteurs", "filieres", "students");
      const students = app2.bySite(studentsAll).filter((s) => s.statut === "actif");
      const count = (id) => students.filter((s) => s.filiere_id === id).length;
      const ql = q.toLowerCase();
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Scolarit\xE9 \xB7 offre de formation et tarifs</p><h1>Secteurs & fili\xE8res</h1></div>
        <div class="page-actions">
          <div class="search" style="min-width:14rem"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Rechercher une fili\xE8re\u2026" value="${esc(q)}"></div>
          ${can("filieres", "c") ? '<button class="btn btn-ghost" id="add-sec"><i class="fa-solid fa-folder-plus"></i> Secteur</button><button class="btn btn-primary" id="add-fil"><i class="fa-solid fa-plus"></i> Fili\xE8re</button>' : ""}
        </div></div>
      <div class="grid grid-3" style="margin-bottom:1.25rem">
        <div class="card kpi"><div class="kpi-top"><span class="kpi-label">Dur\xE9e des formations</span><span class="kpi-icon tone-accent"><i class="fa-solid fa-clock"></i></span></div><div class="kpi-value">06 / 10 mois</div></div>
        <div class="card kpi"><div class="kpi-top"><span class="kpi-label">Dipl\xF4mes d\xE9livr\xE9s</span><span class="kpi-icon tone-violet"><i class="fa-solid fa-award"></i></span></div><div class="small"><b>CQP</b> \u2014 ${DIPLOMES[6]}<br><b>DQP</b> \u2014 ${DIPLOMES[10]}</div></div>
        <div class="card kpi"><div class="kpi-top"><span class="kpi-label">Offre</span><span class="kpi-icon tone-primary"><i class="fa-solid fa-layer-group"></i></span></div><div class="kpi-value">${secteurs.length} secteurs \xB7 ${filieres.filter((f) => f.actif !== false).length} fili\xE8res</div></div>
      </div>
      <div class="grid grid-2">${[...secteurs].sort((a, b) => (a.ordre || 0) - (b.ordre || 0)).map((s) => {
        const list2 = filieres.filter((f) => f.secteur_id === s.id && (!ql || f.nom.toLowerCase().includes(ql))).sort((a, b) => a.nom.localeCompare(b.nom));
        if (ql && !list2.length) return "";
        const total = filieres.filter((f) => f.secteur_id === s.id).reduce((a, f) => a + count(f.id), 0);
        return `<div class="card sector-card" style="border-top:4px solid ${s.couleur}">
          <div class="flex between"><div class="flex"><span class="sector-icon" style="background:${s.couleur}"><i class="fa-solid ${s.icone}"></i></span>
            <div><h3>${esc(s.nom)}</h3><span class="small muted">${list2.length} fili\xE8re(s) \xB7 ${total} \xE9tudiant(s) actif(s)</span></div></div>
            ${can("filieres", "u") ? `<div class="flex" style="gap:.3rem"><button class="icon-btn sm" data-esec="${s.id}" aria-label="Modifier le secteur"><i class="fa-solid fa-pen"></i></button>${can("filieres", "d") ? `<button class="icon-btn sm" data-dsec="${s.id}" aria-label="Supprimer le secteur"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}</div>` : ""}</div>
          <div class="price-row mt-2"><div class="price-pill"><span>Inscription</span><b>${fcfa(s.frais_inscription)}</b></div><div class="price-pill"><span>Mensualit\xE9</span><b>${fcfa(s.mensualite)}</b></div></div>
          <ul>${list2.map((f) => {
          const fe = feesFor(f, s);
          const custom = f.frais_inscription != null || f.mensualite != null;
          return `<li style="${f.actif === false ? "opacity:.5" : ""}">
            <span class="grow"><b style="font-weight:600">${esc(f.nom)}</b>${f.sigle ? ` <span class="tag">${esc(f.sigle)}</span>` : ""}<br><span class="tiny muted">${f.duree_mois} mois \xB7 ${f.duree_mois >= 10 ? "DQP" : "CQP"}${custom ? ` \xB7 ${num(fe.ins)} / ${num(fe.men)} FCFA` : ""}${f.actif === false ? " \xB7 inactive" : ""}</span></span>
            <span class="tag">${count(f.id)} <i class="fa-solid fa-user-graduate" style="margin-left:.3rem"></i></span>
            ${can("filieres", "u") ? `<button class="icon-btn sm" data-efil="${f.id}" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ""}
            ${can("filieres", "d") ? `<button class="icon-btn sm" data-dfil="${f.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}</li>`;
        }).join("") || '<li class="muted">Aucune fili\xE8re</li>'}</ul>
          ${can("filieres", "c") ? `<button class="btn btn-sm btn-soft" data-addto="${s.id}"><i class="fa-solid fa-plus"></i> Ajouter une fili\xE8re</button>` : ""}
        </div>`;
      }).join("") || `<div class="card">${empty("Aucun r\xE9sultat")}</div>`}</div>`;
      el.querySelector("#q").addEventListener("input", (e) => {
        q = e.target.value;
        draw().then(() => {
          const i = el.querySelector("#q");
          i.focus();
          i.setSelectionRange(q.length, q.length);
        });
      });
      el.querySelector("#add-sec")?.addEventListener("click", () => secteurForm());
      el.querySelector("#add-fil")?.addEventListener("click", () => filiereForm(null, secteurs));
      el.querySelectorAll("[data-esec]").forEach((b) => b.onclick = () => secteurForm(secteurs.find((s) => s.id === b.dataset.esec)));
      el.querySelectorAll("[data-efil]").forEach((b) => b.onclick = () => filiereForm(filieres.find((f) => f.id === b.dataset.efil), secteurs));
      el.querySelectorAll("[data-addto]").forEach((b) => b.onclick = () => filiereForm({ secteur_id: b.dataset.addto, duree_mois: 6, actif: true }, secteurs, true));
      el.querySelectorAll("[data-dfil]").forEach((b) => b.onclick = async () => {
        const f = filieres.find((x) => x.id === b.dataset.dfil);
        const used = studentsAll.filter((s) => s.filiere_id === f.id).length;
        if (used) return toast(`Impossible : ${used} \xE9tudiant(s) inscrit(s) dans cette fili\xE8re. D\xE9sactivez-la plut\xF4t.`, "error", 5e3);
        if (await confirmDialog({ title: "Supprimer la fili\xE8re ?", message: `<b>${esc(f.nom)}</b> sera supprim\xE9e d\xE9finitivement.`, confirmLabel: "Supprimer" })) {
          await store.remove("filieres", f.id, `Fili\xE8re ${f.nom}`);
          toast("Fili\xE8re supprim\xE9e");
          draw();
        }
      });
      el.querySelectorAll("[data-dsec]").forEach((b) => b.onclick = async () => {
        const s = secteurs.find((x) => x.id === b.dataset.dsec);
        if (filieres.some((f) => f.secteur_id === s.id)) return toast("Supprimez ou d\xE9placez d'abord les fili\xE8res de ce secteur.", "error", 5e3);
        if (await confirmDialog({ title: "Supprimer le secteur ?", message: `<b>${esc(s.nom)}</b>`, confirmLabel: "Supprimer" })) {
          await store.remove("secteurs", s.id, `Secteur ${s.nom}`);
          toast("Secteur supprim\xE9");
          draw();
        }
      });
    }
    function secteurForm(s) {
      const isNew = !s;
      s = s || { couleur: "#1e4fa1", icone: "fa-briefcase", frais_inscription: 15e3, mensualite: 25e3, ordre: 9 };
      formModal({
        title: isNew ? "Nouveau secteur" : `Modifier \u2014 ${esc(s.nom)}`,
        body: `<div class="form-grid">
        <div class="field full"><label>Nom *</label><input class="input" name="nom" required value="${esc(s.nom || "")}" placeholder="Secteur \u2026"></div>
        <div class="field"><label>Frais d'inscription (FCFA) *</label><input class="input" type="number" min="0" name="frais_inscription" required value="${s.frais_inscription}"></div>
        <div class="field"><label>Mensualit\xE9 (FCFA) *</label><input class="input" type="number" min="0" name="mensualite" required value="${s.mensualite}"></div>
        <div class="field"><label>Couleur</label><input class="input" type="color" name="couleur" value="${esc(s.couleur)}" style="padding:.3rem;height:2.75rem"></div>
        <div class="field"><label>Ordre d'affichage</label><input class="input" type="number" name="ordre" value="${s.ordre ?? 9}"></div>
        <div class="field full"><label>Ic\xF4ne</label><div class="flex flex-wrap" style="gap:.4rem">${ICONS.map((i) => `<label class="chip-check"><input type="radio" name="icone" value="${i}" ${s.icone === i ? "checked" : ""}><i class="fa-solid ${i}"></i></label>`).join("")}</div></div>
      </div>`,
        async onSubmit(form2) {
          const v = formData(form2);
          v.icone = form2.querySelector("[name=icone]:checked")?.value || s.icone;
          delete v.undefined;
          if (isNew) await store.insert("secteurs", v, `Secteur ${v.nom}`);
          else await store.update("secteurs", s.id, v, `Secteur ${v.nom}`);
          toast("Secteur enregistr\xE9");
          draw();
        }
      });
    }
    function filiereForm(f, secteurs, presetNew = false) {
      const isNew = !f?.id;
      f = f || { duree_mois: 6, actif: true };
      formModal({
        title: isNew ? "Nouvelle fili\xE8re" : `Modifier \u2014 ${esc(f.nom)}`,
        body: `<div class="form-grid">
        <div class="field"><label>Nom de la fili\xE8re *</label><input class="input" name="nom" required value="${esc(f.nom || "")}"></div>
        <div class="field"><label>Sigle</label><input class="input" name="sigle" maxlength="10" value="${esc(f.sigle || "")}" placeholder="Ex. AD, OGC, VP" style="text-transform:uppercase"><span class="hint">Utilis\xE9 dans les emplois du temps (\xAB AD &amp; SB \xBB)</span></div>
        <div class="field"><label>Secteur *</label><select class="select" name="secteur_id" required>${options(secteurs, f.secteur_id)}</select></div>
        <div class="field"><label>Dur\xE9e *</label><select class="select" name="duree_mois"><option value="6" ${f.duree_mois == 6 ? "selected" : ""}>6 mois \u2014 CQP</option><option value="10" ${f.duree_mois == 10 ? "selected" : ""}>10 mois \u2014 DQP</option></select></div>
        <div class="field"><label>Frais d'inscription sp\xE9cifiques</label><input class="input" type="number" min="0" name="frais_inscription" value="${f.frais_inscription ?? ""}" placeholder="Tarif du secteur"><span class="hint">Laisser vide pour appliquer le tarif du secteur</span></div>
        <div class="field"><label>Mensualit\xE9 sp\xE9cifique</label><input class="input" type="number" min="0" name="mensualite" value="${f.mensualite ?? ""}" placeholder="Tarif du secteur"></div>
        <div class="field full flex"><label class="switch"><input type="checkbox" name="actif" ${f.actif !== false ? "checked" : ""}><span></span></label><span class="small bold">Fili\xE8re ouverte aux inscriptions</span></div>
      </div>`,
        async onSubmit(form2) {
          const v = formData(form2);
          v.duree_mois = Number(v.duree_mois);
          v.sigle = v.sigle ? v.sigle.toUpperCase() : null;
          if (isNew) await store.insert("filieres", v, `Fili\xE8re ${v.nom}`);
          else await store.update("filieres", f.id, v, `Fili\xE8re ${v.nom}`);
          toast("Fili\xE8re enregistr\xE9e");
          draw();
        }
      });
    }
    await draw();
  }
  var ICONS;
  var init_filieres = __esm({
    "public/js/pages/filieres.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_domain();
      init_catalog();
      ICONS = ["fa-briefcase", "fa-server", "fa-pen-nib", "fa-helmet-safety", "fa-laptop-code", "fa-stethoscope", "fa-truck-fast", "fa-calculator", "fa-camera", "fa-bolt", "fa-utensils", "fa-scissors"];
    }
  });

  // public/js/calendar.js
  function sessionPeriods(ses) {
    const c = ses?.calendrier || {};
    const out = [];
    for (const f of CAL_FIELDS) {
      if (f.kind !== "range" || !Array.isArray(c[f.key]) || !c[f.key][0]) continue;
      out.push({ from: c[f.key][0], to: c[f.key][1] || c[f.key][0], label: f.label, tone: f.tone });
    }
    if (c.lancement) out.push({ from: c.lancement, to: c.lancement, label: "Lancement de la formation", tone: "evenement" });
    return out;
  }
  function dayStatus(date, feries, periods, siteId) {
    const f = feries.find((j) => j.date === date && (!j.site_id || j.site_id === siteId));
    if (f) return { label: f.type === "ferie" ? `F\xE9ri\xE9
${f.libelle}` : f.libelle, tone: f.type || "ferie", blocking: f.type !== "evenement" };
    const p = periods.find((x) => date >= x.from && date <= x.to);
    if (p) return { label: p.label, tone: p.tone, blocking: p.tone === "conge" };
    return null;
  }
  function calendarHTML(ses, settings, sites) {
    const c = ses.calendrier || {};
    const colors = { conge: ["#c00000", "#fff"], eval: ["#00b050", "#000"], expose: ["#000", "#fff"] };
    const row = (f, shade) => {
      const v = c[f.key];
      let val = rowValue(f, v);
      if (f.key === "phase1_fin" && c.debut_cours && v) val = `Du ${d2(c.debut_cours)} au ${d2(v)}`;
      if (f.key === "fin_cours" && v) val = `Le ${d2(v)}`;
      const [bg, fg] = colors[f.tone] || [shade, "#000"];
      const label = f.key === "phase1_fin" ? "D\xE9roulement des cours" : f.label;
      return `<tr style="background:${bg};color:${fg}"><td style="padding:2.2mm 3mm;border:1px solid #fff">${esc(label)}</td><td style="padding:2.2mm 3mm;border:1px solid #fff">${esc(val || "\u2014")}</td></tr>`;
    };
    const p1 = CAL_FIELDS.filter((f) => f.phase === 1), p2 = CAL_FIELDS.filter((f) => f.phase === 2);
    const extra2 = c.reprise && c.fin_cours ? `<tr style="background:#bfbfbf"><td style="padding:2.2mm 3mm;border:1px solid #fff">D\xE9roulement des cours</td><td style="padding:2.2mm 3mm;border:1px solid #fff">Du ${esc(d2(c.reprise))} au ${esc(d2(c.fin_cours))}</td></tr>` : "";
    const phaseRows = (list2, n) => list2.map((f, i) => {
      let html = row(f, i % 2 ? "#bfbfbf" : "#ddd9c4");
      if (n === 2 && f.key === "reprise") html += extra2;
      if (n === 2 && f.key === "fin_cours") html = html.replace(/background:[^;]+;color:[^"]+/, "background:#000;color:#fff");
      return html;
    });
    const block = (n, list2) => {
      const rows = phaseRows(list2, n);
      const span = rows.length + (n === 2 && extra2 ? 1 : 0);
      return rows.map((r, i) => i === 0 ? r.replace("<td", `<td rowspan="${span}" style="width:13mm;background:#002060;color:#fff;text-align:center;font-weight:800;font-size:13pt;border:1px solid #fff"><div style="writing-mode:vertical-rl;transform:rotate(180deg);margin:auto">${n}<sup>${n === 1 ? "\xE8re" : "\xE8me"}</sup> PHASE</div></td><td`) : r).join("");
    };
    return `<div class="od-page">
    ${docHeader(settings)}
    <div class="od-band" style="background:#002060;color:#fff;font-style:italic">CALENDRIER DE FORMATION PROFESSIONNELLE</div>
    <table style="width:100%;border-collapse:collapse;margin:3mm 0 6mm;font-size:11pt">
      <tr><td style="background:#7f7f7f;color:#fff;font-weight:700;padding:1.5mm 3mm;width:45mm">Session :</td><td style="background:#dce6f1;font-weight:700;padding:1.5mm 3mm">${esc(ses.nom.replace(/^Session\s+/i, ""))}</td></tr>
      <tr><td style="background:#7f7f7f;color:#fff;font-weight:700;padding:1.5mm 3mm">P\xE9riode :</td><td style="background:#dce6f1;font-weight:700;padding:1.5mm 3mm">Du ${esc(d2(ses.date_debut))} au ${esc(d2(ses.date_fin || ses.date_debut))}</td></tr>
    </table>
    <table style="width:100%;border-collapse:collapse;font-size:10.5pt;border:2px solid #002060">
      <tr style="background:#002060;color:#fff;font-weight:700;font-size:12pt"><td colspan="2" style="padding:4mm;text-align:center;border:1px solid #fff">Lancement de la formation</td><td style="padding:4mm;text-align:center;border:1px solid #fff">${esc(c.lancement ? `Le ${d2(c.lancement)}` : "\u2014")}</td></tr>
      ${block(1, p1)}${block(2, p2)}
      <tr style="background:#002060;color:#fff;font-weight:700"><td colspan="2" style="padding:4mm;border:1px solid #fff">C\xE9r\xE9monie de remise des certificats</td><td style="padding:4mm;text-align:center;border:1px solid #fff">${esc(c.ceremonie ? `Le ${d2(c.ceremonie)}` : "----------------------------------------")}</td></tr>
    </table>
    ${docFooter(sites)}
  </div>`;
  }
  var CAL_FIELDS, PERIOD_TONES, d2, rowValue;
  var init_calendar = __esm({
    "public/js/calendar.js"() {
      init_utils();
      init_print();
      CAL_FIELDS = [
        { key: "lancement", label: "Lancement de la formation", kind: "date" },
        { key: "debut_cours", label: "D\xE9but des cours", kind: "date", phase: 1 },
        { key: "phase1_fin", label: "Fin du d\xE9roulement des cours (1\u02B3\u1D49 phase)", kind: "date", phase: 1 },
        { key: "conge_mi", label: "Cong\xE9 de mi-parcours", kind: "range", phase: 1, tone: "conge" },
        { key: "eval_mi", label: "\xC9valuation \xE0 mi-parcours", kind: "range", phase: 1, tone: "eval" },
        { key: "reprise", label: "Reprise des cours", kind: "date", phase: 2 },
        { key: "fin_cours", label: "Fin des cours", kind: "date", phase: 2 },
        { key: "conge_fin", label: "Cong\xE9 de fin de formation", kind: "range", phase: 2, tone: "conge" },
        { key: "eval_fin", label: "\xC9valuation de fin de formation", kind: "range", phase: 2, tone: "eval" },
        { key: "expose", label: "Expos\xE9 de fin de formation", kind: "range", phase: 2, tone: "expose" },
        { key: "publication", label: "Publication des r\xE9sultats", kind: "date", phase: 2 },
        { key: "ceremonie", label: "C\xE9r\xE9monie de remise des certificats", kind: "date" }
      ];
      PERIOD_TONES = {
        conge: { bg: "#c00000", fg: "#fff", screen: "var(--danger)" },
        eval: { bg: "#00b050", fg: "#fff", screen: "var(--success)" },
        expose: { bg: "#000000", fg: "#fff", screen: "#0f172a" },
        ferie: { bg: "#ffc000", fg: "#111", screen: "#f5a300" },
        evenement: { bg: "#8db3e2", fg: "#111", screen: "var(--info)" },
        fermeture: { bg: "#7f7f7f", fg: "#fff", screen: "#64748b" }
      };
      d2 = (s) => fdate(s, { day: "2-digit", month: "long", year: "numeric" });
      rowValue = (f, v) => {
        if (f.kind === "range") return Array.isArray(v) && v[0] ? `Du ${d2(v[0])} au ${d2(v[1] || v[0])}` : "";
        return v ? `Le ${d2(v)}` : "";
      };
    }
  });

  // public/js/teaching.js
  function nbSeances(hd, hf, settings) {
    const n = dureeMin(hd, hf) / dureeSeance(settings);
    return Math.max(0.5, Math.round(n * 2) / 2);
  }
  function filieresSigles(ids, F2) {
    return (ids || []).map((id) => F2[id]?.sigle || F2[id]?.nom || "?").join(" & ");
  }
  function filieresChips(ids, F2) {
    return (ids || []).map((id) => `<span class="tag" title="${esc(F2[id]?.nom || "")}">${esc(F2[id]?.sigle || F2[id]?.nom || "?")}</span>`).join(" ");
  }
  function filierePicker(filieres, secteurs, selected = [], name = "fil") {
    const S = Object.fromEntries(secteurs.map((s) => [s.id, s]));
    const bySec = {};
    filieres.filter((f) => f.actif !== false || selected.includes(f.id)).forEach((f) => {
      var _a;
      return (bySec[_a = f.secteur_id] || (bySec[_a] = [])).push(f);
    });
    return `<div class="fil-picker-wrap">${Object.entries(bySec).sort((a, b) => (S[a[0]]?.ordre || 9) - (S[b[0]]?.ordre || 9)).map(([sid, list2]) => `
    <div class="fil-sec"><span class="fil-sec-name" style="color:${S[sid]?.couleur || "inherit"}">${esc(S[sid]?.nom?.replace(/^Secteur\s+/i, "") || "")}</span>
    <div class="fil-picker">${list2.sort((a, b) => a.nom.localeCompare(b.nom)).map((f) => `<label class="chip-check ${selected.includes(f.id) ? "on" : ""}" title="${esc(f.nom)}"><input type="checkbox" name="${name}" value="${f.id}" ${selected.includes(f.id) ? "checked" : ""}> ${esc(f.sigle || f.nom)}</label>`).join("")}</div></div>`).join("")}</div>`;
  }
  function bindPicker(root, name = "fil") {
    root.querySelectorAll(`[name="${name}"]`).forEach((c) => c.addEventListener("change", () => c.parentElement.classList.toggle("on", c.checked)));
  }
  var DEFAULT_TAUX, DEFAULT_DUREE, toMin, hhmm, dureeMin, fmtDuree, nbS, formateurName, formateurShort, tauxFor, dureeSeance, pickedIds;
  var init_teaching = __esm({
    "public/js/teaching.js"() {
      init_utils();
      DEFAULT_TAUX = 5e3;
      DEFAULT_DUREE = 120;
      toMin = (t) => {
        const [h, m] = String(t || "0:0").split(":").map(Number);
        return (h || 0) * 60 + (m || 0);
      };
      hhmm = (t) => String(t || "").slice(0, 5).replace(":", "H");
      dureeMin = (hd, hf) => Math.max(0, toMin(hf) - toMin(hd));
      fmtDuree = (min) => `${Math.floor(min / 60)}h${String(min % 60).padStart(2, "0")}`;
      nbS = (n) => (Number(n) || 0).toLocaleString("fr-FR", { maximumFractionDigits: 2 });
      formateurName = (f) => f ? [f.civilite, f.nom, f.prenom].filter(Boolean).join(" ") : "";
      formateurShort = (f) => f ? `${f.civilite || ""} ${f.nom || ""}`.trim() : "";
      tauxFor = (f, settings = {}) => Number(f?.taux_seance) || Number(settings.taux_seance) || DEFAULT_TAUX;
      dureeSeance = (settings = {}) => Number(settings.duree_seance_min) || DEFAULT_DUREE;
      pickedIds = (form2, name = "fil") => [...form2.querySelectorAll(`[name="${name}"]:checked`)].map((c) => c.value);
    }
  });

  // public/js/pages/planning.js
  var planning_exports = {};
  __export(planning_exports, {
    render: () => render5
  });
  function weeksOfMonth(year, month) {
    const first = new Date(year, month, 1), last = new Date(year, month + 1, 0);
    const out = [];
    for (let m = addDays(mondayOf(first), -7); m <= last; m = addDays(m, 7)) {
      let n = 0;
      for (let i = 0; i < 6; i++) if (addDays(m, i).getMonth() === month) n++;
      if (n >= 4 || n === 3 && addDays(m, 5).getMonth() === month) out.push(m);
    }
    return out;
  }
  async function render5({ el, app: app2, query }) {
    const [sites, secteurs, filieres, sessions] = await store.many("sites", "secteurs", "filieres", "sessions");
    const F2 = byId(filieres), S = byId(secteurs);
    const visibleSites = app2.site ? sites.filter((s) => s.id === app2.site) : isSuper() ? sites : sites.filter((s) => s.id === me().site_id);
    const sortedSessions = [...sessions].sort((a, b) => b.date_debut.localeCompare(a.date_debut));
    const today = /* @__PURE__ */ new Date();
    const defaultSession = sortedSessions.find((s) => s.statut === "en_cours" && s.date_debut <= iso() && (!s.date_fin || s.date_fin >= iso())) || sortedSessions.find((s) => s.statut === "en_cours") || sortedSessions[0];
    const state = {
      site: visibleSites[0]?.id || "",
      session: defaultSession?.id || "",
      fil: query.filiere || localStorage.getItem("ctech.tt.fil") || "",
      formateur: "",
      month: query.mois || `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`
    };
    const label = (ids) => {
      const fs = (ids || []).map((id) => F2[id]).filter(Boolean);
      if (!fs.length) return "\u2014";
      const names = fs.map((f) => f.nom).join(" & ");
      const sig2 = fs.map((f) => f.sigle).filter(Boolean).join(" & ");
      return sig2 ? `${names} (${sig2})` : names;
    };
    const sig = (ids) => (ids || []).map((id) => F2[id]?.sigle || F2[id]?.nom || "?").join(" & ");
    const isGreen = (ids) => (ids || []).some((id) => (F2[id]?.duree_mois || 6) >= 10);
    let all = [], feries = [], coursList = [], formList = [], C = {}, FM = {};
    const load3 = async () => {
      [all, feries, coursList, formList] = await store.many("schedules", "jours_feries", "cours", "formateurs");
      C = byId(coursList);
      FM = byId(formList);
    };
    await load3();
    const profOf = (r) => formateurShort(FM[r.formateur_id]) || r.formateur || "";
    const scoped = () => all.filter((r) => r.date && r.site_id === state.site && (!state.session || r.session_id === state.session));
    function rowsFor(groupIds, formateur) {
      const rows = scoped();
      if (formateur) return rows.filter((r) => formateur.startsWith("txt:") ? !r.formateur_id && (r.formateur || "").toLowerCase() === formateur.slice(4).toLowerCase() : r.formateur_id === formateur);
      if (!groupIds?.length) return rows;
      return rows.filter((r) => idsOf(r).some((id) => groupIds.includes(id)));
    }
    const monthSig = (filId, month = state.month) => rowsFor([filId]).filter((r) => r.date.startsWith(month)).map((r) => r.id).sort().join(",");
    function twinsOf(filId) {
      const sg = monthSig(filId);
      if (!sg) return [filId];
      const out = filieres.filter((f) => f.id === filId || monthSig(f.id) === sg).map((f) => f.id);
      return out.sort((a, b) => (F2[a]?.sigle || F2[a]?.nom || "").localeCompare(F2[b]?.sigle || F2[b]?.nom || ""));
    }
    function filiereList() {
      return filieres.filter((f) => f.actif !== false).map((f) => ({ f, n: rowsFor([f.id]).filter((r) => r.date.startsWith(state.month)).length })).sort((a, b) => (S[a.f.secteur_id]?.ordre || 9) - (S[b.f.secteur_id]?.ordre || 9) || a.f.nom.localeCompare(b.f.nom));
    }
    function formateurOptions() {
      const ids = [...new Set(scoped().map((r) => r.formateur_id).filter(Boolean))].filter((id) => FM[id]).sort((a, b) => FM[a].nom.localeCompare(FM[b].nom));
      const legacy = [...new Set(scoped().filter((r) => !r.formateur_id && r.formateur).map((r) => r.formateur))];
      return [...ids.map((id) => ({ v: id, l: formateurName(FM[id]) })), ...legacy.map((n) => ({ v: `txt:${n}`, l: n }))];
    }
    function draw() {
      const fl = filiereList();
      if (!fl.some((x) => x.f.id === state.fil)) state.fil = (fl.find((x) => x.n) || fl[0])?.f.id || "";
      const twins = twinsOf(state.fil);
      state.twins = twins;
      const g = { key: state.fil, ids: [state.fil], twins, label: label(twins) };
      const [y, m] = state.month.split("-").map(Number);
      const weeks = weeksOfMonth(y, m - 1);
      const ses = sessions.find((s) => s.id === state.session);
      const periods = sessionPeriods(ses);
      const rows = rowsFor(g?.ids, state.formateur);
      const formateurs = formateurOptions();
      const profLabel = formateurs.find((x) => x.v === state.formateur)?.l || "";
      const green = !state.formateur && isGreen(g?.ids);
      const bySec = {};
      fl.forEach((x) => {
        var _a;
        return (bySec[_a = x.f.secteur_id] || (bySec[_a] = [])).push(x);
      });
      const canC = can("emploi_temps", "c");
      const monthRows = rows.filter((r) => r.date.startsWith(state.month));
      const hours = monthRows.reduce((a, r) => a + Math.max(0, (toMin2(r.heure_fin) - toMin2(r.heure_debut)) / 60), 0);
      const monthName = MONTHS[m - 1];
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Scolarit\xE9 \xB7 ${esc(ses?.nom || "Aucune session")}</p><h1>Emploi du temps</h1></div>
        <div class="page-actions">
          <button class="btn btn-ghost" id="feries"><i class="fa-solid fa-umbrella-beach"></i> Jours f\xE9ri\xE9s</button>
          <button class="btn btn-ghost" id="cal"><i class="fa-solid fa-calendar-days"></i> Calendrier de formation</button>
          <button class="btn btn-ghost" id="print"><i class="fa-solid fa-print"></i> Imprimer</button>
          ${canC ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-plus"></i> Ajouter un cours</button>' : ""}
        </div></div>
      <div class="tt-layout">
      <aside class="card solid tt-side" aria-label="Fili\xE8res">
        <div class="small bold mb-1" style="text-transform:uppercase;letter-spacing:.06em;color:var(--muted)">Fili\xE8res</div>
        ${Object.entries(bySec).map(([sid, list2]) => `<div class="tt-side-sec" style="color:${S[sid]?.couleur || "inherit"}">${esc((S[sid]?.nom || "").replace(/^Secteur\s+/i, ""))}</div>
          ${list2.map((x) => `<button class="tt-side-item ${!state.formateur && twins.includes(x.f.id) ? "active" : ""}" data-fil="${x.f.id}" title="${esc(x.f.nom)}"><span class="truncate">${esc(x.f.sigle ? x.f.sigle + " \xB7 " : "")}${esc(x.f.nom)}</span>${x.n ? `<span class="tag">${x.n}</span>` : ""}</button>`).join("")}`).join("")}
      </aside>
      <div class="card solid tt-main">
        <div class="filters mb-2">
          ${visibleSites.length > 1 ? `<select class="select" id="f-site" aria-label="Site">${options(visibleSites, state.site, { label: (s) => `${s.nom} \u2014 ${s.ville}` })}</select>` : `<span class="badge tone-primary"><i class="fa-solid fa-location-dot"></i> ${esc(visibleSites[0]?.nom || "")}</span>`}
          <select class="select" id="f-session" aria-label="Session">${options(sortedSessions, state.session)}</select>
          <select class="select tt-fil-select" id="f-group" aria-label="Fili\xE8re" ${state.formateur ? "disabled" : ""}>${Object.entries(bySec).map(([sid, list2]) => `<optgroup label="${esc(S[sid]?.nom || "")}">${list2.map((x) => `<option value="${x.f.id}" ${x.f.id === state.fil ? "selected" : ""}>${esc(x.f.nom)}${x.f.sigle ? ` (${esc(x.f.sigle)})` : ""} \u2014 ${x.n} cours</option>`).join("")}</optgroup>`).join("")}</select>
          <select class="select" id="f-form" aria-label="Formateur"><option value="">Vue par fili\xE8re</option>${formateurs.map((f) => `<option ${state.formateur === f.v ? "selected" : ""} value="${esc(f.v)}">Formateur : ${esc(f.l)}</option>`).join("")}</select>
        </div>
        <div class="tt-monthbar">
          <button class="icon-btn" data-month="-1" aria-label="Mois pr\xE9c\xE9dent"><i class="fa-solid fa-chevron-left"></i></button>
          <div class="tt-title ${green ? "green" : ""}">
            <b>EMPLOIS DU TEMPS ${esc(sessionTitle(ses?.nom))}</b>
            <span>${esc(state.formateur ? `FORMATEUR : ${profLabel.toUpperCase()}` : (g?.label || "").toUpperCase())}</span>
          </div>
          <button class="icon-btn" data-month="1" aria-label="Mois suivant"><i class="fa-solid fa-chevron-right"></i></button>
        </div>
        <div class="flex between flex-wrap mb-2 small muted">
          <span><b style="color:var(--text)">Mois ${/^[aeiou]/i.test(monthName) ? "d'" : "de "}${monthName} ${y}</b> \xB7 ${monthRows.length} cours \xB7 ${Math.round(hours)} h</span>
          <span class="tt-legend"><i style="background:#0f172a"></i>Pas de cours <i style="background:${PERIOD_TONES.ferie.screen}"></i>F\xE9ri\xE9 <i style="background:${PERIOD_TONES.conge.screen}"></i>Cong\xE9 <i style="background:${PERIOD_TONES.eval.screen}"></i>\xC9valuation</span>
        </div>
        ${weeks.map((w) => weekHTML(w, rows, periods, m - 1, canC, green)).join("")}
        ${!rows.length ? `<p class="small muted mt-2"><i class="fa-solid fa-circle-info"></i> Aucun cours pour cette fili\xE8re sur cette session.${canC ? " Cliquez sur un jour pour ajouter un cours." : ""}</p>` : ""}
        ${!state.formateur && twins.length > 1 ? `<p class="small muted mt-2"><i class="fa-solid fa-people-group"></i> ${esc(twins.map((id) => F2[id]?.sigle || F2[id]?.nom).join(" & "))} suivent exactement les m\xEAmes cours ce mois-ci : leur emploi du temps est commun.</p>` : ""}
      </div></div>`;
      bind(g);
    }
    function weekHTML(monday, rows, periods, mo, canC, green) {
      const sat = addDays(monday, 5);
      return `<div class="tt-week">
      <div class="tt-weekbar"><span>SEMAINE DU ${ddmm(monday)} AU ${ddmm(sat)}/${sat.getFullYear()}</span>
        ${canC && !state.formateur ? `<button class="tt-copy" data-copy="${iso(monday)}" title="Recopier les cours de la semaine pr\xE9c\xE9dente"><i class="fa-regular fa-copy"></i> Copier la semaine pr\xE9c\xE9dente</button>` : ""}</div>
      <div class="tt-grid ${green ? "green" : ""}">${JOURS.map((j) => `<div class="tt-dayhead">${DAYS[j].toUpperCase()}<small>${ddmm(addDays(monday, j - 1))}</small></div>`).join("")}
      ${JOURS.map((j) => {
        const d = addDays(monday, j - 1), ds = iso(d);
        const out = d.getMonth() !== mo;
        const st = dayStatus(ds, feries, periods, state.site);
        const list2 = rows.filter((r) => r.date === ds).sort((a, b) => a.heure_debut.localeCompare(b.heure_debut));
        const tone = st ? PERIOD_TONES[st.tone] : null;
        if (st && st.blocking && !list2.length) return `<div class="tt-cell status ${out ? "out" : ""}" style="background:${tone.screen};color:${tone.fg}">${esc(st.label).replace(/\n/g, "<br>")}</div>`;
        return `<div class="tt-cell ${list2.length ? "" : "none"} ${out ? "out" : ""}" data-day="${ds}" ${canC && !list2.length ? `role="button" tabindex="0" aria-label="Ajouter un cours le ${ds}"` : ""}>
          ${st ? `<div class="tt-tag" style="background:${tone.screen};color:${tone.fg}">${esc(st.label.replace("\n", " \u2014 "))}</div>` : ""}
          ${list2.map((r) => `<button class="tt-course" data-id="${r.id}">
              <b>${esc(r.module)}</b><span class="tt-time">${hh(r.heure_debut)}-${hh(r.heure_fin)}</span>
              <span class="tt-prof">${esc(profOf(r))}</span>
              ${state.formateur ? `<span class="tt-grp">${esc(sig(idsOf(r)))}</span>` : idsOf(r).length > 1 && idsOf(r).some((id) => !(state.twins || []).includes(id)) ? `<span class="tt-grp" title="Cours commun">commun : ${esc(sig(idsOf(r).filter((id) => id !== state.fil)))}</span>` : ""}
              ${r.salle ? `<span class="tt-room">${esc(r.salle)}</span>` : ""}</button>`).join("")}
          ${canC && list2.length ? `<button class="tt-plus" data-add-day="${ds}" aria-label="Ajouter un cours"><i class="fa-solid fa-plus"></i></button>` : ""}
        </div>`;
      }).join("")}</div></div>`;
    }
    function bind(g) {
      el.querySelector("#f-site")?.addEventListener("change", (e) => {
        state.site = e.target.value;
        draw();
      });
      el.querySelector("#f-session").onchange = (e) => {
        state.session = e.target.value;
        const s = sessions.find((x) => x.id === state.session);
        if (s && (state.month < s.date_debut.slice(0, 7) || s.date_fin && state.month > s.date_fin.slice(0, 7))) state.month = s.date_debut.slice(0, 7);
        draw();
      };
      const pickFil = (id) => {
        state.fil = id;
        state.formateur = "";
        localStorage.setItem("ctech.tt.fil", id);
        draw();
      };
      el.querySelector("#f-group").onchange = (e) => pickFil(e.target.value);
      el.querySelectorAll("[data-fil]").forEach((b) => b.onclick = () => pickFil(b.dataset.fil));
      el.querySelector("#f-form").onchange = (e) => {
        state.formateur = e.target.value;
        draw();
      };
      el.querySelectorAll("[data-month]").forEach((b) => b.onclick = () => {
        const [y, m] = state.month.split("-").map(Number);
        const d = addMonths(new Date(y, m - 1, 1), Number(b.dataset.month));
        state.month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        draw();
      });
      el.querySelector("#add")?.addEventListener("click", () => courseForm({ date: firstWorkingDay() }, g));
      if (can("emploi_temps", "c")) el.querySelectorAll(".tt-cell.none[data-day]").forEach((c) => {
        const open = () => courseForm({ date: c.dataset.day }, g);
        c.onclick = open;
        c.onkeydown = (e) => {
          if (e.key === "Enter") open();
        };
      });
      el.querySelectorAll("[data-add-day]").forEach((b) => b.onclick = (e) => {
        e.stopPropagation();
        courseForm({ date: b.dataset.addDay }, g);
      });
      el.querySelectorAll(".tt-course").forEach((b) => b.onclick = (e) => {
        e.stopPropagation();
        courseForm(all.find((r) => r.id === b.dataset.id), g);
      });
      el.querySelectorAll("[data-copy]").forEach((b) => b.onclick = () => copyPrevWeek(parseDate(b.dataset.copy), g));
      el.querySelector("#print").onclick = (e) => printMenu(e.currentTarget, g);
      el.querySelector("#cal").onclick = showCalendar;
      el.querySelector("#feries").onclick = feriesModal;
    }
    function firstWorkingDay() {
      const [y, m] = state.month.split("-").map(Number);
      const t = /* @__PURE__ */ new Date();
      if (t.getFullYear() === y && t.getMonth() === m - 1 && t.getDay() !== 0) return iso(t);
      const d = new Date(y, m - 1, 1);
      while (d.getDay() === 0) d.setDate(d.getDate() + 1);
      return iso(d);
    }
    function courseForm(r, g) {
      const isNew = !r?.id;
      const editable = isNew ? can("emploi_temps", "c") : can("emploi_temps", "u");
      const ids = r.id ? idsOf(r) : g?.twins || g?.ids || [];
      r = { heure_debut: "08:00", heure_fin: "10:00", site_id: state.site, session_id: state.session, ...r };
      const dayName = (d) => DAYS[parseDate(d).getDay()];
      const sesList = sortedSessions.filter((s) => s.statut !== "cloturee" || s.id === r.session_id);
      const knownModules = [...new Set(all.map((x) => x.module).filter(Boolean))].sort();
      const cList = coursList.filter((c) => c.actif !== false || c.id === r.cours_id).sort((a, b) => a.intitule.localeCompare(b.intitule));
      const fList = formList.filter((f) => f.actif !== false && (f.site_ids || []).includes(r.site_id) || f.id === r.formateur_id).sort((a, b) => a.nom.localeCompare(b.nom));
      const ses = sessions.find((s) => s.id === r.session_id);
      const defaultUntil = ses?.calendrier?.fin_cours || ses?.date_fin || iso(addMonths(parseDate(r.date), 1));
      formModal({
        title: isNew ? '<i class="fa-solid fa-calendar-plus c-primary"></i> Ajouter un cours' : editable ? "Modifier le cours" : "D\xE9tail du cours",
        size: "lg",
        submitLabel: isNew ? "Ajouter" : "Enregistrer",
        extraFooter: !isNew && can("emploi_temps", "d") ? '<button class="btn btn-ghost" type="button" id="del" style="margin-right:auto;color:var(--danger)"><i class="fa-regular fa-trash-can"></i> Supprimer</button>' : "",
        body: `<fieldset ${editable ? "" : "disabled"} style="border:0;padding:0;margin:0" class="stack">
        <div class="form-grid">
          <div class="field"><label for="c-cours">Cours (catalogue)</label><select class="select" id="c-cours" name="cours_id">${options(cList, r.cours_id, { label: "intitule", empty: cList.length ? "\u2014 Choisir un cours \u2014" : "\u2014 Catalogue vide \u2014" })}</select></div>
          <div class="field"><label for="c-mod">Intitul\xE9 affich\xE9 *</label><input class="input" id="c-mod" name="module" required maxlength="120" value="${esc(r.module || "")}" list="dl-mod" placeholder="Ex. Microsoft Word"><datalist id="dl-mod">${knownModules.map((x) => `<option value="${esc(x)}">`).join("")}</datalist></div>
          <div class="field"><label for="c-date">Date *</label><input class="input" type="date" name="date" id="c-date" required value="${esc(r.date)}"><span class="hint" id="c-day">${r.date ? dayName(r.date) : ""}</span></div>
          <div class="field"><label for="c-prof">Formateur *</label><select class="select" id="c-prof" name="formateur_id" required>${options(fList, r.formateur_id, { label: formateurName, empty: "\u2014 Choisir \u2014" })}</select>${!fList.length ? '<span class="hint c-danger">Aucun formateur pour ce site : ajoutez-le dans le menu Formateurs.</span>' : ""}</div>
          <div class="field"><label for="c-hd">D\xE9but *</label><input class="input" type="time" id="c-hd" name="heure_debut" required step="900" value="${esc(String(r.heure_debut).slice(0, 5))}"></div>
          <div class="field"><label for="c-hf">Fin *</label><input class="input" type="time" id="c-hf" name="heure_fin" required step="900" value="${esc(String(r.heure_fin).slice(0, 5))}"></div>
          <div class="field"><label for="c-salle">Salle</label><input class="input" id="c-salle" name="salle" maxlength="60" value="${esc(r.salle || "")}"></div>
          <div class="field"><label for="c-ses">Session *</label><select class="select" id="c-ses" name="session_id" required>${options(sesList, r.session_id)}</select></div>
          ${visibleSites.length > 1 ? `<div class="field"><label for="c-site">Site *</label><select class="select" id="c-site" name="site_id">${options(visibleSites, r.site_id)}</select></div>` : ""}
        </div>
        <div class="field"><label>Fili\xE8re(s) concern\xE9e(s) * <span class="hint">\u2014 cochez plusieurs fili\xE8res pour un cours commun (ex. AD &amp; SB)</span></label>
          ${filierePicker(filieres, secteurs, ids)}</div>
        ${isNew ? `<div class="form-section"><h4>R\xE9p\xE9tition</h4>
          <label class="flex"><span class="switch"><input type="checkbox" id="rep"><span></span></span><span class="small bold">R\xE9p\xE9ter chaque semaine (m\xEAme jour, m\xEAme horaire)</span></label>
          <div class="form-grid mt-1 hidden" id="rep-box"><div class="field"><label for="rep-until">Jusqu'au</label><input class="input" type="date" id="rep-until" value="${esc(defaultUntil)}"></div>
          <p class="small muted" style="align-self:center">Les jours f\xE9ri\xE9s et les cong\xE9s de la session sont saut\xE9s automatiquement.</p></div></div>` : `<label class="flex small"><input type="checkbox" id="apply-next"> Appliquer aussi aux cours identiques des semaines suivantes (m\xEAme module, m\xEAme jour, m\xEAme groupe)</label>`}
      </fieldset>`,
        onMount(form2, m) {
          if (!editable) m.el.querySelector("[data-submit]").remove();
          form2.querySelector("#c-date").oninput = (e) => {
            form2.querySelector("#c-day").textContent = e.target.value ? dayName(e.target.value) : "";
          };
          form2.querySelector("#rep")?.addEventListener("change", (e) => form2.querySelector("#rep-box").classList.toggle("hidden", !e.target.checked));
          bindPicker(form2);
          const cs = form2.querySelector("#c-cours");
          cs.onchange = () => {
            const c = C[cs.value];
            if (!c) return;
            form2.querySelector("#c-mod").value = c.intitule;
            if (c.formateur_id && !form2.formateur_id.value && [...form2.formateur_id.options].some((o) => o.value === c.formateur_id)) form2.formateur_id.value = c.formateur_id;
            if ((c.filiere_ids || []).length) form2.querySelectorAll("[name=fil]").forEach((x) => {
              x.checked = c.filiere_ids.includes(x.value);
              x.parentElement.classList.toggle("on", x.checked);
            });
          };
          m.el.querySelector("#del")?.addEventListener("click", async () => {
            const same = similar(r);
            let scope = "one";
            if (same.length) {
              const ok = await confirmDialog({ title: "Supprimer ce cours ?", message: `${esc(r.module)} \u2014 ${esc(dayName(r.date))} ${hh(r.heure_debut)}.<br>${same.length} cours identique(s) les semaines suivantes.`, confirmLabel: "Celui-ci et les suivants", cancelLabel: "Seulement celui-ci" });
              scope = ok ? "all" : "one";
            } else if (!await confirmDialog({ title: "Supprimer ce cours ?", message: `${esc(r.module)} \u2014 ${esc(dayName(r.date))} ${hh(r.heure_debut)}`, confirmLabel: "Supprimer" })) return;
            try {
              for (const x of [r, ...scope === "all" ? same : []]) await store.remove("schedules", x.id);
              store.log("suppression", "schedules", `Cours ${r.module} (${scope === "all" ? same.length + 1 : 1})`, r.site_id).catch(() => {
              });
              m.close();
              toast("Cours supprim\xE9");
              await load3();
              draw();
            } catch (err) {
              toast(err.message, "error");
            }
          });
        },
        async onSubmit(form2) {
          const fd = new FormData(form2);
          const filIds = fd.getAll("fil");
          if (!filIds.length) throw new Error("Cochez au moins une fili\xE8re.");
          const v = {
            module: fd.get("module").trim(),
            date: fd.get("date"),
            formateur_id: fd.get("formateur_id") || null,
            formateur: formateurShort(FM[fd.get("formateur_id")]) || null,
            cours_id: fd.get("cours_id") || null,
            salle: (fd.get("salle") || "").trim() || null,
            heure_debut: fd.get("heure_debut"),
            heure_fin: fd.get("heure_fin"),
            session_id: fd.get("session_id"),
            site_id: fd.get("site_id") || state.site,
            filiere_ids: filIds,
            filiere_id: filIds[0]
          };
          if (v.heure_fin <= v.heure_debut) throw new Error("L'heure de fin doit \xEAtre apr\xE8s l'heure de d\xE9but.");
          v.jour = parseDate(v.date).getDay();
          if (v.jour === 0) throw new Error("Pas de cours le dimanche.");
          const periods = sessionPeriods(sessions.find((s) => s.id === v.session_id));
          let dates = [v.date];
          if (isNew && form2.querySelector("#rep")?.checked) {
            const until = form2.querySelector("#rep-until").value;
            if (!until || until < v.date) throw new Error("Date de fin de r\xE9p\xE9tition invalide.");
            dates = [];
            for (let d = parseDate(v.date); iso(d) <= until; d = addDays(d, 7)) if (!dayStatus(iso(d), feries, periods, v.site_id)?.blocking) dates.push(iso(d));
            if (!dates.length) throw new Error("Aucune date disponible sur cette p\xE9riode.");
          } else {
            const st = dayStatus(v.date, feries, periods, v.site_id);
            if (st?.blocking && !await confirmDialog({ title: "Jour non ouvr\xE9", message: `Le ${esc(v.date.split("-").reverse().join("/"))} : <b>${esc(st.label.replace("\n", " \u2014 "))}</b>.<br>Ajouter le cours quand m\xEAme ?`, confirmLabel: "Ajouter", tone: "warning", icon: "fa-triangle-exclamation" })) throw new Error("Enregistrement annul\xE9");
          }
          const clash = all.find((x) => x.id !== r.id && dates.includes(x.date) && x.heure_debut < v.heure_fin && v.heure_debut < x.heure_fin && (v.formateur_id && x.formateur_id === v.formateur_id || v.salle && x.site_id === v.site_id && x.salle?.toLowerCase() === v.salle.toLowerCase()));
          if (clash) {
            const who = v.formateur_id && clash.formateur_id === v.formateur_id ? v.formateur : `La salle ${v.salle}`;
            if (!await confirmDialog({ title: "Conflit d\xE9tect\xE9", message: `${esc(who)} est d\xE9j\xE0 pris(e) le ${esc(clash.date.split("-").reverse().join("/"))} : <b>${esc(clash.module)}</b> (${hh(clash.heure_debut)}-${hh(clash.heure_fin)}, ${esc(sig(idsOf(clash)))}).<br>Enregistrer quand m\xEAme ?`, confirmLabel: "Enregistrer", tone: "warning", icon: "fa-triangle-exclamation" })) throw new Error("Enregistrement annul\xE9");
          }
          if (isNew) {
            if (dates.length === 1) await store.insert("schedules", v, `Cours ${v.module} \u2014 ${v.date}`);
            else {
              await store.insertMany("schedules", dates.map((date) => ({ ...v, date, jour: parseDate(date).getDay() })));
              store.log("cr\xE9ation", "schedules", `Cours ${v.module} \xD7 ${dates.length}`, v.site_id).catch(() => {
              });
            }
            toast(dates.length > 1 ? `${dates.length} cours ajout\xE9s` : "Cours ajout\xE9");
          } else {
            const same = form2.querySelector("#apply-next")?.checked ? similar(r) : [];
            await store.update("schedules", r.id, v, `Cours ${v.module} \u2014 ${v.date}`);
            const shift = Math.round((parseDate(v.date) - parseDate(r.date)) / 864e5);
            const { date: _d, ...rest } = v;
            for (const x of same) {
              const nd = iso(addDays(parseDate(x.date), shift));
              await store.update("schedules", x.id, { ...rest, date: nd, jour: parseDate(nd).getDay() });
            }
            toast(same.length ? `${same.length + 1} cours modifi\xE9s` : "Cours modifi\xE9");
          }
          if (!v.filiere_ids.includes(state.fil)) {
            state.fil = v.filiere_ids[0];
            localStorage.setItem("ctech.tt.fil", state.fil);
          }
          state.site = v.site_id;
          state.session = v.session_id;
          state.month = v.date.slice(0, 7);
          await load3();
          draw();
        }
      });
    }
    function similar(r) {
      const k2 = groupKey(idsOf(r));
      return all.filter((x) => x.id !== r.id && x.date > r.date && x.site_id === r.site_id && x.session_id === r.session_id && x.module === r.module && x.heure_debut === r.heure_debut && parseDate(x.date).getDay() === parseDate(r.date).getDay() && groupKey(idsOf(x)) === k2);
    }
    async function copyPrevWeek(monday, g) {
      const prevMon = addDays(monday, -7);
      const src = rowsFor(g?.ids).filter((r) => r.date >= iso(prevMon) && r.date <= iso(addDays(prevMon, 5)));
      if (!src.length) return toast("La semaine pr\xE9c\xE9dente ne contient aucun cours pour cette fili\xE8re", "info");
      const periods = sessionPeriods(sessions.find((s) => s.id === state.session));
      const existing = new Set(scoped().map((r) => `${r.date}|${r.heure_debut}|${r.module}|${groupKey(idsOf(r))}`));
      const toCreate = src.map((r) => ({ ...r, date: iso(addDays(parseDate(r.date), 7)) })).filter((r) => !existing.has(`${r.date}|${r.heure_debut}|${r.module}|${groupKey(idsOf(r))}`) && !dayStatus(r.date, feries, periods, r.site_id)?.blocking).map(({ id, created_at, updated_at, ...rest }) => rest);
      if (!toCreate.length) return toast("Rien \xE0 copier (cours d\xE9j\xE0 pr\xE9sents ou jours f\xE9ri\xE9s)", "info");
      if (!await confirmDialog({ title: "Copier la semaine pr\xE9c\xE9dente ?", message: `${toCreate.length} cours seront ajout\xE9s \xE0 la semaine du ${ddmm(monday)}.`, confirmLabel: "Copier", tone: "primary", icon: "fa-copy" })) return;
      try {
        await store.insertMany("schedules", toCreate);
        store.log("cr\xE9ation", "schedules", `Copie de semaine (${toCreate.length} cours)`, state.site).catch(() => {
        });
        toast(`${toCreate.length} cours copi\xE9s`);
        await load3();
        draw();
      } catch (err) {
        toast(err.message, "error");
      }
    }
    function printMenu(anchor, g) {
      const dd = dropdown(anchor, `<button data-p="one"><i class="fa-solid fa-file"></i> ${state.formateur ? "Ce formateur" : "Cette fili\xE8re"} \u2014 ce mois</button>
      <button data-p="all"><i class="fa-solid fa-copy"></i> Toutes les fili\xE8res du site \u2014 ce mois</button>
      <button data-p="cal"><i class="fa-solid fa-calendar-days"></i> Calendrier de formation de la session</button>`);
      dd.addEventListener("click", async (e) => {
        const p = e.target.closest("[data-p]")?.dataset.p;
        if (!p) return;
        const settings = await store.settings();
        const ses = sessions.find((s) => s.id === state.session);
        if (p === "cal") return printHTML(calendarHTML(ses, settings, sites), { title: "Calendrier de formation" });
        let list2;
        if (p === "one") list2 = [state.formateur ? { ids: null, label: `Formateur : ${formateurOptions().find((x) => x.v === state.formateur)?.l || ""}`, formateur: state.formateur } : { ids: g.twins, label: g.label }];
        else {
          const seen = /* @__PURE__ */ new Map();
          for (const { f } of filiereList()) {
            const sg = monthSig(f.id);
            if (!sg) continue;
            if (!seen.has(sg)) seen.set(sg, []);
            seen.get(sg).push(f.id);
          }
          list2 = [...seen.values()].map((ids) => ({ ids, label: label(ids) }));
        }
        if (!list2.length || !rowsFor(list2[0].ids, list2[0].formateur).some((r) => r.date.startsWith(state.month))) return toast("Aucun cours \xE0 imprimer ce mois-ci", "info");
        printHTML(list2.map((x) => monthDoc(x, ses, settings)).join(""), { title: p === "all" ? `Emplois du temps \u2014 ${list2.length} page(s)` : `Emploi du temps \u2014 ${list2[0].label}` });
      });
    }
    function monthDoc(g, ses, settings) {
      const [y, m] = state.month.split("-").map(Number);
      const rows = rowsFor(g.ids, g.formateur);
      const periods = sessionPeriods(ses);
      const green = !g.formateur && isGreen(g.ids);
      const notes = (settings.note_emploi_temps || "Pour des raisons organisationnelles, cet emploi du temps peut \xEAtre modifi\xE9.").split("\n").filter(Boolean);
      const wk = weeksOfMonth(y, m - 1);
      return `<div class="od-page tt-doc ${green ? "green" : ""} ${wk.length > 4 ? "w5" : ""}">
      ${docHeader(settings)}
      <div class="od-title"><div class="od-title-main">EMPLOIS DU TEMPS ${esc(sessionTitle(ses?.nom))}</div><div class="od-title-sub">${esc((g.label || "").toUpperCase())}</div></div>
      ${wk.map((w) => {
        const sat = addDays(w, 5);
        return `<div class="od-week"><div class="od-weekbar">SEMAINE DU ${ddmm(w)} AU ${ddmm(sat)}/${sat.getFullYear()}</div>
          <table class="od-tt"><thead><tr>${JOURS.map((j) => `<th>${DAYS[j].toUpperCase()}</th>`).join("")}</tr></thead><tbody><tr>
          ${JOURS.map((j) => {
          const ds = iso(addDays(w, j - 1));
          const list2 = rows.filter((r) => r.date === ds).sort((a, b) => a.heure_debut.localeCompare(b.heure_debut));
          const st = dayStatus(ds, feries, periods, state.site);
          if (st && !list2.length) {
            const t = PERIOD_TONES[st.tone];
            return `<td class="st" style="background:${t.bg};color:${t.fg}">${esc(st.label).replace(/\n/g, "<br>")}</td>`;
          }
          if (!list2.length) return '<td class="off"></td>';
          return `<td class="${list2.length > 1 ? "multi" : ""}">${list2.map((r) => `<div class="od-c"><div class="od-mod">${esc(r.module)}</div><div class="od-h"><span>${hh(r.heure_debut)}-${hh(r.heure_fin)}</span></div><div class="od-prof">${esc(profOf(r))}</div>${g.formateur ? `<div class="od-grp">${esc(sig(idsOf(r)))}</div>` : idsOf(r).some((id) => !(g.ids || []).includes(id)) ? `<div class="od-grp">Commun : ${esc(sig(idsOf(r)))}</div>` : ""}</div>`).join("")}</td>`;
        }).join("")}</tr></tbody></table></div>`;
      }).join("")}
      <div class="od-nb"><u>N.B</u> :<ul>${notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>
      ${docFooter(sites)}
    </div>`;
    }
    async function showCalendar() {
      const ses = sessions.find((s) => s.id === state.session);
      if (!ses) return toast("Choisissez une session", "info");
      const settings = await store.settings();
      const has = Object.values(ses.calendrier || {}).some(Boolean);
      const m = modal({
        title: `<i class="fa-solid fa-calendar-days c-primary"></i> Calendrier \u2014 ${esc(ses.nom)}`,
        size: "lg",
        body: has ? `<div class="cal-preview">${calendarHTML(ses, settings, sites)}</div>` : empty("Le calendrier de cette session n'est pas encore renseign\xE9.", "fa-calendar-xmark"),
        footer: `<button class="btn btn-ghost" data-close>Fermer</button>${isSuper() ? '<a class="btn btn-ghost" href="#/parametres?tab=sessions"><i class="fa-solid fa-pen"></i> Modifier dans Param\xE8tres</a>' : ""}${has ? '<button class="btn btn-primary" id="pcal"><i class="fa-solid fa-print"></i> Imprimer</button>' : ""}`
      });
      m.el.querySelector("#pcal")?.addEventListener("click", () => printHTML(calendarHTML(ses, settings, sites)));
      m.el.querySelectorAll('a[href^="#/"]').forEach((a) => a.addEventListener("click", () => m.close()));
    }
    function feriesModal() {
      const canAdd = isSuper() || can("emploi_temps", "c");
      const year = Number(state.month.slice(0, 4));
      const typeLabel = { ferie: "Jour f\xE9ri\xE9", evenement: "\xC9v\xE9nement", fermeture: "Fermeture du centre" };
      const m = modal({ title: '<i class="fa-solid fa-umbrella-beach c-accent"></i> Jours f\xE9ri\xE9s & fermetures', size: "lg", body: "", footer: '<button class="btn btn-ghost" data-close>Fermer</button>' });
      const paint = () => {
        const list2 = feries.filter((f) => Number(f.date.slice(0, 4)) >= year - 1 && Number(f.date.slice(0, 4)) <= year + 1).sort((a, b) => a.date.localeCompare(b.date));
        m.body.innerHTML = `<p class="small muted mb-2">Ces journ\xE9es apparaissent dans tous les emplois du temps et sont saut\xE9es lors des r\xE9p\xE9titions de cours.${isSuper() ? "" : " Vous pouvez ajouter des \xE9v\xE9nements ou fermetures pour votre site."}</p>
        ${canAdd ? `<form id="jf" class="jf-form mb-2">
          <div class="field"><label for="jf-d">Date</label><input class="input" id="jf-d" type="date" name="date" required></div>
          <div class="field"><label for="jf-l">Libell\xE9</label><input class="input" id="jf-l" name="libelle" required maxlength="80" placeholder="Ex. F\xEAte de la R\xE9publique"></div>
          <div class="field"><label for="jf-t">Type</label><select class="select" id="jf-t" name="type">${Object.entries(typeLabel).map(([k2, v]) => `<option value="${k2}">${v}</option>`).join("")}</select></div>
          ${isSuper() ? `<div class="field"><label for="jf-s">Port\xE9e</label><select class="select" id="jf-s" name="site"><option value="">Tous les sites</option>${options(sites, "")}</select></div>` : ""}
          <button class="btn btn-primary" type="submit" aria-label="Ajouter"><i class="fa-solid fa-plus"></i> Ajouter</button></form>` : ""}
        <div class="list">${list2.map((f) => {
          const d = parseDate(f.date);
          const t = PERIOD_TONES[f.type || "ferie"];
          const canDel = isSuper() || f.site_id && f.site_id === me().site_id && can("emploi_temps", "d");
          return `<div class="list-item"><span class="kpi-icon" style="background:${t.screen};color:#fff;flex-direction:column;line-height:1"><b>${d.getDate()}</b><span class="tiny">${MONTHS[d.getMonth()].slice(0, 4)}</span></span>
            <span class="grow"><b>${esc(f.libelle)}</b><span>${DAYS[d.getDay()]} ${esc(f.date.split("-").reverse().join("/"))} \xB7 ${typeLabel[f.type || "ferie"]} \xB7 ${f.site_id ? esc(app2.siteName(f.site_id)) : "Tous les sites"}</span></span>
            ${canDel ? `<button class="icon-btn sm" data-jfdel="${f.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}</div>`;
        }).join("") || empty("Aucun jour f\xE9ri\xE9")}</div>`;
        m.body.querySelector("#jf")?.addEventListener("submit", async (e) => {
          e.preventDefault();
          const f = e.currentTarget;
          try {
            const site_id = isSuper() ? f.site?.value || null : me().site_id;
            await store.insert("jours_feries", { date: f.date.value, libelle: f.libelle.value.trim(), type: f.type.value, site_id }, `Jour f\xE9ri\xE9 ${f.libelle.value}`);
            await load3();
            paint();
            draw();
            toast("Ajout\xE9");
          } catch (err) {
            toast(err.message, "error");
          }
        });
        m.body.querySelectorAll("[data-jfdel]").forEach((b) => b.onclick = async () => {
          if (!await confirmDialog({ title: "Supprimer cette journ\xE9e ?", confirmLabel: "Supprimer" })) return;
          try {
            await store.remove("jours_feries", b.dataset.jfdel);
            await load3();
            paint();
            draw();
            toast("Supprim\xE9");
          } catch (err) {
            toast(err.message, "error");
          }
        });
      };
      paint();
    }
    draw();
  }
  var JOURS, ddmm, hh, addDays, mondayOf, toMin2, groupKey, idsOf;
  var init_planning = __esm({
    "public/js/pages/planning.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_print();
      init_calendar();
      init_teaching();
      JOURS = [1, 2, 3, 4, 5, 6];
      ddmm = (d) => `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
      hh = (t) => String(t || "").slice(0, 5).replace(":", "H");
      addDays = (d, n) => {
        const x = new Date(d);
        x.setDate(x.getDate() + n);
        return x;
      };
      mondayOf = (d) => {
        const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
        x.setDate(x.getDate() - (x.getDay() + 6) % 7);
        return x;
      };
      toMin2 = (t) => {
        const [h, m] = String(t || "0:0").split(":").map(Number);
        return h * 60 + (m || 0);
      };
      groupKey = (ids) => [...new Set(ids || [])].sort().join("+");
      idsOf = (r) => (r.filiere_ids?.length ? r.filiere_ids : [r.filiere_id]).filter(Boolean);
    }
  });

  // public/js/pages/cours.js
  var cours_exports = {};
  __export(cours_exports, {
    render: () => render6
  });
  async function render6({ el, app: app2 }) {
    let q = "", fil = "";
    const [secteurs, filieres] = await store.many("secteurs", "filieres");
    const F2 = byId(filieres);
    async function draw() {
      const [cours, formateurs, schedules, emargements] = await store.many("cours", "formateurs", "schedules", "emargements");
      const FM = byId(formateurs);
      let list2 = [...cours];
      if (fil) list2 = list2.filter((c) => (c.filiere_ids || []).includes(fil));
      if (q) {
        const n = normalize(q);
        list2 = list2.filter((c) => normalize(`${c.intitule} ${c.code || ""} ${c.description || ""}`).includes(n));
      }
      list2.sort((a, b) => (b.actif !== false) - (a.actif !== false) || a.intitule.localeCompare(b.intitule));
      const sch = app2.bySite(schedules), ema = app2.bySite(emargements);
      const hours = (rows) => Math.round(sum(rows, (r) => dureeMin(r.heure_debut, r.heure_fin)) / 60 * 10) / 10;
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Scolarit\xE9 \xB7 catalogue des modules enseign\xE9s</p><h1>Cours</h1></div>
        <div class="page-actions"><button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button>
          ${can("cours", "c") ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-plus"></i> Nouveau cours</button>' : ""}</div></div>
      <div class="card solid">
        <div class="filters mb-2"><div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Intitul\xE9, code\u2026" value="${esc(q)}" aria-label="Rechercher"></div>
          <select class="select" id="f-fil" aria-label="Fili\xE8re"><option value="">Toutes les fili\xE8res</option>${options([...filieres].sort((a, b) => a.nom.localeCompare(b.nom)), fil, { label: (f) => `${f.nom}${f.sigle ? ` (${f.sigle})` : ""}` })}</select>
          <span class="small muted">${list2.length} cours</span></div>
        ${list2.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Cours</th><th>Fili\xE8re(s)</th><th>Formateur</th><th>Volume pr\xE9vu</th><th>Programm\xE9</th><th>R\xE9alis\xE9</th><th></th></tr></thead><tbody>
          ${list2.map((c) => {
        const s = sch.filter((x) => x.cours_id === c.id), e = ema.filter((x) => x.cours_id === c.id);
        const done = hours(e), vol = Number(c.volume_horaire) || 0;
        return `<tr style="${c.actif === false ? "opacity:.55" : ""}"><td class="cell-main"><b>${esc(c.intitule)}</b>${c.code ? ` <span class="tag">${esc(c.code)}</span>` : ""}${c.description ? `<div class="small muted truncate" style="max-width:22rem">${esc(c.description)}</div>` : ""}</td>
              <td data-label="Fili\xE8res">${filieresChips(c.filiere_ids, F2) || '<span class="muted">\u2014</span>'}${(c.filiere_ids || []).length > 1 ? '<div class="tiny muted">cours commun</div>' : ""}</td>
              <td data-label="Formateur" class="small">${esc(formateurName(FM[c.formateur_id]) || "\u2014")}</td>
              <td data-label="Volume">${vol ? vol + " h" : "\u2014"}</td>
              <td data-label="Programm\xE9">${hours(s)} h <span class="tiny muted">(${s.length})</span></td>
              <td data-label="R\xE9alis\xE9" style="min-width:7rem">${done} h${vol ? `<div class="progress mt-1"><span style="width:${Math.min(100, done / vol * 100)}%"></span></div>` : ""}</td>
              <td><div class="actions">${can("cours", "u") ? `<button class="icon-btn sm" data-edit="${c.id}" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ""}
                ${can("cours", "d") ? `<button class="icon-btn sm" data-del="${c.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}</div></td></tr>`;
      }).join("")}</tbody></table></div>` : empty("Aucun cours au catalogue", "fa-book-open", can("cours", "c") ? '<button class="btn btn-primary" data-add>Cr\xE9er un cours</button>' : "")}
      </div>`;
      el.querySelector("#q").addEventListener("input", (e) => {
        q = e.target.value;
        draw().then(() => {
          const i = el.querySelector("#q");
          i.focus();
          i.setSelectionRange(q.length, q.length);
        });
      });
      el.querySelector("#f-fil").onchange = (e) => {
        fil = e.target.value;
        draw();
      };
      el.querySelectorAll("#add,[data-add]").forEach((b) => b.onclick = () => form2(null, formateurs));
      el.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => form2(cours.find((c) => c.id === b.dataset.edit), formateurs));
      el.querySelectorAll("[data-del]").forEach((b) => b.onclick = async () => {
        const c = cours.find((x) => x.id === b.dataset.del);
        const used = schedules.filter((s) => s.cours_id === c.id).length + emargements.filter((s) => s.cours_id === c.id).length;
        if (!await confirmDialog({ title: "Supprimer ce cours ?", message: `<b>${esc(c.intitule)}</b>${used ? `<br>${used} s\xE9ance(s) y font r\xE9f\xE9rence : elles seront conserv\xE9es mais d\xE9tach\xE9es du catalogue.` : ""}`, confirmLabel: "Supprimer" })) return;
        try {
          await store.remove("cours", c.id, `Cours ${c.intitule}`);
          toast("Cours supprim\xE9");
          draw();
        } catch (e) {
          toast(e.message, "error");
        }
      });
      el.querySelector("#csv").onclick = () => downloadCSV(`cours-${iso()}.csv`, list2, [
        { label: "Intitul\xE9", value: "intitule" },
        { label: "Code", value: "code" },
        { label: "Fili\xE8res", value: (c) => (c.filiere_ids || []).map((id) => F2[id]?.sigle || F2[id]?.nom).join(" & ") },
        { label: "Volume horaire", value: "volume_horaire" },
        { label: "Formateur", value: (c) => formateurName(FM[c.formateur_id]) }
      ]);
    }
    function form2(c, formateurs) {
      const isNew = !c;
      c = c || { filiere_ids: fil ? [fil] : [], actif: true };
      formModal({
        title: isNew ? '<i class="fa-solid fa-book-open c-primary"></i> Nouveau cours' : `Modifier \u2014 ${esc(c.intitule)}`,
        size: "lg",
        body: `<div class="stack"><div class="form-grid">
        <div class="field"><label for="c-int">Intitul\xE9 *</label><input class="input" id="c-int" name="intitule" required maxlength="120" value="${esc(c.intitule || "")}" placeholder="Ex. Microsoft Word"></div>
        <div class="field"><label for="c-code">Code</label><input class="input" id="c-code" name="code" maxlength="20" value="${esc(c.code || "")}" placeholder="Ex. BUR-01"></div>
        <div class="field"><label for="c-vol">Volume horaire pr\xE9vu (h)</label><input class="input" id="c-vol" name="volume_horaire" type="number" min="0" step="0.5" value="${c.volume_horaire ?? ""}"></div>
        <div class="field"><label for="c-for">Formateur principal</label><select class="select" id="c-for" name="formateur_id">${options(formateurs.filter((f) => f.actif !== false || f.id === c.formateur_id).sort((a, b) => a.nom.localeCompare(b.nom)), c.formateur_id, { label: formateurName, empty: "\u2014 Aucun \u2014" })}</select></div>
        <div class="field full"><label for="c-desc">Description / objectifs</label><textarea class="textarea" id="c-desc" name="description">${esc(c.description || "")}</textarea></div>
        <label class="field full flex"><span class="switch"><input type="checkbox" name="actif" ${c.actif !== false ? "checked" : ""}><span></span></span><span class="small bold">Cours actif</span></label></div>
        <div class="field"><label>Fili\xE8re(s) qui suivent ce cours * <span class="hint">\u2014 plusieurs fili\xE8res = cours commun (ex. AD &amp; SB)</span></label>
        ${filierePicker(filieres, secteurs, c.filiere_ids || [])}</div></div>`,
        onMount(fm) {
          bindPicker(fm);
        },
        async onSubmit(fm) {
          const filiere_ids = pickedIds(fm);
          if (!filiere_ids.length) throw new Error("Cochez au moins une fili\xE8re.");
          const v = {
            intitule: fm.intitule.value.trim(),
            code: fm.code.value.trim() || null,
            volume_horaire: fm.volume_horaire.value === "" ? null : Number(fm.volume_horaire.value),
            formateur_id: fm.formateur_id.value || null,
            description: fm.description.value.trim() || null,
            actif: fm.actif.checked,
            filiere_ids
          };
          if (isNew) await store.insert("cours", v, `Cours ${v.intitule}`);
          else await store.update("cours", c.id, v, `Cours ${v.intitule}`);
          toast("Cours enregistr\xE9");
          draw();
        }
      });
    }
    await draw();
  }
  var init_cours = __esm({
    "public/js/pages/cours.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_teaching();
    }
  });

  // public/js/pages/formateurs.js
  var formateurs_exports = {};
  __export(formateurs_exports, {
    render: () => render7
  });
  async function render7({ el, app: app2 }) {
    let q = "", showInactive = false;
    const [sites, settings] = await Promise.all([store.all("sites"), store.settings()]);
    const siteName = (id) => sites.find((s) => s.id === id)?.nom || id;
    async function draw() {
      const [formateurs, pointages, cours, schedules] = await store.many("formateurs", "pointages", "cours", "schedules");
      let list2 = formateurs.filter((f) => !app2.site || (f.site_ids || []).includes(app2.site));
      if (!showInactive) list2 = list2.filter((f) => f.actif !== false);
      if (q) {
        const n = normalize(q);
        list2 = list2.filter((f) => normalize(`${f.nom} ${f.prenom} ${f.telephone} ${f.specialites}`).includes(n));
      }
      list2.sort((a, b) => a.nom.localeCompare(b.nom));
      const pt = (id) => pointages.filter((p) => p.formateur_id === id);
      const month = iso().slice(0, 7);
      const totals = { du: sum(pointages.filter((p) => p.statut !== "paye"), (p) => p.montant), mois: sum(pointages.filter((p) => p.date.startsWith(month)), (p) => p.montant) };
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Scolarit\xE9 \xB7 intervenants de l'Institut</p><h1>Formateurs</h1></div>
        <div class="page-actions">
          <button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button>
          ${can("formateurs", "c") ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-user-plus"></i> Nouveau formateur</button>' : ""}
        </div></div>
      <div class="grid grid-3" style="margin-bottom:1.25rem">
        <div class="card kpi"><div class="kpi-top"><span class="kpi-label">Formateurs actifs</span><span class="kpi-icon tone-primary"><i class="fa-solid fa-chalkboard-user"></i></span></div><div class="kpi-value">${formateurs.filter((f) => f.actif !== false).length}</div><div class="kpi-foot">${cours.length} cours au catalogue</div></div>
        <div class="card kpi"><div class="kpi-top"><span class="kpi-label">Point\xE9 ce mois</span><span class="kpi-icon tone-accent"><i class="fa-solid fa-user-clock"></i></span></div><div class="kpi-value" style="font-size:1.5rem">${fcfa(totals.mois)}</div><div class="kpi-foot">1 s\xE9ance de ${Math.round((settings.duree_seance_min || 120) / 60)} h = ${fcfa(settings.taux_seance || DEFAULT_TAUX)}</div></div>
        <div class="card kpi"><div class="kpi-top"><span class="kpi-label">Reste \xE0 payer</span><span class="kpi-icon tone-danger"><i class="fa-solid fa-hand-holding-dollar"></i></span></div><div class="kpi-value" style="font-size:1.5rem">${fcfa(totals.du)}</div><div class="kpi-foot"><a href="#/scolarite/pointage">Voir le pointage</a></div></div>
      </div>
      <div class="card solid">
        <div class="filters mb-2"><div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Nom, t\xE9l\xE9phone, sp\xE9cialit\xE9\u2026" value="${esc(q)}" aria-label="Rechercher"></div>
          <label class="chip-check"><input type="checkbox" id="inact" ${showInactive ? "checked" : ""}> Afficher les inactifs</label></div>
        ${list2.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Formateur</th><th>Sp\xE9cialit\xE9s</th><th>Sites</th><th>Taux / s\xE9ance</th><th>S\xE9ances</th><th class="text-right">Cumul point\xE9</th><th class="text-right">Reste \xE0 payer</th><th></th></tr></thead><tbody>
          ${list2.map((f) => {
        const p = pt(f.id);
        const due = sum(p.filter((x) => x.statut !== "paye"), (x) => x.montant);
        const nbCours = schedules.filter((s) => s.formateur_id === f.id && s.date >= iso()).length;
        return `<tr style="${f.actif === false ? "opacity:.55" : ""}"><td class="cell-main"><div class="person">${avatar(`${f.prenom || ""} ${f.nom}`, f.photo)}<span><b>${esc(formateurName(f))}</b><span>${esc(f.telephone || "")}${f.email ? " \xB7 " + esc(f.email) : ""}</span></span></div></td>
              <td data-label="Sp\xE9cialit\xE9s" class="small">${esc(f.specialites || "\u2014")}</td>
              <td data-label="Sites" class="small">${(f.site_ids || []).map((id) => `<span class="tag">${esc(siteName(id))}</span>`).join(" ")}</td>
              <td data-label="Taux">${fcfa(tauxFor(f, settings))}${f.taux_seance ? "" : '<div class="tiny muted">taux standard</div>'}</td>
              <td data-label="S\xE9ances">${nbS(sum(p, (x) => x.nb_seances))}<div class="tiny muted">${nbCours} cours \xE0 venir</div></td>
              <td data-label="Cumul" class="text-right bold">${fcfa(sum(p, (x) => x.montant))}</td>
              <td data-label="Reste" class="text-right ${due ? "c-danger bold" : "muted"}">${fcfa(due)}</td>
              <td><div class="actions">
                ${can("pointage", "r") ? `<a class="icon-btn sm" href="#/scolarite/pointage?formateur=${f.id}" title="Pointages et salaire" aria-label="Pointages"><i class="fa-solid fa-user-clock"></i></a>` : ""}
                ${can("formateurs", "u") ? `<button class="icon-btn sm" data-edit="${f.id}" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ""}
                ${can("formateurs", "d") ? `<button class="icon-btn sm" data-del="${f.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}</div></td></tr>`;
      }).join("")}</tbody></table></div>` : empty("Aucun formateur enregistr\xE9", "fa-chalkboard-user", can("formateurs", "c") ? '<button class="btn btn-primary" data-add>Ajouter un formateur</button>' : "")}
      </div>`;
      el.querySelector("#q").addEventListener("input", (e) => {
        q = e.target.value;
        draw().then(() => {
          const i = el.querySelector("#q");
          i.focus();
          i.setSelectionRange(q.length, q.length);
        });
      });
      el.querySelector("#inact").onchange = (e) => {
        showInactive = e.target.checked;
        draw();
      };
      el.querySelectorAll("#add,[data-add]").forEach((b) => b.onclick = () => form2());
      el.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => form2(formateurs.find((f) => f.id === b.dataset.edit)));
      el.querySelectorAll("[data-del]").forEach((b) => b.onclick = async () => {
        const f = formateurs.find((x) => x.id === b.dataset.del);
        if (pt(f.id).length) return toast("Ce formateur a des pointages : d\xE9sactivez-le plut\xF4t que de le supprimer.", "error", 5e3);
        if (!await confirmDialog({ title: "Supprimer ce formateur ?", message: `<b>${esc(formateurName(f))}</b>`, confirmLabel: "Supprimer" })) return;
        try {
          await store.remove("formateurs", f.id, `Formateur ${formateurName(f)}`);
          toast("Formateur supprim\xE9");
          draw();
        } catch (e) {
          toast(e.message, "error");
        }
      });
      el.querySelector("#csv").onclick = () => downloadCSV(`formateurs-${iso()}.csv`, list2, [
        { label: "Civilit\xE9", value: "civilite" },
        { label: "Nom", value: "nom" },
        { label: "Pr\xE9nom", value: "prenom" },
        { label: "T\xE9l\xE9phone", value: "telephone" },
        { label: "Email", value: "email" },
        { label: "Sp\xE9cialit\xE9s", value: "specialites" },
        { label: "Sites", value: (f) => (f.site_ids || []).map(siteName).join(", ") },
        { label: "Taux s\xE9ance", value: (f) => tauxFor(f, settings) },
        { label: "Cumul point\xE9", value: (f) => sum(pt(f.id), (x) => x.montant) },
        { label: "Reste \xE0 payer", value: (f) => sum(pt(f.id).filter((x) => x.statut !== "paye"), (x) => x.montant) }
      ]);
    }
    function form2(f) {
      const isNew = !f;
      const mySite = me().site_id;
      const siteList = isSuper() ? sites : sites.filter((s) => s.id === mySite);
      f = f || { civilite: "M.", site_ids: app2.site ? [app2.site] : mySite ? [mySite] : [], actif: true, mode_paiement: "especes" };
      formModal({
        title: isNew ? '<i class="fa-solid fa-user-plus c-primary"></i> Nouveau formateur' : `Modifier \u2014 ${esc(formateurName(f))}`,
        size: "lg",
        body: `<div class="form-grid">
        <div class="field"><label for="f-civ">Civilit\xE9</label><select class="select" id="f-civ" name="civilite">${["M.", "Mme", "Mlle", "Dr", "Ing."].map((c) => `<option ${f.civilite === c ? "selected" : ""}>${c}</option>`).join("")}</select></div>
        <div class="field"><label for="f-nom">Nom *</label><input class="input" id="f-nom" name="nom" required maxlength="60" value="${esc(f.nom || "")}" style="text-transform:uppercase"></div>
        <div class="field"><label for="f-pre">Pr\xE9nom(s)</label><input class="input" id="f-pre" name="prenom" maxlength="60" value="${esc(f.prenom || "")}"></div>
        <div class="field"><label for="f-tel">T\xE9l\xE9phone</label><input class="input" id="f-tel" name="telephone" type="tel" value="${esc(f.telephone || "+242 ")}"></div>
        <div class="field"><label for="f-mail">Email</label><input class="input" id="f-mail" name="email" type="email" value="${esc(f.email || "")}"></div>
        <div class="field"><label for="f-adr">Adresse</label><input class="input" id="f-adr" name="adresse" value="${esc(f.adresse || "")}"></div>
        <div class="field full"><label for="f-spe">Sp\xE9cialit\xE9s / modules enseign\xE9s</label><input class="input" id="f-spe" name="specialites" value="${esc(f.specialites || "")}" placeholder="Ex. Microsoft Word, Comptabilit\xE9, Communication\u2026"></div>
        <div class="field full"><label>Sites d'intervention *</label><div class="fil-picker">${siteList.map((s) => `<label class="chip-check ${(f.site_ids || []).includes(s.id) ? "on" : ""}"><input type="checkbox" name="site" value="${s.id}" ${(f.site_ids || []).includes(s.id) || siteList.length === 1 ? "checked" : ""} ${siteList.length === 1 ? "disabled" : ""}> ${esc(s.nom)} <span class="tiny muted">${esc(s.ville)}</span></label>`).join("")}</div></div>
        <div class="field"><label for="f-taux">Taux de la s\xE9ance (FCFA)</label><input class="input" id="f-taux" name="taux_seance" type="number" min="0" step="500" value="${f.taux_seance ?? ""}" placeholder="${settings.taux_seance || DEFAULT_TAUX} (taux standard)"><span class="hint">Laisser vide pour appliquer le taux standard de l'institut</span></div>
        <div class="field"><label for="f-mode">Mode de paiement habituel</label><select class="select" id="f-mode" name="mode_paiement">${Object.entries(MODES_PAIEMENT).map(([k2, v]) => `<option value="${k2}" ${f.mode_paiement === k2 ? "selected" : ""}>${v.label}</option>`).join("")}</select></div>
        <div class="field full"><label for="f-obs">Observations</label><textarea class="textarea" id="f-obs" name="observations">${esc(f.observations || "")}</textarea></div>
        <label class="field full flex"><span class="switch"><input type="checkbox" name="actif" ${f.actif !== false ? "checked" : ""}><span></span></span><span class="small bold">Formateur actif</span></label>
      </div>`,
        onMount(fm) {
          fm.querySelectorAll("[name=site]").forEach((c) => c.onchange = () => c.parentElement.classList.toggle("on", c.checked));
        },
        async onSubmit(fm) {
          const site_ids = siteList.length === 1 ? [siteList[0].id] : [...fm.querySelectorAll("[name=site]:checked")].map((c) => c.value);
          if (!site_ids.length) throw new Error("Choisissez au moins un site.");
          const v = {
            civilite: fm.civilite.value,
            nom: fm.nom.value.trim().toUpperCase(),
            prenom: fm.prenom.value.trim() || null,
            telephone: fm.telephone.value.trim().replace(/^\+242$/, "") || null,
            email: fm.email.value.trim() || null,
            adresse: fm.adresse.value.trim() || null,
            specialites: fm.specialites.value.trim() || null,
            site_ids,
            taux_seance: fm.taux_seance.value === "" ? null : Number(fm.taux_seance.value),
            mode_paiement: fm.mode_paiement.value,
            observations: fm.observations.value.trim() || null,
            actif: fm.actif.checked
          };
          if (isNew) await store.insert("formateurs", v, `Formateur ${formateurName(v)}`);
          else await store.update("formateurs", f.id, v, `Formateur ${formateurName(v)}`);
          toast("Formateur enregistr\xE9");
          draw();
        }
      });
    }
    await draw();
  }
  var init_formateurs = __esm({
    "public/js/pages/formateurs.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_catalog();
      init_teaching();
    }
  });

  // public/js/presenceqr.js
  var presenceqr_exports = {};
  __export(presenceqr_exports, {
    presencePanel: () => presencePanel
  });
  async function presencePanel({ site_id, app: app2 }) {
    const [schedules, filieres, secteurs, students, sessionsP, presences] = await Promise.all([
      store.all("schedules"),
      store.all("filieres"),
      store.all("secteurs"),
      store.all("students"),
      store.all("presence_sessions", { force: true }),
      store.all("presences", { force: true })
    ]);
    const F2 = byId(filieres);
    const today = iso();
    const cours = schedules.filter((s) => s.site_id === site_id && s.date === today).sort((a, b) => a.heure_debut.localeCompare(b.heure_debut));
    const mine = sessionsP.filter((p) => p.site_id === site_id).sort((a, b) => b.created_at.localeCompare(a.created_at));
    const enrolled = (ids) => students.filter((s) => s.site_id === site_id && ids.includes(s.filiere_id) && ["actif", "preinscrit"].includes(s.statut));
    const since = iso(new Date(Date.now() - 60 * 864e5));
    const recent = mine.filter((p) => p.date >= since);
    const assid = filieres.map((f) => {
      const ss = recent.filter((p) => p.filiere_ids.includes(f.id));
      const st = enrolled([f.id]);
      if (!ss.length || !st.length) return null;
      const pres = presences.filter((x) => ss.some((p) => p.id === x.presence_session_id) && st.some((s) => s.id === x.student_id)).length;
      return { f, seances: ss.length, taux: pres / (ss.length * st.length) * 100, eff: st.length };
    }).filter(Boolean).sort((a, b) => a.taux - b.taux);
    const m = modal({
      title: '<i class="fa-solid fa-qrcode c-primary"></i> Pr\xE9sence des \xE9tudiants par QR code',
      size: "lg",
      body: `<div class="stack">
      <div class="form-section"><h4>Ouvrir une prise de pr\xE9sence</h4>
        ${cours.length ? `<div class="list">${cours.map((c) => `<button class="list-item" data-open-sch="${c.id}" style="width:100%;text-align:left"><span class="tag">${hm(c.heure_debut)}\u2013${hm(c.heure_fin)}</span><span class="grow"><b>${esc(c.module)}</b><span>${esc((c.filiere_ids || [c.filiere_id]).map((id) => F2[id]?.sigle || F2[id]?.nom).join(" & "))}${c.formateur ? " \xB7 " + esc(c.formateur) : ""}</span></span><i class="fa-solid fa-qrcode"></i></button>`).join("")}</div>` : `<p class="small muted">Aucun cours au programme aujourd'hui sur ce site \u2014 utilisez la saisie libre ci-dessous.</p>`}
        <details class="mt-1"><summary class="small bold" style="cursor:pointer">Saisie libre (autre s\xE9ance)</summary>
          <div class="field mt-1"><label for="pq-mod">Cours / module</label><input class="input" id="pq-mod" placeholder="Ex. Bureautique \u2014 Word"></div>
          <div class="field"><label>Fili\xE8re(s)</label>${filierePicker(filieres, secteurs, [], "pqf")}</div>
          <button class="btn btn-primary mt-1" id="pq-free"><i class="fa-solid fa-qrcode"></i> G\xE9n\xE9rer le QR code</button></details>
      </div>
      <div class="form-section"><h4>S\xE9ances r\xE9centes</h4>
        ${mine.length ? `<div class="list">${mine.slice(0, 12).map((p) => {
        const n = presences.filter((x) => x.presence_session_id === p.id).length, tot = enrolled(p.filiere_ids).length;
        const open2 = new Date(p.expire_at) > /* @__PURE__ */ new Date();
        return `<button class="list-item" data-show="${p.id}" style="width:100%;text-align:left"><span class="kpi-icon tone-${open2 ? "success" : "primary"}"><i class="fa-solid ${open2 ? "fa-qrcode" : "fa-clipboard-check"}"></i></span><span class="grow"><b>${esc(p.module || "S\xE9ance")} \u2014 ${fdate(p.date)}</b><span>${n} / ${tot} pr\xE9sent(s) \xB7 ${open2 ? '<b class="c-success">ouverte</b>' : "ferm\xE9e"}</span></span></button>`;
      }).join("")}</div>` : '<p class="small muted">Aucune s\xE9ance QR pour le moment.</p>'}
      </div>
      <div class="form-section"><h4>Taux d'assiduit\xE9 par fili\xE8re (60 derniers jours)</h4>
        ${assid.length ? assid.map((a) => `<div class="bar-item"><div class="row"><b>${esc(a.f.nom)}</b><span class="muted small">${a.seances} s\xE9ance(s) \xB7 ${a.eff} \xE9tudiant(s) \xB7 <b class="c-${a.taux >= 80 ? "success" : a.taux >= 60 ? "warning" : "danger"}">${Math.round(a.taux)} %</b></span></div>
          <div class="progress"><span style="width:${Math.min(100, a.taux)}%;background:var(--${a.taux >= 80 ? "success" : a.taux >= 60 ? "warning" : "danger"})"></span></div></div>`).join("") : '<p class="small muted">Les taux appara\xEEtront apr\xE8s les premi\xE8res s\xE9ances QR.</p>'}
      </div></div>`
    });
    bindPicker(m.el, "pqf");
    const open = async (row) => {
      try {
        const p = await store.insert("presence_sessions", { ...row, site_id, date: today, ouverte_par: me().nom_complet, expire_at: new Date(Date.now() + 3 * 36e5).toISOString() });
        m.close();
        showQR(p, { students, F: F2 });
      } catch (e) {
        toast(e.message, "error");
      }
    };
    m.el.addEventListener("click", (e) => {
      const sc = e.target.closest("[data-open-sch]");
      if (sc) {
        const c = cours.find((x) => x.id === sc.dataset.openSch);
        open({ schedule_id: c.id, module: c.module, filiere_ids: c.filiere_ids?.length ? c.filiere_ids : [c.filiere_id] });
      }
      if (e.target.closest("#pq-free")) {
        const ids = pickedIds(m.el, "pqf");
        if (!ids.length) return toast("Choisissez au moins une fili\xE8re", "error");
        open({ module: m.el.querySelector("#pq-mod").value.trim() || "S\xE9ance", filiere_ids: ids });
      }
      const sh = e.target.closest("[data-show]");
      if (sh) {
        m.close();
        showQR(mine.find((p) => p.id === sh.dataset.show), { students, F: F2 });
      }
    });
  }
  function showQR(p, { students, F: F2 }) {
    const url = `${appURL()}#/presence/${p.id}`;
    const expected = students.filter((s) => s.site_id === p.site_id && p.filiere_ids.includes(s.filiere_id) && ["actif", "preinscrit"].includes(s.statut)).sort((a, b) => fullName(a).localeCompare(fullName(b)));
    const m = modal({
      title: `<i class="fa-solid fa-qrcode"></i> ${esc(p.module || "S\xE9ance")} \u2014 ${fdate(p.date)}`,
      size: "lg",
      body: `<div class="qr-presence">
      <div class="qr-box"><div class="qr-img">${qrSVG(url, { margin: 1 })}</div><p class="small muted text-center">Scannez avec l'appareil photo, puis saisissez votre matricule et votre code d'acc\xE8s.</p>
        <p class="tiny text-center" style="word-break:break-all"><a href="${esc(url)}" target="_blank" rel="noopener">${esc(url)}</a></p>
        <p class="text-center small" id="qr-exp"></p></div>
      <div class="qr-list"><div class="flex between"><b>Pr\xE9sents</b><span class="badge tone-success" id="qr-count">0 / ${expected.length}</span></div><div id="qr-names" class="mt-1"></div></div></div>`,
      footer: `<button class="btn btn-ghost" id="qr-full"><i class="fa-solid fa-expand"></i> Plein \xE9cran</button><button class="btn btn-ghost" id="qr-manual"><i class="fa-solid fa-user-check"></i> Pointer manuellement</button><button class="btn btn-danger" id="qr-close"><i class="fa-solid fa-lock"></i> Fermer la pr\xE9sence</button>`,
      onClose: () => clearInterval(timer)
    });
    const refresh = async () => {
      const pr = (await store.all("presences", { force: true })).filter((x) => x.presence_session_id === p.id);
      const ids = new Set(pr.map((x) => x.student_id));
      m.el.querySelector("#qr-count").textContent = `${ids.size} / ${expected.length}`;
      m.el.querySelector("#qr-names").innerHTML = expected.length ? expected.map((s) => `<div class="qr-name ${ids.has(s.id) ? "ok" : ""}"><i class="fa-solid ${ids.has(s.id) ? "fa-circle-check" : "fa-circle"}"></i> ${esc(fullName(s))}${ids.has(s.id) ? `<small>${new Date(pr.find((x) => x.student_id === s.id).created_at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}${pr.find((x) => x.student_id === s.id).mode === "manuel" ? " \xB7 manuel" : ""}</small>` : ""}</div>`).join("") : empty("Aucun \xE9tudiant inscrit dans ces fili\xE8res", "fa-users");
      const left = new Date(p.expire_at) - Date.now();
      m.el.querySelector("#qr-exp").innerHTML = left > 0 ? `<span class="badge tone-success">Ouverte \xB7 ferme dans ${Math.ceil(left / 6e4)} min</span>` : '<span class="badge tone-danger">Ferm\xE9e</span>';
    };
    refresh();
    const timer = setInterval(refresh, 5e3);
    m.el.querySelector("#qr-full").onclick = () => m.el.querySelector(".modal").requestFullscreen?.();
    m.el.querySelector("#qr-close").onclick = async () => {
      try {
        await store.update("presence_sessions", p.id, { expire_at: (/* @__PURE__ */ new Date()).toISOString() });
        p.expire_at = (/* @__PURE__ */ new Date()).toISOString();
        toast("Prise de pr\xE9sence ferm\xE9e");
        refresh();
      } catch (e) {
        toast(e.message, "error");
      }
    };
    m.el.querySelector("#qr-manual").onclick = async () => {
      const pr = new Set((await store.all("presences", { force: true })).filter((x) => x.presence_session_id === p.id).map((x) => x.student_id));
      const mm = modal({
        title: "Pointer manuellement",
        body: `<div class="list">${expected.filter((s) => !pr.has(s.id)).map((s) => `<label class="list-item"><input type="checkbox" value="${s.id}"><span class="grow"><b>${esc(fullName(s))}</b><span>${esc(s.matricule)}</span></span></label>`).join("") || '<p class="small muted">Tous les \xE9tudiants sont pr\xE9sents.</p>'}</div>`,
        footer: '<button class="btn btn-ghost" data-close>Annuler</button><button class="btn btn-primary" id="mm-ok">Enregistrer</button>'
      });
      mm.el.querySelector("#mm-ok").onclick = async () => {
        const ids = [...mm.el.querySelectorAll("input:checked")].map((i) => i.value);
        try {
          for (const id of ids) await store.insert("presences", { presence_session_id: p.id, student_id: id, site_id: p.site_id, date: p.date, mode: "manuel" });
          toast(`${ids.length} pr\xE9sence(s) ajout\xE9e(s)`);
          mm.close();
          refresh();
        } catch (e) {
          toast(e.message, "error");
        }
      };
    };
  }
  var hm;
  var init_presenceqr = __esm({
    "public/js/presenceqr.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_qr();
      init_teaching();
      init_domain();
      hm = (t) => String(t || "").slice(0, 5);
    }
  });

  // public/js/pages/emargement.js
  var emargement_exports = {};
  __export(emargement_exports, {
    render: () => render8
  });
  async function render8({ el, app: app2, query }) {
    const [sites, secteurs, filieres, sessions, settings] = await Promise.all([store.all("sites"), store.all("secteurs"), store.all("filieres"), store.all("sessions"), store.settings()]);
    const F2 = byId(filieres);
    const visibleSites = app2.site ? sites.filter((s) => s.id === app2.site) : isSuper() ? sites : sites.filter((s) => s.id === me().site_id);
    const state = { site: visibleSites[0]?.id || "", date: query.date || iso(), month: (query.date || iso()).slice(0, 7), fil: "", formateur: "", q: "" };
    let D = {};
    const load3 = async () => {
      const [emargements, schedules, cours, formateurs, pointages] = await store.many("emargements", "schedules", "cours", "formateurs", "pointages");
      D = { emargements, schedules, cours, formateurs, pointages, C: byId(cours), FM: byId(formateurs) };
    };
    await load3();
    function draw() {
      const dayCourses = D.schedules.filter((s) => s.site_id === state.site && s.date === state.date).sort((a, b) => a.heure_debut.localeCompare(b.heure_debut));
      const done = new Set(D.emargements.map((e) => e.schedule_id).filter(Boolean));
      let rows = D.emargements.filter((e) => e.site_id === state.site && e.date.startsWith(state.month));
      if (state.fil) rows = rows.filter((e) => (e.filiere_ids || []).includes(state.fil));
      if (state.formateur) rows = rows.filter((e) => e.formateur_id === state.formateur);
      if (state.q) {
        const n = normalize(state.q);
        rows = rows.filter((e) => normalize(`${e.module} ${e.chapitre} ${e.points_abordes} ${e.observation} ${e.formateur}`).includes(n));
      }
      rows.sort((a, b) => (b.date + b.heure_debut).localeCompare(a.date + a.heure_debut));
      const pointed = new Set(D.pointages.map((p) => p.emargement_id).filter(Boolean));
      const [y, m] = state.month.split("-").map(Number);
      const totalMin = rows.reduce((a, e) => a + dureeMin(e.heure_debut, e.heure_fin), 0);
      const canC = can("emargement", "c");
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Scolarit\xE9 \xB7 cahier d'\xE9margement</p><h1>Suivi des cours</h1></div>
        <div class="page-actions">
          <button class="btn btn-ghost" id="print"><i class="fa-solid fa-print"></i> Imprimer</button>
          ${canC ? '<button class="btn btn-soft" id="qrp"><i class="fa-solid fa-qrcode"></i> Pr\xE9sence QR</button>' : ""}
          ${canC ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-plus"></i> Nouvelle s\xE9ance</button>' : ""}</div></div>

      <div class="card solid" style="margin-bottom:1.25rem">
        <div class="card-head"><div><h3>Cours pr\xE9vus le ${esc(DAYS[parseDate(state.date).getDay()].toLowerCase())} ${fdate(state.date, { day: "numeric", month: "long", year: "numeric" })}</h3><p class="sub">D'apr\xE8s l'emploi du temps \u2014 \xE9margez chaque s\xE9ance effectu\xE9e</p></div>
          <div class="flex flex-wrap" style="gap:.4rem;max-width:100%">${visibleSites.length > 1 ? `<select class="select" id="f-site" style="width:auto;max-width:100%">${options(visibleSites, state.site)}</select>` : ""}
            <button class="icon-btn sm" data-day="-1" aria-label="Jour pr\xE9c\xE9dent"><i class="fa-solid fa-chevron-left"></i></button>
            <input class="input" type="date" id="f-date" value="${state.date}" style="width:auto;min-width:0;flex:1 1 9rem;min-height:2.4rem" aria-label="Date">
            <button class="icon-btn sm" data-day="1" aria-label="Jour suivant"><i class="fa-solid fa-chevron-right"></i></button></div></div>
        ${dayCourses.length ? `<div class="grid grid-auto">${dayCourses.map((s) => {
        const ok = done.has(s.id);
        return `<div class="list-item" style="${ok ? "border-color:var(--success)" : ""}"><span class="kpi-icon ${ok ? "tone-success" : "tone-primary"}"><i class="fa-solid ${ok ? "fa-check" : "fa-book-open"}"></i></span>
            <span class="grow"><b>${esc(s.module)}</b><span>${hhmm(s.heure_debut)}-${hhmm(s.heure_fin)} \xB7 ${esc(filieresSigles(s.filiere_ids || [s.filiere_id], F2))} \xB7 ${esc(formateurShort(D.FM[s.formateur_id]) || s.formateur || "")}</span></span>
            ${ok ? '<span class="badge tone-success">\xC9marg\xE9</span>' : canC ? `<button class="btn btn-sm btn-primary" data-from="${s.id}">\xC9marger</button>` : '<span class="badge tone-warning">\xC0 \xE9marger</span>'}</div>`;
      }).join("")}</div>` : '<p class="small muted">Aucun cours programm\xE9 ce jour sur ce site.</p>'}
      </div>

      <div class="card solid">
        <div class="tt-monthbar" style="margin-bottom:1rem">
          <button class="icon-btn" data-month="-1" aria-label="Mois pr\xE9c\xE9dent"><i class="fa-solid fa-chevron-left"></i></button>
          <div class="grow text-center"><b style="font-size:1.1rem;text-transform:capitalize">${MONTHS[m - 1]} ${y}</b><div class="small muted">${rows.length} s\xE9ance(s) \xB7 ${fmtDuree(totalMin)} de cours</div></div>
          <button class="icon-btn" data-month="1" aria-label="Mois suivant"><i class="fa-solid fa-chevron-right"></i></button></div>
        <div class="filters mb-2">
          <div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Module, chapitre, points abord\xE9s\u2026" value="${esc(state.q)}" aria-label="Rechercher"></div>
          <select class="select" id="f-fil" aria-label="Fili\xE8re"><option value="">Toutes les fili\xE8res</option>${options([...filieres].sort((a, b) => a.nom.localeCompare(b.nom)), state.fil, { label: (f) => `${f.nom}${f.sigle ? ` (${f.sigle})` : ""}` })}</select>
          <select class="select" id="f-form" aria-label="Formateur"><option value="">Tous les formateurs</option>${options([...D.formateurs].sort((a, b) => a.nom.localeCompare(b.nom)), state.formateur, { label: formateurName })}</select>
        </div>
        ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Date</th><th>Horaire</th><th>Cours</th><th>Fili\xE8re(s)</th><th>Formateur</th><th>Chapitre & points abord\xE9s</th><th>Pointage</th><th></th></tr></thead><tbody>
          ${rows.map((e) => `<tr>
            <td data-label="Date" class="nowrap"><b>${fdate(e.date, { day: "2-digit", month: "short" })}</b><div class="tiny muted">${DAYS[parseDate(e.date).getDay()]}</div></td>
            <td data-label="Horaire" class="nowrap">${hhmm(e.heure_debut)} \u2013 ${hhmm(e.heure_fin)}<div class="tiny muted">${fmtDuree(dureeMin(e.heure_debut, e.heure_fin))}</div></td>
            <td class="cell-main"><b>${esc(e.module)}</b>${e.nb_presents != null ? `<div class="tiny muted">${e.nb_presents} pr\xE9sent(s)</div>` : ""}</td>
            <td data-label="Fili\xE8res">${filieresChips(e.filiere_ids, F2)}</td>
            <td data-label="Formateur" class="small">${esc(formateurName(D.FM[e.formateur_id]) || e.formateur || "\u2014")}</td>
            <td data-label="Contenu" class="small" style="max-width:24rem">${e.chapitre ? `<b>${esc(e.chapitre)}</b><br>` : ""}<span class="muted">${esc((e.points_abordes || "").slice(0, 140))}${(e.points_abordes || "").length > 140 ? "\u2026" : ""}</span>${e.observation ? `<div class="tiny" style="color:var(--accent)"><i class="fa-regular fa-comment"></i> ${esc(e.observation.slice(0, 90))}</div>` : ""}</td>
            <td data-label="Pointage">${pointed.has(e.id) ? '<span class="badge tone-success">Point\xE9</span>' : e.formateur_id && can("pointage", "c") ? `<button class="btn btn-sm btn-soft" data-point="${e.id}">Pointer</button>` : '<span class="badge tone-warning plain">Non point\xE9</span>'}</td>
            <td><div class="actions"><button class="icon-btn sm" data-view="${e.id}" title="Fiche de s\xE9ance" aria-label="Voir"><i class="fa-regular fa-eye"></i></button>
              ${can("emargement", "u") ? `<button class="icon-btn sm" data-edit="${e.id}" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ""}
              ${can("emargement", "d") ? `<button class="icon-btn sm" data-del="${e.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}</div></td></tr>`).join("")}
          </tbody></table></div>` : empty("Aucune s\xE9ance \xE9marg\xE9e ce mois-ci", "fa-book-bookmark")}
      </div>`;
      bind(rows);
    }
    function bind(rows) {
      el.querySelector("#f-site")?.addEventListener("change", (e) => {
        state.site = e.target.value;
        draw();
      });
      el.querySelector("#f-date").onchange = (e) => {
        if (e.target.value) {
          state.date = e.target.value;
          state.month = state.date.slice(0, 7);
          draw();
        }
      };
      el.querySelectorAll("[data-day]").forEach((b) => b.onclick = () => {
        const d = parseDate(state.date);
        d.setDate(d.getDate() + Number(b.dataset.day));
        state.date = iso(d);
        state.month = state.date.slice(0, 7);
        draw();
      });
      el.querySelectorAll("[data-month]").forEach((b) => b.onclick = () => {
        const [y, m] = state.month.split("-").map(Number);
        const d = new Date(y, m - 1 + Number(b.dataset.month), 1);
        state.month = iso(d).slice(0, 7);
        draw();
      });
      el.querySelector("#q").addEventListener("input", (e) => {
        state.q = e.target.value;
        draw();
        const i = el.querySelector("#q");
        i.focus();
        i.setSelectionRange(state.q.length, state.q.length);
      });
      el.querySelector("#f-fil").onchange = (e) => {
        state.fil = e.target.value;
        draw();
      };
      el.querySelector("#f-form").onchange = (e) => {
        state.formateur = e.target.value;
        draw();
      };
      el.querySelector("#add")?.addEventListener("click", () => form2({ date: state.date, site_id: state.site }));
      el.querySelector("#qrp")?.addEventListener("click", async () => (await Promise.resolve().then(() => (init_presenceqr(), presenceqr_exports))).presencePanel({ site_id: state.site, app: app2 }));
      el.querySelectorAll("[data-from]").forEach((b) => b.onclick = () => {
        const s = D.schedules.find((x) => x.id === b.dataset.from);
        form2({ schedule_id: s.id, date: s.date, heure_debut: s.heure_debut, heure_fin: s.heure_fin, filiere_ids: s.filiere_ids || [s.filiere_id], cours_id: s.cours_id, module: s.module, formateur_id: s.formateur_id, formateur: s.formateur, site_id: s.site_id, session_id: s.session_id });
      });
      el.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => form2(D.emargements.find((x) => x.id === b.dataset.edit)));
      el.querySelectorAll("[data-view]").forEach((b) => b.onclick = () => printFiche(D.emargements.find((x) => x.id === b.dataset.view)));
      el.querySelectorAll("[data-point]").forEach((b) => b.onclick = async () => {
        const e = D.emargements.find((x) => x.id === b.dataset.point);
        try {
          await createPointage(e);
          toast("S\xE9ance point\xE9e");
          await load3();
          draw();
        } catch (err) {
          toast(err.message, "error");
        }
      });
      el.querySelectorAll("[data-del]").forEach((b) => b.onclick = async () => {
        const e = D.emargements.find((x) => x.id === b.dataset.del);
        const p = D.pointages.find((x) => x.emargement_id === e.id);
        if (p?.statut === "paye") return toast("Cette s\xE9ance a d\xE9j\xE0 \xE9t\xE9 pay\xE9e au formateur : suppression impossible.", "error", 5e3);
        if (p && lockInfo(p).locked) return toast("Le pointage de cette s\xE9ance est verrouill\xE9 (plus de 6 h) : suppression impossible.", "error", 5e3);
        if (!await confirmDialog({ title: "Supprimer cette s\xE9ance ?", message: `${esc(e.module)} \u2014 ${fdate(e.date)}${p ? "<br>Le pointage associ\xE9 sera aussi supprim\xE9." : ""}`, confirmLabel: "Supprimer" })) return;
        try {
          if (p) await store.remove("pointages", p.id);
          await store.remove("emargements", e.id, `\xC9margement ${e.module} ${e.date}`, e.site_id);
          toast("S\xE9ance supprim\xE9e");
          await load3();
          draw();
        } catch (err) {
          toast(err.message, "error");
        }
      });
      el.querySelector("#print").onclick = (ev) => {
        const dd = dropdown(ev.currentTarget, `<button data-p="cahier"><i class="fa-solid fa-book"></i> Cahier d'\xE9margement du mois (${rows.length})</button><button data-p="presence"><i class="fa-solid fa-signature"></i> Feuille de pr\xE9sence \xE9tudiants\u2026</button>`);
        dd.addEventListener("click", (e) => {
          const p = e.target.closest("[data-p]")?.dataset.p;
          if (p === "cahier") printCahier(rows);
          if (p === "presence") presenceSheet();
        });
      };
    }
    async function createPointage(e, override = {}) {
      if (!e.formateur_id) throw new Error("Associez un formateur \xE0 la s\xE9ance pour la pointer.");
      if (D.pointages.some((p) => p.emargement_id === e.id)) throw new Error("Cette s\xE9ance est d\xE9j\xE0 point\xE9e.");
      const f = D.FM[e.formateur_id];
      const nb = override.nb_seances ?? nbSeances(e.heure_debut, e.heure_fin, settings);
      const taux = override.taux ?? tauxFor(f, settings);
      return store.insert("pointages", {
        site_id: e.site_id,
        formateur_id: e.formateur_id,
        emargement_id: e.id,
        schedule_id: e.schedule_id || null,
        date: e.date,
        heure_debut: e.heure_debut,
        heure_fin: e.heure_fin,
        module: e.module,
        filiere_ids: e.filiere_ids || [],
        nb_seances: nb,
        taux,
        montant: override.montant ?? Math.round(nb * taux),
        statut: "a_payer",
        saisi_par: me().nom_complet
      }, `Pointage ${formateurShort(f)} \u2014 ${e.module} (${e.date})`);
    }
    function form2(e) {
      const isNew = !e.id;
      e = { heure_debut: "08:00", heure_fin: "10:00", filiere_ids: [], ...e };
      const hasPoint = !isNew && D.pointages.some((p) => p.emargement_id === e.id);
      const canPoint = can("pointage", "c") && !hasPoint;
      const activeCours = D.cours.filter((c) => c.actif !== false || c.id === e.cours_id).sort((a, b) => a.intitule.localeCompare(b.intitule));
      const forms = D.formateurs.filter((f) => (f.actif !== false || f.id === e.formateur_id) && (!e.site_id || (f.site_ids || []).includes(e.site_id) || f.id === e.formateur_id)).sort((a, b) => a.nom.localeCompare(b.nom));
      const ses = sessions.filter((s) => s.statut !== "cloturee" || s.id === e.session_id).sort((a, b) => b.date_debut.localeCompare(a.date_debut));
      formModal({
        title: isNew ? '<i class="fa-solid fa-book-bookmark c-primary"></i> \xC9marger une s\xE9ance' : "Modifier la s\xE9ance",
        size: "lg",
        submitLabel: "Enregistrer",
        body: `<div class="stack">
        <div class="form-grid">
          <div class="field"><label for="e-date">Date *</label><input class="input" type="date" id="e-date" name="date" required value="${esc(e.date)}" max="${iso()}"></div>
          <div class="field"><label for="e-ses">Session</label><select class="select" id="e-ses" name="session_id">${options(ses, e.session_id || ses.find((s) => s.statut === "en_cours")?.id, { empty: "\u2014" })}</select></div>
          <div class="field"><label for="e-hd">Heure de d\xE9but *</label><input class="input" type="time" id="e-hd" name="heure_debut" required value="${esc(String(e.heure_debut).slice(0, 5))}"></div>
          <div class="field"><label for="e-hf">Heure de fin *</label><input class="input" type="time" id="e-hf" name="heure_fin" required value="${esc(String(e.heure_fin).slice(0, 5))}"><span class="hint" id="e-dur"></span></div>
          <div class="field"><label for="e-cours">Cours</label><select class="select" id="e-cours" name="cours_id">${options(activeCours, e.cours_id, { label: "intitule", empty: "\u2014 Choisir dans le catalogue \u2014" })}</select></div>
          <div class="field"><label for="e-mod">Intitul\xE9 du cours *</label><input class="input" id="e-mod" name="module" required maxlength="120" value="${esc(e.module || "")}"></div>
          <div class="field"><label for="e-for">Formateur *</label><select class="select" id="e-for" name="formateur_id" required>${options(forms, e.formateur_id, { label: formateurName, empty: "\u2014 Choisir \u2014" })}</select>${!forms.length ? `<span class="hint c-danger">Ajoutez d'abord les formateurs (menu Formateurs).</span>` : ""}</div>
          <div class="field"><label for="e-pres">Nombre d'\xE9tudiants pr\xE9sents</label><input class="input" type="number" min="0" id="e-pres" name="nb_presents" value="${e.nb_presents ?? ""}"></div>
          ${visibleSites.length > 1 ? `<div class="field"><label for="e-site">Site *</label><select class="select" id="e-site" name="site_id">${options(visibleSites, e.site_id || state.site)}</select></div>` : ""}
        </div>
        <div class="field"><label>Fili\xE8re(s) * <span class="hint">\u2014 une ou plusieurs fili\xE8res dans le m\xEAme cours</span></label>${filierePicker(filieres, secteurs, e.filiere_ids)}</div>
        <div class="field"><label for="e-chap">Chapitre</label><input class="input" id="e-chap" name="chapitre" maxlength="200" value="${esc(e.chapitre || "")}" placeholder="Ex. Chapitre 3 \u2014 Mise en forme des documents"></div>
        <div class="field"><label for="e-pts">Points abord\xE9s *</label><textarea class="textarea" id="e-pts" name="points_abordes" required rows="4" placeholder="- Les styles de paragraphe&#10;- Les tabulations&#10;- Exercice pratique">${esc(e.points_abordes || "")}</textarea></div>
        <div class="field"><label for="e-obs">Observation</label><textarea class="textarea" id="e-obs" name="observation" rows="2" placeholder="Retards, absences, mat\xE9riel, difficult\xE9s rencontr\xE9es\u2026">${esc(e.observation || "")}</textarea></div>
        ${canPoint ? `<div class="form-section"><h4>Pointage du formateur</h4>
          <label class="flex"><span class="switch"><input type="checkbox" id="do-point" checked><span></span></span><span class="small bold">Pointer cette s\xE9ance (r\xE9mun\xE9ration du formateur)</span></label>
          <div class="form-grid mt-1" id="pt-box">
            <div class="field"><label for="pt-nb">S\xE9ances</label><input class="input" type="number" id="pt-nb" min="0" step="0.5"></div>
            <div class="field"><label for="pt-taux">Taux / s\xE9ance (FCFA)</label><input class="input" type="number" id="pt-taux" min="0" step="500"></div>
            <div class="field"><label for="pt-mt">Montant (FCFA)</label><input class="input" type="number" id="pt-mt" min="0" step="500" style="font-weight:700"></div>
            <p class="small muted" style="align-self:end">1 s\xE9ance = ${Math.round((settings.duree_seance_min || 120) / 60)} h \xB7 montant modifiable</p></div></div>` : hasPoint ? '<p class="small"><span class="badge tone-success">S\xE9ance d\xE9j\xE0 point\xE9e</span> \u2014 modifiez le montant depuis le menu Pointage.</p>' : ""}
      </div>`,
        onMount(fm) {
          bindPicker(fm);
          const cs = fm.querySelector("#e-cours"), mod = fm.querySelector("#e-mod"), fsel = fm.querySelector("#e-for");
          const nb = fm.querySelector("#pt-nb"), taux = fm.querySelector("#pt-taux"), mt = fm.querySelector("#pt-mt");
          let touchedMt = false;
          const recalc = () => {
            const d = dureeMin(fm.heure_debut.value, fm.heure_fin.value);
            fm.querySelector("#e-dur").textContent = d ? `Dur\xE9e : ${fmtDuree(d)}` : "";
            if (!nb) return;
            nb.value = nbSeances(fm.heure_debut.value, fm.heure_fin.value, settings);
            taux.value = tauxFor(D.FM[fsel.value], settings);
            if (!touchedMt) mt.value = Math.round(Number(nb.value) * Number(taux.value));
          };
          cs.onchange = () => {
            const c = D.C[cs.value];
            if (!c) return;
            mod.value = c.intitule;
            if (c.formateur_id && !fsel.value) fsel.value = c.formateur_id;
            fm.querySelectorAll("[name=fil]").forEach((x) => {
              x.checked = (c.filiere_ids || []).includes(x.value);
              x.parentElement.classList.toggle("on", x.checked);
            });
            recalc();
          };
          fm.heure_debut.oninput = recalc;
          fm.heure_fin.oninput = recalc;
          fsel.onchange = recalc;
          if (nb) {
            nb.oninput = taux.oninput = () => {
              touchedMt = false;
              mt.value = Math.round(Number(nb.value) * Number(taux.value));
            };
            mt.oninput = () => {
              touchedMt = true;
            };
          }
          fm.querySelector("#do-point")?.addEventListener("change", (ev) => fm.querySelector("#pt-box").classList.toggle("hidden", !ev.target.checked));
          recalc();
        },
        async onSubmit(fm) {
          const filiere_ids = pickedIds(fm);
          if (!filiere_ids.length) throw new Error("Cochez au moins une fili\xE8re.");
          if (fm.heure_fin.value <= fm.heure_debut.value) throw new Error("L'heure de fin doit \xEAtre apr\xE8s l'heure de d\xE9but.");
          const f = D.FM[fm.formateur_id.value];
          const v = {
            date: fm.date.value,
            heure_debut: fm.heure_debut.value,
            heure_fin: fm.heure_fin.value,
            filiere_ids,
            cours_id: fm.cours_id.value || null,
            module: fm.module.value.trim(),
            formateur_id: fm.formateur_id.value || null,
            formateur: formateurShort(f) || null,
            chapitre: fm.chapitre.value.trim() || null,
            points_abordes: fm.points_abordes.value.trim(),
            observation: fm.observation.value.trim() || null,
            nb_presents: fm.nb_presents.value === "" ? null : Number(fm.nb_presents.value),
            site_id: fm.site_id?.value || e.site_id || state.site,
            session_id: fm.session_id.value || null,
            schedule_id: e.schedule_id || null
          };
          let saved;
          if (isNew) {
            v.saisi_par = me().nom_complet;
            saved = await store.insert("emargements", v, `\xC9margement ${v.module} ${v.date}`);
          } else saved = await store.update("emargements", e.id, v, `\xC9margement ${v.module} ${v.date}`);
          if (canPoint && fm.querySelector("#do-point")?.checked) {
            await createPointage(saved, { nb_seances: Number(fm.querySelector("#pt-nb").value), taux: Number(fm.querySelector("#pt-taux").value), montant: Number(fm.querySelector("#pt-mt").value) });
            toast("S\xE9ance \xE9marg\xE9e et point\xE9e");
          } else toast("S\xE9ance enregistr\xE9e");
          await load3();
          draw();
        }
      });
    }
    function printFiche(e) {
      const p = D.pointages.find((x) => x.emargement_id === e.id);
      const body = `<table class="doc-table">
      <tr><th>Date</th><td>${esc(DAYS[parseDate(e.date).getDay()])} ${fdate(e.date, { day: "2-digit", month: "long", year: "numeric" })}</td></tr>
      <tr><th>Horaire</th><td>${hhmm(e.heure_debut)} \u2013 ${hhmm(e.heure_fin)} (${fmtDuree(dureeMin(e.heure_debut, e.heure_fin))})</td></tr>
      <tr><th>Cours</th><td><b>${esc(e.module)}</b></td></tr>
      <tr><th>Fili\xE8re(s)</th><td>${esc((e.filiere_ids || []).map((id) => F2[id] ? `${F2[id].nom}${F2[id].sigle ? ` (${F2[id].sigle})` : ""}` : "").join(" & "))}</td></tr>
      <tr><th>Formateur</th><td>${esc(formateurName(D.FM[e.formateur_id]) || e.formateur || "")}</td></tr>
      <tr><th>Site</th><td>${esc(app2.siteName(e.site_id))}</td></tr>
      ${e.nb_presents != null ? `<tr><th>\xC9tudiants pr\xE9sents</th><td>${e.nb_presents}</td></tr>` : ""}
      ${p ? `<tr><th>Pointage</th><td>${nbS(p.nb_seances)} s\xE9ance(s) \xD7 ${fcfa(p.taux)} = <b>${fcfa(p.montant)}</b> \u2014 ${p.statut === "paye" ? "pay\xE9" : "\xE0 payer"}</td></tr>` : ""}</table>
      <h4 class="doc-h">Chapitre</h4><p>${esc(e.chapitre || "\u2014")}</p>
      <h4 class="doc-h">Points abord\xE9s</h4><p style="white-space:pre-line">${esc(e.points_abordes || "\u2014")}</p>
      <h4 class="doc-h">Observation</h4><p style="white-space:pre-line">${esc(e.observation || "\u2014")}</p>
      <div class="doc-signs"><div><b>Le formateur</b><div class="doc-stamp">Signature</div></div><div><b>Le chef de centre</b><div class="doc-stamp">Visa</div></div></div>`;
      printHTML(officialPage({ settings, sites, title: "FICHE DE SUIVI DE COURS", body }), { title: `S\xE9ance \u2014 ${e.module}` });
    }
    function printCahier(rows) {
      if (!rows.length) return toast("Aucune s\xE9ance \xE0 imprimer", "info");
      const [y, m] = state.month.split("-").map(Number);
      const list2 = [...rows].sort((a, b) => (a.date + a.heure_debut).localeCompare(b.date + b.heure_debut));
      const sub = [`${MONTHS[m - 1]} ${y}`, app2.siteName(state.site), state.fil && F2[state.fil]?.nom, state.formateur && formateurName(D.FM[state.formateur])].filter(Boolean).join(" \xB7 ");
      const body = `<p style="text-align:center;font-weight:700;margin:-1mm 0 3mm;text-transform:capitalize">${esc(sub)}</p>
      <table class="doc-grid"><thead><tr><th>Date</th><th>Horaire</th><th>Fili\xE8re(s)</th><th>Cours / chapitre</th><th>Points abord\xE9s</th><th>Observation</th><th>Formateur</th><th style="width:20mm">\xC9margement</th></tr></thead><tbody>
      ${list2.map((e) => `<tr><td class="nowrap">${fdate(e.date, { day: "2-digit", month: "2-digit" })}</td><td class="nowrap">${hhmm(e.heure_debut)}-${hhmm(e.heure_fin)}</td><td>${esc(filieresSigles(e.filiere_ids, F2))}</td>
        <td><b>${esc(e.module)}</b>${e.chapitre ? `<br>${esc(e.chapitre)}` : ""}</td><td style="white-space:pre-line">${esc(e.points_abordes || "")}</td><td>${esc(e.observation || "")}</td><td>${esc(formateurShort(D.FM[e.formateur_id]) || e.formateur || "")}</td><td></td></tr>`).join("")}
      </tbody></table>
      <div class="doc-signs"><div><b>Le responsable p\xE9dagogique</b></div><div><b>Le chef de centre</b></div></div>`;
      printHTML(officialPage({ settings, sites, title: "CAHIER D'\xC9MARGEMENT", body }), { title: "Cahier d'\xE9margement", landscape: true });
    }
    async function presenceSheet() {
      const students = (await store.all("students")).filter((s) => s.site_id === state.site && ["actif", "preinscrit"].includes(s.statut));
      const m = modal({
        title: "Feuille de pr\xE9sence",
        size: "sm",
        body: `<div class="field"><label>Fili\xE8re(s)</label>${filierePicker(filieres, secteurs, state.fil ? [state.fil] : [])}</div>
        <div class="field mt-2"><label for="ps-ses">Session</label><select class="select" id="ps-ses">${options([...sessions].sort((a, b) => b.date_debut.localeCompare(a.date_debut)), sessions.find((s) => s.statut === "en_cours")?.id, { empty: "Toutes" })}</select></div>`,
        footer: '<button class="btn btn-ghost" data-close>Annuler</button><button class="btn btn-primary" id="go"><i class="fa-solid fa-print"></i> G\xE9n\xE9rer</button>'
      });
      bindPicker(m.el);
      m.el.querySelector("#go").onclick = () => {
        const ids = pickedIds(m.el);
        const ses = m.el.querySelector("#ps-ses").value;
        if (!ids.length) return toast("Cochez au moins une fili\xE8re", "info");
        const list2 = students.filter((s) => ids.includes(s.filiere_id) && (!ses || s.session_id === ses));
        if (!list2.length) return toast("Aucun \xE9tudiant pour cette s\xE9lection", "info");
        m.close();
        classListDocument(list2, { title: "FEUILLE DE PR\xC9SENCE", subtitle: `${ids.map((id) => F2[id]?.nom).join(" & ")} \xB7 ${app2.siteName(state.site)}`, presence: true });
      };
    }
    draw();
  }
  var init_emargement = __esm({
    "public/js/pages/emargement.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_docs();
      init_domain();
      init_teaching();
      init_teaching();
    }
  });

  // public/js/pages/pointage.js
  var pointage_exports = {};
  __export(pointage_exports, {
    render: () => render9
  });
  async function render9({ el, app: app2, query }) {
    const [sites, filieres, settings] = await Promise.all([store.all("sites"), store.all("filieres"), store.settings()]);
    const F2 = byId(filieres);
    const visibleSites = app2.site ? sites.filter((s) => s.id === app2.site) : isSuper() ? sites : sites.filter((s) => s.id === me().site_id);
    const state = { month: query.mois || iso().slice(0, 7), formateur: query.formateur || "", statut: "", all: false };
    let D = {};
    const load3 = async () => {
      const [pointages, formateurs, schedules, expenses] = await store.many("pointages", "formateurs", "schedules", "expenses");
      D = { pointages: app2.bySite(pointages), formateurs, FM: byId(formateurs), schedules: app2.bySite(schedules), expenses };
    };
    await load3();
    function draw() {
      var _a;
      let rows = D.pointages.filter((p) => state.all || p.date.startsWith(state.month));
      if (state.formateur) rows = rows.filter((p) => p.formateur_id === state.formateur);
      if (state.statut) rows = rows.filter((p) => p.statut === state.statut);
      rows.sort((a, b) => (b.date + (b.heure_debut || "")).localeCompare(a.date + (a.heure_debut || "")));
      const [y, m] = state.month.split("-").map(Number);
      const byF = {};
      for (const p of rows) (byF[_a = p.formateur_id] || (byF[_a] = [])).push(p);
      const allTime = (id) => D.pointages.filter((p) => p.formateur_id === id);
      const canPay = can("decaissements", "c");
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Scolarit\xE9 \xB7 Finances \u2014 1 s\xE9ance de ${Math.round((settings.duree_seance_min || 120) / 60)} h = ${fcfa(settings.taux_seance || DEFAULT_TAUX)}</p><h1>Pointage des formateurs</h1></div>
        <div class="page-actions">
          <button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button>
          ${can("pointage", "c") ? `<button class="btn btn-ghost" id="from-tt"><i class="fa-solid fa-calendar-check"></i> Pointer depuis l'emploi du temps</button><button class="btn btn-primary" id="add"><i class="fa-solid fa-plus"></i> Nouveau pointage</button>` : ""}
        </div></div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${kpi3("S\xE9ances point\xE9es", nbS(sum(rows, (p) => p.nb_seances)), "fa-user-clock", "primary", `${rows.length} pointage(s)`)}
        ${kpi3("Montant point\xE9", fcfa(sum(rows, (p) => p.montant)), "fa-sack-dollar", "accent", state.all ? "depuis le d\xE9but" : `${MONTHS[m - 1]} ${y}`)}
        ${kpi3("D\xE9j\xE0 pay\xE9", fcfa(sum(rows.filter((p) => p.statut === "paye"), (p) => p.montant)), "fa-circle-check", "success", "vers\xE9 aux formateurs")}
        ${kpi3("Reste \xE0 payer", fcfa(sum(rows.filter((p) => p.statut !== "paye"), (p) => p.montant)), "fa-hand-holding-dollar", "danger", "\xE0 r\xE9gler")}
      </div>
      <div class="card solid" style="margin-bottom:1.25rem">
        <div class="tt-monthbar" style="margin-bottom:1rem">
          <button class="icon-btn" data-month="-1" aria-label="Mois pr\xE9c\xE9dent" ${state.all ? "disabled" : ""}><i class="fa-solid fa-chevron-left"></i></button>
          <div class="grow text-center"><b style="font-size:1.1rem;text-transform:capitalize">${state.all ? "Toutes les p\xE9riodes" : `${MONTHS[m - 1]} ${y}`}</b></div>
          <button class="icon-btn" data-month="1" aria-label="Mois suivant" ${state.all ? "disabled" : ""}><i class="fa-solid fa-chevron-right"></i></button></div>
        <div class="filters mb-2">
          <select class="select" id="f-form" aria-label="Formateur"><option value="">Tous les formateurs</option>${options([...D.formateurs].sort((a, b) => a.nom.localeCompare(b.nom)), state.formateur, { label: formateurName })}</select>
          <select class="select" id="f-st" aria-label="Statut"><option value="">Tous</option><option value="a_payer" ${state.statut === "a_payer" ? "selected" : ""}>\xC0 payer</option><option value="paye" ${state.statut === "paye" ? "selected" : ""}>Pay\xE9s</option></select>
          <label class="chip-check"><input type="checkbox" id="f-all" ${state.all ? "checked" : ""}> Toutes les p\xE9riodes</label>
        </div>
        <h3 class="mb-1" style="font-size:1rem">Salaire par formateur</h3>
        ${Object.keys(byF).length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Formateur</th><th>S\xE9ances</th><th>Heures</th><th class="text-right">Montant de la p\xE9riode</th><th class="text-right">Pay\xE9</th><th class="text-right">Reste \xE0 payer</th><th class="text-right">Cumul total</th><th></th></tr></thead><tbody>
          ${Object.entries(byF).sort((a, b) => (D.FM[a[0]]?.nom || "").localeCompare(D.FM[b[0]]?.nom || "")).map(([fid, list2]) => {
        const f = D.FM[fid];
        const due = sum(list2.filter((p) => p.statut !== "paye"), (p) => p.montant);
        return `<tr><td class="cell-main"><div class="person">${avatar(`${f?.prenom || ""} ${f?.nom || "?"}`, f?.photo)}<span><b>${esc(formateurName(f) || "Formateur supprim\xE9")}</b><span>${fcfa(tauxFor(f, settings))} / s\xE9ance</span></span></div></td>
              <td data-label="S\xE9ances">${nbS(sum(list2, (p) => p.nb_seances))}</td>
              <td data-label="Heures">${fmtDuree(sum(list2, (p) => dureeMin(p.heure_debut, p.heure_fin)))}</td>
              <td data-label="Montant" class="text-right bold">${fcfa(sum(list2, (p) => p.montant))}</td>
              <td data-label="Pay\xE9" class="text-right c-success">${fcfa(sum(list2.filter((p) => p.statut === "paye"), (p) => p.montant))}</td>
              <td data-label="Reste" class="text-right ${due ? "c-danger bold" : "muted"}">${fcfa(due)}</td>
              <td data-label="Cumul" class="text-right small">${fcfa(sum(allTime(fid), (p) => p.montant))}</td>
              <td><div class="actions"><button class="btn btn-sm btn-ghost" data-etat="${fid}"><i class="fa-solid fa-print"></i> \xC9tat</button>
                ${due && canPay ? `<button class="btn btn-sm btn-primary" data-pay="${fid}"><i class="fa-solid fa-money-bill-wave"></i> Payer</button>` : ""}</div></td></tr>`;
      }).join("")}</tbody></table></div>` : empty("Aucun pointage sur cette p\xE9riode", "fa-user-clock")}
      </div>
      <div class="card solid"><h3 class="mb-1" style="font-size:1rem">D\xE9tail des s\xE9ances point\xE9es</h3>
        ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Date</th><th>Formateur</th><th>Cours</th><th>Fili\xE8re(s)</th><th>Horaire</th><th>S\xE9ances</th><th>Taux</th><th class="text-right">Montant</th><th>Statut</th><th></th></tr></thead><tbody>
          ${rows.map((p) => `<tr><td data-label="Date" class="nowrap">${fdate(p.date, { day: "2-digit", month: "short", year: "numeric" })}</td>
            <td class="cell-main"><b>${esc(formateurShort(D.FM[p.formateur_id]))}</b></td>
            <td data-label="Cours" class="small">${esc(p.module || "\u2014")}${p.emargement_id ? ` <i class="fa-solid fa-book-bookmark muted" title="Li\xE9 au cahier d'\xE9margement"></i>` : ""}</td>
            <td data-label="Fili\xE8res">${filieresChips(p.filiere_ids, F2)}</td>
            <td data-label="Horaire" class="nowrap small">${p.heure_debut ? `${hhmm(p.heure_debut)}-${hhmm(p.heure_fin)}` : "\u2014"}</td>
            <td data-label="S\xE9ances">${nbS(p.nb_seances)}</td><td data-label="Taux" class="small">${num(p.taux)}</td>
            <td data-label="Montant" class="text-right bold">${num(p.montant)}</td>
            <td data-label="Statut">${p.statut === "paye" ? `${badge("Pay\xE9", "success")}<div class="tiny muted">${fdate(p.date_paiement)}</div>` : badge("\xC0 payer", "warning")}</td>
            <td><div class="actions">${lockInfo(p).locked ? lockBadge(p) : ""}${!lockInfo(p).locked && p.statut !== "paye" && can("pointage", "u") ? `<button class="icon-btn sm" data-edit="${p.id}" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ""}
              ${!lockInfo(p).locked && p.statut !== "paye" && can("pointage", "d") ? `<button class="icon-btn sm" data-del="${p.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}</div></td></tr>`).join("")}
          </tbody></table></div>` : empty("Aucune s\xE9ance point\xE9e", "fa-list")}
      </div>`;
      bind(rows, byF);
    }
    function bind(rows, byF) {
      el.querySelectorAll("[data-month]").forEach((b) => b.onclick = () => {
        const [y, m] = state.month.split("-").map(Number);
        state.month = iso(new Date(y, m - 1 + Number(b.dataset.month), 1)).slice(0, 7);
        draw();
      });
      el.querySelector("#f-form").onchange = (e) => {
        state.formateur = e.target.value;
        draw();
      };
      el.querySelector("#f-st").onchange = (e) => {
        state.statut = e.target.value;
        draw();
      };
      el.querySelector("#f-all").onchange = (e) => {
        state.all = e.target.checked;
        draw();
      };
      el.querySelector("#add")?.addEventListener("click", () => form2());
      el.querySelector("#from-tt")?.addEventListener("click", fromTimetable);
      el.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => form2(D.pointages.find((p) => p.id === b.dataset.edit)));
      el.querySelectorAll("[data-del]").forEach((b) => b.onclick = async () => {
        const p = D.pointages.find((x) => x.id === b.dataset.del);
        if (!await confirmDialog({ title: "Supprimer ce pointage ?", message: `${esc(formateurShort(D.FM[p.formateur_id]))} \u2014 ${fdate(p.date)} \u2014 ${fcfa(p.montant)}`, confirmLabel: "Supprimer" })) return;
        try {
          await store.remove("pointages", p.id, `Pointage ${p.date} (${num(p.montant)} FCFA)`, p.site_id);
          toast("Pointage supprim\xE9");
          await load3();
          draw();
        } catch (e) {
          toast(e.message, "error");
        }
      });
      el.querySelectorAll("[data-pay]").forEach((b) => b.onclick = () => pay(b.dataset.pay, byF[b.dataset.pay]));
      el.querySelectorAll("[data-etat]").forEach((b) => b.onclick = () => printEtat(b.dataset.etat, byF[b.dataset.etat]));
      el.querySelector("#csv").onclick = () => downloadCSV(`pointage-${state.all ? "tout" : state.month}.csv`, rows, [
        { label: "Date", value: "date" },
        { label: "Formateur", value: (p) => formateurName(D.FM[p.formateur_id]) },
        { label: "Cours", value: "module" },
        { label: "Fili\xE8res", value: (p) => filieresSigles(p.filiere_ids, F2) },
        { label: "D\xE9but", value: "heure_debut" },
        { label: "Fin", value: "heure_fin" },
        { label: "S\xE9ances", value: "nb_seances" },
        { label: "Taux", value: "taux" },
        { label: "Montant", value: "montant" },
        { label: "Statut", value: (p) => p.statut === "paye" ? "Pay\xE9" : "\xC0 payer" },
        { label: "Site", value: (p) => app2.siteName(p.site_id) }
      ]);
    }
    function form2(p) {
      const isNew = !p;
      p = p || { date: iso(), heure_debut: "08:00", heure_fin: "10:00", formateur_id: state.formateur, site_id: visibleSites[0]?.id };
      const forms = D.formateurs.filter((f) => f.actif !== false || f.id === p.formateur_id).sort((a, b) => a.nom.localeCompare(b.nom));
      formModal({
        title: isNew ? '<i class="fa-solid fa-user-clock c-primary"></i> Nouveau pointage' : "Modifier le pointage",
        body: `<div class="form-grid">
        <div class="field full"><label for="p-f">Formateur *</label><select class="select" id="p-f" name="formateur_id" required>${options(forms, p.formateur_id, { label: formateurName, empty: "\u2014 Choisir \u2014" })}</select></div>
        <div class="field"><label for="p-d">Date *</label><input class="input" type="date" id="p-d" name="date" required value="${esc(p.date)}"></div>
        ${visibleSites.length > 1 ? `<div class="field"><label for="p-s">Site *</label><select class="select" id="p-s" name="site_id">${options(visibleSites, p.site_id)}</select></div>` : "<div></div>"}
        <div class="field"><label for="p-hd">D\xE9but</label><input class="input" type="time" id="p-hd" name="heure_debut" value="${esc(String(p.heure_debut || "").slice(0, 5))}"></div>
        <div class="field"><label for="p-hf">Fin</label><input class="input" type="time" id="p-hf" name="heure_fin" value="${esc(String(p.heure_fin || "").slice(0, 5))}"></div>
        <div class="field full"><label for="p-m">Cours</label><input class="input" id="p-m" name="module" value="${esc(p.module || "")}"></div>
        <div class="field"><label for="p-nb">Nombre de s\xE9ances *</label><input class="input" type="number" id="p-nb" name="nb_seances" required min="0" step="0.5" value="${p.nb_seances ?? 1}"><span class="hint">1 s\xE9ance = ${Math.round((settings.duree_seance_min || 120) / 60)} h</span></div>
        <div class="field"><label for="p-t">Taux / s\xE9ance (FCFA) *</label><input class="input" type="number" id="p-t" name="taux" required min="0" step="500" value="${p.taux ?? ""}"></div>
        <div class="field"><label for="p-mt">Montant (FCFA) *</label><input class="input" type="number" id="p-mt" name="montant" required min="0" step="500" value="${p.montant ?? ""}" style="font-weight:700"></div>
        <div class="field"><label for="p-o">Observation</label><input class="input" id="p-o" name="observation" value="${esc(p.observation || "")}"></div>
      </div>`,
        onMount(fm) {
          const sync = () => {
            fm.montant.value = Math.round(Number(fm.nb_seances.value || 0) * Number(fm.taux.value || 0));
          };
          const hrs = () => {
            if (fm.heure_debut.value && fm.heure_fin.value && fm.heure_fin.value > fm.heure_debut.value) {
              fm.nb_seances.value = nbSeances(fm.heure_debut.value, fm.heure_fin.value, settings);
              sync();
            }
          };
          fm.formateur_id.onchange = () => {
            fm.taux.value = tauxFor(D.FM[fm.formateur_id.value], settings);
            sync();
          };
          fm.nb_seances.oninput = sync;
          fm.taux.oninput = sync;
          fm.heure_debut.oninput = hrs;
          fm.heure_fin.oninput = hrs;
          if (isNew) {
            fm.taux.value = tauxFor(D.FM[fm.formateur_id.value], settings);
            hrs();
            sync();
          }
        },
        async onSubmit(fm) {
          const v = {
            formateur_id: fm.formateur_id.value,
            date: fm.date.value,
            site_id: fm.site_id?.value || p.site_id || visibleSites[0]?.id,
            heure_debut: fm.heure_debut.value || null,
            heure_fin: fm.heure_fin.value || null,
            module: fm.module.value.trim() || null,
            nb_seances: Number(fm.nb_seances.value),
            taux: Number(fm.taux.value),
            montant: Number(fm.montant.value),
            observation: fm.observation.value.trim() || null
          };
          if (!v.formateur_id) throw new Error("Choisissez un formateur.");
          if (isNew) {
            v.statut = "a_payer";
            v.filiere_ids = [];
            v.saisi_par = me().nom_complet;
            await store.insert("pointages", v, `Pointage ${formateurShort(D.FM[v.formateur_id])} (${num(v.montant)} FCFA)`);
          } else await store.update("pointages", p.id, v, `Pointage ${v.date}`);
          toast("Pointage enregistr\xE9");
          await load3();
          draw();
        }
      });
    }
    function fromTimetable() {
      let date = iso();
      const m = modal({ title: `<i class="fa-solid fa-calendar-check c-primary"></i> Pointer depuis l'emploi du temps`, size: "lg", body: "", footer: '<button class="btn btn-ghost" data-close>Annuler</button><button class="btn btn-primary" id="go"><i class="fa-solid fa-check"></i> Pointer la s\xE9lection</button>' });
      const paint = () => {
        const done = new Set(D.pointages.map((p) => p.schedule_id).filter(Boolean));
        const list2 = D.schedules.filter((s) => s.date === date && s.formateur_id).sort((a, b) => a.heure_debut.localeCompare(b.heure_debut));
        const noF = D.schedules.filter((s) => s.date === date && !s.formateur_id).length;
        m.body.innerHTML = `<div class="flex mb-2"><label for="ft-d" class="small bold">Date</label><input class="input" type="date" id="ft-d" value="${date}" style="width:auto"></div>
        ${list2.length ? `<div class="list">${list2.map((s) => {
          const f = D.FM[s.formateur_id];
          const nb = nbSeances(s.heure_debut, s.heure_fin, settings);
          const ok = done.has(s.id);
          return `<label class="list-item" style="cursor:${ok ? "default" : "pointer"};${ok ? "opacity:.55" : ""}"><input type="checkbox" value="${s.id}" ${ok ? "disabled" : "checked"} style="accent-color:var(--primary)">
            <span class="grow"><b>${esc(s.module)}</b><span>${hhmm(s.heure_debut)}-${hhmm(s.heure_fin)} \xB7 ${esc(filieresSigles(s.filiere_ids || [s.filiere_id], F2))} \xB7 ${esc(formateurShort(f))} \xB7 ${esc(app2.siteName(s.site_id))}</span></span>
            <b class="nowrap">${ok ? "D\xE9j\xE0 point\xE9" : `${nbS(nb)} \xD7 ${num(tauxFor(f, settings))} = ${num(nb * tauxFor(f, settings))}`}</b></label>`;
        }).join("")}</div>` : empty("Aucun cours avec formateur ce jour-l\xE0", "fa-calendar-xmark")}
        ${noF ? `<p class="small c-warning mt-1"><i class="fa-solid fa-triangle-exclamation"></i> ${noF} cours sans formateur associ\xE9 (\xE0 corriger dans l'emploi du temps).</p>` : ""}
        <p class="small muted mt-1">Astuce : \xE9margez de pr\xE9f\xE9rence les s\xE9ances dans \xAB Suivi des cours \xBB \u2014 le pointage y est cr\xE9\xE9 avec le contenu du cours.</p>`;
        m.body.querySelector("#ft-d").onchange = (e) => {
          date = e.target.value;
          paint();
        };
      };
      paint();
      m.el.querySelector("#go").onclick = async () => {
        const ids = [...m.body.querySelectorAll("input[type=checkbox]:checked")].map((c) => c.value);
        if (!ids.length) return toast("Rien \xE0 pointer", "info");
        const rows = ids.map((id) => D.schedules.find((s) => s.id === id)).map((s) => {
          const f = D.FM[s.formateur_id];
          const nb = nbSeances(s.heure_debut, s.heure_fin, settings);
          const taux = tauxFor(f, settings);
          return { site_id: s.site_id, formateur_id: s.formateur_id, schedule_id: s.id, date: s.date, heure_debut: s.heure_debut, heure_fin: s.heure_fin, module: s.module, filiere_ids: s.filiere_ids || [s.filiere_id], nb_seances: nb, taux, montant: Math.round(nb * taux), statut: "a_payer", saisi_par: me().nom_complet };
        });
        try {
          await store.insertMany("pointages", rows);
          store.log("cr\xE9ation", "pointages", `${rows.length} s\xE9ance(s) point\xE9e(s) le ${date}`).catch(() => {
          });
          m.close();
          toast(`${rows.length} s\xE9ance(s) point\xE9e(s)`);
          await load3();
          draw();
        } catch (e) {
          toast(e.message, "error");
        }
      };
    }
    function pay(fid, list2) {
      const f = D.FM[fid];
      const unpaid = list2.filter((p) => p.statut !== "paye").sort((a, b) => a.date.localeCompare(b.date));
      const periode = state.all ? "toutes p\xE9riodes" : `${MONTHS[Number(state.month.slice(5)) - 1]} ${state.month.slice(0, 4)}`;
      formModal({
        title: `<i class="fa-solid fa-money-bill-wave c-success"></i> Payer ${esc(formateurName(f))}`,
        size: "lg",
        submitLabel: "Payer et enregistrer le d\xE9caissement",
        body: `<p class="small muted mb-2">Le paiement cr\xE9e automatiquement un <b>d\xE9caissement</b> (cat\xE9gorie \xAB Salaires & honoraires \xBB) dans les Finances et marque les s\xE9ances comme pay\xE9es.</p>
        <div class="list mb-2" style="max-height:16rem;overflow:auto">${unpaid.map((p) => `<label class="list-item" style="cursor:pointer"><input type="checkbox" name="pt" value="${p.id}" checked style="accent-color:var(--primary)">
          <span class="grow"><b>${fdate(p.date)} \u2014 ${esc(p.module || "S\xE9ance")}</b><span>${nbS(p.nb_seances)} s\xE9ance(s) \xD7 ${num(p.taux)} \xB7 ${esc(app2.siteName(p.site_id))}</span></span><b>${num(p.montant)}</b></label>`).join("")}</div>
        <div class="form-grid">
          <div class="field"><label>Total \xE0 payer</label><div class="kpi-value" id="pay-total" style="font-size:1.5rem">${fcfa(sum(unpaid, (p) => p.montant))}</div></div>
          <div class="field"><label for="pay-d">Date du paiement *</label><input class="input" type="date" id="pay-d" name="date" required value="${iso()}" max="${iso()}"></div>
          <div class="field"><label for="pay-m">Mode de paiement</label><select class="select" id="pay-m" name="mode">${Object.entries(MODES_PAIEMENT).map(([k2, v]) => `<option value="${k2}" ${(f?.mode_paiement || "especes") === k2 ? "selected" : ""}>${v.label}</option>`).join("")}</select></div>
          <div class="field"><label for="pay-r">R\xE9f\xE9rence</label><input class="input" id="pay-r" name="ref" placeholder="N\xB0 transaction, ch\xE8que\u2026"></div>
        </div>`,
        onMount(fm) {
          fm.querySelectorAll("[name=pt]").forEach((c) => c.onchange = () => {
            const ids = [...fm.querySelectorAll("[name=pt]:checked")].map((x) => x.value);
            fm.querySelector("#pay-total").textContent = fcfa(sum(unpaid.filter((p) => ids.includes(p.id)), (p) => p.montant));
          });
        },
        async onSubmit(fm) {
          const ids = [...fm.querySelectorAll("[name=pt]:checked")].map((x) => x.value);
          const chosen = unpaid.filter((p) => ids.includes(p.id));
          if (!chosen.length) throw new Error("S\xE9lectionnez au moins une s\xE9ance.");
          const bySite = {};
          chosen.forEach((p) => {
            var _a;
            return (bySite[_a = p.site_id] || (bySite[_a] = [])).push(p);
          });
          const allExp = await store.all("expenses", { force: true });
          const created = [];
          for (const [site_id, ps] of Object.entries(bySite)) {
            const montant = sum(ps, (p) => p.montant);
            const exp = await store.insert("expenses", {
              piece_no: nextNumber([...allExp, ...created], "piece_no", "D"),
              site_id,
              categorie: "salaires",
              libelle: `Honoraires formateur ${formateurName(f)} \u2014 ${nbS(sum(ps, (p) => p.nb_seances))} s\xE9ance(s) (${periode})`,
              beneficiaire: formateurName(f),
              montant,
              mode: fm.mode.value,
              date_depense: fm.date.value,
              justificatif: fm.ref.value.trim() || "Pointage formateur",
              saisi_par: me().nom_complet
            }, `Paiement formateur ${formateurShort(f)} (${num(montant)} FCFA)`);
            created.push(exp);
            for (const p of ps) await store.update("pointages", p.id, { statut: "paye", expense_id: exp.id, date_paiement: fm.date.value });
          }
          toast(`Paiement enregistr\xE9 \u2014 ${fcfa(sum(chosen, (p) => p.montant))}`);
          await load3();
          draw();
          if (await confirmDialog({ title: "Paiement enregistr\xE9", message: "Imprimer l'\xE9tat de paiement sign\xE9 par le formateur ?", confirmLabel: "Imprimer", cancelLabel: "Fermer", tone: "success", icon: "fa-check" }))
            printEtat(fid, chosen.map((p) => ({ ...p, statut: "paye", date_paiement: fm.date.value })), true);
        }
      });
    }
    function printEtat(fid, list2, recu = false) {
      const f = D.FM[fid];
      const rows = [...list2].sort((a, b) => a.date.localeCompare(b.date));
      const total = sum(rows, (p) => p.montant), paid = sum(rows.filter((p) => p.statut === "paye"), (p) => p.montant);
      const periode = state.all ? "Toutes p\xE9riodes" : `${MONTHS[Number(state.month.slice(5)) - 1]} ${state.month.slice(0, 4)}`;
      const body = `<table class="doc-table doc-id"><tr><th>Formateur</th><td><b>${esc(formateurName(f))}</b></td><th>P\xE9riode</th><td style="text-transform:capitalize">${esc(periode)}</td></tr>
        <tr><th>T\xE9l\xE9phone</th><td>${esc(f?.telephone || "\u2014")}</td><th>Taux / s\xE9ance</th><td>${fcfa(tauxFor(f, settings))} (${Math.round((settings.duree_seance_min || 120) / 60)} h)</td></tr></table>
      <table class="doc-grid"><thead><tr><th>Date</th><th>Cours</th><th>Fili\xE8re(s)</th><th>Horaire</th><th>S\xE9ances</th><th>Taux</th><th>Montant</th></tr></thead><tbody>
        ${rows.map((p) => `<tr><td class="nowrap">${esc(DAYS[parseDate(p.date).getDay()].slice(0, 3))}. ${fdate(p.date, { day: "2-digit", month: "2-digit", year: "numeric" })}</td><td>${esc(p.module || "")}</td><td>${esc(filieresSigles(p.filiere_ids, F2))}</td><td class="nowrap">${p.heure_debut ? `${hhmm(p.heure_debut)}-${hhmm(p.heure_fin)}` : ""}</td><td class="c">${nbS(p.nb_seances)}</td><td class="r">${num(p.taux)}</td><td class="r">${num(p.montant)}</td></tr>`).join("")}
        <tr class="doc-grp"><td colspan="4">TOTAL</td><td class="c">${nbS(sum(rows, (p) => p.nb_seances))}</td><td></td><td class="r">${num(total)}</td></tr></tbody></table>
      <table class="doc-table doc-total"><tr><th>Montant total</th><td><b>${fcfa(total)}</b></td><th>Pay\xE9</th><td>${fcfa(paid)}</td><th>Reste</th><td>${fcfa(total - paid)}</td></tr></table>
      <p>Arr\xEAt\xE9 le pr\xE9sent \xE9tat \xE0 la somme de <b>${esc(numberToFrench(recu ? paid : total))} francs CFA</b>.</p>
      <div class="doc-signs"><div><b>Le formateur</b><div class="doc-stamp">${recu ? "Pour acquit" : "Signature"}</div></div><div><b>Le chef de centre</b><div class="doc-stamp">Signature et cachet</div></div></div>`;
      printHTML(officialPage({ settings, sites, title: recu ? "\xC9TAT DE PAIEMENT \u2014 HONORAIRES FORMATEUR" : "\xC9TAT DE POINTAGE DU FORMATEUR", body }), { title: `\xC9tat \u2014 ${formateurName(f)}` });
    }
    draw();
  }
  function kpi3(label, value, icon, tone, foot) {
    return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value" style="font-size:1.45rem">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
  }
  var init_pointage = __esm({
    "public/js/pages/pointage.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_docs();
      init_domain();
      init_catalog();
      init_teaching();
      init_teaching();
    }
  });

  // public/js/pages/evaluations.js
  var evaluations_exports = {};
  __export(evaluations_exports, {
    render: () => render10
  });
  async function render10({ el, app: app2, query }) {
    const state = { type: "", filiere: "", session: "", statut: "", q: "" };
    const [sites, filieres, sessions] = await store.many("sites", "filieres", "sessions");
    const F2 = byId(filieres), SES = byId(sessions);
    let evals = [], grades = [], students = [];
    const load3 = async () => {
      const [e, g, s] = await store.many("evaluations", "grades", "students");
      evals = app2.bySite(e);
      grades = g;
      students = app2.bySite(s);
    };
    await load3();
    function draw() {
      let rows = [...evals];
      if (state.type) rows = rows.filter((e) => e.type === state.type);
      if (state.filiere) rows = rows.filter((e) => e.filiere_id === state.filiere);
      if (state.session) rows = rows.filter((e) => e.session_id === state.session);
      if (state.statut) rows = rows.filter((e) => e.statut === state.statut);
      if (state.q) {
        const q = normalize(state.q);
        rows = rows.filter((e) => normalize(`${e.titre} ${e.module} ${F2[e.filiere_id]?.nom}`).includes(q));
      }
      rows.sort((a, b) => b.date.localeCompare(a.date));
      const counts = Object.fromEntries(Object.keys(TYPES_EVALUATION).map((k2) => [k2, evals.filter((e) => e.type === k2).length]));
      const gByEval = grades.reduce((m, g) => {
        var _a;
        return (m[_a = g.evaluation_id] || (m[_a] = [])).push(g), m;
      }, {});
      const upcoming = evals.filter((e) => e.date >= iso()).length;
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Scolarit\xE9 \xB7 devoirs, examens de mi-parcours et de fin de session, expos\xE9s</p><h1>\xC9valuations</h1></div>
        <div class="page-actions"><button class="btn btn-ghost" id="bulletins"><i class="fa-solid fa-file-lines"></i> Relev\xE9s de notes</button>
        ${can("evaluations", "c") ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-plus"></i> Nouvelle \xE9valuation</button>' : ""}</div></div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${Object.entries(TYPES_EVALUATION).map(([k2, t]) => `<button class="card kpi" data-type="${k2}" style="cursor:pointer;text-align:left;${state.type === k2 ? "outline:2px solid var(--primary)" : ""}"><div class="kpi-top"><span class="kpi-label">${t.label}</span><span class="kpi-icon tone-${t.tone}"><i class="fa-solid ${t.icon}"></i></span></div><div class="kpi-value">${counts[k2]}</div><div class="kpi-foot">${evals.filter((e) => e.type === k2 && e.statut !== "corrige").length} \xE0 corriger / planifi\xE9(s)</div></button>`).join("")}
      </div>
      <div class="card solid">
        <div class="filters mb-2">
          <div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Titre, module, fili\xE8re\u2026" value="${esc(state.q)}"></div>
          <select class="select" id="f-type"><option value="">Tous types</option>${Object.entries(TYPES_EVALUATION).map(([k2, t]) => `<option value="${k2}" ${state.type === k2 ? "selected" : ""}>${t.label}</option>`).join("")}</select>
          <select class="select" id="f-fil"><option value="">Toutes fili\xE8res</option>${options([...filieres].sort((a, b) => a.nom.localeCompare(b.nom)), state.filiere)}</select>
          <select class="select" id="f-ses"><option value="">Toutes sessions</option>${options([...sessions].sort((a, b) => b.date_debut.localeCompare(a.date_debut)), state.session)}</select>
          <select class="select" id="f-st"><option value="">Tous statuts</option><option value="planifie" ${state.statut === "planifie" ? "selected" : ""}>Planifi\xE9</option><option value="corrige" ${state.statut === "corrige" ? "selected" : ""}>Corrig\xE9</option></select>
          <span class="small muted">${upcoming} \xE0 venir</span>
        </div>
        ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Date</th><th>\xC9valuation</th><th>Type</th><th>Fili\xE8re</th>${!app2.site && isSuper() ? "<th>Site</th>" : ""}<th>Coef.</th><th>Notes</th><th>Moyenne</th><th></th></tr></thead><tbody>
          ${rows.slice(0, 200).map((e) => {
        const t = TYPES_EVALUATION[e.type];
        const g = gByEval[e.id] || [];
        const d = parseDate(e.date);
        const avg = g.length ? g.reduce((a, x) => a + x.note, 0) / g.length : null;
        const n = students.filter((s) => s.site_id === e.site_id && s.filiere_id === e.filiere_id && s.session_id === e.session_id && s.statut !== "abandon").length;
        return `<tr><td data-label="Date" class="nowrap"><b>${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}</b> <span class="muted small">${d.getFullYear()}</span></td>
              <td class="cell-main"><b>${esc(e.titre)}</b><div class="small muted">${esc(e.module)}</div></td>
              <td data-label="Type">${badge(t.label, t.tone, true)}</td>
              <td data-label="Fili\xE8re" class="small">${esc(F2[e.filiere_id]?.nom || "")}<div class="tiny muted">${esc(SES[e.session_id]?.nom || "")}</div></td>
              ${!app2.site && isSuper() ? `<td data-label="Site" class="nowrap small">${esc(app2.siteName(e.site_id))}</td>` : ""}
              <td data-label="Coef.">${e.coefficient}</td>
              <td data-label="Notes">${e.statut === "corrige" ? badge(`${g.length}/${n}`, g.length >= n ? "success" : "warning") : badge("Planifi\xE9", "info")}</td>
              <td data-label="Moyenne" class="bold ${avg !== null && avg < e.bareme / 2 ? "c-danger" : ""}">${avg !== null ? avg.toFixed(2) : "\u2014"}</td>
              <td><div class="actions"><button class="btn btn-sm btn-soft" data-grades="${e.id}"><i class="fa-solid fa-list-check"></i> Notes</button>
                ${can("evaluations", "u") ? `<button class="icon-btn sm" data-edit="${e.id}" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ""}
                ${can("evaluations", "d") ? `<button class="icon-btn sm" data-del="${e.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}</div></td></tr>`;
      }).join("")}</tbody></table></div>${rows.length > 200 ? '<p class="small muted mt-1">200 premi\xE8res lignes affich\xE9es \u2014 affinez les filtres.</p>' : ""}` : empty("Aucune \xE9valuation", "fa-file-pen")}
      </div>`;
      el.querySelector("#q").addEventListener("input", (e) => {
        state.q = e.target.value;
        draw();
        const i = el.querySelector("#q");
        i.focus();
        i.setSelectionRange(i.value.length, i.value.length);
      });
      el.querySelector("#f-type").onchange = (e) => {
        state.type = e.target.value;
        draw();
      };
      el.querySelector("#f-fil").onchange = (e) => {
        state.filiere = e.target.value;
        draw();
      };
      el.querySelector("#f-ses").onchange = (e) => {
        state.session = e.target.value;
        draw();
      };
      el.querySelector("#f-st").onchange = (e) => {
        state.statut = e.target.value;
        draw();
      };
      el.querySelector("#add")?.addEventListener("click", () => evalForm());
      el.querySelector("#bulletins").onclick = bulletins;
    }
    el.addEventListener("click", async (e) => {
      const t = e.target.closest("[data-type]");
      if (t) {
        state.type = state.type === t.dataset.type ? "" : t.dataset.type;
        draw();
      }
      const ed = e.target.closest("[data-edit]");
      if (ed) evalForm(evals.find((x) => x.id === ed.dataset.edit));
      const gr = e.target.closest("[data-grades]");
      if (gr) gradesModal(evals.find((x) => x.id === gr.dataset.grades));
      const del = e.target.closest("[data-del]");
      if (del) {
        const x = evals.find((y) => y.id === del.dataset.del);
        if (await confirmDialog({ title: "Supprimer cette \xE9valuation ?", message: `<b>${esc(x.titre)}</b> et toutes ses notes seront supprim\xE9es.`, confirmLabel: "Supprimer" })) {
          await store.removeWhere("grades", "evaluation_id", x.id);
          await store.remove("evaluations", x.id, `\xC9valuation ${x.titre}`, x.site_id);
          toast("\xC9valuation supprim\xE9e");
          await load3();
          draw();
        }
      }
    });
    function evalForm(x) {
      const isNew = !x;
      const u = me();
      const vs = app2.site ? sites.filter((s) => s.id === app2.site) : isSuper() ? sites : sites.filter((s) => s.id === u.site_id);
      x = x || { type: "devoir", date: iso(), coefficient: 1, bareme: 20, statut: "planifie", site_id: vs[0]?.id, session_id: sessions.find((s) => s.statut === "en_cours")?.id };
      formModal({
        title: isNew ? '<i class="fa-solid fa-file-pen c-primary"></i> Nouvelle \xE9valuation' : `Modifier \u2014 ${esc(x.titre)}`,
        body: `<div class="form-grid">
        <div class="field"><label>Type *</label><select class="select" name="type" id="etype">${Object.entries(TYPES_EVALUATION).map(([k2, t]) => `<option value="${k2}" ${x.type === k2 ? "selected" : ""}>${t.label}</option>`).join("")}</select></div>
        <div class="field"><label>Titre *</label><input class="input" name="titre" required value="${esc(x.titre || "")}" placeholder="Ex. Devoir n\xB01"></div>
        <div class="field"><label>Module / mati\xE8re *</label><input class="input" name="module" required value="${esc(x.module || "")}"></div>
        <div class="field"><label>Date *</label><input class="input" type="date" name="date" required value="${esc(x.date)}"></div>
        <div class="field"><label>Site *</label><select class="select" name="site_id" ${vs.length === 1 ? "disabled" : ""}>${options(vs, x.site_id)}</select></div>
        <div class="field"><label>Session *</label><select class="select" name="session_id" required>${options([...sessions].sort((a, b) => b.date_debut.localeCompare(a.date_debut)), x.session_id)}</select></div>
        <div class="field full"><label>Fili\xE8re *</label><select class="select" name="filiere_id" required>${options([...filieres].sort((a, b) => a.nom.localeCompare(b.nom)), x.filiere_id, { empty: "Choisir\u2026" })}</select></div>
        <div class="field"><label>Coefficient</label><input class="input" type="number" min="1" max="10" name="coefficient" id="coef" value="${x.coefficient}"></div>
        <div class="field"><label>Bar\xE8me (not\xE9 sur)</label><input class="input" type="number" min="1" name="bareme" value="${x.bareme}"></div>
        <div class="field full"><label>Consignes / description</label><textarea class="textarea" name="description">${esc(x.description || "")}</textarea></div>
      </div>`,
        onMount(form2) {
          form2.querySelector("#etype").onchange = (e) => {
            var _a;
            if (isNew) {
              const c = { devoir: 1, expose: 1, examen_mi: 2, examen_fin: 3 }[e.target.value];
              form2.querySelector("#coef").value = c;
              const titles = { devoir: "Devoir n\xB0", expose: "Expos\xE9", examen_mi: "Examen de mi-parcours", examen_fin: "Examen de fin de session" };
              (_a = form2.titre).value || (_a.value = titles[e.target.value]);
            }
          };
        },
        async onSubmit(form2) {
          const v = formData(form2);
          if (vs.length === 1) v.site_id = vs[0].id;
          if (isNew) {
            v.statut = "planifie";
            await store.insert("evaluations", v, `\xC9valuation ${v.titre}`);
          } else await store.update("evaluations", x.id, v, `\xC9valuation ${v.titre}`);
          toast("\xC9valuation enregistr\xE9e");
          await load3();
          draw();
        }
      });
    }
    function gradesModal(ev) {
      const list2 = students.filter((s) => s.site_id === ev.site_id && s.filiere_id === ev.filiere_id && s.session_id === ev.session_id && s.statut !== "abandon").sort((a, b) => fullName(a).localeCompare(fullName(b)));
      const existing = Object.fromEntries(grades.filter((g) => g.evaluation_id === ev.id).map((g) => [g.student_id, g]));
      const editable = can("evaluations", "u") || can("evaluations", "c");
      const m = modal({
        title: `<i class="fa-solid fa-list-check c-primary"></i> ${esc(ev.titre)} \u2014 ${esc(ev.module)}`,
        size: "lg",
        body: `<p class="small muted mb-2">${esc(F2[ev.filiere_id]?.nom)} \xB7 ${esc(SES[ev.session_id]?.nom)} \xB7 ${fdate(ev.date)} \xB7 not\xE9 sur ${ev.bareme} \xB7 coef. ${ev.coefficient}</p>
        ${list2.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>\xC9tudiant</th><th style="width:8rem">Note /${ev.bareme}</th><th>Appr\xE9ciation</th></tr></thead><tbody>
        ${list2.map((s) => {
          const g = existing[s.id];
          return `<tr><td><div class="person" style="min-width:0"><span><b>${esc(fullName(s))}</b><span>${esc(s.matricule)}</span></span></div></td>
          <td><input class="input" type="number" step="0.25" min="0" max="${ev.bareme}" data-note="${s.id}" value="${g?.note ?? ""}" ${editable ? "" : "disabled"} style="min-height:2.3rem;padding:.4rem .6rem" aria-label="Note de ${esc(fullName(s))}"></td>
          <td><input class="input" data-app="${s.id}" value="${esc(g?.appreciation || "")}" ${editable ? "" : "disabled"} style="min-height:2.3rem;padding:.4rem .6rem" placeholder="\u2014" aria-label="Appr\xE9ciation"></td></tr>`;
        }).join("")}
        </tbody></table></div>` : empty("Aucun \xE9tudiant dans ce groupe")}`,
        footer: `<button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button><button class="btn btn-ghost" data-close>Fermer</button>${editable && list2.length ? '<button class="btn btn-primary" id="save"><i class="fa-solid fa-check"></i> Enregistrer les notes</button>' : ""}`
      });
      m.el.querySelector("#csv").onclick = () => downloadCSV(`notes-${ev.titre}-${ev.date}.csv`, list2, [{ label: "Matricule", value: "matricule" }, { label: "Nom", value: (s) => fullName(s) }, { label: "Note", value: (s) => existing[s.id]?.note ?? "" }, { label: "Appr\xE9ciation", value: (s) => existing[s.id]?.appreciation ?? "" }]);
      m.el.querySelector("#save")?.addEventListener("click", async (e) => {
        const btn = e.currentTarget;
        btn.disabled = true;
        try {
          let n = 0;
          for (const s of list2) {
            const raw = m.el.querySelector(`[data-note="${s.id}"]`).value;
            const appr = m.el.querySelector(`[data-app="${s.id}"]`).value.trim() || null;
            const g = existing[s.id];
            if (raw === "") {
              if (g) await store.remove("grades", g.id);
              continue;
            }
            const note = Math.max(0, Math.min(Number(ev.bareme), Number(raw)));
            if (g) {
              if (g.note !== note || (g.appreciation || null) !== appr) {
                await store.update("grades", g.id, { note, appreciation: appr });
                n++;
              }
            } else {
              await store.insert("grades", { evaluation_id: ev.id, student_id: s.id, site_id: ev.site_id, note, appreciation: appr });
              n++;
            }
          }
          if (ev.statut !== "corrige") await store.update("evaluations", ev.id, { statut: "corrige" });
          store.log("modification", "grades", `Notes \u2014 ${ev.titre} (${n})`, ev.site_id).catch(() => {
          });
          toast(`${n} note(s) enregistr\xE9e(s)`);
          m.close();
          await load3();
          draw();
        } catch (err) {
          toast(err.message, "error");
          btn.disabled = false;
        }
      });
    }
    function bulletins() {
      var _a;
      const groups = {};
      for (const s of students.filter((s2) => s2.statut !== "abandon")) (groups[_a = `${s.filiere_id}|${s.session_id}|${s.site_id}`] || (groups[_a] = [])).push(s);
      const keys = Object.keys(groups).sort();
      const m = modal({
        title: "Relev\xE9s de notes",
        size: "sm",
        body: `<div class="field"><label>Groupe (fili\xE8re \xB7 session \xB7 site)</label><select class="select" id="grp">${keys.map((k2) => {
          const [f, s, si] = k2.split("|");
          return `<option value="${k2}">${esc(F2[f]?.nom)} \xB7 ${esc(SES[s]?.nom.replace("Session ", ""))} \xB7 ${esc(app2.siteName(si))} (${groups[k2].length})</option>`;
        }).join("")}</select></div>`,
        footer: '<button class="btn btn-ghost" data-close>Annuler</button><button class="btn btn-primary" id="go"><i class="fa-solid fa-print"></i> Imprimer</button>'
      });
      m.el.querySelector("#go").onclick = () => {
        const k2 = m.el.querySelector("#grp").value;
        const [f, s, si] = k2.split("|");
        const evs = evals.filter((e) => e.filiere_id === f && e.session_id === s && e.site_id === si && e.statut === "corrige").sort((a, b) => a.date.localeCompare(b.date));
        const evById = byId(evs);
        const list2 = groups[k2].sort((a, b) => fullName(a).localeCompare(fullName(b)));
        const ranked = list2.map((st) => ({ st, avg: studentAverage(st.id, grades.filter((g) => evById[g.evaluation_id]), evById) })).sort((a, b) => (b.avg?.moyenne ?? -1) - (a.avg?.moyenne ?? -1));
        printHTML(`<div class="doc" style="padding:5mm;font-size:8.5pt"><div style="display:flex;gap:4mm;align-items:center;margin-bottom:4mm;border-bottom:3px solid #1e4fa1;padding-bottom:3mm"><img src="assets/img/logo.png" style="width:16mm"><div><b style="font-size:14pt;color:#1e4fa1">INSTITUT C-TECH \u2014 Relev\xE9 de notes</b><br>${esc(F2[f]?.nom)} \xB7 ${esc(SES[s]?.nom)} \xB7 ${esc(app2.siteName(si))}</div></div>
        <table style="width:100%;border-collapse:collapse"><tr style="background:#eef4fd"><th style="border:1px solid #ccc;padding:1.5mm">Rang</th><th style="border:1px solid #ccc;text-align:left;padding:1.5mm">\xC9tudiant</th>${evs.map((e) => `<th style="border:1px solid #ccc;padding:1mm;font-size:7pt">${esc(e.titre)}<br><i>${esc(e.module)}</i><br>coef ${e.coefficient}</th>`).join("")}<th style="border:1px solid #ccc">Moy.</th><th style="border:1px solid #ccc">Mention</th></tr>
        ${ranked.map((r, i) => `<tr><td style="border:1px solid #ccc;text-align:center">${r.avg ? i + 1 : "\u2014"}</td><td style="border:1px solid #ccc;padding:1.5mm"><b>${esc(fullName(r.st))}</b><br><span style="color:#777">${esc(r.st.matricule)}</span></td>${evs.map((e) => {
          const g = grades.find((x) => x.evaluation_id === e.id && x.student_id === r.st.id);
          return `<td style="border:1px solid #ccc;text-align:center">${g ? g.note : "\u2014"}</td>`;
        }).join("")}<td style="border:1px solid #ccc;text-align:center;font-weight:bold">${r.avg ? r.avg.moyenne.toFixed(2) : "\u2014"}</td><td style="border:1px solid #ccc;text-align:center">${r.avg ? MENTIONS(r.avg.moyenne) : "\u2014"}</td></tr>`).join("")}</table>
        <p style="margin-top:5mm;color:#666">\xC9dit\xE9 le ${(/* @__PURE__ */ new Date()).toLocaleDateString("fr-FR")}</p></div>`, { landscape: evs.length > 5 });
        m.close();
      };
    }
    draw();
    if (query.nouveau && can("evaluations", "c")) {
      history.replaceState(null, "", "#/scolarite/evaluations");
      evalForm();
    }
  }
  var init_evaluations = __esm({
    "public/js/pages/evaluations.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_domain();
      init_catalog();
    }
  });

  // public/js/pages/budgets.js
  var budgets_exports = {};
  __export(budgets_exports, {
    budgetWarning: () => budgetWarning,
    render: () => render11
  });
  async function render11({ el, app: app2 }) {
    const u = me();
    const sites = isSuper() ? app2.sites.filter((s) => s.actif !== false) : app2.sites.filter((s) => s.id === u.site_id);
    const state = { site: app2.site || u.site_id || sites[0]?.id, month: iso().slice(0, 7) };
    const edit = isSuper() || isAdmin();
    let budgets, expenses;
    const load3 = async () => {
      [budgets, expenses] = await Promise.all([store.all("budgets", { force: true }), store.all("expenses")]);
    };
    await load3();
    const cats = Object.entries(CATEGORIES_DEPENSE).filter(([k2]) => k2 !== "remboursement");
    const draw = () => {
      const [y, m] = state.month.split("-").map(Number);
      const B = budgets.filter((b) => b.site_id === state.site && b.mois === state.month);
      const E = expenses.filter((e) => e.site_id === state.site && e.date_depense.startsWith(state.month));
      const rows = cats.map(([k2, c]) => {
        const b = B.find((x) => x.categorie === k2);
        const r = sum(E.filter((e) => e.categorie === k2), (e) => e.montant);
        return { k: k2, c, b: b?.montant ?? null, id: b?.id, r };
      });
      const tb = sum(rows, (x) => x.b || 0), tr = sum(rows.filter((x) => x.b != null), (x) => x.r), over = rows.filter((x) => x.b != null && x.r > x.b);
      const conso = isSuper() ? sites.map((s) => {
        const bs = budgets.filter((b) => b.site_id === s.id && b.mois === state.month);
        const es = expenses.filter((e) => e.site_id === s.id && e.date_depense.startsWith(state.month));
        return { s, b: sum(bs, (b) => b.montant), r: sum(es.filter((e) => bs.some((b) => b.categorie === e.categorie)), (e) => e.montant), total: sum(es, (e) => e.montant) };
      }) : [];
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Pr\xE9visions de d\xE9penses et suivi du r\xE9alis\xE9 \xB7 alerte \xE0 80 % et en cas de d\xE9passement</p><h1>Budgets</h1></div>
        <div class="page-actions">
          <button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button>
          ${edit ? '<button class="btn btn-ghost" id="copy"><i class="fa-regular fa-copy"></i> Reprendre le mois pr\xE9c\xE9dent</button>' : ""}</div></div>
      <div class="filters mb-2">
        ${sites.length > 1 ? `<select class="select" id="f-site" aria-label="Site">${options(sites, state.site)}</select>` : ""}
        <input class="input" type="month" id="f-month" value="${state.month}" aria-label="Mois" style="width:auto">
      </div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${kpi4("Budget du mois", fcfa(tb), "fa-chart-pie", "primary", `${MONTHS[m - 1]} ${y}`)}
        ${kpi4("R\xE9alis\xE9 (postes budg\xE9t\xE9s)", fcfa(tr), "fa-receipt", "info", tb ? `${Math.round(tr / tb * 100)} % consomm\xE9` : "\u2014")}
        ${kpi4("Reste disponible", fcfa(tb - tr), "fa-piggy-bank", tb - tr < 0 ? "danger" : "success", tb - tr < 0 ? "budget d\xE9pass\xE9" : "sur les postes budg\xE9t\xE9s")}
        ${kpi4("Postes d\xE9pass\xE9s", num(over.length), "fa-triangle-exclamation", over.length ? "danger" : "success", over.map((x) => x.c.label).join(", ") || "aucun")}
      </div>
      <div class="card solid">
        <div class="table-wrap"><table class="table responsive"><thead><tr><th>Cat\xE9gorie</th><th class="text-right" style="width:11rem">Budget (FCFA)</th><th class="text-right">R\xE9alis\xE9</th><th style="width:30%">Consommation</th><th class="text-right">Reste</th></tr></thead><tbody>
          ${rows.map((x) => {
        const pct = x.b ? x.r / x.b * 100 : null;
        const tone = pct == null ? "primary" : pct > 100 ? "danger" : pct >= 80 ? "warning" : "success";
        return `<tr><td class="cell-main"><span class="flex" style="gap:.5rem"><i class="fa-solid ${x.c.icon}" style="color:${x.c.color}"></i><b>${esc(x.c.label)}</b></span></td>
            <td data-label="Budget" class="text-right">${edit ? `<input class="input text-right" type="number" min="0" step="1000" data-budget="${x.k}" value="${x.b ?? ""}" placeholder="\u2014" style="max-width:10rem;margin-left:auto">` : x.b != null ? num(x.b) : "\u2014"}</td>
            <td data-label="R\xE9alis\xE9" class="text-right bold">${num(x.r)}</td>
            <td data-label="Consommation">${pct == null ? '<span class="small muted">non budg\xE9t\xE9</span>' : `<div class="progress"><span style="width:${Math.min(100, pct)}%;background:var(--${tone})"></span></div><span class="tiny c-${tone}">${Math.round(pct)} %</span>`}</td>
            <td data-label="Reste" class="text-right ${x.b != null && x.b - x.r < 0 ? "c-danger bold" : ""}">${x.b != null ? num(x.b - x.r) : "\u2014"}</td></tr>`;
      }).join("")}
          </tbody><tfoot><tr><th>Total</th><th class="text-right">${num(tb)}</th><th class="text-right">${num(sum(rows, (x) => x.r))}</th><th></th><th class="text-right">${num(tb - tr)}</th></tr></tfoot></table></div>
        ${edit ? '<p class="tiny muted mt-1"><i class="fa-solid fa-circle-info"></i> Les montants sont enregistr\xE9s automatiquement d\xE8s que vous quittez la case.</p>' : ""}
      </div>
      ${isSuper() && conso.length > 1 ? `<div class="card solid mt-2"><div class="card-head"><h3>Vue consolid\xE9e \u2014 ${MONTHS[m - 1]} ${y}</h3></div>
        <div class="table-wrap"><table class="table responsive"><thead><tr><th>Site</th><th class="text-right">Budget</th><th class="text-right">R\xE9alis\xE9 budg\xE9t\xE9</th><th class="text-right">Total d\xE9penses</th><th>Consommation</th></tr></thead><tbody>
        ${conso.map((c) => `<tr><td class="cell-main"><b>${esc(c.s.nom)}</b></td><td data-label="Budget" class="text-right">${num(c.b)}</td><td data-label="R\xE9alis\xE9" class="text-right">${num(c.r)}</td><td data-label="Total" class="text-right">${num(c.total)}</td>
          <td data-label="Conso.">${c.b ? `<div class="progress"><span style="width:${Math.min(100, c.r / c.b * 100)}%;background:var(--${c.r > c.b ? "danger" : "success"})"></span></div><span class="tiny">${Math.round(c.r / c.b * 100)} %</span>` : '<span class="small muted">\u2014</span>'}</td></tr>`).join("")}
        </tbody></table></div></div>` : ""}`;
    };
    draw();
    el.addEventListener("change", async (e) => {
      if (e.target.id === "f-site") {
        state.site = e.target.value;
        draw();
        return;
      }
      if (e.target.id === "f-month") {
        state.month = e.target.value || iso().slice(0, 7);
        draw();
        return;
      }
      const k2 = e.target.dataset.budget;
      if (k2) {
        const v = e.target.value === "" ? null : Math.max(0, Math.round(Number(e.target.value)));
        const cur = budgets.find((b) => b.site_id === state.site && b.mois === state.month && b.categorie === k2);
        try {
          if (v == null && cur) await store.remove("budgets", cur.id);
          else if (cur) await store.update("budgets", cur.id, { montant: v });
          else if (v != null) await store.insert("budgets", { site_id: state.site, mois: state.month, categorie: k2, montant: v });
          toast("Budget enregistr\xE9");
          await load3();
          draw();
        } catch (err) {
          toast(err.message, "error");
        }
      }
    });
    el.addEventListener("click", async (e) => {
      if (e.target.closest("#copy")) {
        const [y, m] = state.month.split("-").map(Number);
        const p = new Date(y, m - 2, 1);
        const prev = `${p.getFullYear()}-${String(p.getMonth() + 1).padStart(2, "0")}`;
        const src = budgets.filter((b) => b.site_id === state.site && b.mois === prev);
        if (!src.length) return toast("Aucun budget le mois pr\xE9c\xE9dent", "info");
        if (!await confirmDialog({ title: "Reprendre les budgets du mois pr\xE9c\xE9dent ?", message: `${src.length} poste(s) seront copi\xE9s (les postes d\xE9j\xE0 saisis sont conserv\xE9s).`, confirmLabel: "Reprendre", tone: "primary", icon: "fa-copy" })) return;
        for (const b of src) if (!budgets.some((x) => x.site_id === state.site && x.mois === state.month && x.categorie === b.categorie)) await store.insert("budgets", { site_id: state.site, mois: state.month, categorie: b.categorie, montant: b.montant });
        toast("Budgets repris");
        await load3();
        draw();
      }
      if (e.target.closest("#csv")) downloadCSV(`budgets-${state.month}.csv`, budgets.filter((b) => b.mois === state.month), [
        { label: "Site", value: (b) => app2.siteName(b.site_id) },
        { label: "Mois", value: "mois" },
        { label: "Cat\xE9gorie", value: (b) => CATEGORIES_DEPENSE[b.categorie]?.label || b.categorie },
        { label: "Budget", value: "montant" },
        { label: "R\xE9alis\xE9", value: (b) => sum(expenses.filter((e2) => e2.site_id === b.site_id && e2.categorie === b.categorie && e2.date_depense.startsWith(b.mois)), (e2) => e2.montant) }
      ]);
    });
  }
  async function budgetWarning(site_id, categorie, date, montant) {
    try {
      const mois = String(date || iso()).slice(0, 7);
      const b = (await store.all("budgets")).find((x) => x.site_id === site_id && x.mois === mois && x.categorie === categorie);
      if (!b) return "";
      const r = sum((await store.all("expenses")).filter((e) => e.site_id === site_id && e.categorie === categorie && e.date_depense.startsWith(mois)), (e) => e.montant);
      const after = r + (Number(montant) || 0);
      if (after > b.montant) return `<span class="c-danger"><i class="fa-solid fa-triangle-exclamation"></i> Budget d\xE9pass\xE9 : ${num(after)} / ${num(b.montant)} FCFA</span>`;
      if (after >= b.montant * 0.8) return `<span class="c-warning"><i class="fa-solid fa-circle-exclamation"></i> Budget consomm\xE9 \xE0 ${Math.round(after / b.montant * 100)} % (${num(after)} / ${num(b.montant)} FCFA)</span>`;
      return `<span class="c-success">Budget : ${num(after)} / ${num(b.montant)} FCFA</span>`;
    } catch {
      return "";
    }
  }
  function kpi4(label, value, icon, tone, foot) {
    return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value" style="font-size:1.45rem">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
  }
  var init_budgets = __esm({
    "public/js/pages/budgets.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_catalog();
    }
  });

  // public/js/pages/decaissements.js
  var decaissements_exports = {};
  __export(decaissements_exports, {
    render: () => render12
  });
  async function render12({ el, app: app2, query }) {
    const d = /* @__PURE__ */ new Date();
    const state = { q: "", cat: "", page: 1, range: [iso(new Date(d.getFullYear(), d.getMonth(), 1)), iso(d)] };
    let sites = await store.all("sites");
    let all = [], rowsAll = [], demandes = [], settings = {};
    const load3 = async () => {
      [all, demandes, settings] = await Promise.all([store.all("expenses"), store.all("demandes_decaissement", { force: true }).catch(() => []), store.settings()]);
      rowsAll = app2.bySite(all);
      demandes = app2.bySite(demandes);
    };
    await load3();
    el.innerHTML = `
    <div class="page-head">
      <div><p class="eyebrow">Finances \xB7 d\xE9penses et sorties de caisse</p><h1>D\xE9caissements</h1></div>
      <div class="page-actions">${can("decaissements", "c") ? '<button class="btn btn-accent" id="add"><i class="fa-solid fa-plus"></i> Nouveau d\xE9caissement</button>' : ""}</div>
    </div><div id="valid"></div><div id="body"></div>`;
    const body = el.querySelector("#body");
    const ST2 = { en_attente: ["En attente de la DG", "warning"], approuvee: ["Approuv\xE9e", "success"], rejetee: ["Rejet\xE9e", "danger"], annulee: ["Annul\xE9e", "primary"] };
    function drawValid() {
      const box2 = el.querySelector("#valid");
      const pend = demandes.filter((d3) => d3.statut === "en_attente").sort((a, b) => a.created_at.localeCompare(b.created_at));
      const recent = demandes.filter((d3) => d3.statut !== "en_attente" && (isSuper() || d3.demande_par === me().id)).sort((a, b) => (b.decide_at || b.created_at).localeCompare(a.decide_at || a.created_at)).slice(0, 5);
      if (!pend.length && !recent.length) {
        box2.innerHTML = "";
        return;
      }
      box2.innerHTML = `<div class="card solid mb-2" id="validation" style="${pend.length ? "border-color:var(--warning)" : ""}">
      <div class="card-head"><div><h3><i class="fa-solid fa-stamp c-warning"></i> Validation des d\xE9caissements</h3><p class="sub">Au-del\xE0 de ${fcfa(settings.seuil_validation || 0)}, un d\xE9caissement doit \xEAtre approuv\xE9 par la Direction G\xE9n\xE9rale</p></div>${pend.length ? `<span class="badge tone-warning">${pend.length} en attente</span>` : ""}</div>
      <div class="list">${[...pend, ...recent].map((d3) => `<div class="list-item"><span class="kpi-icon tone-${ST2[d3.statut][1]}"><i class="fa-solid ${d3.statut === "en_attente" ? "fa-hourglass-half" : d3.statut === "approuvee" ? "fa-check" : "fa-xmark"}"></i></span>
        <span class="grow"><b>${esc(d3.numero || "")} \xB7 ${esc(d3.libelle)} \u2014 ${fcfa(d3.montant)}</b><span>${esc(app2.siteName(d3.site_id))} \xB7 ${esc(CATEGORIES_DEPENSE[d3.categorie]?.label || d3.categorie)} \xB7 demand\xE9 par ${esc(d3.demande_par_nom || "")} le ${new Date(d3.created_at).toLocaleString("fr-FR")}${d3.beneficiaire ? " \xB7 b\xE9n\xE9ficiaire : " + esc(d3.beneficiaire) : ""}</span>
          ${d3.motif ? `<span class="small"><i class="fa-regular fa-comment"></i> ${esc(d3.motif)}</span>` : ""}${d3.decision_motif ? `<span class="small c-${ST2[d3.statut][1]}">D\xE9cision : ${esc(d3.decision_motif)} (${esc(d3.decide_par_nom || "")})</span>` : ""}</span>
        ${badge(ST2[d3.statut][0], ST2[d3.statut][1])}
        ${d3.statut === "en_attente" && isSuper() ? `<button class="btn btn-sm btn-primary" data-approve="${d3.id}"><i class="fa-solid fa-check"></i> Approuver</button><button class="btn btn-sm btn-ghost" data-reject="${d3.id}"><i class="fa-solid fa-xmark"></i> Rejeter</button>` : ""}
        ${d3.statut === "en_attente" && !isSuper() && d3.demande_par === me().id ? `<button class="btn btn-sm btn-ghost" data-annul="${d3.id}">Annuler</button>` : ""}</div>`).join("")}</div></div>`;
    }
    function draw() {
      const [from, to] = state.range;
      const q = normalize(state.q);
      let rows = rowsAll.filter((x) => x.date_depense >= from && x.date_depense <= to);
      const periodRows = rows;
      if (state.cat) rows = rows.filter((x) => x.categorie === state.cat);
      if (q) rows = rows.filter((x) => normalize(`${x.piece_no} ${x.libelle} ${x.beneficiaire || ""}`).includes(q));
      rows.sort((a, b) => (b.date_depense + b.created_at).localeCompare(a.date_depense + a.created_at));
      const total = sum(rows, (x) => x.montant);
      const cats = Object.entries(CATEGORIES_DEPENSE).map(([k2, c]) => ({ key: k2, label: c.label, color: c.color, value: sum(periodRows.filter((x) => x.categorie === k2), (x) => x.montant) })).filter((c) => c.value > 0).sort((a, b) => b.value - a.value);
      const p = paginate(rows, state.page, 20);
      state.page = p.page;
      body.innerHTML = `
      <div class="grid grid-3" style="margin-bottom:1.25rem">
        <div class="card span-2">
          <div class="card-head"><div><h3>R\xE9partition des d\xE9penses</h3><p class="sub">P\xE9riode s\xE9lectionn\xE9e</p></div><span id="drp"></span></div>
          <div class="grid" style="grid-template-columns:minmax(0,14rem) 1fr;align-items:center" id="rep">
            ${donut(cats, { center: compactNum(sum(cats, (c) => c.value)), sub: "FCFA" })}
            <div class="list">${cats.slice(0, 6).map((c) => `<button class="list-item" data-cat="${c.key}" style="cursor:pointer;text-align:left;${state.cat === c.key ? "border-color:var(--primary)" : ""}"><span class="kpi-icon" style="background:${c.color}22;color:${c.color}"><i class="fa-solid ${CATEGORIES_DEPENSE[c.key].icon}"></i></span><span class="grow"><b>${esc(c.label)}</b><span>${Math.round(c.value / (sum(cats, (x) => x.value) || 1) * 100)}%</span></span><b class="nowrap">${num(c.value)}</b></button>`).join("") || empty("Aucune d\xE9pense")}</div>
          </div>
        </div>
        <div class="card kpi"><div class="kpi-top"><span class="kpi-label">Total d\xE9caiss\xE9</span><span class="kpi-icon tone-danger"><i class="fa-solid fa-circle-arrow-up"></i></span></div>
          <div class="kpi-value" style="font-size:1.6rem">${fcfa(total)}</div><div class="kpi-foot">${rows.length} op\xE9ration(s)${state.cat ? " \xB7 " + esc(CATEGORIES_DEPENSE[state.cat].label) : ""}</div>
          ${state.cat ? '<button class="btn btn-sm btn-ghost" data-cat="">Toutes cat\xE9gories</button>' : ""}
          <div class="list mt-1">${Object.entries(MODES_PAIEMENT).map(([k2, m]) => {
        const v = sum(rows.filter((x) => x.mode === k2), (x) => x.montant);
        return v ? `<div class="flex between small"><span><i class="fa-solid ${m.icon} muted"></i> ${m.label}</span><b>${num(v)}</b></div>` : "";
      }).join("")}</div>
        </div>
      </div>
      <div class="card solid">
        <div class="filters mb-2">
          <div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="N\xB0 pi\xE8ce, libell\xE9, b\xE9n\xE9ficiaire\u2026" value="${esc(state.q)}" aria-label="Rechercher"></div>
          <select class="select" id="f-cat" aria-label="Cat\xE9gorie"><option value="">Toutes cat\xE9gories</option>${Object.entries(CATEGORIES_DEPENSE).map(([k2, c]) => `<option value="${k2}" ${state.cat === k2 ? "selected" : ""}>${c.label}</option>`).join("")}</select>
          <button class="btn btn-ghost btn-sm" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button>
        </div>
        ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Pi\xE8ce</th><th>Date</th><th>Libell\xE9</th><th>Cat\xE9gorie</th>${!app2.site && isSuper() ? "<th>Site</th>" : ""}<th>Mode</th><th class="text-right">Montant</th><th></th></tr></thead><tbody>
        ${p.rows.map((x) => {
        const c = CATEGORIES_DEPENSE[x.categorie] || CATEGORIES_DEPENSE.autre;
        return `<tr>
          <td data-label="Pi\xE8ce" class="bold nowrap">${esc(x.piece_no)}</td><td data-label="Date" class="nowrap">${fdate(x.date_depense)}</td>
          <td class="cell-main"><b>${esc(x.libelle)}</b>${x.beneficiaire ? `<div class="small muted">${esc(x.beneficiaire)}</div>` : ""}${x.motif ? `<div class="tiny" style="color:var(--accent)"><i class="fa-regular fa-comment"></i> ${esc(x.motif)}</div>` : ""}</td>
          <td data-label="Cat\xE9gorie"><span class="badge plain" style="background:${c.color}1f;color:${c.color}"><i class="fa-solid ${c.icon}"></i> ${esc(c.label)}</span></td>
          ${!app2.site && isSuper() ? `<td data-label="Site" class="nowrap">${esc(app2.siteName(x.site_id))}</td>` : ""}
          <td data-label="Mode" class="small">${esc(MODES_PAIEMENT[x.mode]?.label || x.mode)}</td>
          <td data-label="Montant" class="text-right bold c-danger nowrap">\u2212 ${num(x.montant)}</td>
          <td><div class="actions"><button class="icon-btn sm" data-print="${x.id}" title="Bon de d\xE9caissement" aria-label="Imprimer"><i class="fa-solid fa-print"></i></button>
            ${lockInfo(x).locked ? lockBadge(x) : `${can("decaissements", "u") && !x.payment_id ? `<button class="icon-btn sm" data-edit="${x.id}" aria-label="Modifier" title="${lockInfo(x).label}"><i class="fa-solid fa-pen"></i></button>` : ""}
            ${can("decaissements", "d") ? `<button class="icon-btn sm" data-del="${x.id}" aria-label="Supprimer" title="${lockInfo(x).label}"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}`}</div></td></tr>`;
      }).join("")}
        </tbody></table></div>${pager(p)}` : empty("Aucun d\xE9caissement sur cette p\xE9riode", "fa-receipt")}
      </div>`;
      if (innerWidth < 768) body.querySelector("#rep").style.gridTemplateColumns = "1fr";
      dateRangePicker(body.querySelector("#drp"), state.range, (r) => {
        state.range = r;
        state.page = 1;
        draw();
      });
      bindTips(body);
      body.querySelector("#q").addEventListener("input", debounce((e) => {
        state.q = e.target.value;
        state.page = 1;
        draw();
        const i = body.querySelector("#q");
        i.focus();
        i.setSelectionRange(i.value.length, i.value.length);
      }, 300));
      body.querySelector("#f-cat").onchange = (e) => {
        state.cat = e.target.value;
        state.page = 1;
        draw();
      };
      body.querySelector("#csv").onclick = () => downloadCSV(`decaissements-${state.range[0]}_${state.range[1]}.csv`, rows, [
        { label: "Pi\xE8ce", value: "piece_no" },
        { label: "Date", value: "date_depense" },
        { label: "Libell\xE9", value: "libelle" },
        { label: "Cat\xE9gorie", value: (x) => CATEGORIES_DEPENSE[x.categorie]?.label },
        { label: "B\xE9n\xE9ficiaire", value: "beneficiaire" },
        { label: "Site", value: (x) => app2.siteName(x.site_id) },
        { label: "Mode", value: (x) => MODES_PAIEMENT[x.mode]?.label },
        { label: "Montant", value: "montant" }
      ]);
    }
    draw();
    drawValid();
    const reload = async () => {
      await load3();
      draw();
      drawValid();
    };
    if (query.onglet === "validation") setTimeout(() => el.querySelector("#validation")?.scrollIntoView({ behavior: "smooth" }), 200);
    const unsub = store.on((t) => {
      if (t === "demandes_decaissement") reload();
    });
    el.addEventListener("click", async (e) => {
      const c = e.target.closest("[data-cat]");
      if (c) {
        state.cat = state.cat === c.dataset.cat ? "" : c.dataset.cat;
        state.page = 1;
        draw();
      }
      if (e.target.closest("[data-page]")) {
        state.page = Number(e.target.closest("[data-page]").dataset.page);
        draw();
      }
      const ed = e.target.closest("[data-edit]");
      if (ed) openForm(all.find((x) => x.id === ed.dataset.edit));
      const pr = e.target.closest("[data-print]");
      if (pr) printVoucher(all.find((x) => x.id === pr.dataset.print));
      const ap = e.target.closest("[data-approve]");
      if (ap) {
        const d3 = demandes.find((x) => x.id === ap.dataset.approve);
        if (!await confirmDialog({ title: `Approuver ${fcfa(d3.montant)} ?`, message: `\xAB ${esc(d3.libelle)} \xBB \u2014 ${esc(app2.siteName(d3.site_id))}<br>Le d\xE9caissement sera enregistr\xE9 imm\xE9diatement dans la caisse du site.`, confirmLabel: "Approuver", tone: "success", icon: "fa-check" })) return;
        try {
          const x = await store.insert("expenses", { piece_no: nextNumber(all, "piece_no", "D"), site_id: d3.site_id, categorie: d3.categorie, libelle: d3.libelle, montant: d3.montant, beneficiaire: d3.beneficiaire, mode: d3.mode, justificatif: d3.justificatif, date_depense: iso(), saisi_par: `${d3.demande_par_nom || ""} \xB7 approuv\xE9 par ${me().nom_complet}` }, `D\xE9caissement approuv\xE9 ${d3.numero}`);
          await store.update("demandes_decaissement", d3.id, { statut: "approuvee", expense_id: x.id, decision_motif: "Approuv\xE9" });
          toast("Demande approuv\xE9e \u2014 d\xE9caissement enregistr\xE9");
          reload();
          if (await confirmDialog({ title: "Imprimer le bon de d\xE9caissement ?", confirmLabel: "Imprimer", cancelLabel: "Plus tard", tone: "primary", icon: "fa-print" })) printVoucher(x);
        } catch (err) {
          toast(err.message, "error", 6e3);
        }
      }
      const rj = e.target.closest("[data-reject]");
      if (rj) {
        const d3 = demandes.find((x) => x.id === rj.dataset.reject);
        formModal({
          title: `Rejeter la demande ${esc(d3.numero || "")}`,
          submitLabel: "Rejeter",
          body: '<div class="field"><label for="rjm">Motif *</label><textarea class="input" id="rjm" name="m" rows="3" required></textarea></div>',
          async onSubmit(f) {
            await store.update("demandes_decaissement", d3.id, { statut: "rejetee", decision_motif: f.m.value.trim() });
            toast("Demande rejet\xE9e \u2014 le demandeur est notifi\xE9");
            reload();
          }
        });
      }
      const an = e.target.closest("[data-annul]");
      if (an && await confirmDialog({ title: "Annuler cette demande ?", confirmLabel: "Annuler la demande" })) {
        await store.update("demandes_decaissement", an.dataset.annul, { statut: "annulee" });
        reload();
      }
      const del = e.target.closest("[data-del]");
      if (del) {
        const x = all.find((y) => y.id === del.dataset.del);
        if (await confirmDialog({ title: "Supprimer ce d\xE9caissement ?", message: `<b>${esc(x.libelle)}</b> \u2014 ${fcfa(x.montant)}<br>Cette action est irr\xE9versible.`, confirmLabel: "Supprimer" })) {
          await store.remove("expenses", x.id, `D\xE9caissement ${x.piece_no} (${num(x.montant)} FCFA)`, x.site_id);
          toast("D\xE9caissement supprim\xE9");
          reload();
        }
      }
    });
    el.querySelector("#add")?.addEventListener("click", () => openForm());
    if (query.nouveau && can("decaissements", "c")) {
      history.replaceState(null, "", "#/finances/decaissements");
      openForm();
    }
    return unsub;
    function openForm(x) {
      const isNew = !x;
      const u = me();
      x = x || { categorie: "fournitures", mode: "especes", date_depense: iso(), site_id: app2.site || u.site_id || sites[0]?.id };
      const siteList = isSuper() ? sites : sites.filter((s) => s.id === u.site_id);
      formModal({
        title: isNew ? '<i class="fa-solid fa-circle-arrow-up c-accent"></i> Nouveau d\xE9caissement' : `Modifier ${esc(x.piece_no)}`,
        body: `<div class="form-grid">
        <div class="field full"><label>Libell\xE9 *</label><input class="input" name="libelle" required value="${esc(x.libelle || "")}" placeholder="Ex. Achat de rames de papier"></div>
        <div class="field"><label>Cat\xE9gorie *</label><select class="select" name="categorie">${Object.entries(CATEGORIES_DEPENSE).filter(([k2, c]) => !c.auto || k2 === x.categorie).map(([k2, c]) => `<option value="${k2}" ${x.categorie === k2 ? "selected" : ""}>${c.label}</option>`).join("")}</select></div>
        <div class="field"><label>Site *</label><select class="select" name="site_id" ${siteList.length === 1 ? "disabled" : ""}>${options(siteList, x.site_id)}</select></div>
        <div class="field"><label>Montant (FCFA) *</label><input class="input" type="number" min="1" name="montant" required value="${x.montant ?? ""}" style="font-weight:700"></div>
        <div class="field"><label>Date *</label><input class="input" type="date" name="date_depense" required value="${esc(x.date_depense)}" max="${iso()}"></div>
        <div class="field"><label>Mode de paiement</label><select class="select" name="mode">${Object.entries(MODES_PAIEMENT).map(([k2, m]) => `<option value="${k2}" ${x.mode === k2 ? "selected" : ""}>${m.label}</option>`).join("")}</select></div>
        <div class="field"><label>B\xE9n\xE9ficiaire</label><input class="input" name="beneficiaire" value="${esc(x.beneficiaire || "")}"></div>
        <div class="field full"><label>R\xE9f\xE9rence / justificatif</label><input class="input" name="justificatif" value="${esc(x.justificatif || "")}" placeholder="N\xB0 facture, r\xE9f\xE9rence transaction\u2026"></div>
        <div class="field full hidden" id="motif-f"><label>Motif de la demande (pour la Direction G\xE9n\xE9rale) *</label><textarea class="input" name="motif" rows="2"></textarea></div>
        <div class="full small" id="hint"></div>
      </div>`,
        onMount(form2) {
          const upd = async () => {
            const v = formData(form2);
            const site = siteList.length === 1 ? siteList[0].id : v.site_id;
            const needs = isNew && !isSuper() && settings.seuil_validation > 0 && Number(v.montant) > settings.seuil_validation && v.categorie !== "salaires";
            form2.querySelector("#motif-f").classList.toggle("hidden", !needs);
            form2.querySelector("[name=motif]").required = needs;
            const bw = await budgetWarning(site, v.categorie, v.date_depense, isNew ? v.montant : 0);
            form2.querySelector("#hint").innerHTML = [needs ? `<span class="c-warning"><i class="fa-solid fa-stamp"></i> Montant sup\xE9rieur au seuil de ${fcfa(settings.seuil_validation)} : une <b>demande de validation</b> sera envoy\xE9e \xE0 la Direction G\xE9n\xE9rale.</span>` : "", bw].filter(Boolean).join("<br>");
            const btn = form2.closest(".modal")?.querySelector("[data-submit]");
            if (btn) btn.innerHTML = `<i class="fa-solid ${needs ? "fa-paper-plane" : "fa-check"}"></i> ${needs ? "Soumettre \xE0 la DG" : "Enregistrer"}`;
          };
          form2.addEventListener("input", debounce(upd, 250));
          form2.addEventListener("change", upd);
          upd();
        },
        async onSubmit(form2) {
          const v = formData(form2);
          if (siteList.length === 1) v.site_id = siteList[0].id;
          if (isNew && !isSuper() && settings.seuil_validation > 0 && v.montant > settings.seuil_validation && v.categorie !== "salaires") {
            const { motif, date_depense, ...rest } = v;
            const numero = nextNumber(demandes, "numero", "DD");
            await store.insert("demandes_decaissement", { ...rest, motif, numero, demande_par_nom: `${me().fonction ? me().fonction + " " : ""}${me().nom_complet}` });
            toast("Demande envoy\xE9e \xE0 la Direction G\xE9n\xE9rale pour validation", "info", 5e3);
            return reload();
          }
          delete v.motif;
          if (isNew) {
            v.piece_no = nextNumber(all, "piece_no", "D");
            v.saisi_par = me().nom_complet;
            await store.insert("expenses", v, `D\xE9caissement ${v.piece_no} \u2014 ${v.libelle} (${num(v.montant)} FCFA)`);
            toast("D\xE9caissement enregistr\xE9");
          } else {
            await store.update("expenses", x.id, v, `D\xE9caissement ${x.piece_no}`);
            toast("D\xE9caissement modifi\xE9");
          }
          await reload();
        }
      });
    }
    async function printVoucher(x) {
      const st = await store.settings();
      const site = sites.find((s) => s.id === x.site_id);
      printHTML(`<div class="receipt doc"><div class="r-head"><img src="assets/img/logo.png" alt=""><div style="flex:1"><b style="font-size:1.2rem;color:#1e4fa1">INSTITUT C-TECH</b><div style="font-size:.75rem;color:#555">${esc(site?.nom || "")} \u2014 ${esc(site?.ville || "")} \xB7 Agr\xE9ment ${esc(st.agrement || "")}</div></div>
      <div style="text-align:right"><b>BON DE D\xC9CAISSEMENT</b><br><b>N\xB0 ${esc(x.piece_no)}</b><div style="font-size:.75rem">${fdate(x.date_depense, { day: "2-digit", month: "long", year: "numeric" })}</div></div></div>
      <table><tr><td style="width:35%;color:#555">Libell\xE9</td><td><b>${esc(x.libelle)}</b></td></tr><tr><td style="color:#555">Cat\xE9gorie</td><td>${esc(CATEGORIES_DEPENSE[x.categorie]?.label)}</td></tr>
      <tr><td style="color:#555">B\xE9n\xE9ficiaire</td><td>${esc(x.beneficiaire || "\u2014")}</td></tr><tr><td style="color:#555">Mode</td><td>${esc(MODES_PAIEMENT[x.mode]?.label || "")} ${x.justificatif ? "\u2014 " + esc(x.justificatif) : ""}</td></tr>
      <tr><td style="color:#555">Somme en lettres</td><td style="font-style:italic">${esc(numberToFrench(x.montant))} francs CFA</td></tr></table>
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:1.2rem"><div class="amount">${num(x.montant)} FCFA</div>
      <div style="display:flex;gap:3rem;font-size:.8rem;text-align:center"><div>Le b\xE9n\xE9ficiaire<br><br><br>&nbsp;</div><div>Le chef de centre<br><br><br>&nbsp;</div></div></div></div>`);
    }
  }
  function compactNum(n) {
    return n >= 1e6 ? (n / 1e6).toFixed(1).replace(".", ",") + " M" : n >= 1e3 ? Math.round(n / 1e3) + " k" : String(n);
  }
  var init_decaissements = __esm({
    "public/js/pages/decaissements.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_domain();
      init_catalog();
      init_charts();
      init_daterange();
      init_budgets();
    }
  });

  // public/js/pages/solde.js
  var solde_exports = {};
  __export(solde_exports, {
    render: () => render13
  });
  async function render13({ el, app: app2 }) {
    const [sites, paymentsAll, expensesAll] = await store.many("sites", "payments", "expenses");
    const payments = app2.bySite(paymentsAll), expenses = app2.bySite(expensesAll);
    const years = [.../* @__PURE__ */ new Set([...payments.map((p) => p.date_paiement.slice(0, 4)), ...expenses.map((e) => e.date_depense.slice(0, 4)), String((/* @__PURE__ */ new Date()).getFullYear())])].sort().reverse();
    let year = years[0];
    const visibleSites = app2.site ? sites.filter((s) => s.id === app2.site) : isSuper() ? sites : sites.filter((s) => s.id === me().site_id);
    function draw() {
      const P = payments.filter((p) => p.date_paiement.startsWith(year)), E = expenses.filter((e) => e.date_depense.startsWith(year));
      const inc = sum(P, (p) => p.montant), dg = sum(P, partDG), out = sum(E, (e) => e.montant), net = inc - dg - out;
      const before = sum(payments.filter((p) => p.date_paiement < `${year}-01-01`), (p) => p.montant - partDG(p)) - sum(expenses.filter((e) => e.date_depense < `${year}-01-01`), (e) => e.montant);
      let cumul = before;
      const rows = MONTHS.map((m, i) => {
        const k2 = `${year}-${String(i + 1).padStart(2, "0")}`;
        const pk = P.filter((p) => p.date_paiement.startsWith(k2));
        const a = sum(pk, (p) => p.montant), g = sum(pk, partDG), b = sum(E.filter((e) => e.date_depense.startsWith(k2)), (e) => e.montant);
        cumul += a - g - b;
        return { m, a, g, b, s: a - g - b, cumul };
      });
      const bySite = visibleSites.map((s) => ({ s, a: sum(P.filter((p) => p.site_id === s.id), (p) => p.montant), b: sum(E.filter((e) => e.site_id === s.id), (e) => e.montant) }));
      const byType = Object.entries(TYPES_ENCAISSEMENT).map(([k2, l]) => [l, sum(P.filter((p) => p.type === k2), (p) => p.montant)]).filter((x) => x[1]);
      const byCat = Object.entries(CATEGORIES_DEPENSE).map(([k2, c]) => [c.label, sum(E.filter((e) => e.categorie === k2), (e) => e.montant)]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]);
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Finances \xB7 tr\xE9sorerie consolid\xE9e${app2.site ? " \u2014 " + esc(app2.siteName(app2.site)) : ""}</p><h1>Solde</h1></div>
        <div class="page-actions"><div class="segmented">${years.slice(0, 4).map((y) => `<button data-y="${y}" class="${y === year ? "active" : ""}">${y}</button>`).join("")}</div>
        <button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button><button class="btn btn-ghost" id="print"><i class="fa-solid fa-print"></i> Imprimer</button></div></div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${k("Encaissements", fcfa(inc), "fa-circle-arrow-down", "success", `${P.length} op\xE9rations`)}
        ${k("D\xE9caissements", fcfa(out), "fa-circle-arrow-up", "danger", `${E.length} op\xE9rations \xB7 part Fonds DG : ${fcfa(dg)}`)}
        ${k("R\xE9sultat caisse principale", fcfa(net), "fa-scale-balanced", net >= 0 ? "primary" : "danger", inc ? `Marge ${Math.round(net / inc * 100)} %` : "\u2014")}
        ${k("Tr\xE9sorerie cumul\xE9e", fcfa(rows[rows.length - 1].cumul), "fa-vault", "violet", `Report au 1\u1D49\u02B3 janvier : ${num(before)}`)}
      </div>
      <div class="grid grid-3" style="margin-bottom:1.25rem">
        <div class="card span-2"><div class="card-head"><div><h3>\xC9volution mensuelle ${year}</h3><p class="sub">Recettes, d\xE9penses et tr\xE9sorerie cumul\xE9e</p></div>${legend([{ label: "Encaissements", color: "#16a34a" }, { label: "D\xE9caissements", color: "#f47a20" }])}</div>
          ${barChart(MONTHS_SHORT, [{ label: "Encaissements", color: "#16a34a", values: rows.map((r) => r.a) }, { label: "D\xE9caissements", color: "#f47a20", values: rows.map((r) => r.b) }])}
          <div class="mt-2">${lineChart(MONTHS_SHORT, [{ label: "Tr\xE9sorerie cumul\xE9e", color: "#7c3aed", values: rows.map((r) => r.cumul) }], { height: 140 })}</div></div>
        <div class="card"><div class="card-head"><h3>Recettes par nature</h3></div>
          <div class="list">${byType.map(([l, v]) => `<div class="flex between small"><span>${esc(l)}</span><b>${num(v)}</b></div><div class="progress"><span style="width:${v / (inc || 1) * 100}%;background:var(--success)"></span></div>`).join("")}</div>
          <div class="card-head mt-3"><h3>D\xE9penses par cat\xE9gorie</h3></div>
          <div class="list">${byCat.map(([l, v]) => `<div class="flex between small"><span>${esc(l)}</span><b>${num(v)}</b></div><div class="progress"><span style="width:${v / (out || 1) * 100}%;background:var(--accent)"></span></div>`).join("")}</div></div>
      </div>
      <div class="grid ${visibleSites.length > 1 ? "grid-2" : ""}">
        <div class="card solid"><div class="card-head"><h3>Tableau mensuel</h3></div><div class="table-wrap"><table class="table responsive"><thead><tr><th>Mois</th><th class="text-right">Encaissements</th><th class="text-right">Fonds DG</th><th class="text-right">D\xE9caissements</th><th class="text-right">Solde</th><th class="text-right">Cumul</th></tr></thead><tbody>
          ${rows.map((r) => `<tr><td class="cell-main" style="text-transform:capitalize"><b>${r.m}</b></td><td data-label="Encaissements" class="text-right c-success">${num(r.a)}</td><td data-label="Fonds DG" class="text-right" style="color:var(--violet)">${num(r.g)}</td><td data-label="D\xE9caissements" class="text-right c-danger">${num(r.b)}</td><td data-label="Solde" class="text-right bold ${r.s < 0 ? "c-danger" : ""}">${num(r.s)}</td><td data-label="Cumul" class="text-right">${num(r.cumul)}</td></tr>`).join("")}
          <tr style="background:var(--surface-2)"><td class="cell-main"><b>Total ${year}</b></td><td data-label="Encaissements" class="text-right bold c-success">${num(inc)}</td><td data-label="Fonds DG" class="text-right bold" style="color:var(--violet)">${num(dg)}</td><td data-label="D\xE9caissements" class="text-right bold c-danger">${num(out)}</td><td data-label="Solde" class="text-right bold">${num(net)}</td><td></td></tr>
        </tbody></table></div></div>
        ${visibleSites.length > 1 ? `<div class="card solid"><div class="card-head"><h3>Comparatif par site</h3></div>
          ${barChart(bySite.map((x) => x.s.nom.replace("Site ", "")), [{ label: "Encaissements", color: "#1e4fa1", values: bySite.map((x) => x.a) }, { label: "D\xE9caissements", color: "#f47a20", values: bySite.map((x) => x.b) }], { height: 200 })}
          <div class="table-wrap mt-2"><table class="table responsive"><thead><tr><th>Site</th><th class="text-right">Recettes</th><th class="text-right">D\xE9penses</th><th class="text-right">Solde</th></tr></thead><tbody>
          ${bySite.map((x) => `<tr><td class="cell-main"><b>${esc(x.s.nom)}</b><div class="small muted">${esc(x.s.ville)}</div></td><td data-label="Recettes" class="text-right">${num(x.a)}</td><td data-label="D\xE9penses" class="text-right">${num(x.b)}</td><td data-label="Solde" class="text-right bold ${x.a - x.b < 0 ? "c-danger" : "c-success"}">${num(x.a - x.b)}</td></tr>`).join("")}
          </tbody></table></div></div>` : ""}
      </div>`;
      bindTips(el);
      el.querySelectorAll("[data-y]").forEach((b) => b.onclick = () => {
        year = b.dataset.y;
        draw();
      });
      el.querySelector("#csv").onclick = () => downloadCSV(`solde-${year}.csv`, rows, [{ label: "Mois", value: "m" }, { label: "Encaissements", value: "a" }, { label: "Fonds DG", value: "g" }, { label: "D\xE9caissements", value: "b" }, { label: "Solde", value: "s" }, { label: "Cumul", value: "cumul" }]);
      el.querySelector("#print").onclick = () => printHTML(`<div class="doc" style="padding:8mm"><div style="display:flex;gap:4mm;align-items:center;border-bottom:3px solid #1e4fa1;padding-bottom:3mm;margin-bottom:5mm"><img src="assets/img/logo.png" style="width:18mm"><div><b style="font-size:15pt;color:#1e4fa1">INSTITUT C-TECH</b><br>Rapport de tr\xE9sorerie ${year} \u2014 ${esc(app2.site ? app2.siteName(app2.site) : visibleSites.length > 1 ? "Tous les sites" : visibleSites[0]?.nom || "")}</div></div>
      <table style="width:100%;border-collapse:collapse;font-size:10pt">${'<tr style="background:#eef4fd"><th style="text-align:left;padding:2mm">Mois</th><th style="text-align:right">Encaissements</th><th style="text-align:right">D\xE9caissements</th><th style="text-align:right">Solde</th><th style="text-align:right;padding-right:2mm">Cumul</th></tr>' + rows.map((r) => `<tr><td style="padding:1.5mm 2mm;text-transform:capitalize;border-bottom:1px solid #eee">${r.m}</td><td style="text-align:right;border-bottom:1px solid #eee">${num(r.a)}</td><td style="text-align:right;border-bottom:1px solid #eee">${num(r.b)}</td><td style="text-align:right;border-bottom:1px solid #eee">${num(r.s)}</td><td style="text-align:right;padding-right:2mm;border-bottom:1px solid #eee">${num(r.cumul)}</td></tr>`).join("")}
      <tr style="font-weight:bold"><td style="padding:2mm">TOTAL</td><td style="text-align:right">${num(inc)}</td><td style="text-align:right">${num(out)}</td><td style="text-align:right">${num(net)}</td><td></td></tr></table>
      <p style="margin-top:6mm;font-size:9pt;color:#666">\xC9dit\xE9 le ${(/* @__PURE__ */ new Date()).toLocaleString("fr-FR")} par ${esc(me().nom_complet)}</p></div>`);
    }
    draw();
  }
  function k(label, value, icon, tone, foot) {
    return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value" style="font-size:1.45rem">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
  }
  var init_solde = __esm({
    "public/js/pages/solde.js"() {
      init_store();
      init_auth();
      init_utils();
      init_charts();
      init_ui();
      init_catalog();
      init_domain();
    }
  });

  // public/js/pages/rapports.js
  var rapports_exports = {};
  __export(rapports_exports, {
    periodFor: () => periodFor,
    render: () => render14
  });
  function periodFor(type, ref, from, to) {
    const d = parseDate(ref || iso());
    if (type === "quotidien") return [iso(d), iso(d)];
    if (type === "hebdomadaire") {
      const m = addDays2(d, -((d.getDay() + 6) % 7));
      return [iso(m), iso(addDays2(m, 6))];
    }
    if (type === "mensuel") return [iso(new Date(d.getFullYear(), d.getMonth(), 1)), iso(new Date(d.getFullYear(), d.getMonth() + 1, 0))];
    if (type === "annuel") return [`${d.getFullYear()}-01-01`, `${d.getFullYear()}-12-31`];
    return [from || iso(d), to || from || iso(d)];
  }
  function periodLabel(type, from, to) {
    const d = parseDate(from);
    if (type === "quotidien") return `du ${DAYS[d.getDay()].toLowerCase()} ${fdate(from, { day: "2-digit", month: "long", year: "numeric" })}`;
    if (type === "hebdomadaire") return `de la semaine du ${dmy(from)} au ${dmy(to)}`;
    if (type === "mensuel") return `du mois ${/^[aeiou]/i.test(MONTHS[d.getMonth()]) ? "d'" : "de "}${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    if (type === "annuel") return `de l'ann\xE9e ${d.getFullYear()}`;
    return `du ${dmy(from)} au ${dmy(to)}`;
  }
  async function render14({ el, app: app2 }) {
    const [sites, settings] = await Promise.all([store.all("sites"), store.settings()]);
    const S = byId(sites);
    const mySite = me().site_id;
    const siteChoices = isSuper() ? sites : sites.filter((s) => s.id === mySite);
    const state = { type: "", year: String((/* @__PURE__ */ new Date()).getFullYear()), statut: "" };
    const siteLabel = (id) => id ? S[id]?.nom || id : "Tous les sites";
    let D = {};
    const load3 = async () => {
      const [rapports, payments, expenses, students, pointages] = await store.many("rapports", "payments", "expenses", "students", "pointages");
      let fonds = [];
      try {
        fonds = await store.all("fonds_dg_transferts");
      } catch {
      }
      D = { rapports, payments, expenses, students, pointages, fonds, st: byId(students) };
    };
    await load3();
    function compute({ from, to, site_id, type }) {
      const inSite = (r) => !site_id || r.site_id === site_id;
      const P = D.payments.filter(inSite), E = D.expenses.filter(inSite);
      const pIn = P.filter((p) => p.date_paiement >= from && p.date_paiement <= to);
      const eIn = E.filter((e) => e.date_depense >= from && e.date_depense <= to);
      const ouverture = sum(P.filter((p) => p.date_paiement < from), (p) => p.montant - partDG(p)) - sum(E.filter((e) => e.date_depense < from), (e) => e.montant);
      const enc = sum(pIn, (p) => p.montant), dec = sum(eIn, (e) => e.montant), dg = sum(pIn, partDG);
      const F2 = D.fonds.filter(inSite);
      const fondsAvant = sum(P.filter((p) => p.date_paiement < from), partDG) - sum(F2.filter((t) => t.date_transfert < from), (t) => t.montant);
      const trIn = sum(F2.filter((t) => t.date_transfert >= from && t.date_transfert <= to), (t) => t.montant);
      const group = (rows, key, val) => {
        const o = {};
        rows.forEach((r) => {
          const k2 = key(r) || "autre";
          o[k2] = (o[k2] || 0) + val(r);
        });
        return o;
      };
      const espIn = sum(pIn.filter((p) => p.mode === "especes"), (p) => p.montant - partDG(p)), espOut = sum(eIn.filter((e) => e.mode === "especes"), (e) => e.montant);
      const span = (parseDate(to) - parseDate(from)) / 864e5;
      const bucket = span > 62 ? (r) => (r.date_paiement || r.date_depense).slice(0, 7) : (r) => r.date_paiement || r.date_depense;
      const timeline = {};
      pIn.forEach((p) => {
        const k2 = bucket(p);
        (timeline[k2] || (timeline[k2] = { enc: 0, dec: 0 })).enc += p.montant;
      });
      eIn.forEach((e) => {
        const k2 = bucket(e);
        (timeline[k2] || (timeline[k2] = { enc: 0, dec: 0 })).dec += e.montant;
      });
      const parSite = site_id ? null : Object.fromEntries(sites.map((s) => [s.id, { enc: sum(pIn.filter((p) => p.site_id === s.id), (p) => p.montant), dec: sum(eIn.filter((e) => e.site_id === s.id), (e) => e.montant) }]).filter(([, v]) => v.enc || v.dec));
      const ops = [
        ...pIn.map((p) => ({ s: "E", d: p.date_paiement, n: p.recu_no, l: p.student_id ? fullName(D.st[p.student_id] || {}) || "\xC9tudiant" : p.payeur || p.libelle || "Recette", o: `${TYPES_ENCAISSEMENT[p.type] || p.type}${p.mois_index ? " n\xB0" + p.mois_index : ""}`, m: p.mode, v: p.montant, c: p.created_at })),
        ...eIn.map((e) => ({ s: "D", d: e.date_depense, n: e.piece_no, l: e.beneficiaire || "", o: e.libelle, m: e.mode, v: e.montant, c: e.created_at }))
      ].sort((a, b) => (a.d + (a.c || "")).localeCompare(b.d + (b.c || "")));
      const inscrits = D.students.filter((s) => inSite(s) && s.date_inscription >= from && s.date_inscription <= to).length;
      const ptIn = D.pointages.filter((p) => inSite(p) && p.date >= from && p.date <= to);
      return {
        solde_ouverture: ouverture,
        total_encaissements: enc,
        total_decaissements: dec,
        solde_cloture: ouverture + enc - dg - dec,
        especes_theoriques: espIn - espOut,
        donnees: {
          nb_encaissements: pIn.length,
          nb_decaissements: eIn.length,
          fonds_dg: { part: dg, report: fondsAvant, transferts: trIn, solde: fondsAvant + dg - trIn },
          enc_par_type: group(pIn, (p) => p.type, (p) => p.montant),
          enc_par_mode: group(pIn, (p) => p.mode, (p) => p.montant),
          dec_par_categorie: group(eIn, (e) => e.categorie, (e) => e.montant),
          dec_par_mode: group(eIn, (e) => e.mode, (e) => e.montant),
          especes_entrees: espIn,
          especes_sorties: espOut,
          chronologie: timeline,
          chronologie_mois: span > 62,
          par_site: parSite,
          operations: ops.length <= LIST_LIMIT ? ops : null,
          nb_operations: ops.length,
          nouveaux_inscrits: inscrits,
          pointages: { nb: ptIn.length, montant: sum(ptIn, (p) => p.montant), paye: sum(ptIn.filter((p) => p.statut === "paye"), (p) => p.montant) },
          calcule_le: (/* @__PURE__ */ new Date()).toISOString(),
          type
        }
      };
    }
    function draw() {
      let rows = D.rapports.filter((r) => (!app2.site || r.site_id === app2.site || !r.site_id && isSuper()) && r.date_debut.startsWith(state.year));
      if (state.type) rows = rows.filter((r) => r.type === state.type);
      if (state.statut) rows = rows.filter((r) => r.statut === state.statut);
      rows.sort((a, b) => b.date_debut.localeCompare(a.date_debut) || (b.created_at || "").localeCompare(a.created_at || ""));
      const years = [.../* @__PURE__ */ new Set([String((/* @__PURE__ */ new Date()).getFullYear()), ...D.rapports.map((r) => r.date_debut.slice(0, 4))])].sort().reverse();
      const canC = can("rapports", "c");
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Finances \xB7 rapports de caisse et de gestion</p><h1>Rapports financiers</h1></div>
        <div class="page-actions">${canC ? Object.entries(TYPES).filter(([k2]) => k2 !== "personnalise").map(([k2, t]) => `<button class="btn ${k2 === "quotidien" ? "btn-primary" : "btn-ghost"}" data-new="${k2}"><i class="fa-solid ${t.icon}"></i> ${t.label}</button>`).join("") + '<button class="btn btn-ghost" data-new="personnalise" title="P\xE9riode personnalis\xE9e"><i class="fa-solid fa-sliders"></i></button>' : ""}</div></div>
      <div class="list-item mb-2" style="background:var(--warning-100);border-color:transparent"><i class="fa-solid fa-lock c-warning"></i>
        <span class="grow small">R\xE8gle de s\xE9curit\xE9 : <b>un encaissement, un d\xE9caissement ou un pointage ne peut plus \xEAtre modifi\xE9 ni supprim\xE9 6 heures apr\xE8s son enregistrement</b>. En cas d'erreur, enregistrez une op\xE9ration de r\xE9gularisation et mentionnez-la dans les observations du rapport.</span></div>
      <div class="card solid">
        <div class="filters mb-2">
          <div class="segmented" role="tablist"><button data-t="" class="${!state.type ? "active" : ""}">Tous</button>${Object.entries(TYPES).map(([k2, t]) => `<button data-t="${k2}" class="${state.type === k2 ? "active" : ""}">${t.label}</button>`).join("")}</div>
          <select class="select" id="f-year" aria-label="Ann\xE9e">${years.map((y) => `<option ${y === state.year ? "selected" : ""}>${y}</option>`).join("")}</select>
          <select class="select" id="f-st" aria-label="Statut"><option value="">Tous les statuts</option><option value="brouillon" ${state.statut === "brouillon" ? "selected" : ""}>Brouillons</option><option value="valide" ${state.statut === "valide" ? "selected" : ""}>Valid\xE9s</option></select>
        </div>
        ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Rapport</th><th>Type</th><th>Site</th><th class="text-right">Encaissements</th><th class="text-right">D\xE9caissements</th><th class="text-right">Solde de cl\xF4ture</th><th>Caisse</th><th>Statut</th><th></th></tr></thead><tbody>
          ${rows.map((r) => {
        const t = TYPES[r.type];
        const editable = r.statut !== "valide" || isSuper();
        return `<tr><td class="cell-main"><b>${esc(r.titre)}</b><div class="tiny muted">${esc(r.numero || "")} \xB7 ${esc(r.redige_par || "")}</div></td>
            <td data-label="Type">${badge(t.label, t.tone, true)}</td><td data-label="Site" class="small">${esc(siteLabel(r.site_id))}</td>
            <td data-label="Encaissements" class="text-right c-success">${num(r.total_encaissements)}</td>
            <td data-label="D\xE9caissements" class="text-right c-danger">${num(r.total_decaissements)}</td>
            <td data-label="Solde" class="text-right bold">${num(r.solde_cloture)}</td>
            <td data-label="Caisse" class="small">${r.especes_comptees != null ? Number(r.ecart) === 0 ? '<span class="c-success"><i class="fa-solid fa-check"></i> Juste</span>' : `<span class="c-danger">\xC9cart ${num(r.ecart)}</span>` : '<span class="muted">Non compt\xE9e</span>'}</td>
            <td data-label="Statut">${r.statut === "valide" ? `${badge("Valid\xE9", "success")}<div class="tiny muted">${esc(r.valide_par || "")}</div>` : badge("Brouillon", "warning")}</td>
            <td><div class="actions">
              <button class="icon-btn sm" data-print="${r.id}" title="Voir / imprimer" aria-label="Imprimer"><i class="fa-solid fa-print"></i></button>
              ${editable && can("rapports", "u") ? `<button class="icon-btn sm" data-edit="${r.id}" title="Modifier" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ""}
              ${r.statut !== "valide" && can("rapports", "u") ? `<button class="btn btn-sm btn-soft" data-valid="${r.id}">Valider</button>` : ""}
              ${r.statut === "valide" && isSuper() ? `<button class="btn btn-sm btn-ghost" data-reopen="${r.id}" title="Repasser en brouillon">Rouvrir</button>` : ""}
              ${editable && can("rapports", "d") ? `<button class="icon-btn sm" data-del="${r.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}
            </div></td></tr>`;
      }).join("")}
          </tbody></table></div>` : empty("Aucun rapport pour cette s\xE9lection", "fa-file-invoice-dollar", canC ? '<button class="btn btn-primary" data-new="quotidien">Cr\xE9er le rapport du jour</button>' : "")}
      </div>`;
      el.querySelectorAll("[data-new]").forEach((b) => b.onclick = () => form2({ type: b.dataset.new }));
      el.querySelectorAll("[data-t]").forEach((b) => b.onclick = () => {
        state.type = b.dataset.t;
        draw();
      });
      el.querySelector("#f-year").onchange = (e) => {
        state.year = e.target.value;
        draw();
      };
      el.querySelector("#f-st").onchange = (e) => {
        state.statut = e.target.value;
        draw();
      };
      const find = (id) => D.rapports.find((r) => r.id === id);
      el.querySelectorAll("[data-print]").forEach((b) => b.onclick = () => printReport(find(b.dataset.print)));
      el.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => form2(find(b.dataset.edit)));
      el.querySelectorAll("[data-valid]").forEach((b) => b.onclick = () => validate(find(b.dataset.valid)));
      el.querySelectorAll("[data-reopen]").forEach((b) => b.onclick = async () => {
        const r = find(b.dataset.reopen);
        if (!await confirmDialog({ title: "Rouvrir ce rapport ?", message: `<b>${esc(r.titre)}</b> repassera en brouillon et pourra \xEAtre modifi\xE9.`, confirmLabel: "Rouvrir", tone: "warning", icon: "fa-lock-open" })) return;
        try {
          await store.update("rapports", r.id, { statut: "brouillon", valide_par: null, valide_le: null }, `Rapport rouvert ${r.numero}`);
          toast("Rapport rouvert");
          await load3();
          draw();
        } catch (e) {
          toast(e.message, "error");
        }
      });
      el.querySelectorAll("[data-del]").forEach((b) => b.onclick = async () => {
        const r = find(b.dataset.del);
        if (!await confirmDialog({ title: "Supprimer ce rapport ?", message: `<b>${esc(r.titre)}</b><br>Les op\xE9rations financi\xE8res ne sont pas affect\xE9es.`, confirmLabel: "Supprimer" })) return;
        try {
          await store.remove("rapports", r.id, `Rapport ${r.numero}`, r.site_id);
          toast("Rapport supprim\xE9");
          await load3();
          draw();
        } catch (e) {
          toast(e.message, "error");
        }
      });
    }
    async function validate(r) {
      if (r.especes_comptees == null && !await confirmDialog({ title: "Caisse non compt\xE9e", message: "Les esp\xE8ces n'ont pas \xE9t\xE9 compt\xE9es pour ce rapport. Valider quand m\xEAme ?", confirmLabel: "Valider", tone: "warning", icon: "fa-triangle-exclamation" })) return;
      if (!await confirmDialog({ title: "Valider le rapport ?", message: `<b>${esc(r.titre)}</b><br>Une fois valid\xE9, il ne pourra plus \xEAtre modifi\xE9 ni supprim\xE9.`, confirmLabel: "Valider", tone: "primary", icon: "fa-check" })) return;
      try {
        await store.update("rapports", r.id, { statut: "valide", valide_par: me().nom_complet, valide_le: (/* @__PURE__ */ new Date()).toISOString() }, `Rapport valid\xE9 ${r.numero}`);
        toast("Rapport valid\xE9");
        await load3();
        draw();
      } catch (e) {
        toast(e.message, "error");
      }
    }
    function form2(r) {
      const isNew = !r.id;
      let type = r.type || "quotidien";
      let calc = null;
      const defSite = r.id ? r.site_id : app2.site || mySite || (isSuper() ? "" : siteChoices[0]?.id);
      formModal({
        title: isNew ? `<i class="fa-solid ${TYPES[type].icon} c-primary"></i> Nouveau rapport` : `Modifier \u2014 ${esc(r.titre)}`,
        size: "lg",
        submitLabel: "Enregistrer",
        extraFooter: can("rapports", "u") ? '<button class="btn btn-soft" type="button" id="save-valid" style="margin-right:auto"><i class="fa-solid fa-check-double"></i> Enregistrer et valider</button>' : "",
        body: `<div class="stack">
        <div class="field"><label>Type de rapport</label><div class="segmented" id="types">${Object.entries(TYPES).map(([k2, t]) => `<button type="button" data-type="${k2}" class="${k2 === type ? "active" : ""}">${t.label}</button>`).join("")}</div></div>
        <div class="form-grid">
          <div class="field" id="ref-field"><label for="r-ref">Date de r\xE9f\xE9rence</label><input class="input" type="date" id="r-ref" value="${esc(r.date_debut || iso())}" max="${iso()}"><span class="hint" id="r-period"></span></div>
          <div class="field hidden" id="from-field"><label for="r-from">Du</label><input class="input" type="date" id="r-from" value="${esc(r.date_debut || iso())}"></div>
          <div class="field hidden" id="to-field"><label for="r-to">Au</label><input class="input" type="date" id="r-to" value="${esc(r.date_fin || iso())}"></div>
          <div class="field"><label for="r-site">Site</label><select class="select" id="r-site" ${siteChoices.length === 1 && !isSuper() ? "disabled" : ""}>${isSuper() ? `<option value="">Tous les sites (consolid\xE9)</option>` : ""}${options(siteChoices, defSite)}</select></div>
        </div>
        <div id="preview"></div>
        <div class="form-section"><h4>Arr\xEAt\xE9 de caisse (esp\xE8ces)</h4><div class="form-grid">
          <div class="field"><label>Esp\xE8ces attendues (mouvements de la p\xE9riode)</label><div class="kpi-value" id="esp-th" style="font-size:1.25rem">\u2014</div><span class="hint">Encaissements en esp\xE8ces \u2212 d\xE9caissements en esp\xE8ces</span></div>
          <div class="field"><label for="r-esp">Esp\xE8ces compt\xE9es en caisse (FCFA)</label><input class="input" type="number" id="r-esp" min="0" step="5" value="${r.especes_comptees ?? ""}" placeholder="Laisser vide si non compt\xE9es"><span class="hint" id="r-ecart"></span></div>
        </div></div>
        <div class="field"><label for="r-obs">Observations</label><textarea class="textarea" id="r-obs" rows="3" placeholder="Incidents, r\xE9gularisations, op\xE9rations \xE0 signaler, remise de fonds\u2026">${esc(r.observations || "")}</textarea></div>
      </div>`,
        onMount(fm, m) {
          const period = () => {
            if (type === "personnalise") return [fm.querySelector("#r-from").value, fm.querySelector("#r-to").value];
            return periodFor(type, fm.querySelector("#r-ref").value);
          };
          const site = () => (fm.querySelector("#r-site").disabled ? siteChoices[0]?.id : fm.querySelector("#r-site").value) || null;
          const ecart = () => {
            const v = fm.querySelector("#r-esp").value;
            const h = fm.querySelector("#r-ecart");
            if (v === "" || !calc) {
              h.textContent = "";
              return;
            }
            const e = Number(v) - calc.especes_theoriques;
            h.innerHTML = e === 0 ? '<span class="c-success"><i class="fa-solid fa-check"></i> Caisse juste</span>' : `<span class="c-danger">\xC9cart : ${e > 0 ? "+" : ""}${num(e)} FCFA (${e > 0 ? "exc\xE9dent" : "manquant"})</span>`;
          };
          const refresh = () => {
            fm.querySelector("#ref-field").classList.toggle("hidden", type === "personnalise");
            fm.querySelector("#from-field").classList.toggle("hidden", type !== "personnalise");
            fm.querySelector("#to-field").classList.toggle("hidden", type !== "personnalise");
            const [from, to] = period();
            if (!from || !to || to < from) {
              fm.querySelector("#preview").innerHTML = '<p class="small c-danger">P\xE9riode invalide.</p>';
              calc = null;
              return;
            }
            fm.querySelector("#r-period").textContent = `P\xE9riode : ${dmy(from)}${to !== from ? " \u2192 " + dmy(to) : ""}`;
            calc = compute({ from, to, site_id: site(), type });
            const d = calc.donnees;
            const dup = D.rapports.find((x) => x.id !== r.id && x.type === type && x.date_debut === from && x.date_fin === to && (x.site_id || null) === site());
            fm.querySelector("#preview").innerHTML = `
            ${dup ? `<div class="list-item mb-1" style="background:var(--warning-100)"><i class="fa-solid fa-triangle-exclamation c-warning"></i><span class="grow small">Un rapport existe d\xE9j\xE0 pour cette p\xE9riode : <b>${esc(dup.titre)}</b> (${dup.statut === "valide" ? "valid\xE9" : "brouillon"}).</span></div>` : ""}
            <div class="grid grid-4 kpi-grid" style="gap:.75rem">
              ${mini("Solde d'ouverture", calc.solde_ouverture, "info")}${mini("Encaissements", calc.total_encaissements, "success", `${d.nb_encaissements} op\xE9ration(s)`)}
              ${mini("D\xE9caissements", calc.total_decaissements, "danger", `${d.nb_decaissements} op\xE9ration(s)`)}${mini("Solde de cl\xF4ture", calc.solde_cloture, "primary")}
            </div>
            <p class="small mt-1"><i class="fa-solid fa-vault" style="color:var(--violet)"></i> Part Fonds sp\xE9cial DG de la p\xE9riode : <b>${fcfa(d.fonds_dg.part)}</b> \xB7 solde du fonds : ${fcfa(d.fonds_dg.solde)}</p>
            <p class="tiny muted mt-1"><i class="fa-solid fa-rotate"></i> Chiffres calcul\xE9s le ${(/* @__PURE__ */ new Date()).toLocaleString("fr-FR")} \u2014 ils seront fig\xE9s \xE0 l'enregistrement.</p>`;
            fm.querySelector("#esp-th").textContent = fcfa(calc.especes_theoriques);
            ecart();
          };
          fm.querySelectorAll("[data-type]").forEach((b) => b.onclick = () => {
            type = b.dataset.type;
            fm.querySelectorAll("[data-type]").forEach((x) => x.classList.toggle("active", x === b));
            m.el.querySelector(".modal-head h3").innerHTML = `<i class="fa-solid ${TYPES[type].icon} c-primary"></i> ${isNew ? "Nouveau rapport" : "Modifier le rapport"}`;
            refresh();
          });
          ["#r-ref", "#r-from", "#r-to", "#r-site"].forEach((s) => fm.querySelector(s).addEventListener("change", refresh));
          fm.querySelector("#r-esp").addEventListener("input", ecart);
          m.el.querySelector("#save-valid")?.addEventListener("click", async () => {
            fm.dataset.valid = "1";
            m.el.querySelector("[data-submit]").click();
          });
          fm._calc = () => calc;
          fm._period = period;
          fm._site = site;
          refresh();
        },
        async onSubmit(fm) {
          const calcNow = fm._calc();
          if (!calcNow) throw new Error("P\xE9riode invalide.");
          const [from, to] = fm._period();
          const site_id = fm._site();
          const valid = fm.dataset.valid === "1";
          fm.dataset.valid = "";
          const esp = fm.querySelector("#r-esp").value;
          if (!isSuper() && !site_id) throw new Error("Site requis.");
          const titre = `Rapport ${TYPES[type].label.toLowerCase()} ${periodLabel(type, from, to)} \u2014 ${siteLabel(site_id)}`;
          const v = {
            type,
            date_debut: from,
            date_fin: to,
            site_id,
            titre,
            ...calcNow,
            especes_comptees: esp === "" ? null : Number(esp),
            ecart: esp === "" ? null : Number(esp) - calcNow.especes_theoriques,
            observations: fm.querySelector("#r-obs").value.trim() || null
          };
          if (valid) {
            if (!await confirmDialog({ title: "Valider le rapport ?", message: "Une fois valid\xE9, il ne pourra plus \xEAtre modifi\xE9 ni supprim\xE9.", confirmLabel: "Valider", tone: "primary", icon: "fa-check" })) throw new Error("Validation annul\xE9e");
            Object.assign(v, { statut: "valide", valide_par: me().nom_complet, valide_le: (/* @__PURE__ */ new Date()).toISOString() });
          }
          let saved;
          if (isNew) {
            const y = from.slice(0, 4);
            const n = D.rapports.filter((x) => (x.numero || "").startsWith(`RAP-${y}-`)).map((x) => parseInt(x.numero.split("-").pop(), 10) || 0).reduce((a, b) => Math.max(a, b), 0) + 1;
            saved = await store.insert("rapports", { ...v, numero: `RAP-${y}-${String(n).padStart(4, "0")}`, statut: v.statut || "brouillon", redige_par: me().nom_complet, redige_par_id: store.mode === "dev" ? null : me().id }, titre);
          } else saved = await store.update("rapports", r.id, v, titre);
          toast(valid ? "Rapport enregistr\xE9 et valid\xE9" : "Rapport enregistr\xE9");
          await load3();
          draw();
          if (await confirmDialog({ title: "Rapport enregistr\xE9", message: "Afficher le rapport pour l'imprimer ?", confirmLabel: "Afficher", cancelLabel: "Plus tard", tone: "success", icon: "fa-file-invoice-dollar" })) printReport(saved);
        }
      });
    }
    function printReport(r) {
      const d = r.donnees || {};
      const t2 = (title2, obj, labels) => {
        const rows = Object.entries(obj || {}).filter(([, v]) => v).sort((a, b) => b[1] - a[1]);
        const tot = sum(rows, (x) => x[1]);
        return `<table class="doc-grid"><thead><tr><th>${esc(title2)}</th><th style="width:30mm">Montant</th><th style="width:16mm">%</th></tr></thead><tbody>
        ${rows.map(([k2, v]) => `<tr><td>${esc(labels(k2))}</td><td class="r">${num(v)}</td><td class="c">${tot ? Math.round(v / tot * 100) : 0}</td></tr>`).join("") || '<tr><td colspan="3" class="c">\u2014</td></tr>'}
        <tr class="doc-grp"><td>Total</td><td class="r">${num(tot)}</td><td></td></tr></tbody></table>`;
      };
      const chron = Object.entries(d.chronologie || {}).sort((a, b) => a[0].localeCompare(b[0]));
      const showChron = chron.length > 1;
      const body = `
      ${r.statut !== "valide" ? '<div class="doc-draft">BROUILLON</div>' : ""}
      <table class="doc-table doc-id"><tr><th>N\xB0</th><td>${esc(r.numero || "")}</td><th>Site</th><td>${esc(siteLabel(r.site_id))}</td></tr>
        <tr><th>P\xE9riode</th><td>${dmy(r.date_debut)}${r.date_fin !== r.date_debut ? " \u2192 " + dmy(r.date_fin) : ""}</td><th>Type</th><td>${esc(TYPES[r.type].label)}</td></tr></table>
      <h4 class="doc-h">Synth\xE8se</h4>
      <table class="doc-table doc-total"><tr><th>Solde d'ouverture</th><td>${fcfa(r.solde_ouverture)}</td><th>Encaissements</th><td>${fcfa(r.total_encaissements)}</td></tr>
        <tr><th>Part Fonds sp\xE9cial DG</th><td>${fcfa(d.fonds_dg?.part || 0)}</td><th>D\xE9caissements</th><td>${fcfa(r.total_decaissements)}</td></tr>
        <tr><th>Solde de cl\xF4ture (caisse principale)</th><td colspan="3"><b>${fcfa(r.solde_cloture)}</b></td></tr>
        <tr><th>R\xE9sultat de la p\xE9riode</th><td colspan="3"><b>${fcfa(r.total_encaissements - (d.fonds_dg?.part || 0) - r.total_decaissements)}</b> (${esc(numberToFrench(Math.abs(r.total_encaissements - (d.fonds_dg?.part || 0) - r.total_decaissements)))} francs CFA${r.total_encaissements - (d.fonds_dg?.part || 0) - r.total_decaissements < 0 ? ", d\xE9ficit" : ""})</td></tr></table>
      ${d.fonds_dg ? `<h4 class="doc-h">Fonds sp\xE9cial DG</h4><table class="doc-table"><tr><th>Report</th><td>${fcfa(d.fonds_dg.report)}</td><th>Alimentation de la p\xE9riode</th><td>${fcfa(d.fonds_dg.part)}</td></tr><tr><th>Transferts au DG</th><td>${fcfa(d.fonds_dg.transferts)}</td><th>Solde du fonds</th><td><b>${fcfa(d.fonds_dg.solde)}</b></td></tr></table>` : ""}
      <h4 class="doc-h">Arr\xEAt\xE9 de caisse (esp\xE8ces)</h4>
      <table class="doc-table"><tr><th>Entr\xE9es en esp\xE8ces (hors part DG)</th><td>${fcfa(d.especes_entrees || 0)}</td></tr><tr><th>Sorties en esp\xE8ces</th><td>${fcfa(d.especes_sorties || 0)}</td></tr>
        <tr><th>Esp\xE8ces attendues</th><td><b>${fcfa(r.especes_theoriques || 0)}</b></td></tr>
        <tr><th>Esp\xE8ces compt\xE9es</th><td>${r.especes_comptees != null ? fcfa(r.especes_comptees) : "Non compt\xE9es"}</td></tr>
        ${r.especes_comptees != null ? `<tr><th>\xC9cart</th><td><b style="color:${Number(r.ecart) ? "#c00000" : "#007a33"}">${Number(r.ecart) ? `${r.ecart > 0 ? "+" : ""}${fcfa(r.ecart)} (${r.ecart > 0 ? "exc\xE9dent" : "manquant"})` : "Aucun \u2014 caisse juste"}</b></td></tr>` : ""}</table>
      <div class="doc-2col">
        <div><h4 class="doc-h">Encaissements par nature</h4>${t2("Nature", d.enc_par_type, (k2) => TYPES_ENCAISSEMENT[k2] || k2)}<h4 class="doc-h">Encaissements par mode</h4>${t2("Mode", d.enc_par_mode, (k2) => MODES_PAIEMENT[k2]?.label || k2)}</div>
        <div><h4 class="doc-h">D\xE9caissements par cat\xE9gorie</h4>${t2("Cat\xE9gorie", d.dec_par_categorie, (k2) => CATEGORIES_DEPENSE[k2]?.label || k2)}<h4 class="doc-h">D\xE9caissements par mode</h4>${t2("Mode", d.dec_par_mode, (k2) => MODES_PAIEMENT[k2]?.label || k2)}</div>
      </div>
      ${d.par_site && Object.keys(d.par_site).length ? `<h4 class="doc-h">Par site</h4><table class="doc-grid"><thead><tr><th>Site</th><th>Encaissements</th><th>D\xE9caissements</th><th>Solde</th></tr></thead><tbody>
        ${Object.entries(d.par_site).map(([id, v]) => `<tr><td>${esc(siteLabel(id))}</td><td class="r">${num(v.enc)}</td><td class="r">${num(v.dec)}</td><td class="r"><b>${num(v.enc - v.dec)}</b></td></tr>`).join("")}</tbody></table>` : ""}
      ${showChron ? `<h4 class="doc-h">\xC9volution ${d.chronologie_mois ? "mensuelle" : "journali\xE8re"}</h4><table class="doc-grid"><thead><tr><th>${d.chronologie_mois ? "Mois" : "Jour"}</th><th>Encaissements</th><th>D\xE9caissements</th><th>Solde</th></tr></thead><tbody>
        ${chron.map(([k2, v]) => `<tr><td style="text-transform:capitalize">${d.chronologie_mois ? `${MONTHS[Number(k2.slice(5)) - 1]} ${k2.slice(0, 4)}` : `${DAYS[parseDate(k2).getDay()].slice(0, 3)}. ${dmy(k2)}`}</td><td class="r">${num(v.enc)}</td><td class="r">${num(v.dec)}</td><td class="r">${num(v.enc - v.dec)}</td></tr>`).join("")}</tbody></table>` : ""}
      <h4 class="doc-h">Autres indicateurs</h4>
      <table class="doc-table"><tr><th>Nouveaux inscrits</th><td>${num(d.nouveaux_inscrits || 0)}</td><th>Pointages formateurs</th><td>${num(d.pointages?.nb || 0)} s\xE9ance(s) \xB7 ${fcfa(d.pointages?.montant || 0)} (pay\xE9 : ${fcfa(d.pointages?.paye || 0)})</td></tr></table>
      ${d.operations ? `<h4 class="doc-h">D\xE9tail des op\xE9rations (${d.operations.length})</h4><table class="doc-grid"><thead><tr><th>Date</th><th>N\xB0 pi\xE8ce</th><th>Tiers</th><th>Objet</th><th>Mode</th><th>Entr\xE9e</th><th>Sortie</th></tr></thead><tbody>
        ${d.operations.map((o) => `<tr><td class="nowrap">${dmy(o.d)}</td><td>${esc(o.n || "")}</td><td>${esc(o.l || "")}</td><td>${esc(o.o || "")}</td><td>${esc(MODES_PAIEMENT[o.m]?.label || o.m || "")}</td><td class="r">${o.s === "E" ? num(o.v) : ""}</td><td class="r">${o.s === "D" ? num(o.v) : ""}</td></tr>`).join("") || '<tr><td colspan="7" class="c">Aucune op\xE9ration</td></tr>'}
        </tbody></table>` : d.nb_operations ? `<p class="small">${num(d.nb_operations)} op\xE9rations sur la p\xE9riode (d\xE9tail disponible dans les journaux Encaissements et D\xE9caissements).</p>` : ""}
      <h4 class="doc-h">Observations</h4><p style="white-space:pre-line;min-height:12mm">${esc(r.observations || "\u2014")}</p>
      <p class="small">Rapport \xE9tabli par <b>${esc(r.redige_par || "")}</b>${r.statut === "valide" ? ` \xB7 valid\xE9 par <b>${esc(r.valide_par || "")}</b> le ${new Date(r.valide_le).toLocaleString("fr-FR")}` : ""} \xB7 chiffres arr\xEAt\xE9s le ${d.calcule_le ? new Date(d.calcule_le).toLocaleString("fr-FR") : "\u2014"}.</p>
      <div class="doc-signs" style="gap:6mm"><div><b>Le/La caissier(\xE8re)</b><div class="doc-stamp">Signature</div></div><div><b>Le comptable</b><div class="doc-stamp">Signature</div></div><div><b>Le chef de centre</b><div class="doc-stamp">Visa et cachet</div></div></div>`;
      const title = `RAPPORT FINANCIER ${TYPES[r.type].label.toUpperCase()}`;
      printHTML(officialPage({ settings, sites, title, body }), { title: r.titre });
    }
    draw();
  }
  function mini(label, v, tone, foot = "") {
    return `<div class="card kpi" style="padding:.85rem;box-shadow:none"><span class="kpi-label">${esc(label)}</span><div class="kpi-value c-${tone}" style="font-size:1.15rem">${num(v)} <small class="muted" style="font-size:.7rem">FCFA</small></div>${foot ? `<div class="kpi-foot">${esc(foot)}</div>` : ""}</div>`;
  }
  var TYPES, LIST_LIMIT, addDays2, dmy;
  var init_rapports = __esm({
    "public/js/pages/rapports.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_docs();
      init_domain();
      init_catalog();
      TYPES = {
        quotidien: { label: "Quotidien", icon: "fa-calendar-day", tone: "primary" },
        hebdomadaire: { label: "Hebdomadaire", icon: "fa-calendar-week", tone: "info" },
        mensuel: { label: "Mensuel", icon: "fa-calendar", tone: "accent" },
        annuel: { label: "Annuel", icon: "fa-calendar-check", tone: "violet" },
        personnalise: { label: "Personnalis\xE9", icon: "fa-sliders", tone: "warning" }
      };
      LIST_LIMIT = 400;
      addDays2 = (d, n) => {
        const x = new Date(d);
        x.setDate(x.getDate() + n);
        return x;
      };
      dmy = (s) => fdate(s, { day: "2-digit", month: "2-digit", year: "numeric" });
    }
  });

  // public/js/pages/fondsdg.js
  var fondsdg_exports = {};
  __export(fondsdg_exports, {
    render: () => render15
  });
  async function render15({ el, app: app2, query }) {
    const [sites, settings] = await Promise.all([store.all("sites"), store.settings()]);
    const visibleSites = app2.site ? sites.filter((s) => s.id === app2.site) : isSuper() ? sites : sites.filter((s) => s.id === me().site_id);
    const state = { site: visibleSites.length === 1 ? visibleSites[0].id : "", month: query.mois || iso().slice(0, 7) };
    const taux = Number(settings.taux_fonds_dg ?? 10);
    let D = {};
    const load3 = async () => {
      const [payments, transferts] = await store.many("payments", "fonds_dg_transferts");
      D = { payments: app2.bySite(payments), transferts: app2.bySite(transferts) };
    };
    await load3();
    const inSite = (r) => !state.site || r.site_id === state.site;
    const soldeAt = (date, site = state.site) => {
      const s = (r) => !site || r.site_id === site;
      return sum(D.payments.filter((p) => s(p) && p.date_paiement <= date), partDG) - sum(D.transferts.filter((t) => s(t) && t.date_transfert <= date), (t) => t.montant);
    };
    function draw() {
      const [y, m] = state.month.split("-").map(Number);
      const P = D.payments.filter(inSite), T = D.transferts.filter(inSite);
      const totalAlim = sum(P, partDG), totalTr = sum(T, (t) => t.montant), solde = totalAlim - totalTr;
      const today = iso();
      const partJour = sum(P.filter((p) => p.date_paiement === today), partDG);
      const pM = P.filter((p) => p.date_paiement.startsWith(state.month)), tM = T.filter((t) => t.date_transfert.startsWith(state.month));
      const byDay = groupBy(pM, "date_paiement"), trDay = groupBy(tM, "date_transfert");
      const days = [.../* @__PURE__ */ new Set([...Object.keys(byDay), ...Object.keys(trDay)])].sort();
      const firstDay = `${state.month}-01`;
      let cumul = soldeAt(iso(new Date(y, m - 1, 0)));
      const rows = days.map((d) => {
        const enc = sum(byDay[d] || [], netMontant), part = sum(byDay[d] || [], partDG), tr = sum(trDay[d] || [], (t) => t.montant);
        cumul += part - tr;
        return { d, enc, part, tr, cumul };
      });
      const canT = can("fonds_dg", "c");
      const perSite = state.site ? [] : visibleSites.map((s) => ({ s, solde: soldeAt("9999-12-31", s.id) })).filter((x) => x.solde || D.payments.some((p) => p.site_id === x.s.id));
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Finances \xB7 deuxi\xE8me caisse \u2014 ${num(taux)} % des encaissements de chaque journ\xE9e</p><h1>Fonds sp\xE9cial DG</h1></div>
        <div class="page-actions">
          ${visibleSites.length > 1 ? `<select class="select" id="f-site" style="width:auto">${'<option value="">Tous les sites</option>' + options(visibleSites, state.site)}</select>` : ""}
          <button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button>
          <button class="btn btn-ghost" id="print"><i class="fa-solid fa-print"></i> Relev\xE9</button>
          ${canT ? '<button class="btn btn-primary" id="transfer"><i class="fa-solid fa-building-columns"></i> Transf\xE9rer au DG</button>' : ""}
        </div></div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${kpi5("Solde du fonds", fcfa(solde), "fa-vault", "violet", solde > 0 ? "\xE0 transf\xE9rer au DG" : "rien \xE0 transf\xE9rer")}
        ${kpi5("Part du jour", fcfa(partJour), "fa-calendar-day", "accent", `${num(taux)} % des encaissements d'aujourd'hui`)}
        ${kpi5("Alimentation cumul\xE9e", fcfa(totalAlim), "fa-circle-arrow-down", "success", "depuis l'ouverture")}
        ${kpi5("Transf\xE9r\xE9 au DG", fcfa(totalTr), "fa-building-columns", "primary", `${T.length} transfert(s)`)}
      </div>
      ${perSite.length ? `<div class="card solid" style="margin-bottom:1.25rem"><div class="card-head"><h3>Solde par site</h3></div><div class="grid grid-auto">${perSite.map((x) => `<div class="list-item"><span class="kpi-icon tone-violet"><i class="fa-solid fa-vault"></i></span><span class="grow"><b>${esc(x.s.nom)}</b><span>${esc(x.s.ville)}</span></span><b>${fcfa(x.solde)}</b></div>`).join("")}</div></div>` : ""}
      <div class="grid grid-3">
        <div class="card solid span-2">
          <div class="tt-monthbar" style="margin-bottom:1rem"><button class="icon-btn" data-month="-1" aria-label="Mois pr\xE9c\xE9dent"><i class="fa-solid fa-chevron-left"></i></button>
            <div class="grow text-center"><b style="font-size:1.1rem;text-transform:capitalize">${MONTHS[m - 1]} ${y}</b><div class="small muted">Report au ${fdate(firstDay)} : ${fcfa(soldeAt(iso(new Date(y, m - 1, 0))))}</div></div>
            <button class="icon-btn" data-month="1" aria-label="Mois suivant"><i class="fa-solid fa-chevron-right"></i></button></div>
          ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Journ\xE9e</th><th class="text-right">Encaissements nets</th><th class="text-right">Part DG (${num(taux)} %)</th><th class="text-right">Transferts</th><th class="text-right">Solde du fonds</th></tr></thead><tbody>
            ${rows.map((r) => `<tr><td class="cell-main"><b>${DAYS[parseDate(r.d).getDay()]}</b> ${fdate(r.d)}</td><td data-label="Encaissements" class="text-right">${num(r.enc)}</td><td data-label="Part DG" class="text-right c-success bold">+ ${num(r.part)}</td><td data-label="Transferts" class="text-right ${r.tr ? "c-danger" : "muted"}">${r.tr ? "\u2212 " + num(r.tr) : "\u2014"}</td><td data-label="Solde" class="text-right bold">${num(r.cumul)}</td></tr>`).join("")}
            <tr style="background:var(--surface-2)"><td class="cell-main"><b>Total du mois</b></td><td data-label="Encaissements" class="text-right bold">${num(sum(rows, (r) => r.enc))}</td><td data-label="Part DG" class="text-right bold c-success">${num(sum(rows, (r) => r.part))}</td><td data-label="Transferts" class="text-right bold c-danger">${num(sum(rows, (r) => r.tr))}</td><td></td></tr>
            </tbody></table></div>` : empty("Aucun mouvement ce mois-ci", "fa-vault")}
        </div>
        <div class="card solid"><div class="card-head"><h3>Transferts au DG</h3></div>
          ${T.length ? `<div class="list">${[...T].sort((a, b) => (b.date_transfert + b.created_at).localeCompare(a.date_transfert + a.created_at)).slice(0, 30).map((t) => `<div class="list-item"><span class="kpi-icon tone-primary"><i class="fa-solid fa-building-columns"></i></span>
            <span class="grow"><b>${fcfa(t.montant)}</b><span>${fdate(t.date_transfert)} \xB7 ${esc(MODES_PAIEMENT[t.mode]?.label || t.mode)}${state.site ? "" : " \xB7 " + esc(app2.siteName(t.site_id))}${t.reference ? " \xB7 " + esc(t.reference) : ""}</span></span>
            <button class="icon-btn sm" data-bord="${t.id}" title="Bordereau" aria-label="Bordereau"><i class="fa-solid fa-print"></i></button>
            ${lockInfo(t).locked ? lockBadge(t) : can("fonds_dg", "d") ? `<button class="icon-btn sm" data-del="${t.id}" title="${lockInfo(t).label}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}</div>`).join("")}</div>` : empty("Aucun transfert", "fa-building-columns")}
        </div>
      </div>`;
      el.querySelector("#f-site")?.addEventListener("change", (e) => {
        state.site = e.target.value;
        draw();
      });
      el.querySelectorAll("[data-month]").forEach((b) => b.onclick = () => {
        state.month = iso(new Date(y, m - 1 + Number(b.dataset.month), 1)).slice(0, 7);
        draw();
      });
      el.querySelector("#transfer")?.addEventListener("click", transfer);
      el.querySelectorAll("[data-bord]").forEach((b) => b.onclick = () => bordereau(D.transferts.find((t) => t.id === b.dataset.bord)));
      el.querySelectorAll("[data-del]").forEach((b) => b.onclick = async () => {
        const t = D.transferts.find((x) => x.id === b.dataset.del);
        if (!await confirmDialog({ title: "Supprimer ce transfert ?", message: `${fcfa(t.montant)} du ${fdate(t.date_transfert)}`, confirmLabel: "Supprimer" })) return;
        try {
          await store.remove("fonds_dg_transferts", t.id, `Transfert Fonds DG ${t.numero}`, t.site_id);
          toast("Transfert supprim\xE9");
          await load3();
          draw();
        } catch (e) {
          toast(e.message, "error");
        }
      });
      el.querySelector("#csv").onclick = () => downloadCSV(`fonds-dg-${state.month}.csv`, rows, [
        { label: "Date", value: "d" },
        { label: "Encaissements nets", value: "enc" },
        { label: `Part DG ${taux} %`, value: "part" },
        { label: "Transferts", value: "tr" },
        { label: "Solde", value: "cumul" }
      ]);
      el.querySelector("#print").onclick = () => {
        const body = `<table class="doc-table doc-id"><tr><th>Site</th><td>${esc(state.site ? app2.siteName(state.site) : "Tous les sites")}</td><th>P\xE9riode</th><td style="text-transform:capitalize">${MONTHS[m - 1]} ${y}</td></tr></table>
        <table class="doc-table doc-total"><tr><th>Report</th><td>${fcfa(soldeAt(iso(new Date(y, m - 1, 0))))}</td><th>Alimentation du mois</th><td>${fcfa(sum(rows, (r) => r.part))}</td></tr><tr><th>Transferts du mois</th><td>${fcfa(sum(rows, (r) => r.tr))}</td><th>Solde fin de mois</th><td><b>${fcfa(soldeAt(iso(new Date(y, m, 0))))}</b></td></tr></table>
        <table class="doc-grid"><thead><tr><th>Journ\xE9e</th><th>Encaissements nets</th><th>Part DG (${num(taux)} %)</th><th>Transferts</th><th>Solde</th></tr></thead><tbody>
        ${rows.map((r) => `<tr><td>${esc(DAYS[parseDate(r.d).getDay()].slice(0, 3))}. ${fdate(r.d, { day: "2-digit", month: "2-digit", year: "numeric" })}</td><td class="r">${num(r.enc)}</td><td class="r">${num(r.part)}</td><td class="r">${r.tr ? num(r.tr) : ""}</td><td class="r"><b>${num(r.cumul)}</b></td></tr>`).join("") || '<tr><td colspan="5" class="c">Aucun mouvement</td></tr>'}</tbody></table>
        <div class="doc-signs"><div><b>Le/La caissier(\xE8re)</b><div class="doc-stamp">Signature</div></div><div><b>Le Directeur G\xE9n\xE9ral</b><div class="doc-stamp">Signature</div></div></div>`;
        printHTML(officialPage({ settings, sites, title: "RELEV\xC9 DU FONDS SP\xC9CIAL DG", body }), { title: "Relev\xE9 du Fonds sp\xE9cial DG" });
      };
    }
    function transfer() {
      const siteList = visibleSites;
      const site0 = state.site || (siteList.length === 1 ? siteList[0].id : "");
      formModal({
        title: '<i class="fa-solid fa-building-columns c-primary"></i> Transfert au compte du DG',
        submitLabel: "Enregistrer le transfert",
        body: `<div class="form-grid">
        <div class="field"><label for="t-site">Site *</label><select class="select" id="t-site" name="site_id" required ${siteList.length === 1 ? "disabled" : ""}>${options(siteList, site0, { empty: siteList.length > 1 ? "\u2014 Choisir \u2014" : void 0 })}</select></div>
        <div class="field"><label>Solde disponible</label><div class="kpi-value" id="t-dispo" style="font-size:1.25rem">\u2014</div></div>
        <div class="field"><label for="t-m">Montant transf\xE9r\xE9 (FCFA) *</label><input class="input" type="number" id="t-m" name="montant" required min="1" style="font-weight:700"></div>
        <div class="field"><label for="t-d">Date du transfert *</label><input class="input" type="date" id="t-d" name="date_transfert" required value="${iso()}" max="${iso()}"></div>
        <div class="field"><label for="t-mode">Mode</label><select class="select" id="t-mode" name="mode">${Object.entries(MODES_PAIEMENT).map(([k2, v]) => `<option value="${k2}" ${k2 === "virement" ? "selected" : ""}>${v.label}</option>`).join("")}</select></div>
        <div class="field"><label for="t-ref">R\xE9f\xE9rence (n\xB0 d'op\xE9ration)</label><input class="input" id="t-ref" name="reference"></div>
        <div class="field full"><label for="t-cpt">Compte de destination</label><input class="input" id="t-cpt" name="compte_destination" value="${esc(settings.compte_dg || "")}" placeholder="Compte personnel du DG (banque, n\xB0 Mobile Money\u2026)"></div>
        <div class="field full"><label for="t-obs">Observation</label><input class="input" id="t-obs" name="observation"></div>
      </div>`,
        onMount(fm) {
          const upd = () => {
            const s = fm.querySelector("#t-site").disabled ? siteList[0]?.id : fm.querySelector("#t-site").value;
            const dispo = s ? soldeAt("9999-12-31", s) : 0;
            fm.querySelector("#t-dispo").textContent = s ? fcfa(dispo) : "\u2014";
            if (!fm.montant.dataset.touched) fm.montant.value = dispo > 0 ? dispo : "";
          };
          fm.querySelector("#t-site").onchange = upd;
          fm.montant.oninput = () => {
            fm.montant.dataset.touched = "1";
          };
          upd();
        },
        async onSubmit(fm) {
          const site_id = fm.querySelector("#t-site").disabled ? siteList[0]?.id : fm.site_id.value;
          if (!site_id) throw new Error("Choisissez le site.");
          const montant = Number(fm.montant.value);
          const dispo = soldeAt("9999-12-31", site_id);
          if (!(montant > 0)) throw new Error("Montant invalide.");
          if (montant > dispo && !await confirmDialog({ title: "Montant sup\xE9rieur au solde", message: `Le solde du fonds pour ce site est de <b>${fcfa(dispo)}</b>. Transf\xE9rer ${fcfa(montant)} quand m\xEAme ?`, confirmLabel: "Transf\xE9rer", tone: "warning", icon: "fa-triangle-exclamation" })) throw new Error("Transfert annul\xE9");
          const all = await store.all("fonds_dg_transferts", { force: true });
          const t = await store.insert("fonds_dg_transferts", {
            numero: nextNumber(all, "numero", "FDG"),
            site_id,
            montant,
            date_transfert: fm.date_transfert.value,
            mode: fm.mode.value,
            reference: fm.reference.value.trim() || null,
            compte_destination: fm.compte_destination.value.trim() || null,
            observation: fm.observation.value.trim() || null,
            saisi_par: me().nom_complet
          }, `Transfert Fonds sp\xE9cial DG (${num(montant)} FCFA)`);
          toast(`Transfert enregistr\xE9 \u2014 ${fcfa(montant)}`);
          await load3();
          draw();
          if (await confirmDialog({ title: "Transfert enregistr\xE9", message: "Imprimer le bordereau de transfert ?", confirmLabel: "Imprimer", cancelLabel: "Fermer", tone: "success", icon: "fa-print" })) bordereau(t);
        }
      });
    }
    function bordereau(t) {
      const body = `<table class="doc-table"><tr><th>N\xB0 de bordereau</th><td><b>${esc(t.numero || "")}</b></td></tr><tr><th>Date du transfert</th><td>${fdate(t.date_transfert, { day: "2-digit", month: "long", year: "numeric" })}</td></tr>
      <tr><th>Site</th><td>${esc(app2.siteName(t.site_id))}</td></tr><tr><th>Montant</th><td><b style="font-size:13pt">${fcfa(t.montant)}</b></td></tr>
      <tr><th>Somme en lettres</th><td style="font-style:italic">${esc(numberToFrench(t.montant))} francs CFA</td></tr>
      <tr><th>Mode</th><td>${esc(MODES_PAIEMENT[t.mode]?.label || t.mode)}${t.reference ? " \u2014 R\xE9f. " + esc(t.reference) : ""}</td></tr>
      <tr><th>Compte de destination</th><td>${esc(t.compte_destination || "\u2014")}</td></tr><tr><th>Observation</th><td>${esc(t.observation || "\u2014")}</td></tr>
      <tr><th>Saisi par</th><td>${esc(t.saisi_par || "")}</td></tr></table>
      <p>Transfert du Fonds sp\xE9cial DG (${num(taux)} % des encaissements journaliers) vers le compte personnel du Directeur G\xE9n\xE9ral.</p>
      <div class="doc-signs"><div><b>Le/La caissier(\xE8re)</b><div class="doc-stamp">Signature</div></div><div><b>Le Directeur G\xE9n\xE9ral</b><div class="doc-stamp">Re\xE7u le</div></div></div>`;
      printHTML(officialPage({ settings, sites, title: "BORDEREAU DE TRANSFERT \u2014 FONDS SP\xC9CIAL DG", body }), { title: `Bordereau ${t.numero}` });
    }
    draw();
  }
  function kpi5(label, value, icon, tone, foot) {
    return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value" style="font-size:1.4rem">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
  }
  var init_fondsdg = __esm({
    "public/js/pages/fondsdg.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_docs();
      init_domain();
      init_catalog();
    }
  });

  // public/js/pages/audit.js
  var audit_exports = {};
  __export(audit_exports, {
    render: () => render16
  });
  function actor(a) {
    if (!a.actor_id && (!a.actor_name || a.actor_name === "Syst\xE8me")) return "le syst\xE8me";
    const titre = a.actor_fonction || ROLES[a.actor_role]?.label || "l'utilisateur";
    const fem = /(ière|rice|esse|ienne|euse|aire de direction)$/i.test(titre.trim()) || /^(mme|madame)/i.test(titre);
    const art = /^l'/i.test(titre) ? "" : /^[aeiouéèh]/i.test(titre) ? "l'" : fem ? "la " : "le ";
    return `${art}${titre} ${a.actor_name || ""}`.trim();
  }
  function device(ua = "") {
    if (!ua) return "";
    const os = /android/i.test(ua) ? "t\xE9l\xE9phone Android" : /iphone/i.test(ua) ? "iPhone" : /ipad/i.test(ua) ? "iPad" : /windows/i.test(ua) ? "ordinateur Windows" : /mac os/i.test(ua) ? "Mac" : /smart-?tv|tizen|webos/i.test(ua) ? "Smart TV" : /linux/i.test(ua) ? "ordinateur Linux" : "appareil";
    const br = /edg\//i.test(ua) ? "Edge" : /opr\//i.test(ua) ? "Opera" : /chrome\//i.test(ua) ? "Chrome" : /firefox/i.test(ua) ? "Firefox" : /safari/i.test(ua) ? "Safari" : "";
    return `${os}${br ? " \xB7 " + br : ""}`;
  }
  async function render16({ el, app: app2 }) {
    if (!isSuper()) {
      el.innerHTML = `<div class="card">${empty("R\xE9serv\xE9 au Super Administrateur", "fa-lock")}</div>`;
      return;
    }
    const today = /* @__PURE__ */ new Date();
    const state = { range: [iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6)), iso(today)], actor: "", site: "", cat: "", op: "", q: "" };
    const [sites, filieres, students, formateurs, cours, evaluations, profiles, sessions] = await store.many("sites", "filieres", "students", "formateurs", "cours", "evaluations", "profiles", "sessions");
    const R = { S: byId(sites), F: byId(filieres), ST: byId(students), FM: byId(formateurs), C: byId(cours), EV: byId(evaluations), P: byId(profiles), SE: byId(sessions) };
    let logs = [];
    const siteName = (id) => id ? R.S[id]?.nom || "site supprim\xE9" : "";
    const where = (id) => {
      if (!id) return "";
      const n = (R.S[id]?.nom || "site supprim\xE9").replace(/^Site\s+/i, "");
      return `, sur le site ${/^[aeiouyéèh]/i.test(n) ? "d'" : "de "}${n}${R.S[id] ? ` (${R.S[id].ville})` : ""}`;
    };
    const stName = (id, d) => {
      const s = R.ST[id] || (d?.nom ? d : null);
      return s ? `${s.prenom || ""} ${s.nom || ""}`.trim() + (s.matricule ? ` (${s.matricule})` : "") : "un \xE9tudiant";
    };
    const fmName = (id) => {
      const f = R.FM[id];
      return f ? `${f.civilite || ""} ${f.nom}`.trim() : "un formateur";
    };
    const fils = (ids) => (ids || []).map((id) => R.F[id]?.sigle || R.F[id]?.nom).filter(Boolean).join(" & ");
    const val = (k2, v) => {
      if (v == null || v === "") return "\u2014";
      if (["montant", "taux", "taux_seance", "frais_inscription", "mensualite", "especes_comptees"].includes(k2)) return money(v);
      if (k2 === "mode") return MODES_PAIEMENT[v]?.label || v;
      if (k2 === "categorie") return CATEGORIES_DEPENSE[v]?.label || v;
      if (k2 === "type") return TYPES_ENCAISSEMENT[v] || TYPES_EVALUATION[v]?.label || v;
      if (k2 === "statut") return STATUTS_ETUDIANT[v]?.label || { a_payer: "\xE0 payer", paye: "pay\xE9", brouillon: "brouillon", valide: "valid\xE9", en_cours: "en cours", cloturee: "cl\xF4tur\xE9e", planifiee: "planifi\xE9e" }[v] || v;
      if (k2 === "site_id") return siteName(v);
      if (k2 === "filiere_id") return R.F[v]?.nom || v;
      if (k2 === "session_id") return R.SE[v]?.nom || v;
      if (k2 === "formateur_id") return fmName(v);
      if (k2 === "role") return ROLES[v]?.label || v;
      if (k2 === "actif") return v ? "oui" : "non";
      if (k2 === "permissions") return Object.entries(v || {}).filter(([, a]) => a).map(([m, a]) => `${m} (${a})`).join(", ") || "aucune";
      if (k2 === "photo" || k2 === "avatar") return "image";
      if (/^date/.test(k2) && /^\d{4}-\d{2}-\d{2}/.test(v)) return fdate(v);
      if (k2 === "taux_fonds_dg") return `${v} %`;
      if (k2 === "delai_remboursement_h") return `${v} h`;
      return typeof v === "object" ? JSON.stringify(v) : String(v);
    };
    const changes = (a) => {
      if (a.operation !== "UPDATE") return [];
      const o = a.old_data || {}, n = a.new_data || {};
      return Object.keys({ ...o, ...n }).filter((k2) => !SKIP.has(k2) && JSON.stringify(o[k2]) !== JSON.stringify(n[k2]) && !(k2 === "password")).map((k2) => [FIELD_LABELS[k2] || k2.replace(/_/g, " "), val(k2, o[k2]), val(k2, n[k2]), k2]);
    };
    const changeText = (a) => {
      const ch = changes(a).filter((c) => !["photo", "avatar"].includes(c[3]));
      if (!ch.length) return "";
      return " : " + ch.slice(0, 4).map(([l, b, c]) => `${l} ${b} \u2192 ${c}`).join(" ; ") + (ch.length > 4 ? ` (et ${ch.length - 4} autre(s) modification(s))` : "");
    };
    function describe(a, count = 1) {
      const d = a.new_data || a.old_data || {};
      const op = a.operation, t = a.table_name;
      const ins = op === "INSERT", del = op === "DELETE";
      const many = count > 1 ? ` (${count} fois)` : "";
      let q = "", why = "";
      switch (t) {
        case "auth":
          q = `s'est ${isFem(a) ? "connect\xE9e" : "connect\xE9"} \xE0 l'application`;
          break;
        case "payments":
          if (ins) q = `a encaiss\xE9 ${money(d.montant)} (${TYPES_ENCAISSEMENT[d.type] || d.type}${d.mois_index ? " n\xB0" + d.mois_index : ""}) de ${d.student_id ? stName(d.student_id) : d.payeur || d.libelle || "un tiers"}, par ${MODES_PAIEMENT[d.mode]?.label || d.mode}, re\xE7u n\xB0 ${d.recu_no}`;
          else if (del) q = `a supprim\xE9 l'encaissement n\xB0 ${d.recu_no} de ${money(d.montant)} (${d.student_id ? stName(d.student_id) : d.payeur || ""})`;
          else if (changes(a).length === 0 && a.old_data?.montant_rembourse !== a.new_data?.montant_rembourse) q = `a enregistr\xE9 un remboursement sur le re\xE7u n\xB0 ${d.recu_no} : total rembours\xE9 ${money(a.old_data.montant_rembourse)} \u2192 ${money(a.new_data.montant_rembourse)}`;
          else q = `a modifi\xE9 l'encaissement n\xB0 ${d.recu_no}${changeText(a)}`;
          break;
        case "expenses":
          if (ins && d.payment_id) {
            q = `a initi\xE9 un remboursement de ${money(d.montant)} (${d.libelle})`;
            why = d.motif ? `Motif : ${d.motif}` : "";
            if (d.beneficiaire) why += `${why ? " \xB7 " : ""}B\xE9n\xE9ficiaire : ${d.beneficiaire}`;
          } else if (ins) {
            q = `a initi\xE9 un d\xE9caissement de ${money(d.montant)} pour \xAB ${d.libelle} \xBB (${CATEGORIES_DEPENSE[d.categorie]?.label || d.categorie}), pay\xE9 par ${MODES_PAIEMENT[d.mode]?.label || d.mode}`;
            why = [d.beneficiaire && `B\xE9n\xE9ficiaire : ${d.beneficiaire}`, d.justificatif && `Justificatif : ${d.justificatif}`].filter(Boolean).join(" \xB7 ");
          } else if (del) q = `a supprim\xE9 le ${d.payment_id ? "remboursement" : "d\xE9caissement"} n\xB0 ${d.piece_no} de ${money(d.montant)} (\xAB ${d.libelle} \xBB)`;
          else q = `a modifi\xE9 le d\xE9caissement n\xB0 ${d.piece_no}${changeText(a)}`;
          break;
        case "fonds_dg_transferts":
          if (ins) {
            q = `a transf\xE9r\xE9 ${money(d.montant)} du Fonds sp\xE9cial DG vers le compte du DG (${MODES_PAIEMENT[d.mode]?.label || d.mode}${d.reference ? ", r\xE9f. " + d.reference : ""})`;
            why = d.observation || "";
          } else if (del) q = `a supprim\xE9 le transfert n\xB0 ${d.numero} de ${money(d.montant)} du Fonds sp\xE9cial DG`;
          else q = `a modifi\xE9 le transfert n\xB0 ${d.numero} du Fonds sp\xE9cial DG${changeText(a)}`;
          break;
        case "pointages":
          if (ins) q = `a point\xE9 ${num(d.nb_seances)} s\xE9ance(s) de ${fmName(d.formateur_id)} pour ${money(d.montant)}${d.module ? ` (${d.module} du ${fdate(d.date)})` : ""}`;
          else if (del) q = `a supprim\xE9 le pointage de ${fmName(d.formateur_id)} du ${fdate(d.date)} (${money(d.montant)})`;
          else if (a.old_data?.statut !== "paye" && a.new_data?.statut === "paye") q = `a pay\xE9 ${money(d.montant)} \xE0 ${fmName(d.formateur_id)} (s\xE9ance du ${fdate(d.date)})`;
          else q = `a modifi\xE9 le pointage de ${fmName(d.formateur_id)}${changeText(a)}`;
          break;
        case "rapports":
          if (ins) q = `a cr\xE9\xE9 le ${d.titre?.replace(/^Rapport/, "rapport") || "rapport"} (${d.numero || ""})${d.statut === "valide" ? " et l'a valid\xE9" : ""}`;
          else if (del) q = `a supprim\xE9 le ${d.titre?.replace(/^Rapport/, "rapport") || "rapport"}`;
          else if (a.old_data?.statut !== "valide" && a.new_data?.statut === "valide") q = `a valid\xE9 le ${d.titre?.replace(/^Rapport/, "rapport")}`;
          else if (a.old_data?.statut === "valide" && a.new_data?.statut !== "valide") q = `a rouvert le ${d.titre?.replace(/^Rapport/, "rapport")}`;
          else q = `a modifi\xE9 le ${d.titre?.replace(/^Rapport/, "rapport") || "rapport"}${changeText(a)}`;
          if (d.ecart && d.especes_comptees != null) why = `\xC9cart de caisse : ${money(d.ecart)}`;
          if (d.observations) why += `${why ? " \xB7 " : ""}Observations : ${d.observations}`;
          break;
        case "students":
          if (ins) q = `a inscrit ${d.sexe === "F" ? "l'\xE9tudiante" : "l'\xE9tudiant"} ${stName(null, d)} en ${R.F[d.filiere_id]?.nom || "fili\xE8re"} (${R.SE[d.session_id]?.nom || ""})`;
          else if (del) q = `a supprim\xE9 le dossier de ${stName(null, d)}`;
          else if (a.old_data?.statut !== a.new_data?.statut) q = `a chang\xE9 le statut de ${stName(null, d)} : ${val("statut", a.old_data.statut)} \u2192 ${val("statut", a.new_data.statut)}`;
          else q = `a modifi\xE9 le dossier de ${stName(null, d)}${changeText(a)}`;
          why = d.observations && !ins ? `Observations : ${d.observations}` : "";
          break;
        case "profiles": {
          const who = `${d.nom_complet || d.email}`;
          if (ins) q = `a cr\xE9\xE9 le compte de ${who} (${ROLES[d.role]?.label || d.role}${d.site_id ? ", " + siteName(d.site_id) : ""})`;
          else if (del) q = `a supprim\xE9 le compte de ${who}`;
          else if (a.actor_id && a.actor_id === a.row_id) q = `a mis \xE0 jour son profil${changeText(a)}`;
          else q = `a modifi\xE9 le compte de ${who}${changeText(a)}`;
          break;
        }
        case "schedules":
          if (ins) q = `a programm\xE9 ${count > 1 ? count + " cours" : "le cours"} \xAB ${d.module} \xBB${count > 1 ? ` \xE0 partir du ${fdate(d.date)}` : ` le ${fdate(d.date)}`} de ${hhmm2(d.heure_debut)} \xE0 ${hhmm2(d.heure_fin)} pour ${fils(d.filiere_ids || [d.filiere_id])}${d.formateur ? ", avec " + d.formateur : ""}`;
          else if (del) q = `a retir\xE9 de l'emploi du temps ${count > 1 ? count + " cours" : "le cours"} \xAB ${d.module} \xBB du ${fdate(d.date)} (${fils(d.filiere_ids || [d.filiere_id])})`;
          else q = `a modifi\xE9 ${count > 1 ? count + " cours" : "le cours"} \xAB ${d.module} \xBB du ${fdate(d.date)}${changeText(a)}`;
          return { q, why, grouped: true };
        case "emargements":
          if (ins) {
            q = `a \xE9marg\xE9 la s\xE9ance \xAB ${d.module} \xBB du ${fdate(d.date)} (${hhmm2(d.heure_debut)}\u2013${hhmm2(d.heure_fin)}, ${fils(d.filiere_ids)}) donn\xE9e par ${fmName(d.formateur_id)}`;
            why = [d.chapitre && `Chapitre : ${d.chapitre}`, d.observation && `Observation : ${d.observation}`].filter(Boolean).join(" \xB7 ");
          } else if (del) q = `a supprim\xE9 l'\xE9margement de la s\xE9ance \xAB ${d.module} \xBB du ${fdate(d.date)}`;
          else q = `a modifi\xE9 l'\xE9margement de la s\xE9ance \xAB ${d.module} \xBB du ${fdate(d.date)}${changeText(a)}`;
          break;
        case "grades": {
          const ev = R.EV[d.evaluation_id];
          if (ins) q = count > 1 ? `a saisi ${count} notes pour \xAB ${ev?.titre || "une \xE9valuation"} \xBB${ev ? ` (${ev.module})` : ""}` : `a saisi la note ${d.note} de ${stName(d.student_id)} pour \xAB ${ev?.titre || "une \xE9valuation"} \xBB`;
          else if (del) q = `a supprim\xE9 ${count > 1 ? count + " notes" : "la note de " + stName(d.student_id)} pour \xAB ${ev?.titre || "une \xE9valuation"} \xBB`;
          else q = count > 1 ? `a modifi\xE9 ${count} notes pour \xAB ${ev?.titre || "une \xE9valuation"} \xBB` : `a modifi\xE9 la note de ${stName(d.student_id)} pour \xAB ${ev?.titre || "une \xE9valuation"} \xBB${changeText(a)}`;
          return { q, why, grouped: true };
        }
        case "evaluations":
          q = `${ins ? "a programm\xE9" : del ? "a supprim\xE9" : "a modifi\xE9"} ${TYPES_EVALUATION[d.type]?.label?.toLowerCase() || "l'\xE9valuation"} \xAB ${d.titre} \xBB (${d.module}, ${fdate(d.date)}, ${R.F[d.filiere_id]?.nom || ""})${ins || del ? "" : changeText(a)}`;
          break;
        case "diplomas":
          q = `${ins ? "a \xE9dit\xE9" : del ? "a annul\xE9" : "a modifi\xE9"} le dipl\xF4me n\xB0 ${d.numero} (${d.type}) de ${stName(d.student_id)}${ins ? `, mention ${d.mention}` : del ? "" : changeText(a)}`;
          break;
        case "formateurs":
          q = `${ins ? "a ajout\xE9 le formateur" : del ? "a supprim\xE9 le formateur" : "a modifi\xE9 la fiche du formateur"} ${d.civilite || ""} ${d.nom} ${d.prenom || ""}${ins || del ? "" : changeText(a)}`;
          break;
        case "cours":
          q = `${ins ? "a ajout\xE9 le cours" : del ? "a supprim\xE9 le cours" : "a modifi\xE9 le cours"} \xAB ${d.intitule} \xBB${ins ? ` (${fils(d.filiere_ids)})` : del ? "" : changeText(a)}`;
          break;
        case "filieres":
          q = `${ins ? "a cr\xE9\xE9 la fili\xE8re" : del ? "a supprim\xE9 la fili\xE8re" : "a modifi\xE9 la fili\xE8re"} \xAB ${d.nom} \xBB${ins || del ? "" : changeText(a)}`;
          break;
        case "secteurs":
          q = `${ins ? "a cr\xE9\xE9 le secteur" : del ? "a supprim\xE9 le secteur" : "a modifi\xE9 le secteur"} \xAB ${d.nom} \xBB${ins || del ? "" : changeText(a)}`;
          break;
        case "sessions":
          q = `${ins ? "a cr\xE9\xE9 la session" : del ? "a supprim\xE9 la session" : "a modifi\xE9 la session"} \xAB ${d.nom} \xBB${ins || del ? "" : changeText(a)}`;
          break;
        case "sites":
          q = `${ins ? "a ouvert le site" : del ? "a supprim\xE9 le site" : "a modifi\xE9 le site"} \xAB ${d.nom} \xBB (${d.ville})${ins || del ? "" : changeText(a)}`;
          break;
        case "settings":
          q = `a modifi\xE9 les param\xE8tres de l'institut${changeText(a)}`;
          break;
        case "jours_feries":
          q = `${ins ? "a ajout\xE9" : del ? "a supprim\xE9" : "a modifi\xE9"} la journ\xE9e \xAB ${d.libelle} \xBB du ${fdate(d.date)} (${d.type === "ferie" ? "jour f\xE9ri\xE9" : d.type})`;
          break;
        case "clotures":
          if (ins) {
            q = `a cl\xF4tur\xE9 la caisse du ${fdate(d.date)} : ${money(d.especes_comptees)} compt\xE9s pour ${money(d.especes_attendues)} attendus${d.ecart ? `, \xE9cart de ${money(d.ecart)}` : ", sans \xE9cart"}`;
            why = d.observation ? `Observation : ${d.observation}` : "";
          } else if (a.old_data?.statut !== a.new_data?.statut && d.statut === "validee") q = `a valid\xE9 la cl\xF4ture de caisse du ${fdate(d.date)}${d.ecart ? ` (\xE9cart de ${money(d.ecart)})` : ""}`;
          else if (a.old_data?.statut !== a.new_data?.statut && d.statut === "rejetee") {
            q = `a rejet\xE9 la cl\xF4ture de caisse du ${fdate(d.date)}`;
            why = d.motif_rejet ? `Motif : ${d.motif_rejet}` : "";
          } else if (del) q = `a supprim\xE9 la cl\xF4ture de caisse du ${fdate(d.date)}`;
          else q = `a corrig\xE9 la cl\xF4ture de caisse du ${fdate(d.date)}${changeText(a)}`;
          break;
        case "demandes_decaissement":
          if (ins) {
            q = `a demand\xE9 la validation d'un d\xE9caissement de ${money(d.montant)} pour \xAB ${d.libelle} \xBB`;
            why = [d.beneficiaire && `B\xE9n\xE9ficiaire : ${d.beneficiaire}`, d.motif && `Motif : ${d.motif}`].filter(Boolean).join(" \xB7 ");
          } else if (d.statut === "approuvee" && a.old_data?.statut !== "approuvee") q = `a approuv\xE9 le d\xE9caissement ${d.numero || ""} de ${money(d.montant)} (\xAB ${d.libelle} \xBB)`;
          else if (d.statut === "rejetee" && a.old_data?.statut !== "rejetee") {
            q = `a rejet\xE9 la demande de d\xE9caissement ${d.numero || ""} de ${money(d.montant)} (\xAB ${d.libelle} \xBB)`;
            why = d.decision_motif ? `Motif : ${d.decision_motif}` : "";
          } else if (d.statut === "annulee") q = `a annul\xE9 sa demande de d\xE9caissement ${d.numero || ""}`;
          else q = `a modifi\xE9 la demande de d\xE9caissement ${d.numero || ""}${changeText(a)}`;
          break;
        case "budgets":
          q = `${ins ? "a fix\xE9" : del ? "a supprim\xE9" : "a modifi\xE9"} le budget \xAB ${CATEGORIES_DEPENSE[d.categorie]?.label || d.categorie} \xBB de ${d.mois} \xE0 ${money(d.montant)}${!ins && !del ? ` (au lieu de ${money(a.old_data?.montant)})` : ""}`;
          break;
        case "relances":
          q = `a relanc\xE9 ${stName(d.student_id)} par ${d.canal} pour un impay\xE9 de ${money(d.montant_du)}`;
          break;
        case "rapprochements":
          q = ins ? `a import\xE9 la transaction ${d.operateur === "airtel_money" ? "Airtel Money" : "MTN MoMo"} ${d.transaction_id} de ${money(d.montant)} (${d.statut === "rapproche" ? "rapproch\xE9e" : "\xE0 traiter"})` : `a mis \xE0 jour le rapprochement de la transaction ${d.transaction_id}${changeText(a)}`;
          break;
        case "presence_sessions":
          q = ins ? `a ouvert la prise de pr\xE9sence par QR code pour \xAB ${d.module || "s\xE9ance"} \xBB (${fils(d.filiere_ids)})` : `a ferm\xE9 ou modifi\xE9 la prise de pr\xE9sence \xAB ${d.module || ""} \xBB`;
          break;
        case "alertes":
          if (ins) {
            q = `a diffus\xE9 ${d.type === "reunion" ? "une convocation de r\xE9union" : "une alerte"} \xAB ${d.titre} \xBB pour le ${new Date(d.date_reunion).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" })}${d.lieu ? " (" + d.lieu + ")" : ""} \xE0 ${d.site_ids ? d.site_ids.map(siteName).join(", ") : "tout le personnel"}`;
            why = d.message || "";
          } else if (d.annulee && !a.old_data?.annulee) q = `a annul\xE9 la r\xE9union \xAB ${d.titre} \xBB`;
          else q = `a modifi\xE9 l'alerte \xAB ${d.titre} \xBB${changeText(a)}`;
          break;
        default:
          q = `${OPS[op][0].toLowerCase()} dans ${t}`;
      }
      return { q: q + many, why };
    }
    const isRefundEcho = (a) => a.table_name === "payments" && a.operation === "UPDATE" && changes(a).length === 0;
    function grouped(list2) {
      const out = [];
      for (const a of list2) {
        const last = out[out.length - 1];
        const key = ["schedules", "grades"].includes(a.table_name) ? `${a.actor_id}|${a.table_name}|${a.operation}|${(a.new_data || a.old_data || {}).module || (a.new_data || a.old_data || {}).evaluation_id || ""}` : null;
        if (key && last && last._key === key && Math.abs(new Date(last.created_at) - new Date(a.created_at)) < 12e4) {
          last._count++;
          last._items.push(a);
          continue;
        }
        out.push({ ...a, _key: key, _count: 1, _items: [a] });
      }
      return out;
    }
    function whenText(ts) {
      const d = new Date(ts);
      return `${cap(DAYS[d.getDay()])} ${d.getDate()} ${cap(MONTHS[d.getMonth()])} ${d.getFullYear()} \xE0 ${d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;
    }
    const sentence = (a, r) => `${whenText(a.created_at)}, ${actor(a)} ${r.q}${where(a.site_id)}.${r.why ? " " + r.why + "." : ""}`;
    async function load3() {
      const [from, to] = state.range;
      const end = new Date(parseDate(to));
      end.setDate(end.getDate() + 1);
      try {
        logs = await store.auditRange(new Date(parseDate(from)).toISOString(), end.toISOString());
      } catch (e) {
        logs = [];
        toast("Journal indisponible : " + e.message, "error", 6e3);
      }
    }
    function filtered() {
      const q = normalize(state.q);
      return grouped(logs.filter((a) => !isRefundEcho(a) && (!state.actor || a.actor_id === state.actor || !a.actor_id && state.actor === "systeme") && (!state.site || a.site_id === state.site) && (!state.cat || catOf(a.table_name) === state.cat) && (!state.op || a.operation === state.op))).map((a) => ({ a, r: describe(a, a._count) })).filter((x) => !q || normalize(sentence(x.a, x.r)).includes(q));
    }
    function draw() {
      const rows = filtered();
      const actors = [...new Map(logs.map((a) => [a.actor_id || "systeme", a.actor_name || "Syst\xE8me"])).entries()].sort((x, y) => x[1].localeCompare(y[1]));
      const byDay = {};
      rows.forEach((x) => {
        var _a;
        return (byDay[_a = x.a.created_at.slice(0, 10)] || (byDay[_a] = [])).push(x);
      });
      const finOps = logs.filter((a) => CATS.finances.tables.includes(a.table_name) && a.operation !== "LOGIN").length;
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow"><i class="fa-solid fa-lock"></i> R\xE9serv\xE9 au Super Administrateur \xB7 journal infalsifiable</p><h1>Audit</h1></div>
        <div class="page-actions"><span id="drp"></span>
          <button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button>
          <button class="btn btn-ghost" id="print"><i class="fa-solid fa-print"></i> Imprimer</button></div></div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${kpi6("Actions enregistr\xE9es", num(logs.length), "fa-list-check", "primary", "sur la p\xE9riode")}
        ${kpi6("Utilisateurs actifs", num(actors.filter(([id]) => id !== "systeme").length), "fa-users", "info", `${logs.filter((a) => a.operation === "LOGIN").length} connexion(s)`)}
        ${kpi6("Op\xE9rations financi\xE8res", num(finOps), "fa-sack-dollar", "success", "encaissements, d\xE9caissements\u2026")}
        ${kpi6("Suppressions", num(logs.filter((a) => a.operation === "DELETE").length), "fa-trash-can", "danger", "\xE0 surveiller")}
      </div>
      <div class="card solid">
        <div class="filters mb-2">
          <div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Rechercher : nom, montant, re\xE7u, motif\u2026" value="${esc(state.q)}" aria-label="Rechercher"></div>
          <select class="select" id="f-actor" aria-label="Utilisateur"><option value="">Tous les utilisateurs</option>${actors.map(([id, n]) => `<option value="${esc(id)}" ${state.actor === id ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>
          <select class="select" id="f-site" aria-label="Site"><option value="">Tous les sites</option>${sites.map((s) => `<option value="${s.id}" ${state.site === s.id ? "selected" : ""}>${esc(s.nom)}</option>`).join("")}</select>
          <select class="select" id="f-cat" aria-label="Domaine"><option value="">Tous les domaines</option>${Object.entries(CATS).map(([k2, c]) => `<option value="${k2}" ${state.cat === k2 ? "selected" : ""}>${c.label}</option>`).join("")}</select>
          <select class="select" id="f-op" aria-label="Op\xE9ration"><option value="">Toutes les op\xE9rations</option>${Object.entries(OPS).map(([k2, o]) => `<option value="${k2}" ${state.op === k2 ? "selected" : ""}>${o[0]}</option>`).join("")}</select>
        </div>
        ${rows.length ? Object.entries(byDay).map(([day, list2]) => `
          <div class="audit-day"><div class="audit-day-head">${cap(DAYS[parseDate(day).getDay()])} ${fdate(day, { day: "numeric", month: "long", year: "numeric" })} <span class="tag">${list2.length}</span></div>
          ${list2.map(({ a, r }, i) => {
        const c = CATS[catOf(a.table_name)], o = OPS[a.operation];
        const ch = changes(a);
        return `<details class="audit-item"><summary>
              <span class="kpi-icon tone-${o[2]}" title="${o[0]}"><i class="fa-solid ${a.table_name === "auth" ? "fa-right-to-bracket" : c.icon}"></i></span>
              <span class="grow"><span class="audit-text">${esc(sentence(a, r))}</span>
                <span class="audit-meta"><b>${new Date(a.created_at).toLocaleTimeString("fr-FR")}</b> \xB7 ${badgeLite(o[0], o[2])} ${badgeLite(c.label, c.tone)}${a.site_id ? ` \xB7 <i class="fa-solid fa-location-dot"></i> ${esc(siteName(a.site_id))}` : ""}${a.user_agent ? ` \xB7 <i class="fa-solid fa-display"></i> ${esc(device(a.user_agent))}` : ""}${a.ip ? ` \xB7 IP ${esc(a.ip)}` : ""}</span></span>
              <i class="fa-solid fa-chevron-down muted audit-chev"></i></summary>
              <div class="audit-detail">
                ${ch.length ? `<table class="table"><thead><tr><th>\xC9l\xE9ment</th><th>Avant</th><th>Apr\xE8s</th></tr></thead><tbody>${ch.map(([l, b, c2]) => `<tr><td>${esc(cap(l))}</td><td class="c-danger">${esc(b)}</td><td class="c-success">${esc(c2)}</td></tr>`).join("")}</tbody></table>` : ""}
                ${a._count > 1 ? `<p class="small muted">${a._count} actions regroup\xE9es (${new Date(a._items[a._items.length - 1].created_at).toLocaleTimeString("fr-FR")} \u2192 ${new Date(a._items[0].created_at).toLocaleTimeString("fr-FR")}).</p>` : ""}
                <p class="tiny muted">R\xE9f. journal n\xB0 ${esc(String(a.id))} \xB7 table ${esc(a.table_name)} \xB7 enregistrement ${esc(a.row_id || "\u2014")}${a.user_agent ? ` \xB7 ${esc(a.user_agent)}` : ""}</p>
              </div></details>`;
      }).join("")}</div>`).join("") : empty("Aucune activit\xE9 pour ces crit\xE8res", "fa-user-shield")}
      </div>`;
      dateRangePicker(el.querySelector("#drp"), state.range, async (r) => {
        state.range = r;
        await load3();
        draw();
      });
      el.querySelector("#q").addEventListener("input", (e) => {
        state.q = e.target.value;
        draw();
        const i = el.querySelector("#q");
        i.focus();
        i.setSelectionRange(state.q.length, state.q.length);
      });
      [["#f-actor", "actor"], ["#f-site", "site"], ["#f-cat", "cat"], ["#f-op", "op"]].forEach(([s, k2]) => {
        el.querySelector(s).onchange = (e) => {
          state[k2] = e.target.value;
          draw();
        };
      });
      el.querySelector("#csv").onclick = () => downloadCSV(`audit-${state.range[0]}_${state.range[1]}.csv`, rows, [
        { label: "Date et heure", value: (x) => new Date(x.a.created_at).toLocaleString("fr-FR") },
        { label: "Utilisateur", value: (x) => x.a.actor_name || "Syst\xE8me" },
        { label: "Fonction / r\xF4le", value: (x) => x.a.actor_fonction || ROLES[x.a.actor_role]?.label || "" },
        { label: "Op\xE9ration", value: (x) => OPS[x.a.operation][0] },
        { label: "Domaine", value: (x) => CATS[catOf(x.a.table_name)].label },
        { label: "Site", value: (x) => siteName(x.a.site_id) },
        { label: "Description", value: (x) => sentence(x.a, x.r) },
        { label: "Appareil", value: (x) => device(x.a.user_agent) },
        { label: "IP", value: (x) => x.a.ip || "" }
      ]);
      el.querySelector("#print").onclick = async () => {
        const settings = await store.settings();
        const body = `<p style="text-align:center;font-weight:700">Du ${fdate(state.range[0], { day: "2-digit", month: "long", year: "numeric" })} au ${fdate(state.range[1], { day: "2-digit", month: "long", year: "numeric" })} \xB7 ${rows.length} entr\xE9e(s)</p>
        <table class="doc-grid"><thead><tr><th style="width:26mm">Date</th><th>Activit\xE9</th><th style="width:26mm">Appareil</th></tr></thead><tbody>
        ${rows.map(({ a, r }) => `<tr><td class="nowrap">${new Date(a.created_at).toLocaleString("fr-FR")}</td><td>${esc(sentence(a, r))}</td><td>${esc(device(a.user_agent))}</td></tr>`).join("")}</tbody></table>`;
        printHTML(officialPage({ settings, sites, title: "JOURNAL D'AUDIT", body }), { title: "Journal d'audit" });
      };
    }
    await load3();
    draw();
  }
  function kpi6(label, value, icon, tone, foot) {
    return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
  }
  var CATS, catOf, OPS, money, hhmm2, cap, isFem, FIELD_LABELS, SKIP, badgeLite;
  var init_audit = __esm({
    "public/js/pages/audit.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_docs();
      init_daterange();
      init_auth();
      init_catalog();
      CATS = {
        finances: { label: "Finances", icon: "fa-sack-dollar", tone: "success", tables: ["payments", "expenses", "fonds_dg_transferts", "pointages", "rapports", "clotures", "demandes_decaissement", "budgets", "relances", "rapprochements"] },
        inscriptions: { label: "Inscriptions", icon: "fa-user-graduate", tone: "primary", tables: ["students", "diplomas"] },
        scolarite: { label: "Scolarit\xE9", icon: "fa-book-open", tone: "info", tables: ["schedules", "emargements", "evaluations", "grades", "cours", "formateurs", "filieres", "secteurs", "sessions", "jours_feries", "presence_sessions"] },
        communication: { label: "Alertes & r\xE9unions", icon: "fa-bullhorn", tone: "accent", tables: ["alertes"] },
        securite: { label: "Comptes & s\xE9curit\xE9", icon: "fa-user-shield", tone: "danger", tables: ["profiles", "auth"] },
        parametres: { label: "Param\xE8tres", icon: "fa-gear", tone: "violet", tables: ["settings", "sites"] }
      };
      catOf = (t) => Object.entries(CATS).find(([, c]) => c.tables.includes(t))?.[0] || "parametres";
      OPS = { INSERT: ["Cr\xE9ation", "fa-circle-plus", "success"], UPDATE: ["Modification", "fa-pen", "primary"], DELETE: ["Suppression", "fa-trash-can", "danger"], LOGIN: ["Connexion", "fa-right-to-bracket", "accent"] };
      money = (v) => `${num(v)} FCFA`;
      hhmm2 = (t) => String(t || "").slice(0, 5).replace(":", "h");
      cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
      isFem = (a) => /(ière|rice|esse|ienne|euse)$/i.test((a.actor_fonction || "").trim());
      FIELD_LABELS = {
        montant: "montant",
        mode: "mode de paiement",
        date_paiement: "date",
        date_depense: "date",
        libelle: "libell\xE9",
        beneficiaire: "b\xE9n\xE9ficiaire",
        categorie: "cat\xE9gorie",
        type: "type",
        mois_index: "mois",
        reference: "r\xE9f\xE9rence",
        motif: "motif",
        statut: "statut",
        nom: "nom",
        prenom: "pr\xE9nom",
        telephone: "t\xE9l\xE9phone",
        email: "email",
        adresse: "adresse",
        filiere_id: "fili\xE8re",
        session_id: "session",
        site_id: "site",
        duree_mois: "dur\xE9e",
        role: "r\xF4le",
        actif: "compte actif",
        permissions: "autorisations",
        fonction: "fonction",
        note: "note",
        heure_debut: "heure de d\xE9but",
        heure_fin: "heure de fin",
        module: "cours",
        formateur_id: "formateur",
        salle: "salle",
        date: "date",
        nb_seances: "s\xE9ances",
        taux: "taux",
        taux_seance: "taux de s\xE9ance",
        taux_fonds_dg: "taux du Fonds DG",
        delai_remboursement_h: "d\xE9lai de remboursement",
        observation: "observation",
        observations: "observations",
        chapitre: "chapitre",
        points_abordes: "points abord\xE9s",
        intitule: "intitul\xE9",
        frais_inscription: "frais d'inscription",
        mensualite: "mensualit\xE9",
        username: "nom d'utilisateur",
        avatar: "avatar",
        photo: "photo",
        date_naissance: "date de naissance",
        tuteur_nom: "tuteur",
        tuteur_telephone: "t\xE9l\xE9phone du tuteur",
        agrement: "agr\xE9ment",
        telephones: "t\xE9l\xE9phones",
        compte_dg: "compte du DG",
        date_transfert: "date du transfert",
        especes_comptees: "esp\xE8ces compt\xE9es"
      };
      SKIP = /* @__PURE__ */ new Set(["id", "created_at", "updated_at", "jour", "filiere_ids", "donnees", "redige_par_id", "montant_rembourse", "taux_dg", "nom_complet", "calendrier", "filiere_id"]);
      badgeLite = (l, tone) => `<span class="badge tone-${tone} plain" style="padding:.05rem .45rem;font-size:.68rem">${esc(l)}</span>`;
    }
  });

  // public/js/pages/utilisateurs.js
  var utilisateurs_exports = {};
  __export(utilisateurs_exports, {
    changeOwnPassword: () => changeOwnPassword,
    render: () => render17
  });
  async function render17({ el, app: app2 }) {
    const state = { q: "", role: "" };
    const sites = await store.all("sites");
    const siteName = (id) => sites.find((s) => s.id === id)?.nom || "\u2014";
    async function draw() {
      const [all, activity] = await store.many("profiles", "activity");
      let users = app2.site ? all.filter((u) => u.site_id === app2.site || u.role === "super_admin") : all;
      if (state.role) users = users.filter((u) => u.role === state.role);
      if (state.q) {
        const q = normalize(state.q);
        users = users.filter((u) => normalize(`${u.nom_complet} ${u.username || ""} ${u.email} ${u.fonction}`).includes(q));
      }
      const order = { super_admin: 0, admin: 1, standard: 2 };
      users.sort((a, b) => order[a.role] - order[b.role] || a.nom_complet.localeCompare(b.nom_complet));
      const lastSeen = (id) => activity.filter((a) => a.user_id === id && a.action === "connexion").sort((a, b) => b.created_at.localeCompare(a.created_at))[0]?.created_at;
      const counts = (r) => all.filter((u) => u.role === r).length;
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Comptes, r\xF4les et autorisations</p><h1>Utilisateurs</h1></div>
        <div class="page-actions">${can("utilisateurs", "c") ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-user-plus"></i> Nouvel utilisateur</button>' : ""}</div></div>
      <div class="grid grid-3" style="margin-bottom:1.25rem">${Object.entries(ROLES).map(([k2, r]) => `
        <button class="card kpi" data-role="${k2}" style="text-align:left;cursor:pointer;${state.role === k2 ? "outline:2px solid var(--primary)" : ""}"><div class="kpi-top"><span class="kpi-label">${r.label}</span><span class="kpi-icon tone-${r.tone}"><i class="fa-solid ${r.icon}"></i></span></div>
        <div class="kpi-value">${counts(k2)}</div><div class="kpi-foot">${esc(r.desc)}</div></button>`).join("")}</div>
      <div class="card solid">
        <div class="filters mb-2"><div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Nom, email, fonction\u2026" value="${esc(state.q)}"></div>
          <select class="select" id="f-role"><option value="">Tous les r\xF4les</option>${Object.entries(ROLES).map(([k2, r]) => `<option value="${k2}" ${state.role === k2 ? "selected" : ""}>${r.label}</option>`).join("")}</select></div>
        ${users.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Utilisateur</th><th>R\xF4le</th><th>Site</th><th>Acc\xE8s</th><th>Derni\xE8re connexion</th><th>Statut</th><th></th></tr></thead><tbody>
          ${users.map((u) => {
        const r = ROLES[u.role];
        const manage = canManageUser(u) && u.id !== me().id;
        return `<tr>
            <td class="cell-main"><div class="person">${avatar(displayName(u), userPic(u))}<span><b>${esc(displayName(u))} ${u.id === me().id ? '<span class="tag">vous</span>' : ""}</b><span>${u.username ? "@" + esc(u.username) + " \xB7 " : ""}${esc(u.email)}${u.fonction ? " \xB7 " + esc(u.fonction) : ""}</span></span></div></td>
            <td data-label="R\xF4le">${badge(r.label, r.tone)}</td>
            <td data-label="Site" class="nowrap">${u.role === "super_admin" ? '<span class="muted">Tous les sites</span>' : esc(siteName(u.site_id))}</td>
            <td data-label="Acc\xE8s" class="small">${u.role === "standard" ? permSummary(u.permissions) : u.role === "admin" ? "Tous modules (son site)" : "Acc\xE8s total"}</td>
            <td data-label="Connexion" class="small muted">${lastSeen(u.id) ? ago(lastSeen(u.id)) : "\u2014"}</td>
            <td data-label="Statut">${u.actif !== false ? badge("Actif", "success") : badge("D\xE9sactiv\xE9", "danger")}</td>
            <td><div class="actions">${manage && can("utilisateurs", "u") ? `<button class="icon-btn sm" data-edit="${u.id}" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button><button class="icon-btn sm" data-pw="${u.id}" title="R\xE9initialiser le mot de passe" aria-label="Mot de passe"><i class="fa-solid fa-key"></i></button>` : ""}
              ${manage && can("utilisateurs", "d") ? `<button class="icon-btn sm" data-del="${u.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}</div></td></tr>`;
      }).join("")}
        </tbody></table></div>` : empty("Aucun utilisateur")}
      </div>`;
      el.querySelector("#q").addEventListener("input", (e) => {
        state.q = e.target.value;
        draw().then(() => {
          const i = el.querySelector("#q");
          i.focus();
          i.setSelectionRange(state.q.length, state.q.length);
        });
      });
      el.querySelector("#f-role").onchange = (e) => {
        state.role = e.target.value;
        draw();
      };
      el.querySelector("#add")?.addEventListener("click", () => userForm());
      el.querySelectorAll("[data-role]").forEach((b) => b.onclick = () => {
        state.role = state.role === b.dataset.role ? "" : b.dataset.role;
        draw();
      });
      el.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => userForm(all.find((u) => u.id === b.dataset.edit)));
      el.querySelectorAll("[data-pw]").forEach((b) => b.onclick = () => resetPassword(all.find((u) => u.id === b.dataset.pw)));
      el.querySelectorAll("[data-del]").forEach((b) => b.onclick = async () => {
        const u = all.find((x) => x.id === b.dataset.del);
        if (await confirmDialog({ title: "Supprimer ce compte ?", message: `<b>${esc(u.nom_complet)}</b> (${esc(u.email)}) ne pourra plus se connecter.<br>Astuce : vous pouvez aussi simplement le d\xE9sactiver.`, confirmLabel: "Supprimer" })) {
          try {
            await store.deleteUser(u.id);
            store.log("suppression", "profiles", u.nom_complet, u.site_id).catch(() => {
            });
            toast("Compte supprim\xE9");
            draw();
          } catch (e) {
            toast(e.message, "error");
          }
        }
      });
    }
    function permSummary(p = {}) {
      const mods = MODULES.filter((m) => p?.[m.key]);
      return mods.length ? mods.map((m) => `<span class="tag" title="${[...p[m.key]].map((a) => ACTIONS[a]).join(", ")}" style="margin:.1rem">${esc(m.label.split(" ")[0])} \xB7 ${esc(p[m.key].toUpperCase())}</span>`).join("") : '<span class="muted">Aucun</span>';
    }
    function userForm(u) {
      const isNew = !u;
      const self = me();
      const roles = assignableRoles();
      u = u || { role: "standard", site_id: app2.site || self.site_id || sites[0]?.id, actif: true, permissions: { ...DEFAULT_STANDARD_PERMS } };
      const siteList = isSuper() ? sites : sites.filter((s) => s.id === self.site_id);
      const grantable = (mod, a) => can(mod, a);
      formModal({
        title: isNew ? '<i class="fa-solid fa-user-plus c-primary"></i> Nouvel utilisateur' : `Modifier \u2014 ${esc(u.nom_complet)}`,
        size: "lg",
        submitLabel: isNew ? "Cr\xE9er le compte" : "Enregistrer",
        body: `<div class="stack"><div class="form-section"><h4>Informations</h4><div class="form-grid">
        <div class="field"><label>Nom complet *</label><input class="input" name="nom_complet" required value="${esc(u.nom_complet || "")}"></div>
        <div class="field"><label>Fonction</label><input class="input" name="fonction" value="${esc(u.fonction || "")}" placeholder="Secr\xE9taire, caissier, chef de centre\u2026" list="fonctions"><datalist id="fonctions">${["Directeur G\xE9n\xE9ral", "Chef de centre", "Superviseur", "Secr\xE9taire", "Caissier(\xE8re)", "Comptable", "Responsable p\xE9dagogique", "Agent d'accueil"].map((f) => `<option value="${f}">`).join("")}</datalist></div>
        <div class="field"><label>Email (identifiant) *</label><input class="input" type="email" name="email" required value="${esc(u.email || "")}" ${isNew ? "" : "readonly"}></div>
        <div class="field"><label>T\xE9l\xE9phone</label><input class="input" type="tel" name="telephone" value="${esc(u.telephone || "")}"></div>
        ${isNew ? '<div class="field"><label>Mot de passe initial *</label><input class="input" type="text" name="password" required minlength="8" autocomplete="new-password" placeholder="8 caract\xE8res minimum"></div>' : ""}
        <div class="field ${isNew ? "" : "full"} flex"><label class="switch"><input type="checkbox" name="actif" ${u.actif !== false ? "checked" : ""}><span></span></label><span class="small bold">Compte actif</span></div>
      </div></div>
      <div class="form-section"><h4>R\xF4le & site</h4><div class="form-grid">
        <div class="field full"><div class="grid grid-3" style="gap:.6rem">${Object.entries(ROLES).filter(([k2]) => roles.includes(k2) || k2 === u.role).map(([k2, r]) => `
          <label class="list-item" style="cursor:pointer;align-items:flex-start"><input type="radio" name="role" value="${k2}" ${u.role === k2 ? "checked" : ""} ${roles.includes(k2) ? "" : "disabled"} style="accent-color:var(--primary);margin-top:.25rem">
          <span class="grow"><b><i class="fa-solid ${r.icon}"></i> ${r.label}</b><span>${esc(r.desc)}</span></span></label>`).join("")}</div></div>
        <div class="field" id="site-field"><label>Site d'affectation *</label><select class="select" name="site_id" ${siteList.length === 1 ? "disabled" : ""}>${options(siteList, u.site_id, { label: (s) => `${s.nom} \u2014 ${s.ville}` })}</select></div>
      </div></div>
      <div class="form-section" id="perm-section"><h4>Autorisations (r\xF4le Standard)</h4>
        <p class="small muted mb-2">Cochez ce que ce membre du personnel peut faire. Il n'aura acc\xE8s qu'aux donn\xE9es de son site.</p>
        <div class="table-wrap"><table class="table"><thead><tr><th>Module</th>${Object.values(ACTIONS).map((a) => `<th class="text-center">${a}</th>`).join("")}</tr></thead><tbody>
        ${MODULES.map((m) => `<tr><td><b class="small">${esc(m.label)}</b><div class="tiny muted">${esc(m.group)}</div></td>${Object.keys(ACTIONS).map((a) => m.actions.includes(a) ? `<td class="text-center"><input type="checkbox" data-perm="${m.key}" data-act="${a}" ${(u.permissions?.[m.key] || "").includes(a) ? "checked" : ""} ${grantable(m.key, a) ? "" : 'disabled title="Vous ne disposez pas de ce droit"'} style="width:1.1rem;height:1.1rem;accent-color:var(--primary)" aria-label="${esc(m.label)} \u2014 ${ACTIONS[a]}"></td>` : '<td class="text-center muted">\u2014</td>').join("")}</tr>`).join("")}
        </tbody></table></div>
        <div class="flex mt-1"><button type="button" class="btn btn-sm btn-ghost" id="p-read">Lecture seule partout</button><button type="button" class="btn btn-sm btn-ghost" id="p-none">Tout d\xE9cocher</button></div>
      </div></div>`,
        onMount(form2) {
          const sync = () => {
            const role = form2.querySelector("[name=role]:checked")?.value;
            form2.querySelector("#perm-section").classList.toggle("hidden", role !== "standard");
            form2.querySelector("#site-field").classList.toggle("hidden", role === "super_admin");
          };
          form2.querySelectorAll("[name=role]").forEach((r) => r.onchange = sync);
          sync();
          form2.addEventListener("change", (e) => {
            const c = e.target;
            if (c.dataset.perm && c.checked && c.dataset.act !== "r") {
              const r = form2.querySelector(`[data-perm="${c.dataset.perm}"][data-act="r"]`);
              if (r && !r.disabled) r.checked = true;
            }
          });
          form2.querySelector("#p-read").onclick = () => form2.querySelectorAll("[data-perm]").forEach((c) => {
            if (!c.disabled) c.checked = c.dataset.act === "r";
          });
          form2.querySelector("#p-none").onclick = () => form2.querySelectorAll("[data-perm]").forEach((c) => {
            if (!c.disabled) c.checked = false;
          });
        },
        async onSubmit(form2) {
          const v = formData(form2);
          v.role = form2.querySelector("[name=role]:checked")?.value || u.role;
          if (!roles.includes(v.role) && v.role !== u.role) throw new Error("R\xF4le non autoris\xE9");
          v.site_id = v.role === "super_admin" ? null : siteList.length === 1 ? siteList[0].id : form2.site_id.value;
          if (v.role !== "super_admin" && !v.site_id) throw new Error("Choisissez un site d'affectation.");
          const perms = {};
          form2.querySelectorAll("[data-perm]:checked").forEach((c) => {
            perms[c.dataset.perm] = (perms[c.dataset.perm] || "") + c.dataset.act;
          });
          if (!isNew) {
            for (const [k2, acts] of Object.entries(u.permissions || {})) for (const a of acts) if (!can(k2, a) && !(perms[k2] || "").includes(a)) perms[k2] = (perms[k2] || "") + a;
          }
          v.permissions = v.role === "standard" ? perms : {};
          if (isNew || v.nom_complet !== u.nom_complet) {
            const parts = v.nom_complet.trim().split(/\s+/);
            v.prenom = parts.shift() || null;
            v.nom = parts.join(" ") || null;
          }
          if (isNew) {
            v.email = v.email.toLowerCase();
            await store.createUser(v);
            toast("Compte cr\xE9\xE9 \u2014 communiquez l'identifiant et le mot de passe \xE0 l'utilisateur", "success", 5e3);
          } else {
            delete v.email;
            delete v.password;
            await store.update("profiles", u.id, v, `Utilisateur ${v.nom_complet}`);
            toast("Utilisateur mis \xE0 jour");
          }
          draw();
        }
      });
    }
    function resetPassword(u) {
      formModal({
        title: `<i class="fa-solid fa-key"></i> Nouveau mot de passe \u2014 ${esc(u.nom_complet)}`,
        size: "sm",
        submitLabel: "R\xE9initialiser",
        body: `<div class="field"><label>Nouveau mot de passe *</label><input class="input" type="text" name="password" required minlength="8" autocomplete="new-password"></div>`,
        async onSubmit(form2) {
          await store.setPassword(u.id, form2.password.value);
          toast("Mot de passe r\xE9initialis\xE9");
        }
      });
    }
    await draw();
  }
  function changeOwnPassword() {
    formModal({
      title: '<i class="fa-solid fa-key"></i> Changer mon mot de passe',
      size: "sm",
      submitLabel: "Mettre \xE0 jour",
      body: `<div class="stack"><div class="field"><label>Nouveau mot de passe *</label><input class="input" type="password" name="p1" required minlength="8" autocomplete="new-password"></div>
      <div class="field"><label>Confirmer *</label><input class="input" type="password" name="p2" required minlength="8" autocomplete="new-password"></div></div>`,
      async onSubmit(form2) {
        if (form2.p1.value !== form2.p2.value) throw new Error("Les mots de passe ne correspondent pas.");
        await store.updateOwnPassword(form2.p1.value);
        toast("Mot de passe modifi\xE9");
      }
    });
  }
  var init_utilisateurs = __esm({
    "public/js/pages/utilisateurs.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_avatars();
    }
  });

  // public/js/pages/diplomes.js
  var diplomes_exports = {};
  __export(diplomes_exports, {
    render: () => render18
  });
  async function render18({ el, app: app2 }) {
    let tab = "eligibles", q = "";
    let D;
    const load3 = async () => {
      const [sites, secteurs, filieres, sessions, students, payments, evaluations, grades, diplomas, settings] = await Promise.all([...["sites", "secteurs", "filieres", "sessions", "students", "payments", "evaluations", "grades", "diplomas"].map((t) => store.all(t)), store.settings()]);
      D = { sites, filieres, sessions, students: app2.bySite(students), st: byId(students), payments, ev: byId(evaluations), grades, diplomas: app2.bySite(diplomas), allDiplomas: diplomas, settings, ctx: makeCtx({ sites, secteurs, filieres, sessions }) };
    };
    await load3();
    function eligibles() {
      const has = new Set(D.allDiplomas.map((d) => d.student_id));
      return D.students.filter((s) => !has.has(s.id) && ["actif", "diplome"].includes(s.statut)).map((s) => {
        const ses = D.ctx.sessions[s.session_id];
        const elapsed = monthsBetween(ses?.date_debut || s.date_inscription, /* @__PURE__ */ new Date());
        return { s, elapsed, finished: elapsed >= s.duree_mois, avg: studentAverage(s.id, D.grades, D.ev), bal: studentBalance(s, D.payments, D.ctx) };
      }).filter((x) => x.elapsed >= x.s.duree_mois - 1).sort((a, b) => (b.avg?.moyenne ?? 0) - (a.avg?.moyenne ?? 0));
    }
    function draw() {
      const el2 = eligibles();
      const ql = normalize(q);
      const delivered = D.diplomas.map((d) => ({ d, s: D.st[d.student_id] })).filter((x) => x.s && (!ql || normalize(`${fullName(x.s)} ${x.s.matricule} ${x.d.numero}`).includes(ql))).sort((a, b) => b.d.date_delivrance.localeCompare(a.d.date_delivrance));
      const elig = el2.filter((x) => !ql || normalize(`${fullName(x.s)} ${x.s.matricule}`).includes(ql));
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">CQP (6 mois) \xB7 DQP (10 mois)</p><h1>Dipl\xF4mes</h1></div>
        <div class="page-actions"><div class="search" style="min-width:15rem"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Nom, matricule, n\xB0 dipl\xF4me\u2026" value="${esc(q)}"></div>
        <button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button></div></div>
      <div class="hero" style="--hero-img:url('${new URL("assets/img/ceremonie-1.jpg", location.href).href}');margin-bottom:1.25rem;min-height:9rem">
        <span class="tag"><i class="fa-solid fa-graduation-cap"></i> C\xE9r\xE9monie de remise des dipl\xF4mes</span>
        <h2>${num(D.diplomas.length)} dipl\xF4mes d\xE9livr\xE9s \xB7 ${num(el2.filter((x) => x.finished).length)} \xE9tudiants en fin de parcours</h2>
        <p>V\xE9rifiez la moyenne et la situation financi\xE8re, \xE9ditez puis imprimez les parchemins en un clic.</p></div>
      <div class="card solid">
        <div class="tabs"><button data-tab="eligibles" class="${tab === "eligibles" ? "active" : ""}"><i class="fa-solid fa-user-check"></i> Fin de formation <span class="tag">${el2.length}</span></button>
          <button data-tab="delivres" class="${tab === "delivres" ? "active" : ""}"><i class="fa-solid fa-award"></i> Dipl\xF4mes \xE9dit\xE9s <span class="tag">${D.diplomas.length}</span></button></div>
        ${tab === "eligibles" ? elig.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>\xC9tudiant</th><th>Fili\xE8re</th>${!app2.site && isSuper() ? "<th>Site</th>" : ""}<th>Dipl\xF4me</th><th>Moyenne</th><th>Scolarit\xE9</th><th>Conditions</th><th></th></tr></thead><tbody>
          ${elig.map(({ s, finished, avg, bal }) => {
        const okNote = avg && avg.moyenne >= 10, okPay = bal.remaining <= 0;
        return `<tr><td class="cell-main"><a class="person" href="#/inscription/${s.id}">${avatar(fullName(s), s.photo)}<span><b>${esc(fullName(s))}</b><span>${esc(s.matricule)}</span></span></a></td>
              <td data-label="Fili\xE8re" class="small">${esc(D.ctx.filieres[s.filiere_id]?.nom || "")}</td>
              ${!app2.site && isSuper() ? `<td data-label="Site" class="small nowrap">${esc(app2.siteName(s.site_id))}</td>` : ""}
              <td data-label="Dipl\xF4me">${badge(s.duree_mois >= 10 ? "DQP" : "CQP", "violet", true)}</td>
              <td data-label="Moyenne" class="bold ${okNote ? "c-success" : "c-danger"}">${avg ? avg.moyenne.toFixed(2) : "\u2014"}</td>
              <td data-label="Scolarit\xE9" class="small">${okPay ? '<span class="c-success"><i class="fa-solid fa-check"></i> Sold\xE9e</span>' : `<span class="c-danger">Reste ${num(bal.remaining)}</span>`}</td>
              <td data-label="Conditions">${!finished ? badge("En cours", "info") : okNote && okPay ? badge("\xC9ligible", "success") : badge("\xC0 v\xE9rifier", "warning")}</td>
              <td><div class="actions">${can("diplomes", "c") ? `<button class="btn btn-sm btn-primary" data-issue="${s.id}"><i class="fa-solid fa-award"></i> \xC9diter</button>` : ""}</div></td></tr>`;
      }).join("")}</tbody></table></div>` : empty("Aucun \xE9tudiant en fin de formation", "fa-user-graduate") : delivered.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>N\xB0 dipl\xF4me</th><th>Laur\xE9at</th><th>Fili\xE8re</th><th>Type</th><th>Moyenne</th><th>D\xE9livr\xE9 le</th><th>Statut</th><th></th></tr></thead><tbody>
          ${delivered.map(({ d, s }) => `<tr><td data-label="N\xB0" class="bold nowrap">${esc(d.numero)}</td>
            <td class="cell-main"><a class="person" href="#/inscription/${s.id}">${avatar(fullName(s), s.photo)}<span><b>${esc(fullName(s))}</b><span>${esc(s.matricule)}</span></span></a></td>
            <td data-label="Fili\xE8re" class="small">${esc(D.ctx.filieres[s.filiere_id]?.nom || "")}</td><td data-label="Type">${badge(d.type, "violet", true)}</td>
            <td data-label="Moyenne">${Number(d.moyenne).toFixed(2)} \xB7 <span class="small">${esc(d.mention)}</span></td><td data-label="D\xE9livr\xE9 le">${fdate(d.date_delivrance)}</td>
            <td data-label="Statut">${d.statut === "remis" ? badge("Remis", "success") : badge("\xC9dit\xE9", "info")}</td>
            <td><div class="actions"><button class="icon-btn sm" data-print="${d.id}" title="Imprimer le parchemin" aria-label="Imprimer"><i class="fa-solid fa-print"></i></button>
              ${can("diplomes", "u") && d.statut !== "remis" ? `<button class="btn btn-sm btn-soft" data-remis="${d.id}">Marquer remis</button>` : ""}
              ${can("diplomes", "d") ? `<button class="icon-btn sm" data-del="${d.id}" aria-label="Annuler"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}</div></td></tr>`).join("")}
          </tbody></table></div>` : empty("Aucun dipl\xF4me \xE9dit\xE9", "fa-award")}
      </div>`;
      el.querySelector("#q").addEventListener("input", (e) => {
        q = e.target.value;
        draw();
        const i = el.querySelector("#q");
        i.focus();
        i.setSelectionRange(q.length, q.length);
      });
      el.querySelector("#csv").onclick = () => downloadCSV(`diplomes-${iso()}.csv`, delivered, [{ label: "Num\xE9ro", value: (x) => x.d.numero }, { label: "Matricule", value: (x) => x.s.matricule }, { label: "Nom", value: (x) => fullName(x.s) }, { label: "Fili\xE8re", value: (x) => D.ctx.filieres[x.s.filiere_id]?.nom }, { label: "Type", value: (x) => x.d.type }, { label: "Moyenne", value: (x) => x.d.moyenne }, { label: "Mention", value: (x) => x.d.mention }, { label: "Date", value: (x) => x.d.date_delivrance }, { label: "Statut", value: (x) => x.d.statut }]);
    }
    el.addEventListener("click", async (e) => {
      const t = e.target.closest("[data-tab]");
      if (t) {
        tab = t.dataset.tab;
        draw();
      }
      const iss = e.target.closest("[data-issue]");
      if (iss) issue(D.st[iss.dataset.issue]);
      const pr = e.target.closest("[data-print]");
      if (pr) {
        const d = D.diplomas.find((x) => x.id === pr.dataset.print);
        printHTML(certificateHTML(d, D.st[d.student_id], D), { landscape: true });
      }
      const rm = e.target.closest("[data-remis]");
      if (rm) {
        await store.update("diplomas", rm.dataset.remis, { statut: "remis" }, "Dipl\xF4me remis");
        toast("Dipl\xF4me marqu\xE9 comme remis");
        await load3();
        draw();
      }
      const del = e.target.closest("[data-del]");
      if (del) {
        const d = D.diplomas.find((x) => x.id === del.dataset.del);
        if (await confirmDialog({ title: "Annuler ce dipl\xF4me ?", message: `Le dipl\xF4me <b>${esc(d.numero)}</b> sera supprim\xE9 du registre.`, confirmLabel: "Supprimer" })) {
          await store.remove("diplomas", d.id, `Dipl\xF4me ${d.numero}`, d.site_id);
          toast("Dipl\xF4me annul\xE9");
          await load3();
          draw();
        }
      }
    });
    function issue(s) {
      const avg = studentAverage(s.id, D.grades, D.ev);
      const bal = studentBalance(s, D.payments, D.ctx);
      const y = (/* @__PURE__ */ new Date()).getFullYear();
      const n = D.allDiplomas.filter((d) => d.numero?.includes(`/${y}/`)).map((d) => parseInt(d.numero.split("/").pop(), 10) || 0).reduce((a, b) => Math.max(a, b), 0) + 1;
      const moy = avg?.moyenne ?? 10;
      formModal({
        title: `<i class="fa-solid fa-award c-accent"></i> \xC9diter le dipl\xF4me \u2014 ${esc(fullName(s))}`,
        submitLabel: "\xC9diter le dipl\xF4me",
        body: `${bal.remaining > 0 ? `<div class="list-item mb-2" style="background:var(--warning-100)"><i class="fa-solid fa-triangle-exclamation c-warning"></i><span class="grow small">Scolarit\xE9 non sold\xE9e : reste <b>${num(bal.remaining)} FCFA</b>.</span></div>` : ""}
        ${!avg || avg.moyenne < 10 ? `<div class="list-item mb-2" style="background:var(--danger-100)"><i class="fa-solid fa-circle-exclamation c-danger"></i><span class="grow small">Moyenne ${avg ? avg.moyenne.toFixed(2) : "non disponible"} \u2014 inf\xE9rieure \xE0 10/20.</span></div>` : ""}
        <div class="form-grid">
          <div class="field"><label>Num\xE9ro *</label><input class="input" name="numero" required value="CTECH/${y}/${String(n).padStart(4, "0")}"></div>
          <div class="field"><label>Type</label><select class="select" name="type"><option value="CQP" ${s.duree_mois < 10 ? "selected" : ""}>${DIPLOMES[6]}</option><option value="DQP" ${s.duree_mois >= 10 ? "selected" : ""}>${DIPLOMES[10]}</option></select></div>
          <div class="field"><label>Moyenne g\xE9n\xE9rale</label><input class="input" type="number" step="0.01" min="0" max="20" name="moyenne" value="${moy}"></div>
          <div class="field"><label>Date de d\xE9livrance</label><input class="input" type="date" name="date_delivrance" value="${iso()}"></div>
        </div>`,
        async onSubmit(form2) {
          const v = { numero: form2.numero.value.trim(), type: form2.type.value, moyenne: Number(form2.moyenne.value), date_delivrance: form2.date_delivrance.value, student_id: s.id, site_id: s.site_id, statut: "edite" };
          if (D.allDiplomas.some((d3) => d3.numero === v.numero)) throw new Error("Ce num\xE9ro de dipl\xF4me existe d\xE9j\xE0.");
          v.mention = MENTIONS(v.moyenne);
          const d = await store.insert("diplomas", v, `Dipl\xF4me ${v.numero} \u2014 ${fullName(s)}`);
          if (s.statut !== "diplome") await store.update("students", s.id, { statut: "diplome" });
          toast("Dipl\xF4me \xE9dit\xE9");
          await load3();
          tab = "delivres";
          draw();
          if (await confirmDialog({ title: "Imprimer le parchemin ?", message: `${esc(fullName(s))} \u2014 ${esc(v.numero)}`, confirmLabel: "Imprimer", tone: "success", icon: "fa-print" })) printHTML(certificateHTML(d, s, D), { landscape: true });
        }
      });
    }
    draw();
  }
  function certificateHTML(d, s, D) {
    const fil = D.ctx.filieres[s.filiere_id];
    const site = D.ctx.sites[s.site_id];
    const ses = D.ctx.sessions[s.session_id];
    const title = d.type === "DQP" ? "Dipl\xF4me de Qualification Professionnelle" : "Certificat de Qualification Professionnelle";
    return `<div class="certificate doc">
    <div style="display:flex;justify-content:space-between;width:100%;font-size:.72rem;font-family:var(--font)"><span>R\xC9PUBLIQUE DU CONGO<br>Unit\xE9 * Travail * Progr\xE8s</span><span style="text-align:right">Agr\xE9ment d\xE9finitif<br>${esc(D.settings.agrement || "N\xB0 0360/METP-CAB/DGAS/DEPETP")}</span></div>
    <img class="c-logo" src="assets/img/logo.png" alt="">
    <div><p style="letter-spacing:.3em;font-size:.8rem">INSTITUT CONGO TECHNOLOGIE</p><h1>${title}</h1></div>
    <div><p>Le Directeur G\xE9n\xE9ral de l'Institut C-Tech certifie que</p>
      <h2>${esc(s.sexe === "F" ? "Mme" : "M.")} ${esc(s.prenom)} ${esc(s.nom)}</h2>
      <p>n\xE9(e) le ${fdate(s.date_naissance, { day: "2-digit", month: "long", year: "numeric" })}${s.lieu_naissance ? " \xE0 " + esc(s.lieu_naissance) : ""}, matricule ${esc(s.matricule)},</p>
      <p>a suivi avec succ\xE8s la formation de <b>${s.duree_mois} mois</b> en</p>
      <p style="font-size:1.35rem;font-weight:bold;color:#1e4fa1;margin:.3rem 0">${esc(fil?.nom || "")}</p>
      <p>${esc(ses?.nom || "")} \u2014 avec la mention <b>${esc(d.mention)}</b> (moyenne ${Number(d.moyenne).toFixed(2)}/20)</p></div>
    <div class="c-meta"><div style="text-align:left">N\xB0 ${esc(d.numero)}<br>Fait \xE0 ${esc(site?.ville || "Brazzaville")}, le ${fdate(d.date_delivrance, { day: "2-digit", month: "long", year: "numeric" })}</div>
      <div class="c-sign">Le Chef de centre</div><div class="c-sign">Le Directeur G\xE9n\xE9ral</div></div>
  </div>`;
  }
  var init_diplomes = __esm({
    "public/js/pages/diplomes.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_domain();
      init_catalog();
    }
  });

  // public/js/pages/parametres.js
  var parametres_exports = {};
  __export(parametres_exports, {
    render: () => render19
  });
  async function render19({ el, app: app2, query }) {
    const tabs = [
      ["institut", "fa-building-columns", "Institut", isSuper() || can("parametres", "r")],
      ["sites", "fa-location-dot", "Sites", isSuper() || isAdmin() || can("parametres", "r")],
      ["sessions", "fa-calendar-days", "Sessions", isSuper() || can("parametres", "r")],
      ["apparence", "fa-palette", "Apparence", true],
      ["donnees", "fa-database", "Donn\xE9es & sauvegarde", isSuper()],
      ["apropos", "fa-circle-info", "\xC0 propos", true]
    ].filter((t) => t[3]);
    let tab = tabs.find((t) => t[0] === query.tab)?.[0] || tabs[0][0];
    el.innerHTML = `<div class="page-head"><div><p class="eyebrow">Configuration de l'application</p><h1>Param\xE8tres</h1></div></div>
    <div class="card solid"><div class="tabs">${tabs.map(([k2, i, l]) => `<button data-tab="${k2}"><i class="fa-solid ${i}"></i> ${l}</button>`).join("")}</div><div id="tab"></div></div>`;
    const box2 = el.querySelector("#tab");
    async function draw() {
      el.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
      box2.innerHTML = '<div class="spinner"></div>';
      await { institut, sites, sessions, apparence, donnees, apropos }[tab]();
    }
    el.querySelectorAll("[data-tab]").forEach((b) => b.onclick = () => {
      tab = b.dataset.tab;
      draw();
    });
    async function institut() {
      const s = await store.settings();
      const editable = isSuper();
      box2.innerHTML = `<form id="f" class="stack" style="max-width:52rem"><fieldset ${editable ? "" : "disabled"} style="border:0;padding:0;margin:0" class="stack">
      <div class="flex"><img src="assets/img/logo.png" alt="" style="width:4.5rem;height:4.5rem;border-radius:50%"><div><b>${esc(s.nom || "Institut C-Tech")}</b><p class="small muted">${esc(s.nom_long || "")}</p></div></div>
      <div class="form-grid">
        <div class="field"><label>Nom court</label><input class="input" name="nom" value="${esc(s.nom || "")}"></div>
        <div class="field"><label>Raison sociale</label><input class="input" name="nom_long" value="${esc(s.nom_long || "")}"></div>
        <div class="field"><label>Agr\xE9ment de cr\xE9ation</label><input class="input" name="agrement" value="${esc(s.agrement || "")}"></div>
        <div class="field"><label>Agr\xE9ment d'ouverture</label><input class="input" name="agrement_ouverture" value="${esc(s.agrement_ouverture || "")}"></div>
        <div class="field"><label>Email de contact</label><input class="input" type="email" name="email" value="${esc(s.email || "")}"></div>
        <div class="field full"><label>T\xE9l\xE9phones</label><input class="input" name="telephones" value="${esc(s.telephones || "")}"></div>
        <div class="field full"><label>Slogan</label><input class="input" name="slogan" value="${esc(s.slogan || "")}"></div>
        <div class="field"><label>Tarif d'une s\xE9ance de cours \u2014 pointage formateur (FCFA)</label><input class="input" type="number" min="0" step="500" name="taux_seance" value="${s.taux_seance ?? 5e3}"><span class="hint">Appliqu\xE9 aux formateurs sans taux personnalis\xE9</span></div>
        <div class="field"><label>Dur\xE9e d'une s\xE9ance (minutes)</label><input class="input" type="number" min="15" step="15" name="duree_seance_min" value="${s.duree_seance_min ?? 120}"><span class="hint">120 min = 2 h = 1 s\xE9ance</span></div>
        <div class="field"><label>Fonds sp\xE9cial DG \u2014 part des encaissements (%)</label><input class="input" type="number" min="0" max="100" step="0.5" name="taux_fonds_dg" value="${s.taux_fonds_dg ?? 10}"><span class="hint">Appliqu\xE9 aux nouveaux encaissements (les anciens gardent leur taux)</span></div>
        <div class="field"><label>D\xE9lai maximal de remboursement (heures)</label><input class="input" type="number" min="1" max="720" name="delai_remboursement_h" value="${s.delai_remboursement_h ?? 72}"></div>
        <div class="field"><label>Frais de polo (FCFA)</label><input class="input" type="number" min="0" step="500" name="frais_polo" value="${s.frais_polo ?? 5e3}"><span class="hint">Composition du dossier d'inscription</span></div>
        <div class="field"><label>Heure de cl\xF4ture de caisse</label><input class="input" type="time" name="heure_cloture" value="${esc(s.heure_cloture || "18:00")}"></div>
        <div class="field"><label>Seuil de validation des d\xE9caissements (FCFA)</label><input class="input" type="number" min="0" step="5000" name="seuil_validation" value="${s.seuil_validation ?? 1e5}"><span class="hint">Au-del\xE0, la Direction G\xE9n\xE9rale doit approuver (0 = d\xE9sactiv\xE9)</span></div>
        <div class="field"><label>Seuil d'alerte au DG (FCFA)</label><input class="input" type="number" min="0" step="5000" name="seuil_alerte" value="${s.seuil_alerte ?? 5e4}"><span class="hint">Notification imm\xE9diate \xE0 partir de ce montant</span></div>
        <div class="field"><label>T\xE9l\xE9phone WhatsApp du DG</label><input class="input" type="tel" name="telephone_dg" value="${esc(s.telephone_dg || "")}" placeholder="+242 06 \u2026"><span class="hint">R\xE9sum\xE9 du jour, alertes</span></div>
        <div class="field"><label>E-mail du DG</label><input class="input" type="email" name="email_dg" value="${esc(s.email_dg || "")}"></div>
        <div class="field full"><label>Compte personnel du DG (transferts du Fonds sp\xE9cial)</label><input class="input" name="compte_dg" value="${esc(s.compte_dg || "")}" placeholder="Banque et n\xB0 de compte, ou n\xB0 Mobile Money"></div>
        <div class="field full"><label>Minist\xE8re de tutelle (en-t\xEAte des documents)</label><input class="input" name="ministere" value="${esc(s.ministere || "")}"></div>
        <div class="field"><label>Page Facebook</label><input class="input" name="facebook" value="${esc(s.facebook || "")}"></div>
        <div class="field full"><label>Notes \xAB N.B \xBB des emplois du temps (une par ligne)</label><textarea class="textarea" name="note_emploi_temps">${esc(s.note_emploi_temps || "")}</textarea></div>
      </div></fieldset>
      ${editable ? '<div><button class="btn btn-primary"><i class="fa-solid fa-check"></i> Enregistrer</button></div>' : '<p class="small muted"><i class="fa-solid fa-lock"></i> Seul le Super Administrateur peut modifier ces informations.</p>'}</form>`;
      box2.querySelector("#f").onsubmit = async (e) => {
        e.preventDefault();
        await store.saveSettings(formData(e.target));
        toast("Param\xE8tres enregistr\xE9s");
      };
    }
    async function sites() {
      const [list2, students, profiles] = await store.many("sites", "students", "profiles");
      const canEditSite = (s) => isSuper() || isAdmin() && s.id === me().site_id;
      const visible = isSuper() ? list2 : list2.filter((s) => s.id === me().site_id);
      const cities = [...new Set(list2.map((s) => s.ville))];
      box2.innerHTML = `<div class="flex between mb-2 flex-wrap"><p class="small muted">${list2.length} site(s) dans ${cities.length} ville(s) : ${cities.map(esc).join(", ")}</p>
      ${isSuper() ? '<button class="btn btn-primary btn-sm" id="add"><i class="fa-solid fa-plus"></i> Ouvrir un nouveau site</button>' : ""}</div>
      <div class="grid grid-auto">${visible.sort((a, b) => a.ville.localeCompare(b.ville) || a.nom.localeCompare(b.nom)).map((s) => {
        const st = students.filter((x) => x.site_id === s.id);
        return `<div class="card site-card" style="${s.actif === false ? "opacity:.6" : ""}"><span class="site-city"><i class="fa-solid fa-location-dot"></i> ${esc(s.ville)}</span>
          <h3>${esc(s.nom)} <span class="tag">${esc(s.code)}</span></h3><p class="small muted">${esc(s.adresse || "")}</p><p class="small"><i class="fa-solid fa-phone muted"></i> ${esc(s.telephone || "\u2014")}</p>
          <div class="site-stats"><div><b>${st.filter((x) => x.statut === "actif").length}</b><span>Actifs</span></div><div><b>${st.length}</b><span>Inscrits</span></div><div><b>${profiles.filter((p) => p.site_id === s.id).length}</b><span>Personnel</span></div></div>
          <div class="flex between">${s.actif === false ? badge("Ferm\xE9", "danger") : badge("Ouvert", "success")}
          <div class="flex" style="gap:.3rem">${canEditSite(s) ? `<button class="btn btn-sm btn-ghost" data-edit="${s.id}"><i class="fa-solid fa-pen"></i> Modifier</button>` : ""}
          ${isSuper() && !st.length ? `<button class="icon-btn sm" data-del="${s.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}</div></div></div>`;
      }).join("")}</div>`;
      const form2 = (s) => {
        const isNew = !s;
        s = s || { ville: "Brazzaville", actif: true };
        formModal({
          title: isNew ? "Nouveau site" : `Modifier \u2014 ${esc(s.nom)}`,
          body: `<div class="form-grid">
          <div class="field"><label>Nom du site *</label><input class="input" name="nom" required value="${esc(s.nom || "")}"></div>
          <div class="field"><label>Code (matricules) *</label><input class="input" name="code" required pattern="[A-Z0-9\\-]{2,12}" value="${esc(s.code || "")}" ${isNew ? "" : "readonly"} placeholder="ex. PNR-4" style="text-transform:uppercase"><span class="hint">Lettres majuscules, chiffres et tirets</span></div>
          <div class="field"><label>Ville *</label><input class="input" name="ville" required value="${esc(s.ville)}" list="villes" ${isSuper() ? "" : "readonly"}><datalist id="villes">${[.../* @__PURE__ */ new Set(["Brazzaville", "Pointe-Noire", "Dolisie", "Nkayi", "Ouesso", "Owando", ...cities])].map((c) => `<option value="${esc(c)}">`).join("")}</datalist></div>
          <div class="field"><label>T\xE9l\xE9phone</label><input class="input" name="telephone" value="${esc(s.telephone || "")}"></div>
          <div class="field full"><label>Adresse</label><textarea class="textarea" name="adresse">${esc(s.adresse || "")}</textarea></div>
          ${isSuper() ? `<div class="field full flex"><label class="switch"><input type="checkbox" name="actif" ${s.actif !== false ? "checked" : ""}><span></span></label><span class="small bold">Site ouvert</span></div>` : ""}
        </div>`,
          async onSubmit(f) {
            const v = formData(f);
            if (v.code) v.code = v.code.toUpperCase();
            if (isNew) {
              if (list2.some((x) => x.code === v.code)) throw new Error("Ce code existe d\xE9j\xE0");
              await store.insert("sites", v, `Site ${v.nom}`);
            } else await store.update("sites", s.id, v, `Site ${v.nom}`);
            toast("Site enregistr\xE9");
            sites();
            rerenderShell();
          }
        });
      };
      box2.querySelector("#add")?.addEventListener("click", () => form2());
      box2.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => form2(list2.find((s) => s.id === b.dataset.edit)));
      box2.querySelectorAll("[data-del]").forEach((b) => b.onclick = async () => {
        const s = list2.find((x) => x.id === b.dataset.del);
        if (await confirmDialog({ title: "Supprimer ce site ?", message: `<b>${esc(s.nom)}</b> \u2014 aucun \xE9tudiant n'y est inscrit.`, confirmLabel: "Supprimer" })) {
          await store.remove("sites", s.id, `Site ${s.nom}`);
          toast("Site supprim\xE9");
          sites();
          rerenderShell();
        }
      });
    }
    async function sessions() {
      const [list2, students, sites2] = await store.many("sessions", "students", "sites");
      const st = { planifiee: ["Planifi\xE9e", "info"], en_cours: ["En cours", "success"], cloturee: ["Cl\xF4tur\xE9e", "danger"] };
      box2.innerHTML = `<div class="flex between mb-2 flex-wrap"><p class="small muted">Les sessions (rentr\xE9es) regroupent les \xE9tudiants, fixent le calendrier des mensualit\xE9s et le calendrier de formation (phases, cong\xE9s, \xE9valuations) repris dans les emplois du temps.</p>
      ${isSuper() ? '<button class="btn btn-primary btn-sm" id="add"><i class="fa-solid fa-plus"></i> Nouvelle session</button>' : ""}</div>
      ${list2.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Session</th><th>P\xE9riode</th><th>Calendrier</th><th>\xC9tudiants</th><th>Statut</th><th></th></tr></thead><tbody>
      ${[...list2].sort((a, b) => b.date_debut.localeCompare(a.date_debut)).map((s) => {
        const c = s.calendrier || {};
        const filled = CAL_FIELDS.filter((f) => f.kind === "range" ? c[f.key]?.[0] : c[f.key]).length;
        return `<tr><td class="cell-main"><b>${esc(s.nom)}</b></td><td data-label="P\xE9riode" class="small">${fdate(s.date_debut)} \u2192 ${fdate(s.date_fin)}</td>
        <td data-label="Calendrier">${filled ? `<button class="btn btn-sm btn-soft" data-cal="${s.id}"><i class="fa-solid fa-calendar-days"></i> ${filled}/${CAL_FIELDS.length} \xE9tapes</button>` : '<span class="small muted">Non renseign\xE9</span>'}</td>
        <td data-label="\xC9tudiants">${students.filter((x) => x.session_id === s.id).length}</td><td data-label="Statut">${badge(...st[s.statut] || st.planifiee)}</td>
        <td><div class="actions">${isSuper() ? `<button class="icon-btn sm" data-edit="${s.id}" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>${!students.some((x) => x.session_id === s.id) ? `<button class="icon-btn sm" data-del="${s.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}` : ""}</div></td></tr>`;
      }).join("")}
      </tbody></table></div>` : empty("Aucune session")}`;
      const calInputs = (c) => CAL_FIELDS.map((f) => f.kind === "range" ? `<div class="field"><label>${esc(f.label)}</label><div class="flex" style="gap:.4rem"><input class="input" type="date" name="cal_${f.key}_0" value="${esc(c[f.key]?.[0] || "")}" aria-label="${esc(f.label)} \u2014 d\xE9but"><span class="muted">\u2192</span><input class="input" type="date" name="cal_${f.key}_1" value="${esc(c[f.key]?.[1] || "")}" aria-label="${esc(f.label)} \u2014 fin"></div></div>` : `<div class="field"><label for="cal_${f.key}">${esc(f.label)}</label><input class="input" type="date" id="cal_${f.key}" name="cal_${f.key}" value="${esc(c[f.key] || "")}"></div>`).join("");
      const form2 = (s) => {
        const isNew = !s;
        const d = /* @__PURE__ */ new Date();
        s = s || { date_debut: iso(new Date(d.getFullYear(), d.getMonth() + 1, 1)), statut: "planifiee", calendrier: {} };
        formModal({
          title: isNew ? "Nouvelle session" : `Modifier \u2014 ${esc(s.nom)}`,
          size: "lg",
          body: `<div class="stack"><div class="form-grid"><div class="field full"><label>Nom *</label><input class="input" name="nom" required value="${esc(s.nom || "")}" placeholder="Session Octobre 2026"></div>
          <div class="field"><label>Date de d\xE9but *</label><input class="input" type="date" name="date_debut" id="dd" required value="${esc(s.date_debut)}"></div>
          <div class="field"><label>Date de fin</label><input class="input" type="date" name="date_fin" id="df" value="${esc(s.date_fin || "")}"></div>
          <div class="field"><label>Statut</label><select class="select" name="statut">${Object.entries(st).map(([k2, v]) => `<option value="${k2}" ${s.statut === k2 ? "selected" : ""}>${v[0]}</option>`).join("")}</select></div></div>
          <div class="form-section"><h4>Calendrier de formation professionnelle</h4>
            <div class="flex mb-2"><button type="button" class="btn btn-sm btn-ghost" id="autocal"><i class="fa-solid fa-wand-magic-sparkles"></i> Proposer \xE0 partir de la date de d\xE9but</button><span class="small muted">Mod\xE8le : 2 phases, cong\xE9s et \xE9valuations d'une semaine.</span></div>
            <div class="form-grid">${calInputs(s.calendrier || {})}</div></div></div>`,
          onMount(f) {
            f.querySelector("#dd").onchange = (e) => {
              if (!f.nom.value) {
                const x = new Date(e.target.value);
                f.nom.value = "Session " + x.toLocaleDateString("fr-FR", { month: "long", year: "numeric" }).replace(/^./, (c) => c.toUpperCase());
              }
            };
            f.querySelector("#autocal").onclick = () => {
              if (!f.date_debut.value) return toast("Indiquez la date de d\xE9but", "info");
              const c = proposeCalendar(f.date_debut.value);
              for (const k2 of CAL_FIELDS) {
                if (k2.kind === "range") {
                  f[`cal_${k2.key}_0`].value = c[k2.key]?.[0] || "";
                  f[`cal_${k2.key}_1`].value = c[k2.key]?.[1] || "";
                } else f[`cal_${k2.key}`].value = c[k2.key] || "";
              }
              if (!f.date_fin.value) f.date_fin.value = c.expose[0];
              toast("Calendrier propos\xE9 \u2014 ajustez si besoin", "info");
            };
          },
          async onSubmit(f) {
            const v = { nom: f.nom.value.trim(), date_debut: f.date_debut.value, date_fin: f.date_fin.value || null, statut: f.statut.value, calendrier: {} };
            for (const k2 of CAL_FIELDS) {
              if (k2.kind === "range") {
                const a = f[`cal_${k2.key}_0`].value, b = f[`cal_${k2.key}_1`].value;
                v.calendrier[k2.key] = a ? [a, b || a] : null;
                if (a && b && b < a) throw new Error(`${k2.label} : la fin est avant le d\xE9but.`);
              } else v.calendrier[k2.key] = f[`cal_${k2.key}`].value || null;
            }
            if (v.date_fin && v.date_fin < v.date_debut) throw new Error("La date de fin est avant la date de d\xE9but.");
            if (isNew) await store.insert("sessions", v, v.nom);
            else await store.update("sessions", s.id, v, v.nom);
            toast("Session enregistr\xE9e");
            sessions();
          }
        });
      };
      box2.querySelector("#add")?.addEventListener("click", () => form2());
      box2.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => form2(list2.find((s) => s.id === b.dataset.edit)));
      box2.querySelectorAll("[data-cal]").forEach((b) => b.onclick = async () => printHTML(calendarHTML(list2.find((s) => s.id === b.dataset.cal), await store.settings(), sites2)));
      box2.querySelectorAll("[data-del]").forEach((b) => b.onclick = async () => {
        if (await confirmDialog({ title: "Supprimer la session ?", confirmLabel: "Supprimer" })) {
          await store.remove("sessions", b.dataset.del);
          toast("Session supprim\xE9e");
          sessions();
        }
      });
    }
    async function apparence() {
      const cur = localStorage.getItem("ctech.theme") || "auto";
      const opts = [["light", "fa-sun", "Clair"], ["dark", "fa-moon", "Sombre"], ["auto", "fa-circle-half-stroke", "Automatique"]];
      box2.innerHTML = `<div class="stack" style="max-width:44rem">
      <div><h4 class="mb-1">Th\xE8me</h4><div class="grid grid-3">${opts.map(([k2, i, l]) => `<label class="list-item" style="cursor:pointer"><input type="radio" name="theme" value="${k2}" ${cur === k2 ? "checked" : ""} style="accent-color:var(--primary)"><i class="fa-solid ${i}"></i><b class="small">${l}</b></label>`).join("")}</div></div>
      <div><h4 class="mb-1">Navigation</h4><label class="list-item"><label class="switch"><input type="checkbox" id="collapse" ${sidebarCollapsed() ? "checked" : ""}><span></span></label><span class="grow"><b>Menu lat\xE9ral r\xE9duit</b><span>N'affiche que les ic\xF4nes (le bouton \u2630 bascule \xE0 tout moment)</span></span></label></div>
      <div><h4 class="mb-1">Mon compte</h4><a class="list-item" href="#/profil">${avatar(displayName(me()), userPic(me()))}<span class="grow"><b>${esc(displayName(me()))}</b><span>${esc(me().email)}</span></span>${badge(ROLES[me().role].label, ROLES[me().role].tone)}<span class="btn btn-sm btn-ghost"><i class="fa-solid fa-circle-user"></i> Modifier mon profil</span></a></div></div>`;
      box2.querySelectorAll("[name=theme]").forEach((r) => r.onchange = () => {
        localStorage.setItem("ctech.theme", r.value);
        const t = r.value === "auto" ? matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light" : r.value;
        document.documentElement.setAttribute("data-theme", t);
      });
      box2.querySelector("#collapse").onchange = (e) => setSidebarCollapsed(e.target.checked);
    }
    async function donnees() {
      let list2 = [];
      try {
        list2 = await store.rpc("liste_sauvegardes");
      } catch {
      }
      box2.innerHTML = `<div class="stack" style="max-width:52rem">
      <div class="list-item"><span class="kpi-icon tone-success"><i class="fa-solid fa-database"></i></span><span class="grow"><b>Base Supabase connect\xE9e</b><span>${esc(ENV.SUPABASE_URL || "")}</span></span></div>
      <div class="list-item"><span class="kpi-icon tone-violet"><i class="fa-solid fa-clock-rotate-left"></i></span><span class="grow"><b>Sauvegarde automatique quotidienne</b><span>Chaque matin \xE0 05h47 (heure de Brazzaville), une copie compl\xE8te de la base est conserv\xE9e sur le serveur \u2014 les 30 derni\xE8res sont gard\xE9es.</span></span>
        <button class="btn btn-sm btn-primary" id="snap"><i class="fa-solid fa-camera"></i> Sauvegarder maintenant</button></div>
      <div class="list-item"><span class="kpi-icon tone-primary"><i class="fa-solid fa-download"></i></span><span class="grow"><b>Export complet sur cet appareil (JSON)</b><span>Exporte toutes les tables visibles</span></span><button class="btn btn-sm btn-ghost" id="backup">T\xE9l\xE9charger</button></div>
      <h4 class="mt-2">Sauvegardes du serveur</h4>
      ${list2.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Date</th><th>Type</th><th class="text-right">Lignes</th><th class="text-right">Taille</th><th></th></tr></thead><tbody>
        ${list2.map((b) => `<tr><td class="cell-main"><b>${new Date(b.created_at).toLocaleString("fr-FR")}</b></td><td data-label="Type">${b.auto ? '<span class="badge tone-primary">Automatique</span>' : `<span class="badge tone-success">Manuelle</span> <span class="tiny muted">${esc(b.par || "")}</span>`}</td>
          <td data-label="Lignes" class="text-right">${num(b.lignes)}</td><td data-label="Taille" class="text-right">${(b.taille / 1048576).toFixed(2)} Mo</td>
          <td><button class="icon-btn sm" data-dl="${b.id}" title="T\xE9l\xE9charger" aria-label="T\xE9l\xE9charger"><i class="fa-solid fa-download"></i></button></td></tr>`).join("")}</tbody></table></div>` : '<p class="small muted">Aucune sauvegarde pour le moment.</p>'}
    </div>`;
      box2.querySelector("#snap").onclick = async (e) => {
        e.currentTarget.disabled = true;
        try {
          await store.rpc("faire_sauvegarde", { p_auto: false });
          toast("Sauvegarde effectu\xE9e");
          donnees();
        } catch (err) {
          toast(err.message, "error");
          e.currentTarget.disabled = false;
        }
      };
      box2.querySelectorAll("[data-dl]").forEach((b) => b.onclick = async () => {
        try {
          const row = store.mode === "dev" ? null : await store.downloadBackup(b.dataset.dl);
          const data = row || (await store.all("sauvegardes").catch(() => [])).find((x) => x.id === b.dataset.dl)?.contenu;
          const a = document.createElement("a");
          a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: "application/json" }));
          a.download = `ctech-sauvegarde-serveur-${b.dataset.dl.slice(0, 8)}.json`;
          a.click();
        } catch (err) {
          toast(err.message, "error");
        }
      });
      box2.querySelector("#backup").onclick = async () => {
        const out = {};
        for (const t of ["settings", "sites", "secteurs", "filieres", "sessions", "students", "payments", "expenses", "evaluations", "grades", "schedules", "diplomas", "jours_feries", "formateurs", "cours", "emargements", "pointages", "rapports", "fonds_dg_transferts", "clotures", "demandes_decaissement", "budgets", "relances", "alertes", "presence_sessions", "presences", "rapprochements"]) out[t] = await store.all(t, { force: true });
        out.profiles = (await store.all("profiles")).map(({ password, ...p }) => p);
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: "application/json" }));
        a.download = `ctech-sauvegarde-${iso()}.json`;
        a.click();
        toast("Sauvegarde t\xE9l\xE9charg\xE9e");
      };
    }
    async function apropos() {
      box2.innerHTML = `<div class="grid grid-2">
      <div class="stack"><div class="flex"><img src="assets/img/logo.png" style="width:5rem;height:5rem;border-radius:50%" alt=""><div><h3>C-Tech MyAdmin</h3><p class="small muted">Version 1.2.0 \xB7 PWA \xB7 ctech-myadmin.vercel.app</p></div></div>
        <p class="small">Application de gestion de l'Institut Congo Technologie : inscriptions, scolarit\xE9, finances, dipl\xF4mes et utilisateurs pour l'ensemble des sites de Brazzaville et Pointe-Noire.</p>
        <div class="list">
          <div class="list-item"><i class="fa-solid fa-mobile-screen c-primary"></i><span class="grow small">Installable sur smartphone, tablette, PC et Smart TV (PWA)</span></div>
          <div class="list-item"><i class="fa-solid fa-wifi c-primary"></i><span class="grow small">Consultation hors-ligne de l'interface</span></div>
          <div class="list-item"><i class="fa-solid fa-shield-halved c-primary"></i><span class="grow small">R\xF4les Super Admin / Administrateur / Standard, cloisonnement par site (RLS Supabase)</span></div>
        </div></div>
      <div class="card" style="box-shadow:none"><h4 class="mb-1">Contact</h4><p class="small">Site 1 : 233 rue de la Lib\xE9ration OCH, Brazzaville<br>Site 2 : 22 rue Likouala, Immeuble Dabo, Rond-Point Poto-Poto, Brazzaville</p>
        <p class="small mt-1">+242 06 497 03 01 \xB7 05 079 57 58<br>+242 05 557 58 32 \xB7 05 020 74 94</p>
        <img src="assets/img/affiche.jpg" alt="Affiche Nouvelle Session" style="border-radius:1rem;margin-top:1rem" loading="lazy"></div></div>`;
    }
    draw();
  }
  function proposeCalendar(start) {
    const sh = (d, n) => {
      const x = new Date(d);
      x.setDate(x.getDate() + n);
      return iso(x);
    };
    const d0 = new Date(start);
    const p1fin = sh(d0, 7 * 14 - 2), reprise = sh(d0, 7 * 14 + 14);
    const fin = sh(reprise, 7 * 11 - 2);
    return {
      lancement: iso(d0),
      debut_cours: sh(d0, 1),
      phase1_fin: p1fin,
      conge_mi: [sh(p1fin, 2), sh(p1fin, 7)],
      eval_mi: [sh(p1fin, 9), sh(p1fin, 14)],
      reprise,
      fin_cours: fin,
      conge_fin: [sh(fin, 2), sh(fin, 7)],
      eval_fin: [sh(fin, 9), sh(fin, 14)],
      expose: [sh(fin, 16), sh(fin, 21)],
      publication: sh(fin, 52),
      ceremonie: null
    };
  }
  var init_parametres = __esm({
    "public/js/pages/parametres.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_calendar();
      init_avatars();
      init_app();
      init_config();
    }
  });

  // public/js/pages/profil.js
  var profil_exports = {};
  __export(profil_exports, {
    render: () => render20
  });
  async function render20({ el, app: app2, query }) {
    let tab = ["infos", "apparence", "securite"].includes(query.tab) ? query.tab : "infos";
    const u = () => store.user;
    let draft = { photo: u().photo || null, avatar: u().avatar || (u().photo ? "photo" : null) };
    function splitName(p) {
      if (p.prenom || p.nom) return [p.prenom || "", p.nom || ""];
      const parts = (p.nom_complet || "").trim().split(/\s+/);
      return [parts.shift() || "", parts.join(" ")];
    }
    function header() {
      const p = u();
      const r = ROLES[p.role];
      const site = app2.sites.find((s) => s.id === p.site_id);
      return `<div class="card profile-card">
      <div class="profile-cover"></div>
      <div class="profile-id">
        <div class="profile-pic">${avatar(displayName(p), userPic(p), "xl")}
          <button class="icon-btn sm profile-pic-edit" data-goto="apparence" aria-label="Changer la photo ou l'avatar" title="Changer la photo ou l'avatar"><i class="fa-solid fa-camera"></i></button></div>
        <h2>${esc(displayName(p))}</h2>
        <p class="muted">${p.username ? "@" + esc(p.username) : `<span class="small">Aucun nom d'utilisateur</span>`}</p>
        <div class="flex mt-1" style="justify-content:center;flex-wrap:wrap;gap:.4rem">${badge(r.label, r.tone)}${p.fonction ? `<span class="tag">${esc(p.fonction)}</span>` : ""}</div>
      </div>
      <div class="list mt-2">
        <div class="flex small"><i class="fa-regular fa-envelope muted" style="width:1.2rem"></i><span class="truncate">${esc(p.email)}</span></div>
        <div class="flex small"><i class="fa-solid fa-phone muted" style="width:1.2rem"></i><span>${esc(p.telephone || "\u2014")}</span></div>
        <div class="flex small"><i class="fa-solid fa-location-dot muted" style="width:1.2rem"></i><span>${esc(p.adresse || "\u2014")}</span></div>
        <div class="flex small"><i class="fa-solid fa-building muted" style="width:1.2rem"></i><span>${p.role === "super_admin" ? "Tous les sites" : esc(site ? `${site.nom} \u2014 ${site.ville}` : "\u2014")}</span></div>
        <div class="flex small"><i class="fa-regular fa-calendar muted" style="width:1.2rem"></i><span>Membre depuis ${fdate(p.created_at, { month: "long", year: "numeric" })}</span></div>
      </div>
    </div>`;
    }
    function infosTab() {
      const p = u();
      const [prenom, nom] = splitName(p);
      return `<form id="f-infos" class="stack" novalidate>
      <div class="form-section"><h4>Identit\xE9</h4><div class="form-grid">
        <div class="field"><label for="p-prenom">Pr\xE9nom *</label><input class="input" id="p-prenom" name="prenom" required maxlength="60" value="${esc(prenom)}" autocomplete="given-name"></div>
        <div class="field"><label for="p-nom">Nom *</label><input class="input" id="p-nom" name="nom" required maxlength="60" value="${esc(nom)}" autocomplete="family-name"></div>
        <div class="field full"><label for="p-user">Nom d'utilisateur</label>
          <div style="position:relative"><span style="position:absolute;left:1rem;top:50%;transform:translateY(-50%);color:var(--muted);font-weight:600">@</span>
          <input class="input" id="p-user" name="username" maxlength="30" value="${esc(p.username || "")}" autocomplete="username" placeholder="prenom.nom" style="padding-left:2rem" spellcheck="false" autocapitalize="off"></div>
          <span class="hint" id="user-hint">3 \xE0 30 caract\xE8res : lettres minuscules, chiffres, point, tiret ou tiret bas. Unique dans tout l'institut.</span></div>
      </div></div>
      <div class="form-section"><h4>Coordonn\xE9es</h4><div class="form-grid">
        <div class="field"><label for="p-tel">T\xE9l\xE9phone</label><input class="input" id="p-tel" name="telephone" type="tel" maxlength="30" value="${esc(p.telephone || "")}" autocomplete="tel" placeholder="+242 06 000 00 00"></div>
        <div class="field"><label>Email</label><div class="flex"><input class="input" value="${esc(p.email)}" readonly aria-label="Email actuel"><button type="button" class="btn btn-ghost btn-sm" data-goto="securite">Modifier</button></div></div>
        <div class="field full"><label for="p-adr">Adresse</label><textarea class="textarea" id="p-adr" name="adresse" maxlength="250" rows="2" placeholder="Quartier, rue, ville" autocomplete="street-address">${esc(p.adresse || "")}</textarea></div>
      </div></div>
      <div class="flex" style="justify-content:flex-end"><button class="btn btn-primary" type="submit"><i class="fa-solid fa-check"></i> Enregistrer</button></div>
    </form>`;
    }
    function apparenceTab() {
      const current2 = userPic({ ...u(), ...draft });
      return `<div class="stack">
      <div class="form-section"><h4>Aper\xE7u</h4>
        <div class="flex flex-wrap" style="gap:1.25rem">${avatar(displayName(u()), current2, "xl")}
          <div class="grow"><b>${esc(displayName(u()))}</b><p class="small muted">${draft.avatar && draft.avatar.startsWith("av-") ? "Avatar illustr\xE9" : draft.avatar === "initiales" || !current2 ? "Initiales" : "Photo de profil"}</p></div></div></div>
      <div class="form-section"><h4>Photo de profil</h4>
        <div class="flex flex-wrap">
          <label class="btn btn-soft" style="cursor:pointer"><i class="fa-solid fa-upload"></i> Importer une photo<input type="file" accept="image/*" id="ph-file" hidden></label>
          <label class="btn btn-ghost" style="cursor:pointer"><i class="fa-solid fa-camera"></i> Prendre une photo<input type="file" accept="image/*" capture="user" id="ph-cam" hidden></label>
          ${draft.photo ? `<button type="button" class="btn ${draft.avatar === "photo" || !draft.avatar && draft.photo ? "btn-dark" : "btn-ghost"}" data-use="photo"><i class="fa-solid fa-image"></i> Utiliser ma photo</button>
          <button type="button" class="btn btn-ghost" data-rm-photo><i class="fa-regular fa-trash-can c-danger"></i> Supprimer la photo</button>` : ""}
        </div><p class="hint small muted mt-1">JPG ou PNG. L'image est recadr\xE9e et compress\xE9e automatiquement.</p></div>
      <div class="form-section"><h4>Avatars</h4>
        <div class="avatar-grid" role="radiogroup" aria-label="Choisir un avatar">
          <button type="button" class="avatar-opt ${draft.avatar === "initiales" || !draft.avatar && !draft.photo ? "on" : ""}" data-use="initiales" role="radio" aria-checked="${draft.avatar === "initiales"}" title="Initiales">${avatar(displayName(u()), null, "lg")}</button>
          ${AVATAR_KEYS.map((k2) => `<button type="button" class="avatar-opt ${draft.avatar === k2 ? "on" : ""}" data-use="${k2}" role="radio" aria-checked="${draft.avatar === k2}" aria-label="Avatar ${k2.slice(3)}"><img src="${avatarURL(k2)}" alt=""></button>`).join("")}
        </div></div>
      <div class="flex" style="justify-content:flex-end"><button class="btn btn-ghost" data-reset type="button">Annuler</button><button class="btn btn-primary" data-save-pic type="button"><i class="fa-solid fa-check"></i> Enregistrer</button></div>
    </div>`;
    }
    function securiteTab() {
      const p = u();
      const perms = p.role === "standard" ? MODULES.filter((m) => p.permissions?.[m.key]) : [];
      return `<div class="stack">
      <form id="f-email" class="form-section" novalidate><h4>Adresse email</h4>
        <p class="small muted mb-2">C'est votre identifiant de connexion.${store.mode === "supabase" ? " Un lien de confirmation sera envoy\xE9 \xE0 la nouvelle adresse : le changement prend effet apr\xE8s validation." : ""}</p>
        <div class="form-grid"><div class="field"><label for="e-new">Nouvel email *</label><input class="input" id="e-new" name="email" type="email" required autocomplete="email" placeholder="${esc(p.email)}"></div>
        <div class="field" style="justify-content:flex-end"><button class="btn btn-primary" type="submit"><i class="fa-solid fa-envelope"></i> Changer l'email</button></div></div></form>
      <form id="f-pw" class="form-section" novalidate><h4>Mot de passe</h4><div class="form-grid">
        <div class="field"><label for="pw1">Nouveau mot de passe *</label><input class="input" id="pw1" name="p1" type="password" required minlength="8" autocomplete="new-password"></div>
        <div class="field"><label for="pw2">Confirmer *</label><input class="input" id="pw2" name="p2" type="password" required minlength="8" autocomplete="new-password"></div>
        <div class="full"><div class="progress"><span id="pw-meter" style="width:0"></span></div><span class="hint small muted" id="pw-hint">8 caract\xE8res minimum. M\xE9langez majuscules, chiffres et symboles.</span></div>
        </div><div class="flex mt-2" style="justify-content:flex-end"><button class="btn btn-primary" type="submit"><i class="fa-solid fa-key"></i> Mettre \xE0 jour</button></div></form>
      <div class="form-section" id="mfa-box"><h4><i class="fa-solid fa-shield-halved c-primary"></i> Double authentification (2FA)</h4>
        <p class="small muted">Prot\xE9gez votre compte : \xE0 chaque connexion, en plus du mot de passe, un code \xE0 6 chiffres g\xE9n\xE9r\xE9 par une application (Google Authenticator, Microsoft Authenticator, Authy\u2026) vous sera demand\xE9.</p>
        <div id="mfa-state" class="mt-1"><div class="spinner"></div></div></div>
      <div class="form-section"><h4>Mes acc\xE8s</h4>
        <p class="small">${esc(ROLES[p.role].label)} \u2014 ${esc(ROLES[p.role].desc)}.</p>
        ${p.role === "standard" ? perms.length ? `<div class="flex flex-wrap mt-1" style="gap:.35rem">${perms.map((m) => `<span class="tag" title="${[...p.permissions[m.key]].map((a) => ACTIONS[a]).join(", ")}">${esc(m.label)} \xB7 ${esc(p.permissions[m.key].toUpperCase())}</span>`).join("")}</div>` : '<p class="small muted">Aucun module autoris\xE9.</p>' : ""}
        <p class="tiny muted mt-1">Seul un administrateur peut modifier votre r\xF4le, votre site et vos autorisations.</p></div>
    </div>`;
    }
    function draw() {
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Mon compte</p><h1>Profil</h1></div></div>
      <div class="grid profile-grid">
        <div>${header()}</div>
        <div class="card solid">
          <div class="tabs" role="tablist">${[["infos", "fa-id-card", "Informations"], ["apparence", "fa-image", "Photo & avatar"], ["securite", "fa-shield-halved", "S\xE9curit\xE9"]].map(([k2, i, l]) => `<button role="tab" aria-selected="${tab === k2}" data-tab="${k2}" class="${tab === k2 ? "active" : ""}"><i class="fa-solid ${i}"></i> ${l}</button>`).join("")}</div>
          <div id="tab">${tab === "infos" ? infosTab() : tab === "apparence" ? apparenceTab() : securiteTab()}</div>
        </div>
      </div>`;
      bind();
    }
    const go = (t) => {
      tab = t;
      history.replaceState(null, "", `#/profil?tab=${t}`);
      draw();
    };
    function bind() {
      el.querySelectorAll("[data-tab],[data-goto]").forEach((b) => b.onclick = () => go(b.dataset.tab || b.dataset.goto));
      const fi = el.querySelector("#f-infos");
      if (fi) {
        const uIn = fi.querySelector("#p-user"), hint = fi.querySelector("#user-hint");
        uIn.addEventListener("input", () => {
          const v = uIn.value = uIn.value.toLowerCase().replace(/\s+/g, ".").normalize("NFD").replace(/[̀-ͯ]/g, "");
          const ok = !v || USERNAME_RE.test(v);
          uIn.setCustomValidity(ok ? "" : "Format invalide");
          hint.classList.toggle("c-danger", !ok);
        });
        fi.addEventListener("submit", async (e) => {
          e.preventDefault();
          if (!fi.reportValidity()) return;
          const btn = fi.querySelector("[type=submit]");
          btn.disabled = true;
          try {
            const prenom = fi.prenom.value.trim(), nom = fi.nom.value.trim().toUpperCase();
            const username = fi.username.value.trim() || null;
            if (username && username !== (u().username || "") && !await store.usernameAvailable(username)) {
              uIn.setCustomValidity("Ce nom d'utilisateur est d\xE9j\xE0 pris");
              fi.reportValidity();
              uIn.setCustomValidity("");
              throw new Error(`Le nom d'utilisateur \xAB ${username} \xBB est d\xE9j\xE0 pris.`);
            }
            await store.updateOwnProfile({
              prenom,
              nom,
              nom_complet: `${prenom} ${nom}`.trim(),
              username,
              telephone: fi.telephone.value.trim() || null,
              adresse: fi.adresse.value.trim() || null
            });
            store.log("modification", "profiles", "Profil mis \xE0 jour").catch(() => {
            });
            refreshUserChip();
            toast("Profil mis \xE0 jour");
            draw();
          } catch (err) {
            toast(friendly(err), "error", 5e3);
            btn.disabled = false;
          }
        });
      }
      const onFile = async (e) => {
        const f = e.target.files[0];
        if (!f) return;
        if (!f.type.startsWith("image/")) return toast("Choisissez une image", "error");
        try {
          draft.photo = await readFileAsDataURL(f, 512);
          draft.avatar = "photo";
          draw();
        } catch {
          toast("Impossible de lire cette image", "error");
        }
      };
      el.querySelector("#ph-file")?.addEventListener("change", onFile);
      el.querySelector("#ph-cam")?.addEventListener("change", onFile);
      el.querySelectorAll("[data-use]").forEach((b) => b.onclick = () => {
        draft.avatar = b.dataset.use;
        draw();
      });
      el.querySelector("[data-rm-photo]")?.addEventListener("click", async () => {
        if (!await confirmDialog({ title: "Supprimer la photo ?", message: "Vos initiales ou votre avatar seront affich\xE9s \xE0 la place.", confirmLabel: "Supprimer" })) return;
        draft.photo = null;
        if (draft.avatar === "photo") draft.avatar = "initiales";
        draw();
      });
      el.querySelector("[data-reset]")?.addEventListener("click", () => {
        draft = { photo: u().photo || null, avatar: u().avatar || (u().photo ? "photo" : null) };
        draw();
      });
      el.querySelector("[data-save-pic]")?.addEventListener("click", async (e) => {
        const btn = e.currentTarget;
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enregistrement\u2026';
        try {
          let photo = draft.photo;
          if (photo && photo.startsWith("data:")) photo = await store.uploadPhoto(`profils/${u().id}.jpg`, photo);
          await store.updateOwnProfile({ photo, avatar: draft.avatar || (photo ? "photo" : "initiales") });
          draft = { photo: u().photo || null, avatar: u().avatar };
          refreshUserChip();
          toast("Photo de profil mise \xE0 jour");
          draw();
        } catch (err) {
          toast(friendly(err), "error", 5e3);
          btn.disabled = false;
        }
      });
      el.querySelector("#f-email")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const f = e.currentTarget;
        if (!f.reportValidity()) return;
        const email = f.email.value.trim().toLowerCase();
        if (email === u().email.toLowerCase()) return toast("C'est d\xE9j\xE0 votre adresse actuelle", "info");
        if (!await confirmDialog({ title: "Changer d'adresse email ?", message: `Votre identifiant de connexion deviendra <b>${esc(email)}</b>.`, confirmLabel: "Confirmer", tone: "primary", icon: "fa-envelope" })) return;
        try {
          const r = await store.updateOwnEmail(email);
          refreshUserChip();
          toast(r.pending ? `Lien de confirmation envoy\xE9 \xE0 ${email}. Le changement sera effectif apr\xE8s validation.` : "Adresse email modifi\xE9e", "success", 7e3);
          f.reset();
          if (!r.pending) draw();
        } catch (err) {
          toast(friendly(err), "error", 6e3);
        }
      });
      if (el.querySelector("#mfa-state")) mfaSection(el.querySelector("#mfa-state"));
      const pw = el.querySelector("#f-pw");
      if (pw) {
        pw.p1.addEventListener("input", () => {
          const v = pw.p1.value;
          let sc = 0;
          if (v.length >= 8) sc++;
          if (v.length >= 12) sc++;
          if (/[A-Z]/.test(v) && /[a-z]/.test(v)) sc++;
          if (/\d/.test(v)) sc++;
          if (/[^\w]/.test(v)) sc++;
          const m = pw.querySelector("#pw-meter");
          m.style.width = sc / 5 * 100 + "%";
          m.style.background = sc < 2 ? "var(--danger)" : sc < 4 ? "var(--warning)" : "var(--success)";
          pw.querySelector("#pw-hint").textContent = ["Trop court", "Faible", "Moyen", "Correct", "Fort", "Tr\xE8s fort"][sc];
        });
        pw.addEventListener("submit", async (e) => {
          e.preventDefault();
          if (!pw.reportValidity()) return;
          if (pw.p1.value !== pw.p2.value) return toast("Les mots de passe ne correspondent pas", "error");
          try {
            await store.updateOwnPassword(pw.p1.value);
            toast("Mot de passe modifi\xE9");
            pw.reset();
            pw.querySelector("#pw-meter").style.width = "0";
          } catch (err) {
            toast(friendly(err), "error", 5e3);
          }
        });
      }
    }
    draw();
  }
  async function mfaSection(box2) {
    const mfa = store.mfa;
    if (!mfa) {
      box2.innerHTML = '<p class="small muted">Disponible avec la base Supabase (non disponible en mode d\xE9veloppement local).</p>';
      return;
    }
    const { data, error } = await mfa.listFactors();
    if (error) {
      box2.innerHTML = `<p class="small c-danger">${esc(error.message)}</p>`;
      return;
    }
    const active = (data?.totp || []).find((f) => f.status === "verified");
    if (active) {
      box2.innerHTML = `<div class="list-item" style="background:var(--success-100)"><i class="fa-solid fa-circle-check c-success"></i><span class="grow"><b>Activ\xE9e</b><span>Application : ${esc(active.friendly_name || "Authentificateur")} \xB7 depuis le ${new Date(active.created_at).toLocaleDateString("fr-FR")}</span></span>
      <button class="btn btn-sm btn-ghost" id="mfa-off"><i class="fa-solid fa-power-off"></i> D\xE9sactiver</button></div>`;
      box2.querySelector("#mfa-off").onclick = async () => {
        if (!await confirmDialog({ title: "D\xE9sactiver la double authentification ?", message: "Votre compte ne sera plus prot\xE9g\xE9 que par le mot de passe.", confirmLabel: "D\xE9sactiver" })) return;
        const { error: e } = await mfa.unenroll({ factorId: active.id });
        if (e) return toast(e.message, "error");
        toast("Double authentification d\xE9sactiv\xE9e");
        mfaSection(box2);
      };
      return;
    }
    box2.innerHTML = `<div class="list-item"><i class="fa-solid fa-circle-exclamation c-warning"></i><span class="grow"><b>Non activ\xE9e</b><span>Recommand\xE9 pour les comptes Direction, chefs de centre et caisse.</span></span><button class="btn btn-sm btn-primary" id="mfa-on"><i class="fa-solid fa-shield-halved"></i> Activer</button></div>`;
    box2.querySelector("#mfa-on").onclick = async () => {
      for (const f of (data?.totp || []).filter((x) => x.status !== "verified")) await mfa.unenroll({ factorId: f.id }).catch(() => {
      });
      const { data: en, error: e } = await mfa.enroll({ factorType: "totp", friendlyName: `C-Tech MyAdmin ${(/* @__PURE__ */ new Date()).toLocaleDateString("fr-FR")}` });
      if (e) return toast(e.message, "error", 6e3);
      box2.innerHTML = `<div class="mfa-setup"><div class="mfa-qr"><img src="${esc(en.totp.qr_code)}" alt="QR code \xE0 scanner"></div>
      <div class="stack"><p class="small"><b>1.</b> Ouvrez votre application d'authentification et scannez ce QR code.<br><span class="muted">Ou saisissez la cl\xE9 : <code style="word-break:break-all">${esc(en.totp.secret)}</code></span></p>
      <p class="small"><b>2.</b> Saisissez le code \xE0 6 chiffres affich\xE9 :</p>
      <form id="mfa-v" class="flex" style="gap:.5rem"><input class="input otp-input" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required style="max-width:12rem;font-size:1.3rem" autocomplete="one-time-code">
      <button class="btn btn-primary">V\xE9rifier et activer</button></form><button class="btn btn-ghost btn-sm" id="mfa-x" type="button">Annuler</button></div></div>`;
      box2.querySelector("#mfa-x").onclick = async () => {
        await mfa.unenroll({ factorId: en.id }).catch(() => {
        });
        mfaSection(box2);
      };
      box2.querySelector("#mfa-v").onsubmit = async (ev) => {
        ev.preventDefault();
        if (!ev.target.reportValidity()) return;
        const { error: ve } = await mfa.challengeAndVerify({ factorId: en.id, code: ev.target.code.value.trim() });
        if (ve) return toast("Code incorrect, r\xE9essayez", "error");
        toast("Double authentification activ\xE9e \u2714");
        mfaSection(box2);
      };
    };
  }
  function friendly(err) {
    const m = String(err?.message || err);
    if (/profiles_username_key|duplicate key/i.test(m)) return "Ce nom d'utilisateur est d\xE9j\xE0 pris.";
    if (/username_format/i.test(m)) return "Nom d'utilisateur invalide (3 \xE0 30 caract\xE8res : a-z, 0-9, . _ -).";
    if (/same.*password|should be different/i.test(m)) return "Le nouveau mot de passe doit \xEAtre diff\xE9rent de l'ancien.";
    if (/weak|at least/i.test(m)) return "Mot de passe trop faible : 8 caract\xE8res minimum, avec chiffres et lettres.";
    return m;
  }
  var USERNAME_RE;
  var init_profil = __esm({
    "public/js/pages/profil.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_avatars();
      init_app();
      USERNAME_RE = /^[a-z0-9._-]{3,30}$/;
    }
  });

  // public/js/pages/login.js
  var login_exports = {};
  __export(login_exports, {
    render: () => render21
  });
  async function render21({ el }) {
    document.title = "Connexion \xB7 C-Tech MyAdmin";
    el.innerHTML = `
  <div class="auth">
    <section class="auth-visual" aria-hidden="true">
      <div class="slides">${PHOTOS.map((p, i2) => `<img src="${p}" alt="" class="${i2 === 0 ? "on" : ""}">`).join("")}</div>
      <span class="badge plain" style="background:rgba(255,255,255,.18);color:#fff;align-self:flex-start;margin-bottom:1rem"><i class="fa-solid fa-award"></i> Agr\xE9ment d\xE9finitif N\xB0 0360/METP-CAB/DGAS/DEPETP</span>
      <h2>Former aujourd'hui les professionnels de demain.</h2>
      <p><b>C-Tech MyAdmin</b>, la plateforme d'administration de l'Institut Congo Technologie \u2014 inscriptions, scolarit\xE9, finances et dipl\xF4mes de tous nos sites de Brazzaville et Pointe-Noire.</p>
      <div class="auth-stats">
        <div><b>4</b><span>secteurs de formation</span></div>
        <div><b>19</b><span>fili\xE8res professionnelles</span></div>
        <div><b>6 / 10</b><span>mois de formation</span></div>
      </div>
    </section>
    <section class="auth-form">
      <div class="auth-card">
        <img class="logo" src="assets/img/logo.png" alt="Logo C-Tech MyAdmin" width="88" height="88">
        <p class="small bold" style="letter-spacing:.08em;color:var(--primary);margin-bottom:.4rem">C-TECH <span style="color:var(--accent)">MYADMIN</span></p>
        <h1>Bienvenue \u{1F44B}</h1>
        <p class="sub">Connectez-vous \xE0 votre espace d'administration.</p>
        <form id="login" class="stack" novalidate>
          <div class="field"><label for="email">Adresse email</label>
            <input class="input" id="email" name="email" type="email" autocomplete="username" required placeholder="nom@ctech.cg"></div>
          <div class="field"><label for="password">Mot de passe</label>
            <div style="position:relative"><input class="input" id="password" name="password" type="password" autocomplete="current-password" required placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" style="padding-right:3rem">
            <button type="button" class="icon-btn sm" id="toggle-pw" style="position:absolute;right:.4rem;top:50%;transform:translateY(-50%);border:0" aria-label="Afficher le mot de passe"><i class="fa-regular fa-eye"></i></button></div></div>
          <button class="btn btn-primary btn-lg btn-block" type="submit"><i class="fa-solid fa-right-to-bracket"></i> Se connecter</button>
        </form>
        <p class="tiny muted mt-2"><i class="fa-solid fa-lock"></i> Mot de passe oubli\xE9 ? Contactez votre administrateur de site.</p>
        <p class="tiny muted mt-3 text-center">\xA9 ${(/* @__PURE__ */ new Date()).getFullYear()} C-Tech MyAdmin \xB7 Institut Congo Technologie \xB7 Brazzaville \xB7 Pointe-Noire</p>
      </div>
    </section>
  </div>`;
    const imgs = el.querySelectorAll(".slides img");
    let i = 0;
    const timer = setInterval(() => {
      imgs[i].classList.remove("on");
      i = (i + 1) % imgs.length;
      imgs[i].classList.add("on");
    }, 5e3);
    const form2 = el.querySelector("#login");
    el.querySelector("#toggle-pw").onclick = (e) => {
      const pw = form2.password;
      pw.type = pw.type === "password" ? "text" : "password";
      e.currentTarget.innerHTML = `<i class="fa-regular ${pw.type === "password" ? "fa-eye" : "fa-eye-slash"}"></i>`;
    };
    form2.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form2.reportValidity()) return;
      const btn = form2.querySelector("button[type=submit]");
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Connexion\u2026';
      try {
        const u = await store.signIn(form2.email.value, form2.password.value);
        clearInterval(timer);
        toast(`Bienvenue, ${u.nom_complet}`);
        const next = sessionStorage.getItem("ctech.next");
        sessionStorage.removeItem("ctech.next");
        el.innerHTML = "";
        location.hash = next && !next.includes("connexion") ? next : "#/tableau-de-bord";
        if (location.hash === (next || "#/tableau-de-bord")) window.dispatchEvent(new HashChangeEvent("hashchange"));
      } catch (err) {
        if (err.code === "MFA_REQUIRED") {
          clearInterval(timer);
          return mfaStep(el, err.factorId);
        }
        toast(err.message, "error", 5e3);
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Se connecter';
      }
    });
    return () => clearInterval(timer);
  }
  function mfaStep(el, factorId) {
    const card = el.querySelector("#login").parentElement;
    card.innerHTML = `<div class="text-center"><div class="dialog-icon tone-primary" style="margin:0 auto 1rem"><i class="fa-solid fa-shield-halved"></i></div>
    <h2>Double authentification</h2><p class="muted small">Saisissez le code \xE0 6 chiffres affich\xE9 dans votre application d'authentification (Google Authenticator, Microsoft Authenticator\u2026).</p></div>
    <form id="mfa" class="stack mt-2"><input class="input otp-input" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required placeholder="000000" aria-label="Code \xE0 6 chiffres">
    <button class="btn btn-primary btn-block" type="submit"><i class="fa-solid fa-unlock"></i> V\xE9rifier</button>
    <button class="btn btn-ghost btn-block" type="button" id="mfa-cancel">Annuler</button></form>`;
    const f = card.querySelector("#mfa");
    f.code.focus();
    card.querySelector("#mfa-cancel").onclick = async () => {
      await store.signOut();
      location.reload();
    };
    f.onsubmit = async (e) => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      const b = f.querySelector("[type=submit]");
      b.disabled = true;
      try {
        const u = await store.verifyMfa(factorId, f.code.value);
        toast(`Bienvenue, ${u.nom_complet}`);
        const next = sessionStorage.getItem("ctech.next");
        sessionStorage.removeItem("ctech.next");
        el.innerHTML = "";
        location.hash = next && !next.includes("connexion") ? next : "#/tableau-de-bord";
        window.dispatchEvent(new HashChangeEvent("hashchange"));
      } catch (err) {
        toast(err.message, "error", 5e3);
        b.disabled = false;
        f.code.select();
      }
    };
  }
  var PHOTOS;
  var init_login = __esm({
    "public/js/pages/login.js"() {
      init_store();
      init_ui();
      init_utils();
      PHOTOS = [1, 2, 3, 4, 5].map((i) => `assets/img/ceremonie-${i}.jpg`);
    }
  });

  // public/js/pages/notifications.js
  var notifications_exports = {};
  __export(notifications_exports, {
    render: () => render22
  });
  async function render22({ el, app: app2 }) {
    const state = { tab: "non_lues", type: "", q: "" };
    let list2 = await myNotifications(true);
    const draw = () => {
      const unread = list2.filter((n) => !n.lu_at).length;
      const q = normalize(state.q);
      const rows = list2.filter((n) => (state.tab === "toutes" || (state.tab === "non_lues" ? !n.lu_at : n.lu_at)) && (!state.type || n.type === state.type) && (!q || normalize(`${n.titre} ${n.message}`).includes(q)));
      const byType = Object.entries(TYPES_NOTIF).map(([k2, t]) => [k2, t, list2.filter((n) => n.type === k2 && !n.lu_at).length]);
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Tout ce qui vous concerne, en temps r\xE9el</p><h1>Notifications</h1></div>
        <div class="page-actions">
          <button class="btn btn-ghost" id="read-all" ${unread ? "" : "disabled"}><i class="fa-solid fa-check-double"></i> Tout marquer comme lu</button>
          <button class="btn btn-ghost" id="purge"><i class="fa-regular fa-trash-can"></i> Supprimer les lues</button>
          ${isSuper() || isAdmin() ? '<button class="btn btn-primary" id="send"><i class="fa-solid fa-paper-plane"></i> Envoyer une notification</button>' : ""}
        </div></div>
      ${isSuper() ? `<div class="card solid mb-2 flex flex-wrap between" style="gap:.75rem"><div><b><i class="fa-solid fa-chart-line c-primary"></i> R\xE9sum\xE9 du jour pour le DG</b><p class="small muted">Encaissements, d\xE9caissements, Fonds DG, cl\xF4tures et validations en attente \u2014 \xE0 envoyer par WhatsApp, SMS ou e-mail.</p></div>
        <button class="btn btn-soft" id="resume"><i class="fa-brands fa-whatsapp"></i> Pr\xE9parer le r\xE9sum\xE9</button></div>` : ""}
      <div class="grid" style="grid-template-columns:minmax(0,15rem) minmax(0,1fr);gap:1rem" id="ngrid">
        <div class="card solid stack" style="align-self:start">
          <button class="notif-filter ${!state.type ? "active" : ""}" data-type=""><i class="fa-solid fa-inbox"></i> Toutes cat\xE9gories <span class="tag">${unread}</span></button>
          ${byType.map(([k2, t, n]) => `<button class="notif-filter ${state.type === k2 ? "active" : ""}" data-type="${k2}"><i class="fa-solid ${t.icon}"></i> ${t.label} ${n ? `<span class="tag">${n}</span>` : ""}</button>`).join("")}
        </div>
        <div class="card solid">
          <div class="filters mb-2">
            <div class="segmented">${[["non_lues", `Non lues (${unread})`], ["lues", `Lues (${list2.length - unread})`], ["toutes", `Toutes (${list2.length})`]].map(([k2, l]) => `<button data-tab="${k2}" class="${state.tab === k2 ? "active" : ""}">${l}</button>`).join("")}</div>
            <div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Rechercher\u2026" value="${esc(state.q)}" aria-label="Rechercher"></div>
          </div>
          <div class="notif-list big">${rows.length ? rows.map(notifRow).join("") : empty(state.tab === "non_lues" ? "Aucune notification non lue \u2014 vous \xEAtes \xE0 jour" : "Aucune notification", "fa-bell-slash")}</div>
        </div>
      </div>`;
      if (innerWidth < 900) el.querySelector("#ngrid").style.gridTemplateColumns = "1fr";
    };
    draw();
    const reload = async () => {
      list2 = await myNotifications(true);
      draw();
    };
    el.addEventListener("click", async (e) => {
      const t = e.target.closest("[data-tab]");
      if (t) {
        state.tab = t.dataset.tab;
        draw();
        return;
      }
      const ty = e.target.closest("[data-type]");
      if (ty) {
        state.type = ty.dataset.type;
        draw();
        return;
      }
      const r = e.target.closest("[data-notif]");
      if (r) {
        openNotification(list2.find((n) => n.id === r.dataset.notif), { onChange: reload });
        setTimeout(draw, 50);
        return;
      }
      if (e.target.closest("#read-all")) {
        await markRead(list2.filter((n) => !n.lu_at).map((n) => n.id));
        toast("Toutes les notifications sont marqu\xE9es comme lues");
        return reload();
      }
      if (e.target.closest("#purge")) {
        const lues = list2.filter((n) => n.lu_at);
        if (!lues.length) return toast("Aucune notification lue \xE0 supprimer", "info");
        if (!await confirmDialog({ title: `Supprimer ${lues.length} notification(s) lue(s) ?`, confirmLabel: "Supprimer" })) return;
        for (const n of lues) {
          try {
            await store.remove("notifications", n.id);
          } catch {
          }
        }
        toast("Notifications supprim\xE9es");
        await refreshBell();
        return reload();
      }
      if (e.target.closest("#send")) return sendForm(app2);
      if (e.target.closest("#resume")) return resumeDG(app2);
    });
    el.addEventListener("input", (e) => {
      if (e.target.id === "q") {
        state.q = e.target.value;
        draw();
        const i = el.querySelector("#q");
        i.focus();
        i.setSelectionRange(state.q.length, state.q.length);
      }
    });
    return store.on((t) => {
      if (t === "notifications") reload();
    });
  }
  function sendForm(app2) {
    const u = me();
    const sites = app2.sites.filter((s) => isSuper() || s.id === u.site_id);
    formModal({
      title: '<i class="fa-solid fa-paper-plane c-primary"></i> Envoyer une notification',
      submitLabel: "Envoyer",
      body: `<div class="form-grid">
      <div class="field full"><label for="n-cible">Destinataires *</label><select class="select" id="n-cible" name="cible">
        ${isSuper() ? '<option value="all">Tous les utilisateurs (tous les sites)</option>' : ""}
        <option value="site">Tout le personnel d'un site</option><option value="site_admins">Les chefs de centre d'un site</option>${isSuper() ? '<option value="supers">Les Super Administrateurs</option>' : ""}</select></div>
      <div class="field full" id="n-site-f"><label for="n-site">Site</label><select class="select" id="n-site" name="site">${sites.map((s) => `<option value="${s.id}">${esc(s.nom)} \u2014 ${esc(s.ville)}</option>`).join("")}</select></div>
      <div class="field"><label for="n-niv">Niveau</label><select class="select" id="n-niv" name="niveau">${Object.entries(NIVEAUX).map(([k2, v]) => `<option value="${k2}">${v.label}</option>`).join("")}</select></div>
      <div class="field full"><label for="n-t">Titre *</label><input class="input" id="n-t" name="titre" required maxlength="120"></div>
      <div class="field full"><label for="n-m">Message *</label><textarea class="input" id="n-m" name="message" rows="4" required></textarea></div>
    </div>`,
      onMount(f) {
        const c = f.querySelector("#n-cible");
        const s = () => f.querySelector("#n-site-f").classList.toggle("hidden", ["all", "supers"].includes(c.value));
        c.onchange = s;
        s();
      },
      async onSubmit(f) {
        const n = await store.rpc("envoyer_notification", { p_cible: f.cible.value, p_site: ["all", "supers"].includes(f.cible.value) ? null : f.site.value, p_titre: f.titre.value.trim(), p_message: f.message.value.trim(), p_niveau: f.niveau.value });
        toast(`Notification envoy\xE9e \xE0 ${n} utilisateur(s)`);
        store.invalidate("notifications");
        refreshBell();
      }
    });
  }
  async function resumeDG(app2) {
    const today = iso();
    const [payments, expenses, clotures, demandes, transferts, students, settings] = await Promise.all([
      store.all("payments"),
      store.all("expenses"),
      store.all("clotures").catch(() => []),
      store.all("demandes_decaissement").catch(() => []),
      store.all("fonds_dg_transferts").catch(() => []),
      store.all("students"),
      store.settings()
    ]);
    const lines = [`*Institut C-Tech \u2014 R\xE9sum\xE9 du ${(/* @__PURE__ */ new Date()).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}*`, ""];
    let tEnc = 0, tDec = 0, tDg = 0;
    for (const s of app2.sites.filter((x) => x.actif !== false)) {
      const p = payments.filter((x) => x.site_id === s.id && x.date_paiement === today), d = expenses.filter((x) => x.site_id === s.id && x.date_depense === today);
      const enc = sum(p, netMontant), dec = sum(d, (x) => x.montant), dg = sum(p, partDG);
      tEnc += enc;
      tDec += dec;
      tDg += dg;
      const c = clotures.find((x) => x.site_id === s.id && x.date === today);
      const ins = students.filter((x) => x.site_id === s.id && x.date_inscription === today).length;
      if (!p.length && !d.length && !ins) continue;
      lines.push(`\u{1F4CD} *${s.nom}* : +${num(enc)} / \u2212${num(dec)} FCFA \xB7 Fonds DG ${num(dg)}${ins ? ` \xB7 ${ins} inscription(s)` : ""} \xB7 Caisse ${c ? c.statut === "validee" ? "cl\xF4tur\xE9e \u2705" : "cl\xF4ture \xE0 valider" : "non cl\xF4tur\xE9e \u26A0\uFE0F"}${c?.ecart ? ` (\xE9cart ${num(c.ecart)})` : ""}`);
    }
    lines.push("", `\u{1F4B0} Encaissements : *${num(tEnc)} FCFA*`, `\u{1F4B8} D\xE9caissements : *${num(tDec)} FCFA*`, `\u{1F3E6} Part Fonds DG du jour : *${num(tDg)} FCFA*`, `\u{1F4CA} Caisse principale du jour : *${num(tEnc - tDg - tDec)} FCFA*`);
    const soldeDG = sum(payments, partDG) - sum(transferts, (t) => t.montant);
    lines.push(`\u{1F510} Solde Fonds sp\xE9cial DG : *${num(soldeDG)} FCFA*`);
    const att = demandes.filter((x) => x.statut === "en_attente");
    if (att.length) lines.push(`\u23F3 ${att.length} d\xE9caissement(s) \xE0 valider : ${num(sum(att, (x) => x.montant))} FCFA`);
    lines.push("", "\u2014 C-Tech MyAdmin");
    const text = lines.join("\n");
    const tel2 = (settings.telephone_dg || "").replace(/\D/g, "");
    formModal({
      title: '<i class="fa-solid fa-chart-line c-primary"></i> R\xE9sum\xE9 du jour pour le DG',
      submitLabel: "Copier le texte",
      size: "lg",
      body: `<textarea class="input" id="rs" rows="16" style="font-family:inherit;font-size:.85rem">${esc(text)}</textarea>
      <div class="flex flex-wrap mt-2" style="gap:.5rem">
        <a class="btn btn-soft" target="_blank" rel="noopener" id="wa" href="https://wa.me/${tel2}?text=${encodeURIComponent(text)}"><i class="fa-brands fa-whatsapp"></i> WhatsApp${tel2 ? "" : " (choisir le contact)"}</a>
        <a class="btn btn-ghost" id="sms" href="sms:${tel2 ? "+" + tel2 : ""}?body=${encodeURIComponent(text.replace(/\*/g, ""))}"><i class="fa-solid fa-comment-sms"></i> SMS</a>
        <a class="btn btn-ghost" id="mail" href="mailto:${esc(settings.email_dg || "")}?subject=${encodeURIComponent("R\xE9sum\xE9 du jour \u2014 Institut C-Tech")}&body=${encodeURIComponent(text.replace(/\*/g, ""))}"><i class="fa-regular fa-envelope"></i> E-mail</a>
      </div>${!tel2 ? `<p class="tiny muted mt-1">Renseignez le t\xE9l\xE9phone et l'e-mail du DG dans Param\xE8tres \u2192 Institut pour pr\xE9-remplir le destinataire.</p>` : ""}`,
      onMount(f) {
        const ta = f.querySelector("#rs");
        ta.oninput = () => {
          const t = ta.value;
          f.querySelector("#wa").href = `https://wa.me/${tel2}?text=${encodeURIComponent(t)}`;
          f.querySelector("#sms").href = `sms:${tel2 ? "+" + tel2 : ""}?body=${encodeURIComponent(t.replace(/\*/g, ""))}`;
          f.querySelector("#mail").href = `mailto:${settings.email_dg || ""}?subject=${encodeURIComponent("R\xE9sum\xE9 du jour \u2014 Institut C-Tech")}&body=${encodeURIComponent(t.replace(/\*/g, ""))}`;
        };
      },
      async onSubmit(f) {
        await navigator.clipboard.writeText(f.querySelector("#rs").value);
        toast("R\xE9sum\xE9 copi\xE9");
      }
    });
  }
  var init_notifications = __esm({
    "public/js/pages/notifications.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_notify();
      init_domain();
    }
  });

  // public/js/pages/alertes.js
  var alertes_exports = {};
  __export(alertes_exports, {
    render: () => render23
  });
  async function render23({ el, app: app2 }) {
    const manage = isSuper() || isAdmin();
    let tab = "avenir";
    let [alertes, vues, profiles] = await Promise.all([store.all("alertes", { force: true }), store.all("alertes_vues", { force: true }).catch(() => []), store.all("profiles")]);
    const draw = () => {
      const now = Date.now();
      const list2 = alertes.filter((a) => tab === "avenir" ? !a.annulee && new Date(a.date_reunion) > now : tab === "passees" ? new Date(a.date_reunion) <= now : a.annulee).sort((a, b) => tab === "avenir" ? a.date_reunion.localeCompare(b.date_reunion) : b.date_reunion.localeCompare(a.date_reunion));
      const nAv = alertes.filter((a) => !a.annulee && new Date(a.date_reunion) > now).length;
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Convocations et annonces diffus\xE9es \xE0 tout le personnel</p><h1>Centre d'alertes</h1></div>
        <div class="page-actions">${nAv ? '<button class="btn btn-ghost" id="replay"><i class="fa-solid fa-rotate"></i> Revoir les rappels</button>' : ""}
          ${manage ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-bullhorn"></i> Nouvelle alerte / r\xE9union</button>' : ""}</div></div>
      <div class="card solid">
        <div class="segmented mb-2">${[["avenir", `\xC0 venir (${nAv})`], ["passees", "Pass\xE9es"], ["annulees", "Annul\xE9es"]].map(([k2, l]) => `<button data-tab="${k2}" class="${tab === k2 ? "active" : ""}">${l}</button>`).join("")}</div>
        ${list2.length ? `<div class="alert-cards">${list2.map((a) => card(a)).join("")}</div>` : empty(tab === "avenir" ? "Aucune r\xE9union programm\xE9e" : "Rien \xE0 afficher", "fa-bullhorn", manage && tab === "avenir" ? '<button class="btn btn-primary" data-add2>Convoquer une r\xE9union</button>' : "")}
      </div>`;
    };
    const card = (a) => {
      const [lbl, ico, tone] = TYPES2[a.type] || TYPES2.info;
      const d = new Date(a.date_reunion);
      const mine = isSuper() || a.created_by === me().id;
      const v = vues.filter((x) => x.alerte_id === a.id);
      const target = a.site_ids ? a.site_ids.map((id) => app2.siteName(id)).join(", ") : "Tous les sites";
      return `<div class="alert-card tone-border-${tone} ${a.annulee ? "annulee" : ""}">
      <div class="alert-date"><b>${d.getDate()}</b><span>${d.toLocaleDateString("fr-FR", { month: "short" })}</span><small>${d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</small></div>
      <div class="grow"><div class="flex flex-wrap" style="gap:.35rem"><span class="badge tone-${tone}"><i class="fa-solid ${ico}"></i> ${lbl}</span>${a.annulee ? '<span class="badge tone-danger plain">Annul\xE9e</span>' : ""}<span class="badge tone-primary plain"><i class="fa-solid fa-location-dot"></i> ${esc(target)}</span></div>
        <h3 style="margin:.4rem 0 .2rem">${esc(a.titre)}</h3>${a.message ? `<p class="small">${esc(a.message)}</p>` : ""}
        <p class="small muted">${d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} \xE0 ${d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}${a.lieu ? ` \xB7 ${esc(a.lieu)}` : ""}${a.lien_visio ? ` \xB7 <a href="${esc(a.lien_visio)}" target="_blank" rel="noopener">visioconf\xE9rence</a>` : ""}</p>
        <p class="tiny muted">Par ${esc(a.created_by_nom || "\u2014")}${mine ? ` \xB7 <button class="link-btn" data-vues="${a.id}"><i class="fa-regular fa-eye"></i> ${v.filter((x) => x.confirme).length} confirmation(s), ${v.length} vu(s)</button>` : ""}</p></div>
      ${mine && manage && !a.annulee ? `<div class="actions"><button class="icon-btn sm" data-edit="${a.id}" title="Modifier / reporter" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>
        ${new Date(a.date_reunion) > Date.now() ? `<button class="icon-btn sm" data-cancel="${a.id}" title="Annuler la r\xE9union" aria-label="Annuler"><i class="fa-solid fa-ban c-danger"></i></button>` : ""}</div>` : ""}
    </div>`;
    };
    draw();
    const reload = async () => {
      [alertes, vues] = await Promise.all([store.all("alertes", { force: true }), store.all("alertes_vues", { force: true }).catch(() => [])]);
      draw();
    };
    el.addEventListener("click", async (e) => {
      const t = e.target.closest("[data-tab]");
      if (t) {
        tab = t.dataset.tab;
        draw();
        return;
      }
      if (e.target.closest("#add,[data-add2]")) return form(null, app2, reload);
      if (e.target.closest("#replay")) {
        await showAlertPopups({ force: true });
        return;
      }
      const ed = e.target.closest("[data-edit]");
      if (ed) return form(alertes.find((a) => a.id === ed.dataset.edit), app2, reload);
      const c = e.target.closest("[data-cancel]");
      if (c) {
        const a = alertes.find((x) => x.id === c.dataset.cancel);
        if (!await confirmDialog({ title: "Annuler cette r\xE9union ?", message: `\xAB ${esc(a.titre)} \xBB \u2014 tous les destinataires seront notifi\xE9s.`, confirmLabel: "Annuler la r\xE9union" })) return;
        try {
          await store.update("alertes", a.id, { annulee: true });
          toast("R\xE9union annul\xE9e \u2014 destinataires notifi\xE9s");
          reload();
        } catch (err) {
          toast(err.message, "error");
        }
      }
      const v = e.target.closest("[data-vues]");
      if (v) {
        const a = alertes.find((x) => x.id === v.dataset.vues);
        const vv = vues.filter((x) => x.alerte_id === a.id);
        const concerned = profiles.filter((p) => p.actif !== false && (!a.site_ids || p.role === "super_admin" || a.site_ids.includes(p.site_id)));
        modal({
          title: `<i class="fa-regular fa-eye"></i> Accus\xE9s de lecture \u2014 ${esc(a.titre)}`,
          size: "lg",
          body: `<div class="table-wrap"><table class="table"><thead><tr><th>Utilisateur</th><th>Site</th><th>Statut</th><th>Affichages</th><th>Derni\xE8re vue</th></tr></thead><tbody>
          ${concerned.map((p) => {
            const x = vv.find((y) => y.user_id === p.id);
            return `<tr><td><b>${esc(p.nom_complet)}</b><div class="tiny muted">${esc(p.fonction || "")}</div></td><td>${esc(app2.siteName(p.site_id) === "\u2014" ? "Direction" : app2.siteName(p.site_id))}</td>
            <td>${x?.confirme ? '<span class="badge tone-success">Confirm\xE9</span>' : x ? '<span class="badge tone-warning">Vu</span>' : '<span class="badge tone-danger plain">Pas encore vu</span>'}</td><td>${x?.vues || 0}</td><td class="small">${x ? new Date(x.derniere_vue).toLocaleString("fr-FR") : "\u2014"}</td></tr>`;
          }).join("")}
          </tbody></table></div>`,
          footer: '<button class="btn btn-primary" data-close>Fermer</button>'
        });
      }
    });
    return store.on((t) => {
      if (t === "alertes" || t === "alertes_vues") reload();
    });
  }
  function form(a, app2, onDone) {
    const isNew = !a;
    const u = me();
    const sites = isSuper() ? app2.sites.filter((s) => s.actif !== false) : app2.sites.filter((s) => s.id === u.site_id);
    const d0 = a ? new Date(a.date_reunion) : (() => {
      const x = /* @__PURE__ */ new Date();
      x.setDate(x.getDate() + 1);
      x.setHours(10, 0, 0, 0);
      return x;
    })();
    formModal({
      title: isNew ? '<i class="fa-solid fa-bullhorn c-primary"></i> Nouvelle alerte / r\xE9union' : '<i class="fa-solid fa-pen c-primary"></i> Modifier / reporter',
      submitLabel: isNew ? "Diffuser \xE0 tous" : "Enregistrer",
      size: "lg",
      body: `<div class="form-grid">
      <div class="field"><label for="a-type">Type *</label><select class="select" id="a-type" name="type">${Object.entries(TYPES2).map(([k2, [l]]) => `<option value="${k2}" ${a?.type === k2 ? "selected" : ""}>${l}</option>`).join("")}</select></div>
      <div class="field"><label for="a-date">Date et heure *</label><input class="input" type="datetime-local" id="a-date" name="date" required value="${localInput(d0)}" min="${localInput(/* @__PURE__ */ new Date())}"></div>
      <div class="field full"><label for="a-titre">Objet *</label><input class="input" id="a-titre" name="titre" required maxlength="140" value="${esc(a?.titre || "")}" placeholder="Ex. R\xE9union du personnel \u2014 bilan du mois"></div>
      <div class="field full"><label for="a-msg">Message / ordre du jour</label><textarea class="input" id="a-msg" name="message" rows="4">${esc(a?.message || "")}</textarea></div>
      <div class="field"><label for="a-lieu">Lieu</label><input class="input" id="a-lieu" name="lieu" value="${esc(a?.lieu || "")}" placeholder="Salle de r\xE9union, site de Poto-Poto"></div>
      <div class="field"><label for="a-visio">Lien de visioconf\xE9rence</label><input class="input" type="url" id="a-visio" name="lien_visio" value="${esc(a?.lien_visio || "")}" placeholder="https://meet\u2026"></div>
      <div class="field full"><label>Destinataires *</label>
        ${isSuper() ? `<label class="chip-check"><input type="checkbox" id="a-all" ${!a || !a.site_ids ? "checked" : ""}> Tous les sites (tout le personnel)</label>` : ""}
        <div class="flex flex-wrap mt-1" id="a-sites" style="gap:.4rem">${sites.map((s) => `<label class="chip-check"><input type="checkbox" value="${s.id}" ${!isSuper() || a?.site_ids?.includes(s.id) ? "checked" : ""} ${!isSuper() ? "disabled" : ""}> ${esc(s.nom)}</label>`).join("")}</div></div>
    </div>
    <p class="small muted mt-1"><i class="fa-solid fa-circle-info"></i> Chaque destinataire re\xE7oit une notification imm\xE9diate, un pop-up s'affiche sur l'\xE9cran des utilisateurs connect\xE9s, puis \xE0 chaque ouverture de l'application jusqu'\xE0 la date de la r\xE9union. Rappel automatique la veille.</p>`,
      onMount(f) {
        const all = f.querySelector("#a-all");
        const s = () => f.querySelector("#a-sites").classList.toggle("hidden", !!all?.checked);
        if (all) {
          all.onchange = s;
          s();
        }
      },
      async onSubmit(f) {
        const date = new Date(f.date.value);
        if (!(date > /* @__PURE__ */ new Date())) throw new Error("La date doit \xEAtre dans le futur.");
        const all = isSuper() && f.querySelector("#a-all").checked;
        const site_ids = isSuper() ? all ? null : [...f.querySelectorAll("#a-sites input:checked")].map((i) => i.value) : [u.site_id];
        if (site_ids && !site_ids.length) throw new Error("Choisissez au moins un site.");
        const row = { type: f.type.value, titre: f.titre.value.trim(), message: f.message.value.trim() || null, lieu: f.lieu.value.trim() || null, lien_visio: f.lien_visio.value.trim() || null, date_reunion: date.toISOString(), site_ids };
        if (isNew) {
          await store.insert("alertes", row);
          toast("Alerte diffus\xE9e \xE0 tous les destinataires");
        } else {
          await store.update("alertes", a.id, row);
          toast("Alerte mise \xE0 jour \u2014 destinataires notifi\xE9s");
        }
        await onDone();
      }
    });
  }
  var TYPES2, pad, localInput;
  var init_alertes = __esm({
    "public/js/pages/alertes.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_notify();
      TYPES2 = { reunion: ["R\xE9union", "fa-people-group", "primary"], info: ["Annonce", "fa-bullhorn", "info"], urgent: ["Alerte urgente", "fa-triangle-exclamation", "danger"] };
      pad = (n) => String(n).padStart(2, "0");
      localInput = (d) => {
        const x = new Date(d);
        return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}T${pad(x.getHours())}:${pad(x.getMinutes())}`;
      };
    }
  });

  // public/js/pages/clotures.js
  var clotures_exports = {};
  __export(clotures_exports, {
    calcCaisse: () => calcCaisse,
    render: () => render24
  });
  function calcCaisse(site_id, date, payments, expenses) {
    const P = payments.filter((p) => p.site_id === site_id && p.date_paiement === date);
    const E = expenses.filter((e) => e.site_id === site_id && e.date_depense === date);
    const encEsp = sum(P.filter((p) => p.mode === "especes"), netMontant), dgEsp = sum(P.filter((p) => p.mode === "especes"), partDG), decEsp = sum(E.filter((e) => e.mode === "especes"), (e) => e.montant);
    return {
      nbOps: P.length + E.length,
      encaissements: sum(P, netMontant),
      decaissements: sum(E, (e) => e.montant),
      part_dg: sum(P, partDG),
      encEsp,
      dgEsp,
      decEsp,
      especes_attendues: encEsp - dgEsp - decEsp,
      parMode: Object.entries(P.reduce((m, p) => (m[p.mode] = (m[p.mode] || 0) + netMontant(p), m), {}))
    };
  }
  async function render24({ el, app: app2 }) {
    const u = me();
    const state = { site: app2.site || u.site_id || "", month: iso().slice(0, 7) };
    let D;
    const load3 = async () => {
      const [clotures, payments, expenses, settings] = await Promise.all([store.all("clotures", { force: true }), store.all("payments"), store.all("expenses"), store.settings()]);
      D = { clotures: app2.bySite(clotures), payments: app2.bySite(payments), expenses: app2.bySite(expenses), settings };
    };
    await load3();
    const sites = isSuper() ? app2.sites.filter((s) => s.actif !== false && (!app2.site || s.id === app2.site)) : app2.sites.filter((s) => s.id === u.site_id);
    const canValidate = isSuper() || isAdmin();
    const draw = () => {
      const rows = D.clotures.filter((c) => (!state.site || c.site_id === state.site) && c.date.startsWith(state.month)).sort((a, b) => b.date.localeCompare(a.date) || a.site_id.localeCompare(b.site_id));
      const pending = D.clotures.filter((c) => c.statut === "soumise");
      const missing = [];
      for (let i = 1; i <= 30; i++) {
        const d = /* @__PURE__ */ new Date();
        d.setDate(d.getDate() - i);
        const day = iso(d);
        for (const s of sites) {
          if (state.site && s.id !== state.site) continue;
          if (!D.clotures.some((c) => c.site_id === s.id && c.date === day) && D.payments.some((p) => p.site_id === s.id && p.date_paiement === day)) missing.push({ s, day });
        }
      }
      const today = iso();
      const todayDone = sites.filter((s) => !state.site || s.id === state.site).every((s) => D.clotures.some((c) => c.site_id === s.id && c.date === today));
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Comptage des esp\xE8ces et validation quotidienne \xB7 heure conseill\xE9e : ${esc(D.settings.heure_cloture || "18:00")}</p><h1>Cl\xF4ture de caisse</h1></div>
        <div class="page-actions">
          <button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button>
          ${can("clotures", "c") ? `<button class="btn btn-primary" id="new"><i class="fa-solid fa-cash-register"></i> ${todayDone ? "Cl\xF4turer une journ\xE9e" : "Cl\xF4turer la caisse du jour"}</button>` : ""}</div></div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${kpi7("\xC0 valider", num(pending.length), "fa-hourglass-half", "warning", canValidate ? "cl\xF4tures en attente de votre validation" : "en attente du chef de centre")}
        ${kpi7("Journ\xE9es non cl\xF4tur\xE9es", num(missing.length), "fa-triangle-exclamation", "danger", "30 derniers jours")}
        ${kpi7("\xC9carts du mois", fcfa(sum(rows, (c) => c.ecart)), "fa-scale-unbalanced", rows.some((c) => c.ecart) ? "danger" : "success", `${rows.filter((c) => c.ecart).length} journ\xE9e(s) avec \xE9cart`)}
        ${kpi7("Cl\xF4tures du mois", num(rows.length), "fa-calendar-check", "primary", `${rows.filter((c) => c.statut === "validee").length} valid\xE9e(s)`)}
      </div>
      ${missing.length ? `<div class="card solid mb-2" style="border-color:var(--danger)"><b class="c-danger"><i class="fa-solid fa-triangle-exclamation"></i> Caisses non cl\xF4tur\xE9es</b>
        <div class="flex flex-wrap mt-1" style="gap:.4rem">${missing.slice(0, 20).map((m) => `<button class="chip-check" data-close-day="${m.s.id}|${m.day}">${esc(m.s.nom)} \xB7 ${fdate(m.day)}</button>`).join("")}</div></div>` : ""}
      <div class="card solid">
        <div class="filters mb-2">
          ${sites.length > 1 ? `<select class="select" id="f-site" aria-label="Site"><option value="">Tous les sites</option>${options(sites, state.site)}</select>` : ""}
          <input class="input" type="month" id="f-month" value="${state.month}" aria-label="Mois" style="width:auto">
        </div>
        ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Date</th><th>Site</th><th class="text-right">Encaiss\xE9</th><th class="text-right">D\xE9caiss\xE9</th><th class="text-right">Esp\xE8ces attendues</th><th class="text-right">Compt\xE9es</th><th class="text-right">\xC9cart</th><th>Statut</th><th></th></tr></thead><tbody>
          ${rows.map((c) => `<tr><td class="cell-main"><b>${fdate(c.date)}</b><div class="tiny muted">${esc(c.saisi_par || "")}</div></td><td data-label="Site">${esc(app2.siteName(c.site_id))}</td>
            <td data-label="Encaiss\xE9" class="text-right">${num(c.encaissements)}</td><td data-label="D\xE9caiss\xE9" class="text-right">${num(c.decaissements)}</td>
            <td data-label="Attendues" class="text-right">${num(c.especes_attendues)}</td><td data-label="Compt\xE9es" class="text-right bold">${num(c.especes_comptees)}</td>
            <td data-label="\xC9cart" class="text-right bold ${c.ecart ? "c-danger" : "c-success"}">${c.ecart ? (c.ecart > 0 ? "+" : "") + num(c.ecart) : "0"}</td>
            <td data-label="Statut">${badge(STATUTS[c.statut][0], STATUTS[c.statut][1])}${c.valide_par ? `<div class="tiny muted">${esc(c.valide_par)}</div>` : ""}${c.motif_rejet && c.statut === "rejetee" ? `<div class="tiny c-danger">${esc(c.motif_rejet)}</div>` : ""}</td>
            <td><div class="actions">
              <button class="icon-btn sm" data-pv="${c.id}" title="Proc\xE8s-verbal de cl\xF4ture" aria-label="Imprimer"><i class="fa-solid fa-print"></i></button>
              ${canValidate && c.statut === "soumise" ? `<button class="icon-btn sm" data-ok="${c.id}" title="Valider" aria-label="Valider"><i class="fa-solid fa-check c-success"></i></button><button class="icon-btn sm" data-ko="${c.id}" title="Rejeter" aria-label="Rejeter"><i class="fa-solid fa-xmark c-danger"></i></button>` : ""}
              ${c.statut === "rejetee" && can("clotures", "c") || isSuper() && c.statut !== "soumise" ? `<button class="icon-btn sm" data-edit="${c.id}" title="Corriger" aria-label="Corriger"><i class="fa-solid fa-pen"></i></button>` : ""}
            </div></td></tr>`).join("")}</tbody></table></div>` : empty("Aucune cl\xF4ture ce mois-ci", "fa-cash-register")}
      </div>`;
    };
    draw();
    const reload = async () => {
      await load3();
      draw();
    };
    el.addEventListener("change", (e) => {
      if (e.target.id === "f-site") {
        state.site = e.target.value;
        draw();
      }
      if (e.target.id === "f-month") {
        state.month = e.target.value || iso().slice(0, 7);
        draw();
      }
    });
    el.addEventListener("click", async (e) => {
      if (e.target.closest("#new")) return closeForm(null, { site_id: state.site || sites[0]?.id, date: iso() });
      const cd = e.target.closest("[data-close-day]");
      if (cd) {
        const [s, d] = cd.dataset.closeDay.split("|");
        return closeForm(null, { site_id: s, date: d });
      }
      const ed = e.target.closest("[data-edit]");
      if (ed) {
        const c = D.clotures.find((x) => x.id === ed.dataset.edit);
        return closeForm(c, c);
      }
      const pv = e.target.closest("[data-pv]");
      if (pv) return printPV(D.clotures.find((x) => x.id === pv.dataset.pv));
      const ok = e.target.closest("[data-ok]");
      if (ok) {
        const c = D.clotures.find((x) => x.id === ok.dataset.ok);
        if (!await confirmDialog({ title: "Valider cette cl\xF4ture ?", message: `${esc(app2.siteName(c.site_id))} \u2014 ${fdate(c.date)}${c.ecart ? `<br><b class="c-danger">\xC9cart de ${num(c.ecart)} FCFA</b>` : ""}<br>Plus aucune op\xE9ration ne pourra \xEAtre enregistr\xE9e sur cette journ\xE9e.`, confirmLabel: "Valider", tone: "success", icon: "fa-check" })) return;
        try {
          await store.update("clotures", c.id, { statut: "validee" });
          toast("Cl\xF4ture valid\xE9e");
          reload();
        } catch (err) {
          toast(err.message, "error", 6e3);
        }
      }
      const ko = e.target.closest("[data-ko]");
      if (ko) {
        const c = D.clotures.find((x) => x.id === ko.dataset.ko);
        formModal({
          title: "Rejeter la cl\xF4ture",
          submitLabel: "Rejeter",
          body: `<div class="field"><label for="mr">Motif du rejet *</label><textarea class="input" id="mr" name="motif" rows="3" required></textarea></div>`,
          async onSubmit(f) {
            await store.update("clotures", c.id, { statut: "rejetee", motif_rejet: f.motif.value.trim() });
            toast("Cl\xF4ture rejet\xE9e \u2014 la caissi\xE8re est notifi\xE9e");
            reload();
          }
        });
      }
      if (e.target.closest("#csv")) downloadCSV(`clotures-${state.month}.csv`, D.clotures.filter((c) => c.date.startsWith(state.month)), [
        { label: "Date", value: "date" },
        { label: "Site", value: (c) => app2.siteName(c.site_id) },
        { label: "Encaissements", value: "encaissements" },
        { label: "D\xE9caissements", value: "decaissements" },
        { label: "Part DG", value: "part_dg" },
        { label: "Esp\xE8ces attendues", value: "especes_attendues" },
        { label: "Esp\xE8ces compt\xE9es", value: "especes_comptees" },
        { label: "\xC9cart", value: "ecart" },
        { label: "Statut", value: (c) => STATUTS[c.statut][0] },
        { label: "Saisie par", value: "saisi_par" },
        { label: "Valid\xE9e par", value: "valide_par" },
        { label: "Observation", value: "observation" }
      ]);
    });
    function closeForm(c, { site_id, date }) {
      const isNew = !c;
      formModal({
        title: `<i class="fa-solid fa-cash-register c-primary"></i> ${isNew ? "Cl\xF4ture de caisse" : "Corriger la cl\xF4ture"}`,
        size: "lg",
        submitLabel: isNew ? "Cl\xF4turer et soumettre" : "Enregistrer et re-soumettre",
        body: `<div class="form-grid">
          <div class="field"><label for="c-site">Site *</label><select class="select" id="c-site" ${sites.length === 1 || !isNew ? "disabled" : ""}>${options(sites, site_id)}</select></div>
          <div class="field"><label for="c-date">Journ\xE9e *</label><input class="input" type="date" id="c-date" value="${date}" max="${iso()}" ${!isNew ? "disabled" : ""}></div>
        </div>
        <div id="c-calc" class="mt-2"></div>
        <div class="form-section mt-2"><h4><i class="fa-solid fa-money-bill-wave"></i> Billetage (esp\xE8ces compt\xE9es)</h4>
          <div class="billetage">${COUPURES.map((v) => `<label><span>${num(v)}</span><input class="input" type="number" min="0" step="1" data-coupure="${v}" value="${c?.billetage?.[v] ?? ""}" placeholder="0"><em data-sub="${v}">0</em></label>`).join("")}</div>
          <div class="price-row mt-2"><div class="price-pill"><span>Esp\xE8ces compt\xE9es</span><b id="c-total">0 FCFA</b></div><div class="price-pill" id="c-ecart-p"><span>\xC9cart</span><b id="c-ecart">\u2014</b></div></div>
        </div>
        <div class="field mt-2"><label for="c-obs">Observation ${`<span class="muted">(obligatoire en cas d'\xE9cart)</span>`}</label><textarea class="input" id="c-obs" rows="2">${esc(c?.observation || "")}</textarea></div>`,
        onMount(f) {
          const recalc = () => {
            const s = f.querySelector("#c-site").value, d = f.querySelector("#c-date").value;
            const k2 = calcCaisse(s, d, D.payments, D.expenses);
            f._calc = k2;
            const exists = isNew && D.clotures.find((x) => x.site_id === s && x.date === d);
            f.querySelector("#c-calc").innerHTML = `${exists ? `<div class="list-item mb-2" style="background:var(--warning-100)"><i class="fa-solid fa-circle-info c-warning"></i><span class="grow small">Cette journ\xE9e est d\xE9j\xE0 cl\xF4tur\xE9e (${STATUTS[exists.statut][0]}).</span></div>` : ""}
            <div class="price-row"><div class="price-pill"><span>Op\xE9rations</span><b>${k2.nbOps}</b></div><div class="price-pill"><span>Encaiss\xE9 (tous modes)</span><b class="c-success">${fcfa(k2.encaissements)}</b></div>
            <div class="price-pill"><span>D\xE9caiss\xE9</span><b class="c-danger">${fcfa(k2.decaissements)}</b></div><div class="price-pill"><span>Part Fonds DG</span><b>${fcfa(k2.part_dg)}</b></div></div>
            <div class="price-row mt-1"><div class="price-pill"><span>Esp\xE8ces encaiss\xE9es</span><b>${fcfa(k2.encEsp)}</b></div><div class="price-pill"><span>\u2212 Fonds DG (esp\xE8ces)</span><b>${fcfa(k2.dgEsp)}</b></div><div class="price-pill"><span>\u2212 D\xE9caiss\xE9 en esp\xE8ces</span><b>${fcfa(k2.decEsp)}</b></div>
            <div class="price-pill" style="border-color:var(--primary)"><span>Esp\xE8ces attendues en caisse</span><b class="c-primary">${fcfa(k2.especes_attendues)}</b></div></div>`;
            count();
          };
          const count = () => {
            let t = 0;
            f.querySelectorAll("[data-coupure]").forEach((i) => {
              const v = Number(i.dataset.coupure) * (Number(i.value) || 0);
              t += v;
              f.querySelector(`[data-sub="${i.dataset.coupure}"]`).textContent = num(v);
            });
            f._total = t;
            f.querySelector("#c-total").textContent = fcfa(t);
            const ec = t - (f._calc?.especes_attendues || 0);
            f.querySelector("#c-ecart").textContent = (ec > 0 ? "+" : "") + fcfa(ec);
            f.querySelector("#c-ecart").className = ec ? "c-danger" : "c-success";
          };
          f.addEventListener("input", (e) => {
            if (e.target.dataset.coupure) count();
          });
          f.querySelector("#c-site").onchange = recalc;
          f.querySelector("#c-date").onchange = recalc;
          recalc();
        },
        async onSubmit(f) {
          const s = f.querySelector("#c-site").value, d = f.querySelector("#c-date").value, k2 = f._calc;
          const obs = f.querySelector("#c-obs").value.trim();
          const ecart = f._total - k2.especes_attendues;
          if (ecart && !obs) throw new Error("Expliquez l'\xE9cart de caisse dans l'observation.");
          const billetage = Object.fromEntries([...f.querySelectorAll("[data-coupure]")].filter((i) => Number(i.value)).map((i) => [i.dataset.coupure, Number(i.value)]));
          const row = { encaissements: k2.encaissements, decaissements: k2.decaissements, part_dg: k2.part_dg, especes_attendues: k2.especes_attendues, especes_comptees: f._total, ecart, billetage, observation: obs || null };
          if (isNew) {
            if (D.clotures.some((x) => x.site_id === s && x.date === d)) throw new Error("Cette journ\xE9e est d\xE9j\xE0 cl\xF4tur\xE9e.");
            await store.insert("clotures", { site_id: s, date: d, ...row, saisi_par: `${me().fonction ? me().fonction + " " : ""}${me().nom_complet}` });
            toast("Caisse cl\xF4tur\xE9e \u2014 le chef de centre est notifi\xE9 pour validation");
          } else {
            await store.update("clotures", c.id, { ...row, ...c.statut === "rejetee" ? { statut: "soumise", motif_rejet: null } : {} });
            toast("Cl\xF4ture corrig\xE9e");
          }
          reload();
        }
      });
    }
    async function printPV(c) {
      const k2 = calcCaisse(c.site_id, c.date, D.payments, D.expenses);
      const body = `<table class="doc-table doc-id"><tr><th>Site</th><td>${esc(app2.siteName(c.site_id))}</td><th>Journ\xE9e</th><td>${fdate(c.date, { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}</td></tr></table>
      <table class="doc-grid"><tbody>
        <tr><td>Encaissements nets (tous modes)</td><td class="c">${num(c.encaissements)} FCFA</td></tr>
        ${k2.parMode.map(([m, v]) => `<tr><td style="padding-left:8mm">dont ${esc(m)}</td><td class="c">${num(v)} FCFA</td></tr>`).join("")}
        <tr><td>D\xE9caissements</td><td class="c">${num(c.decaissements)} FCFA</td></tr>
        <tr><td>Part du Fonds sp\xE9cial DG</td><td class="c">${num(c.part_dg)} FCFA</td></tr>
        <tr><td><b>Esp\xE8ces attendues en caisse principale</b></td><td class="c"><b>${num(c.especes_attendues)} FCFA</b></td></tr>
        <tr><td><b>Esp\xE8ces compt\xE9es</b></td><td class="c"><b>${num(c.especes_comptees)} FCFA</b></td></tr>
        <tr><td><b>\xC9cart</b></td><td class="c"><b style="color:${c.ecart ? "#c00000" : "#16a34a"}">${num(c.ecart)} FCFA</b></td></tr></tbody></table>
      ${c.billetage && Object.keys(c.billetage).length ? `<h4 class="doc-h">Billetage</h4><table class="doc-grid"><thead><tr><th>Coupure</th><th>Nombre</th><th>Montant</th></tr></thead><tbody>${Object.entries(c.billetage).sort((a, b) => b[0] - a[0]).map(([v, n]) => `<tr><td class="c">${num(v)}</td><td class="c">${n}</td><td class="c">${num(v * n)}</td></tr>`).join("")}</tbody></table>` : ""}
      ${c.observation ? `<p><b>Observation :</b> ${esc(c.observation)}</p>` : ""}
      <p class="small">Statut : <b>${STATUTS[c.statut][0]}</b>${c.valide_par ? ` par ${esc(c.valide_par)} le ${new Date(c.valide_at).toLocaleString("fr-FR")}` : ""}</p>
      <div class="doc-signs" style="margin-top:8mm"><div><b>Le/La caissier(\xE8re)</b><div class="doc-stamp">${esc(c.saisi_par || "")}</div></div><div><b>Le chef de centre</b><div class="doc-stamp">Signature et cachet</div></div></div>`;
      printHTML(officialPage({ settings: D.settings, sites: app2.sites, title: "PROC\xC8S-VERBAL DE CL\xD4TURE DE CAISSE", body }), { title: "PV de cl\xF4ture" });
    }
    return store.on((t) => {
      if (t === "clotures") reload();
    });
  }
  function kpi7(label, value, icon, tone, foot) {
    return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value" style="font-size:1.45rem">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
  }
  var COUPURES, STATUTS;
  var init_clotures = __esm({
    "public/js/pages/clotures.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_domain();
      init_docs();
      COUPURES = [1e4, 5e3, 2e3, 1e3, 500, 250, 100, 50, 25];
      STATUTS = { soumise: ["\xC0 valider", "warning"], validee: ["Valid\xE9e", "success"], rejetee: ["Rejet\xE9e", "danger"] };
    }
  });

  // public/js/pages/relances.js
  var relances_exports = {};
  __export(relances_exports, {
    render: () => render25
  });
  async function render25({ el, app: app2 }) {
    const [sites, secteurs, filieres, sessions, students, payments, relances] = await Promise.all(["sites", "secteurs", "filieres", "sessions", "students", "payments"].map((t) => store.all(t)).concat(store.all("relances", { force: true }).catch(() => [])));
    const ctx = makeCtx({ sites, secteurs, filieres, sessions });
    let R = relances;
    const state = { q: "", filiere: "", niveau: "", modele: "courtois", cible: "etudiant", sel: /* @__PURE__ */ new Set() };
    const echeances = (s, b) => {
      const start = parseDate(ctx.sessions[s.session_id]?.date_debut || s.date_inscription);
      const due = [];
      let pool = b.paid - b.ins;
      if (b.paid < b.ins) due.push("inscription");
      for (let i = 0; i < b.monthsDue; i++) {
        if (pool >= b.men) {
          pool -= b.men;
          continue;
        }
        const m = addMonths(start, i);
        due.push(`${MONTHS[m.getMonth()]}`);
        pool = Math.max(0, pool - b.men);
      }
      return due.length ? `\xE9ch\xE9ance${due.length > 1 ? "s" : ""} : ${due.join(", ")}` : "";
    };
    const base2 = app2.bySite(students).filter((s) => ["actif", "preinscrit"].includes(s.statut)).map((s) => ({ s, b: studentBalance(s, payments, ctx) })).filter((x) => x.b.arrears > 0).map((x) => ({ ...x, mois: Math.ceil(x.b.arrears / (x.b.men || 1)), last: R.filter((r) => r.student_id === x.s.id).sort((a, b) => b.created_at.localeCompare(a.created_at))[0], nb: R.filter((r) => r.student_id === x.s.id).length }));
    const draw = () => {
      const q = normalize(state.q);
      const rows = base2.filter((x) => (!q || normalize(`${fullName(x.s)} ${x.s.matricule} ${x.s.telephone}`).includes(q)) && (!state.filiere || x.s.filiere_id === state.filiere) && (!state.niveau || (state.niveau === "1" ? x.mois <= 1 : state.niveau === "2" ? x.mois === 2 : x.mois >= 3))).sort((a, b) => b.b.arrears - a.b.arrears);
      const today = R.filter((r) => r.created_at.slice(0, 10) === iso()).length;
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Liste mise \xE0 jour automatiquement \xB7 ${base2.length} \xE9tudiant(s) en retard</p><h1>Relances des impay\xE9s</h1></div>
        <div class="page-actions"><button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button>
          <button class="btn btn-primary" id="serie" ${state.sel.size ? "" : "disabled"}><i class="fa-brands fa-whatsapp"></i> Relancer la s\xE9lection (${state.sel.size})</button></div></div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${kpi8("Montant \xE0 recouvrer", fcfa(base2.reduce((t, x) => t + x.b.arrears, 0)), "fa-sack-xmark", "danger", `${base2.length} \xE9tudiant(s)`)}
        ${kpi8("Retard \u2265 3 mois", num(base2.filter((x) => x.mois >= 3).length), "fa-triangle-exclamation", "warning", "dernier avis conseill\xE9")}
        ${kpi8("Jamais relanc\xE9s", num(base2.filter((x) => !x.last).length), "fa-bell-slash", "info", "\xE0 contacter en priorit\xE9")}
        ${kpi8("Relances aujourd'hui", num(today), "fa-paper-plane", "success", `${R.length} au total`)}
      </div>
      <div class="card solid">
        <div class="filters mb-2">
          <div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Nom, matricule, t\xE9l\xE9phone\u2026" value="${esc(state.q)}" aria-label="Rechercher"></div>
          <select class="select" id="f-fil" aria-label="Fili\xE8re"><option value="">Toutes les fili\xE8res</option>${options(filieres.filter((f) => base2.some((x) => x.s.filiere_id === f.id)), state.filiere)}</select>
          <select class="select" id="f-niv" aria-label="Retard"><option value="">Tous les retards</option><option value="1" ${state.niveau === "1" ? "selected" : ""}>\u2264 1 mois</option><option value="2" ${state.niveau === "2" ? "selected" : ""}>2 mois</option><option value="3" ${state.niveau === "3" ? "selected" : ""}>3 mois et plus</option></select>
          <select class="select" id="f-mod" aria-label="Mod\xE8le de message">${Object.entries(MODELES).map(([k2, m]) => `<option value="${k2}" ${state.modele === k2 ? "selected" : ""}>${m.label}</option>`).join("")}</select>
        </div>
        ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th style="width:2rem"><input type="checkbox" id="all" aria-label="Tout s\xE9lectionner"></th><th>\xC9tudiant</th><th>Fili\xE8re</th><th class="text-right">Impay\xE9</th><th>Retard</th><th>Derni\xE8re relance</th><th></th></tr></thead><tbody>
          ${rows.map((x) => `<tr><td><input type="checkbox" data-sel="${x.s.id}" ${state.sel.has(x.s.id) ? "checked" : ""} aria-label="S\xE9lectionner"></td>
            <td class="cell-main"><a href="#/inscription/${x.s.id}" class="flex" style="gap:.6rem">${avatar(fullName(x.s), x.s.photo, "sm")}<span><b>${esc(fullName(x.s))}</b><span class="tiny muted" style="display:block">${esc(x.s.matricule)} \xB7 ${esc(x.s.telephone || "pas de t\xE9l\xE9phone")}</span></span></a></td>
            <td data-label="Fili\xE8re" class="small">${esc(ctx.filieres[x.s.filiere_id]?.sigle || ctx.filieres[x.s.filiere_id]?.nom || "")}</td>
            <td data-label="Impay\xE9" class="text-right bold c-danger">${num(x.b.arrears)}</td>
            <td data-label="Retard"><span class="badge tone-${x.mois >= 3 ? "danger" : x.mois === 2 ? "warning" : "primary"}">${x.mois} mois</span></td>
            <td data-label="Derni\xE8re relance" class="small">${x.last ? `${ago(x.last.created_at)} \xB7 ${esc(x.last.canal)}<div class="tiny muted">${x.nb} relance(s)</div>` : '<span class="muted">jamais</span>'}</td>
            <td><div class="actions">
              ${x.s.telephone ? `<button class="icon-btn sm" data-wa="${x.s.id}" title="WhatsApp" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp c-success"></i></button>
              <button class="icon-btn sm" data-sms="${x.s.id}" title="SMS" aria-label="SMS"><i class="fa-solid fa-comment-sms c-primary"></i></button>
              <button class="icon-btn sm" data-call="${x.s.id}" title="Appeler" aria-label="Appeler"><i class="fa-solid fa-phone"></i></button>` : ""}
              ${x.s.tuteur_telephone ? `<button class="icon-btn sm" data-tut="${x.s.id}" title="WhatsApp au tuteur" aria-label="Tuteur"><i class="fa-solid fa-user-group c-accent"></i></button>` : ""}
              <button class="icon-btn sm" data-hist="${x.s.id}" title="Historique" aria-label="Historique"><i class="fa-solid fa-clock-rotate-left"></i></button>
            </div></td></tr>`).join("")}</tbody></table></div>` : empty("Aucun impay\xE9 : tous les \xE9tudiants sont \xE0 jour \u{1F389}", "fa-face-smile")}
      </div>`;
    };
    draw();
    const find = (id) => base2.find((x) => x.s.id === id);
    const message = (x, modele = state.modele) => {
      const site = ctx.sites[x.s.site_id];
      return MODELES[modele].text(x.s, x.b, echeances(x.s, x.b), { site: site?.nom || "", tel: site?.telephone || "" });
    };
    const phone = (t) => String(t || "").replace(/\D/g, "");
    const log = async (x, canal, msg) => {
      if (!can("encaissements", "r")) return;
      try {
        const r = await store.insert("relances", { site_id: x.s.site_id, student_id: x.s.id, canal, montant_du: x.b.arrears, message: msg, par: me().nom_complet });
        R = [r, ...R];
        x.last = r;
        x.nb++;
      } catch (e) {
        toast(e.message, "error");
      }
    };
    el.addEventListener("input", (e) => {
      if (e.target.id === "q") {
        state.q = e.target.value;
        draw();
        const i = el.querySelector("#q");
        i.focus();
        i.setSelectionRange(state.q.length, state.q.length);
      }
    });
    el.addEventListener("change", (e) => {
      if (e.target.id === "f-fil") {
        state.filiere = e.target.value;
        draw();
      }
      if (e.target.id === "f-niv") {
        state.niveau = e.target.value;
        draw();
      }
      if (e.target.id === "f-mod") {
        state.modele = e.target.value;
      }
      if (e.target.id === "all") {
        el.querySelectorAll("[data-sel]").forEach((c) => {
          c.checked = e.target.checked;
          e.target.checked ? state.sel.add(c.dataset.sel) : state.sel.delete(c.dataset.sel);
        });
        draw();
      }
      if (e.target.dataset.sel) {
        e.target.checked ? state.sel.add(e.target.dataset.sel) : state.sel.delete(e.target.dataset.sel);
        const b = el.querySelector("#serie");
        b.disabled = !state.sel.size;
        b.innerHTML = `<i class="fa-brands fa-whatsapp"></i> Relancer la s\xE9lection (${state.sel.size})`;
      }
    });
    el.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-wa],[data-sms],[data-call],[data-tut],[data-hist]");
      if (b) {
        const id = b.dataset.wa || b.dataset.sms || b.dataset.call || b.dataset.tut || b.dataset.hist;
        const x = find(id);
        if (b.dataset.wa) {
          const m = message(x);
          window.open(`https://wa.me/${phone(x.s.telephone)}?text=${encodeURIComponent(m)}`, "_blank");
          await log(x, "whatsapp", m);
        }
        if (b.dataset.sms) {
          const m = message(x);
          location.href = `sms:+${phone(x.s.telephone)}?body=${encodeURIComponent(m)}`;
          await log(x, "sms", m);
        }
        if (b.dataset.call) {
          location.href = `tel:+${phone(x.s.telephone)}`;
          await log(x, "appel", "Appel t\xE9l\xE9phonique");
        }
        if (b.dataset.tut) {
          const m = message(x, "tuteur");
          window.open(`https://wa.me/${phone(x.s.tuteur_telephone)}?text=${encodeURIComponent(m)}`, "_blank");
          await log(x, "whatsapp (tuteur)", m);
        }
        if (b.dataset.hist) {
          const h = R.filter((r) => r.student_id === id).sort((a, c) => c.created_at.localeCompare(a.created_at));
          modal({ title: `<i class="fa-solid fa-clock-rotate-left"></i> Relances \u2014 ${esc(fullName(x.s))}`, body: h.length ? `<div class="list">${h.map((r) => `<div class="list-item"><span class="kpi-icon tone-primary"><i class="fa-solid ${/whatsapp/.test(r.canal) ? "fa-brands fa-whatsapp" : r.canal === "sms" ? "fa-comment-sms" : "fa-phone"}"></i></span><span class="grow"><b>${new Date(r.created_at).toLocaleString("fr-FR")} \xB7 ${esc(r.canal)} \xB7 ${num(r.montant_du)} FCFA</b><span>${esc(r.message || "")}</span><span class="tiny muted">par ${esc(r.par || "")}</span></span></div>`).join("")}</div>` : empty("Aucune relance", "fa-bell-slash"), footer: '<button class="btn btn-primary" data-close>Fermer</button>' });
        }
        if (!b.dataset.hist) draw();
        return;
      }
      if (e.target.closest("#serie")) return serie([...state.sel].map(find).filter((x) => x?.s.telephone));
      if (e.target.closest("#csv")) downloadCSV(`relances-impayes-${iso()}.csv`, base2, [
        { label: "Matricule", value: (x) => x.s.matricule },
        { label: "Nom", value: (x) => fullName(x.s) },
        { label: "T\xE9l\xE9phone", value: (x) => x.s.telephone },
        { label: "Tuteur", value: (x) => x.s.tuteur_telephone },
        { label: "Fili\xE8re", value: (x) => ctx.filieres[x.s.filiere_id]?.nom },
        { label: "Impay\xE9", value: (x) => x.b.arrears },
        { label: "Mois de retard", value: (x) => x.mois },
        { label: "\xC9ch\xE9ances", value: (x) => echeances(x.s, x.b) },
        { label: "Derni\xE8re relance", value: (x) => x.last ? fdate(x.last.created_at) : "" }
      ]);
    });
    function serie(list2) {
      if (!list2.length) return toast("Aucun \xE9tudiant s\xE9lectionn\xE9 avec un t\xE9l\xE9phone", "info");
      let i = 0;
      const m = modal({ title: '<i class="fa-brands fa-whatsapp c-success"></i> Relance en s\xE9rie', body: '<div id="sr"></div>', footer: '<button class="btn btn-ghost" data-close>Terminer</button><button class="btn btn-ghost" id="skip">Passer</button><button class="btn btn-primary" id="go"><i class="fa-brands fa-whatsapp"></i> Envoyer et suivant</button>' });
      const show = () => {
        if (i >= list2.length) {
          m.el.querySelector("#sr").innerHTML = `<div class="empty"><i class="fa-solid fa-circle-check c-success"></i><p>${list2.length} relance(s) trait\xE9e(s).</p></div>`;
          m.el.querySelector("#go").disabled = true;
          m.el.querySelector("#skip").disabled = true;
          return;
        }
        const x = list2[i];
        m.el.querySelector("#sr").innerHTML = `<p class="small muted">${i + 1} / ${list2.length}</p><h3>${esc(fullName(x.s))} \u2014 <span class="c-danger">${num(x.b.arrears)} FCFA</span></h3><p class="small">${esc(x.s.telephone)}</p>
        <textarea class="input mt-1" id="msg" rows="5">${esc(message(x))}</textarea>`;
      };
      show();
      m.el.querySelector("#skip").onclick = () => {
        i++;
        show();
      };
      m.el.querySelector("#go").onclick = async () => {
        const x = list2[i];
        const msg = m.el.querySelector("#msg").value;
        window.open(`https://wa.me/${phone(x.s.telephone)}?text=${encodeURIComponent(msg)}`, "_blank");
        await log(x, "whatsapp", msg);
        i++;
        show();
        draw();
      };
    }
  }
  function kpi8(label, value, icon, tone, foot) {
    return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value" style="font-size:1.45rem">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
  }
  var MODELES;
  var init_relances = __esm({
    "public/js/pages/relances.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_domain();
      MODELES = {
        courtois: { label: "Rappel courtois", text: (s, b, ech, set) => `Bonjour ${s.prenom}, ici l'Institut C-Tech (${set.site}). Sauf erreur de notre part, un montant de ${num(b.arrears)} FCFA reste d\xFB sur votre scolarit\xE9${ech ? ` (${ech})` : ""}. Merci de r\xE9gulariser \xE0 la caisse ou par Mobile Money. Bonne journ\xE9e !` },
        ferme: { label: "Relance ferme", text: (s, b, ech, set) => `Bonjour ${s.prenom}, l'Institut C-Tech vous rappelle que ${num(b.arrears)} FCFA restent impay\xE9s${ech ? ` (${ech})` : ""}. Merci de r\xE9gulariser sous 72 heures afin de continuer \xE0 suivre les cours normalement. Caisse : ${set.tel}.` },
        dernier: { label: "Dernier avis", text: (s, b, ech, set) => `DERNIER AVIS \u2014 ${s.prenom} ${s.nom}, votre retard de paiement s'\xE9l\xE8ve \xE0 ${num(b.arrears)} FCFA${ech ? ` (${ech})` : ""}. Sans r\xE9gularisation, l'acc\xE8s aux cours et aux \xE9valuations sera suspendu. Contact : ${set.tel}. Institut C-Tech.` },
        tuteur: { label: "Message au parent / tuteur", text: (s, b, ech, set) => `Bonjour, ici l'Institut C-Tech. La scolarit\xE9 de ${s.prenom} ${s.nom} pr\xE9sente un impay\xE9 de ${num(b.arrears)} FCFA${ech ? ` (${ech})` : ""}. Merci de passer \xE0 la caisse ou de nous contacter au ${set.tel}.` }
      };
    }
  });

  // public/js/pages/rapprochement.js
  var rapprochement_exports = {};
  __export(rapprochement_exports, {
    render: () => render26
  });
  function parseCSV2(text) {
    const first = text.split(/\r?\n/)[0] || "";
    const sep = [";", "	", ","].sort((a, b) => first.split(b).length - first.split(a).length)[0];
    const rows = [];
    let row = [], cur = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (c === '"') q = false;
        else cur += c;
        continue;
      }
      if (c === '"') q = true;
      else if (c === sep) {
        row.push(cur.trim());
        cur = "";
      } else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cur.trim());
        if (row.some(Boolean)) rows.push(row);
        row = [];
        cur = "";
      } else cur += c;
    }
    row.push(cur.trim());
    if (row.some(Boolean)) rows.push(row);
    return rows;
  }
  async function render26({ el, app: app2 }) {
    const u = me();
    const sites = isSuper() ? app2.sites.filter((s) => s.actif !== false) : app2.sites.filter((s) => s.id === u.site_id);
    const state = { site: app2.site || u.site_id || sites[0]?.id, op: "mtn_momo", statut: "", month: iso().slice(0, 7) };
    let R, P, ST_;
    const load3 = async () => {
      [R, P, ST_] = await Promise.all([store.all("rapprochements", { force: true }), store.all("payments"), store.all("students")]);
      R = app2.bySite(R);
      P = app2.bySite(P);
    };
    await load3();
    const stName = (id) => {
      const s = ST_.find((x) => x.id === id);
      return s ? fullName(s) : "";
    };
    const draw = () => {
      const rows = R.filter((r) => (!state.site || r.site_id === state.site) && r.operateur === state.op && (!state.statut || r.statut === state.statut) && (r.date_operation || "").startsWith(state.month)).sort((a, b) => (b.date_operation || "").localeCompare(a.date_operation || ""));
      const matched = new Set(R.filter((r) => r.payment_id).map((r) => r.payment_id));
      const orphans = P.filter((p) => p.mode === state.op && (!state.site || p.site_id === state.site) && p.date_paiement.startsWith(state.month) && !matched.has(p.id));
      const all = R.filter((r) => r.operateur === state.op && (!state.site || r.site_id === state.site) && (r.date_operation || "").startsWith(state.month));
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Contr\xF4le des paiements MTN MoMo et Airtel Money</p><h1>Rapprochement Mobile Money</h1></div>
        <div class="page-actions"><button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-csv"></i> Exporter</button>
          ${can("encaissements", "c") ? '<label class="btn btn-primary" style="cursor:pointer"><i class="fa-solid fa-file-import"></i> Importer un relev\xE9<input type="file" id="file" accept=".csv,.txt,text/csv" hidden></label>' : ""}</div></div>
      <div class="filters mb-2">
        ${sites.length > 1 ? `<select class="select" id="f-site" aria-label="Site">${options(sites, state.site)}</select>` : ""}
        <div class="segmented">${Object.entries(OPS2).map(([k2, l]) => `<button data-op="${k2}" class="${state.op === k2 ? "active" : ""}">${l}</button>`).join("")}</div>
        <input class="input" type="month" id="f-month" value="${state.month}" style="width:auto" aria-label="Mois">
        <select class="select" id="f-st" aria-label="Statut"><option value="">Tous les statuts</option>${Object.entries(ST).map(([k2, [l]]) => `<option value="${k2}" ${state.statut === k2 ? "selected" : ""}>${l}</option>`).join("")}</select>
      </div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${kpi9("Transactions du relev\xE9", num(all.length), "fa-list", "primary", fcfa(sum(all, (r) => r.montant)))}
        ${kpi9("Rapproch\xE9es", num(all.filter((r) => r.statut === "rapproche").length), "fa-link", "success", fcfa(sum(all.filter((r) => r.statut === "rapproche"), (r) => r.montant)))}
        ${kpi9("\xC0 traiter", num(all.filter((r) => ["ecart", "non_trouve"].includes(r.statut)).length), "fa-triangle-exclamation", "danger", "\xE9carts et transactions non trouv\xE9es")}
        ${kpi9("Re\xE7us sans transaction", num(orphans.length), "fa-receipt", "warning", fcfa(sum(orphans, (p) => p.montant)))}
      </div>
      <div class="card solid mb-2"><p class="small muted"><i class="fa-solid fa-circle-info"></i> Exportez le relev\xE9 de votre compte marchand ${OPS2[state.op]} (CSV ou Excel \xAB Enregistrer sous CSV \xBB) puis importez-le ici. Colonnes reconnues automatiquement : <b>ID / r\xE9f\xE9rence de transaction, date, montant, num\xE9ro, nom</b>. Le rapprochement se fait d'abord sur la r\xE9f\xE9rence saisie dans l'encaissement, puis sur le montant et la date.</p></div>
      <div class="card solid">
        ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Transaction</th><th>Date</th><th>Payeur</th><th class="text-right">Montant</th><th>Encaissement</th><th>Statut</th><th></th></tr></thead><tbody>
          ${rows.map((r) => {
        const p = P.find((x) => x.id === r.payment_id);
        return `<tr><td class="cell-main"><b>${esc(r.transaction_id)}</b></td><td data-label="Date">${fdate(r.date_operation)}</td>
            <td data-label="Payeur" class="small">${esc(r.nom || "")}<div class="tiny muted">${esc(r.telephone || "")}</div></td><td data-label="Montant" class="text-right bold">${num(r.montant)}</td>
            <td data-label="Encaissement" class="small">${p ? `<b>${esc(p.recu_no)}</b> \xB7 ${num(p.montant)} \xB7 ${esc(stName(p.student_id) || p.payeur || "")}` : "\u2014"}${r.note ? `<div class="tiny muted">${esc(r.note)}</div>` : ""}</td>
            <td data-label="Statut">${badge(ST[r.statut][0], ST[r.statut][1])}</td>
            <td><div class="actions">${can("encaissements", "c") && r.statut !== "rapproche" ? `<button class="icon-btn sm" data-link="${r.id}" title="Associer \xE0 un re\xE7u" aria-label="Associer"><i class="fa-solid fa-link"></i></button>${r.statut !== "ignore" ? `<button class="icon-btn sm" data-ign="${r.id}" title="Ignorer" aria-label="Ignorer"><i class="fa-solid fa-eye-slash"></i></button>` : ""}` : ""}
              ${can("encaissements", "c") && r.payment_id ? `<button class="icon-btn sm" data-unlink="${r.id}" title="Dissocier" aria-label="Dissocier"><i class="fa-solid fa-link-slash"></i></button>` : ""}</div></td></tr>`;
      }).join("")}
          </tbody></table></div>` : empty("Aucune transaction import\xE9e pour ce mois", "fa-mobile-screen-button")}
      </div>
      ${orphans.length ? `<div class="card solid mt-2"><div class="card-head"><h3><i class="fa-solid fa-receipt c-warning"></i> Re\xE7us ${OPS2[state.op]} sans transaction dans le relev\xE9</h3></div>
        <div class="table-wrap"><table class="table responsive"><thead><tr><th>Re\xE7u</th><th>Date</th><th>Payeur</th><th>R\xE9f\xE9rence saisie</th><th class="text-right">Montant</th></tr></thead><tbody>
        ${orphans.map((p) => `<tr><td class="cell-main"><b>${esc(p.recu_no)}</b></td><td data-label="Date">${fdate(p.date_paiement)}</td><td data-label="Payeur">${esc(stName(p.student_id) || p.payeur || "")}</td><td data-label="R\xE9f." class="small">${esc(p.reference || "\u2014")}</td><td data-label="Montant" class="text-right bold">${num(p.montant)}</td></tr>`).join("")}
        </tbody></table></div></div>` : ""}`;
    };
    draw();
    const match = (line2, used) => {
      const cands = P.filter((p2) => p2.mode === state.op && p2.site_id === state.site && !used.has(p2.id));
      const id = normalize(line2.transaction_id);
      let p = cands.find((x) => x.reference && (normalize(x.reference).includes(id) || id.includes(normalize(x.reference))) && normalize(x.reference).length >= 4);
      if (p) return { p, statut: p.montant === line2.montant ? "rapproche" : "ecart", note: p.montant === line2.montant ? "R\xE9f\xE9rence identique" : `Montant du re\xE7u : ${num(p.montant)} FCFA` };
      const near = (d) => line2.date_operation && Math.abs(new Date(d) - new Date(line2.date_operation)) <= 864e5;
      p = cands.find((x) => x.montant === line2.montant && near(x.date_paiement));
      if (p) return { p, statut: "rapproche", note: "Montant et date identiques" };
      return { p: null, statut: "non_trouve", note: null };
    };
    el.addEventListener("change", async (e) => {
      if (e.target.id === "f-site") {
        state.site = e.target.value;
        draw();
      }
      if (e.target.id === "f-month") {
        state.month = e.target.value || iso().slice(0, 7);
        draw();
      }
      if (e.target.id === "f-st") {
        state.statut = e.target.value;
        draw();
      }
      if (e.target.id === "file") {
        const file = e.target.files[0];
        if (!file) return;
        const rows = parseCSV2(await file.text());
        if (rows.length < 2) return toast("Fichier vide ou illisible", "error");
        const head = rows[0].map((h) => normalize(h));
        const col = (re) => head.findIndex((h) => re.test(h));
        const ci = { id: col(/(transaction|txn|trans|reference|ref|^id)/), date: col(/date/), montant: col(/(montant|amount|credit|valeur)/), tel: col(/(tel|msisdn|numero|phone|from|expediteur|sender)/), nom: col(/(nom|name|client)/) };
        if (ci.id < 0 || ci.montant < 0) return toast("Colonnes \xAB ID transaction \xBB et \xAB Montant \xBB introuvables dans le fichier", "error", 7e3);
        const lines = rows.slice(1).map((r) => ({ transaction_id: r[ci.id], date_operation: toDate(r[ci.date]), montant: toAmount(r[ci.montant]), telephone: ci.tel >= 0 ? r[ci.tel] : null, nom: ci.nom >= 0 ? r[ci.nom] : null })).filter((l) => l.transaction_id && l.montant > 0);
        const known = new Set(R.filter((r) => r.operateur === state.op).map((r) => r.transaction_id));
        const fresh = lines.filter((l) => !known.has(l.transaction_id));
        if (!await confirmDialog({ title: `Importer ${fresh.length} transaction(s) ?`, message: `${lines.length} ligne(s) lue(s), ${lines.length - fresh.length} d\xE9j\xE0 import\xE9e(s).<br>Op\xE9rateur : <b>${OPS2[state.op]}</b> \xB7 Site : <b>${esc(app2.siteName(state.site))}</b>`, confirmLabel: "Importer et rapprocher", tone: "primary", icon: "fa-file-import" })) {
          e.target.value = "";
          return;
        }
        const used = new Set(R.filter((r) => r.payment_id).map((r) => r.payment_id));
        let ok = 0;
        const out = fresh.map((l) => {
          const m = match(l, used);
          if (m.p) used.add(m.p.id);
          if (m.statut === "rapproche") ok++;
          return { ...l, site_id: state.site, operateur: state.op, payment_id: m.p?.id || null, statut: m.statut, note: m.note, import_par: me().nom_complet };
        });
        try {
          if (out.length) await store.insertMany("rapprochements", out);
          toast(`${out.length} transaction(s) import\xE9e(s) \xB7 ${ok} rapproch\xE9e(s) automatiquement`);
        } catch (err) {
          toast(err.message, "error", 7e3);
        }
        if (out[0]?.date_operation) state.month = out[0].date_operation.slice(0, 7);
        await load3();
        draw();
      }
    });
    el.addEventListener("click", async (e) => {
      const op = e.target.closest("[data-op]");
      if (op) {
        state.op = op.dataset.op;
        draw();
        return;
      }
      const ig = e.target.closest("[data-ign]");
      if (ig) {
        await store.update("rapprochements", ig.dataset.ign, { statut: "ignore" });
        await load3();
        draw();
        return;
      }
      const ul = e.target.closest("[data-unlink]");
      if (ul) {
        await store.update("rapprochements", ul.dataset.unlink, { statut: "non_trouve", payment_id: null, note: null });
        await load3();
        draw();
        return;
      }
      const lk = e.target.closest("[data-link]");
      if (lk) {
        const r = R.find((x) => x.id === lk.dataset.link);
        const used = new Set(R.filter((x) => x.payment_id).map((x) => x.payment_id));
        const cands = P.filter((p) => p.site_id === r.site_id && !used.has(p.id) && ["mtn_momo", "airtel_money"].includes(p.mode)).sort((a, b) => Math.abs(a.montant - r.montant) - Math.abs(b.montant - r.montant) || b.date_paiement.localeCompare(a.date_paiement)).slice(0, 40);
        const m = modal({
          title: `Associer la transaction ${esc(r.transaction_id)} (${num(r.montant)} FCFA)`,
          size: "lg",
          body: cands.length ? `<div class="list">${cands.map((p) => `<button class="list-item" data-pick="${p.id}" style="width:100%;text-align:left"><span class="grow"><b>${esc(p.recu_no)} \xB7 ${num(p.montant)} FCFA</b><span>${fdate(p.date_paiement)} \xB7 ${esc(stName(p.student_id) || p.payeur || "")} \xB7 ${esc(p.reference || "sans r\xE9f\xE9rence")}</span></span>${p.montant === r.montant ? badge("Montant identique", "success") : ""}</button>`).join("")}</div>` : empty("Aucun encaissement Mobile Money disponible", "fa-receipt")
        });
        m.el.addEventListener("click", async (ev) => {
          const pk = ev.target.closest("[data-pick]");
          if (!pk) return;
          const p = P.find((x) => x.id === pk.dataset.pick);
          await store.update("rapprochements", r.id, { payment_id: p.id, statut: p.montant === r.montant ? "rapproche" : "ecart", note: `Associ\xE9 manuellement par ${me().nom_complet}` });
          m.close();
          toast("Transaction associ\xE9e");
          await load3();
          draw();
        });
      }
      if (e.target.closest("#csv")) downloadCSV(`rapprochement-${state.op}-${state.month}.csv`, R.filter((r) => r.operateur === state.op && (r.date_operation || "").startsWith(state.month)), [
        { label: "Transaction", value: "transaction_id" },
        { label: "Date", value: "date_operation" },
        { label: "Montant", value: "montant" },
        { label: "T\xE9l\xE9phone", value: "telephone" },
        { label: "Nom", value: "nom" },
        { label: "Re\xE7u", value: (r) => P.find((p) => p.id === r.payment_id)?.recu_no || "" },
        { label: "Statut", value: (r) => ST[r.statut][0] },
        { label: "Note", value: "note" }
      ]);
    });
  }
  function kpi9(label, value, icon, tone, foot) {
    return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value" style="font-size:1.45rem">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
  }
  var OPS2, ST, toDate, toAmount;
  var init_rapprochement = __esm({
    "public/js/pages/rapprochement.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_domain();
      OPS2 = { mtn_momo: "MTN Mobile Money", airtel_money: "Airtel Money" };
      ST = { rapproche: ["Rapproch\xE9", "success"], ecart: ["\xC9cart de montant", "warning"], non_trouve: ["Non trouv\xE9", "danger"], ignore: ["Ignor\xE9", "primary"] };
      toDate = (v) => {
        v = String(v || "").trim();
        let m;
        if (m = v.match(/^(\d{4})-(\d{2})-(\d{2})/)) return `${m[1]}-${m[2]}-${m[3]}`;
        if (m = v.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/)) return `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
        return null;
      };
      toAmount = (v) => Math.round(Math.abs(Number(String(v || "").replace(/\s|FCFA|XAF/gi, "").replace(/,(\d{1,2})$/, ".$1").replace(/,/g, "")) || 0));
    }
  });

  // public/js/pages/comparatif.js
  var comparatif_exports = {};
  __export(comparatif_exports, {
    render: () => render27
  });
  async function render27({ el, app: app2 }) {
    if (!isSuper()) {
      el.innerHTML = `<div class="card">${empty("R\xE9serv\xE9 \xE0 la Direction G\xE9n\xE9rale", "fa-lock")}</div>`;
      return;
    }
    const [sites, secteurs, filieres, sessions, students, payments, expenses, emargements, presences, clotures] = await Promise.all(
      ["sites", "secteurs", "filieres", "sessions", "students", "payments", "expenses", "emargements"].map((t) => store.all(t)).concat([store.all("presences").catch(() => []), store.all("clotures").catch(() => [])])
    );
    const ctx = makeCtx({ sites, secteurs, filieres, sessions });
    const now = /* @__PURE__ */ new Date();
    const state = { periode: "mois", month: iso().slice(0, 7), year: String(now.getFullYear()), metric: "resultat" };
    const actives = sites.filter((s) => s.actif !== false);
    const inPeriod = (d) => state.periode === "mois" ? String(d || "").startsWith(state.month) : String(d || "").startsWith(state.year);
    const compute = () => actives.map((s) => {
      const P = payments.filter((p) => p.site_id === s.id && inPeriod(p.date_paiement)), E = expenses.filter((e) => e.site_id === s.id && inPeriod(e.date_depense));
      const St = students.filter((x) => x.site_id === s.id);
      const act = St.filter((x) => ["actif", "preinscrit"].includes(x.statut));
      const bal = act.map((x) => studentBalance(x, payments, ctx));
      const expected = sum(bal, (b) => b.expected), paid = sum(bal, (b) => Math.min(b.paid, b.expected));
      const enc = sum(P, netMontant), dg = sum(P, partDG), dec = sum(E, (e) => e.montant);
      const em = emargements.filter((e) => e.site_id === s.id && inPeriod(e.date));
      const cl = clotures.filter((c) => c.site_id === s.id && inPeriod(c.date));
      return {
        s,
        enc,
        dg,
        dec,
        resultat: enc - dg - dec,
        effectif: act.length,
        nouveaux: St.filter((x) => inPeriod(x.date_inscription)).length,
        abandons: St.filter((x) => x.statut === "abandon").length,
        recouvrement: expected ? paid / expected * 100 : 100,
        impayes: sum(bal, (b) => b.arrears),
        seances: em.length,
        presences: presences.filter((p) => p.site_id === s.id && inPeriod(p.date)).length,
        ecarts: sum(cl, (c) => Math.abs(c.ecart || 0)),
        parEtudiant: act.length ? enc / act.length : 0
      };
    });
    const METRICS = { resultat: ["R\xE9sultat (caisse principale)", true], enc: ["Encaissements", true], recouvrement: ["Taux de recouvrement", false], effectif: ["Effectif actif", false], nouveaux: ["Nouvelles inscriptions", false], impayes: ["Impay\xE9s (moins = mieux)", true] };
    const draw = () => {
      const rows = compute();
      const ranked = [...rows].sort((a, b) => state.metric === "impayes" ? a.impayes - b.impayes : b[state.metric] - a[state.metric]);
      const T = { enc: sum(rows, (r) => r.enc), dec: sum(rows, (r) => r.dec), dg: sum(rows, (r) => r.dg), eff: sum(rows, (r) => r.effectif), imp: sum(rows, (r) => r.impayes) };
      const label = state.periode === "mois" ? `${MONTHS[Number(state.month.slice(5)) - 1]} ${state.month.slice(0, 4)}` : state.year;
      const fil = filieres.map((f) => {
        const st = students.filter((x) => x.filiere_id === f.id && ["actif", "preinscrit"].includes(x.statut));
        const P = payments.filter((p) => inPeriod(p.date_paiement) && st.some((x) => x.id === p.student_id));
        return { f, n: st.length, enc: sum(P, netMontant), imp: sum(st.map((x) => studentBalance(x, payments, ctx)), (b) => b.arrears) };
      }).filter((x) => x.n || x.enc).sort((a, b) => b.enc - a.enc);
      const medal = (i) => ["\u{1F947}", "\u{1F948}", "\u{1F949}"][i] || `${i + 1}\u1D49`;
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Direction G\xE9n\xE9rale \xB7 performances compar\xE9es \xB7 ${esc(label)}</p><h1>Comparatif des sites</h1></div>
        <div class="page-actions"><button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button></div></div>
      <div class="filters mb-2">
        <div class="segmented">${[["mois", "Mois"], ["annee", "Ann\xE9e"]].map(([k2, l]) => `<button data-per="${k2}" class="${state.periode === k2 ? "active" : ""}">${l}</button>`).join("")}</div>
        ${state.periode === "mois" ? `<input class="input" type="month" id="f-month" value="${state.month}" style="width:auto" aria-label="Mois">` : `<select class="select" id="f-year" aria-label="Ann\xE9e">${[0, 1, 2, 3].map((i) => now.getFullYear() - i).map((y) => `<option ${String(y) === state.year ? "selected" : ""}>${y}</option>`).join("")}</select>`}
        <select class="select" id="f-metric" aria-label="Classer par">${Object.entries(METRICS).map(([k2, [l]]) => `<option value="${k2}" ${state.metric === k2 ? "selected" : ""}>Classer par : ${l}</option>`).join("")}</select>
      </div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${kpi10("Encaissements (tous sites)", fcfa(T.enc), "fa-arrow-trend-up", "success", label)}
        ${kpi10("R\xE9sultat caisse principale", fcfa(T.enc - T.dg - T.dec), "fa-scale-balanced", T.enc - T.dg - T.dec >= 0 ? "primary" : "danger", `apr\xE8s Fonds DG (${fcfa(T.dg)}) et d\xE9penses`)}
        ${kpi10("Effectif actif", num(T.eff), "fa-user-graduate", "info", `${actives.length} sites`)}
        ${kpi10("Impay\xE9s \xE0 ce jour", fcfa(T.imp), "fa-sack-xmark", "danger", "tous sites")}
      </div>
      <div class="card solid mb-2"><div class="card-head"><h3>Classement \u2014 ${esc(METRICS[state.metric][0])}</h3></div>
        <div class="rank-list">${ranked.map((r, i) => `<div class="rank-item ${i < 3 ? "top" : ""}"><span class="rank-medal">${medal(i)}</span><span class="grow"><b>${esc(r.s.nom)}</b><span class="tiny muted">${esc(r.s.ville)}</span></span>
          <b>${state.metric === "recouvrement" ? Math.round(r.recouvrement) + " %" : METRICS[state.metric][1] ? fcfa(r[state.metric]) : num(r[state.metric])}</b></div>`).join("")}</div></div>
      <div class="card solid mb-2"><div class="card-head"><h3>Encaissements, d\xE9penses et r\xE9sultat par site</h3>${legend([{ label: "Encaissements", color: "#16a34a" }, { label: "D\xE9caissements", color: "#e5484d" }, { label: "R\xE9sultat", color: "#1e4fa1" }])}</div>
        ${barChart(rows.map((r) => r.s.nom.replace(/^Site\s+/i, "")), [{ label: "Encaissements", color: "#16a34a", values: rows.map((r) => r.enc) }, { label: "D\xE9caissements", color: "#e5484d", values: rows.map((r) => r.dec) }, { label: "R\xE9sultat", color: "#1e4fa1", values: rows.map((r) => Math.max(0, r.resultat)) }])}</div>
      <div class="card solid mb-2"><div class="card-head"><h3>Indicateurs d\xE9taill\xE9s</h3></div>
        <div class="table-wrap"><table class="table responsive"><thead><tr><th>Site</th><th class="text-right">Effectif</th><th class="text-right">Nouveaux</th><th class="text-right">Encaiss\xE9</th><th class="text-right">D\xE9caiss\xE9</th><th class="text-right">R\xE9sultat</th><th>Recouvrement</th><th class="text-right">Impay\xE9s</th><th class="text-right">FCFA/\xE9tudiant</th><th class="text-right">S\xE9ances</th><th class="text-right">\xC9carts caisse</th></tr></thead><tbody>
        ${rows.map((r) => `<tr><td class="cell-main"><b>${esc(r.s.nom)}</b><div class="tiny muted">${esc(r.s.ville)}</div></td><td data-label="Effectif" class="text-right">${num(r.effectif)}</td><td data-label="Nouveaux" class="text-right">${num(r.nouveaux)}</td>
          <td data-label="Encaiss\xE9" class="text-right c-success">${num(r.enc)}</td><td data-label="D\xE9caiss\xE9" class="text-right c-danger">${num(r.dec)}</td><td data-label="R\xE9sultat" class="text-right bold ${r.resultat < 0 ? "c-danger" : ""}">${num(r.resultat)}</td>
          <td data-label="Recouvrement"><div class="progress"><span style="width:${Math.min(100, r.recouvrement)}%;background:var(--${r.recouvrement >= 90 ? "success" : r.recouvrement >= 70 ? "warning" : "danger"})"></span></div><span class="tiny">${Math.round(r.recouvrement)} %</span></td>
          <td data-label="Impay\xE9s" class="text-right">${num(r.impayes)}</td><td data-label="Par \xE9tudiant" class="text-right small">${num(Math.round(r.parEtudiant))}</td><td data-label="S\xE9ances" class="text-right">${num(r.seances)}</td><td data-label="\xC9carts" class="text-right ${r.ecarts ? "c-danger" : ""}">${num(r.ecarts)}</td></tr>`).join("")}
        </tbody></table></div><p class="tiny muted mt-1">\xAB Par \xE9tudiant \xBB = encaissements de la p\xE9riode \xF7 effectif actif. Recouvrement = montant pay\xE9 \xF7 montant d\xFB \xE0 ce jour (\xE9tudiants actifs).</p></div>
      <div class="card solid"><div class="card-head"><h3>Rentabilit\xE9 par fili\xE8re</h3></div>
        ${fil.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Fili\xE8re</th><th class="text-right">\xC9tudiants</th><th class="text-right">Encaiss\xE9 (${esc(label)})</th><th class="text-right">Par \xE9tudiant</th><th class="text-right">Impay\xE9s</th><th style="width:25%">Part des recettes</th></tr></thead><tbody>
        ${fil.map((x) => `<tr><td class="cell-main"><b>${esc(x.f.nom)}</b></td><td data-label="\xC9tudiants" class="text-right">${x.n}</td><td data-label="Encaiss\xE9" class="text-right bold">${num(x.enc)}</td><td data-label="Par \xE9tudiant" class="text-right">${num(x.n ? Math.round(x.enc / x.n) : 0)}</td><td data-label="Impay\xE9s" class="text-right c-danger">${num(x.imp)}</td>
          <td data-label="Part"><div class="progress"><span style="width:${T.enc ? x.enc / T.enc * 100 : 0}%;background:var(--primary)"></span></div><span class="tiny">${T.enc ? Math.round(x.enc / T.enc * 100) : 0} %</span></td></tr>`).join("")}</tbody></table></div>` : empty("Aucune donn\xE9e", "fa-layer-group")}</div>`;
      bindTips(el);
    };
    draw();
    el.addEventListener("click", (e) => {
      const p = e.target.closest("[data-per]");
      if (p) {
        state.periode = p.dataset.per;
        draw();
      }
      if (e.target.closest("#csv")) downloadCSV(`comparatif-sites-${state.periode === "mois" ? state.month : state.year}.csv`, compute(), [
        { label: "Site", value: (r) => r.s.nom },
        { label: "Ville", value: (r) => r.s.ville },
        { label: "Effectif actif", value: "effectif" },
        { label: "Nouvelles inscriptions", value: "nouveaux" },
        { label: "Encaissements", value: "enc" },
        { label: "Part Fonds DG", value: "dg" },
        { label: "D\xE9caissements", value: "dec" },
        { label: "R\xE9sultat", value: "resultat" },
        { label: "Recouvrement %", value: (r) => Math.round(r.recouvrement) },
        { label: "Impay\xE9s", value: "impayes" },
        { label: "S\xE9ances donn\xE9es", value: "seances" },
        { label: "\xC9carts de caisse", value: "ecarts" }
      ]);
    });
    el.addEventListener("change", (e) => {
      if (e.target.id === "f-month") {
        state.month = e.target.value || iso().slice(0, 7);
        draw();
      }
      if (e.target.id === "f-year") {
        state.year = e.target.value;
        draw();
      }
      if (e.target.id === "f-metric") {
        state.metric = e.target.value;
        draw();
      }
    });
  }
  function kpi10(label, value, icon, tone, foot) {
    return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value" style="font-size:1.45rem">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
  }
  var init_comparatif = __esm({
    "public/js/pages/comparatif.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_domain();
      init_charts();
    }
  });

  // public/js/pages/portail.js
  var portail_exports = {};
  __export(portail_exports, {
    render: () => render28
  });
  async function render28({ el, query }) {
    document.title = "Espace \xE9tudiant \xB7 Institut C-Tech";
    let saved = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(KEY) || "null");
    } catch {
    }
    if (saved) {
      try {
        return dashboard(el, await store.rpc("portail_etudiant", { p_matricule: saved.m, p_code: saved.c }));
      } catch {
        sessionStorage.removeItem(KEY);
      }
    }
    loginForm(el, query.m || "");
  }
  function shell(inner) {
    return `<div class="public-wrap"><header class="public-head"><img src="assets/img/logo.png" alt="" width="44" height="44"><div><b>Institut C-Tech</b><span>Espace \xE9tudiant</span></div></header>${inner}
    <p class="tiny muted text-center mt-3">\xA9 ${(/* @__PURE__ */ new Date()).getFullYear()} Institut Congo Technologie \xB7 Brazzaville \xB7 Pointe-Noire</p></div>`;
  }
  function loginForm(el, m) {
    el.innerHTML = shell(`<div class="card solid public-card">
    <div class="text-center"><div class="dialog-icon tone-primary" style="margin:0 auto 1rem"><i class="fa-solid fa-user-graduate"></i></div>
      <h2>Bienvenue dans votre espace</h2><p class="muted small">Notes, paiements, emploi du temps et pr\xE9sences. Votre <b>code d'acc\xE8s</b> figure au verso de votre carte d'\xE9tudiant (ou demandez-le \xE0 l'administration).</p></div>
    <form id="pf" class="stack mt-2">
      <div class="field"><label for="pm">Matricule</label><input class="input" id="pm" name="m" required value="${esc(m)}" placeholder="CT-BZV-PTP-26-0001" autocomplete="username" style="text-transform:uppercase"></div>
      <div class="field"><label for="pc">Code d'acc\xE8s (6 chiffres)</label><input class="input otp-input" id="pc" name="c" required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="current-password" placeholder="\u2022\u2022\u2022\u2022\u2022\u2022"></div>
      <button class="btn btn-primary btn-block" type="submit"><i class="fa-solid fa-right-to-bracket"></i> Acc\xE9der \xE0 mon espace</button>
    </form></div>`);
    const f = el.querySelector("#pf");
    (m ? f.c : f.m).focus();
    f.onsubmit = async (e) => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      const b = f.querySelector("[type=submit]");
      b.disabled = true;
      try {
        const data = await store.rpc("portail_etudiant", { p_matricule: f.m.value.trim().toUpperCase(), p_code: f.c.value.trim() });
        sessionStorage.setItem(KEY, JSON.stringify({ m: f.m.value.trim().toUpperCase(), c: f.c.value.trim() }));
        dashboard(el, data);
      } catch (err) {
        toast(err.message, "error", 6e3);
        b.disabled = false;
      }
    };
  }
  function dashboard(el, D) {
    const s = D.student;
    const ctx = makeCtx({ sites: D.sites || [D.site], secteurs: D.secteur ? [D.secteur] : [], filieres: D.filiere ? [D.filiere] : [], sessions: D.session ? [D.session] : [] });
    const b = studentBalance(s, D.payments, ctx);
    const bs = BALANCE_STATES[b.state];
    const grades = (D.grades || []).filter((g) => g.evaluation);
    let w = 0, t = 0;
    grades.forEach((g) => {
      const c = Number(g.evaluation.coefficient) || 1;
      t += g.note / (g.evaluation.bareme || 20) * 20 * c;
      w += c;
    });
    const moy = w ? t / w : null;
    const today = iso();
    const next = (D.schedules || []).filter((x) => x.date >= today);
    let tab = "accueil";
    const draw = () => {
      el.innerHTML = shell(`
      <div class="card solid public-card wide">
        <div class="profile-head">${s.photo ? `<img src="${esc(s.photo)}" alt="" class="avatar lg" style="object-fit:cover">` : `<span class="avatar lg">${esc((s.prenom?.[0] || "") + (s.nom?.[0] || ""))}</span>`}
          <div class="grow"><h2>${esc(s.prenom)} ${esc(s.nom)}</h2><p class="small muted">${esc(s.matricule)} \xB7 ${esc(D.filiere?.nom || "")} \xB7 ${esc(D.site?.nom || "")}</p>
            <div class="flex flex-wrap mt-1" style="gap:.35rem">${badge(STATUTS_ETUDIANT[s.statut]?.label || s.statut, STATUTS_ETUDIANT[s.statut]?.tone || "primary")} ${badge(bs.label, bs.tone)}</div></div>
          <button class="btn btn-ghost btn-sm" id="out"><i class="fa-solid fa-right-from-bracket"></i> Quitter</button></div>
        <div class="tabs mt-2">${[["accueil", "fa-house", "Accueil"], ["paiements", "fa-wallet", "Paiements"], ["notes", "fa-file-pen", "Notes"], ["edt", "fa-calendar-week", "Emploi du temps"], ["presences", "fa-clipboard-check", "Pr\xE9sences"], ["docs", "fa-print", "Documents"]].map(([k2, i, l]) => `<button data-t="${k2}" class="${tab === k2 ? "active" : ""}"><i class="fa-solid ${i}"></i> ${l}</button>`).join("")}</div>
        <div id="pt" class="mt-2">${body()}</div>
      </div>`);
    };
    const body = () => {
      if (tab === "accueil") return `
      <div class="grid grid-auto" style="grid-template-columns:repeat(auto-fit,minmax(11rem,1fr));gap:.75rem">
        <div class="price-pill"><span>Co\xFBt de la formation</span><b>${fcfa(b.total)}</b></div><div class="price-pill"><span>D\xE9j\xE0 pay\xE9</span><b class="c-success">${fcfa(b.paid)}</b></div>
        <div class="price-pill"><span>Reste \xE0 payer</span><b>${fcfa(b.remaining)}</b></div><div class="price-pill"><span>Impay\xE9 \xE0 ce jour</span><b class="${b.arrears ? "c-danger" : "c-success"}">${fcfa(b.arrears)}</b></div>
        <div class="price-pill"><span>Moyenne g\xE9n\xE9rale</span><b>${moy == null ? "\u2014" : moy.toFixed(2) + " / 20"}</b></div><div class="price-pill"><span>S\xE9ances pr\xE9sentes</span><b>${(D.presences || []).length}</b></div></div>
      <div class="progress lg striped mt-2"><span style="width:${Math.min(100, b.paid / (b.total || 1) * 100)}%;background-color:${bs.color}"></span></div>
      <h3 class="mt-3 mb-1">Prochains cours</h3>${next.length ? `<div class="list">${next.slice(0, 5).map((x) => `<div class="list-item"><span class="kpi-icon tone-primary"><i class="fa-solid fa-chalkboard"></i></span><span class="grow"><b>${esc(x.module)}</b><span>${fdate(x.date, { weekday: "long", day: "numeric", month: "long" })} \xB7 ${esc(x.heure_debut)}\u2013${esc(x.heure_fin)}${x.salle ? " \xB7 " + esc(x.salle) : ""}${x.formateur ? " \xB7 " + esc(x.formateur) : ""}</span></span></div>`).join("")}</div>` : '<p class="small muted">Aucun cours programm\xE9 dans les 3 prochaines semaines.</p>'}
      ${(D.evaluations || []).length ? `<h3 class="mt-3 mb-1">\xC9valuations \xE0 venir</h3><div class="list">${D.evaluations.map((e) => `<div class="list-item"><span class="kpi-icon tone-accent"><i class="fa-solid fa-file-pen"></i></span><span class="grow"><b>${esc(e.titre)}</b><span>${esc(TYPES_EVALUATION[e.type]?.label || e.type)} \xB7 ${esc(e.module)} \xB7 ${fdate(e.date, { weekday: "long", day: "numeric", month: "long" })}</span></span></div>`).join("")}</div>` : ""}`;
      if (tab === "paiements") return D.payments.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Re\xE7u</th><th>Date</th><th>Objet</th><th>Mode</th><th class="text-right">Montant</th></tr></thead><tbody>
        ${D.payments.map((p) => `<tr><td class="cell-main"><a href="${esc(recuURL(p))}" target="_blank" rel="noopener"><b>${esc(p.recu_no)}</b> <i class="fa-solid fa-shield-halved tiny"></i></a></td><td data-label="Date">${fdate(p.date_paiement)}</td><td data-label="Objet">${esc(TYPES_ENCAISSEMENT[p.type] || p.type)}${p.mois_index ? " n\xB0" + p.mois_index : ""}</td><td data-label="Mode">${esc(MODES_PAIEMENT[p.mode]?.label || p.mode)}</td>
          <td data-label="Montant" class="text-right bold">${num(p.montant)}${p.montant_rembourse ? `<div class="tiny c-danger">rembours\xE9 \u2212${num(p.montant_rembourse)}</div>` : ""}</td></tr>`).join("")}</tbody></table></div>` : empty("Aucun paiement", "fa-wallet");
      if (tab === "notes") return grades.length ? `<div class="flex flex-wrap mb-2" style="gap:.5rem"><div class="price-pill"><span>Moyenne</span><b class="${moy >= 10 ? "c-success" : "c-danger"}">${moy.toFixed(2)} / 20</b></div><div class="price-pill"><span>Mention</span><b>${MENTIONS(moy)}</b></div></div>
        <div class="table-wrap"><table class="table responsive"><thead><tr><th>\xC9valuation</th><th>Type</th><th>Date</th><th>Coef.</th><th class="text-right">Note</th></tr></thead><tbody>
        ${grades.map((g) => `<tr><td class="cell-main"><b>${esc(g.evaluation.titre)}</b><div class="small muted">${esc(g.evaluation.module)}</div>${g.appreciation ? `<div class="tiny muted">${esc(g.appreciation)}</div>` : ""}</td><td data-label="Type">${esc(TYPES_EVALUATION[g.evaluation.type]?.label || "")}</td><td data-label="Date">${fdate(g.evaluation.date)}</td><td data-label="Coef.">${g.evaluation.coefficient}</td>
          <td data-label="Note" class="text-right bold ${g.note >= g.evaluation.bareme / 2 ? "c-success" : "c-danger"}">${g.note} / ${g.evaluation.bareme}</td></tr>`).join("")}</tbody></table></div>` : empty("Aucune note pour le moment", "fa-file-pen");
      if (tab === "edt") {
        const byDay = {};
        (D.schedules || []).forEach((x) => {
          var _a;
          return (byDay[_a = x.date] || (byDay[_a] = [])).push(x);
        });
        return Object.keys(byDay).length ? Object.entries(byDay).map(([d, l]) => `<div class="mb-2"><b style="text-transform:capitalize">${fdate(d, { weekday: "long", day: "numeric", month: "long" })}</b>${d === today ? ` <span class="badge tone-success">Aujourd'hui</span>` : ""}
        <div class="list mt-1">${l.map((x) => `<div class="list-item"><span class="tag">${esc(x.heure_debut)}\u2013${esc(x.heure_fin)}</span><span class="grow"><b>${esc(x.module)}</b><span>${esc(x.formateur || "")}${x.salle ? " \xB7 " + esc(x.salle) : ""}</span></span></div>`).join("")}</div></div>`).join("") : empty("Aucun cours programm\xE9", "fa-calendar-week");
      }
      if (tab === "presences") return (D.presences || []).length ? `<p class="small muted mb-1">${D.presences.length} pr\xE9sence(s) enregistr\xE9e(s) par QR code.</p><div class="list">${D.presences.map((p) => `<div class="list-item"><span class="kpi-icon tone-success"><i class="fa-solid fa-check"></i></span><span class="grow"><b>${esc(p.module || "S\xE9ance")}</b><span>${fdate(p.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span></span></div>`).join("")}</div>` : empty("Aucune pr\xE9sence enregistr\xE9e", "fa-clipboard-check");
      if (tab === "docs") return `<div class="list">
      <button class="list-item" data-doc="situation" style="width:100%;text-align:left"><span class="kpi-icon tone-primary"><i class="fa-solid fa-wallet"></i></span><span class="grow"><b>Situation financi\xE8re</b><span>Paiements, reste \xE0 payer \u2014 document informatif</span></span><i class="fa-solid fa-print"></i></button>
      <button class="list-item" data-doc="releve" style="width:100%;text-align:left"><span class="kpi-icon tone-accent"><i class="fa-solid fa-file-lines"></i></span><span class="grow"><b>Relev\xE9 de notes provisoire</b><span>Toutes vos notes et votre moyenne</span></span><i class="fa-solid fa-print"></i></button></div>
      <p class="tiny muted mt-2">Les attestations, certificats et relev\xE9s officiels sign\xE9s sont d\xE9livr\xE9s par l'administration de votre site.</p>`;
      return "";
    };
    draw();
    el.onclick = (e) => {
      const t2 = e.target.closest("[data-t]");
      if (t2) {
        tab = t2.dataset.t;
        draw();
        return;
      }
      if (e.target.closest("#out")) {
        sessionStorage.removeItem(KEY);
        loginForm(el, s.matricule);
        return;
      }
      const d = e.target.closest("[data-doc]");
      if (d) {
        const head = `<table class="doc-table doc-id"><tr><th>Nom et pr\xE9nom(s)</th><td><b>${esc(s.nom)} ${esc(s.prenom)}</b></td><th>Matricule</th><td>${esc(s.matricule)}</td></tr><tr><th>Fili\xE8re</th><td>${esc(D.filiere?.nom || "")}</td><th>Session</th><td>${esc(D.session?.nom || "")}</td></tr></table>`;
        const note = `<p class="small" style="margin-top:6mm;color:#666">Document \xE9dit\xE9 le ${fdate(today, { day: "2-digit", month: "long", year: "numeric" })} depuis l'espace \xE9tudiant \u2014 \xE0 titre informatif, sans valeur officielle.</p>`;
        const body2 = d.dataset.doc === "situation" ? `${head}<table class="doc-grid"><thead><tr><th>Re\xE7u</th><th>Date</th><th>Objet</th><th>Montant</th></tr></thead><tbody>${D.payments.map((p) => `<tr><td>${esc(p.recu_no)}</td><td>${fdate(p.date_paiement)}</td><td>${esc(TYPES_ENCAISSEMENT[p.type] || p.type)}${p.mois_index ? " n\xB0" + p.mois_index : ""}</td><td class="c">${num(p.montant - (p.montant_rembourse || 0))}</td></tr>`).join("")}</tbody></table>
          <table class="doc-table doc-total"><tr><th>Co\xFBt total</th><td>${num(b.total)} FCFA</td><th>Pay\xE9 (scolarit\xE9)</th><td>${num(b.paid)} FCFA</td><th>Reste</th><td><b>${num(b.remaining)} FCFA</b></td></tr></table>${note}` : `${head}<table class="doc-grid"><thead><tr><th>Date</th><th>\xC9valuation</th><th>Module</th><th>Coef.</th><th>Note</th></tr></thead><tbody>${grades.map((g) => `<tr><td>${fdate(g.evaluation.date)}</td><td>${esc(g.evaluation.titre)}</td><td>${esc(g.evaluation.module)}</td><td class="c">${g.evaluation.coefficient}</td><td class="c">${g.note} / ${g.evaluation.bareme}</td></tr>`).join("")}</tbody></table>
          <table class="doc-table doc-total"><tr><th>Moyenne</th><td><b>${moy == null ? "\u2014" : moy.toFixed(2) + " / 20"}</b></td><th>Mention</th><td>${moy == null ? "\u2014" : MENTIONS(moy)}</td></tr></table>${note}`;
        printHTML(officialPage({ settings: D.settings || {}, sites: D.sites || [], title: d.dataset.doc === "situation" ? "SITUATION FINANCI\xC8RE" : "RELEV\xC9 DE NOTES PROVISOIRE", body: body2 }));
      }
    };
  }
  var KEY;
  var init_portail = __esm({
    "public/js/pages/portail.js"() {
      init_store();
      init_utils();
      init_ui();
      init_domain();
      init_catalog();
      init_docs();
      init_qr();
      KEY = "ctech.portail";
    }
  });

  // public/js/pages/verifier.js
  var verifier_exports = {};
  __export(verifier_exports, {
    render: () => render29
  });
  async function render29({ el, params, query }) {
    document.title = "V\xE9rification de re\xE7u \xB7 Institut C-Tech";
    const recu = decodeURIComponent(params[0] || query.r || ""), code = query.c || "";
    const shell2 = (inner) => `<div class="public-wrap"><header class="public-head"><img src="assets/img/logo.png" alt="" width="44" height="44"><div><b>Institut C-Tech</b><span>V\xE9rification de re\xE7u</span></div></header>${inner}</div>`;
    const form2 = (msg = "") => {
      el.innerHTML = shell2(`<div class="card solid public-card">${msg}
      <form id="vf" class="stack mt-1"><div class="field"><label for="vr">Num\xE9ro du re\xE7u</label><input class="input" id="vr" name="r" required value="${esc(recu)}" placeholder="R000123" style="text-transform:uppercase"></div>
      <div class="field"><label for="vc">Code d'authenticit\xE9 (8 caract\xE8res)</label><input class="input" id="vc" name="c" required value="${esc(code)}" maxlength="8" style="text-transform:uppercase"></div>
      <button class="btn btn-primary btn-block"><i class="fa-solid fa-magnifying-glass"></i> V\xE9rifier</button></form></div>`);
      el.querySelector("#vf").onsubmit = (e) => {
        e.preventDefault();
        location.hash = `#/verifier/${encodeURIComponent(e.target.r.value.trim().toUpperCase())}?c=${encodeURIComponent(e.target.c.value.trim().toUpperCase())}`;
      };
    };
    if (!recu || !code) return form2(`<h2>V\xE9rifier un re\xE7u</h2><p class="small muted">Scannez le QR code du re\xE7u ou saisissez son num\xE9ro et son code d'authenticit\xE9.</p>`);
    el.innerHTML = shell2('<div class="card solid public-card"><div class="spinner"></div></div>');
    let r;
    try {
      r = await store.rpc("verifier_recu", { p_recu: recu, p_code: code });
    } catch (e) {
      return form2(`<p class="c-danger">${esc(e.message)}</p>`);
    }
    if (!r?.valide) return form2(`<div class="verify-ko"><i class="fa-solid fa-circle-xmark"></i><h2>Re\xE7u non reconnu</h2><p>Aucun re\xE7u <b>${esc(recu)}</b> ne correspond \xE0 ce code. Ce document n'est peut-\xEAtre pas authentique : contactez l'administration de l'Institut C-Tech.</p></div>`);
    const net = r.montant - (r.montant_rembourse || 0);
    el.innerHTML = shell2(`<div class="card solid public-card"><div class="verify-ok"><i class="fa-solid fa-circle-check"></i><h2>Re\xE7u authentique</h2><p class="small">\xC9mis par l'Institut C-Tech et enregistr\xE9 dans sa comptabilit\xE9.</p></div>
    <div class="info-grid mt-2">
      <div><span>Re\xE7u n\xB0</span><b>${esc(r.recu_no)}</b></div><div><span>Date</span><b>${fdate(r.date, { day: "2-digit", month: "long", year: "numeric" })}</b></div>
      <div><span>Payeur</span><b>${esc(r.etudiant || "\u2014")}</b></div><div><span>Matricule</span><b>${esc(r.matricule || "\u2014")}</b></div>
      <div><span>Objet</span><b>${esc(TYPES_ENCAISSEMENT[r.type] || r.type)}${r.mois_index ? " n\xB0" + r.mois_index : ""}</b></div><div><span>Mode</span><b>${esc(MODES_PAIEMENT[r.mode]?.label || r.mode)}</b></div>
      <div><span>Montant</span><b style="font-size:1.2rem">${num(r.montant)} FCFA</b></div><div><span>Site</span><b>${esc(r.site || "")} \xB7 ${esc(r.ville || "")}</b></div>
    </div>
    ${r.montant_rembourse ? `<div class="list-item mt-2" style="background:var(--warning-100)"><i class="fa-solid fa-rotate-left c-warning"></i><span class="grow small">Ce re\xE7u a fait l'objet d'un remboursement de <b>${num(r.montant_rembourse)} FCFA</b> \u2014 montant conserv\xE9 : <b>${num(net)} FCFA</b>.</span></div>` : ""}
    <p class="tiny muted mt-2 text-center">V\xE9rifi\xE9 le ${(/* @__PURE__ */ new Date()).toLocaleString("fr-FR")}</p></div>`);
  }
  var init_verifier = __esm({
    "public/js/pages/verifier.js"() {
      init_store();
      init_utils();
      init_catalog();
    }
  });

  // public/js/pages/presence.js
  var presence_exports = {};
  __export(presence_exports, {
    render: () => render30
  });
  async function render30({ el, params }) {
    document.title = "Pr\xE9sence \xB7 Institut C-Tech";
    const token = params[0] || "";
    const shell2 = (inner) => `<div class="public-wrap"><header class="public-head"><img src="assets/img/logo.png" alt="" width="44" height="44"><div><b>Institut C-Tech</b><span>Pr\xE9sence au cours</span></div></header>${inner}</div>`;
    let info = null;
    try {
      info = token ? await store.rpc("presence_info", { p_token: token }) : null;
    } catch {
    }
    if (!info) {
      el.innerHTML = shell2('<div class="card solid public-card"><div class="verify-ko"><i class="fa-solid fa-circle-xmark"></i><h2>QR code inconnu</h2><p>Scannez le QR code affich\xE9 par votre formateur.</p></div></div>');
      return;
    }
    if (!info.ouverte) {
      el.innerHTML = shell2(`<div class="card solid public-card"><div class="verify-ko"><i class="fa-solid fa-clock"></i><h2>Prise de pr\xE9sence ferm\xE9e</h2><p>${esc(info.module || "")} \u2014 ${fdate(info.date)}</p></div></div>`);
      return;
    }
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(KEY2) || "{}");
    } catch {
    }
    el.innerHTML = shell2(`<div class="card solid public-card">
    <div class="text-center"><div class="dialog-icon tone-success" style="margin:0 auto .75rem"><i class="fa-solid fa-clipboard-check"></i></div>
      <h2>${esc(info.module || "S\xE9ance")}</h2><p class="small muted">${fdate(info.date, { weekday: "long", day: "numeric", month: "long" })} \xB7 ${esc(info.site || "")}<br>${esc((info.filieres || []).join(" \xB7 "))}</p></div>
    <form id="prf" class="stack mt-2">
      <div class="field"><label for="m">Matricule</label><input class="input" id="m" name="m" required value="${esc(saved.m || "")}" style="text-transform:uppercase" autocomplete="username"></div>
      <div class="field"><label for="c">Code d'acc\xE8s (verso de la carte)</label><input class="input otp-input" id="c" name="c" required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" value="${esc(saved.c || "")}" autocomplete="current-password"></div>
      <label class="flex small"><input type="checkbox" id="mem" ${saved.m ? "checked" : ""}> Se souvenir de moi sur ce t\xE9l\xE9phone</label>
      <button class="btn btn-primary btn-block" type="submit"><i class="fa-solid fa-hand"></i> Je suis pr\xE9sent(e)</button>
    </form></div>`);
    const f = el.querySelector("#prf");
    f.onsubmit = async (e) => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      const b = f.querySelector("[type=submit]");
      b.disabled = true;
      try {
        const r = await store.rpc("marquer_presence", { p_token: token, p_matricule: f.m.value.trim().toUpperCase(), p_code: f.c.value.trim() });
        try {
          if (f.querySelector("#mem").checked) localStorage.setItem(KEY2, JSON.stringify({ m: f.m.value.trim().toUpperCase(), c: f.c.value.trim() }));
          else localStorage.removeItem(KEY2);
        } catch {
        }
        el.querySelector(".public-card").innerHTML = `<div class="verify-ok"><i class="fa-solid fa-circle-check"></i><h2>Pr\xE9sence enregistr\xE9e</h2><p><b>${esc(r.nom)}</b><br>${esc(r.module || "")} \xB7 ${esc(r.heure)}</p></div>`;
        try {
          navigator.vibrate?.(80);
        } catch {
        }
      } catch (err) {
        toast(err.message, "error", 6e3);
        b.disabled = false;
      }
    };
  }
  var KEY2;
  var init_presence = __esm({
    "public/js/pages/presence.js"() {
      init_store();
      init_utils();
      init_ui();
      KEY2 = "ctech.presence.id";
    }
  });

  // public/js/importspecs.js
  var importspecs_exports = {};
  __export(importspecs_exports, {
    SPECS: () => SPECS,
    attachIO: () => attachIO
  });
  function finder(list2, ...fields) {
    return (v) => {
      const n = N(v);
      if (!n) return null;
      return list2.find((x) => fields.some((f) => N(x[f]) === n)) || list2.find((x) => fields.some((f) => N(x[f]).includes(n) || n.length > 3 && n.includes(N(x[f])))) || null;
    };
  }
  async function base() {
    const [sites, secteurs, filieres, sessions] = await store.many("sites", "secteurs", "filieres", "sessions");
    const site = finder(sites, "nom", "code", "id");
    const fil = finder(filieres, "sigle", "nom", "id");
    const ses = finder(sessions, "nom", "id");
    const defSite = () => sites.find((s) => s.id === (window.ctechApp?.site || me().site_id)) || null;
    return {
      sites,
      secteurs,
      filieres,
      sessions,
      site: (v) => v ? allowedSite(need(site(v), "Site", v)) : need(defSite(), "Site", "(non pr\xE9cis\xE9)"),
      fil: (v) => need(fil(v), "Fili\xE8re", v),
      ses: (v) => v ? need(ses(v), "Session", v) : [...sessions].sort((a, b) => (a.statut === "en_cours" ? -1 : 1) - (b.statut === "en_cours" ? -1 : 1) || b.date_debut.localeCompare(a.date_debut))[0]
    };
  }
  async function oneByOne(table, recs, label) {
    let ok = 0;
    const errs = [];
    for (const r of recs) {
      try {
        await store.insert(table, r, label?.(r));
        ok++;
      } catch (e) {
        errs.push(e.message);
      }
    }
    if (errs.length) toast(`${errs.length} ligne(s) refus\xE9e(s) : ${[...new Set(errs)].slice(0, 2).join(" \xB7 ")}`, "error", 9e3);
    return ok;
  }
  function attachIO(key, page, app2) {
    const spec = SPECS[key];
    if (!spec) return;
    const ensure = () => {
      const bar = page.querySelector(".page-head .page-actions");
      if (!bar) return;
      if (spec.build && spec.perm?.() && !bar.querySelector("[data-io=import]")) {
        const b = document.createElement("button");
        b.className = "btn btn-ghost";
        b.dataset.io = "import";
        b.innerHTML = '<i class="fa-solid fa-file-import"></i> Importer';
        b.onclick = () => importDialog({ ...spec, onDone: () => {
          store.invalidate(spec.table);
          app2.refresh();
        } });
        bar.prepend(b);
      }
      if (spec.exportData && !bar.querySelector("[data-io=export]")) {
        const b = document.createElement("button");
        b.className = "btn btn-ghost";
        b.dataset.io = "export";
        b.innerHTML = '<i class="fa-solid fa-file-export"></i> Exporter';
        b.onclick = async () => {
          try {
            const d = await spec.exportData(app2);
            exportDialog(d.filename, d.rows, d.columns);
          } catch (e) {
            toast(e.message, "error");
          }
        };
        bar.prepend(b);
      }
    };
    ensure();
    const obs = new MutationObserver(() => {
      if (!page.isConnected) return obs.disconnect();
      ensure();
    });
    obs.observe(page, { childList: true, subtree: true });
  }
  var N, need, toDate2, toNum, toTime, fromDict, list, allowedSite, SPECS;
  var init_importspecs = __esm({
    "public/js/importspecs.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_exporter();
      init_domain();
      init_catalog();
      N = (v) => normalize(String(v ?? "")).trim();
      need = (x, what, v) => {
        if (!x) throw new Error(`${what} introuvable : \xAB ${v} \xBB`);
        return x;
      };
      toDate2 = (v) => {
        v = String(v ?? "").trim();
        if (!v) return null;
        let m;
        if (m = v.match(/^(\d{4})-(\d{2})-(\d{2})/)) return `${m[1]}-${m[2]}-${m[3]}`;
        if (m = v.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/)) return `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
        if (/^\d{5}$/.test(v)) return iso(new Date(Date.UTC(1899, 11, 30) + Number(v) * 864e5));
        throw new Error(`Date invalide : \xAB ${v} \xBB`);
      };
      toNum = (v, what = "Montant") => {
        if (v === "" || v == null) return null;
        const n = Number(String(v).replace(/[\s  ]|FCFA|XAF/gi, "").replace(",", "."));
        if (Number.isNaN(n)) throw new Error(`${what} invalide : \xAB ${v} \xBB`);
        return n;
      };
      toTime = (v) => {
        const m = String(v || "").match(/(\d{1,2})\s*[h:]\s*(\d{2})?/i);
        if (!m) throw new Error(`Heure invalide : \xAB ${v} \xBB`);
        return `${m[1].padStart(2, "0")}:${m[2] || "00"}`;
      };
      fromDict = (dict, v, what, labelOf = (x) => x) => {
        const n = N(v);
        const e = Object.entries(dict).find(([k2, x]) => N(k2) === n || N(labelOf(x)) === n || N(labelOf(x)).startsWith(n));
        if (!e) throw new Error(`${what} inconnu(e) : \xAB ${v} \xBB`);
        return e[0];
      };
      list = (v) => String(v || "").split(/[;,/&+]|\set\s/i).map((x) => x.trim()).filter(Boolean);
      allowedSite = (s) => {
        if (!isSuper() && s.id !== me().site_id) throw new Error(`Site non autoris\xE9 : ${s.nom}`);
        return s;
      };
      SPECS = {
        inscriptions: {
          title: "Inscriptions (\xE9tudiants)",
          table: "students",
          perm: () => can("inscriptions", "c"),
          columns: [
            { key: "matricule", label: "Matricule" },
            { key: "nom", label: "Nom", required: true },
            { key: "prenom", label: "Pr\xE9nom", required: true, aliases: ["Pr\xE9nom(s)", "Prenoms"] },
            { key: "sexe", label: "Sexe" },
            { key: "date_naissance", label: "Date de naissance" },
            { key: "lieu_naissance", label: "Lieu de naissance" },
            { key: "nationalite", label: "Nationalit\xE9" },
            { key: "telephone", label: "T\xE9l\xE9phone", required: true },
            { key: "telephone2", label: "T\xE9l\xE9phone 2" },
            { key: "telephone3", label: "T\xE9l\xE9phone 3" },
            { key: "email", label: "Email" },
            { key: "adresse", label: "Adresse" },
            { key: "quartier", label: "Quartier" },
            { key: "arrondissement", label: "Arrondissement", aliases: ["Arr", "Arr. N\xB0"] },
            { key: "niveau_etude", label: "Niveau d'\xE9tude", aliases: ["Niveau d'\xE9tudes", "Niveau"] },
            { key: "dernier_diplome", label: "Dernier dipl\xF4me obtenu", aliases: ["Dernier dipl\xF4me"] },
            { key: "site", label: "Site" },
            { key: "filiere", label: "Fili\xE8re", required: true, aliases: ["Formation", "Motif d'inscription"] },
            { key: "session", label: "Session" },
            { key: "duree", label: "Dur\xE9e (mois)", aliases: ["Dur\xE9e"] },
            { key: "date_inscription", label: "Date d'inscription", aliases: ["Date inscription"] },
            { key: "statut", label: "Statut" },
            { key: "tuteur_nom", label: "Tuteur", aliases: ["Nom du tuteur"] },
            { key: "tuteur_profession", label: "Profession du tuteur" },
            { key: "tuteur_telephone", label: "T\xE9l. tuteur", aliases: ["T\xE9l\xE9phone du tuteur"] }
          ],
          sample: [{ nom: "MABIALA", prenom: "Gr\xE2ce", sexe: "F", date_naissance: "2004-05-12", lieu_naissance: "Brazzaville", nationalite: "Congolaise", telephone: "+242 06 000 00 00", quartier: "Poto-Poto", arrondissement: "3", niveau_etude: "BAC", dernier_diplome: "BAC s\xE9rie G2", site: "Site Poto-Poto", filiere: "Assistanat de Direction", duree: 6, tuteur_nom: "MABIALA Jean", tuteur_profession: "Commer\xE7ant", tuteur_telephone: "+242 05 000 00 00" }],
          context: async () => ({ ...await base(), students: await store.all("students") }),
          build(o, c) {
            const site = c.site(o.site), fil = c.fil(o.filiere), ses = c.ses(o.session);
            if (o.matricule && c.students.some((s) => s.matricule === o.matricule.toUpperCase())) throw new Error(`Matricule d\xE9j\xE0 existant : ${o.matricule}`);
            const sexe = /^f/i.test(o.sexe) ? "F" : /^m|^h/i.test(o.sexe) ? "M" : "F";
            const statut = o.statut ? fromDict(STATUTS_ETUDIANT, o.statut, "Statut", (x) => x.label) : "actif";
            return {
              matricule: o.matricule ? o.matricule.toUpperCase() : null,
              nom: o.nom.toUpperCase(),
              prenom: o.prenom,
              sexe,
              date_naissance: toDate2(o.date_naissance),
              lieu_naissance: o.lieu_naissance || null,
              nationalite: o.nationalite || "Congolaise",
              telephone: o.telephone,
              telephone2: o.telephone2 || null,
              telephone3: o.telephone3 || null,
              email: o.email || null,
              adresse: o.adresse || null,
              quartier: o.quartier || null,
              arrondissement: o.arrondissement || null,
              niveau_etude: o.niveau_etude || null,
              dernier_diplome: o.dernier_diplome || null,
              site_id: site.id,
              filiere_id: fil.id,
              session_id: ses?.id || null,
              duree_mois: toNum(o.duree, "Dur\xE9e") || fil.duree_mois || 6,
              date_inscription: toDate2(o.date_inscription) || iso(),
              statut,
              tuteur_nom: o.tuteur_nom || null,
              tuteur_profession: o.tuteur_profession || null,
              tuteur_telephone: o.tuteur_telephone || null,
              dossier: {}
            };
          },
          async save(recs) {
            const [students, sites] = await Promise.all([store.all("students", { force: true }), store.all("sites")]);
            const S = byId(sites);
            const all = [...students];
            for (const r of recs) {
              if (!r.matricule) r.matricule = nextMatricule(S[r.site_id], all, parseDate(r.date_inscription));
              all.push(r);
            }
            return saveChunks("students", recs);
          }
        },
        formateurs: {
          title: "Formateurs",
          table: "formateurs",
          perm: () => can("formateurs", "c"),
          columns: [
            { key: "civilite", label: "Civilit\xE9" },
            { key: "nom", label: "Nom", required: true },
            { key: "prenom", label: "Pr\xE9nom" },
            { key: "telephone", label: "T\xE9l\xE9phone" },
            { key: "email", label: "Email" },
            { key: "adresse", label: "Adresse" },
            { key: "specialites", label: "Sp\xE9cialit\xE9s", aliases: ["Sp\xE9cialit\xE9"] },
            { key: "sites", label: "Sites", aliases: ["Sites d'intervention", "Site"] },
            { key: "taux", label: "Taux s\xE9ance", aliases: ["Taux de la s\xE9ance", "Taux"] },
            { key: "mode", label: "Mode de paiement", aliases: ["Mode"] }
          ],
          sample: [{ civilite: "M.", nom: "KOUBA", prenom: "Ars\xE8ne", telephone: "+242 06 000 00 00", specialites: "Bureautique, Secr\xE9tariat", sites: "Site Poto-Poto", taux: 5e3, mode: "Esp\xE8ces" }],
          context: base,
          build(o, c) {
            const sites = o.sites ? list(o.sites).map((v) => c.site(v).id) : [c.site("").id];
            return {
              civilite: o.civilite || null,
              nom: o.nom.toUpperCase(),
              prenom: o.prenom || null,
              telephone: o.telephone || null,
              email: o.email || null,
              adresse: o.adresse || null,
              specialites: o.specialites || null,
              site_ids: sites,
              taux_seance: toNum(o.taux, "Taux"),
              mode_paiement: o.mode ? fromDict(MODES_PAIEMENT, o.mode, "Mode", (x) => x.label) : "especes",
              actif: true
            };
          },
          save: (recs) => saveChunks("formateurs", recs)
        },
        filieres: {
          title: "Secteurs et fili\xE8res",
          table: "filieres",
          perm: () => isSuper(),
          columns: [
            { key: "secteur", label: "Secteur", required: true },
            { key: "nom", label: "Fili\xE8re", required: true, aliases: ["Nom"] },
            { key: "sigle", label: "Sigle" },
            { key: "duree", label: "Dur\xE9e (mois)", aliases: ["Dur\xE9e"] },
            { key: "ins", label: "Frais d'inscription" },
            { key: "men", label: "Mensualit\xE9" }
          ],
          sample: [{ secteur: "Secteur Tertiaire", nom: "Gestion des ressources humaines", sigle: "GRH", duree: 6, ins: 1e4, men: 2e4 }],
          context: base,
          build(o, c) {
            const sec = need(finder(c.secteurs, "nom", "id")(o.secteur), "Secteur", o.secteur);
            if (c.filieres.some((f) => N(f.nom) === N(o.nom))) throw new Error(`Fili\xE8re d\xE9j\xE0 existante : ${o.nom}`);
            return { secteur_id: sec.id, nom: o.nom, sigle: o.sigle || null, duree_mois: toNum(o.duree, "Dur\xE9e") || 6, frais_inscription: toNum(o.ins, "Frais d'inscription"), mensualite: toNum(o.men, "Mensualit\xE9"), actif: true };
          },
          save: (recs) => saveChunks("filieres", recs),
          exportData: async () => {
            const { filieres, secteurs } = await base();
            const S = byId(secteurs);
            return { filename: `filieres-${iso()}.xlsx`, rows: [...filieres].sort((a, b) => (S[a.secteur_id]?.ordre || 0) - (S[b.secteur_id]?.ordre || 0) || a.nom.localeCompare(b.nom)), columns: [
              { label: "Secteur", value: (f) => S[f.secteur_id]?.nom },
              { label: "Fili\xE8re", value: "nom" },
              { label: "Sigle", value: "sigle" },
              { label: "Dur\xE9e (mois)", value: "duree_mois" },
              { label: "Frais d'inscription", value: (f) => f.frais_inscription ?? S[f.secteur_id]?.frais_inscription },
              { label: "Mensualit\xE9", value: (f) => f.mensualite ?? S[f.secteur_id]?.mensualite },
              { label: "Active", value: (f) => f.actif === false ? "non" : "oui" }
            ] };
          }
        },
        cours: {
          title: "Cours",
          table: "cours",
          perm: () => can("cours", "c"),
          columns: [
            { key: "intitule", label: "Intitul\xE9", required: true, aliases: ["Cours", "Module"] },
            { key: "code", label: "Code" },
            { key: "filieres", label: "Fili\xE8res", required: true, aliases: ["Fili\xE8re"] },
            { key: "volume", label: "Volume horaire", aliases: ["Volume (h)", "Volume pr\xE9vu"] },
            { key: "formateur", label: "Formateur" },
            { key: "description", label: "Description" }
          ],
          sample: [{ intitule: "Bureautique \u2014 Word", code: "BUR-01", filieres: "AD, SEC", volume: 40, formateur: "KOUBA" }],
          context: async () => ({ ...await base(), formateurs: await store.all("formateurs") }),
          build(o, c) {
            const fm = o.formateur ? need(finder(c.formateurs, "nom", "id")(o.formateur.replace(/^(M\.|Mme|Mlle|Dr)\s*/i, "").split(" ")[0]), "Formateur", o.formateur) : null;
            return { intitule: o.intitule, code: o.code || null, filiere_ids: list(o.filieres).map((v) => c.fil(v).id), volume_horaire: toNum(o.volume, "Volume"), formateur_id: fm?.id || null, description: o.description || null, actif: true };
          },
          save: (recs) => saveChunks("cours", recs)
        },
        emploi_temps: {
          title: "Emploi du temps",
          table: "schedules",
          perm: () => can("emploi_temps", "c"),
          columns: [
            { key: "date", label: "Date", required: true },
            { key: "debut", label: "Heure de d\xE9but", required: true, aliases: ["D\xE9but"] },
            { key: "fin", label: "Heure de fin", required: true, aliases: ["Fin"] },
            { key: "module", label: "Cours", required: true, aliases: ["Module", "Mati\xE8re"] },
            { key: "filieres", label: "Fili\xE8res", required: true, aliases: ["Fili\xE8re"] },
            { key: "formateur", label: "Formateur" },
            { key: "salle", label: "Salle" },
            { key: "site", label: "Site" },
            { key: "session", label: "Session" }
          ],
          sample: [{ date: iso(), debut: "08:00", fin: "10:00", module: "Bureautique \u2014 Word", filieres: "AD", formateur: "M. KOUBA", salle: "Salle 1", site: "Site Poto-Poto" }],
          context: async () => ({ ...await base(), cours: await store.all("cours"), formateurs: await store.all("formateurs") }),
          build(o, c) {
            const fil = list(o.filieres).map((v) => c.fil(v).id);
            const site = c.site(o.site);
            const ses = c.ses(o.session);
            const co = finder(c.cours, "intitule", "code")(o.module);
            const fm = o.formateur ? finder(c.formateurs, "nom")(o.formateur.replace(/^(M\.|Mme|Mlle|Dr)\s*/i, "").split(" ")[0]) : null;
            const d = toDate2(o.date);
            const a = toTime(o.debut), b = toTime(o.fin);
            if (b <= a) throw new Error("L'heure de fin doit suivre l'heure de d\xE9but");
            return {
              date: d,
              jour: parseDate(d).getDay(),
              heure_debut: a,
              heure_fin: b,
              module: co?.intitule || o.module,
              cours_id: co?.id || null,
              filiere_id: fil[0],
              filiere_ids: fil,
              formateur: o.formateur || null,
              formateur_id: fm?.id || null,
              salle: o.salle || null,
              site_id: site.id,
              session_id: ses?.id || null
            };
          },
          save: (recs) => saveChunks("schedules", recs),
          exportData: async (app2) => {
            const [s, { filieres }] = await Promise.all([store.all("schedules"), base()]);
            const F2 = byId(filieres);
            return { filename: `emploi-du-temps-${iso()}.xlsx`, rows: app2.bySite(s).sort((a, b) => (a.date + a.heure_debut).localeCompare(b.date + b.heure_debut)), columns: [
              { label: "Date", value: (x) => x.date },
              { label: "Heure de d\xE9but", value: "heure_debut" },
              { label: "Heure de fin", value: "heure_fin" },
              { label: "Cours", value: "module" },
              { label: "Fili\xE8res", value: (x) => (x.filiere_ids?.length ? x.filiere_ids : [x.filiere_id]).map((id) => F2[id]?.sigle || F2[id]?.nom).join(", ") },
              { label: "Formateur", value: "formateur" },
              { label: "Salle", value: "salle" },
              { label: "Site", value: (x) => app2.siteName(x.site_id) }
            ] };
          }
        },
        evaluations: {
          title: "Devoirs, examens et expos\xE9s",
          table: "evaluations",
          perm: () => can("evaluations", "c"),
          columns: [
            { key: "type", label: "Type", required: true },
            { key: "titre", label: "Titre", required: true },
            { key: "module", label: "Module", required: true, aliases: ["Cours"] },
            { key: "date", label: "Date", required: true },
            { key: "filiere", label: "Fili\xE8re", required: true },
            { key: "site", label: "Site" },
            { key: "session", label: "Session" },
            { key: "coef", label: "Coefficient", aliases: ["Coef."] },
            { key: "bareme", label: "Bar\xE8me" }
          ],
          sample: [{ type: "Devoir", titre: "Devoir n\xB01", module: "Bureautique", date: iso(), filiere: "AD", site: "Site Poto-Poto", coef: 1, bareme: 20 }],
          context: base,
          build(o, c) {
            const type = fromDict(TYPES_EVALUATION, o.type, "Type", (x) => x.label);
            return {
              type,
              titre: o.titre,
              module: o.module,
              date: toDate2(o.date),
              filiere_id: c.fil(o.filiere).id,
              site_id: c.site(o.site).id,
              session_id: c.ses(o.session)?.id || null,
              coefficient: toNum(o.coef, "Coefficient") || { devoir: 1, expose: 1, mi_parcours: 2, fin_session: 3 }[type] || 1,
              bareme: toNum(o.bareme, "Bar\xE8me") || 20,
              statut: "planifiee"
            };
          },
          save: (recs) => saveChunks("evaluations", recs)
        },
        budgets: {
          title: "Budgets",
          table: "budgets",
          perm: () => isSuper() || isAdmin(),
          columns: [{ key: "site", label: "Site" }, { key: "mois", label: "Mois", required: true, aliases: ["Mois (AAAA-MM)"] }, { key: "categorie", label: "Cat\xE9gorie", required: true }, { key: "montant", label: "Budget", required: true, aliases: ["Montant"] }],
          sample: [{ site: "Site Poto-Poto", mois: iso().slice(0, 7), categorie: "Fournitures & consommables", montant: 15e4 }],
          context: async () => ({ ...await base(), budgets: await store.all("budgets", { force: true }) }),
          build(o, c) {
            const mois = String(o.mois).match(/^(\d{4})-(\d{1,2})/) ? String(o.mois).replace(/^(\d{4})-(\d{1,2}).*/, (m, y, mm) => `${y}-${mm.padStart(2, "0")}`) : (toDate2(o.mois) || "").slice(0, 7);
            if (!/^\d{4}-\d{2}$/.test(mois)) throw new Error(`Mois invalide : \xAB ${o.mois} \xBB (format AAAA-MM)`);
            const r = { site_id: c.site(o.site).id, mois, categorie: fromDict(CATEGORIES_DEPENSE, o.categorie, "Cat\xE9gorie", (x) => x.label), montant: toNum(o.montant) };
            r._id = c.budgets.find((b) => b.site_id === r.site_id && b.mois === r.mois && b.categorie === r.categorie)?.id;
            return r;
          },
          async save(recs) {
            let n = 0;
            for (const { _id, ...r } of recs) {
              if (_id) await store.update("budgets", _id, { montant: r.montant });
              else await store.insert("budgets", r);
              n++;
            }
            return n;
          }
        },
        encaissements: {
          title: "Encaissements",
          table: "payments",
          perm: () => can("encaissements", "c"),
          columns: [
            { key: "date", label: "Date", required: true },
            { key: "matricule", label: "Matricule" },
            { key: "payeur", label: "Payeur", aliases: ["\xC9tudiant", "Nom"] },
            { key: "type", label: "Type", required: true, aliases: ["Objet", "Type de recette"] },
            { key: "mois", label: "Mois n\xB0" },
            { key: "montant", label: "Montant", required: true },
            { key: "mode", label: "Mode", aliases: ["Mode de paiement"] },
            { key: "reference", label: "R\xE9f\xE9rence" },
            { key: "site", label: "Site" }
          ],
          sample: [{ date: iso(), matricule: "CT-BZV-PTP-26-0001", type: "Mensualit\xE9", mois: 1, montant: 2e4, mode: "Esp\xE8ces" }],
          context: async () => ({ ...await base(), students: await store.all("students") }),
          build(o, c) {
            const st = o.matricule ? need(c.students.find((s) => s.matricule === o.matricule.trim().toUpperCase()), "\xC9tudiant (matricule)", o.matricule) : null;
            if (!st && !o.payeur) throw new Error("Matricule ou payeur requis");
            const type = fromDict(TYPES_ENCAISSEMENT, o.type, "Type");
            return {
              date_paiement: toDate2(o.date),
              student_id: st?.id || null,
              payeur: st ? null : o.payeur,
              libelle: st ? null : o.payeur || null,
              type,
              mois_index: type === "mensualite" ? toNum(o.mois, "Mois") : null,
              montant: toNum(o.montant),
              mode: o.mode ? fromDict(MODES_PAIEMENT, o.mode, "Mode", (x) => x.label) : "especes",
              reference: o.reference || null,
              site_id: st ? st.site_id : c.site(o.site).id,
              encaisse_par: me().nom_complet
            };
          },
          async save(recs) {
            const all = [...await store.all("payments", { force: true })];
            for (const r of recs) {
              r.recu_no = nextNumber(all, "recu_no", "R");
              all.push(r);
            }
            return oneByOne("payments", recs, (r) => `Re\xE7u ${r.recu_no} (import)`);
          }
        },
        decaissements: {
          title: "D\xE9caissements",
          table: "expenses",
          perm: () => can("decaissements", "c"),
          columns: [
            { key: "date", label: "Date", required: true },
            { key: "libelle", label: "Libell\xE9", required: true },
            { key: "categorie", label: "Cat\xE9gorie", required: true },
            { key: "montant", label: "Montant", required: true },
            { key: "mode", label: "Mode" },
            { key: "beneficiaire", label: "B\xE9n\xE9ficiaire" },
            { key: "justificatif", label: "Justificatif", aliases: ["R\xE9f\xE9rence"] },
            { key: "site", label: "Site" }
          ],
          sample: [{ date: iso(), libelle: "Achat de rames de papier", categorie: "Fournitures & consommables", montant: 15e3, mode: "Esp\xE8ces", beneficiaire: "Librairie", site: "Site Poto-Poto" }],
          context: base,
          build(o, c) {
            const cat = fromDict(CATEGORIES_DEPENSE, o.categorie, "Cat\xE9gorie", (x) => x.label);
            if (cat === "remboursement") throw new Error("Les remboursements se font depuis les encaissements");
            return {
              date_depense: toDate2(o.date),
              libelle: o.libelle,
              categorie: cat,
              montant: toNum(o.montant),
              mode: o.mode ? fromDict(MODES_PAIEMENT, o.mode, "Mode", (x) => x.label) : "especes",
              beneficiaire: o.beneficiaire || null,
              justificatif: o.justificatif || null,
              site_id: c.site(o.site).id,
              saisi_par: me().nom_complet
            };
          },
          async save(recs) {
            const all = [...await store.all("expenses", { force: true })];
            for (const r of recs) {
              r.piece_no = nextNumber(all, "piece_no", "D");
              all.push(r);
            }
            return oneByOne("expenses", recs, (r) => `D\xE9caissement ${r.piece_no} (import)`);
          }
        },
        utilisateurs: {
          title: "Utilisateurs",
          table: "profiles",
          perm: () => can("utilisateurs", "c"),
          columns: [
            { key: "nom_complet", label: "Nom complet", required: true, aliases: ["Nom"] },
            { key: "email", label: "Email", required: true },
            { key: "role", label: "R\xF4le" },
            { key: "site", label: "Site" },
            { key: "fonction", label: "Fonction" },
            { key: "telephone", label: "T\xE9l\xE9phone" },
            { key: "password", label: "Mot de passe" }
          ],
          sample: [{ nom_complet: "Perside MPANDOU", email: "perside@exemple.com", role: "Standard", site: "Site Poto-Poto", fonction: "Caissi\xE8re", telephone: "+242 06 000 00 00", password: "" }],
          context: async () => ({ ...await base(), profiles: await store.all("profiles") }),
          build(o, c) {
            if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.email)) throw new Error(`Email invalide : ${o.email}`);
            if (c.profiles.some((p) => N(p.email) === N(o.email))) throw new Error(`Compte d\xE9j\xE0 existant : ${o.email}`);
            const role = o.role ? fromDict(ROLES, o.role, "R\xF4le", (x) => x.label) : "standard";
            if (!isSuper() && role !== "standard") throw new Error("Seul le Super Administrateur peut cr\xE9er ce r\xF4le");
            if (o.password && o.password.length < 8) throw new Error("Mot de passe trop court (8 caract\xE8res minimum)");
            const [prenom, ...rest] = o.nom_complet.trim().split(/\s+/);
            return {
              nom_complet: o.nom_complet.trim(),
              prenom,
              nom: rest.join(" ") || null,
              email: o.email.trim().toLowerCase(),
              role,
              site_id: role === "super_admin" ? null : c.site(o.site).id,
              fonction: o.fonction || null,
              telephone: o.telephone || null,
              actif: true,
              permissions: {},
              password: o.password || `Ctech-${Math.random().toString(36).slice(2, 8)}${Math.floor(Math.random() * 90 + 10)}`
            };
          },
          async save(recs) {
            let n = 0;
            const created = [], errs = [];
            for (const r of recs) {
              try {
                await store.createUser(r);
                n++;
                created.push(r);
              } catch (e) {
                errs.push(`${r.email} : ${e.message}`);
              }
            }
            if (errs.length) toast(`${errs.length} compte(s) refus\xE9(s) : ${errs.slice(0, 2).join(" \xB7 ")}`, "error", 9e3);
            if (created.length) (await Promise.resolve().then(() => (init_exporter(), exporter_exports))).exportDialog(`utilisateurs-identifiants-${iso()}.pdf`, created, [{ label: "Nom complet", value: "nom_complet" }, { label: "Email (identifiant)", value: "email" }, { label: "Mot de passe provisoire", value: "password" }, { label: "R\xF4le", value: (r) => ROLES[r.role]?.label }], { title: "Identifiants des comptes import\xE9s \u2014 \xE0 remettre en main propre" });
            return n;
          },
          exportData: async (app2) => {
            const p = await store.all("profiles");
            return { filename: `utilisateurs-${iso()}.xlsx`, rows: p, columns: [
              { label: "Nom complet", value: "nom_complet" },
              { label: "Nom d'utilisateur", value: "username" },
              { label: "Email", value: "email" },
              { label: "R\xF4le", value: (x) => ROLES[x.role]?.label },
              { label: "Site", value: (x) => x.site_id ? app2.siteName(x.site_id) : "Tous les sites" },
              { label: "Fonction", value: "fonction" },
              { label: "T\xE9l\xE9phone", value: "telephone" },
              { label: "Actif", value: (x) => x.actif === false ? "non" : "oui" },
              { label: "Autorisations", value: (x) => Object.entries(x.permissions || {}).filter(([, a]) => a).map(([m, a]) => `${m}:${a}`).join(" ") },
              { label: "Cr\xE9\xE9 le", value: (x) => fdate(x.created_at) }
            ] };
          }
        },
        emargement: {
          exportData: async (app2) => {
            const [e, fm, { filieres }] = await Promise.all([store.all("emargements"), store.all("formateurs"), base()]);
            const F2 = byId(filieres), FM = byId(fm);
            return { filename: `suivi-des-cours-${iso()}.xlsx`, rows: app2.bySite(e).sort((a, b) => (b.date + b.heure_debut).localeCompare(a.date + a.heure_debut)), columns: [
              { label: "Date", value: "date" },
              { label: "D\xE9but", value: "heure_debut" },
              { label: "Fin", value: "heure_fin" },
              { label: "Cours", value: "module" },
              { label: "Fili\xE8res", value: (x) => (x.filiere_ids || []).map((id) => F2[id]?.sigle || F2[id]?.nom).join(", ") },
              { label: "Formateur", value: (x) => FM[x.formateur_id] ? `${FM[x.formateur_id].civilite || ""} ${FM[x.formateur_id].nom}`.trim() : x.formateur },
              { label: "Chapitre", value: "chapitre" },
              { label: "Points abord\xE9s", value: "points_abordes" },
              { label: "Pr\xE9sents", value: "nb_presents" },
              { label: "Observation", value: "observation" },
              { label: "Site", value: (x) => app2.siteName(x.site_id) }
            ] };
          }
        },
        rapports: {
          exportData: async (app2) => {
            const r = await store.all("rapports");
            return { filename: `rapports-${iso()}.xlsx`, rows: app2.bySite(r).sort((a, b) => (b.date_debut || "").localeCompare(a.date_debut || "")), columns: [
              { label: "Num\xE9ro", value: "numero" },
              { label: "Titre", value: "titre" },
              { label: "Du", value: "date_debut" },
              { label: "Au", value: "date_fin" },
              { label: "Site", value: (x) => x.site_id ? app2.siteName(x.site_id) : "Tous les sites" },
              { label: "Encaissements", value: (x) => x.donnees?.encaissements ?? x.donnees?.total_encaissements ?? "" },
              { label: "D\xE9caissements", value: (x) => x.donnees?.decaissements ?? x.donnees?.total_decaissements ?? "" },
              { label: "Solde de cl\xF4ture", value: (x) => x.donnees?.solde_cloture ?? "" },
              { label: "\xC9cart de caisse", value: "ecart" },
              { label: "Statut", value: "statut" },
              { label: "R\xE9dig\xE9 par", value: "redige_par" }
            ] };
          }
        }
      };
    }
  });

  // public/js/app.js
  function parseHash() {
    const raw = location.hash || "#/tableau-de-bord";
    const [path, qs] = raw.split("?");
    const match = ROUTES.find(([p]) => path === p || path.startsWith(p + "/"));
    const rest = match ? path.slice(match[0].length).split("/").filter(Boolean) : [];
    return { key: match?.[1], params: rest, query: Object.fromEntries(new URLSearchParams(qs || "")) };
  }
  function firstAllowed() {
    return NAV.find((n) => n.route && can(n.perm, "r"))?.path || "#/parametres";
  }
  async function route() {
    const root = document.getElementById("root");
    const { key, params, query } = parseHash();
    if (app.cleanup) {
      try {
        app.cleanup();
      } catch {
      }
      app.cleanup = null;
    }
    if (PUBLIC.has(key)) {
      document.querySelector(".app")?.remove();
      const mod = await PAGES[key]();
      root.innerHTML = '<div id="page" class="public-page"></div>';
      app.cleanup = await mod.render({ el: root.firstElementChild, app, params, query }) || null;
      return;
    }
    if (!store.user) {
      if (key !== "login") {
        sessionStorage.setItem("ctech.next", location.hash);
        location.replace("#/connexion");
        return;
      }
      const mod = await PAGES.login();
      root.innerHTML = '<div id="page"></div>';
      app.cleanup = await mod.render({ el: root.firstElementChild, app }) || null;
      return;
    }
    if (!key || key === "login") {
      location.replace(firstAllowed());
      return;
    }
    if (!allowed(key)) {
      toast("Acc\xE8s non autoris\xE9 \xE0 ce module", "error");
      location.replace(firstAllowed());
      return;
    }
    if (!document.querySelector(".app")) await renderShell(root);
    highlightNav(key);
    const oldPage = document.getElementById("page");
    const page = oldPage.cloneNode(false);
    oldPage.replaceWith(page);
    page.innerHTML = '<div class="spinner" role="status" aria-label="Chargement"></div>';
    document.querySelector(".app").classList.remove("drawer-open");
    try {
      const mod = await PAGES[key]();
      const ctx = { el: page, app, params, query };
      app.cleanup = await mod.render(ctx) || null;
      Promise.resolve().then(() => (init_importspecs(), importspecs_exports)).then((m) => m.attachIO(key, page, app)).catch((e) => console.warn("IO", e));
      page.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    } catch (e) {
      console.error(e);
      page.innerHTML = `<div class="card"><div class="empty"><i class="fa-solid fa-triangle-exclamation"></i><p>Impossible de charger la page.</p><p class="small">${esc(e.message)}</p><button class="btn btn-primary mt-2" onclick="location.reload()">R\xE9essayer</button></div></div>`;
    }
  }
  function highlightNav(key) {
    document.querySelectorAll("[data-route]").forEach((a) => a.classList.toggle("active", a.dataset.route === key));
    const item = NAV.find((n) => n.route === key);
    if (item) document.title = `${item.label} \xB7 C-Tech MyAdmin`;
    if (key === "profil") document.title = "Profil \xB7 C-Tech MyAdmin";
  }
  async function renderShell(root) {
    const u = store.user;
    app.sites = (await store.all("sites")).sort((a, b) => a.ville.localeCompare(b.ville) || a.nom.localeCompare(b.nom));
    if (!isSuper()) app.site = "";
    if (app.site && !app.sites.some((s) => s.id === app.site)) app.site = "";
    const role = ROLES[u.role];
    const mySite = app.sites.find((s) => s.id === u.site_id);
    const navHtml = NAV.filter((n, i, arr) => {
      if (n.section) {
        const next = arr.slice(i + 1);
        const end = next.findIndex((x) => x.section);
        return (end === -1 ? next : next.slice(0, end)).some((x) => x.always || can(x.perm, "r"));
      }
      return n.always || can(n.perm, "r");
    }).map((n) => n.section ? `<div class="nav-section">${n.section}</div>` : `<a href="${n.path}" data-route="${n.route}" title="${esc(n.label)}"><i class="fa-solid ${n.icon.split(" ").pop()}"></i><span>${esc(n.label)}</span>${n.badge ? `<em class="nav-badge hidden" id="${n.badge}"></em>` : ""}</a>`).join("");
    const siteSelector = isSuper() ? `<select class="select hide-sm" id="site-filter" aria-label="Filtrer par site" style="width:auto;border-radius:999px;min-height:2.5rem;padding-top:.45rem;padding-bottom:.45rem">
        <option value="">Tous les sites (${app.sites.length})</option>
        ${["Brazzaville", "Pointe-Noire", ...new Set(app.sites.map((s) => s.ville))].filter((v, i, a) => a.indexOf(v) === i).map((v) => {
      const list2 = app.sites.filter((s) => s.ville === v);
      if (!list2.length) return "";
      return `<optgroup label="${esc(v)}">${list2.map((s) => `<option value="${s.id}" ${app.site === s.id ? "selected" : ""}>${esc(s.nom)}</option>`).join("")}</optgroup>`;
    }).join("")}
      </select>` : `<span class="badge tone-primary hide-sm"><i class="fa-solid fa-location-dot"></i> ${esc(mySite?.nom || "")} \xB7 ${esc(mySite?.ville || "")}</span>`;
    root.innerHTML = `
  <div class="app ${sidebarCollapsed() ? "collapsed" : ""}">
    <aside class="sidebar" aria-label="Navigation principale">
      <a class="brand" href="#/tableau-de-bord">
        <img src="assets/img/logo.png" alt="Logo C-Tech MyAdmin" width="44" height="44">
        <div class="brand-text"><b>C-Tech <span style="display:inline;font-size:inherit;letter-spacing:0;text-transform:none;color:var(--accent)">MyAdmin</span></b><span>Institut C-Tech</span></div>
      </a>
      <nav class="nav">${navHtml}
        <div class="nav-section">Session</div>
        <a href="#/profil" data-route="profil" title="Profil"><i class="fa-solid fa-circle-user"></i><span>Profil</span></a>
        <a href="#" data-action="logout" title="D\xE9connexion"><i class="fa-solid fa-right-from-bracket"></i><span>D\xE9connexion</span></a>
      </nav>
      <div class="sidebar-foot">
        <div class="sidebar-card welcome-card" id="welcome-card">${welcomeCard(u)}</div>
        ${store.mode === "dev" ? '<span class="badge tone-warning">D\xE9veloppement local</span>' : ""}
      </div>
    </aside>
    <div class="scrim" data-action="close-drawer"></div>
    <div class="main">
      <header class="topbar">
        <button class="icon-btn" data-action="toggle-sidebar" aria-label="Afficher ou r\xE9duire le menu" title="Afficher / r\xE9duire le menu" aria-expanded="${!sidebarCollapsed()}"><i class="fa-solid fa-bars"></i></button>
        <div class="search">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input class="input" id="global-search" type="search" placeholder="Rechercher un \xE9tudiant, un matricule\u2026" autocomplete="off" aria-label="Recherche globale">
        </div>
        <div class="topbar-actions">
          ${siteSelector}
          <button class="icon-btn" data-action="theme" title="Th\xE8me clair / sombre" aria-label="Changer de th\xE8me"><i class="fa-solid fa-circle-half-stroke"></i></button>
          <span class="sync-pill hidden" id="sync-pill" role="status"></span>
          <button class="icon-btn" data-action="activity" title="Activit\xE9 r\xE9cente" aria-label="Activit\xE9 r\xE9cente"><i class="fa-solid fa-clock-rotate-left"></i><span class="dot hidden" id="notif-dot"></span></button>
          <button class="icon-btn bell" data-action="notifs" title="Notifications" aria-label="Notifications"><i class="fa-regular fa-bell"></i><span class="count-badge hidden" id="notif-count"></span></button>
          <button class="user-chip" data-action="user" aria-label="Mon compte">
            <span id="chip-avatar">${avatar(displayName(u), userPic(u))}</span>
            <span class="meta"><b id="chip-name">${esc(displayName(u))}</b><span>${esc(u.fonction || role.label)}</span></span>
            <i class="fa-solid fa-chevron-down small muted hide-sm"></i>
          </button>
        </div>
      </header>
      <main class="content" id="page" tabindex="-1"></main>
    </div>
    <nav class="bottom-nav" aria-label="Navigation mobile">
      <a href="#/tableau-de-bord" data-route="dashboard"><i class="fa-solid fa-house"></i>Accueil</a>
      <a href="#/inscription" data-route="inscriptions"><i class="fa-solid fa-users"></i>\xC9tudiants</a>
      <a href="#" class="fab" data-action="quick"><i class="fa-solid fa-plus"></i>Nouveau</a>
      <a href="#/finances/encaissements" data-route="encaissements"><i class="fa-solid fa-wallet"></i>Finances</a>
      <a href="#" data-action="toggle-sidebar"><i class="fa-solid fa-grip"></i>Menu</a>
    </nav>
  </div>`;
    const appEl = root.querySelector(".app");
    root.querySelector("#site-filter")?.addEventListener("change", (e) => {
      app.site = e.target.value;
      localStorage.setItem("ctech.site", app.site);
      route();
    });
    root.addEventListener("click", async (e) => {
      const a = e.target.closest("[data-action]");
      if (!a) return;
      const act = a.dataset.action;
      if (["logout", "quick", "toggle-sidebar"].includes(act)) e.preventDefault();
      if (act === "toggle-sidebar") {
        if (innerWidth < 768) appEl.classList.toggle("drawer-open");
        else setSidebarCollapsed(!appEl.classList.contains("collapsed"));
      }
      if (act === "close-drawer") appEl.classList.remove("drawer-open");
      if (act === "theme") toggleTheme();
      if (act === "logout") logout();
      if (act === "user") userMenu(a);
      if (act === "notifs") bellPanel(a);
      if (act === "activity") notifications(a);
      if (act === "quick") quickMenu(a);
    });
    root.querySelector(".sidebar").addEventListener("click", (e) => {
      if (e.target.closest('a[href^="#/"]')) appEl.classList.remove("drawer-open");
    });
    setupGlobalSearch(root.querySelector("#global-search"));
    checkNotifDot();
    refreshBell().then(syncNavBadge);
    updateSyncPill();
    setTimeout(() => showAlertPopups(), 900);
  }
  function syncNavBadge() {
    const c = document.getElementById("notif-count"), n = document.getElementById("nav-notif");
    if (c && n) {
      n.textContent = c.textContent;
      n.classList.toggle("hidden", c.classList.contains("hidden"));
    }
  }
  function updateSyncPill() {
    const pill = document.getElementById("sync-pill");
    if (!pill) return;
    const q = store.pending().length, f = store.failed().length;
    pill.classList.toggle("hidden", !q && !f);
    pill.className = `sync-pill ${q || f ? "" : "hidden"} ${f ? "err" : ""}`;
    pill.innerHTML = f ? `<i class="fa-solid fa-triangle-exclamation"></i> ${f} saisie(s) refus\xE9e(s)` : `<i class="fa-solid fa-cloud-arrow-up"></i> ${q} en attente`;
    pill.title = f ? "Cliquez pour voir les saisies refus\xE9es par le serveur" : "Saisies faites hors connexion, envoy\xE9es automatiquement au retour du r\xE9seau";
    pill.onclick = () => {
      if (!f) {
        syncNow();
        return;
      }
      const list2 = store.failed();
      modal({
        title: '<i class="fa-solid fa-triangle-exclamation c-danger"></i> Saisies hors-ligne refus\xE9es',
        size: "lg",
        body: `<p class="small muted mb-2">Ces saisies faites sans connexion ont \xE9t\xE9 refus\xE9es par le serveur (doublon, verrou, droit\u2026). Ressaisissez-les si n\xE9cessaire.</p>
        <div class="table-wrap"><table class="table"><thead><tr><th>Module</th><th>D\xE9tail</th><th>Motif du refus</th></tr></thead><tbody>${list2.map((x) => `<tr><td>${esc(x.table)}</td><td class="small">${esc(x.row.recu_no || x.row.piece_no || x.row.matricule || x.row.libelle || x.row.module || x.row.id)}${x.row.montant ? " \xB7 " + x.row.montant + " FCFA" : ""}</td><td class="small c-danger">${esc(x.error)}</td></tr>`).join("")}</tbody></table></div>`,
        footer: '<button class="btn btn-ghost" data-close>Fermer</button><button class="btn btn-danger" data-clear data-close>Effacer la liste</button>'
      }).el.querySelector("[data-clear]").onclick = () => {
        store.clearFailed();
        updateSyncPill();
      };
    };
  }
  async function syncNow() {
    if (!navigator.onLine || !store.pending().length) return;
    const r = await store.sync();
    if (r.ok) toast(`${r.ok} saisie(s) hors-ligne synchronis\xE9e(s)`);
    if (r.errors.length) toast(`${r.errors.length} saisie(s) refus\xE9e(s) par le serveur`, "error", 7e3);
    updateSyncPill();
  }
  function sidebarCollapsed() {
    try {
      return localStorage.getItem("ctech.sidebar") === "collapsed";
    } catch {
      return false;
    }
  }
  function setSidebarCollapsed(v) {
    try {
      localStorage.setItem("ctech.sidebar", v ? "collapsed" : "expanded");
    } catch {
    }
    document.querySelector(".app")?.classList.toggle("collapsed", v);
    const b = document.querySelector("[data-action=toggle-sidebar]");
    if (b) b.setAttribute("aria-expanded", String(!v));
  }
  function toggleTheme() {
    const cur = document.documentElement.getAttribute("data-theme");
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("ctech.theme", next);
    } catch {
    }
  }
  async function logout() {
    const ok = await confirmDialog({ title: "Se d\xE9connecter ?", message: "Vous devrez saisir \xE0 nouveau vos identifiants.", confirmLabel: "D\xE9connexion", tone: "primary", icon: "fa-right-from-bracket" });
    if (!ok) return;
    await store.signOut();
    document.getElementById("root").innerHTML = "";
    location.hash = "#/connexion";
    toast("Vous \xEAtes d\xE9connect\xE9", "info");
  }
  function userMenu(anchor) {
    const u = me();
    const role = ROLES[u.role];
    dropdown(anchor, `
    <a href="#/profil" class="flex" style="padding:.6rem .75rem;gap:.7rem">${avatar(displayName(u), userPic(u))}<span><b>${esc(displayName(u))}</b>${u.username ? `<span class="small muted" style="display:block">@${esc(u.username)}</span>` : ""}<span class="small muted" style="display:block">${esc(u.email)}</span></span></a>
    <div style="padding:0 .75rem .5rem"><span class="badge tone-${role.tone}"><i class="fa-solid ${role.icon}"></i> ${role.label}</span></div><hr>
    <a href="#/profil"><i class="fa-solid fa-circle-user"></i> Mon profil</a>
    <a href="#/profil?tab=apparence"><i class="fa-solid fa-image"></i> Photo & avatar</a>
    <a href="#/profil?tab=securite"><i class="fa-solid fa-key"></i> Email & mot de passe</a>
    <a href="#/parametres"><i class="fa-solid fa-gear"></i> Param\xE8tres</a>
    <button data-m="install" class="${window.__deferredInstall ? "" : "hidden"}"><i class="fa-solid fa-download"></i> Installer l'application</button>
    <hr><button data-m="logout" style="color:var(--danger)"><i class="fa-solid fa-right-from-bracket"></i> D\xE9connexion</button>`).addEventListener("click", (e) => {
      const m = e.target.closest("[data-m]")?.dataset.m;
      if (m === "logout") logout();
      if (m === "install") promptInstall();
    });
  }
  function welcomeCard(u) {
    const h = (/* @__PURE__ */ new Date()).getHours();
    const salut = h < 12 ? "Bonjour" : h < 18 ? "Bon apr\xE8s-midi" : "Bonsoir";
    const day = Math.floor((Date.now() - new Date((/* @__PURE__ */ new Date()).getFullYear(), 0, 0)) / 864e5);
    const msg = ENCOURAGEMENTS[(day + (u.nom_complet || "").length) % ENCOURAGEMENTS.length];
    return `<a href="#/profil" class="wc-id" title="Mon profil">${avatar(displayName(u), userPic(u))}<span><b>${esc(u.nom_complet || displayName(u))}</b>${u.username ? `<small>@${esc(u.username)}</small>` : `<small>${esc(u.email || "")}</small>`}</span></a>
    <p class="wc-msg"><i class="fa-solid fa-quote-left"></i> <b>${salut} ${esc(u.prenom || displayName(u).split(" ")[0])} !</b> ${esc(msg)}</p>`;
  }
  function refreshUserChip() {
    const u = store.user;
    if (!u) return;
    const w = document.getElementById("welcome-card");
    if (w) w.innerHTML = welcomeCard(u);
    const a = document.getElementById("chip-avatar");
    if (a) a.innerHTML = avatar(displayName(u), userPic(u));
    const n = document.getElementById("chip-name");
    if (n) n.textContent = displayName(u);
  }
  function quickMenu(anchor) {
    const items = [
      can("inscriptions", "c") && `<a href="#/inscription?nouveau=1"><i class="fa-solid fa-user-plus c-primary"></i> Nouvelle inscription</a>`,
      can("encaissements", "c") && `<a href="#/finances/encaissements?nouveau=1"><i class="fa-solid fa-circle-arrow-down c-success"></i> Nouvel encaissement</a>`,
      can("decaissements", "c") && `<a href="#/finances/decaissements?nouveau=1"><i class="fa-solid fa-circle-arrow-up c-danger"></i> Nouveau d\xE9caissement</a>`,
      can("evaluations", "c") && `<a href="#/scolarite/evaluations?nouveau=1"><i class="fa-solid fa-file-pen c-accent"></i> Nouvelle \xE9valuation</a>`
    ].filter(Boolean).join("");
    dropdown(anchor, items || '<div class="small muted" style="padding:.75rem">Aucune action disponible</div>', { align: "left" });
  }
  async function checkNotifDot() {
    try {
      const acts = await store.all("activity");
      const last = Number(localStorage.getItem("ctech.notifSeen") || 0);
      const fresh = acts.some((a) => new Date(a.created_at).getTime() > last && a.user_id !== store.user.id);
      document.getElementById("notif-dot")?.classList.toggle("hidden", !fresh);
    } catch {
    }
  }
  async function notifications(anchor) {
    let acts = [];
    try {
      acts = app.bySite(await store.all("activity")).sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 12);
    } catch {
    }
    localStorage.setItem("ctech.notifSeen", Date.now());
    checkNotifDot();
    const icon = { cr\u00E9ation: "fa-circle-plus c-success", modification: "fa-pen c-primary", suppression: "fa-trash c-danger", connexion: "fa-right-to-bracket c-accent" };
    dropdown(anchor, `<div style="padding:.5rem .75rem" class="flex between"><b>Activit\xE9 r\xE9cente</b><span class="tiny muted">${acts.length}</span></div><hr>
    ${acts.length ? acts.map((a) => `<button class="notif-item"><i class="fa-solid ${icon[a.action] || "fa-circle-info"}"></i>
      <span><b class="small">${esc(a.user_name || "Syst\xE8me")}</b> <span class="small">${esc(a.action)} \xB7 ${esc(a.label)}</span><small>${ago(a.created_at)}</small></span></button>`).join("") : '<div class="small muted" style="padding:.75rem">Aucune activit\xE9 pour le moment.</div>'}`, { width: "22rem" });
  }
  function setupGlobalSearch(input) {
    if (!input) return;
    let box2;
    const run = debounce(async () => {
      const q = normalize(input.value);
      box2?.remove();
      if (q.length < 2 || !can("inscriptions", "r")) return;
      const students = app.bySite(await store.all("students"));
      const hits = students.filter((s) => normalize(`${s.nom} ${s.prenom} ${s.matricule} ${s.telephone}`).includes(q)).slice(0, 8);
      box2 = dropdown(input, hits.length ? hits.map((s) => `<a href="#/inscription/${s.id}">${avatar(s.nom + " " + s.prenom, s.photo)}<span><b class="small">${esc(s.nom)} ${esc(s.prenom)}</b><small class="muted" style="display:block">${esc(s.matricule)} \xB7 ${esc(app.siteName(s.site_id))}</small></span></a>`).join("") : '<div class="small muted" style="padding:.75rem">Aucun r\xE9sultat</div>', { align: "left", width: input.offsetWidth + "px" });
    }, 200);
    input.addEventListener("input", run);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const first = box2?.querySelector("a");
        if (first) {
          location.hash = first.getAttribute("href");
          input.value = "";
          box2.remove();
        }
      }
    });
  }
  function promptInstall() {
    const ev = window.__deferredInstall;
    if (!ev) return;
    ev.prompt();
    ev.userChoice.finally(() => {
      window.__deferredInstall = null;
    });
  }
  function onlineStatus() {
    let pill = document.querySelector(".offline-pill");
    if (navigator.onLine) {
      pill?.remove();
      return;
    }
    if (!pill) {
      pill = document.createElement("div");
      pill.className = "offline-pill";
      pill.innerHTML = '<i class="fa-solid fa-wifi"></i> Hors-ligne \xB7 vos saisies seront envoy\xE9es au retour du r\xE9seau';
      document.body.appendChild(pill);
    }
  }
  function rerenderShell() {
    document.querySelector(".app")?.remove();
    route();
  }
  var PAGES, PUBLIC, ALWAYS, NAV, ROUTES, app, PERM_OF, allowed, ENCOURAGEMENTS;
  var init_app = __esm({
    "public/js/app.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_avatars();
      init_notify();
      PAGES = {
        dashboard: () => Promise.resolve().then(() => (init_dashboard(), dashboard_exports)),
        inscriptions: () => Promise.resolve().then(() => (init_inscriptions(), inscriptions_exports)),
        filieres: () => Promise.resolve().then(() => (init_filieres(), filieres_exports)),
        emploi_temps: () => Promise.resolve().then(() => (init_planning(), planning_exports)),
        cours: () => Promise.resolve().then(() => (init_cours(), cours_exports)),
        formateurs: () => Promise.resolve().then(() => (init_formateurs(), formateurs_exports)),
        emargement: () => Promise.resolve().then(() => (init_emargement(), emargement_exports)),
        pointage: () => Promise.resolve().then(() => (init_pointage(), pointage_exports)),
        evaluations: () => Promise.resolve().then(() => (init_evaluations(), evaluations_exports)),
        encaissements: () => Promise.resolve().then(() => (init_encaissements(), encaissements_exports)),
        decaissements: () => Promise.resolve().then(() => (init_decaissements(), decaissements_exports)),
        solde: () => Promise.resolve().then(() => (init_solde(), solde_exports)),
        rapports: () => Promise.resolve().then(() => (init_rapports(), rapports_exports)),
        fonds_dg: () => Promise.resolve().then(() => (init_fondsdg(), fondsdg_exports)),
        audit: () => Promise.resolve().then(() => (init_audit(), audit_exports)),
        utilisateurs: () => Promise.resolve().then(() => (init_utilisateurs(), utilisateurs_exports)),
        diplomes: () => Promise.resolve().then(() => (init_diplomes(), diplomes_exports)),
        parametres: () => Promise.resolve().then(() => (init_parametres(), parametres_exports)),
        profil: () => Promise.resolve().then(() => (init_profil(), profil_exports)),
        login: () => Promise.resolve().then(() => (init_login(), login_exports)),
        notifications: () => Promise.resolve().then(() => (init_notifications(), notifications_exports)),
        alertes: () => Promise.resolve().then(() => (init_alertes(), alertes_exports)),
        clotures: () => Promise.resolve().then(() => (init_clotures(), clotures_exports)),
        budgets: () => Promise.resolve().then(() => (init_budgets(), budgets_exports)),
        relances: () => Promise.resolve().then(() => (init_relances(), relances_exports)),
        rapprochement: () => Promise.resolve().then(() => (init_rapprochement(), rapprochement_exports)),
        comparatif: () => Promise.resolve().then(() => (init_comparatif(), comparatif_exports)),
        portail: () => Promise.resolve().then(() => (init_portail(), portail_exports)),
        verifier: () => Promise.resolve().then(() => (init_verifier(), verifier_exports)),
        presence: () => Promise.resolve().then(() => (init_presence(), presence_exports))
      };
      PUBLIC = /* @__PURE__ */ new Set(["portail", "verifier", "presence"]);
      ALWAYS = /* @__PURE__ */ new Set(["parametres", "profil", "notifications", "alertes"]);
      NAV = [
        { section: "G\xE9n\xE9ral" },
        { route: "dashboard", path: "#/tableau-de-bord", icon: "fa-table-cells-large", label: "Tableau de bord", perm: "dashboard" },
        { route: "notifications", path: "#/notifications", icon: "fa-bell", label: "Notifications", perm: "notifications", always: true, badge: "nav-notif" },
        { route: "alertes", path: "#/alertes", icon: "fa-bullhorn", label: "Centre d'alertes", perm: "alertes", always: true },
        { route: "inscriptions", path: "#/inscription", icon: "fa-user-plus", label: "Inscription", perm: "inscriptions" },
        { section: "Scolarit\xE9" },
        { route: "filieres", path: "#/scolarite/filieres", icon: "fa-layer-group", label: "Secteurs & fili\xE8res", perm: "filieres" },
        { route: "cours", path: "#/scolarite/cours", icon: "fa-book-open", label: "Cours", perm: "cours" },
        { route: "formateurs", path: "#/scolarite/formateurs", icon: "fa-chalkboard-user", label: "Formateurs", perm: "formateurs" },
        { route: "emploi_temps", path: "#/scolarite/emploi-du-temps", icon: "fa-calendar-week", label: "Emploi du temps", perm: "emploi_temps" },
        { route: "emargement", path: "#/scolarite/suivi-des-cours", icon: "fa-book-bookmark", label: "Suivi des cours", perm: "emargement" },
        { route: "pointage", path: "#/scolarite/pointage", icon: "fa-user-clock", label: "Pointage formateurs", perm: "pointage" },
        { route: "evaluations", path: "#/scolarite/evaluations", icon: "fa-file-pen", label: "Devoirs, examens & expos\xE9s", perm: "evaluations" },
        { section: "Finances" },
        { route: "encaissements", path: "#/finances/encaissements", icon: "fa-arrow-down-to-line fa-circle-arrow-down", label: "Encaissements", perm: "encaissements" },
        { route: "decaissements", path: "#/finances/decaissements", icon: "fa-circle-arrow-up", label: "D\xE9caissements", perm: "decaissements" },
        { route: "solde", path: "#/finances/solde", icon: "fa-scale-balanced", label: "Solde", perm: "solde" },
        { route: "fonds_dg", path: "#/finances/fonds-dg", icon: "fa-vault", label: "Fonds sp\xE9cial DG", perm: "fonds_dg" },
        { route: "clotures", path: "#/finances/clotures", icon: "fa-cash-register", label: "Cl\xF4ture de caisse", perm: "clotures" },
        { route: "rapports", path: "#/finances/rapports", icon: "fa-file-invoice-dollar", label: "Rapports", perm: "rapports" },
        { route: "budgets", path: "#/finances/budgets", icon: "fa-chart-pie", label: "Budgets", perm: "budgets" },
        { route: "relances", path: "#/finances/relances", icon: "fa-paper-plane", label: "Relances impay\xE9s", perm: "encaissements" },
        { route: "rapprochement", path: "#/finances/rapprochement", icon: "fa-mobile-screen-button", label: "Rapprochement Mobile Money", perm: "encaissements" },
        { section: "Administration" },
        { route: "utilisateurs", path: "#/utilisateurs", icon: "fa-users-gear", label: "Utilisateurs", perm: "utilisateurs" },
        { route: "diplomes", path: "#/diplomes", icon: "fa-graduation-cap", label: "Dipl\xF4mes", perm: "diplomes" },
        { route: "parametres", path: "#/parametres", icon: "fa-gear", label: "Param\xE8tres", perm: "parametres" },
        { route: "comparatif", path: "#/comparatif-sites", icon: "fa-ranking-star", label: "Comparatif des sites", perm: "comparatif" },
        { route: "audit", path: "#/audit", icon: "fa-user-shield", label: "Audit", perm: "audit" }
      ];
      ROUTES = [
        ["#/tableau-de-bord", "dashboard"],
        ["#/inscription", "inscriptions"],
        ["#/scolarite/filieres", "filieres"],
        ["#/scolarite/emploi-du-temps", "emploi_temps"],
        ["#/scolarite/cours", "cours"],
        ["#/scolarite/formateurs", "formateurs"],
        ["#/scolarite/suivi-des-cours", "emargement"],
        ["#/scolarite/pointage", "pointage"],
        ["#/scolarite/evaluations", "evaluations"],
        ["#/finances/encaissements", "encaissements"],
        ["#/finances/decaissements", "decaissements"],
        ["#/finances/solde", "solde"],
        ["#/finances/rapports", "rapports"],
        ["#/finances/fonds-dg", "fonds_dg"],
        ["#/audit", "audit"],
        ["#/finances/clotures", "clotures"],
        ["#/finances/budgets", "budgets"],
        ["#/finances/relances", "relances"],
        ["#/finances/rapprochement", "rapprochement"],
        ["#/comparatif-sites", "comparatif"],
        ["#/notifications", "notifications"],
        ["#/alertes", "alertes"],
        ["#/espace-etudiant", "portail"],
        ["#/verifier", "verifier"],
        ["#/presence", "presence"],
        ["#/utilisateurs", "utilisateurs"],
        ["#/diplomes", "diplomes"],
        ["#/parametres", "parametres"],
        ["#/profil", "profil"],
        ["#/connexion", "login"]
      ];
      app = {
        site: localStorage.getItem("ctech.site") || "",
        // filtre de site global (super admin)
        cleanup: null,
        sites: [],
        /** Filtre une liste selon le site sélectionné */
        bySite(rows) {
          return this.site ? rows.filter((r) => r.site_id === this.site) : rows;
        },
        siteName(id) {
          return this.sites.find((s) => s.id === id)?.nom || "\u2014";
        },
        go(hash) {
          location.hash = hash;
        },
        refresh() {
          route();
        }
      };
      window.ctechApp = app;
      PERM_OF = { relances: "encaissements", rapprochement: "encaissements" };
      allowed = (key) => ALWAYS.has(key) || can(PERM_OF[key] || key, "r");
      ENCOURAGEMENTS = [
        "Chaque inscription est une vie qui change. Merci pour votre engagement !",
        "La rigueur d'aujourd'hui fait la r\xE9putation de C-Tech demain.",
        "Un accueil chaleureux vaut la meilleure des publicit\xE9s. Bonne journ\xE9e !",
        "Former les professionnels de demain commence par votre travail d'aujourd'hui.",
        "Une caisse juste, des dossiers complets : la qualit\xE9 se voit dans les d\xE9tails.",
        "Ensemble, faisons de C-Tech la r\xE9f\xE9rence de la formation au Congo.",
        "Votre s\xE9rieux inspire nos \xE9tudiants. Continuez ainsi !",
        "Petits progr\xE8s chaque jour = grands r\xE9sultats en fin de session.",
        "Le succ\xE8s de nos \xE9tudiants est aussi le v\xF4tre. Bravo pour vos efforts !",
        "Organisation, ponctualit\xE9, bienveillance : la recette C-Tech."
      ];
      window.addEventListener("beforeinstallprompt", (e) => {
        e.preventDefault();
        window.__deferredInstall = e;
        if (localStorage.getItem("ctech.installDismissed")) return;
        setTimeout(() => {
          if (!store.user || document.querySelector(".install-card")) return;
          const card = document.createElement("div");
          card.className = "install-card";
          card.innerHTML = `<button class="icon-btn sm" style="position:absolute;top:.75rem;right:.75rem" data-x aria-label="Fermer"><i class="fa-solid fa-xmark"></i></button>
      <div class="emoji">\u{1F393} \u{1F4F1} \u{1F525}</div><h3>Installez C-Tech MyAdmin sur votre appareil</h3>
      <p>Acc\xE8s rapide depuis l'\xE9cran d'accueil, fonctionnement hors-ligne et affichage plein \xE9cran \u2014 PC, tablette, smartphone ou Smart TV.</p>
      <div class="flex"><button class="btn btn-dark" data-i>Installer</button><button class="btn btn-ghost" data-x>Plus tard</button></div>`;
          document.body.appendChild(card);
          card.addEventListener("click", (ev2) => {
            if (ev2.target.closest("[data-i]")) promptInstall();
            if (ev2.target.closest("[data-i],[data-x]")) {
              card.remove();
              localStorage.setItem("ctech.installDismissed", "1");
            }
          });
        }, 4e3);
      });
      if ("serviceWorker" in navigator && location.protocol !== "file:") {
        window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch((e) => console.warn("SW", e)));
      }
      addEventListener("online", () => {
        onlineStatus();
        syncNow();
        store.invalidate();
      });
      addEventListener("offline", onlineStatus);
      store.on((table) => {
        if (table === "activity") checkNotifDot();
        if (table === "_queue") updateSyncPill();
        if (table === "notifications") refreshBell().then(syncNavBadge);
      });
      wireRealtime();
      window.addEventListener("hashchange", route);
      (async () => {
        try {
          await store.init();
        } catch (e) {
          console.error(e);
          document.getElementById("root").innerHTML = `<div style="min-height:100dvh;display:grid;place-items:center;padding:1.5rem">
      <div class="card solid" style="max-width:30rem;text-align:center">
        <img src="assets/img/logo.png" alt="" style="width:5rem;height:5rem;border-radius:50%;margin:0 auto 1rem">
        <h2 style="margin-bottom:.5rem">Connexion impossible</h2><p class="muted">${esc(e.message)}</p>
        <div class="flex mt-3" style="justify-content:center;flex-wrap:wrap">
          <button class="btn btn-primary" onclick="location.reload()"><i class="fa-solid fa-rotate"></i> R\xE9essayer</button>
        </div></div></div>`;
          return;
        }
        onlineStatus();
        route();
        setTimeout(syncNow, 3e3);
      })();
    }
  });
  init_app();
})();
