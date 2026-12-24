// Line icons for the header menu, keyed by SITE_CONFIG.navigation[].key; new keys use `link`.
const NAV_ICON_ATTRS = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"';
const NAV_ICONS = {
  menu: `<svg ${NAV_ICON_ATTRS}><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
  home: `<svg ${NAV_ICON_ATTRS}><path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5.5h4V20"/></svg>`,
  works: `<svg ${NAV_ICON_ATTRS}><rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V7"/><path d="M3 12.5h18"/><path d="M10.5 11.5v2h3v-2"/></svg>`,
  cv: `<svg ${NAV_ICON_ATTRS}><rect x="5" y="4.5" width="14" height="16.5" rx="2.5"/><rect x="9" y="2.75" width="6" height="3.5" rx="1"/><path d="M9 10.5h6M12 8.5v4M9 16h6"/></svg>`,
  link: `<svg ${NAV_ICON_ATTRS}><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>`,
};

// With a mouse (desktop), the CV is the PDF itself in a new tab; phones and tablets get the viewer, cv.html.
const opensCvPdf = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
function initCvLinks() {
  if (!opensCvPdf) return;
  document.querySelectorAll('a[href="cv.html"]').forEach(link => {
    link.href = SITE_CONFIG.cv;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.setAttribute("aria-label", `CV ${siteText('(새 탭)', '(opens in a new tab)')}`);
  });
}

// All pages use this header and menu; no duplicated navigation HTML.
function initSiteNavigation() {
  const mount = document.getElementById("site-navigation");
  if (!mount) return;
  const isHome = document.body.classList.contains("homepage");
  const isCv = document.body.classList.contains("cv-page");
  const activePage = isHome ? "home" : isCv ? "cv" : "works";
  const homeHref = isHome ? "#top" : "index.html#top";
  const logo = `
    <a id="header-home" class="header-home" href="${homeHref}" aria-label="${siteText('홈으로 이동', 'Go to home')}" title="${siteText('홈으로 이동', 'Go to home')}">
      <img src="assets/icons/logo.webp?v=20261223-raccoon" alt="" />
    </a>`;
  // The CV viewer has a back button and its title in place of the logo and the language button.
  const cvHeading = `
    <a id="cv-back" class="cv-back liquid-glass" href="index.html" aria-label="${siteText('뒤로 가기', 'Back')}">
      <svg ${NAV_ICON_ATTRS}><path d="M15 4.5 7.5 12l7.5 7.5"/></svg>
    </a>
    <h1 class="cv-title">CV</h1>`;
  const languagePicker = `
    <div class="language-picker">
      <button id="language-chip" class="language-chip" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="language-menu" aria-label="${siteText('언어 선택: 한국어', 'Language: English')}">
        <span class="chip-glass liquid-glass" aria-hidden="true"></span>
        <span class="chip-label">${siteText('KR', 'EN')}</span>
        <span class="language-chevron" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></span>
      </button>
      <div class="language-dropdown">
        <ul id="language-menu" class="language-menu liquid-glass" role="menu" aria-label="Language">
          <li role="none"><button type="button" role="menuitemradio" data-language="ko" lang="ko" tabindex="-1"><span class="language-code">KR</span><span class="language-name">한국어</span></button></li>
          <li role="none"><button type="button" role="menuitemradio" data-language="en" lang="en" tabindex="-1"><span class="language-code">EN</span><span class="language-name">English</span></button></li>
        </ul>
      </div>
    </div>`;
  mount.innerHTML = `
    <header class="site-header">
      <div class="header-inner">
        ${isCv ? cvHeading : logo}
        <div class="header-actions">
          ${isCv ? "" : languagePicker}
          <div class="nav-pill-slot">
            <div class="nav-pill">
              <span class="nav-pill-glass liquid-glass" aria-hidden="true"></span>
              <button id="menu-toggle" class="nav-pill-toggle" type="button" aria-label="${siteText('메뉴 열기', 'Open menu')}" aria-expanded="false" aria-controls="site-menu">
                ${NAV_ICONS.menu}
              </button>
              <nav id="site-menu" class="nav-pill-menu" aria-label="${siteText('주 메뉴', 'Main navigation')}" inert>
                <div class="nav-pill-links"></div>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </header>
    <div class="header-blur" aria-hidden="true">${"<i></i>".repeat(5)}</div>`;
  const menu = mount.querySelector(".nav-pill-links");
  SITE_CONFIG.navigation.forEach((item, index) => {
    const link = document.createElement("a");
    link.className = "nav-pill-link";
    link.href = item.href;
    link.style.setProperty("--item-index", index);
    link.innerHTML = `${NAV_ICONS[item.key] || NAV_ICONS.link}<span class="nav-pill-tip" aria-hidden="true"></span>`;
    link.querySelector(".nav-pill-tip").textContent = item.label;
    link.setAttribute("aria-label", item.label);
    if (item.key === activePage) link.setAttribute("aria-current", "page");
    menu.appendChild(link);
  });
  initLanguageButtons();
  if (!isCv) initLanguagePicker(mount.querySelector(".language-picker"));

  applyLiquidGlass(mount.querySelector(".nav-pill-glass"), { bezel: 20, shift: 24 });
  applyLiquidGlass(mount.querySelector(".cv-back"), { bezel: 20, shift: 24 });
  applyLiquidGlass(mount.querySelector(".chip-glass"), { bezel: 20, shift: 24 });
  applyLiquidGlass(mount.querySelector(".language-menu"), { bezel: 18, shift: 26 });

  const pill = mount.querySelector(".nav-pill");
  const toggle = mount.querySelector("#menu-toggle");
  const nav = mount.querySelector("#site-menu");
  function setMenuOpen(open, focusToggle = false) {
    pill.classList.toggle("is-open", open);
    nav.inert = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? siteText("메뉴 닫기", "Close menu") : siteText("메뉴 열기", "Open menu"));
    if (focusToggle) toggle.focus();
  }
  toggle.addEventListener("click", () => setMenuOpen(!pill.classList.contains("is-open")));
  mount.querySelector("#header-home")?.addEventListener("click", () => setMenuOpen(false));
  nav.addEventListener("click", event => { if (event.target.closest("a")) setMenuOpen(false); });
  document.addEventListener("click", event => {
    if (!pill.contains(event.target)) setMenuOpen(false);
  });
  pill.addEventListener("keydown", event => {
    if (event.key === "Escape" && pill.classList.contains("is-open")) {
      event.preventDefault();
      setMenuOpen(false, true);
    }
  });
  // Close when keyboard focus leaves the menu.
  pill.addEventListener("focusout", event => {
    if (event.relatedTarget && !pill.contains(event.relatedTarget)) setMenuOpen(false);
  });
}

