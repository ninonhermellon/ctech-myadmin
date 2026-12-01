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

  // public/js/data/catalog.js
  var INSTITUT, SITES, SECTEURS, F, SIGLES, FILIERES, DIPLOMES, STATUTS_ETUDIANT, MODES_PAIEMENT, TYPES_ENCAISSEMENT, CATEGORIES_DEPENSE, TYPES_EVALUATION, MENTIONS;
  var init_catalog = __esm({
    "public/js/data/catalog.js"() {
      INSTITUT = {
        nom: "Institut C-Tech",
        nom_long: "Institut Congo Technologie",
        agrement: "N\xB0 0360/METP-CAB/DGAS/DEPETP",
        slogan: "Former aujourd'hui les professionnels de demain",
        telephones: "+242 06 497 03 01 \xB7 05 079 57 58 \xB7 +242 05 557 58 32 \xB7 05 020 74 94",
        email: "contact@ctech.cg",
        devise: "FCFA",
        directeur: "Directeur G\xE9n\xE9ral",
        ministere: "Minist\xE8re de l'Enseignement Technique et Professionnel",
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
        autre: { label: "Autre d\xE9pense", icon: "fa-receipt", color: "#64748b" }
      };
      TYPES_EVALUATION = {
        devoir: { label: "Devoir", icon: "fa-file-pen", tone: "primary" },
        expose: { label: "Expos\xE9", icon: "fa-person-chalkboard", tone: "accent" },
        examen_mi: { label: "Examen de mi-parcours", icon: "fa-hourglass-half", tone: "violet" },
        examen_fin: { label: "Examen de fin de session", icon: "fa-flag-checkered", tone: "danger" }
      };
      MENTIONS = (n) => n >= 16 ? "Tr\xE8s bien" : n >= 14 ? "Bien" : n >= 12 ? "Assez bien" : n >= 10 ? "Passable" : "Ajourn\xE9";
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
  function downloadCSV(filename, rows, columns) {
    const head = columns.map((c) => c.label);
    const lines = [head, ...rows.map((r) => columns.map((c) => typeof c.value === "function" ? c.value(r) : r[c.value]))].map((line) => line.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";"));
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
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
  function formData(form) {
    const out = {};
    for (const el of form.elements) {
      if (!el.name || el.disabled) continue;
      if (el.type === "checkbox") out[el.name] = el.checked;
      else if (el.type === "number") out[el.name] = el.value === "" ? null : Number(el.value);
      else out[el.name] = el.value.trim() === "" ? null : el.value.trim();
    }
    return out;
  }
  function options(list, selected, { value = "id", label = "nom", empty: empty2 } = {}) {
    const lab = typeof label === "function" ? label : (x) => x[label];
    return (empty2 !== void 0 ? `<option value="">${esc(empty2)}</option>` : "") + list.map((x) => `<option value="${esc(x[value])}" ${String(x[value]) === String(selected ?? "") ? "selected" : ""}>${esc(lab(x))}</option>`).join("");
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
        { key: "emploi_temps", label: "Emploi du temps", group: "Scolarit\xE9", actions: "rcud" },
        { key: "evaluations", label: "Devoirs, examens & expos\xE9s", group: "Scolarit\xE9", actions: "rcud" },
        { key: "encaissements", label: "Encaissements", group: "Finances", actions: "rcud" },
        { key: "decaissements", label: "D\xE9caissements", group: "Finances", actions: "rcud" },
        { key: "solde", label: "Solde & tr\xE9sorerie", group: "Finances", actions: "r" },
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
      DEFAULT_STANDARD_PERMS = { dashboard: "r", inscriptions: "rc", filieres: "r", emploi_temps: "r", evaluations: "r", encaissements: "rc" };
    }
  });

  // public/js/data/seed.js
  function rng(seed = 42) {
    return () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
  }
  function firstMonday(d) {
    d = new Date(d.getFullYear(), d.getMonth(), 1);
    while (d.getDay() !== 1) d.setDate(d.getDate() + 1);
    return d;
  }
  function buildSeed() {
    var _a;
    const r = rng(2026);
    const pick = (a) => a[Math.floor(r() * a.length)];
    const between = (a, b) => Math.floor(a + r() * (b - a + 1));
    const today = /* @__PURE__ */ new Date();
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const db = {};
    db.settings = [{ id: "institut", ...INSTITUT, theme_couleur: "#1e4fa1", annonce_tv: "Inscriptions ouvertes \u2014 Nouvelle session ! Formations de 6 et 10 mois. Contactez-nous : +242 06 497 03 01", updated_at: now }];
    db.sites = SITES.map((s) => ({ ...s, created_at: now }));
    db.secteurs = SECTEURS.map((s) => ({ ...s, created_at: now }));
    db.filieres = FILIERES.map((f) => ({ ...f, frais_inscription: null, mensualite: null, created_at: now }));
    const s1 = firstMonday(addMonths(today, -13));
    const s2 = firstMonday(addMonths(today, -7));
    const s3 = firstMonday(addMonths(today, -2));
    const s4 = firstMonday(addMonths(today, 1));
    const label = (d) => d.toLocaleDateString("fr-FR", { month: "long", year: "numeric" }).replace(/^./, (c) => c.toUpperCase());
    db.sessions = [s1, s2, s3, s4].map((d, i) => ({
      id: `ses-${i + 1}`,
      nom: `Session ${label(d)}`,
      date_debut: iso(d),
      date_fin: iso(addMonths(d, 10)),
      statut: i === 0 ? "cloturee" : i === 3 ? "planifiee" : "en_cours",
      created_at: now,
      calendrier: sessionCalendar(d)
    }));
    db.jours_feries = joursFeries(today.getFullYear() - 1, today.getFullYear() + 1);
    const perm = (site) => ({ ...DEFAULT_STANDARD_PERMS });
    db.profiles = [
      { id: "u-super", email: "dg@ctech.cg", password: "demo1234", nom_complet: "Directeur G\xE9n\xE9ral", telephone: "+242 06 497 03 01", role: "super_admin", site_id: null, fonction: "Directeur G\xE9n\xE9ral", actif: true },
      { id: "u-admin-och", email: "chef.och@ctech.cg", password: "demo1234", nom_complet: "Ornella Massamba", telephone: "+242 05 079 57 58", role: "admin", site_id: "site-bzv-och", fonction: "Chef de centre", actif: true },
      { id: "u-admin-ptp", email: "chef.potopoto@ctech.cg", password: "demo1234", nom_complet: "Herv\xE9 Nkounkou", telephone: "+242 06 111 22 33", role: "admin", site_id: "site-bzv-ptp", fonction: "Chef de centre", actif: true },
      { id: "u-admin-pnr1", email: "chef.pnr1@ctech.cg", password: "demo1234", nom_complet: "Christelle Tchicaya", telephone: "+242 05 557 58 32", role: "admin", site_id: "site-pnr-1", fonction: "Superviseur", actif: true },
      { id: "u-std-och", email: "secretariat.och@ctech.cg", password: "demo1234", nom_complet: "Divine Loubaki", telephone: "+242 06 222 33 44", role: "standard", site_id: "site-bzv-och", fonction: "Secr\xE9taire", actif: true, permissions: perm() },
      { id: "u-std-pnr1", email: "caisse.pnr1@ctech.cg", password: "demo1234", nom_complet: "Gloire Makosso", telephone: "+242 05 333 44 55", role: "standard", site_id: "site-pnr-1", fonction: "Caissier", actif: true, permissions: { dashboard: "r", encaissements: "rcu", decaissements: "rc", solde: "r", inscriptions: "r" } }
    ].map((p) => {
      const extra2 = {
        "u-super": { prenom: "Directeur", nom: "G\xC9N\xC9RAL", username: "dg", adresse: "Brazzaville", avatar: "av-16" },
        "u-admin-och": { prenom: "Ornella", nom: "MASSAMBA", username: "ornella.massamba", adresse: "OCH, Brazzaville", avatar: "av-8" },
        "u-admin-ptp": { prenom: "Herv\xE9", nom: "NKOUNKOU", username: "herve.nkounkou", adresse: "Poto-Poto, Brazzaville", avatar: "av-14" },
        "u-admin-pnr1": { prenom: "Christelle", nom: "TCHICAYA", username: "christelle.tchicaya", adresse: "Ti\xE9-Ti\xE9, Pointe-Noire", avatar: "av-10" },
        "u-std-och": { prenom: "Divine", nom: "LOUBAKI", username: "divine.loubaki", adresse: "Moungali, Brazzaville", avatar: "av-2" },
        "u-std-pnr1": { prenom: "Gloire", nom: "MAKOSSO", username: "gloire.makosso", adresse: "Loandjili, Pointe-Noire", avatar: "av-5" }
      }[p.id] || {};
      return { ...p, ...extra2, created_at: now };
    });
    const fees = (f) => {
      const s = db.secteurs.find((x) => x.id === f.secteur_id);
      return { ins: s.frais_inscription, men: s.mensualite };
    };
    const weights = { "site-bzv-och": 1.4, "site-bzv-ptp": 1.1, "site-pnr-1": 1, "site-pnr-2": 0.7, "site-pnr-3": 0.5 };
    db.students = [];
    db.payments = [];
    db.diplomas = [];
    const counters = {};
    let receipt = 1;
    const pay = (st, type, montant, date, mois_index = null) => {
      db.payments.push({
        id: `pay-${receipt}`,
        recu_no: `R${String(receipt).padStart(6, "0")}`,
        student_id: st.id,
        site_id: st.site_id,
        type,
        montant,
        mois_index,
        mode: pick(["especes", "especes", "especes", "mtn_momo", "mtn_momo", "airtel_money"]),
        reference: null,
        date_paiement: iso(date),
        libelle: null,
        encaisse_par: "Caisse",
        created_at: new Date(date).toISOString()
      });
      receipt++;
    };
    for (const site of db.sites) {
      for (const ses of db.sessions.slice(0, 3)) {
        const n = Math.round(between(22, 32) * weights[site.id]);
        for (let i = 0; i < n; i++) {
          const fil = pick(db.filieres.filter((f2) => f2.secteur_id === pick(["sec-tertiaire", "sec-tertiaire", "sec-tertiaire", "sec-informatique", "sec-numerique", "sec-numerique", "sec-genie-civil"])));
          const female = r() < 0.72;
          const start = new Date(ses.date_debut);
          const insDate = new Date(start);
          insDate.setDate(insDate.getDate() - between(0, 25));
          const yy = String(start.getFullYear()).slice(2);
          counters[site.code] = (counters[site.code] || 0) + 1;
          const ended = monthsBetween(ses.date_debut, today) > fil.duree_mois;
          let statut = "actif";
          const roll = r();
          if (roll < 0.05) statut = "abandon";
          else if (roll < 0.09) statut = "suspendu";
          if (ended && statut === "actif") statut = r() < 0.9 ? "diplome" : "actif";
          const st = {
            id: `stu-${site.code}-${counters[site.code]}`,
            matricule: `CT-${site.code}-${yy}-${String(counters[site.code]).padStart(4, "0")}`,
            nom: pick(NOMS).toUpperCase(),
            prenom: female ? pick(PRENOMS_F) : pick(PRENOMS_H),
            sexe: female ? "F" : "M",
            date_naissance: iso(new Date(today.getFullYear() - between(18, 32), between(0, 11), between(1, 28))),
            lieu_naissance: site.ville,
            telephone: `+242 0${pick([5, 6])} ${between(100, 999)} ${between(10, 99)} ${between(10, 99)}`,
            email: null,
            adresse: pick(QUARTIERS[site.ville]) + ", " + site.ville,
            niveau_etude: pick(["BEPC", "BAC", "BAC", "BAC+2", "Licence"]),
            tuteur_nom: pick(NOMS).toUpperCase() + " " + pick([...PRENOMS_H, ...PRENOMS_F]),
            tuteur_telephone: `+242 06 ${between(100, 999)} ${between(10, 99)} ${between(10, 99)}`,
            site_id: site.id,
            filiere_id: fil.id,
            session_id: ses.id,
            duree_mois: fil.duree_mois,
            date_inscription: iso(insDate),
            statut,
            photo: null,
            observations: null,
            created_at: insDate.toISOString()
          };
          db.students.push(st);
          const f = fees(fil);
          pay(st, "inscription", f.ins, insDate);
          const due = Math.min(fil.duree_mois, monthsBetween(ses.date_debut, today));
          const reliability = r();
          const stopAt = statut === "abandon" ? between(1, 3) : 99;
          for (let m = 1; m <= due && m <= stopAt; m++) {
            const late = m >= due - 1;
            if (r() < (late ? 0.45 + reliability * 0.5 : 0.7 + reliability * 0.3)) {
              const d = addMonths(start, m - 1);
              d.setDate(between(1, 12));
              if (d <= today) pay(st, "mensualite", f.men, d, m);
            }
          }
          if (statut === "diplome") {
            const dd = addMonths(start, fil.duree_mois + 1);
            pay(st, "diplome", 1e4, addMonths(start, fil.duree_mois));
          }
        }
      }
    }
    const nextSes = db.sessions[3];
    for (const site of db.sites) {
      for (let i = 0; i < Math.round(between(3, 7) * weights[site.id]); i++) {
        const fil = pick(db.filieres);
        const female = r() < 0.7;
        const d = new Date(today.getFullYear(), today.getMonth(), between(1, Math.max(1, today.getDate())));
        counters[site.code] = (counters[site.code] || 0) + 1;
        const st = {
          id: `stu-${site.code}-${counters[site.code]}`,
          matricule: `CT-${site.code}-${String(d.getFullYear()).slice(2)}-${String(counters[site.code]).padStart(4, "0")}`,
          nom: pick(NOMS).toUpperCase(),
          prenom: female ? pick(PRENOMS_F) : pick(PRENOMS_H),
          sexe: female ? "F" : "M",
          date_naissance: iso(new Date(today.getFullYear() - between(18, 28), between(0, 11), between(1, 28))),
          lieu_naissance: site.ville,
          telephone: `+242 0${pick([5, 6])} ${between(100, 999)} ${between(10, 99)} ${between(10, 99)}`,
          email: null,
          adresse: pick(QUARTIERS[site.ville]) + ", " + site.ville,
          niveau_etude: pick(["BAC", "BAC", "BAC+2", "BEPC"]),
          tuteur_nom: null,
          tuteur_telephone: null,
          site_id: site.id,
          filiere_id: fil.id,
          session_id: nextSes.id,
          duree_mois: fil.duree_mois,
          date_inscription: iso(d),
          statut: "preinscrit",
          photo: null,
          observations: null,
          created_at: d.toISOString()
        };
        db.students.push(st);
        if (r() < 0.8) pay(st, "inscription", fees(fil).ins, d);
      }
    }
    db.evaluations = [];
    db.grades = [];
    db.schedules = [];
    let ev = 1, gr = 1, sc = 1;
    const groups = {};
    for (const st of db.students) (groups[_a = `${st.site_id}|${st.filiere_id}|${st.session_id}`] || (groups[_a] = [])).push(st);
    for (const [key, list] of Object.entries(groups)) {
      const [site_id, filiere_id, session_id] = key.split("|");
      const ses = db.sessions.find((s) => s.id === session_id);
      const fil = db.filieres.find((f) => f.id === filiere_id);
      const mods = MODULES_FIL[fil.secteur_id];
      const elapsed = monthsBetween(ses.date_debut, today);
      const plan = [
        { type: "devoir", m: 1, titre: "Devoir n\xB01" },
        { type: "expose", m: 2, titre: "Expos\xE9 de groupe" },
        { type: "devoir", m: 2, titre: "Devoir n\xB02" },
        { type: "examen_mi", m: Math.ceil(fil.duree_mois / 2), titre: "Examen de mi-parcours" },
        { type: "devoir", m: Math.ceil(fil.duree_mois / 2) + 1, titre: "Devoir n\xB03" },
        { type: "examen_fin", m: fil.duree_mois, titre: "Examen de fin de session" }
      ];
      for (const p of plan) {
        const date = addMonths(new Date(ses.date_debut), p.m - 1);
        date.setDate(date.getDate() + between(10, 24));
        const done = p.m < elapsed || p.m === elapsed && date <= today;
        if (p.m > elapsed + 1) continue;
        const e = {
          id: `eva-${ev++}`,
          site_id,
          filiere_id,
          session_id,
          type: p.type,
          titre: p.titre,
          module: pick(mods),
          date: iso(date),
          coefficient: p.type.startsWith("examen") ? p.type === "examen_fin" ? 3 : 2 : 1,
          bareme: 20,
          statut: done ? "corrige" : "planifie",
          description: null,
          created_at: now
        };
        db.evaluations.push(e);
        if (done) for (const st of list) {
          if (st.statut === "abandon" && r() < 0.7) continue;
          const base = 8 + r() * 10;
          db.grades.push({ id: `gr-${gr++}`, evaluation_id: e.id, student_id: st.id, site_id, note: Math.min(20, Math.round((base + (r() - 0.4) * 4) * 4) / 4), appreciation: null, created_at: now });
        }
      }
    }
    const holidays = new Set(db.jours_feries.map((j) => j.date));
    const grpDone = /* @__PURE__ */ new Set();
    for (const [key] of Object.entries(groups)) {
      const [site_id, filiere_id, session_id] = key.split("|");
      const ses = db.sessions.find((s) => s.id === session_id);
      if (ses.statut !== "en_cours") continue;
      const fil = db.filieres.find((f) => f.id === filiere_id);
      const ids = ["fil-assist-direction", "fil-secretariat"].includes(filiere_id) ? ["fil-assist-direction", "fil-secretariat"] : [filiere_id];
      const gk = `${site_id}|${session_id}|${ids.join("+")}`;
      if (grpDone.has(gk)) continue;
      grpDone.add(gk);
      const mods = MODULES_FIL[fil.secteur_id];
      const slots = [1, 2, 3, 4, 5, 6].sort(() => r() - 0.5).slice(0, between(2, 4)).map((jour) => ({ jour, cr: pick(CRENEAUX), prof: pick(FORMATEURS), mod: between(0, mods.length - 1), salle: `Salle ${between(1, 6)}` }));
      const start = new Date(Math.max(new Date(ses.date_debut), addMonths(today, -1)));
      const end = new Date(Math.min(new Date(ses.calendrier.fin_cours || ses.date_fin), addMonths(today, 2)));
      const mon0 = new Date(start);
      mon0.setDate(mon0.getDate() - (mon0.getDay() + 6) % 7);
      let week = 0;
      for (let mon = new Date(mon0); mon <= end; mon.setDate(mon.getDate() + 7), week++) {
        for (const sl of slots) {
          const d = new Date(mon);
          d.setDate(d.getDate() + sl.jour - 1);
          const ds = iso(d);
          if (d < start || d > end || holidays.has(ds) || inBreak(ses.calendrier, ds)) continue;
          db.schedules.push({
            id: `sch-${sc++}`,
            site_id,
            filiere_id: ids[0],
            filiere_ids: ids,
            session_id,
            date: ds,
            jour: sl.jour,
            heure_debut: sl.cr[0],
            heure_fin: sl.cr[1],
            module: mods[(sl.mod + Math.floor(week / 2)) % mods.length],
            formateur: sl.prof,
            salle: sl.salle,
            created_at: now
          });
        }
      }
    }
    let dn = 1;
    for (const st of db.students.filter((s) => s.statut === "diplome")) {
      const ses = db.sessions.find((s) => s.id === st.session_id);
      const notes = db.grades.filter((g) => g.student_id === st.id);
      const evs = Object.fromEntries(db.evaluations.map((e) => [e.id, e]));
      let tw = 0, tn = 0;
      notes.forEach((g) => {
        const c = evs[g.evaluation_id].coefficient;
        tw += c;
        tn += g.note * c;
      });
      const moy = tw ? Math.round(tn / tw * 100) / 100 : 12;
      const d = addMonths(new Date(ses.date_debut), st.duree_mois + 1);
      db.diplomas.push({
        id: `dip-${dn}`,
        numero: `CTECH/${d.getFullYear()}/${String(dn).padStart(4, "0")}`,
        student_id: st.id,
        site_id: st.site_id,
        type: st.duree_mois >= 10 ? "DQP" : "CQP",
        moyenne: Math.max(10, moy),
        mention: MENTIONS(Math.max(10, moy)),
        date_delivrance: iso(d),
        statut: d <= today ? "remis" : "edite",
        created_at: now
      });
      dn++;
    }
    db.expenses = [];
    let ex = 1;
    for (const site of db.sites) {
      const w = weights[site.id];
      for (let m = 13; m >= 0; m--) {
        const base = addMonths(new Date(today.getFullYear(), today.getMonth(), 1), -m);
        const items = [
          ["loyer", "Loyer du local", Math.round(8e4 * w / 5e3) * 5e3, 3],
          ["salaires", "Honoraires formateurs", Math.round((15e4 + r() * 6e4) * w / 5e3) * 5e3, 28],
          ["salaires", "Salaires personnel administratif", Math.round(7e4 * w / 5e3) * 5e3, 28],
          ["energie", "Facture \xE9lectricit\xE9 (E\xB2C)", Math.round((2e4 + r() * 15e3) / 500) * 500, 15],
          ["energie", "Carburant groupe \xE9lectrog\xE8ne", Math.round((1e4 + r() * 15e3) / 500) * 500, 10],
          ["internet", "Abonnement Internet", 2e4, 5]
        ];
        if (r() < 0.6) items.push(["fournitures", "Fournitures de bureau & rames", Math.round((15e3 + r() * 5e4) / 500) * 500, between(1, 27)]);
        if (r() < 0.25) items.push(["equipement", "Maintenance ordinateurs", Math.round((3e4 + r() * 12e4) / 1e3) * 1e3, between(1, 27)]);
        if (r() < 0.3) items.push(["marketing", "Affiches & sponsoring Facebook", Math.round((2e4 + r() * 6e4) / 1e3) * 1e3, between(1, 27)]);
        for (const [categorie, libelle, montant, day] of items) {
          const d = new Date(base.getFullYear(), base.getMonth(), Math.min(day, 28));
          if (d > today) continue;
          db.expenses.push({
            id: `exp-${ex}`,
            piece_no: `D${String(ex).padStart(6, "0")}`,
            site_id: site.id,
            categorie,
            libelle,
            montant,
            beneficiaire: categorie === "loyer" ? "Bailleur" : categorie === "internet" ? "Fournisseur Internet" : null,
            mode: pick(["especes", "especes", "virement", "mtn_momo"]),
            date_depense: iso(d),
            justificatif: null,
            created_at: d.toISOString()
          });
          ex++;
        }
      }
    }
    db.expenses.push({ id: `exp-${ex++}`, piece_no: `D${String(ex).padStart(6, "0")}`, site_id: "site-bzv-och", categorie: "evenement", libelle: "C\xE9r\xE9monie de remise des dipl\xF4mes \u2014 location salle & \xE9charpes", montant: 85e4, beneficiaire: "Prestataire \xE9v\xE9nementiel", mode: "virement", date_depense: iso(addMonths(today, -2)), justificatif: null, created_at: now });
    db.activity = [];
    return db;
  }
  function shift(d, days) {
    const x = new Date(d);
    x.setDate(x.getDate() + days);
    return x;
  }
  function sessionCalendar(start) {
    const lancement = start, debut = shift(start, 1);
    const p1fin = shift(start, 7 * 14 - 2);
    const congeMi = [shift(p1fin, 2), shift(p1fin, 7)];
    const evalMi = [shift(p1fin, 9), shift(p1fin, 14)];
    const reprise = shift(p1fin, 16);
    const finCours = shift(reprise, 7 * 11 - 2);
    const congeFin = [shift(finCours, 2), shift(finCours, 7)];
    const evalFin = [shift(finCours, 9), shift(finCours, 14)];
    const expose = [shift(finCours, 16), shift(finCours, 21)];
    const D = (x) => iso(x), R = (a) => a.map(iso);
    return { lancement: D(lancement), debut_cours: D(debut), phase1_fin: D(p1fin), conge_mi: R(congeMi), eval_mi: R(evalMi), reprise: D(reprise), fin_cours: D(finCours), conge_fin: R(congeFin), eval_fin: R(evalFin), expose: R(expose), publication: D(shift(expose[1], 31)), ceremonie: null };
  }
  function inBreak(c, ds) {
    return ["conge_mi", "eval_mi", "conge_fin", "eval_fin", "expose"].some((k2) => Array.isArray(c?.[k2]) && ds >= c[k2][0] && ds <= c[k2][1]);
  }
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k2 = c % 4, l = (32 + 2 * e + 2 * i - h - k2) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    return new Date(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, (h + l - 7 * m + 114) % 31 + 1);
  }
  function joursFeries(from, to) {
    const out = [];
    for (let y = from; y <= to; y++) {
      const e = easter(y);
      [
        [`${y}-01-01`, "Jour de l'an"],
        [iso(shift(e, 1)), "Lundi de P\xE2ques"],
        [`${y}-05-01`, "F\xEAte du Travail"],
        [iso(shift(e, 39)), "Ascension"],
        [iso(shift(e, 50)), "Lundi de Pentec\xF4te"],
        [`${y}-06-10`, "F\xEAte de la R\xE9conciliation"],
        [`${y}-08-15`, "F\xEAte de l'Ind\xE9pendance"],
        [`${y}-11-01`, "Toussaint"],
        [`${y}-11-28`, "F\xEAte de la R\xE9publique"],
        [`${y}-12-25`, "No\xEBl"]
      ].forEach(([date, libelle]) => out.push({ id: `jf-${date}`, date, libelle, type: "ferie", site_id: null }));
    }
    return out;
  }
  var PRENOMS_F, PRENOMS_H, NOMS, QUARTIERS, MODULES_FIL, FORMATEURS, CRENEAUX;
  var init_seed = __esm({
    "public/js/data/seed.js"() {
      init_catalog();
      init_utils();
      init_catalog();
      init_auth();
      PRENOMS_F = ["Gr\xE2ce", "Merveille", "Divine", "Exauc\xE9e", "Prisca", "Christelle", "Ornella", "B\xE9nie", "Rachelle", "Dorcas", "Emmanuella", "Naomie", "Sarah", "Ruth", "Plamedi", "Daniela", "Gloria", "Josiane", "Laetitia", "Chancelvie", "Nad\xE8ge", "Princesse", "Fortun\xE9e", "Rebecca", "Sandrine", "Micha\xEBlla", "Huguette", "Belvie"];
      PRENOMS_H = ["Gloire", "Destin", "Jordy", "Chancel", "Fortun\xE9", "Herv\xE9", "Arnaud", "Pr\xE9cieux", "Josu\xE9", "Stevie", "Bienvenu", "G\xE9d\xE9on", "Christ", "Dieuveil", "Aymar", "Ulrich", "Brel", "Rodrigue", "Ghislain", "Junior", "Exauc\xE9", "Freddy"];
      NOMS = ["Mabiala", "Nkounkou", "Moukala", "Bouanga", "Malonga", "Massamba", "Ngoma", "Loubaki", "Mpika", "Samba", "Kimbembe", "Bakala", "Mbemba", "Okemba", "Ibara", "Ondongo", "Itoua", "Obambi", "Mavoungou", "Tchicaya", "Poaty", "Makosso", "Bilongo", "Mampouya", "Kiminou", "Moussounda", "Nzaba", "Goma", "Batantou", "Kouka", "Elenga", "Ngakosso", "Mouanda", "Louzolo", "Boukaka", "Diatsouika"];
      QUARTIERS = { Brazzaville: ["Poto-Poto", "Moungali", "Ouenz\xE9", "Talanga\xEF", "Bacongo", "Mak\xE9l\xE9k\xE9l\xE9", "Mfilou", "Plateau des 15 ans", "OCH"], "Pointe-Noire": ["Ti\xE9-Ti\xE9", "Loandjili", "Mvou-Mvou", "Lumumba", "Mongo-Mpoukou", "Ngoyo", "Tchimbamba", "Centre-ville"] };
      MODULES_FIL = {
        "sec-tertiaire": ["Communication professionnelle", "Bureautique (Word/Excel)", "Droit du travail", "Comptabilit\xE9 g\xE9n\xE9rale", "Techniques de vente", "Gestion administrative"],
        "sec-informatique": ["R\xE9seaux TCP/IP", "Windows Server", "Linux", "SQL & bases de donn\xE9es", "S\xE9curit\xE9 informatique", "Maintenance mat\xE9rielle"],
        "sec-numerique": ["Photoshop", "Illustrator", "HTML/CSS", "JavaScript", "Premiere Pro", "Prise de vue"],
        "sec-genie-civil": ["AutoCAD", "Dessin technique", "Topom\xE9trie", "R\xE9sistance des mat\xE9riaux", "M\xE9canique des sols", "B\xE9ton arm\xE9"]
      };
      FORMATEURS = ["M. BAKA", "Mme ABARAKA", "M. MOUANDA", "M. MABIALA", "M. BOUEYA", "M. NGOBOU", "Mme BILONGO", "M. YOKA", "M. OKIEROU", "M. MOUYOLOLO", "M. KAMGNA", "Mme ITOUA"];
      CRENEAUX = [["08:00", "10:00"], ["08:00", "10:30"], ["08:00", "11:00"], ["09:00", "12:00"], ["10:00", "12:00"], ["10:00", "13:00"], ["10:30", "13:00"], ["12:00", "15:00"]];
    }
  });

  // public/js/data/store.js
  function emit(table) {
    listeners.forEach((fn) => {
      try {
        fn(table);
      } catch (e) {
        console.error(e);
      }
    });
  }
  var TABLES, SCOPED, LS_DB, LS_SESSION, listeners, cache, LocalBackend, SupabaseBackend, backend, store;
  var init_store = __esm({
    "public/js/data/store.js"() {
      init_config();
      init_seed();
      init_utils();
      init_auth();
      TABLES = ["settings", "sites", "secteurs", "filieres", "sessions", "profiles", "students", "payments", "expenses", "evaluations", "grades", "schedules", "diplomas", "activity", "jours_feries"];
      SCOPED = /* @__PURE__ */ new Set(["students", "payments", "expenses", "evaluations", "grades", "schedules", "diplomas", "activity"]);
      LS_DB = "ctech.db.v4";
      LS_SESSION = "ctech.session.v1";
      listeners = /* @__PURE__ */ new Set();
      cache = /* @__PURE__ */ new Map();
      LocalBackend = class {
        constructor() {
          var _a;
          this.mode = "demo";
          try {
            this.db = JSON.parse(localStorage.getItem(LS_DB));
          } catch {
            this.db = null;
          }
          if (!this.db || !this.db.sites) {
            this.db = buildSeed();
            this.persist();
          }
          for (const t of TABLES) (_a = this.db)[t] || (_a[t] = []);
        }
        persist() {
          try {
            localStorage.setItem(LS_DB, JSON.stringify(this.db));
          } catch (e) {
            console.warn("Stockage local plein", e);
            throw new Error("Stockage local satur\xE9 : supprimez des photos ou connectez Supabase.");
          }
        }
        reset() {
          this.db = buildSeed();
          this.persist();
        }
        async session() {
          const id = localStorage.getItem(LS_SESSION);
          return id ? this.db.profiles.find((p) => p.id === id && p.actif !== false) || null : null;
        }
        async signIn(email, password) {
          const p = this.db.profiles.find((x) => x.email.toLowerCase() === String(email).trim().toLowerCase());
          if (!p || p.password !== password) throw new Error("Email ou mot de passe incorrect.");
          if (p.actif === false) throw new Error("Ce compte est d\xE9sactiv\xE9. Contactez votre administrateur.");
          localStorage.setItem(LS_SESSION, p.id);
          return p;
        }
        async signOut() {
          localStorage.removeItem(LS_SESSION);
        }
        async list(table) {
          return structuredClone(this.db[table] || []);
        }
        async insert(table, row) {
          const r = { id: row.id || uid(), created_at: (/* @__PURE__ */ new Date()).toISOString(), ...row };
          this.db[table].push(r);
          this.persist();
          return structuredClone(r);
        }
        async insertMany(table, rows) {
          const out = rows.map((row) => ({ id: row.id || uid(), created_at: (/* @__PURE__ */ new Date()).toISOString(), ...row }));
          this.db[table].push(...out);
          this.persist();
          return structuredClone(out);
        }
        async update(table, id, patch) {
          const r = this.db[table].find((x) => x.id === id);
          if (!r) throw new Error("Enregistrement introuvable");
          Object.assign(r, patch, { updated_at: (/* @__PURE__ */ new Date()).toISOString() });
          this.persist();
          return structuredClone(r);
        }
        async remove(table, id) {
          this.db[table] = this.db[table].filter((x) => x.id !== id);
          this.persist();
        }
        async removeWhere(table, field, value) {
          this.db[table] = this.db[table].filter((x) => x[field] !== value);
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
      };
      SupabaseBackend = class {
        constructor(client) {
          this.mode = "supabase";
          this.sb = client;
        }
        async session() {
          const { data } = await this.sb.auth.getSession();
          if (!data.session) return null;
          const { data: p, error } = await this.sb.from("profiles").select("*").eq("id", data.session.user.id).maybeSingle();
          if (error || !p || p.actif === false) return null;
          return p;
        }
        async signIn(email, password) {
          const { error } = await this.sb.auth.signInWithPassword({ email, password });
          if (error) throw new Error(error.message === "Invalid login credentials" ? "Email ou mot de passe incorrect." : error.message);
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
          for (let from = 0; ; from += size) {
            const { data, error } = await this.sb.from(table).select("*").range(from, from + size - 1);
            if (error) throw new Error(error.message);
            out.push(...data);
            if (data.length < size) break;
          }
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
        subscribe(onChange) {
          this.sb.channel("ctech-db").on("postgres_changes", { event: "*", schema: "public" }, (payload) => onChange(payload.table)).subscribe();
        }
      };
      backend = null;
      store = {
        user: null,
        get mode() {
          return backend?.mode;
        },
        async init() {
          if (ENV.SUPABASE_URL && ENV.SUPABASE_ANON_KEY && localStorage.getItem("ctech.forceDemo") !== "1") {
            try {
              const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.117.3/+esm");
              const client = createClient(ENV.SUPABASE_URL, ENV.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
              backend = new SupabaseBackend(client);
              backend.subscribe((table) => {
                cache.delete(table);
                emit(table);
              });
            } catch (e) {
              console.error("Supabase indisponible", e);
              const err = new Error("Impossible de joindre le serveur Supabase. V\xE9rifiez votre connexion Internet.");
              err.code = "SUPABASE_UNREACHABLE";
              throw err;
            }
          } else {
            backend = new LocalBackend();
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
          return this.user;
        },
        async signOut() {
          await backend.signOut();
          this.user = null;
          setCurrentUser(null);
          cache.clear();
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
          return rows;
        },
        async many(...tables) {
          return Promise.all(tables.map((t) => this.all(t)));
        },
        async insert(table, row, logLabel) {
          const r = await backend.insert(table, row);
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
          const allowed = ["prenom", "nom", "nom_complet", "username", "telephone", "adresse", "photo", "avatar"];
          const clean = Object.fromEntries(Object.entries(patch).filter(([k2]) => allowed.includes(k2)));
          await backend.update("profiles", this.user.id, clean);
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
        resetDemo() {
          if (backend instanceof LocalBackend) {
            backend.reset();
            cache.clear();
            localStorage.removeItem(LS_SESSION);
          }
        },
        exportDemo() {
          return backend instanceof LocalBackend ? backend.db : null;
        },
        invalidate(table) {
          table ? cache.delete(table) : cache.clear();
        },
        on(fn) {
          listeners.add(fn);
          return () => listeners.delete(fn);
        }
      };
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
    const form = m.el.querySelector("#mf");
    const btn = m.el.querySelector("[data-submit]");
    const submit = async () => {
      if (!form.reportValidity()) return;
      btn.disabled = true;
      const prev = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enregistrement\u2026';
      try {
        await onSubmit(form, m);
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
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submit();
    });
    onMount?.(form, m);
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
  function printHTML(html, { landscape = false } = {}) {
    const area = document.getElementById("print-area");
    area.innerHTML = html + (landscape ? "<style>@page{size:A4 landscape;margin:8mm}</style>" : "");
    const imgs = [...area.querySelectorAll("img")];
    Promise.all(imgs.map((i) => i.complete ? 1 : new Promise((r) => {
      i.onload = i.onerror = r;
    }))).then(() => {
      window.print();
      setTimeout(() => {
        area.innerHTML = "";
      }, 500);
    });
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
  function lineChart(labels, series, { height = 220, money = true, area = true } = {}) {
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
      const html = `<b>${esc(l)}</b><br>` + series.map((s) => `<span style="color:${s.color}">\u25CF</span> ${esc(s.label)} : ${money ? num(s.values[i]) + " FCFA" : num(s.values[i])}`).join("<br>");
      const w = (W - P.l - P.r) / Math.max(1, n - 1);
      return `<rect x="${x(i) - w / 2}" y="${P.t}" width="${w}" height="${H - P.t - P.b}" fill="transparent" data-tip="${esc(html)}"/>
      ${series.map((s) => `<circle cx="${x(i)}" cy="${y(s.values[i])}" r="3.5" fill="var(--surface)" stroke="${s.color}" stroke-width="2" pointer-events="none"/>`).join("")}`;
    }).join("");
    return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" preserveAspectRatio="none" style="height:auto">${grid}${xl}${paths}${hits}</svg>`;
  }
  function barChart(labels, series, { height = 220, money = true } = {}) {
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
        data-tip="<b>${esc(l)}</b><br>${esc(s.label)} : ${money ? num(v) + " FCFA" : num(v)}" style="cursor:pointer"/>`;
      }).join("") + `<text x="${P.l + i * groupW + groupW / 2}" y="${H - 8}" text-anchor="middle">${esc(l.length > 12 ? l.slice(0, 11) + "\u2026" : l)}</text>`;
    }).join("");
    return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img">${grid}${bars}</svg>`;
  }
  function barList(items, { money = false } = {}) {
    const max = Math.max(1, ...items.map((i) => i.max ?? i.value));
    return `<div class="bar-list">${items.map((i) => `
    <div class="bar-item"><div class="row"><b>${esc(i.label)}</b><span class="muted">${i.right ?? (money ? num(i.value) + " FCFA" : num(i.value))}</span></div>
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
    const paid = sum(scol, (p) => p.montant);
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
  var BALANCE_STATES, fullName;
  var init_domain = __esm({
    "public/js/domain.js"() {
      init_utils();
      init_catalog();
      BALANCE_STATES = {
        solde: { label: "Sold\xE9", tone: "success", color: "#16a34a" },
        a_jour: { label: "\xC0 jour", tone: "primary", color: "#1e4fa1" },
        partiel: { label: "Partiel", tone: "warning", color: "#d99a06" },
        retard: { label: "En retard", tone: "danger", color: "#e5484d" }
      };
      fullName = (s) => `${s?.nom ?? ""} ${s?.prenom ?? ""}`.trim();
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
      const incT = sum(inc, (p) => p.montant), outT = sum(out, (e) => e.montant);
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
        const list = balances.filter((x) => x.b.state === k2);
        return { label: v.label, color: v.color, value: list.length, max: Math.max(1, balances.length), right: `${list.length} \xE9tudiant(s) \u2502 ${k2 === "retard" || k2 === "partiel" ? fcfa(sum(list, (x) => x.b.arrears)) + " dus" : fcfa(sum(list, (x) => x.b.paid))}` };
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
      ${can("decaissements", "r") ? kpi("Solde de la p\xE9riode", compactMoney(incT - outT), "fa-scale-balanced", incT - outT >= 0 ? "info" : "danger", `D\xE9caissements : ${fcfa(outT)}`) : kpi("\xC9valuations \xE0 venir", num(upcoming.length), "fa-file-pen", "info", "devoirs, examens, expos\xE9s")}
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
  function upcomingList(list, ctx, app2) {
    if (!list.length) return empty("Aucune \xE9valuation planifi\xE9e", "fa-calendar-check");
    return `<div class="list">${list.map((e) => {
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
          <button class="btn btn-ghost btn-sm" id="csv"><i class="fa-solid fa-file-csv"></i> CSV</button>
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
            <td data-label="Montant" class="text-right bold c-success nowrap">+ ${num(x.montant)}</td>
            <td><div class="actions"><button class="icon-btn sm" data-print="${x.id}" title="Re\xE7u" aria-label="Imprimer le re\xE7u"><i class="fa-solid fa-print"></i></button>
              ${can("encaissements", "u") ? `<button class="icon-btn sm" data-edit="${x.id}" title="Modifier" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ""}
              ${can("encaissements", "d") ? `<button class="icon-btn sm" data-del="${x.id}" title="Annuler" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}</div></td></tr>`;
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
    return { students: app2.bySite(students), st: Object.fromEntries(students.map((s) => [s.id, s])), payments: app2.bySite(payments), allPayments: payments, ctx: makeCtx({ sites, secteurs, filieres, sessions }), sites };
  }
  function monthRange() {
    const d = /* @__PURE__ */ new Date();
    return [iso(new Date(d.getFullYear(), d.getMonth(), 1)), iso(d)];
  }
  function kpi2(label, value, icon, tone, foot) {
    return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value" style="font-size:1.45rem">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
  }
  async function openPaymentForm({ student = null, payment = null, onDone } = {}) {
    const app2 = window.ctechApp;
    const D = await load(app2);
    const isNew = !payment;
    const p = payment || { type: student ? "mensualite" : "mensualite", mode: "especes", date_paiement: iso(), student_id: student?.id || "" };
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
      onMount(form) {
        const type = form.querySelector("#type"), sel = form.querySelector("#student"), mt = form.querySelector("#montant"), mois = form.querySelector("#mois");
        if (!isNew) form.querySelector("#nb-field").classList.add("hidden");
        const search = form.querySelector("#stud-search");
        search.addEventListener("input", () => {
          const q = normalize(search.value);
          sel.innerHTML = options(studs.filter((s) => normalize(fullName(s) + " " + s.matricule).includes(q)), sel.value, { label: (s) => `${fullName(s)} \u2014 ${s.matricule}`, empty: "\u2014 S\xE9lectionner \u2014" });
        });
        const sync = () => {
          const withStudent = ["inscription", "mensualite", "examen", "diplome", "tenue"].includes(type.value);
          form.querySelector("#stud-field").classList.toggle("hidden", !withStudent);
          sel.required = withStudent;
          ["#libelle-field", "#payeur-field", "#site-field"].forEach((f) => form.querySelector(f).classList.toggle("hidden", withStudent));
          form.querySelector("[name=libelle]").required = !withStudent;
          form.querySelector("#mois-field").classList.toggle("hidden", type.value !== "mensualite");
          form.querySelector("#nb-field").classList.toggle("hidden", type.value !== "mensualite" || !isNew);
          const s = D.st[sel.value];
          const box = form.querySelector("#situation");
          if (s && withStudent) {
            const b = studentBalance(s, D.allPayments, D.ctx);
            const f = studentFees(s, D.ctx);
            box.innerHTML = `<div class="price-row"><div class="price-pill"><span>Inscription</span><b>${fcfa(f.ins)}</b></div><div class="price-pill"><span>Mensualit\xE9</span><b>${fcfa(f.men)}</b></div>
            <div class="price-pill"><span>Pay\xE9</span><b class="c-success">${fcfa(b.paid)}</b></div><div class="price-pill"><span>Impay\xE9 \xE0 ce jour</span><b class="${b.arrears ? "c-danger" : ""}">${fcfa(b.arrears)}</b></div></div>`;
            if (isNew) {
              if (type.value === "inscription") mt.value = f.ins;
              if (type.value === "mensualite") {
                mt.value = f.men;
                mois.value = b.nextMonth;
              }
            }
          } else box.innerHTML = "";
        };
        type.onchange = sync;
        sel.onchange = sync;
        sync();
      },
      async onSubmit(form) {
        const v = formData(form);
        const nb = Number(form.querySelector("#nb")?.value || 1);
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
      ${b ? `<tr><td style="color:#555">Situation apr\xE8s paiement</td><td>Pay\xE9 ${num(b.paid)} / ${num(b.total)} FCFA \xB7 Reste ${num(b.remaining)} FCFA</td></tr>` : ""}
    </table>
    <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:1rem">
      <div><div style="font-size:.75rem;color:#555">MONTANT</div><div class="amount">${num(p.montant)} FCFA</div></div>
      <div style="text-align:center;font-size:.8rem">Le caissier<br><br><b>${esc(p.encaisse_par || "")}</b></div></div>
    <p style="font-size:.65rem;color:#888;margin-top:.75rem;text-align:center">Les frais vers\xE9s ne sont ni remboursables ni transf\xE9rables. Merci de votre confiance.</p></div>`;
    return `<div style="display:flex;flex-direction:column;gap:6mm">${copy("Exemplaire \xE9tudiant")}<div style="border-top:1px dashed #999"></div>${copy("Souche administration")}</div>`;
  }
  var init_encaissements = __esm({
    "public/js/pages/encaissements.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_domain();
      init_catalog();
      init_daterange();
    }
  });

  // public/js/pages/inscriptions.js
  var inscriptions_exports = {};
  __export(inscriptions_exports, {
    openStudentForm: () => openStudentForm,
    render: () => render3,
    studentCardHTML: () => studentCardHTML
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
      const list = data.filieres.filter((f) => !state.secteur || f.secteur_id === state.secteur).sort((a, b) => a.nom.localeCompare(b.nom));
      el.querySelector("#f-filiere").innerHTML = `<option value="">Toutes les fili\xE8res</option>${options(list, state.filiere)}`;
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
      { label: "T\xE9l\xE9phone", value: "telephone" },
      { label: "Email", value: "email" },
      { label: "Adresse", value: "adresse" },
      { label: "Site", value: (s) => data.dctx.sites[s.site_id]?.nom },
      { label: "Fili\xE8re", value: (s) => data.dctx.filieres[s.filiere_id]?.nom },
      { label: "Session", value: (s) => data.dctx.sessions[s.session_id]?.nom },
      { label: "Dur\xE9e (mois)", value: "duree_mois" },
      { label: "Date inscription", value: "date_inscription" },
      { label: "Statut", value: (s) => STATUTS_ETUDIANT[s.statut]?.label },
      { label: "Pay\xE9", value: (s) => studentBalance(s, data.payments, data.dctx).paid },
      { label: "Reste \xE0 payer", value: (s) => studentBalance(s, data.payments, data.dctx).remaining },
      { label: "Tuteur", value: "tuteur_nom" },
      { label: "T\xE9l. tuteur", value: "tuteur_telephone" }
    ]);
    toast(`${rows.length} \xE9tudiant(s) export\xE9(s)`);
  }
  async function deleteStudent(s) {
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
          <div class="field"><label>Niveau d'\xE9tudes</label><select class="select" name="niveau_etude">${["", "CEPE", "BEPC", "BAC", "BAC+2", "Licence", "Master", "Autre"].map((n) => `<option ${s.niveau_etude === n ? "selected" : ""} value="${n}">${n || "\u2014"}</option>`).join("")}</select></div>
          <div class="field"><label>Date de naissance</label><input class="input" type="date" name="date_naissance" value="${esc(s.date_naissance || "")}" max="${iso()}"></div>
          <div class="field"><label>Lieu de naissance</label><input class="input" name="lieu_naissance" value="${esc(s.lieu_naissance || "")}"></div>
        </div></div>
      <div class="form-section"><h4>Coordonn\xE9es</h4><div class="form-grid">
          <div class="field"><label>T\xE9l\xE9phone *</label><input class="input" type="tel" name="telephone" required value="${esc(s.telephone || "+242 ")}"></div>
          <div class="field"><label>Email</label><input class="input" type="email" name="email" value="${esc(s.email || "")}"></div>
          <div class="field full"><label>Adresse (quartier, ville)</label><input class="input" name="adresse" value="${esc(s.adresse || "")}"></div>
          <div class="field"><label>Parent / tuteur</label><input class="input" name="tuteur_nom" value="${esc(s.tuteur_nom || "")}"></div>
          <div class="field"><label>T\xE9l\xE9phone du tuteur</label><input class="input" type="tel" name="tuteur_telephone" value="${esc(s.tuteur_telephone || "")}"></div>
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
      ${isNew && can("encaissements", "c") ? `<div class="form-section"><h4>Encaissement des frais d'inscription</h4>
        <div class="flex flex-wrap"><label class="switch"><input type="checkbox" id="pay-now" checked><span></span></label><label for="pay-now" class="small bold">Encaisser maintenant</label>
        <select class="select" id="pay-mode" style="width:auto">${Object.entries(MODES_PAIEMENT).map(([k2, v]) => `<option value="${k2}">${v.label}</option>`).join("")}</select>
        <label class="flex small"><input type="checkbox" id="pay-month1"> + 1\u02B3\u1D49 mensualit\xE9</label></div></div>` : ""}
    </div>`,
      onMount(form) {
        const secSel = form.querySelector("#secteur"), filSel = form.querySelector("#filiere"), dur = form.querySelector("#duree");
        const fill = () => {
          const list = data.filieres.filter((f) => f.secteur_id === secSel.value && (f.actif !== false || f.id === s.filiere_id)).sort((a, b) => a.nom.localeCompare(b.nom));
          filSel.innerHTML = `<option value="">Choisir\u2026</option>${options(list, s.filiere_id)}`;
          updateFees();
        };
        const updateFees = () => {
          const fil = data.dctx.filieres[filSel.value];
          if (fil && (!s.duree_mois || filSel.value !== s.filiere_id)) dur.value = String(fil.duree_mois);
          else if (s.duree_mois) dur.value = String(s.duree_mois);
          const f = fil ? studentFees({ filiere_id: fil.id, duree_mois: Number(dur.value) }, data.dctx) : null;
          form.querySelector("#fees").innerHTML = f ? `<div class="price-row">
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
        form.querySelector("#photo").onchange = async (e) => {
          const file = e.target.files[0];
          if (!file) return;
          photo = await readFileAsDataURL(file, 400);
          form.querySelector("#ph").innerHTML = avatar("", photo, "lg");
          form.querySelector("#rm-photo").classList.remove("hidden");
        };
        form.querySelector("#rm-photo").onclick = () => {
          photo = null;
          form.querySelector("#ph").innerHTML = avatar(form.nom.value + " " + form.prenom.value, null, "lg");
        };
      },
      async onSubmit(form) {
        const v = formData(form);
        if (sites.length === 1) v.site_id = sites[0].id;
        v.nom = v.nom.toUpperCase();
        v.duree_mois = Number(v.duree_mois);
        const site = data.dctx.sites[v.site_id];
        if (isNew) {
          v.matricule = nextMatricule(site, data.allStudents, parseDate(v.date_inscription));
          if (data.allStudents.some((x) => normalize(fullName(x)) === normalize(`${v.nom} ${v.prenom}`) && x.telephone === v.telephone))
            throw new Error("Un \xE9tudiant avec ce nom et ce t\xE9l\xE9phone existe d\xE9j\xE0.");
        }
        if (photo && photo.startsWith("data:")) v.photo = await store.uploadPhoto(`etudiants/${v.matricule || s.matricule}.jpg`, photo);
        else v.photo = photo;
        let saved;
        if (isNew) {
          saved = await store.insert("students", v, `Inscription ${v.nom} ${v.prenom}`);
          const payNow = form.querySelector("#pay-now")?.checked;
          if (payNow) {
            const f = studentFees(saved, data.dctx);
            const mode = form.querySelector("#pay-mode").value;
            const pays = [{ type: "inscription", montant: f.ins, mois_index: null }];
            if (form.querySelector("#pay-month1").checked) pays.push({ type: "mensualite", montant: f.men, mois_index: 1 });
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
    const ok = await confirmDialog({ title: "Imprimer le re\xE7u ?", message: `Matricule attribu\xE9 : <b>${esc(st.matricule)}</b>`, confirmLabel: "Imprimer", cancelLabel: "Plus tard", tone: "success", icon: "fa-print" });
    if (ok) for (const p of payments.slice(0, 1)) printHTML(await receiptHTML(p, st, data.dctx, payments));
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
        <button class="btn btn-ghost" id="attest"><i class="fa-solid fa-file-signature"></i> Attestation</button>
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
        <div class="tabs">${[["paiements", "fa-wallet", "Paiements"], ["echeancier", "fa-calendar-days", "\xC9ch\xE9ancier"], ["notes", "fa-file-pen", "Notes & \xE9valuations"]].map(([k2, i, l]) => `<button data-t="${k2}" class="${tab === k2 ? "active" : ""}"><i class="fa-solid ${i}"></i> ${l}</button>`).join("")}</div>
        <div id="tab"></div>
      </div>
    </div>`;
    if (innerWidth < 1100) el.querySelector("#pgrid").style.gridTemplateColumns = "1fr";
    const drawTab = () => {
      el.querySelectorAll("[data-t]").forEach((x) => x.classList.toggle("active", x.dataset.t === tab));
      const box = el.querySelector("#tab");
      if (tab === "paiements") {
        const list = [...b.payments].sort((a, c) => c.date_paiement.localeCompare(a.date_paiement));
        box.innerHTML = list.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Re\xE7u</th><th>Date</th><th>Objet</th><th>Mode</th><th class="text-right">Montant</th><th></th></tr></thead><tbody>
        ${list.map((p) => `<tr><td class="cell-main"><b>${esc(p.recu_no)}</b></td><td data-label="Date">${fdate(p.date_paiement)}</td>
          <td data-label="Objet">${p.type === "mensualite" ? `Mensualit\xE9 n\xB0${p.mois_index || "?"}` : esc({ inscription: "Frais d'inscription", examen: "Frais d'examen", diplome: "Frais de dipl\xF4me", tenue: "Tenue / badge" }[p.type] || p.libelle || p.type)}</td>
          <td data-label="Mode">${esc(MODES_PAIEMENT[p.mode]?.label || p.mode)}</td><td data-label="Montant" class="text-right bold">${fcfa(p.montant)}</td>
          <td><div class="actions"><button class="icon-btn sm" data-print="${p.id}" title="Imprimer le re\xE7u" aria-label="Imprimer"><i class="fa-solid fa-print"></i></button></div></td></tr>`).join("")}
        </tbody></table></div>` : empty("Aucun paiement enregistr\xE9", "fa-wallet");
      }
      if (tab === "echeancier") {
        box.innerHTML = `<div class="grid grid-auto" style="grid-template-columns:repeat(auto-fill,minmax(11rem,1fr));gap:.75rem">
        <div class="task-card" style="background:var(--success-100)"><b>Inscription</b><p>${fcfa(b.ins)}</p>${badge(b.paid >= b.ins ? "Pay\xE9" : "Impay\xE9", b.paid >= b.ins ? "success" : "danger")}</div>
        ${schedule.map((m) => `<div class="task-card" style="background:var(--${schedState[m.state][1]}-100, var(--primary-50))"><b>Mois ${m.n}</b><p style="text-transform:capitalize">${m.label} \xB7 ${num(m.covered)}/${num(b.men)}</p>${badge(schedState[m.state][0], schedState[m.state][1])}</div>`).join("")}
      </div>`;
      }
      if (tab === "notes") {
        box.innerHTML = myGrades.length ? `<div class="flex flex-wrap mb-2">${avg ? `<div class="price-pill"><span>Moyenne g\xE9n\xE9rale</span><b class="${avg.moyenne >= 10 ? "c-success" : "c-danger"}">${avg.moyenne.toFixed(2)} / 20</b></div><div class="price-pill"><span>Mention</span><b>${avg.mention}</b></div>` : ""}<div class="price-pill"><span>\xC9valuations</span><b>${myGrades.length}</b></div></div>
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
    el.querySelector("#card").onclick = () => printHTML(`<div style="display:flex;gap:10mm;flex-wrap:wrap">${studentCardHTML(s, fil, site, ses)}</div>`);
    el.querySelector("#attest").onclick = () => printHTML(attestationHTML(s, fil, sec, site, ses, settings));
  }
  function studentCardHTML(s, fil, site, ses) {
    return `<div class="student-card"><div class="sc-top"><img src="assets/img/logo.png" alt=""><div><b style="font-size:8.5pt">INSTITUT C-TECH</b><br>CARTE D'\xC9TUDIANT \xB7 ${esc(ses?.nom?.replace("Session ", "") || "")}</div></div>
    <div class="sc-body"><div class="sc-photo">${s.photo ? `<img src="${esc(s.photo)}" alt="">` : esc((s.prenom?.[0] || "") + (s.nom?.[0] || ""))}</div>
    <div class="sc-info"><b>${esc(s.nom)} ${esc(s.prenom)}</b>Matricule : ${esc(s.matricule)}<br>Fili\xE8re : ${esc(fil?.nom || "")}<br>Site : ${esc(site?.nom || "")} \u2014 ${esc(site?.ville || "")}<br>Dur\xE9e : ${s.duree_mois} mois</div></div>
    <div class="sc-foot"><span>Agr\xE9ment N\xB0 0360/METP-CAB/DGAS/DEPETP</span><span>${esc(site?.telephone || "")}</span></div></div>`;
  }
  function attestationHTML(s, fil, sec, site, ses, settings) {
    return `<div class="doc" style="padding:12mm;font-size:11pt;line-height:1.7">
    <div style="display:flex;align-items:center;gap:6mm;border-bottom:3px solid #1e4fa1;padding-bottom:4mm">
      <img src="assets/img/logo.png" style="width:26mm" alt=""><div><b style="font-size:18pt;color:#1e4fa1">INSTITUT C-TECH</b><br>Institut Congo Technologie<br><small>Agr\xE9ment d\xE9finitif ${esc(settings.agrement || "N\xB0 0360/METP-CAB/DGAS/DEPETP")}</small></div></div>
    <h2 style="text-align:center;margin:14mm 0 10mm;letter-spacing:.1em">ATTESTATION D'INSCRIPTION</h2>
    <p>Je soussign\xE9(e), le Directeur G\xE9n\xE9ral de l'Institut Congo Technologie (C-Tech), atteste que :</p>
    <p style="margin:6mm 0 6mm 10mm"><b>${esc(s.sexe === "F" ? "Mademoiselle / Madame" : "Monsieur")} ${esc(s.nom)} ${esc(s.prenom)}</b><br>
    N\xE9(e) le ${fdate(s.date_naissance, { day: "2-digit", month: "long", year: "numeric" })} ${s.lieu_naissance ? "\xE0 " + esc(s.lieu_naissance) : ""}<br>Matricule : <b>${esc(s.matricule)}</b></p>
    <p>est r\xE9guli\xE8rement inscrit(e) au titre de la <b>${esc(ses?.nom || "")}</b> en <b>${esc(fil?.nom || "")}</b> (${esc(sec?.nom || "")}), pour une dur\xE9e de <b>${s.duree_mois} mois</b>, au ${esc(site?.nom || "")} de ${esc(site?.ville || "")}.</p>
    <p class="mt-2">En foi de quoi, la pr\xE9sente attestation lui est d\xE9livr\xE9e pour servir et valoir ce que de droit.</p>
    <p style="text-align:right;margin-top:12mm">Fait \xE0 ${esc(site?.ville || "Brazzaville")}, le ${fdate(iso(), { day: "2-digit", month: "long", year: "numeric" })}<br><br><b>Le Directeur G\xE9n\xE9ral</b></p>
    <p style="position:fixed;bottom:10mm;left:12mm;right:12mm;font-size:8pt;color:#666;border-top:1px solid #ddd;padding-top:2mm">${esc(site?.adresse || "")} \xB7 ${esc(settings.telephones || "")}</p></div>`;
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
        const list = filieres.filter((f) => f.secteur_id === s.id && (!ql || f.nom.toLowerCase().includes(ql))).sort((a, b) => a.nom.localeCompare(b.nom));
        if (ql && !list.length) return "";
        const total = filieres.filter((f) => f.secteur_id === s.id).reduce((a, f) => a + count(f.id), 0);
        return `<div class="card sector-card" style="border-top:4px solid ${s.couleur}">
          <div class="flex between"><div class="flex"><span class="sector-icon" style="background:${s.couleur}"><i class="fa-solid ${s.icone}"></i></span>
            <div><h3>${esc(s.nom)}</h3><span class="small muted">${list.length} fili\xE8re(s) \xB7 ${total} \xE9tudiant(s) actif(s)</span></div></div>
            ${can("filieres", "u") ? `<div class="flex" style="gap:.3rem"><button class="icon-btn sm" data-esec="${s.id}" aria-label="Modifier le secteur"><i class="fa-solid fa-pen"></i></button>${can("filieres", "d") ? `<button class="icon-btn sm" data-dsec="${s.id}" aria-label="Supprimer le secteur"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}</div>` : ""}</div>
          <div class="price-row mt-2"><div class="price-pill"><span>Inscription</span><b>${fcfa(s.frais_inscription)}</b></div><div class="price-pill"><span>Mensualit\xE9</span><b>${fcfa(s.mensualite)}</b></div></div>
          <ul>${list.map((f) => {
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
        async onSubmit(form) {
          const v = formData(form);
          v.icone = form.querySelector("[name=icone]:checked")?.value || s.icone;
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
        async onSubmit(form) {
          const v = formData(form);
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

  // public/js/print.js
  function docHeader(s = {}) {
    const tel = (s.telephones || "").replace(/\s*·\s*/g, " / ");
    return `<div class="od-head">
    <img src="assets/img/logo.png" alt="" class="od-logo">
    <div class="od-head-txt">
      <div class="od-rep">R\xC9PUBLIQUE DU CONGO</div>
      <div class="od-min">${esc((s.ministere || "Minist\xE8re de l'Enseignement Technique et Professionnel").toUpperCase())}</div>
      <div class="od-inst"><span>I</span>NSTITUT <span>C</span>ONGO-<span>T</span>ECHNOLOGIE</div>
      <div class="od-agr">AGR\xC9MENT D\xC9FINITIF ${esc(s.agrement || "N\xB0 0360/METP-CAB/DGAS/DEPETP")}</div>
      <div class="od-contact">T\xE9l : ${esc(tel)}${s.facebook ? ` \u2013 Facebook : ${esc(s.facebook)}` : ""}</div>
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
    return `<div class="od-foot">${Object.entries(byCity).map(([v, list]) => list.map((s, i) => `<div>${i === 0 ? `<u>${esc(v)}</u> : ` : ""}<b>Site ${i + 1}</b> : ${esc(s.adresse)}</div>`).join("")).join("")}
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
    const phaseRows = (list, n) => list.map((f, i) => {
      let html = row(f, i % 2 ? "#bfbfbf" : "#ddd9c4");
      if (n === 2 && f.key === "reprise") html += extra2;
      if (n === 2 && f.key === "fin_cours") html = html.replace(/background:[^;]+;color:[^"]+/, "background:#000;color:#fff");
      return html;
    });
    const block = (n, list) => {
      const rows = phaseRows(list, n);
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
      group: localStorage.getItem("ctech.tt.group") || "",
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
    let all = [], feries = [];
    const load3 = async () => {
      [all, feries] = await store.many("schedules", "jours_feries");
    };
    await load3();
    const scoped = () => all.filter((r) => r.date && r.site_id === state.site && (!state.session || r.session_id === state.session));
    function groups() {
      const map = /* @__PURE__ */ new Map();
      for (const r of scoped()) {
        const ids = idsOf(r);
        map.set(groupKey(ids), ids);
      }
      const list = [...map.entries()].map(([key, ids]) => ({ key, ids, label: label(ids), used: true }));
      for (const f of filieres.filter((f2) => f2.actif !== false)) if (!map.has(f.id)) list.push({ key: f.id, ids: [f.id], label: label([f.id]), used: false });
      return list.sort((a, b) => b.used - a.used || a.label.localeCompare(b.label));
    }
    function rowsFor(groupIds, formateur) {
      const rows = scoped();
      if (formateur) return rows.filter((r) => (r.formateur || "").toLowerCase() === formateur.toLowerCase());
      if (!groupIds?.length) return rows;
      return rows.filter((r) => idsOf(r).some((id) => groupIds.includes(id)));
    }
    function draw() {
      const gl = groups();
      if (!gl.some((g2) => g2.key === state.group)) state.group = gl.find((g2) => g2.used)?.key || gl[0]?.key || "";
      const g = gl.find((x) => x.key === state.group);
      const [y, m] = state.month.split("-").map(Number);
      const weeks = weeksOfMonth(y, m - 1);
      const ses = sessions.find((s) => s.id === state.session);
      const periods = sessionPeriods(ses);
      const rows = rowsFor(g?.ids, state.formateur);
      const formateurs = [...new Set(scoped().map((r) => r.formateur).filter(Boolean))].sort((a, b) => a.localeCompare(b));
      const green = !state.formateur && isGreen(g?.ids);
      const canC = can("emploi_temps", "c");
      const monthRows = rows.filter((r) => r.date.startsWith(state.month));
      const hours = monthRows.reduce((a, r) => a + Math.max(0, (toMin(r.heure_fin) - toMin(r.heure_debut)) / 60), 0);
      const monthName = MONTHS[m - 1];
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Scolarit\xE9 \xB7 ${esc(ses?.nom || "Aucune session")}</p><h1>Emploi du temps</h1></div>
        <div class="page-actions">
          <button class="btn btn-ghost" id="feries"><i class="fa-solid fa-umbrella-beach"></i> Jours f\xE9ri\xE9s</button>
          <button class="btn btn-ghost" id="cal"><i class="fa-solid fa-calendar-days"></i> Calendrier de formation</button>
          <button class="btn btn-ghost" id="print"><i class="fa-solid fa-print"></i> Imprimer</button>
          ${canC ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-plus"></i> Ajouter un cours</button>' : ""}
        </div></div>
      <div class="card solid">
        <div class="filters mb-2">
          ${visibleSites.length > 1 ? `<select class="select" id="f-site" aria-label="Site">${options(visibleSites, state.site, { label: (s) => `${s.nom} \u2014 ${s.ville}` })}</select>` : `<span class="badge tone-primary"><i class="fa-solid fa-location-dot"></i> ${esc(visibleSites[0]?.nom || "")}</span>`}
          <select class="select" id="f-session" aria-label="Session">${options(sortedSessions, state.session)}</select>
          <select class="select" id="f-group" aria-label="Groupe ou fili\xE8re" ${state.formateur ? "disabled" : ""} style="max-width:24rem">
            ${gl.some((x) => x.used) ? `<optgroup label="Groupes ayant des cours">${gl.filter((x) => x.used).map((x) => `<option value="${esc(x.key)}" ${x.key === state.group ? "selected" : ""}>${esc(x.label)}</option>`).join("")}</optgroup>` : ""}
            <optgroup label="Autres fili\xE8res">${gl.filter((x) => !x.used).map((x) => `<option value="${esc(x.key)}" ${x.key === state.group ? "selected" : ""}>${esc(x.label)}</option>`).join("")}</optgroup>
          </select>
          <select class="select" id="f-form" aria-label="Formateur"><option value="">Vue par groupe</option>${formateurs.map((f) => `<option ${state.formateur === f ? "selected" : ""} value="${esc(f)}">Formateur : ${esc(f)}</option>`).join("")}</select>
        </div>
        <div class="tt-monthbar">
          <button class="icon-btn" data-month="-1" aria-label="Mois pr\xE9c\xE9dent"><i class="fa-solid fa-chevron-left"></i></button>
          <div class="tt-title ${green ? "green" : ""}">
            <b>EMPLOIS DU TEMPS ${esc(sessionTitle(ses?.nom))}</b>
            <span>${esc(state.formateur ? `FORMATEUR : ${state.formateur.toUpperCase()}` : (g?.label || "").toUpperCase())}</span>
          </div>
          <button class="icon-btn" data-month="1" aria-label="Mois suivant"><i class="fa-solid fa-chevron-right"></i></button>
        </div>
        <div class="flex between flex-wrap mb-2 small muted">
          <span><b style="color:var(--text)">Mois ${/^[aeiou]/i.test(monthName) ? "d'" : "de "}${monthName} ${y}</b> \xB7 ${monthRows.length} cours \xB7 ${Math.round(hours)} h</span>
          <span class="tt-legend"><i style="background:#0f172a"></i>Pas de cours <i style="background:${PERIOD_TONES.ferie.screen}"></i>F\xE9ri\xE9 <i style="background:${PERIOD_TONES.conge.screen}"></i>Cong\xE9 <i style="background:${PERIOD_TONES.eval.screen}"></i>\xC9valuation</span>
        </div>
        ${weeks.map((w) => weekHTML(w, rows, periods, m - 1, canC, green)).join("")}
        ${!rows.length ? `<p class="small muted mt-2"><i class="fa-solid fa-circle-info"></i> Aucun cours pour ce groupe sur cette session.${canC ? " Cliquez sur un jour pour ajouter un cours." : ""}</p>` : ""}
      </div>`;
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
        const list = rows.filter((r) => r.date === ds).sort((a, b) => a.heure_debut.localeCompare(b.heure_debut));
        const tone = st ? PERIOD_TONES[st.tone] : null;
        if (st && st.blocking && !list.length) return `<div class="tt-cell status ${out ? "out" : ""}" style="background:${tone.screen};color:${tone.fg}">${esc(st.label).replace(/\n/g, "<br>")}</div>`;
        return `<div class="tt-cell ${list.length ? "" : "none"} ${out ? "out" : ""}" data-day="${ds}" ${canC && !list.length ? `role="button" tabindex="0" aria-label="Ajouter un cours le ${ds}"` : ""}>
          ${st ? `<div class="tt-tag" style="background:${tone.screen};color:${tone.fg}">${esc(st.label.replace("\n", " \u2014 "))}</div>` : ""}
          ${list.map((r) => `<button class="tt-course" data-id="${r.id}">
              <b>${esc(r.module)}</b><span class="tt-time">${hh(r.heure_debut)}-${hh(r.heure_fin)}</span>
              <span class="tt-prof">${esc(r.formateur || "")}</span>
              ${state.formateur || idsOf(r).length > 1 ? `<span class="tt-grp">${esc(sig(idsOf(r)))}</span>` : ""}
              ${r.salle ? `<span class="tt-room">${esc(r.salle)}</span>` : ""}</button>`).join("")}
          ${canC && list.length ? `<button class="tt-plus" data-add-day="${ds}" aria-label="Ajouter un cours"><i class="fa-solid fa-plus"></i></button>` : ""}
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
      el.querySelector("#f-group").onchange = (e) => {
        state.group = e.target.value;
        localStorage.setItem("ctech.tt.group", state.group);
        draw();
      };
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
      const ids = r.id ? idsOf(r) : g?.ids || [];
      r = { heure_debut: "08:00", heure_fin: "10:00", site_id: state.site, session_id: state.session, ...r };
      const dayName = (d) => DAYS[parseDate(d).getDay()];
      const sesList = sortedSessions.filter((s) => s.statut !== "cloturee" || s.id === r.session_id);
      const knownModules = [...new Set(all.map((x) => x.module).filter(Boolean))].sort();
      const knownProfs = [...new Set(all.map((x) => x.formateur).filter(Boolean))].sort();
      const fils = [...filieres].filter((f) => f.actif !== false || ids.includes(f.id)).sort((a, b) => (S[a.secteur_id]?.ordre || 9) - (S[b.secteur_id]?.ordre || 9) || a.nom.localeCompare(b.nom));
      const ses = sessions.find((s) => s.id === r.session_id);
      const defaultUntil = ses?.calendrier?.fin_cours || ses?.date_fin || iso(addMonths(parseDate(r.date), 1));
      formModal({
        title: isNew ? '<i class="fa-solid fa-calendar-plus c-primary"></i> Ajouter un cours' : editable ? "Modifier le cours" : "D\xE9tail du cours",
        size: "lg",
        submitLabel: isNew ? "Ajouter" : "Enregistrer",
        extraFooter: !isNew && can("emploi_temps", "d") ? '<button class="btn btn-ghost" type="button" id="del" style="margin-right:auto;color:var(--danger)"><i class="fa-regular fa-trash-can"></i> Supprimer</button>' : "",
        body: `<fieldset ${editable ? "" : "disabled"} style="border:0;padding:0;margin:0" class="stack">
        <div class="form-grid">
          <div class="field full"><label for="c-mod">Module / mati\xE8re *</label><input class="input" id="c-mod" name="module" required maxlength="120" value="${esc(r.module || "")}" list="dl-mod" placeholder="Ex. Microsoft Word"><datalist id="dl-mod">${knownModules.map((x) => `<option value="${esc(x)}">`).join("")}</datalist></div>
          <div class="field"><label for="c-date">Date *</label><input class="input" type="date" name="date" id="c-date" required value="${esc(r.date)}"><span class="hint" id="c-day">${r.date ? dayName(r.date) : ""}</span></div>
          <div class="field"><label for="c-prof">Formateur *</label><input class="input" id="c-prof" name="formateur" required maxlength="80" value="${esc(r.formateur || "")}" list="dl-prof" placeholder="Ex. M. BAKA, Mme ABARAKA"><datalist id="dl-prof">${knownProfs.map((x) => `<option value="${esc(x)}">`).join("")}</datalist></div>
          <div class="field"><label for="c-hd">D\xE9but *</label><input class="input" type="time" id="c-hd" name="heure_debut" required step="900" value="${esc(String(r.heure_debut).slice(0, 5))}"></div>
          <div class="field"><label for="c-hf">Fin *</label><input class="input" type="time" id="c-hf" name="heure_fin" required step="900" value="${esc(String(r.heure_fin).slice(0, 5))}"></div>
          <div class="field"><label for="c-salle">Salle</label><input class="input" id="c-salle" name="salle" maxlength="60" value="${esc(r.salle || "")}"></div>
          <div class="field"><label for="c-ses">Session *</label><select class="select" id="c-ses" name="session_id" required>${options(sesList, r.session_id)}</select></div>
          ${visibleSites.length > 1 ? `<div class="field"><label for="c-site">Site *</label><select class="select" id="c-site" name="site_id">${options(visibleSites, r.site_id)}</select></div>` : ""}
        </div>
        <div class="field"><label>Fili\xE8re(s) concern\xE9e(s) * <span class="hint">\u2014 cochez plusieurs fili\xE8res pour un cours commun (ex. AD &amp; SB)</span></label>
          <div class="fil-picker">${fils.map((f) => `<label class="chip-check ${ids.includes(f.id) ? "on" : ""}" title="${esc(f.nom)}"><input type="checkbox" name="fil" value="${f.id}" ${ids.includes(f.id) ? "checked" : ""}> ${esc(f.sigle || f.nom)}</label>`).join("")}</div></div>
        ${isNew ? `<div class="form-section"><h4>R\xE9p\xE9tition</h4>
          <label class="flex"><span class="switch"><input type="checkbox" id="rep"><span></span></span><span class="small bold">R\xE9p\xE9ter chaque semaine (m\xEAme jour, m\xEAme horaire)</span></label>
          <div class="form-grid mt-1 hidden" id="rep-box"><div class="field"><label for="rep-until">Jusqu'au</label><input class="input" type="date" id="rep-until" value="${esc(defaultUntil)}"></div>
          <p class="small muted" style="align-self:center">Les jours f\xE9ri\xE9s et les cong\xE9s de la session sont saut\xE9s automatiquement.</p></div></div>` : `<label class="flex small"><input type="checkbox" id="apply-next"> Appliquer aussi aux cours identiques des semaines suivantes (m\xEAme module, m\xEAme jour, m\xEAme groupe)</label>`}
      </fieldset>`,
        onMount(form, m) {
          if (!editable) m.el.querySelector("[data-submit]").remove();
          form.querySelector("#c-date").oninput = (e) => {
            form.querySelector("#c-day").textContent = e.target.value ? dayName(e.target.value) : "";
          };
          form.querySelector("#rep")?.addEventListener("change", (e) => form.querySelector("#rep-box").classList.toggle("hidden", !e.target.checked));
          form.querySelectorAll("[name=fil]").forEach((c) => c.onchange = () => c.parentElement.classList.toggle("on", c.checked));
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
        async onSubmit(form) {
          const fd = new FormData(form);
          const filIds = fd.getAll("fil");
          if (!filIds.length) throw new Error("Cochez au moins une fili\xE8re.");
          const v = {
            module: fd.get("module").trim(),
            date: fd.get("date"),
            formateur: fd.get("formateur").trim(),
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
          if (isNew && form.querySelector("#rep")?.checked) {
            const until = form.querySelector("#rep-until").value;
            if (!until || until < v.date) throw new Error("Date de fin de r\xE9p\xE9tition invalide.");
            dates = [];
            for (let d = parseDate(v.date); iso(d) <= until; d = addDays(d, 7)) if (!dayStatus(iso(d), feries, periods, v.site_id)?.blocking) dates.push(iso(d));
            if (!dates.length) throw new Error("Aucune date disponible sur cette p\xE9riode.");
          } else {
            const st = dayStatus(v.date, feries, periods, v.site_id);
            if (st?.blocking && !await confirmDialog({ title: "Jour non ouvr\xE9", message: `Le ${esc(v.date.split("-").reverse().join("/"))} : <b>${esc(st.label.replace("\n", " \u2014 "))}</b>.<br>Ajouter le cours quand m\xEAme ?`, confirmLabel: "Ajouter", tone: "warning", icon: "fa-triangle-exclamation" })) throw new Error("Enregistrement annul\xE9");
          }
          const clash = all.find((x) => x.id !== r.id && dates.includes(x.date) && x.heure_debut < v.heure_fin && v.heure_debut < x.heure_fin && (v.formateur && x.formateur?.toLowerCase() === v.formateur.toLowerCase() || v.salle && x.site_id === v.site_id && x.salle?.toLowerCase() === v.salle.toLowerCase()));
          if (clash) {
            const who = clash.formateur?.toLowerCase() === v.formateur.toLowerCase() ? v.formateur : `La salle ${v.salle}`;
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
            const same = form.querySelector("#apply-next")?.checked ? similar(r) : [];
            await store.update("schedules", r.id, v, `Cours ${v.module} \u2014 ${v.date}`);
            const shift2 = Math.round((parseDate(v.date) - parseDate(r.date)) / 864e5);
            const { date: _d, ...rest } = v;
            for (const x of same) {
              const nd = iso(addDays(parseDate(x.date), shift2));
              await store.update("schedules", x.id, { ...rest, date: nd, jour: parseDate(nd).getDay() });
            }
            toast(same.length ? `${same.length + 1} cours modifi\xE9s` : "Cours modifi\xE9");
          }
          state.group = groupKey(v.filiere_ids);
          localStorage.setItem("ctech.tt.group", state.group);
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
      if (!src.length) return toast("La semaine pr\xE9c\xE9dente ne contient aucun cours pour ce groupe", "info");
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
      const dd = dropdown(anchor, `<button data-p="one"><i class="fa-solid fa-file"></i> ${state.formateur ? "Ce formateur" : "Ce groupe"} \u2014 ce mois</button>
      <button data-p="all"><i class="fa-solid fa-copy"></i> Tous les groupes du site \u2014 ce mois</button>
      <button data-p="cal"><i class="fa-solid fa-calendar-days"></i> Calendrier de formation de la session</button>`);
      dd.addEventListener("click", async (e) => {
        const p = e.target.closest("[data-p]")?.dataset.p;
        if (!p) return;
        const settings = await store.settings();
        const ses = sessions.find((s) => s.id === state.session);
        if (p === "cal") return printHTML(calendarHTML(ses, settings, sites));
        const list = p === "one" ? [state.formateur ? { ids: null, label: `Formateur : ${state.formateur}`, formateur: state.formateur } : g] : groups().filter((x) => x.used && rowsFor(x.ids).some((r) => r.date.startsWith(state.month)));
        if (!list.length || !list[0]) return toast("Aucun cours \xE0 imprimer ce mois-ci", "info");
        printHTML(list.map((x) => monthDoc(x, ses, settings)).join(""));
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
          const list = rows.filter((r) => r.date === ds).sort((a, b) => a.heure_debut.localeCompare(b.heure_debut));
          const st = dayStatus(ds, feries, periods, state.site);
          if (st && !list.length) {
            const t = PERIOD_TONES[st.tone];
            return `<td class="st" style="background:${t.bg};color:${t.fg}">${esc(st.label).replace(/\n/g, "<br>")}</td>`;
          }
          if (!list.length) return '<td class="off"></td>';
          return `<td class="${list.length > 1 ? "multi" : ""}">${list.map((r) => `<div class="od-c"><div class="od-mod">${esc(r.module)}</div><div class="od-h"><span>${hh(r.heure_debut)}-${hh(r.heure_fin)}</span></div><div class="od-prof">${esc(r.formateur || "")}</div>${g.formateur ? `<div class="od-grp">${esc(sig(idsOf(r)))}</div>` : ""}</div>`).join("")}</td>`;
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
        const list = feries.filter((f) => Number(f.date.slice(0, 4)) >= year - 1 && Number(f.date.slice(0, 4)) <= year + 1).sort((a, b) => a.date.localeCompare(b.date));
        m.body.innerHTML = `<p class="small muted mb-2">Ces journ\xE9es apparaissent dans tous les emplois du temps et sont saut\xE9es lors des r\xE9p\xE9titions de cours.${isSuper() ? "" : " Vous pouvez ajouter des \xE9v\xE9nements ou fermetures pour votre site."}</p>
        ${canAdd ? `<form id="jf" class="jf-form mb-2">
          <div class="field"><label for="jf-d">Date</label><input class="input" id="jf-d" type="date" name="date" required></div>
          <div class="field"><label for="jf-l">Libell\xE9</label><input class="input" id="jf-l" name="libelle" required maxlength="80" placeholder="Ex. F\xEAte de la R\xE9publique"></div>
          <div class="field"><label for="jf-t">Type</label><select class="select" id="jf-t" name="type">${Object.entries(typeLabel).map(([k2, v]) => `<option value="${k2}">${v}</option>`).join("")}</select></div>
          ${isSuper() ? `<div class="field"><label for="jf-s">Port\xE9e</label><select class="select" id="jf-s" name="site"><option value="">Tous les sites</option>${options(sites, "")}</select></div>` : ""}
          <button class="btn btn-primary" type="submit" aria-label="Ajouter"><i class="fa-solid fa-plus"></i> Ajouter</button></form>` : ""}
        <div class="list">${list.map((f) => {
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
  var JOURS, ddmm, hh, addDays, mondayOf, toMin, groupKey, idsOf;
  var init_planning = __esm({
    "public/js/pages/planning.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_print();
      init_calendar();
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
      toMin = (t) => {
        const [h, m] = String(t || "0:0").split(":").map(Number);
        return h * 60 + (m || 0);
      };
      groupKey = (ids) => [...new Set(ids || [])].sort().join("+");
      idsOf = (r) => (r.filiere_ids?.length ? r.filiere_ids : [r.filiere_id]).filter(Boolean);
    }
  });

  // public/js/pages/evaluations.js
  var evaluations_exports = {};
  __export(evaluations_exports, {
    render: () => render6
  });
  async function render6({ el, app: app2, query }) {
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
        onMount(form) {
          form.querySelector("#etype").onchange = (e) => {
            var _a;
            if (isNew) {
              const c = { devoir: 1, expose: 1, examen_mi: 2, examen_fin: 3 }[e.target.value];
              form.querySelector("#coef").value = c;
              const titles = { devoir: "Devoir n\xB0", expose: "Expos\xE9", examen_mi: "Examen de mi-parcours", examen_fin: "Examen de fin de session" };
              (_a = form.titre).value || (_a.value = titles[e.target.value]);
            }
          };
        },
        async onSubmit(form) {
          const v = formData(form);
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
      const list = students.filter((s) => s.site_id === ev.site_id && s.filiere_id === ev.filiere_id && s.session_id === ev.session_id && s.statut !== "abandon").sort((a, b) => fullName(a).localeCompare(fullName(b)));
      const existing = Object.fromEntries(grades.filter((g) => g.evaluation_id === ev.id).map((g) => [g.student_id, g]));
      const editable = can("evaluations", "u") || can("evaluations", "c");
      const m = modal({
        title: `<i class="fa-solid fa-list-check c-primary"></i> ${esc(ev.titre)} \u2014 ${esc(ev.module)}`,
        size: "lg",
        body: `<p class="small muted mb-2">${esc(F2[ev.filiere_id]?.nom)} \xB7 ${esc(SES[ev.session_id]?.nom)} \xB7 ${fdate(ev.date)} \xB7 not\xE9 sur ${ev.bareme} \xB7 coef. ${ev.coefficient}</p>
        ${list.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>\xC9tudiant</th><th style="width:8rem">Note /${ev.bareme}</th><th>Appr\xE9ciation</th></tr></thead><tbody>
        ${list.map((s) => {
          const g = existing[s.id];
          return `<tr><td><div class="person" style="min-width:0"><span><b>${esc(fullName(s))}</b><span>${esc(s.matricule)}</span></span></div></td>
          <td><input class="input" type="number" step="0.25" min="0" max="${ev.bareme}" data-note="${s.id}" value="${g?.note ?? ""}" ${editable ? "" : "disabled"} style="min-height:2.3rem;padding:.4rem .6rem" aria-label="Note de ${esc(fullName(s))}"></td>
          <td><input class="input" data-app="${s.id}" value="${esc(g?.appreciation || "")}" ${editable ? "" : "disabled"} style="min-height:2.3rem;padding:.4rem .6rem" placeholder="\u2014" aria-label="Appr\xE9ciation"></td></tr>`;
        }).join("")}
        </tbody></table></div>` : empty("Aucun \xE9tudiant dans ce groupe")}`,
        footer: `<button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-csv"></i> CSV</button><button class="btn btn-ghost" data-close>Fermer</button>${editable && list.length ? '<button class="btn btn-primary" id="save"><i class="fa-solid fa-check"></i> Enregistrer les notes</button>' : ""}`
      });
      m.el.querySelector("#csv").onclick = () => downloadCSV(`notes-${ev.titre}-${ev.date}.csv`, list, [{ label: "Matricule", value: "matricule" }, { label: "Nom", value: (s) => fullName(s) }, { label: "Note", value: (s) => existing[s.id]?.note ?? "" }, { label: "Appr\xE9ciation", value: (s) => existing[s.id]?.appreciation ?? "" }]);
      m.el.querySelector("#save")?.addEventListener("click", async (e) => {
        const btn = e.currentTarget;
        btn.disabled = true;
        try {
          let n = 0;
          for (const s of list) {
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
        const list = groups[k2].sort((a, b) => fullName(a).localeCompare(fullName(b)));
        const ranked = list.map((st) => ({ st, avg: studentAverage(st.id, grades.filter((g) => evById[g.evaluation_id]), evById) })).sort((a, b) => (b.avg?.moyenne ?? -1) - (a.avg?.moyenne ?? -1));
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

  // public/js/pages/decaissements.js
  var decaissements_exports = {};
  __export(decaissements_exports, {
    render: () => render7
  });
  async function render7({ el, app: app2, query }) {
    const d = /* @__PURE__ */ new Date();
    const state = { q: "", cat: "", page: 1, range: [iso(new Date(d.getFullYear(), d.getMonth(), 1)), iso(d)] };
    let sites = await store.all("sites");
    let all = [], rowsAll = [];
    const load3 = async () => {
      all = await store.all("expenses");
      rowsAll = app2.bySite(all);
    };
    await load3();
    el.innerHTML = `
    <div class="page-head">
      <div><p class="eyebrow">Finances \xB7 d\xE9penses et sorties de caisse</p><h1>D\xE9caissements</h1></div>
      <div class="page-actions">${can("decaissements", "c") ? '<button class="btn btn-accent" id="add"><i class="fa-solid fa-plus"></i> Nouveau d\xE9caissement</button>' : ""}</div>
    </div><div id="body"></div>`;
    const body = el.querySelector("#body");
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
          <button class="btn btn-ghost btn-sm" id="csv"><i class="fa-solid fa-file-csv"></i> CSV</button>
        </div>
        ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Pi\xE8ce</th><th>Date</th><th>Libell\xE9</th><th>Cat\xE9gorie</th>${!app2.site && isSuper() ? "<th>Site</th>" : ""}<th>Mode</th><th class="text-right">Montant</th><th></th></tr></thead><tbody>
        ${p.rows.map((x) => {
        const c = CATEGORIES_DEPENSE[x.categorie] || CATEGORIES_DEPENSE.autre;
        return `<tr>
          <td data-label="Pi\xE8ce" class="bold nowrap">${esc(x.piece_no)}</td><td data-label="Date" class="nowrap">${fdate(x.date_depense)}</td>
          <td class="cell-main"><b>${esc(x.libelle)}</b>${x.beneficiaire ? `<div class="small muted">${esc(x.beneficiaire)}</div>` : ""}</td>
          <td data-label="Cat\xE9gorie"><span class="badge plain" style="background:${c.color}1f;color:${c.color}"><i class="fa-solid ${c.icon}"></i> ${esc(c.label)}</span></td>
          ${!app2.site && isSuper() ? `<td data-label="Site" class="nowrap">${esc(app2.siteName(x.site_id))}</td>` : ""}
          <td data-label="Mode" class="small">${esc(MODES_PAIEMENT[x.mode]?.label || x.mode)}</td>
          <td data-label="Montant" class="text-right bold c-danger nowrap">\u2212 ${num(x.montant)}</td>
          <td><div class="actions"><button class="icon-btn sm" data-print="${x.id}" title="Bon de d\xE9caissement" aria-label="Imprimer"><i class="fa-solid fa-print"></i></button>
            ${can("decaissements", "u") ? `<button class="icon-btn sm" data-edit="${x.id}" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ""}
            ${can("decaissements", "d") ? `<button class="icon-btn sm" data-del="${x.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}</div></td></tr>`;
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
    const reload = async () => {
      await load3();
      draw();
    };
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
    function openForm(x) {
      const isNew = !x;
      const u = me();
      x = x || { categorie: "fournitures", mode: "especes", date_depense: iso(), site_id: app2.site || u.site_id || sites[0]?.id };
      const siteList = isSuper() ? sites : sites.filter((s) => s.id === u.site_id);
      formModal({
        title: isNew ? '<i class="fa-solid fa-circle-arrow-up c-accent"></i> Nouveau d\xE9caissement' : `Modifier ${esc(x.piece_no)}`,
        body: `<div class="form-grid">
        <div class="field full"><label>Libell\xE9 *</label><input class="input" name="libelle" required value="${esc(x.libelle || "")}" placeholder="Ex. Achat de rames de papier"></div>
        <div class="field"><label>Cat\xE9gorie *</label><select class="select" name="categorie">${Object.entries(CATEGORIES_DEPENSE).map(([k2, c]) => `<option value="${k2}" ${x.categorie === k2 ? "selected" : ""}>${c.label}</option>`).join("")}</select></div>
        <div class="field"><label>Site *</label><select class="select" name="site_id" ${siteList.length === 1 ? "disabled" : ""}>${options(siteList, x.site_id)}</select></div>
        <div class="field"><label>Montant (FCFA) *</label><input class="input" type="number" min="1" name="montant" required value="${x.montant ?? ""}" style="font-weight:700"></div>
        <div class="field"><label>Date *</label><input class="input" type="date" name="date_depense" required value="${esc(x.date_depense)}" max="${iso()}"></div>
        <div class="field"><label>Mode de paiement</label><select class="select" name="mode">${Object.entries(MODES_PAIEMENT).map(([k2, m]) => `<option value="${k2}" ${x.mode === k2 ? "selected" : ""}>${m.label}</option>`).join("")}</select></div>
        <div class="field"><label>B\xE9n\xE9ficiaire</label><input class="input" name="beneficiaire" value="${esc(x.beneficiaire || "")}"></div>
        <div class="field full"><label>R\xE9f\xE9rence / justificatif</label><input class="input" name="justificatif" value="${esc(x.justificatif || "")}" placeholder="N\xB0 facture, r\xE9f\xE9rence transaction\u2026"></div>
      </div>`,
        async onSubmit(form) {
          const v = formData(form);
          if (siteList.length === 1) v.site_id = siteList[0].id;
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
    }
  });

  // public/js/pages/solde.js
  var solde_exports = {};
  __export(solde_exports, {
    render: () => render8
  });
  async function render8({ el, app: app2 }) {
    const [sites, paymentsAll, expensesAll] = await store.many("sites", "payments", "expenses");
    const payments = app2.bySite(paymentsAll), expenses = app2.bySite(expensesAll);
    const years = [.../* @__PURE__ */ new Set([...payments.map((p) => p.date_paiement.slice(0, 4)), ...expenses.map((e) => e.date_depense.slice(0, 4)), String((/* @__PURE__ */ new Date()).getFullYear())])].sort().reverse();
    let year = years[0];
    const visibleSites = app2.site ? sites.filter((s) => s.id === app2.site) : isSuper() ? sites : sites.filter((s) => s.id === me().site_id);
    function draw() {
      const P = payments.filter((p) => p.date_paiement.startsWith(year)), E = expenses.filter((e) => e.date_depense.startsWith(year));
      const inc = sum(P, (p) => p.montant), out = sum(E, (e) => e.montant), net = inc - out;
      const before = sum(payments.filter((p) => p.date_paiement < `${year}-01-01`), (p) => p.montant) - sum(expenses.filter((e) => e.date_depense < `${year}-01-01`), (e) => e.montant);
      let cumul = before;
      const rows = MONTHS.map((m, i) => {
        const k2 = `${year}-${String(i + 1).padStart(2, "0")}`;
        const a = sum(P.filter((p) => p.date_paiement.startsWith(k2)), (p) => p.montant), b = sum(E.filter((e) => e.date_depense.startsWith(k2)), (e) => e.montant);
        cumul += a - b;
        return { m, a, b, s: a - b, cumul };
      });
      const bySite = visibleSites.map((s) => ({ s, a: sum(P.filter((p) => p.site_id === s.id), (p) => p.montant), b: sum(E.filter((e) => e.site_id === s.id), (e) => e.montant) }));
      const byType = Object.entries(TYPES_ENCAISSEMENT).map(([k2, l]) => [l, sum(P.filter((p) => p.type === k2), (p) => p.montant)]).filter((x) => x[1]);
      const byCat = Object.entries(CATEGORIES_DEPENSE).map(([k2, c]) => [c.label, sum(E.filter((e) => e.categorie === k2), (e) => e.montant)]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]);
      el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Finances \xB7 tr\xE9sorerie consolid\xE9e${app2.site ? " \u2014 " + esc(app2.siteName(app2.site)) : ""}</p><h1>Solde</h1></div>
        <div class="page-actions"><div class="segmented">${years.slice(0, 4).map((y) => `<button data-y="${y}" class="${y === year ? "active" : ""}">${y}</button>`).join("")}</div>
        <button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-csv"></i> CSV</button><button class="btn btn-ghost" id="print"><i class="fa-solid fa-print"></i> Imprimer</button></div></div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${k("Encaissements", fcfa(inc), "fa-circle-arrow-down", "success", `${P.length} op\xE9rations`)}
        ${k("D\xE9caissements", fcfa(out), "fa-circle-arrow-up", "danger", `${E.length} op\xE9rations`)}
        ${k("R\xE9sultat de l'ann\xE9e", fcfa(net), "fa-scale-balanced", net >= 0 ? "primary" : "danger", inc ? `Marge ${Math.round(net / inc * 100)} %` : "\u2014")}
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
        <div class="card solid"><div class="card-head"><h3>Tableau mensuel</h3></div><div class="table-wrap"><table class="table responsive"><thead><tr><th>Mois</th><th class="text-right">Encaissements</th><th class="text-right">D\xE9caissements</th><th class="text-right">Solde</th><th class="text-right">Cumul</th></tr></thead><tbody>
          ${rows.map((r) => `<tr><td class="cell-main" style="text-transform:capitalize"><b>${r.m}</b></td><td data-label="Encaissements" class="text-right c-success">${num(r.a)}</td><td data-label="D\xE9caissements" class="text-right c-danger">${num(r.b)}</td><td data-label="Solde" class="text-right bold ${r.s < 0 ? "c-danger" : ""}">${num(r.s)}</td><td data-label="Cumul" class="text-right">${num(r.cumul)}</td></tr>`).join("")}
          <tr style="background:var(--surface-2)"><td class="cell-main"><b>Total ${year}</b></td><td data-label="Encaissements" class="text-right bold c-success">${num(inc)}</td><td data-label="D\xE9caissements" class="text-right bold c-danger">${num(out)}</td><td data-label="Solde" class="text-right bold">${num(net)}</td><td></td></tr>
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
      el.querySelector("#csv").onclick = () => downloadCSV(`solde-${year}.csv`, rows, [{ label: "Mois", value: "m" }, { label: "Encaissements", value: "a" }, { label: "D\xE9caissements", value: "b" }, { label: "Solde", value: "s" }, { label: "Cumul", value: "cumul" }]);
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
    }
  });

  // public/js/pages/utilisateurs.js
  var utilisateurs_exports = {};
  __export(utilisateurs_exports, {
    changeOwnPassword: () => changeOwnPassword,
    render: () => render9
  });
  async function render9({ el, app: app2 }) {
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
        onMount(form) {
          const sync = () => {
            const role = form.querySelector("[name=role]:checked")?.value;
            form.querySelector("#perm-section").classList.toggle("hidden", role !== "standard");
            form.querySelector("#site-field").classList.toggle("hidden", role === "super_admin");
          };
          form.querySelectorAll("[name=role]").forEach((r) => r.onchange = sync);
          sync();
          form.addEventListener("change", (e) => {
            const c = e.target;
            if (c.dataset.perm && c.checked && c.dataset.act !== "r") {
              const r = form.querySelector(`[data-perm="${c.dataset.perm}"][data-act="r"]`);
              if (r && !r.disabled) r.checked = true;
            }
          });
          form.querySelector("#p-read").onclick = () => form.querySelectorAll("[data-perm]").forEach((c) => {
            if (!c.disabled) c.checked = c.dataset.act === "r";
          });
          form.querySelector("#p-none").onclick = () => form.querySelectorAll("[data-perm]").forEach((c) => {
            if (!c.disabled) c.checked = false;
          });
        },
        async onSubmit(form) {
          const v = formData(form);
          v.role = form.querySelector("[name=role]:checked")?.value || u.role;
          if (!roles.includes(v.role) && v.role !== u.role) throw new Error("R\xF4le non autoris\xE9");
          v.site_id = v.role === "super_admin" ? null : siteList.length === 1 ? siteList[0].id : form.site_id.value;
          if (v.role !== "super_admin" && !v.site_id) throw new Error("Choisissez un site d'affectation.");
          const perms = {};
          form.querySelectorAll("[data-perm]:checked").forEach((c) => {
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
        async onSubmit(form) {
          await store.setPassword(u.id, form.password.value);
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
      async onSubmit(form) {
        if (form.p1.value !== form.p2.value) throw new Error("Les mots de passe ne correspondent pas.");
        await store.updateOwnPassword(form.p1.value);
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
    render: () => render10
  });
  async function render10({ el, app: app2 }) {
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
        <button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-csv"></i> CSV</button></div></div>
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
        async onSubmit(form) {
          const v = { numero: form.numero.value.trim(), type: form.type.value, moyenne: Number(form.moyenne.value), date_delivrance: form.date_delivrance.value, student_id: s.id, site_id: s.site_id, statut: "edite" };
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
    render: () => render11
  });
  async function render11({ el, app: app2, query }) {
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
    const box = el.querySelector("#tab");
    async function draw() {
      el.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
      box.innerHTML = '<div class="spinner"></div>';
      await { institut, sites, sessions, apparence, donnees, apropos }[tab]();
    }
    el.querySelectorAll("[data-tab]").forEach((b) => b.onclick = () => {
      tab = b.dataset.tab;
      draw();
    });
    async function institut() {
      const s = await store.settings();
      const editable = isSuper();
      box.innerHTML = `<form id="f" class="stack" style="max-width:52rem"><fieldset ${editable ? "" : "disabled"} style="border:0;padding:0;margin:0" class="stack">
      <div class="flex"><img src="assets/img/logo.png" alt="" style="width:4.5rem;height:4.5rem;border-radius:50%"><div><b>${esc(s.nom || "Institut C-Tech")}</b><p class="small muted">${esc(s.nom_long || "")}</p></div></div>
      <div class="form-grid">
        <div class="field"><label>Nom court</label><input class="input" name="nom" value="${esc(s.nom || "")}"></div>
        <div class="field"><label>Raison sociale</label><input class="input" name="nom_long" value="${esc(s.nom_long || "")}"></div>
        <div class="field"><label>N\xB0 d'agr\xE9ment</label><input class="input" name="agrement" value="${esc(s.agrement || "")}"></div>
        <div class="field"><label>Email de contact</label><input class="input" type="email" name="email" value="${esc(s.email || "")}"></div>
        <div class="field full"><label>T\xE9l\xE9phones</label><input class="input" name="telephones" value="${esc(s.telephones || "")}"></div>
        <div class="field full"><label>Slogan</label><input class="input" name="slogan" value="${esc(s.slogan || "")}"></div>
        <div class="field full"><label>Minist\xE8re de tutelle (en-t\xEAte des documents)</label><input class="input" name="ministere" value="${esc(s.ministere || "")}"></div>
        <div class="field"><label>Page Facebook</label><input class="input" name="facebook" value="${esc(s.facebook || "")}"></div>
        <div class="field full"><label>Notes \xAB N.B \xBB des emplois du temps (une par ligne)</label><textarea class="textarea" name="note_emploi_temps">${esc(s.note_emploi_temps || "")}</textarea></div>
        <div class="field full"><label>Message d\xE9filant (mode Smart TV)</label><textarea class="textarea" name="annonce_tv">${esc(s.annonce_tv || "")}</textarea></div>
      </div></fieldset>
      ${editable ? '<div><button class="btn btn-primary"><i class="fa-solid fa-check"></i> Enregistrer</button></div>' : '<p class="small muted"><i class="fa-solid fa-lock"></i> Seul le Super Administrateur peut modifier ces informations.</p>'}</form>`;
      box.querySelector("#f").onsubmit = async (e) => {
        e.preventDefault();
        await store.saveSettings(formData(e.target));
        toast("Param\xE8tres enregistr\xE9s");
      };
    }
    async function sites() {
      const [list, students, profiles] = await store.many("sites", "students", "profiles");
      const canEditSite = (s) => isSuper() || isAdmin() && s.id === me().site_id;
      const visible = isSuper() ? list : list.filter((s) => s.id === me().site_id);
      const cities = [...new Set(list.map((s) => s.ville))];
      box.innerHTML = `<div class="flex between mb-2 flex-wrap"><p class="small muted">${list.length} site(s) dans ${cities.length} ville(s) : ${cities.map(esc).join(", ")}</p>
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
      const form = (s) => {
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
              if (list.some((x) => x.code === v.code)) throw new Error("Ce code existe d\xE9j\xE0");
              await store.insert("sites", v, `Site ${v.nom}`);
            } else await store.update("sites", s.id, v, `Site ${v.nom}`);
            toast("Site enregistr\xE9");
            sites();
            rerenderShell();
          }
        });
      };
      box.querySelector("#add")?.addEventListener("click", () => form());
      box.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => form(list.find((s) => s.id === b.dataset.edit)));
      box.querySelectorAll("[data-del]").forEach((b) => b.onclick = async () => {
        const s = list.find((x) => x.id === b.dataset.del);
        if (await confirmDialog({ title: "Supprimer ce site ?", message: `<b>${esc(s.nom)}</b> \u2014 aucun \xE9tudiant n'y est inscrit.`, confirmLabel: "Supprimer" })) {
          await store.remove("sites", s.id, `Site ${s.nom}`);
          toast("Site supprim\xE9");
          sites();
          rerenderShell();
        }
      });
    }
    async function sessions() {
      const [list, students, sites2] = await store.many("sessions", "students", "sites");
      const st = { planifiee: ["Planifi\xE9e", "info"], en_cours: ["En cours", "success"], cloturee: ["Cl\xF4tur\xE9e", "danger"] };
      box.innerHTML = `<div class="flex between mb-2 flex-wrap"><p class="small muted">Les sessions (rentr\xE9es) regroupent les \xE9tudiants, fixent le calendrier des mensualit\xE9s et le calendrier de formation (phases, cong\xE9s, \xE9valuations) repris dans les emplois du temps.</p>
      ${isSuper() ? '<button class="btn btn-primary btn-sm" id="add"><i class="fa-solid fa-plus"></i> Nouvelle session</button>' : ""}</div>
      ${list.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Session</th><th>P\xE9riode</th><th>Calendrier</th><th>\xC9tudiants</th><th>Statut</th><th></th></tr></thead><tbody>
      ${[...list].sort((a, b) => b.date_debut.localeCompare(a.date_debut)).map((s) => {
        const c = s.calendrier || {};
        const filled = CAL_FIELDS.filter((f) => f.kind === "range" ? c[f.key]?.[0] : c[f.key]).length;
        return `<tr><td class="cell-main"><b>${esc(s.nom)}</b></td><td data-label="P\xE9riode" class="small">${fdate(s.date_debut)} \u2192 ${fdate(s.date_fin)}</td>
        <td data-label="Calendrier">${filled ? `<button class="btn btn-sm btn-soft" data-cal="${s.id}"><i class="fa-solid fa-calendar-days"></i> ${filled}/${CAL_FIELDS.length} \xE9tapes</button>` : '<span class="small muted">Non renseign\xE9</span>'}</td>
        <td data-label="\xC9tudiants">${students.filter((x) => x.session_id === s.id).length}</td><td data-label="Statut">${badge(...st[s.statut] || st.planifiee)}</td>
        <td><div class="actions">${isSuper() ? `<button class="icon-btn sm" data-edit="${s.id}" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>${!students.some((x) => x.session_id === s.id) ? `<button class="icon-btn sm" data-del="${s.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ""}` : ""}</div></td></tr>`;
      }).join("")}
      </tbody></table></div>` : empty("Aucune session")}`;
      const calInputs = (c) => CAL_FIELDS.map((f) => f.kind === "range" ? `<div class="field"><label>${esc(f.label)}</label><div class="flex" style="gap:.4rem"><input class="input" type="date" name="cal_${f.key}_0" value="${esc(c[f.key]?.[0] || "")}" aria-label="${esc(f.label)} \u2014 d\xE9but"><span class="muted">\u2192</span><input class="input" type="date" name="cal_${f.key}_1" value="${esc(c[f.key]?.[1] || "")}" aria-label="${esc(f.label)} \u2014 fin"></div></div>` : `<div class="field"><label for="cal_${f.key}">${esc(f.label)}</label><input class="input" type="date" id="cal_${f.key}" name="cal_${f.key}" value="${esc(c[f.key] || "")}"></div>`).join("");
      const form = (s) => {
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
      box.querySelector("#add")?.addEventListener("click", () => form());
      box.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => form(list.find((s) => s.id === b.dataset.edit)));
      box.querySelectorAll("[data-cal]").forEach((b) => b.onclick = async () => printHTML(calendarHTML(list.find((s) => s.id === b.dataset.cal), await store.settings(), sites2)));
      box.querySelectorAll("[data-del]").forEach((b) => b.onclick = async () => {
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
      box.innerHTML = `<div class="stack" style="max-width:44rem">
      <div><h4 class="mb-1">Th\xE8me</h4><div class="grid grid-3">${opts.map(([k2, i, l]) => `<label class="list-item" style="cursor:pointer"><input type="radio" name="theme" value="${k2}" ${cur === k2 ? "checked" : ""} style="accent-color:var(--primary)"><i class="fa-solid ${i}"></i><b class="small">${l}</b></label>`).join("")}</div></div>
      <div><h4 class="mb-1">Navigation</h4><label class="list-item"><label class="switch"><input type="checkbox" id="collapse" ${sidebarCollapsed() ? "checked" : ""}><span></span></label><span class="grow"><b>Menu lat\xE9ral r\xE9duit</b><span>N'affiche que les ic\xF4nes (le bouton \u2630 bascule \xE0 tout moment)</span></span></label></div>
      <div><h4 class="mb-1">Smart TV & affichage public</h4><a class="list-item" href="#/tv"><span class="kpi-icon tone-accent"><i class="fa-solid fa-tv"></i></span><span class="grow"><b>Lancer le mode affichage</b><span>Plein \xE9cran : chiffres cl\xE9s, photos de c\xE9r\xE9monie, annonces. Navigable \xE0 la t\xE9l\xE9commande.</span></span><i class="fa-solid fa-chevron-right muted"></i></a></div>
      <div><h4 class="mb-1">Mon compte</h4><a class="list-item" href="#/profil">${avatar(displayName(me()), userPic(me()))}<span class="grow"><b>${esc(displayName(me()))}</b><span>${esc(me().email)}</span></span>${badge(ROLES[me().role].label, ROLES[me().role].tone)}<span class="btn btn-sm btn-ghost"><i class="fa-solid fa-circle-user"></i> Modifier mon profil</span></a></div></div>`;
      box.querySelectorAll("[name=theme]").forEach((r) => r.onchange = () => {
        localStorage.setItem("ctech.theme", r.value);
        const t = r.value === "auto" ? matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light" : r.value;
        document.documentElement.setAttribute("data-theme", t);
      });
      box.querySelector("#collapse").onchange = (e) => setSidebarCollapsed(e.target.checked);
    }
    async function donnees() {
      box.innerHTML = `<div class="stack" style="max-width:48rem">
      <div class="list-item"><span class="kpi-icon tone-${store.mode === "demo" ? "warning" : "success"}"><i class="fa-solid fa-database"></i></span><span class="grow"><b>${store.mode === "demo" ? "Mode d\xE9monstration" : "Base Supabase connect\xE9e"}</b><span>${store.mode === "demo" ? "Les donn\xE9es sont enregistr\xE9es uniquement dans ce navigateur." : esc(ENV.SUPABASE_URL)}</span></span></div>
      <div class="list-item"><span class="kpi-icon tone-primary"><i class="fa-solid fa-download"></i></span><span class="grow"><b>Sauvegarde compl\xE8te (JSON)</b><span>Exporte toutes les tables visibles</span></span><button class="btn btn-sm btn-primary" id="backup">T\xE9l\xE9charger</button></div>
      ${store.mode === "demo" ? `<div class="list-item"><span class="kpi-icon tone-danger"><i class="fa-solid fa-rotate-left"></i></span><span class="grow"><b>R\xE9initialiser les donn\xE9es de d\xE9monstration</b><span>Efface toutes les modifications locales</span></span><button class="btn btn-sm btn-danger" id="reset">R\xE9initialiser</button></div>` : ""}
      ${ENV.SUPABASE_URL ? `<div class="list-item"><span class="kpi-icon tone-info"><i class="fa-solid fa-flask"></i></span><span class="grow"><b>${localStorage.getItem("ctech.forceDemo") === "1" ? "Revenir \xE0 Supabase" : "Basculer en mode d\xE9mo sur cet appareil"}</b><span>Utile pour former le personnel sans toucher aux vraies donn\xE9es</span></span><button class="btn btn-sm btn-ghost" id="toggle-demo">Basculer</button></div>` : ""}
    </div>`;
      box.querySelector("#backup").onclick = async () => {
        const out = {};
        for (const t of ["settings", "sites", "secteurs", "filieres", "sessions", "students", "payments", "expenses", "evaluations", "grades", "schedules", "diplomas"]) out[t] = await store.all(t, { force: true });
        out.profiles = (await store.all("profiles")).map(({ password, ...p }) => p);
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: "application/json" }));
        a.download = `ctech-sauvegarde-${iso()}.json`;
        a.click();
        toast("Sauvegarde t\xE9l\xE9charg\xE9e");
      };
      box.querySelector("#reset")?.addEventListener("click", async () => {
        if (await confirmDialog({ title: "R\xE9initialiser la d\xE9mo ?", message: "Toutes les donn\xE9es locales seront remplac\xE9es par le jeu de d\xE9monstration. Vous serez d\xE9connect\xE9.", confirmLabel: "R\xE9initialiser" })) {
          store.resetDemo();
          location.hash = "#/connexion";
          location.reload();
        }
      });
      box.querySelector("#toggle-demo")?.addEventListener("click", () => {
        localStorage.getItem("ctech.forceDemo") === "1" ? localStorage.removeItem("ctech.forceDemo") : localStorage.setItem("ctech.forceDemo", "1");
        location.reload();
      });
    }
    async function apropos() {
      box.innerHTML = `<div class="grid grid-2">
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

  // public/js/pages/tv.js
  var tv_exports = {};
  __export(tv_exports, {
    render: () => render12
  });
  async function render12({ el, app: app2 }) {
    const [settings, sites, filieres, secteurs, studentsAll, evaluationsAll, diplomasAll] = await Promise.all([
      store.settings(),
      ...["sites", "filieres", "secteurs", "students", "evaluations", "diplomas"].map((t) => store.all(t))
    ]);
    const students = app2.bySite(studentsAll), evaluations = app2.bySite(evaluationsAll), diplomas = app2.bySite(diplomasAll);
    const F2 = Object.fromEntries(filieres.map((f) => [f.id, f]));
    const upcoming = evaluations.filter((e) => e.date >= iso()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
    const scope = app2.site ? app2.siteName(app2.site) : store.user.site_id && store.user.role !== "super_admin" ? app2.siteName(store.user.site_id) : `${sites.length} sites \xB7 Brazzaville & Pointe-Noire`;
    el.innerHTML = `<div class="tv" tabindex="-1">
    <a class="btn btn-sm tv-exit" style="background:#fff;color:#111" href="#/tableau-de-bord"><i class="fa-solid fa-xmark"></i> Quitter</a>
    <header class="tv-head"><img src="assets/img/logo.png" alt=""><div><h1>INSTITUT C-TECH</h1><p style="opacity:.75;font-size:1.1vw">${esc(scope)} \xB7 Agr\xE9ment ${esc(settings.agrement || "")}</p></div>
      <div class="clock"><b id="tv-time"></b><span id="tv-date"></span></div></header>
    <section class="tv-slide">${PHOTOS.map(([src], i2) => `<img src="${src}" alt="" class="${i2 === 0 ? "on" : ""}">`).join("")}<div class="caption" id="tv-caption">${esc(PHOTOS[0][1])}</div></section>
    <aside class="tv-side">
      <div class="tv-kpis">
        <div class="tv-kpi"><span>\xC9tudiants en formation</span><b>${num(students.filter((s) => s.statut === "actif").length)}</b></div>
        <div class="tv-kpi"><span>Dipl\xF4m\xE9s</span><b>${num(diplomas.length || students.filter((s) => s.statut === "diplome").length)}</b></div>
        <div class="tv-kpi"><span>Fili\xE8res</span><b>${filieres.filter((f) => f.actif !== false).length}</b></div>
        <div class="tv-kpi"><span>Sites</span><b>${sites.filter((s) => s.actif !== false).length}</b></div>
      </div>
      <div class="tv-news"><h3><i class="fa-solid fa-bullhorn"></i> ${upcoming.length ? "Prochaines \xE9valuations" : "Nos secteurs"}</h3>
        ${upcoming.length ? upcoming.map((e) => `<div class="item"><b>${fdate(e.date, { weekday: "long", day: "numeric", month: "long" })} \u2014 ${esc(TYPES_EVALUATION[e.type].label)}</b>${esc(e.module)} \xB7 ${esc(F2[e.filiere_id]?.nom || "")}</div>`).join("") : secteurs.map((s) => `<div class="item"><b style="color:${s.couleur}">${esc(s.nom)}</b>Inscription ${num(s.frais_inscription)} FCFA \xB7 Mensualit\xE9 ${num(s.mensualite)} FCFA</div>`).join("")}
      </div>
    </aside>
    <div class="tv-ticker"><span>${esc(settings.annonce_tv || "")} &nbsp;\u2605&nbsp; ${secteurs.map((s) => esc(s.nom)).join(" \xB7 ")} &nbsp;\u2605&nbsp; ${esc(settings.telephones || "")}</span></div>
  </div>`;
    const tick = () => {
      const d = /* @__PURE__ */ new Date();
      el.querySelector("#tv-time").textContent = d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
      el.querySelector("#tv-date").textContent = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    };
    tick();
    const t1 = setInterval(tick, 1e3 * 15);
    const imgs = el.querySelectorAll(".tv-slide img");
    let i = 0;
    const t2 = setInterval(() => {
      imgs[i].classList.remove("on");
      i = (i + 1) % imgs.length;
      imgs[i].classList.add("on");
      el.querySelector("#tv-caption").textContent = PHOTOS[i][1];
    }, 7e3);
    const t3 = setInterval(() => {
      store.invalidate();
      app2.refresh();
    }, 1e3 * 60 * 10);
    const onKey = (e) => {
      if (["Escape", "Backspace", "GoBack", "BrowserBack"].includes(e.key)) location.hash = "#/tableau-de-bord";
    };
    document.addEventListener("keydown", onKey);
    try {
      if (innerWidth >= 1200 && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {
      });
    } catch {
    }
    el.querySelector(".tv").focus();
    return () => {
      clearInterval(t1);
      clearInterval(t2);
      clearInterval(t3);
      document.removeEventListener("keydown", onKey);
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {
      });
      el.innerHTML = "";
    };
  }
  var PHOTOS;
  var init_tv = __esm({
    "public/js/pages/tv.js"() {
      init_store();
      init_auth();
      init_utils();
      init_catalog();
      PHOTOS = [
        ["assets/img/ceremonie-1.jpg", "C\xE9r\xE9monie de remise des dipl\xF4mes \u2014 nos laur\xE9ats"],
        ["assets/img/ceremonie-2.jpg", "Fiers de nos dipl\xF4m\xE9s \xB7 Institut C-Tech"],
        ["assets/img/ceremonie-3.jpg", "Former aujourd'hui les professionnels de demain"],
        ["assets/img/ceremonie-4.jpg", "Une promotion qui fait la fiert\xE9 du Congo"],
        ["assets/img/ceremonie-5.jpg", "Brazzaville \xB7 Pointe-Noire \u2014 rejoignez-nous !"]
      ];
    }
  });

  // public/js/pages/profil.js
  var profil_exports = {};
  __export(profil_exports, {
    render: () => render13
  });
  async function render13({ el, app: app2, query }) {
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
    render: () => render14
  });
  async function render14({ el }) {
    document.title = "Connexion \xB7 C-Tech MyAdmin";
    const demo = store.mode === "demo";
    el.innerHTML = `
  <div class="auth">
    <section class="auth-visual" aria-hidden="true">
      <div class="slides">${PHOTOS2.map((p, i2) => `<img src="${p}" alt="" class="${i2 === 0 ? "on" : ""}">`).join("")}</div>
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
        ${demo ? `
        <div class="divider">Comptes de d\xE9monstration \xB7 mot de passe <b>demo1234</b></div>
        <div class="demo-accounts">${DEMO.map((d) => `<button type="button" data-email="${d.email}"><b>${esc(d.label)}</b><span>${esc(d.sub)}</span></button>`).join("")}</div>
        <p class="tiny muted mt-2"><i class="fa-solid fa-circle-info"></i> Mode d\xE9mo : les donn\xE9es sont stock\xE9es dans ce navigateur. ${localStorage.getItem("ctech.forceDemo") === "1" ? '<button type="button" class="btn btn-sm btn-soft" id="back-prod">Revenir \xE0 la base Supabase</button>' : "Renseignez vos cl\xE9s Supabase pour passer en production."}</p>` : `<p class="tiny muted mt-2"><i class="fa-solid fa-lock"></i> Mot de passe oubli\xE9 ? Contactez votre administrateur de site.</p>`}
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
    el.querySelector("#back-prod")?.addEventListener("click", () => {
      localStorage.removeItem("ctech.forceDemo");
      location.reload();
    });
    const form = el.querySelector("#login");
    el.querySelector("#toggle-pw").onclick = (e) => {
      const pw = form.password;
      pw.type = pw.type === "password" ? "text" : "password";
      e.currentTarget.innerHTML = `<i class="fa-regular ${pw.type === "password" ? "fa-eye" : "fa-eye-slash"}"></i>`;
    };
    el.querySelectorAll("[data-email]").forEach((b) => b.onclick = () => {
      form.email.value = b.dataset.email;
      form.password.value = "demo1234";
      form.requestSubmit();
    });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const btn = form.querySelector("button[type=submit]");
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Connexion\u2026';
      try {
        const u = await store.signIn(form.email.value, form.password.value);
        clearInterval(timer);
        toast(`Bienvenue, ${u.nom_complet}`);
        const next = sessionStorage.getItem("ctech.next");
        sessionStorage.removeItem("ctech.next");
        el.innerHTML = "";
        location.hash = next && !next.includes("connexion") ? next : "#/tableau-de-bord";
        if (location.hash === (next || "#/tableau-de-bord")) window.dispatchEvent(new HashChangeEvent("hashchange"));
      } catch (err) {
        toast(err.message, "error", 5e3);
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Se connecter';
      }
    });
    return () => clearInterval(timer);
  }
  var PHOTOS2, DEMO;
  var init_login = __esm({
    "public/js/pages/login.js"() {
      init_store();
      init_ui();
      init_utils();
      PHOTOS2 = [1, 2, 3, 4, 5].map((i) => `assets/img/ceremonie-${i}.jpg`);
      DEMO = [
        { email: "dg@ctech.cg", label: "Super Admin", sub: "Directeur G\xE9n\xE9ral" },
        { email: "chef.och@ctech.cg", label: "Administrateur", sub: "Chef de centre OCH" },
        { email: "chef.pnr1@ctech.cg", label: "Administrateur", sub: "Superviseur PNR 1" },
        { email: "secretariat.och@ctech.cg", label: "Standard", sub: "Secr\xE9taire OCH" }
      ];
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
    if (key === "tv") {
      const mod = await PAGES.tv();
      app.cleanup = await mod.render({ el: root, app, params, query }) || null;
      document.querySelector(".app")?.remove();
      return;
    }
    if (!["parametres", "profil"].includes(key) && !can(key, "r")) {
      toast("Acc\xE8s non autoris\xE9 \xE0 ce module", "error");
      location.replace(firstAllowed());
      return;
    }
    if (!document.querySelector(".app")) await renderShell(root);
    highlightNav(key);
    const page = document.getElementById("page");
    page.innerHTML = '<div class="spinner" role="status" aria-label="Chargement"></div>';
    document.querySelector(".app").classList.remove("drawer-open");
    try {
      const mod = await PAGES[key]();
      const ctx = { el: page, app, params, query };
      app.cleanup = await mod.render(ctx) || null;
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
        return (end === -1 ? next : next.slice(0, end)).some((x) => can(x.perm, "r"));
      }
      return can(n.perm, "r");
    }).map((n) => n.section ? `<div class="nav-section">${n.section}</div>` : `<a href="${n.path}" data-route="${n.route}" title="${esc(n.label)}"><i class="fa-solid ${n.icon.split(" ").pop()}"></i><span>${esc(n.label)}</span></a>`).join("");
    const siteSelector = isSuper() ? `<select class="select hide-sm" id="site-filter" aria-label="Filtrer par site" style="width:auto;border-radius:999px;min-height:2.5rem;padding-top:.45rem;padding-bottom:.45rem">
        <option value="">Tous les sites (${app.sites.length})</option>
        ${["Brazzaville", "Pointe-Noire", ...new Set(app.sites.map((s) => s.ville))].filter((v, i, a) => a.indexOf(v) === i).map((v) => {
      const list = app.sites.filter((s) => s.ville === v);
      if (!list.length) return "";
      return `<optgroup label="${esc(v)}">${list.map((s) => `<option value="${s.id}" ${app.site === s.id ? "selected" : ""}>${esc(s.nom)}</option>`).join("")}</optgroup>`;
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
        <div class="sidebar-card"><b><i class="fa-solid fa-tv"></i> Mode affichage</b><p>Diffusez les chiffres cl\xE9s et les photos sur la Smart TV de l'accueil.</p>
          <a class="btn btn-sm" style="background:#fff;color:var(--primary)" href="#/tv">Lancer</a></div>
        ${store.mode === "demo" ? '<span class="badge tone-warning" title="Donn\xE9es stock\xE9es dans ce navigateur">Mode d\xE9mo</span>' : '<span class="badge tone-success">Connect\xE9 \xE0 Supabase</span>'}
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
          <button class="icon-btn hide-sm" data-action="tv" title="Mode Smart TV" aria-label="Mode Smart TV"><i class="fa-solid fa-tv"></i></button>
          <button class="icon-btn" data-action="theme" title="Th\xE8me clair / sombre" aria-label="Changer de th\xE8me"><i class="fa-solid fa-circle-half-stroke"></i></button>
          <button class="icon-btn" data-action="notifs" aria-label="Activit\xE9 r\xE9cente"><i class="fa-regular fa-bell"></i><span class="dot hidden" id="notif-dot"></span></button>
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
      if (act === "tv") location.hash = "#/tv";
      if (act === "logout") logout();
      if (act === "user") userMenu(a);
      if (act === "notifs") notifications(a);
      if (act === "quick") quickMenu(a);
    });
    root.querySelector(".sidebar").addEventListener("click", (e) => {
      if (e.target.closest('a[href^="#/"]')) appEl.classList.remove("drawer-open");
    });
    setupGlobalSearch(root.querySelector("#global-search"));
    checkNotifDot();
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
    <a href="#/tv"><i class="fa-solid fa-tv"></i> Mode Smart TV</a>
    <button data-m="install" class="${window.__deferredInstall ? "" : "hidden"}"><i class="fa-solid fa-download"></i> Installer l'application</button>
    <hr><button data-m="logout" style="color:var(--danger)"><i class="fa-solid fa-right-from-bracket"></i> D\xE9connexion</button>`).addEventListener("click", (e) => {
      const m = e.target.closest("[data-m]")?.dataset.m;
      if (m === "logout") logout();
      if (m === "install") promptInstall();
    });
  }
  function refreshUserChip() {
    const u = store.user;
    if (!u) return;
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
    let box;
    const run = debounce(async () => {
      const q = normalize(input.value);
      box?.remove();
      if (q.length < 2 || !can("inscriptions", "r")) return;
      const students = app.bySite(await store.all("students"));
      const hits = students.filter((s) => normalize(`${s.nom} ${s.prenom} ${s.matricule} ${s.telephone}`).includes(q)).slice(0, 8);
      box = dropdown(input, hits.length ? hits.map((s) => `<a href="#/inscription/${s.id}">${avatar(s.nom + " " + s.prenom, s.photo)}<span><b class="small">${esc(s.nom)} ${esc(s.prenom)}</b><small class="muted" style="display:block">${esc(s.matricule)} \xB7 ${esc(app.siteName(s.site_id))}</small></span></a>`).join("") : '<div class="small muted" style="padding:.75rem">Aucun r\xE9sultat</div>', { align: "left", width: input.offsetWidth + "px" });
    }, 200);
    input.addEventListener("input", run);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const first = box?.querySelector("a");
        if (first) {
          location.hash = first.getAttribute("href");
          input.value = "";
          box.remove();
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
      pill.innerHTML = '<i class="fa-solid fa-wifi"></i> Hors-ligne';
      document.body.appendChild(pill);
    }
  }
  function rerenderShell() {
    document.querySelector(".app")?.remove();
    route();
  }
  var PAGES, NAV, ROUTES, app;
  var init_app = __esm({
    "public/js/app.js"() {
      init_store();
      init_auth();
      init_utils();
      init_ui();
      init_avatars();
      PAGES = {
        dashboard: () => Promise.resolve().then(() => (init_dashboard(), dashboard_exports)),
        inscriptions: () => Promise.resolve().then(() => (init_inscriptions(), inscriptions_exports)),
        filieres: () => Promise.resolve().then(() => (init_filieres(), filieres_exports)),
        emploi_temps: () => Promise.resolve().then(() => (init_planning(), planning_exports)),
        evaluations: () => Promise.resolve().then(() => (init_evaluations(), evaluations_exports)),
        encaissements: () => Promise.resolve().then(() => (init_encaissements(), encaissements_exports)),
        decaissements: () => Promise.resolve().then(() => (init_decaissements(), decaissements_exports)),
        solde: () => Promise.resolve().then(() => (init_solde(), solde_exports)),
        utilisateurs: () => Promise.resolve().then(() => (init_utilisateurs(), utilisateurs_exports)),
        diplomes: () => Promise.resolve().then(() => (init_diplomes(), diplomes_exports)),
        parametres: () => Promise.resolve().then(() => (init_parametres(), parametres_exports)),
        tv: () => Promise.resolve().then(() => (init_tv(), tv_exports)),
        profil: () => Promise.resolve().then(() => (init_profil(), profil_exports)),
        login: () => Promise.resolve().then(() => (init_login(), login_exports))
      };
      NAV = [
        { section: "G\xE9n\xE9ral" },
        { route: "dashboard", path: "#/tableau-de-bord", icon: "fa-table-cells-large", label: "Tableau de bord", perm: "dashboard" },
        { route: "inscriptions", path: "#/inscription", icon: "fa-user-plus", label: "Inscription", perm: "inscriptions" },
        { section: "Scolarit\xE9" },
        { route: "filieres", path: "#/scolarite/filieres", icon: "fa-layer-group", label: "Secteurs & fili\xE8res", perm: "filieres" },
        { route: "emploi_temps", path: "#/scolarite/emploi-du-temps", icon: "fa-calendar-week", label: "Emploi du temps", perm: "emploi_temps" },
        { route: "evaluations", path: "#/scolarite/evaluations", icon: "fa-file-pen", label: "Devoirs, examens & expos\xE9s", perm: "evaluations" },
        { section: "Finances" },
        { route: "encaissements", path: "#/finances/encaissements", icon: "fa-arrow-down-to-line fa-circle-arrow-down", label: "Encaissements", perm: "encaissements" },
        { route: "decaissements", path: "#/finances/decaissements", icon: "fa-circle-arrow-up", label: "D\xE9caissements", perm: "decaissements" },
        { route: "solde", path: "#/finances/solde", icon: "fa-scale-balanced", label: "Solde", perm: "solde" },
        { section: "Administration" },
        { route: "utilisateurs", path: "#/utilisateurs", icon: "fa-users-gear", label: "Utilisateurs", perm: "utilisateurs" },
        { route: "diplomes", path: "#/diplomes", icon: "fa-graduation-cap", label: "Dipl\xF4mes", perm: "diplomes" },
        { route: "parametres", path: "#/parametres", icon: "fa-gear", label: "Param\xE8tres", perm: "parametres" }
      ];
      ROUTES = [
        ["#/tableau-de-bord", "dashboard"],
        ["#/inscription", "inscriptions"],
        ["#/scolarite/filieres", "filieres"],
        ["#/scolarite/emploi-du-temps", "emploi_temps"],
        ["#/scolarite/evaluations", "evaluations"],
        ["#/finances/encaissements", "encaissements"],
        ["#/finances/decaissements", "decaissements"],
        ["#/finances/solde", "solde"],
        ["#/utilisateurs", "utilisateurs"],
        ["#/diplomes", "diplomes"],
        ["#/parametres", "parametres"],
        ["#/tv", "tv"],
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
      addEventListener("online", onlineStatus);
      addEventListener("offline", onlineStatus);
      store.on((table) => {
        if (table === "activity") checkNotifDot();
      });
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
          <button class="btn btn-ghost" onclick="localStorage.setItem('ctech.forceDemo','1');location.reload()">Ouvrir le mode d\xE9mo</button>
        </div></div></div>`;
          return;
        }
        onlineStatus();
        route();
      })();
    }
  });
  init_app();
})();
