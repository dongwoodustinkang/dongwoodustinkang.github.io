// GoGet project: the interactive prototype (```demo fence with `name: goget`).
// Everything runs in the page: a request is read for time, people and topic, matched against the
// sample files below, and shown step by step. Nothing is sent anywhere.
function initGogetDemo() {
  const t = siteText;
  const tools = [t("도구 전체", "All tools"), "Notion", "Confluence", "Slack", "Drive", t("이메일", "Email")];

  // `match` lists the words that point to a file, with their weight.
  const files = [
    {
      type: "PRD", color: "#1d1d1f", tool: "Notion", name: t("제품 요구사항 정의서 (PRD)", "Product requirements (PRD)"), date: "2024.12.04",
      topic: t("제품 요구사항", "Product requirements"), place: t("Notion / 기획", "Notion / Planning"), people: t("동우, 민지", "Dongwoo, Minji"),
      points: [t("검색 결과에 다음 작업 제안 추가", "Suggest a next task with every result"), t("직군별 자료 우선순위 반영", "Rank files by role")],
      match: [[/prd|요구\s*사항|requirement/i, 5], [/동우|dongwoo/i, 2], [/문서|document/i, 1]],
      tasks: [
        [t("변경된 요구사항만 요약하기", "Summarize only what changed"), t("변경된 요구사항은 두 가지예요. 다음 작업 제안이 추가됐고, 직군별 우선순위가 반영됐어요.", "Two things changed: next-task suggestions were added, and files are now ranked by role.")],
        [t("Figma 작업 파일에 연결하기", "Link it to the Figma file"), t("Figma 작업 파일에 PRD 링크를 연결했어요.", "The PRD is now linked in the Figma file.")]
      ]
    },
    {
      type: "PPT", color: "#d9480f", tool: "Drive", name: "Kickoff_Presentation_2024_1208.pptx", date: "2024.12.14",
      topic: t("킥오프 미팅", "Kickoff meeting"), place: t("Google Drive / 기획", "Google Drive / Planning"), people: t("민지, 하은", "Minji, Haeun"),
      points: [t("신규 기능 아이디어 3가지 논의", "Three new feature ideas discussed"), t("1월 말까지 MVP 완료 목표 설정", "MVP targeted for the end of January")],
      match: [[/킥오프|kick\s*-?off/i, 4], [/프레젠테이션|발표|슬라이드|ppt|slides?|presentation/i, 4], [/미팅|회의|meeting/i, 1], [/하은|haeun/i, 1]],
      tasks: [
        [t("발표 자료 핵심만 요약하기", "Summarize the key slides"), t("신규 기능 아이디어 3가지와 1월 말 MVP 일정이 핵심이에요.", "The key points are three feature ideas and an MVP by the end of January.")],
        [t("MVP 일정을 할 일로 등록하기", "Add the MVP date as a task"), t("‘1월 말까지 MVP 완료’를 할 일로 등록했어요.", "“Finish the MVP by the end of January” is on your task list.")]
      ]
    },
    {
      type: "DOC", color: "#2563eb", tool: "Confluence", name: t("기획 미팅 회의록", "Planning meeting notes"), date: "2024.12.11",
      topic: t("기획 미팅", "Planning meeting"), place: t("Confluence / 회의록", "Confluence / Meeting notes"), people: t("하은, 민지", "Haeun, Minji"),
      points: [t("리서치 결과 공유와 문제 정의", "Research findings and problem definition"), t("다음 회의 전까지 와이어프레임 검토", "Review wireframes before the next meeting")],
      match: [[/회의록|notes?/i, 4], [/기획/i, 2], [/planning/i, 3], [/미팅|회의|meeting/i, 2], [/하은|haeun/i, 3]],
      tasks: [
        [t("회의에서 정한 할 일만 뽑기", "Pull out the action items"), t("할 일은 한 가지예요. 다음 회의 전까지 와이어프레임을 검토해 주세요.", "There is one action item: review the wireframes before the next meeting.")],
        [t("하은님에게 확인 요청 보내기", "Ask Haeun to review"), t("하은님에게 회의록 확인 요청을 보냈어요.", "Haeun has been asked to review the notes.")]
      ]
    },
    {
      type: "MAIL", color: "#7c3aed", tool: t("이메일", "Email"), name: t("[컴패노이드랩스] 발표 일정 안내", "[Companoid Labs] Presentation schedule"), date: "2024.12.09",
      topic: t("발표 일정", "Presentation schedule"), place: t("이메일 / 받은 편지함", "Email / Inbox"), people: t("컴패노이드랩스", "Companoid Labs"),
      points: [t("컨퍼런스 발표 순서 안내", "Order of the conference talks"), t("발표 자료 제출 요청", "Request to submit the slides")],
      match: [[/컴패노이드|companoid/i, 5], [/이메일|메일|e-?mail/i, 4]],
      tasks: [
        [t("답장 초안 작성하기", "Draft a reply"), t("“안내 감사합니다. 발표 자료를 정리해 보내드리겠습니다.”로 초안을 만들었어요.", "Here is a draft: “Thank you for the details. We will send our slides shortly.”")],
        [t("발표 일정을 캘린더에 추가하기", "Add the talk to the calendar"), t("발표 일정을 캘린더에 추가했어요.", "The talk is on your calendar.")]
      ]
    },
    {
      type: "PDF", color: "#dc2626", tool: "Drive", name: t("B2B_SaaS_시장조사보고서_초안_v2.pdf", "B2B_SaaS_market_research_draft_v2.pdf"), date: "2024.12.06",
      topic: t("시장 조사 보고서", "Market research report"), place: t("Google Drive / 리서치", "Google Drive / Research"), people: t("민지, 동우", "Minji, Dongwoo"),
      points: [t("Gartner(2024) SaaS 구독률 3배 증가 데이터 반영", "Includes Gartner (2024) data on 3× SaaS subscriptions"), t("LLM 시장 TAM $5.6B → $35.4B (CAGR 35.9%)", "LLM market TAM $5.6B → $35.4B (CAGR 35.9%)")],
      match: [[/시장|market/i, 4], [/보고서|report|research/i, 3], [/pdf/i, 3], [/초안|draft/i, 1]],
      tasks: [
        [t("보고서 핵심 수치만 표로 추출하기", "Extract the key figures as a table"), t("핵심 수치를 표로 정리했어요.", "Here are the key figures."),
          [[t("SaaS 구독률", "SaaS subscriptions"), t("3배 증가", "3× growth")], ["LLM TAM", "$5.6B → $35.4B"], ["CAGR", "35.9%"]]],
        [t("팀 Slack 채널에 PDF 링크 공유하기", "Share the PDF link in the team’s Slack"), t("팀 Slack 채널에 PDF 링크를 공유했어요.", "The PDF link is in the team’s Slack channel.")]
      ]
    }
  ];
  const samples = [
    t("지난 주에 동우님이 공유해 준 PRD 문서 찾아줘", "Find the PRD Dongwoo shared last week"),
    t("킥오프 미팅 때 사용했던 프레젠테이션 자료 찾아줘", "Find the slides from the kickoff meeting"),
    t("컴패노이드랩스에서 보낸 이메일만 찾아줘", "Show only emails from Companoid Labs"),
    t("‘시장 조사 보고서’ 초안 파일을 PDF 형식으로 보여줘", "Show the market research draft as a PDF")
  ];
  const steps = ["Conversational Query", "Context Parsing", "Result Ranking", "Next Task"];
  const times = [
    [/지난\s*주|last week/i, t("지난주", "Last week")], [/이번\s*주|this week/i, t("이번 주", "This week")],
    [/엊그제|그저께/, "엊그제"], [/어제|yesterday/i, t("어제", "Yesterday")], [/오늘|today/i, t("오늘", "Today")],
    [/지난\s*달|last month/i, t("지난달", "Last month")], [/초안|draft/i, t("최신 초안 기준", "Latest draft")]
  ];
  const persons = [[/동우|dongwoo/i, t("동우", "Dongwoo")], [/하은|haeun/i, t("하은", "Haeun")], [/민지|minji/i, t("민지", "Minji")], [/컴패노이드\s*랩스|companoid/i, t("컴패노이드랩스", "Companoid Labs")]];

  // The chosen tool is searched first; it breaks near ties but never hides a better match elsewhere.
  function search(query, tool) {
    const ranked = files.map(file => {
      const score = file.match.reduce((sum, [pattern, weight]) => sum + (pattern.test(query) ? weight : 0), 0);
      return { file, score: score && score + (file.tool === tool ? 1.5 : 0) };
    }).sort((a, b) => b.score - a.score);
    const file = ranked[0].score >= 2 ? ranked[0].file : null;
    const everyone = t("전체", "Everyone");
    return {
      file,
      context: [
        [t("시점", "Time"), times.find(([pattern]) => pattern.test(query))?.[1] || t("전체 기간", "Any time")],
        [t("참여자", "People"), persons.filter(([pattern]) => pattern.test(query)).map(([, name]) => name).join(", ") || everyone],
        [t("주제", "Topic"), file ? file.topic : t("찾지 못함", "Not found")],
        [t("범위", "Scope"), tool === tools[0] ? t("연동된 도구 전체", "All connected tools") : t(`${tool} 우선 탐색`, `${tool} first`)]
      ]
    };
  }

  document.querySelectorAll('.project-demo[data-demo="goget"]').forEach(root => {
    const avatar = '<span class="gd-avatar" aria-hidden="true">✦</span>';
    root.innerHTML = `
      <div class="gd-app">
        <div class="gd-top">${avatar}<b>GoGet</b><span class="gd-team">· ${t("북극팀 검색 에이전트", "Team search agent")}</span>
          <span class="gd-status">Notion · Confluence · Slack · Drive ${t("연동됨", "connected")}</span></div>
        <div class="gd-ask">
          <p class="gd-hello">${t("안녕하세요. 민지님,", "Hello Minji,")}<br>${t("어떤 자료를 찾을까요?", "what are you looking for?")}</p>
          <form class="gd-form">
            <span class="gd-tool"><select aria-label="${t("검색할 도구", "Tool to search")}">${tools.map(tool => `<option>${tool}</option>`).join("")}</select>
              <svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2.5 4.5 3.5 3.5 3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></span>
            <input type="text" maxlength="120" autocomplete="off" enterkeyhint="search" aria-label="${t("찾을 자료를 문장으로 입력", "Describe the file you need")}" placeholder="${t("예) 지난주에 하은님과 기획 미팅했던 자료 찾아줘", "e.g. The notes from last week’s planning meeting with Haeun")}">
            <button type="submit">Go</button>
          </form>
          <div class="gd-samples">${samples.map(sample => `<button type="button">${sample}</button>`).join("")}</div>
        </div>
        <ol class="gd-steps">${steps.map((step, i) => `<li><span>${i + 1}. ${step}</span></li>`).join("")}</ol>
        <div class="gd-results">
          <div class="gd-found">
            <section class="gd-context gd-part"><p class="gd-context-title">${t("CONTEXT PARSING 결과", "CONTEXT PARSING")}</p><ul></ul></section>
            <section class="gd-file gd-part"></section>
          </div>
          <section class="gd-chat gd-part" aria-live="polite"></section>
        </div>
      </div>`;
    const find = selector => root.querySelector(selector);
    const select = find("select"), input = find("input"), chat = find(".gd-chat"), fileCard = find(".gd-file"), context = find(".gd-context");
    const stepEls = [...root.querySelectorAll(".gd-steps li")];
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let run = 0;

    function setStep(step) {
      stepEls.forEach((el, i) => {
        el.classList.toggle("is-on", i < step);
        if (i === step - 1 && step < 4) el.setAttribute("aria-current", "step");
        else el.removeAttribute("aria-current");
      });
      context.classList.toggle("is-shown", step >= 2);
      fileCard.classList.toggle("is-shown", step >= 3);
      chat.classList.toggle("is-shown", step >= 4);
    }

    function say(text, rows) {
      const message = document.createElement("div");
      message.className = "gd-answer";
      message.innerHTML = `${avatar}<div><p>${escapeHtml(text)}</p>${rows ? `<table>${rows.map(([name, value]) => `<tr><th scope="row">${escapeHtml(name)}</th><td>${escapeHtml(value)}</td></tr>`).join("")}</table>` : ""}</div>`;
      chat.appendChild(message);
      return message.lastElementChild;
    }

    function render(query, { file, context: found }) {
      context.querySelector("ul").innerHTML = found.map(([name, value]) => `<li><b>${name}</b> ${escapeHtml(value)}</li>`).join("");
      fileCard.innerHTML = file ? `
        <span class="gd-type" style="background:${file.color}">${file.type}</span>
        <p class="gd-name">${escapeHtml(file.name)}</p><p class="gd-date">${t("최신 업데이트", "Updated")} ${file.date}</p>
        <p class="gd-place">${t("파일 위치", "Location")} · ${file.place}</p>
        <ul>${file.points.map(point => `<li>${escapeHtml(point)}</li>`).join("")}</ul>
        <p class="gd-date">${t("연결된 담당자", "People")}: ${file.people}</p>`
        : `<p class="gd-name">${t("조건에 맞는 자료가 없어요", "No matching files")}</p><p class="gd-place">${t("이 데모에는 예시 자료 5개만 들어 있어요. 위의 추천 질문을 눌러 보세요.", "This demo holds five sample files. Try one of the suggestions above.")}</p>`;
      chat.replaceChildren();
      const asked = document.createElement("p");
      asked.className = "gd-asked";
      asked.textContent = query;
      chat.appendChild(asked);
      if (!file) { say(t("날짜, 팀원, 파일 유형을 함께 적으면 더 잘 찾을 수 있어요.", "Adding a date, a teammate, or a file type helps me find it.")); return; }
      const kind = { PRD: t("PRD 문서를", "PRD"), PPT: t("프레젠테이션 자료를", "presentation"), DOC: t("회의록을", "meeting notes"), MAIL: t("이메일을", "email"), PDF: t("PDF 초안 파일을", "PDF draft") }[file.type];
      const body = say(t(`조건에 맞는 ${kind} 찾았습니다. 어떤 작업을 이어갈까요?`, `I found the matching ${kind}. What should we do next?`));
      file.tasks.forEach(([label, reply, rows], i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = `${i + 1}. ${label}`;
        button.addEventListener("click", () => { button.disabled = true; say(reply, rows); });
        body.appendChild(button);
      });
    }

    async function submit(query) {
      const id = ++run;
      setStep(1);
      const pause = ms => new Promise(resolve => setTimeout(resolve, reduceMotion.matches ? 0 : ms));
      await pause(350);   // lets the previous answer fade out before it is replaced
      if (id !== run) return;
      render(query, search(query, select.value));
      for (let step = 2; step <= 4; step += 1) {
        await pause(step === 2 ? 250 : 650);
        if (id !== run) return;
        setStep(step);
      }
    }

    find("form").addEventListener("submit", event => {
      event.preventDefault();
      const query = input.value.trim();
      if (query) submit(query);
      else input.focus();
    });
    find(".gd-samples").addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      input.value = button.textContent;
      submit(input.value);
    });

    // Opens on a finished example, so the page shows the whole flow before anyone clicks.
    select.value = "Slack";
    input.value = samples[3];
    render(input.value, search(input.value, select.value));
    setStep(4);
  });
}
