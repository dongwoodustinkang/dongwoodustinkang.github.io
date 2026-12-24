// GoGet project: a scroll-driven scene shown in place of the gallery (`scene: goget` under `## Show`).
// Scrolling grows the search bar under the title, then settles it into the GoGet app window.
// Reduced motion and very short screens get the finished window instead, without pinning.
function buildGogetScene(heroEl, headerEl) {
  const t = siteText;
  const icon = path => `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`;
  const cards = [
    t("지난 주에 동우님이 공유해 준 PRD 문서 찾아줘", "Find the PRD Dongwoo shared last week"),
    t("킥오프 미팅 때 사용했던 프레젠테이션 자료 찾아줘", "Find the slides from the kickoff meeting"),
    t("컴패노이드랩스에서 보낸 이메일만 찾아줘", "Show only emails from Companoid Labs"),
    t("‘시장 조사 보고서’ 초안 파일을 PDF 형식으로 보여줘", "Show the market research draft as a PDF")
  ];
  const gallery = heroEl.parentElement;
  const section = gallery.parentElement;
  gallery.hidden = false;
  heroEl.innerHTML = `
    <div class="goget-stage">
      <div class="goget-glow" aria-hidden="true"></div>
      <div class="goget-mesh" aria-hidden="true"></div>
      <div class="goget-fade" aria-hidden="true"></div>
      <div class="goget-final">
        <div class="goget-copy">
          <p class="goget-title">${t("생각나는 대로, 대화방식으로 자료 요청하기", "Ask for files the way you remember them")}</p>
          <p class="goget-desc">${t("날짜, 팀원, 파일 유형 등 사용자가 기억하는 문맥을 바탕으로 검색이 가능하여, 복잡한 필터링 작업의 번거로움을 줄였습니다.<br> 업무 패턴에 맞춰 필요한 파일을 미리 예상하여 제시합니다.", "Search by the context you remember, such as dates, teammates, or file types, without complex filters.<br> GoGet also anticipates the files you need from how you work.")}</p>
        </div>
        <div class="goget-window" role="img" aria-label="${t("GoGet 검색 에이전트 화면: 대화형 검색창과 추천 질문 네 개", "GoGet search agent: a conversational search bar with four suggested requests")}">
          <div class="goget-side">
            <b><i>✦</i>GoGet</b>
            <span>${icon("M8 1.5 14 7v7.5H9.8V10H6.2v4.5H2V7z")}${t("홈", "Home")}</span>
            <span>${icon("M3 1.5h7l3 3v10H3zM5 6v1.2h6V6zm0 2.6v1.2h6V8.6zm0 2.6v1.2h4v-1.2z")}${t("완벽 요약", "Summary")}</span>
            <span>${icon("M4 1.5h8v13l-4-3-4 3z")}${t("저장", "Saved")}</span>
          </div>
          <div class="goget-main">
            <div class="goget-top"><span>${t("북극팀 검색 에이전트", "Team search agent")}</span><small>${t("기록", "History")}</small></div>
            <p class="goget-hello"><span>${t("안녕하세요. 민지님,", "Hello Minji,")}</span><br>${t("어떤 자료를 찾을까요?", "what are you looking for?")}</p>
            <div class="goget-slot"></div>
            <div class="goget-cards">${cards.map(card => `<span>${card}</span>`).join("")}</div>
          </div>
        </div>
      </div>
      <div class="goget-bar" aria-hidden="true">
        <span class="goget-chip"><span>${t("도구 전체", "All tools")}<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4"><path d="m3 4.5 3 3 3-3"/></svg></span></span>
        <span class="goget-hint">${t("예) 지난주에 하은님과 기획 미팅했던 자료 찾아줘", "e.g. Find the files from last week’s planning meeting")}</span>
        <span class="goget-go"><span>Go</span></span>
      </div>
    </div>`;

  const find = name => heroEl.querySelector(`.goget-${name}`);
  const [stage, glow, mesh, fade, copy, win, hello, slot, bar] =
    ["stage", "glow", "mesh", "fade", "copy", "window", "hello", "slot", "bar"].map(find);
  const chip = find("chip"), chipText = chip.firstElementChild, hint = find("hint"), goText = find("go").firstElementChild;
  const cardEls = [...find("cards").children];
  const staticQuery = matchMedia("(prefers-reduced-motion: reduce), (max-height: 559px)");

  const clamp = value => Math.min(1, Math.max(0, value));
  const mix = (a, b, k) => a + (b - a) * k;
  // Eased 0→1 while the scroll progress moves from `from` to `to`.
  const phase = (p, from, to) => { const k = clamp((p - from) / (to - from)); return k * k * (3 - 2 * k); };
  const reveal = (el, k, rise = 16) => {
    el.style.opacity = k;
    el.style.transform = k === 1 ? "" : `translateY(${(1 - k) * rise}px)`;
  };

  let isStatic, small, big, final, shown = 0, frame = 0;

  // Position inside the stage, ignoring transforms (the window is scaled while it appears).
  function stageOffset(el) {
    let x = 0, y = 0;
    for (let node = el; node && node !== stage; node = node.offsetParent) {
      x += node.offsetLeft + (node === el ? 0 : node.clientLeft);
      y += node.offsetTop + (node === el ? 0 : node.clientTop);
    }
    return { x, y };
  }

  function layout() {
    isStatic = staticQuery.matches;
    gallery.classList.toggle("is-scene", !isStatic);
    heroEl.classList.toggle("is-static", isStatic);
    // The title is pinned together with the bar; moving it only when needed keeps keyboard focus.
    if (isStatic && stage.contains(headerEl)) section.prepend(headerEl);
    else if (!isStatic && !stage.contains(headerEl)) stage.appendChild(headerEl);

    const width = stage.clientWidth;
    const phone = width <= 700;
    const height = isStatic ? Infinity : stage.clientHeight;
    stage.classList.toggle("is-phone", phone);
    const winWidth = phone ? width - 32 : Math.min(1080, width * 0.8, Math.max(480, (height - 270) * 1.875));
    win.style.width = `${winWidth}px`;
    win.style.fontSize = `${winWidth / (phone ? 36 : 90)}px`;

    const at = stageOffset(slot);
    final = { x: at.x + slot.offsetWidth / 2, y: at.y + slot.offsetHeight / 2, w: slot.offsetWidth, h: slot.offsetHeight };
    if (!isStatic) {
      const below = headerEl.offsetTop + headerEl.offsetHeight;
      const pose = (share, centre) => {
        const w = Math.min(width * share, 1240), h = w / 8.4;
        const y = Math.min(Math.max(height * centre, below + 48 + h / 2), height - h / 2 - 24);
        return { x: width / 2, y, w, h };
      };
      small = pose(phone ? 0.62 : 0.43, 0.505);
      big = pose(phone ? 0.9 : 0.68, 0.52);
    }
    shown = target();
    draw(shown);
  }

  function target() {
    if (isStatic) return 1;
    const distance = heroEl.offsetHeight - stage.offsetHeight;
    return distance > 0 ? clamp(-heroEl.getBoundingClientRect().top / distance) : 0;
  }

  function draw(p) {
    const grow = phase(p, 0, 0.32), leave = phase(p, 0.34, 0.48), settle = phase(p, 0.42, 0.68);
    const pose = {};
    for (const key of ["x", "y", "w", "h"]) {
      pose[key] = isStatic ? final[key] : mix(mix(small[key], big[key], grow), final[key], settle);
    }
    bar.style.width = `${pose.w}px`;
    bar.style.fontSize = `${pose.h / 4}px`;
    bar.style.transform = `translate(${pose.x - pose.w / 2}px, ${pose.y - pose.h / 2}px)`;
    goText.style.opacity = phase(p, 0.1, 0.26);
    chipText.style.opacity = hint.style.opacity = phase(p, 0.36, 0.5);
    chip.style.backgroundColor = `rgb(${mix(217, 245, settle)} ${mix(217, 245, settle)} ${mix(217, 245, settle)})`;

    if (!isStatic) {
      headerEl.style.opacity = 1 - leave;
      headerEl.style.transform = leave ? `translateY(${-60 * leave}px)` : "";
      headerEl.style.visibility = leave === 1 ? "hidden" : "";
    } else headerEl.style.opacity = headerEl.style.transform = headerEl.style.visibility = "";

    glow.style.transform = `scaleY(${mix(1, 2.4, phase(p, 0.3, 0.55))})`;
    mesh.style.opacity = phase(p, 0.3, 0.6);
    fade.style.opacity = isStatic ? 0 : phase(p, 0.86, 1);
    reveal(copy, phase(p, 0.52, 0.66), 24);
    const open = phase(p, 0.46, 0.66);
    win.style.opacity = open;
    win.style.transform = open === 1 ? "" : `scale(${mix(1.12, 1, open)})`;
    reveal(hello, phase(p, 0.64, 0.74));
    cardEls.forEach((card, i) => reveal(card, phase(p, 0.7 + i * 0.03, 0.8 + i * 0.03)));
  }

  // Ease toward the scroll position so stepped mouse wheels still look smooth.
  function tick() {
    const goal = target();
    shown += (goal - shown) * 0.2;
    if (Math.abs(goal - shown) < 0.0005) shown = goal;
    draw(shown);
    frame = shown === goal ? 0 : requestAnimationFrame(tick);
  }
  const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };

  layout();
  window.addEventListener("scroll", wake, { passive: true });
  staticQuery.addEventListener("change", layout);
  new ResizeObserver(layout).observe(stage);
}
