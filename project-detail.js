// Render a single project. Media, Markdown, and navigation live in separate files.
const titleEl = document.getElementById("project-detail-title");
const subtitleEl = document.getElementById("project-detail-subtitle");
const metaEl = document.getElementById("project-detail-meta");
const actionsEl = document.getElementById("project-detail-actions");
const heroEl = document.getElementById("project-detail-hero");
const summaryEl = document.getElementById("project-detail-summary");
const contentEl = document.getElementById("project-detail-content");
const sectionEl = document.querySelector(".project-detail-section");

// Wait for the first gallery image (at most `limit` ms) so the page fades in whole, not piece by piece.
function whenImageReady(image, limit = 1200) {
  if (!image) return Promise.resolve();
  const loaded = image.complete ? Promise.resolve() : new Promise(resolve => {
    image.addEventListener("load", resolve, { once: true });
    image.addEventListener("error", resolve, { once: true });
  });
  const decoded = loaded.then(() => image.decode?.()).catch(() => {});
  return Promise.race([decoded, new Promise(resolve => setTimeout(resolve, limit))]);
}

function revealPage() {
  sectionEl.classList.add("is-ready");
}

function fadeInBodyImages() {
  contentEl.parentElement.querySelectorAll(".project-md-img").forEach(image => {
    const show = () => image.classList.add("is-loaded");
    if (image.complete) show();
    else {
      image.addEventListener("load", show, { once: true });
      image.addEventListener("error", show, { once: true });
    }
  });
}

// "2025 | Organization" line under the subtitle, like an article's date and author.
function renderProjectMeta(project) {
  const parts = [projectPeriod(project), projectOrganization(project) || project.author].filter(Boolean);
  metaEl.replaceChildren();
  parts.forEach((text, index) => {
    if (index) {
      const divider = document.createElement("span");
      divider.className = "project-detail-meta-divider";
      divider.setAttribute("aria-hidden", "true");
      metaEl.appendChild(divider);
    }
    const item = document.createElement("span");
    item.textContent = text;
    metaEl.appendChild(item);
  });
  metaEl.hidden = parts.length === 0;
}

function renderProjectActions(links) {
  const seen = new Set();
  actionsEl.replaceChildren();
  links.forEach(({ label, url }) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    const link = document.createElement("a");
    link.className = "project-detail-action";
    link.href = url;
    link.target = "_blank";
    link.rel = "noreferrer";
    const normalized = label.charAt(0).toUpperCase() + label.slice(1).toLowerCase();
    link.textContent = localizedSectionTitle(normalized);
    actionsEl.appendChild(link);
  });
}

function renderProjectSections(project) {
  contentEl.replaceChildren();
  const overview = [];
  const media = [];
  project.sections.forEach(section => {
    if (section.key === "show") return;
    if (section.key === "overview") { overview.push(...section.lines); return; }
    if (section.key === "media") { media.push(...section.lines); return; }
    if (!section.lines.some(line => line.trim())) return;
    const row = document.createElement("section");
    row.className = "project-detail-row";
    const heading = document.createElement("h2");
    heading.className = "project-detail-row-label";
    // `## Background | Headline` puts a small label above a large headline; `\n` breaks the line and
    // `**words**` are shown in the accent color.
    const [label, headline] = section.title.split(" | ").map(part => part.trim());
    if (headline) {
      const eyebrow = document.createElement("p");
      eyebrow.className = "project-detail-row-eyebrow";
      eyebrow.textContent = localizedSectionTitle(label);
      row.appendChild(eyebrow);
      heading.classList.add("is-headline");
      heading.innerHTML = parseInlineMarkdown(headline, project.contentPath).replace(/\s*\\n\s*/g, "\n");
    } else heading.textContent = localizedSectionTitle(section.title);
    const body = document.createElement("div");
    body.className = "project-detail-row-body";
    body.innerHTML = markdownLinesToHtml(section.lines, project.contentPath);
    row.append(heading, body);
    contentEl.appendChild(row);
  });
  const introduction = markdownLinesToHtml([...overview, "", ...media], project.contentPath);
  summaryEl.hidden = !introduction;
  summaryEl.innerHTML = introduction
    ? `<h2>${siteText("프로젝트 소개", "Project overview")}</h2>${introduction}` : "";
}

