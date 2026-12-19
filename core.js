/* ============================================================
   Amer Karim Academy — shared runtime
   ============================================================ */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => Number(n || 0).toLocaleString("en-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  /* ---------- theme ---------- */
  const THEME_KEY = "ak-theme";
  function applyTheme(t) {
    document.documentElement.classList.toggle("dark", t === "dark");
    $$("[data-theme-ico]").forEach((i) => (i.style.display = i.dataset.themeIco === (t === "dark" ? "sun" : "moon") ? "" : "none"));
  }
  function initTheme() {
    let t = localStorage.getItem(THEME_KEY);
    if (!t) t = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    applyTheme(t);
    $$("[data-theme-toggle]").forEach((b) =>
      b.addEventListener("click", () => {
        const next = document.documentElement.classList.contains("dark") ? "light" : "dark";
        localStorage.setItem(THEME_KEY, next);
        applyTheme(next);
        click();
      })
    );
  }

  /* ---------- tiny UI sound (Web Audio, generated) ---------- */
  let actx = null;
  function click(freq) {
    try {
      if (!window.AudioContext && !window.webkitAudioContext) return;
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = "sine"; o.frequency.value = freq || 620;
      g.gain.setValueAtTime(0.0001, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.06, actx.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 0.14);
      o.connect(g).connect(actx.destination);
      o.start(); o.stop(actx.currentTime + 0.15);
    } catch (e) {}
  }

  /* ---------- toast ---------- */
  function toast(msg, kind) {
    let host = $(".toasts");
    if (!host) { host = document.createElement("div"); host.className = "toasts"; document.body.appendChild(host); }
    const t = document.createElement("div");
    t.className = "toast" + (kind ? " toast--" + kind : "");
    t.textContent = msg;
    host.appendChild(t);
    setTimeout(() => { t.style.opacity = "0"; t.style.transition = "opacity .3s"; setTimeout(() => t.remove(), 320); }, 3200);
  }

  /* ---------- reveal on scroll ---------- */
  function initReveal() {
    const items = $$(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) { items.forEach((i) => i.classList.add("is-in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    items.forEach((i) => io.observe(i));
  }

  /* ---------- supabase ---------- */
  let sb = null;
  function client() {
    if (!sb && window.supabase) sb = window.supabase.createClient(AK.SUPABASE_URL, AK.SUPABASE_KEY);
    return sb;
  }

  async function session() {
    try { const { data } = await client().auth.getSession(); return data.session || null; } catch (e) { return null; }
  }
  async function user() { const s = await session(); return s ? s.user : null; }

  async function profile() {
    const u = await user(); if (!u) return null;
    const { data } = await client().from("ac_profiles").select("*").eq("id", u.id).maybeSingle();
    return data || { id: u.id, email: u.email, full_name: "" };
  }

  async function isAdmin() {
    const u = await user(); if (!u) return false;
    const { data, error } = await client().rpc("ac_is_admin");
    return !error && data === true;
  }


  /* ---------- light client cache (keeps page loads off the database) ---------- */
  async function cached(key, ttlMs, fetcher) {
    try {
      const raw = localStorage.getItem("ak-c:" + key);
      if (raw) { const o = JSON.parse(raw); if (o && Date.now() - o.t < ttlMs) return o.v; }
    } catch (e) {}
    const v = await fetcher();
    try { localStorage.setItem("ak:c:" + key, JSON.stringify({ t: Date.now(), v })); } catch (e) {}
    return v;
  }

  /* settings (cached for the page) */
  let settingsCache = null;
  async function settings() {
    if (settingsCache) return settingsCache;
    settingsCache = await cached("settings", 10 * 60 * 1000, async () => {
      const { data } = await client().from("ac_settings").select("key,value");
      const o = {};
      (data || []).forEach((r) => (o[r.key] = r.value));
      return o;
    });
    return settingsCache;
  }

  /* ---------- header state ---------- */
  async function paintHeader() {
    const s = await session();
    const u = s ? s.user : null;
    $$("[data-auth='out']").forEach((e) => (e.style.display = u ? "none" : ""));
    $$("[data-auth='in']").forEach((e) => (e.style.display = u ? "" : "none"));
    const nameEls = $$("[data-user-name]");
    if (u && nameEls.length) {
      const p = await profile();
      nameEls.forEach((e) => (e.textContent = (p && p.full_name) || (u.email || "").split("@")[0]));
    }
    const adminLinks = $$("[data-admin-link]");
    if (adminLinks.length) {
      const ok = u ? await isAdmin() : false;
      adminLinks.forEach((e) => (e.style.display = ok ? "" : "none"));
    }
    const links = $$("[data-logout]");
    links.forEach((a) => a.addEventListener("click", async (ev) => { ev.preventDefault(); await client().auth.signOut(); location.href = "index.html"; }));
    return u;
  }

  async function requireAuth(next) {
    const u = await user();
    if (!u) {
      const back = encodeURIComponent(location.pathname.split("/").pop() + location.search + location.hash);
      location.href = "login.html?next=" + back;
      return null;
    }
    return u;
  }

  /* ---------- nav drawer ---------- */
  function initNav() {
    const burger = $(".burger"), drawer = $(".drawer");
    if (burger && drawer) {
      burger.addEventListener("click", () => { drawer.classList.add("is-open"); click(); });
      drawer.addEventListener("click", (e) => { if (e.target === drawer || e.target.closest("[data-close]")) drawer.classList.remove("is-open"); });
    }
    const h = $(".header");
    if (h) window.addEventListener("scroll", () => h.classList.toggle("is-stuck", window.scrollY > 8), { passive: true });
    const page = location.pathname.split("/").pop() || "index.html";
    $$(".nav a, .drawer__panel a").forEach((a) => {
      const href = (a.getAttribute("href") || "").split("?")[0];
      if (href && href === page) a.classList.add("is-active");
    });
  }

  /* ---------- course visuals ---------- */
  const COVERS = {
    physics: ["#7c3aed", "#8b5cf6"],
    math: ["#ea580c", "#f97316"],
    chem: ["#0d9488", "#10b981"],
    english: ["#1d4ed8", "#6366f1"],
    default: ["#334155", "#64748b"],
  };
  function coverStyle(key) {
    const c = COVERS[key] || COVERS.default;
    return "background:linear-gradient(135deg," + c[0] + "," + c[1] + ")";
  }
  const ICONS = {
    physics: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="2.6"/><ellipse cx="12" cy="12" rx="10" ry="4.4"/><ellipse cx="12" cy="12" rx="10" ry="4.4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.4" transform="rotate(120 12 12)"/></svg>',
    math: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6h7M4 18h7M7.5 6v12M15 9l5 6M20 9l-5 6"/></svg>',
    chem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 3h6M10 3v6.2L5.6 17a2.4 2.4 0 0 0 2.1 3.5h8.6A2.4 2.4 0 0 0 18.4 17L14 9.2V3"/><path d="M7.5 14h9"/></svg>',
    english: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12.5h5"/></svg>',
    default: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/></svg>',
  };
  const icon = (k) => ICONS[k] || ICONS.default;
  const GRADE_LABEL = { first: "الصف الأول الثانوي", second: "الصف الثاني الثانوي", third: "الصف الثالث الثانوي" };

  /* ---------- misc ---------- */
  function qs(name) { return new URLSearchParams(location.search).get(name); }
  function fmtDate(iso) {
    if (!iso) return "—";
    try { return new Date(iso).toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return iso; }
  }
  function ytId(url) {
    if (!url) return null;
    const m = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
    return m ? m[1] : null;
  }

  window.AK = Object.assign(window.AK || {}, {
    $, $$, esc, money, click, toast, initTheme, initReveal, initNav, client, session, user, profile, isAdmin,
    settings, cached, paintHeader, requireAuth, coverStyle, icon, GRADE_LABEL, qs, fmtDate, ytId,
  });

  document.addEventListener("DOMContentLoaded", () => {
    initTheme(); initNav(); initReveal(); paintHeader();
    $$(".btn, .icon-btn, .acc__head, .lesson, .tab").forEach((b) => b.addEventListener("click", () => click()));
  });
})();
