/* Shared header / footer chrome for every page */
(function () {
  const AK = window.AK;
  const LOGO =
    '<svg viewBox="0 0 124 90" aria-hidden="true"><path fill="#FA6400" d="M56,0 L73,0 L73,89 L56,89 Z M0,89 L55,0 L73,0 L18,89 Z M20.393,56 L56,56 L56,65 L14.831,65 Z M73,24 L97.398,0 L124,0 L73,46 Z M73,46 L124,89 L97.907,89 L73,68 Z"/></svg>';

  const NAV = [
    ["index.html", "الرئيسية"],
    ["courses.html", "الكورسات"],
    ["courses.html?grade=first", "الصف الأول"],
    ["courses.html?grade=second", "الصف الثاني"],
    ["courses.html?grade=third", "الصف الثالث"],
  ];

  function header() {
    return `
<header class="header">
  <div class="wrap header__in">
    <a class="brand" href="index.html" aria-label="Amer Karim">
      <span class="brand__mark">${LOGO}</span>
      <span class="brand__txt"><span class="brand__en">Amer Karim</span><span class="brand__ar">عامر كريم</span></span>
    </a>
    <nav class="nav">${NAV.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}</nav>
    <div class="header__act">
      <button class="icon-btn" data-theme-toggle aria-label="تبديل الوضع الليلي">
        <svg data-theme-ico="moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.6 6.6 0 0 0 9.8 9.8Z"/></svg>
        <svg data-theme-ico="sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>
      </button>
      <a class="btn btn--sm btn--ghost" data-auth="out" href="login.html">سجل دخولك</a>
      <a class="btn btn--sm btn--purple" data-auth="out" href="register.html">انشئ حسابك</a>
      <a class="btn btn--sm btn--soft btn--login" data-auth="in" style="display:none" href="account.html">حسابي</a>
      <a class="btn btn--sm btn--ghost" data-auth="in" data-admin-link style="display:none" href="admin.html">الإدارة</a>
      <button class="icon-btn burger" aria-label="القائمة">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
      </button>
    </div>
  </div>
</header>
<div class="drawer"><div class="drawer__panel">
  <a class="brand" href="index.html"><span class="brand__mark">${LOGO}</span><span class="brand__txt"><span class="brand__en">Amer Karim</span><span class="brand__ar">عامر كريم</span></span></a>
  ${NAV.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}
  <a href="account.html">حسابي</a>
  <a href="admin.html" data-admin-link style="display:none">لوحة الإدارة</a>
  <a href="login.html" data-auth="out">تسجيل الدخول</a>
  <a href="register.html" data-auth="out">إنشاء حساب</a>
  <a href="#" data-logout data-auth="in" style="display:none">تسجيل الخروج</a>
</div></div>`;
  }

  function footer(s) {
    const phone = (s && s.support_phone) || "201104310412";
    const email = (s && s.support_email) || "";
    return `
<footer class="footer">
  <div class="wrap">
    <div class="footer__grid">
      <div>
        <a class="brand" href="index.html"><span class="brand__mark">${LOGO}</span><span class="brand__txt"><span class="brand__en">Amer Karim</span><span class="brand__ar">عامر كريم</span></span></a>
        <p style="margin-top:.9rem;font-size:.85rem;color:#94a3b8">${AK.esc((s && s.site_tagline) || "أساسك القوي هو مفتاح تفوقك")}</p>
      </div>
      <div><h4>المنصة</h4><a href="index.html">الرئيسية</a><a href="courses.html">كل الكورسات</a><a href="account.html">حسابي</a></div>
      <div><h4>الصفوف</h4><a href="courses.html?grade=first">الصف الأول الثانوي</a><a href="courses.html?grade=second">الصف الثاني الثانوي</a><a href="courses.html?grade=third">الصف الثالث الثانوي</a></div>
      <div><h4>تواصل معنا</h4>
        <a href="https://wa.me/${AK.esc(phone)}" target="_blank" rel="noopener">واتساب: ${AK.esc(phone)}</a>
        <a href="tel:+${AK.esc(phone)}">اتصال مباشر</a>
        ${email ? `<a href="mailto:${AK.esc(email)}">${AK.esc(email)}</a>` : ""}
      </div>
    </div>
    <div class="footer__bottom">
      <span>كل الحقوق محفوظة © ${new Date().getFullYear()} Amer Karim</span>
      <span>صُنعت بعناية لطلاب الثانوية</span>
    </div>
  </div>
</footer>
<a class="wa-float" href="https://wa.me/${AK.esc(phone)}" target="_blank" rel="noopener" aria-label="تواصل عبر واتساب">
  <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.2-1.7-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.7 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6.1-.1.3-.4.5-.6.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.2-.7-1.6-.9-2.2-.2-.5-.4-.5-.6-.5h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 1.9 3 4.7 4.1 2.3.9 2.8.8 3.3.7.5-.1 1.6-.7 1.9-1.3.2-.7.2-1.2.2-1.3-.1-.2-.3-.2-.6-.4Z"/><path d="M12 2a10 10 0 0 0-8.5 15.2L2 22l4.9-1.4A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Z"/></svg>
</a>`;
  }

  async function mount() {
    const host = document.getElementById("chrome");
    if (!host) return;
    let s = {};
    try { s = await AK.settings(); } catch (e) {}
    host.insertAdjacentHTML("afterbegin", header());
    document.body.insertAdjacentHTML("beforeend", footer(s));
    AK.initTheme(); AK.initNav();
    // re-run header painting now that the chrome exists
    await AK.paintHeader();
    document.querySelectorAll("[data-logout]").forEach((a) =>
      a.addEventListener("click", async (ev) => { ev.preventDefault(); await AK.client().auth.signOut(); location.href = "index.html"; })
    );
    document.querySelectorAll(".btn, .icon-btn").forEach((b) => b.addEventListener("click", () => AK.click()));
  }
  AK.mountChrome = mount;
  document.addEventListener("DOMContentLoaded", mount);
})();