// Tabbed performance charts from ```perf blocks (see renderPerfBlock in markdown.js).
// Bars grow in when a panel is first scrolled into view and each time its tab is chosen.
function initPerfCharts() {
  const grow = panel => {
    panel.classList.remove("is-shown");
    void panel.offsetWidth;   // restart the transition
    panel.classList.add("is-shown");
  };
  const observer = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.querySelectorAll(".perf-panel:not([hidden])").forEach(grow);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.3 }) : null;

  document.querySelectorAll(".perf-chart").forEach(chart => {
    const tabs = [...chart.querySelectorAll(".perf-tab")];
    const select = (tab, focus = false) => {
      tabs.forEach(other => {
        const on = other === tab;
        other.setAttribute("aria-selected", on);
        other.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(other.getAttribute("aria-controls"));
        panel.hidden = !on;
        if (on) grow(panel);
      });
      if (focus) tab.focus();
      tab.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", event => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        if (step) select(tabs[(index + step + tabs.length) % tabs.length], true);
        else if (event.key === "Home") select(tabs[0], true);
        else if (event.key === "End") select(tabs[tabs.length - 1], true);
        else return;
        event.preventDefault();
      });
    });
    if (observer) observer.observe(chart);
    else chart.querySelectorAll(".perf-panel").forEach(panel => panel.classList.add("is-shown"));
  });
}

// Figure + pill toggle blocks (```showcase, see renderShowcaseBlock in markdown.js). The dark pill
// slides to the chosen button and the figure and text cross-fade.
function initShowcases() {
  document.querySelectorAll(".showcase").forEach(showcase => {
    const toggle = showcase.querySelector(".showcase-toggle");
    const indicator = toggle.querySelector(".showcase-indicator");
    const tabs = [...toggle.querySelectorAll(".showcase-tab")];
    let current = tabs[0];
    const place = () => {
      indicator.style.width = `${current.offsetWidth}px`;
      indicator.style.transform = `translateX(${current.offsetLeft}px)`;
    };
    const select = (tab, focus = false) => {
      current = tab;
      tabs.forEach(other => {
        const on = other === tab;
        other.setAttribute("aria-selected", on);
        other.tabIndex = on ? 0 : -1;
        other.getAttribute("aria-controls").split(" ").forEach(id => {
          document.getElementById(id).setAttribute("aria-hidden", on ? "false" : "true");
        });
      });
      place();
      if (focus) tab.focus();
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", event => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        select(tabs[(index + step + tabs.length) % tabs.length], true);
      });
    });
    place();
    if ("ResizeObserver" in window) new ResizeObserver(place).observe(toggle);
    document.fonts?.ready.then(place);
    requestAnimationFrame(() => requestAnimationFrame(() => toggle.classList.add("is-animated")));
  });
}

// Sideways card rows (```carousel, see renderCarouselBlock in markdown.js): ‹ › buttons move one card,
// clips play only while their card is mostly on screen, and the round button pauses or resumes a clip.
function initMediaCarousels() {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".media-carousel").forEach(carousel => {
    const track = carousel.querySelector(".media-carousel-track");
    const prev = carousel.querySelector(".is-prev");
    const next = carousel.querySelector(".is-next");
    const step = () => {
      const card = track.querySelector(".media-card");
      return card ? card.offsetWidth + parseFloat(getComputedStyle(track).columnGap || 0) : track.clientWidth;
    };
    const update = () => {
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 4;
    };
    prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();

    carousel.querySelectorAll(".media-card.is-video").forEach(card => {
      const video = card.querySelector("video");
      const button = card.querySelector(".media-card-play");
      let userPaused = reduceMotion;
      let onScreen = false;
      const sync = () => {
        const playing = !video.paused;
        card.classList.toggle("is-playing", playing);
        button.setAttribute("aria-label", playing ? button.dataset.labelPause : button.dataset.labelPlay);
      };
      const want = () => {
        if (onScreen && !userPaused) video.play().catch(() => {});
        else video.pause();
      };
      video.addEventListener("play", sync);
      video.addEventListener("pause", sync);
      button.addEventListener("click", () => { userPaused = !video.paused; if (!userPaused) onScreen = true; userPaused ? video.pause() : video.play().catch(() => {}); });
      new IntersectionObserver(([entry]) => { onScreen = entry.intersectionRatio >= 0.5; want(); }, { threshold: [0, 0.5] }).observe(card);
      sync();
    });
  });
}