// KR/EN dropdown: the chip opens a menu; outside click or Escape closes it, arrow keys move.
function initLanguagePicker(picker) {
  const chip = picker.querySelector(".language-chip");
  const items = [...picker.querySelectorAll("[role=menuitemradio]")];
  function setOpen(open, focusChip = false) {
    picker.classList.toggle("is-open", open);
    chip.setAttribute("aria-expanded", String(open));
    items.forEach(item => { item.tabIndex = open ? 0 : -1; });
    if (open) (items.find(item => item.getAttribute("aria-checked") === "true") || items[0]).focus();
    else if (focusChip) chip.focus();
  }
  chip.addEventListener("click", () => setOpen(!picker.classList.contains("is-open")));
  chip.addEventListener("keydown", event => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); setOpen(true); }
  });
  picker.addEventListener("keydown", event => {
    if (!picker.classList.contains("is-open")) return;
    if (event.key === "Escape") { event.preventDefault(); setOpen(false, true); return; }
    const index = items.indexOf(document.activeElement);
    if (index < 0) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      items[(index + step + items.length) % items.length].focus();
    } else if (event.key === "Tab") setOpen(false);
  });
  document.addEventListener("click", event => {
    if (!picker.contains(event.target)) setOpen(false);
  });
}

// Project detail pages: the header slides away while scrolling down and returns on scroll up.
// It stays visible near the top, while a header menu is open, and while it holds keyboard focus.
function initAutoHideHeader(header) {
  const revealZone = 120;   // always shown above this scroll position (px)
  const tolerance = 6;      // ignore tiny scroll jitter (px)
  let lastY = window.scrollY;
  let framePending = false;
  const menuOpen = () => header.querySelector(".nav-pill.is-open, .language-picker.is-open");
  function setHidden(hidden) { header.classList.toggle("is-hidden", hidden); }
  function update() {
    framePending = false;
    const y = Math.max(window.scrollY, 0);
    const delta = y - lastY;
    if (y <= revealZone || menuOpen() || header.contains(document.activeElement)) setHidden(false);
    else if (delta > tolerance) setHidden(true);
    else if (delta < -tolerance) setHidden(false);
    else return; // keep lastY until the movement passes the tolerance
    lastY = y;
  }
  window.addEventListener("scroll", () => {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(update);
  }, { passive: true });
  header.addEventListener("focusin", () => setHidden(false));
}

initSiteNavigation();
initCvLinks();
if (document.body.classList.contains("detail-page")) {
  const header = document.querySelector(".site-header");
  if (header) initAutoHideHeader(header);
}