// Before/after sliders from `compare:` lines. Pointer or touch drags the divider (vertical page
// scrolling still works), arrow keys move it, and a short nudge hints at it the first time it is seen.
function initCompareSliders() {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".perf-compare").forEach(compare => {
    const handle = compare.querySelector(".perf-compare-handle");
    const afterTag = compare.querySelector(".perf-compare-tag.is-after");
    const beforeTag = compare.querySelector(".perf-compare-tag.is-before");
    let pos = 8, touched = false;
    const set = value => {
      pos = Math.max(0, Math.min(100, value));
      compare.style.setProperty("--pos", `${pos}%`);
      handle.setAttribute("aria-valuenow", Math.round(pos));
      afterTag.classList.toggle("is-hidden", pos < 22);
      beforeTag.classList.toggle("is-hidden", pos > 78);
    };
    const fromPointer = event => {
      const box = compare.getBoundingClientRect();
      set(((event.clientX - box.left) / box.width) * 100);
    };
    compare.addEventListener("pointerdown", event => {
      if (event.button !== 0) return;
      touched = true;
      compare.setPointerCapture(event.pointerId);
      compare.classList.add("is-dragging");
      fromPointer(event);
    });
    compare.addEventListener("pointermove", event => {
      if (compare.hasPointerCapture(event.pointerId)) fromPointer(event);
    });
    const release = () => compare.classList.remove("is-dragging");
    compare.addEventListener("pointerup", release);
    compare.addEventListener("pointercancel", release);
    handle.addEventListener("keydown", event => {
      const step = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 25, PageDown: -25 }[event.key];
      if (step) set(pos + step);
      else if (event.key === "Home") set(0);
      else if (event.key === "End") set(100);
      else return;
      touched = true;
      event.preventDefault();
    });
    set(pos);

    if (reduceMotion || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      const start = performance.now();
      const nudge = now => {
        if (touched) return;
        const t = Math.min(1, (now - start) / 1400);
        set(8 + Math.sin(t * Math.PI) * 30);
        if (t < 1) requestAnimationFrame(nudge);
      };
      setTimeout(() => requestAnimationFrame(nudge), 300);
    }, { threshold: 0.6 });
    observer.observe(compare);
  });
}

// `## Show` holds gallery images, or one thing shown in their place: an <iframe> (a video or an
// assets/demos animation) or `scene: goget`, the scroll animation in goget-scene.js.
function renderHero(project) {
  const showLines = project.sections.filter(section => section.key === "show").flatMap(section => section.lines);
  const hasScene = showLines.some(line => /^scene:\s*goget$/.test(line.trim()));
  heroEl.classList.toggle("is-goget", hasScene);
  if (hasScene) {
    buildHeroSlider(heroEl, [], project.title);   // clears any slider controls
    heroEl.classList.add("is-embed");
    buildGogetScene(heroEl, sectionEl.querySelector(".project-detail-header"));
    return;
  }
  const hasEmbed = showLines.some(line => line.trim().startsWith("<iframe"));
  heroEl.classList.toggle("is-embed", hasEmbed);
  if (!hasEmbed) {
    buildHeroSlider(heroEl, project.images, project.title);
    return;
  }
  buildHeroSlider(heroEl, [], project.title);   // clears any slider controls
  heroEl.parentElement.hidden = false;
  heroEl.innerHTML = markdownLinesToHtml(showLines.filter(line => !parseImageSourceFromLine(line)), project.contentPath);
}

async function loadProject() {
  try {
    const slug = new URLSearchParams(location.search).get("slug");
    const registry = await loadProjectRegistry();
    const entry = registry.find(project => project.slug === slug);
    if (!entry) throw new Error(`Unknown project: ${slug}`);
    const project = await loadProjectContent(entry);
    titleEl.textContent = project.title;
    subtitleEl.textContent = project.subtitle;
    subtitleEl.hidden = !project.subtitle;
    document.title = `${project.title} | Dongwoo Kang`;
    renderProjectMeta(project);
    renderProjectActions(project.links);
    renderProjectSections(project);
    renderHero(project);
    fadeInBodyImages();
    initCodeBlocks();
    initPerfCharts();
    initCompareSliders();
    initShowcases();
    initMediaCarousels();
    initMath();
    initGogetDemo();   // after initMath, which would read its dollar amounts as formulas
    initProjectToc();
    await whenImageReady(heroEl.querySelector("img"));
    revealPage();
  } catch (error) {
    console.error(error);
    titleEl.textContent = siteText("프로젝트를 찾을 수 없습니다", "Project not found");
    document.title = titleEl.textContent;
    sectionEl.prepend(titleEl.parentElement);   // a scene may have moved the title into the gallery
    heroEl.parentElement.hidden = true;
    summaryEl.hidden = false;
    summaryEl.textContent = siteText("프로젝트를 불러오지 못했습니다. 프로젝트 목록에서 다시 선택해 주세요.", "Unable to load this project. Please select it again from the project list.");
    revealPage();
  }
}

loadProject();
