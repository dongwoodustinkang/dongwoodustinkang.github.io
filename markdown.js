// Markdown syntax and media paths shared by Home and project pages.
function escapeHtml(input = "") {
  return String(input)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeFenceLanguage(raw = "") {
  const lang = raw.trim().toLowerCase();
  const aliasMap = {
    py: "python",
    js: "javascript",
    ts: "typescript",
    sh: "bash",
    zsh: "bash",
    yml: "yaml",
    md: "markdown",
    // treat citation/plain-text fences as unlabeled
    cite: "text",
    citation: "text",
    ref: "text",
  };
  return aliasMap[lang] || lang || "text";
}

function parseInlineMarkdown(raw, contentPath = "") {
  // Escape HTML special chars first, then apply inline markdown
  let text = escapeHtml(raw);
  // Inline images: ![alt](src)
  text = text.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => {
    const resolved = resolveContentPath(src, contentPath);
    return `<img class="project-md-img-inline" src="${resolved}" alt="${alt}" loading="lazy" />`;
  });
  // Bold: **text**
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  // Italic: *text* (avoid matching bold's inner *)
  text = text.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, "<em>$1</em>");
  // Highlight: ==text==
  text = text.replace(/==([^=\n]+)==/g, "<mark>$1</mark>");
  // Inline code: `code`
  text = text.replace(/`([^`]+)`/g, "<code>$1</code>");
  // Links: [text](url)
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
  return text;
}

// ```perf fence → tabbed performance chart (tabs are wired up by initPerfCharts in project-detail.js).
//   tab: Tab name             starts a panel
//   title: / note:            panel heading and the small note on its right
//   bar: Label | 97.78 | best one bar; style is best, average, target or empty. `unit:` (default %) and `max:` (default 100) apply to the panel
//   image: path | alt text    an image (e.g. a chart from a report) inside the panel
//   mobile: path              a narrower version of the image above, shown on phones
//   compare: before | after | before label | after label
//                             drag-to-compare slider; dragging right wipes the "after" image over the "before" one
//   step: Title | line | line one box of a left-to-right process diagram (repeat for each step)
//   caption: text             plain line under the media; summary: text adds a closing line with a divider.
//                             Both accept **bold** and other inline Markdown
// An image that phones (≤700px) swap for a narrower `mobile` version, e.g. side-by-side charts stacked.
function responsiveImageHtml(src, mobile, alt, contentPath) {
  const img = `<img src="${escapeHtml(resolveContentPath(src, contentPath))}" alt="${escapeHtml(alt || "")}" loading="lazy" />`;
  if (!mobile) return img;
  return `<picture><source media="(max-width: 700px)" srcset="${escapeHtml(resolveContentPath(mobile, contentPath))}" />${img}</picture>`;
}

let perfBlockCount = 0;
function renderPerfBlock(lines = [], contentPath = "") {
  const panels = [];
  let panel = null;
  for (const raw of lines) {
    const match = raw.trim().match(/^(tab|title|note|bar|image|mobile|compare|step|caption|summary|unit|max):\s*(.*)$/i);
    if (!match) continue;
    const key = match[1].toLowerCase();
    const value = match[2].trim();
    if (key === "tab") { panel = { tab: value, bars: [], images: [], compares: [], steps: [], unit: "%", max: 100 }; panels.push(panel); continue; }
    if (!panel) continue;
    if (key === "bar") {
      const [label = "", amount = "", style = ""] = value.split("|").map(part => part.trim());
      panel.bars.push({ label, amount, style: style.toLowerCase() });
    } else if (key === "image") {
      const [src = "", alt = ""] = value.split("|").map(part => part.trim());
      panel.images.push({ src, alt });
    } else if (key === "mobile") {
      if (panel.images.length) panel.images[panel.images.length - 1].mobile = value;
    } else if (key === "compare") {
      const [before = "", after = "", beforeLabel = "", afterLabel = ""] = value.split("|").map(part => part.trim());
      panel.compares.push({ before, after, beforeLabel, afterLabel });
    } else if (key === "step") {
      panel.steps.push(value.split("|").map(part => part.trim()).filter(Boolean));
    } else if (key === "max") panel.max = Number(value) || 100;
    else panel[key] = value;
  }
  if (!panels.length) return "";
  const id = `perf-${++perfBlockCount}`;
  const tabs = panels.map((p, i) =>
    `<button class="perf-tab" type="button" role="tab" id="${id}-tab-${i}" aria-controls="${id}-panel-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${escapeHtml(p.tab)}</button>`
  ).join("");
  const body = panels.map((p, i) => {
    const head = (p.title || p.note)
      ? `<div class="perf-head">${p.title ? `<p class="perf-title">${escapeHtml(p.title)}</p>` : ""}${p.note ? `<p class="perf-note">${escapeHtml(p.note)}</p>` : ""}</div>` : "";
    const bars = p.bars.length ? `<ul class="perf-bars">${p.bars.map(bar => {
      const amount = Number(bar.amount.replace(/,/g, ""));
      const width = Math.max(0, Math.min(100, (amount / p.max) * 100));
      const style = ["best", "average", "target"].includes(bar.style) ? ` is-${bar.style}` : "";
      return `<li class="perf-bar${style}"><span class="perf-label">${escapeHtml(bar.label)}</span>` +
        `<span class="perf-track" aria-hidden="true"><span class="perf-fill" style="--value: ${width.toFixed(2)}%"></span></span>` +
        `<span class="perf-value">${escapeHtml(bar.amount)}${escapeHtml(p.unit)}</span></li>`;
    }).join("")}</ul>` : "";
    const images = p.images.map(image =>
      `<figure class="perf-figure">${responsiveImageHtml(image.src, image.mobile, image.alt, contentPath)}</figure>`
    ).join("");
    const compares = p.compares.map(pair => {
      const beforeLabel = pair.beforeLabel || siteText("처리 전", "Before");
      const afterLabel = pair.afterLabel || siteText("처리 후", "After");
      const src = path => escapeHtml(resolveContentPath(path, contentPath));
      return `<div class="perf-compare-frame"><div class="perf-compare" style="--pos: 8%">` +
        `<img class="perf-compare-before" src="${src(pair.before)}" alt="${escapeHtml(beforeLabel)}" loading="lazy" draggable="false" />` +
        `<div class="perf-compare-after"><img src="${src(pair.after)}" alt="${escapeHtml(afterLabel)}" loading="lazy" draggable="false" /></div>` +
        `<span class="perf-compare-tag is-after" aria-hidden="true">${escapeHtml(afterLabel)}</span>` +
        `<span class="perf-compare-tag is-before" aria-hidden="true">${escapeHtml(beforeLabel)}</span>` +
        `<div class="perf-compare-handle" role="slider" tabindex="0" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100" aria-valuenow="8" ` +
        `aria-label="${escapeHtml(siteText(`${beforeLabel} / ${afterLabel} 비교`, `Compare ${beforeLabel} and ${afterLabel}`))}">` +
        `<span class="perf-compare-knob" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 7-5 5 5 5M15 7l5 5-5 5"/></svg></span>` +
        `</div></div></div>`;
    }).join("");
    const steps = p.steps.length ? `<ol class="perf-steps">${p.steps.map(([title = "", ...lines], n) =>
      `<li class="perf-step"><span class="perf-step-index" aria-hidden="true">${String(n + 1).padStart(2, "0")}</span>` +
      `<span class="perf-step-title">${escapeHtml(title)}</span>` +
      lines.map(line => `<span class="perf-step-line">${parseInlineMarkdown(line, contentPath)}</span>`).join("") + `</li>`
    ).join("")}</ol>` : "";
    const caption = p.caption ? `<p class="perf-caption">${parseInlineMarkdown(p.caption, contentPath)}</p>` : "";
    const summary = p.summary ? `<p class="perf-summary">${parseInlineMarkdown(p.summary, contentPath)}</p>` : "";
    return `<div class="perf-panel" role="tabpanel" id="${id}-panel-${i}" aria-labelledby="${id}-tab-${i}" tabindex="0"${i === 0 ? "" : " hidden"}>` +
      `<div class="perf-card">${head}${bars}${compares}${images}${steps}${caption}${summary}</div></div>`;
  }).join("");
  return `<div class="perf-chart"><div class="perf-tabs" role="tablist">${tabs}</div>${body}</div>`;
}

// ```showcase fence → one large figure with a pill toggle under it (wired up by initShowcases in project-detail.js).
//   tab: Button text     starts an item
//   image: path | alt    the figure
//   mobile: path         a narrower version of the figure, shown on phones
//   caption: text        small line under the figure
//   text: text           description under the toggle; **bold** and other inline Markdown work
let showcaseCount = 0;
function renderShowcaseBlock(lines = [], contentPath = "") {
  const items = [];
  let item = null;
  for (const raw of lines) {
    const match = raw.trim().match(/^(tab|image|mobile|caption|text):\s*(.*)$/i);
    if (!match) continue;
    const key = match[1].toLowerCase();
    const value = match[2].trim();
    if (key === "tab") { item = { tab: value }; items.push(item); continue; }
    if (!item) continue;
    if (key === "image") {
      const [src = "", alt = ""] = value.split("|").map(part => part.trim());
      item.src = src; item.alt = alt;
    } else item[key] = value;
  }
  if (!items.length) return "";
  const id = `showcase-${++showcaseCount}`;
  const figures = items.map((it, i) =>
    `<figure class="showcase-figure" id="${id}-figure-${i}"${i ? ' aria-hidden="true"' : ""}>` +
    (it.src ? `<div class="showcase-media">${responsiveImageHtml(it.src, it.mobile, it.alt, contentPath)}</div>` : "") +
    (it.caption ? `<figcaption>${parseInlineMarkdown(it.caption, contentPath)}</figcaption>` : "") +
    `</figure>`).join("");
  const tabs = items.map((it, i) =>
    `<button class="showcase-tab" type="button" role="tab" id="${id}-tab-${i}" aria-controls="${id}-figure-${i} ${id}-text-${i}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}">${escapeHtml(it.tab)}</button>`).join("");
  const texts = items.map((it, i) =>
    `<p class="showcase-text" id="${id}-text-${i}" role="tabpanel" aria-labelledby="${id}-tab-${i}"${i ? ' aria-hidden="true"' : ""}>${parseInlineMarkdown(it.text || "", contentPath)}</p>`).join("");
  return `<div class="showcase"><div class="showcase-stack">${figures}</div>` +
    `<div class="showcase-toggle" role="tablist"><span class="showcase-indicator" aria-hidden="true"></span>${tabs}</div>` +
    `<div class="showcase-stack showcase-texts">${texts}</div></div>`;
}

// ```carousel fence → a row of large rounded cards that scrolls sideways, with ‹ › buttons
// (wired up by initMediaCarousels in project-detail.js).
//   item: Title           starts a card; shown in bold before the text
//   video: path | poster  a muted clip that loops while the card is on screen
//   image: path | alt     a photo
//   focus: left           which part stays in view when the card crops the media (CSS object-position)
//   demo: path | title    an interactive page in an iframe (e.g. assets/demos/esp32-s3.html)
//   text: description     gray text under the card; inline Markdown works
//   size: narrow          a card about half as wide, with media of the same height
function renderCarouselBlock(lines = [], contentPath = "") {
  const items = [];
  let item = null;
  for (const raw of lines) {
    const match = raw.trim().match(/^(item|video|image|demo|text|focus|size):\s*(.*)$/i);
    if (!match) continue;
    const key = match[1].toLowerCase();
    const value = match[2].trim();
    if (key === "item") { item = { title: value }; items.push(item); continue; }
    if (!item) continue;
    if (key === "text" || key === "focus" || key === "size") { item[key] = value; continue; }
    const [src = "", extra = ""] = value.split("|").map(part => part.trim());
    item.kind = key; item.src = resolveContentPath(src, contentPath); item.extra = extra;
  }
  if (!items.length) return "";
  const playIcon = '<svg class="icon-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>';
  const pauseIcon = '<svg class="icon-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
  const cards = items.map(it => {
    let media = "";
    const focus = it.focus ? ` style="object-position: ${escapeHtml(it.focus)}"` : "";
    if (it.kind === "video") {
      const poster = it.extra ? ` poster="${escapeHtml(resolveContentPath(it.extra, contentPath))}"` : "";
      media = `<video muted loop playsinline preload="metadata"${poster}${focus} aria-label="${escapeHtml(it.title)}"><source src="${escapeHtml(it.src)}" type="video/mp4" /></video>` +
        `<button class="media-card-play" type="button" aria-label="${siteText("영상 일시정지", "Pause video")}" data-label-play="${siteText("영상 재생", "Play video")}" data-label-pause="${siteText("영상 일시정지", "Pause video")}">${playIcon}${pauseIcon}</button>`;
    } else if (it.kind === "image") {
      media = `<img src="${escapeHtml(it.src)}" alt="${escapeHtml(it.extra || it.title)}" loading="lazy"${focus} />`;
    } else if (it.kind === "demo") {
      media = `<iframe src="${escapeHtml(it.src)}" title="${escapeHtml(it.extra || it.title)}" loading="lazy"></iframe>`;
    }
    const text = it.text ? ` ${parseInlineMarkdown(it.text, contentPath)}` : "";
    return `<figure class="media-card is-${it.kind || "empty"}${it.size === "narrow" ? " is-narrow" : ""}"><div class="media-card-media">${media}</div>` +
      `<figcaption><strong>${escapeHtml(it.title)}.</strong>${text}</figcaption></figure>`;
  }).join("");
  const chevron = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return `<div class="media-carousel"><div class="media-carousel-track" tabindex="0" role="region" aria-label="${siteText("프로젝트 미디어", "Project media")}">${cards}</div>` +
    `<div class="media-carousel-nav"><button class="media-carousel-btn is-prev" type="button" aria-label="${siteText("이전", "Previous")}" disabled>${chevron("M14.5 6 8.5 12l6 6")}</button>` +
    `<button class="media-carousel-btn is-next" type="button" aria-label="${siteText("다음", "Next")}">${chevron("M9.5 6l6 6-6 6")}</button></div></div>`;
}

// ```stats fence → a row of big numbers, each with a small line above and below.
//   stat: line above | number | line below
function renderStatsBlock(lines = [], contentPath = "") {
  const items = lines.map(raw => raw.trim().match(/^stat:\s*(.*)$/i)).filter(Boolean).map(match => {
    const [above = "", value = "", below = ""] = match[1].split("|").map(part => parseInlineMarkdown(part.trim(), contentPath));
    return `<li>${above ? `<span class="stats-label">${above}</span> ` : ""}<strong class="stats-value">${value}</strong>` +
      `${below ? ` <span class="stats-label">${below}</span>` : ""}</li>`;
  });
  return items.length ? `<ul class="project-md-stats">${items.join("")}</ul>` : "";
}

// ```survey fence → survey results: chart cards, one finding, and quotes from respondents.
//   chart: title | note | bar      starts a chart card; `bar` runs sideways, `column` stands up
//   axis: 0 10 20                  its grid lines in %, the last one being the full length
//   bar: name | value              one bar in %; the last bar is gray
//   finding: small label           the wide card; `title:`, `text:` and `figure: 40.8% | name` belong to it
//   quote: words                   one small card each (curly quotes are added)
function renderSurveyBlock(lines = [], contentPath = "") {
  const inline = text => parseInlineMarkdown(text, contentPath);
  const charts = [];
  const quotes = [];
  let finding = null;
  for (const raw of lines) {
    const match = raw.trim().match(/^(chart|axis|bar|finding|title|text|figure|quote):\s*(.*)$/i);
    if (!match) continue;
    const key = match[1].toLowerCase();
    const parts = match[2].split("|").map(part => part.trim());
    const chart = charts[charts.length - 1];
    if (key === "chart") charts.push({ title: parts[0], note: parts[1] || "", kind: parts[2] === "column" ? "column" : "bar", axis: [0, 100], bars: [] });
    else if (key === "axis" && chart) chart.axis = match[2].trim().split(/\s+/).map(Number);
    else if (key === "bar" && chart) chart.bars.push({ name: parts[0], value: parseFloat(parts[1]) || 0 });
    else if (key === "finding") finding = { label: match[2], title: "", text: "", figures: [] };
    else if (key === "figure" && finding) finding.figures.push(parts);
    else if ((key === "title" || key === "text") && finding) finding[key] = match[2];
    else if (key === "quote") quotes.push(match[2]);
  }
  const chartCard = chart => {
    const max = chart.axis[chart.axis.length - 1] || 100;
    const share = value => `${Math.round(value / max * 10000) / 100}%`;
    const ticks = chart.axis.map(value => `<i style="--at:${share(value)}"><span>${value}%</span></i>`).join("");
    const shades = chart.bars.length > 3 ? ["#ff6126", "#ff8250", "#ffb08c"] : ["#ff6126", "#ff9466"];
    const bars = chart.bars.map((bar, i) => {
      const shade = i === chart.bars.length - 1 ? "#e2e3e8" : shades[Math.min(i, shades.length - 1)];
      return `<li><span class="survey-name">${inline(bar.name)}</span><span class="survey-track"><b style="--size:${share(bar.value)};background:${shade}"></b></span>` +
        `<span class="sr-only">${siteText(`약 ${bar.value}%`, `about ${bar.value}%`)}</span></li>`;
    }).join("");
    return `<section class="survey-card survey-chart is-${chart.kind}"><p class="survey-title">${inline(chart.title)}</p>${chart.note ? `<p class="survey-note">${inline(chart.note)}</p>` : ""}` +
      `<div class="survey-plot"><div class="survey-axis" aria-hidden="true">${ticks}</div><ul>${bars}</ul></div></section>`;
  };
  const findingCard = finding ? `<section class="survey-card survey-finding"><div><p class="survey-label">${inline(finding.label)}</p><p class="survey-title">${inline(finding.title)}</p>` +
    `<p class="survey-text">${inline(finding.text)}</p></div>` +
    (finding.figures.length ? `<ul class="survey-figures">${finding.figures.map(([value, name = ""]) => `<li><strong>${inline(value)}</strong> <span>${inline(name)}</span></li>`).join("")}</ul>` : "") + "</section>" : "";
  const quoteCards = quotes.map(quote => `<blockquote class="survey-card">\u201c${inline(quote)}\u201d</blockquote>`).join("");
  return `<div class="survey">${charts.length ? `<div class="survey-row">${charts.map(chartCard).join("")}</div>` : ""}${findingCard}` +
    `${quoteCards ? `<div class="survey-row">${quoteCards}</div>` : ""}</div>`;
}

// ```cards fence → a row of bordered text cards.
//   card: small label | title    starts a card; leave the label empty for none
//   text: words                  a paragraph
//   fact: name | value           a name and value row
//   link: title | https://… | note   a reference; the address and note are optional
function renderCardsBlock(lines = [], contentPath = "") {
  const inline = text => parseInlineMarkdown(text, contentPath);
  const cards = [];
  for (const raw of lines) {
    const match = raw.trim().match(/^(card|text|fact|link):\s*(.*)$/i);
    if (!match) continue;
    const key = match[1].toLowerCase();
    const parts = match[2].split("|").map(part => part.trim());
    if (key === "card") { cards.push({ label: parts[0], title: parts[1] || "", text: "", facts: "", links: "" }); continue; }
    const card = cards[cards.length - 1];
    if (!card) continue;
    if (key === "text") card.text += `<p>${inline(match[2])}</p>`;
    else if (key === "fact") card.facts += `<div><dt>${inline(parts[0])}</dt><dd>${inline(parts[1] || "")}</dd></div>`;
    else {
      const [title, url = "", note = ""] = parts;
      card.links += `<li>${url ? `<a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${inline(title)}</a>` : inline(title)}${note ? ` <span>${inline(note)}</span>` : ""}</li>`;
    }
  }
  return cards.length ? `<div class="md-cards">${cards.map(card => `<section class="md-card">${card.label ? `<p class="md-card-label">${inline(card.label)}</p>` : ""}` +
    `<p class="md-card-title">${inline(card.title)}</p>${card.text}${card.facts ? `<dl>${card.facts}</dl>` : ""}${card.links ? `<ul>${card.links}</ul>` : ""}</section>`).join("")}</div>` : "";
}

// ```demo fence → an empty box that a page script fills in; `name: goget` is built by goget-demo.js.
function renderDemoBlock(lines = []) {
  const name = lines.map(raw => raw.trim().match(/^name:\s*([\w-]+)$/i)).find(Boolean)?.[1];
  return name ? `<div class="project-demo" data-demo="${name}"></div>` : "";
}

// ```quote fence → a gray quote card with a dark bar on the left.
//   text: the quote (curly quotes are added; may repeat for more paragraphs)
//   by: small line under the quote
function renderQuoteBlock(lines = [], contentPath = "") {
  const texts = [];
  let by = "";
  for (const raw of lines) {
    const match = raw.trim().match(/^(text|by):\s*(.*)$/i);
    if (!match) continue;
    if (match[1].toLowerCase() === "by") by = match[2].trim();
    else texts.push(match[2].trim());
  }
  if (!texts.length) return "";
  const body = texts.map((text, i) =>
    `<p>${i === 0 ? "\u201c" : ""}${parseInlineMarkdown(text, contentPath)}${i === texts.length - 1 ? "\u201d" : ""}</p>`).join("");
  return `<figure class="project-md-quote"><blockquote>${body}</blockquote>` +
    (by ? `<figcaption>${parseInlineMarkdown(by, contentPath)}</figcaption>` : "") + `</figure>`;
}

// ```links fence → a dark panel of related outputs (papers, patents, demo, code) closing a project page.
//   year: 2024–2025                 pill at the top
//   group: 논문                      small gray label; the items below belong to it
//   item: Title | https://… | note   one entry; the link and note are optional
function renderLinksBlock(lines = [], contentPath = "") {
  let year = "";
  const groups = [];
  for (const raw of lines) {
    const match = raw.trim().match(/^(year|group|item):\s*(.*)$/i);
    if (!match) continue;
    const key = match[1].toLowerCase();
    const value = match[2].trim();
    if (key === "year") year = value;
    else if (key === "group") groups.push({ label: value, items: [] });
    else if (groups.length) {
      const [title = "", url = "", note = ""] = value.split("|").map(part => part.trim());
      groups[groups.length - 1].items.push({ title, url, note });
    }
  }
  if (!groups.length) return "";
  const arrow = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 8.5 8.5 3.5M4.5 3.5h4v4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const item = it => {
    const title = parseInlineMarkdown(it.title, contentPath);
    const head = it.url
      ? `<a class="links-title" href="${escapeHtml(it.url)}" target="_blank" rel="noreferrer">${title}${arrow}<span class="visually-hidden"> ${siteText("(새 탭)", "(opens in a new tab)")}</span></a>`
      : `<span class="links-title">${title}</span>`;
    return `<li>${head}${it.note ? `<span class="links-note">${parseInlineMarkdown(it.note, contentPath)}</span>` : ""}</li>`;
  };
  return `<aside class="project-md-links" aria-label="${siteText("관련 성과와 링크", "Related outputs and links")}"><div class="links-inner">` +
    (year ? `<span class="links-year">${escapeHtml(year)}</span>` : "") +
    `<div class="links-grid">${groups.map(g =>
      `<section class="links-group"><h3>${escapeHtml(g.label)}</h3><ul>${g.items.map(item).join("")}</ul></section>`).join("")}</div></div></aside>`;
}

function markdownLinesToHtml(lines = [], contentPath = "") {
  const html = [];
  let listTag = "";
  let inCallout = false;
  let calloutLines = [];
  let inCode = false;
  let codeLang = "text";
  let codeLines = [];
  let inMath = false;
  let mathLines = [];
  let inIframe = false;
  let iframeLines = [];
  let inTable = false;
  let tableRows = [];

  const closeListIfNeeded = () => {
    if (listTag) { html.push(`</${listTag}>`); listTag = ""; }
  };

  const closeCalloutIfNeeded = () => {
    if (!inCallout) return;
    if (calloutLines.length) {
      html.push(`<blockquote class="project-md-callout">${calloutLines.map((text) => `<p>${parseInlineMarkdown(text, contentPath)}</p>`).join("")}</blockquote>`);
    }
    inCallout = false; calloutLines = [];
  };

  const closeIframeIfNeeded = () => {
    if (!inIframe) return;
    html.push(`<div class="project-md-iframe-wrap">${iframeLines.join("")}</div>`);
    inIframe = false; iframeLines = [];
  };

  const closeTableIfNeeded = () => {
    if (!inTable || !tableRows.length) { inTable = false; tableRows = []; return; }
    const parseRow = (line) =>
      line.split("|").slice(1, -1).map((c) => c.trim());
    const isSep = (row) => row.every((c) => /^:?-+:?$/.test(c));

    const firstRow = parseRow(tableRows[0]);
    const hasHeader = tableRows.length > 1 && isSep(parseRow(tableRows[1]));
    const dataStart = hasHeader ? 2 : 0;

    // `---:` right-aligns a column and `:---:` centers it, as in standard Markdown.
    const aligns = hasHeader ? parseRow(tableRows[1]).map((c) =>
      c.endsWith(":") ? (c.startsWith(":") ? "center" : "right") : "") : [];
    // Each data cell carries its column name, so phones can show a wide table as one card per row.
    const labels = hasHeader ? firstRow.map((c) => parseInlineMarkdown(c, contentPath).replace(/<[^>]+>/g, "")) : [];
    const cell = (tag, c, i) =>
      `<${tag}${aligns[i] ? ` class="is-${aligns[i]}"` : ""}${tag === "td" && labels[i] ? ` data-label="${escapeHtml(labels[i])}"` : ""}>${parseInlineMarkdown(c, contentPath)}</${tag}>`;

    const wide = hasHeader && firstRow.length >= 4;
    let t = `<div class="project-md-table-wrap${wide ? " is-wide" : ""}"><table class="project-md-table">`;
    if (hasHeader) {
      t += `<thead><tr>${firstRow.map((c, i) => cell("th", c, i)).join("")}</tr></thead>`;
    }
    t += "<tbody>";
    for (let i = dataStart; i < tableRows.length; i++) {
      const cells = parseRow(tableRows[i]);
      t += `<tr>${cells.map((c, j) => cell("td", c, j)).join("")}</tr>`;
    }
    t += "</tbody></table></div>";
    html.push(t);
    inTable = false; tableRows = [];
  };

  const closeCodeIfNeeded = () => {
    if (!inCode) return;
    const blockRenderers = { perf: renderPerfBlock, showcase: renderShowcaseBlock, carousel: renderCarouselBlock, stats: renderStatsBlock, survey: renderSurveyBlock, demo: renderDemoBlock, cards: renderCardsBlock, quote: renderQuoteBlock, links: renderLinksBlock };
    if (blockRenderers[codeLang]) {
      html.push(blockRenderers[codeLang](codeLines, contentPath));
      inCode = false; codeLang = "text"; codeLines = [];
      return;
    }
    const escaped = escapeHtml(codeLines.join("\n"));
    const langLabel = codeLang !== "text" ? escapeHtml(codeLang) : "";
    const blockClass = langLabel ? "project-code-block" : "project-code-block no-lang";
    const tooltip = langLabel || "copy";
    html.push(
      `<div class="${blockClass}">` +
      (langLabel ? `<span class="project-code-lang" aria-hidden="true">${langLabel}</span>` : ``) +
      `<div class="project-code-inner">` +
      `<pre class="project-code-pre"><code class="language-${codeLang}">${escaped}</code></pre>` +
      `<button class="project-code-copy" type="button" aria-label="${siteText('코드 복사', 'Copy code')}" data-lang="${tooltip}" data-tooltip="${tooltip}">` +
      `<img class="copy-icon" src="assets/icons/copy.svg" alt="" />` +
      `</button>` +
      `</div>` +
      `</div>`
    );
    inCode = false; codeLang = "text"; codeLines = [];
  };

  const closeMathIfNeeded = () => {
    if (!inMath) return;
    // Wrap in a div so KaTeX auto-render finds $$ ... $$ in one text node
    html.push(`<div class="project-math-block">$$\n${mathLines.join("\n")}\n$$</div>`);
    inMath = false; mathLines = [];
  };

  lines.forEach((rawLine) => {
    const line = rawLine.trimEnd();
    const trimmed = line.trim();

    // ── Inside code fence ──
    if (inCode) {
      if (trimmed.startsWith("```")) { closeCodeIfNeeded(); return; }
      codeLines.push(rawLine);
      return;
    }

    if (inCallout && !trimmed.startsWith(">")) closeCalloutIfNeeded();

    // ── Open code fence ──
    if (trimmed.startsWith("```")) {
      closeListIfNeeded();
      closeMathIfNeeded();
      const langMatched = trimmed.match(/^```([\w#+-]*)/);
      codeLang = normalizeFenceLanguage(langMatched ? langMatched[1] : "");
      inCode = true; codeLines = [];
      return;
    }

    // ── $$ math block delimiter ──
    if (trimmed === "$$") {
      if (inMath) { closeMathIfNeeded(); }
      else { closeListIfNeeded(); inMath = true; mathLines = []; }
      return;
    }

    // ── Inside math block ──
    if (inMath) { mathLines.push(rawLine); return; }

    // ── iframe block (raw HTML pass-through, responsive wrapper) ──
    if (inIframe) {
      iframeLines.push(trimmed);
      if (trimmed.includes("</iframe>")) closeIframeIfNeeded();
      return;
    }
    if (trimmed.startsWith("<iframe")) {
      closeListIfNeeded();
      closeMathIfNeeded();
      if (trimmed.includes("</iframe>")) {
        html.push(`<div class="project-md-iframe-wrap">${trimmed}</div>`);
      } else {
        inIframe = true; iframeLines = [trimmed];
      }
      return;
    }

    // ── Table rows ──
    if (inTable && !trimmed.startsWith("|")) closeTableIfNeeded();
    if (trimmed.startsWith("|")) {
      if (!inTable) { closeListIfNeeded(); closeMathIfNeeded(); inTable = true; tableRows = []; }
      tableRows.push(trimmed);
      return;
    }

    // ── Callout: consecutive "> text" lines form one highlighted box, each line a paragraph ──
    if (trimmed.startsWith(">")) {
      closeListIfNeeded();
      inCallout = true;
      const calloutText = trimmed.replace(/^>\s*/, "");
      if (calloutText) calloutLines.push(calloutText);
      return;
    }

    // ── A line with only <br> adds one blank line of space; ordinary blank lines add none ──
    if (/^<br\s*\/?>$/i.test(trimmed)) {
      closeListIfNeeded();
      html.push('<div class="project-md-spacer" aria-hidden="true"></div>');
      return;
    }

    if (!trimmed) { closeListIfNeeded(); return; }

    // ── Standalone image line → <figure>; ![caption](src) also shows the caption; {width=60%} or {width=400px} sets its size ──
    const imgWidth = trimmed.match(/\s*\{width=(\d+(?:%|px))\}$/);
    const imgLine = imgWidth ? trimmed.slice(0, imgWidth.index) : trimmed;
    const imgSrc = parseImageSourceFromLine(imgLine);
    if (imgSrc) {
      closeListIfNeeded();
      const resolved = resolveContentPath(imgSrc, contentPath);
      const caption = (imgLine.match(/^!\[([^\]]*)]\([^)]+\)$/)?.[1] || "").trim();
      const alt = escapeHtml(caption);
      const widthStyle = imgWidth ? ` style="width:${imgWidth[1]}"` : "";
      html.push(`<figure class="project-md-figure"><img class="project-md-img"${widthStyle} src="${resolved}" alt="${alt}" loading="lazy" decoding="async" />${caption ? `<figcaption class="project-md-caption">${parseInlineMarkdown(caption, contentPath)}</figcaption>` : ""}</figure>`);
      return;
    }

    const h4Matched = trimmed.match(/^####\s+(.+)$/);
    if (h4Matched) {
      closeListIfNeeded();
      html.push(`<h4 class="project-md-h4">${parseInlineMarkdown(h4Matched[1].trim(), contentPath)}</h4>`);
      return;
    }

    const h3Matched = trimmed.match(/^###\s+(.+)$/);
    if (h3Matched) {
      closeListIfNeeded();
      html.push(`<h3 class="project-md-h3">${parseInlineMarkdown(h3Matched[1].trim(), contentPath)}</h3>`);
      return;
    }

    const h2Matched = trimmed.match(/^##\s+(.+)$/);
    if (h2Matched) {
      closeListIfNeeded();
      html.push(`<h2 class="project-md-h2">${parseInlineMarkdown(h2Matched[1].trim(), contentPath)}</h2>`);
      return;
    }

    if (trimmed.startsWith("- ")) {
      if (listTag !== "ul") {
        closeListIfNeeded();
        html.push("<ul>");
        listTag = "ul";
      }
      html.push(`<li>${parseInlineMarkdown(trimmed.replace(/^-+\s*/, ""), contentPath)}</li>`);
      return;
    }

    // ── Numbered list; at most 3 digits so a sentence starting with a year ("2017. ...") stays a paragraph ──
    const olMatched = trimmed.match(/^(\d{1,3})\.\s+(.+)$/);
    if (olMatched) {
      if (listTag !== "ol") {
        closeListIfNeeded();
        html.push(olMatched[1] === "1" ? "<ol>" : `<ol start="${Number(olMatched[1])}">`);
        listTag = "ol";
      }
      html.push(`<li>${parseInlineMarkdown(olMatched[2], contentPath)}</li>`);
      return;
    }

    closeListIfNeeded();
    html.push(`<p>${parseInlineMarkdown(trimmed, contentPath)}</p>`);
  });

  closeListIfNeeded();
  closeCalloutIfNeeded();
  closeCodeIfNeeded();
  closeMathIfNeeded();
  closeIframeIfNeeded();
  closeTableIfNeeded();
  return html.join("");
}

function resolveContentPath(rawPath = "", contentPath = "") {
  const value = (rawPath || "").trim();
  if (!value) {
    return "";
  }
  if (/^(https?:)?\/\//i.test(value) || value.startsWith("data:")) {
    return value;
  }
  if (value.startsWith("assets/") || value.startsWith("projects/")) {
    return value;
  }
  if (value.startsWith("/")) {
    return value;
  }

  const contentDir = contentPath.includes("/")
    ? contentPath.slice(0, contentPath.lastIndexOf("/") + 1)
    : "";

  try {
    return new URL(value, new URL(contentDir, window.location.href)).href;
  } catch (error) {
    return `${contentDir}${value}`;
  }
}

function parseImageSourceFromLine(line = "") {
  const trimmed = line.trim();
  if (!trimmed) {
    return "";
  }

  const markdownImageMatched = trimmed.match(/!\[[^\]]*]\(([^)]+)\)/);
  if (markdownImageMatched) {
    return markdownImageMatched[1];
  }

  const keyImageMatched = trimmed.match(/^-\s*(image|hero|cover|thumbnail)\s*:\s*(.+)$/i);
  if (keyImageMatched) {
    return keyImageMatched[2];
  }

  if (
    /^(\.\/|\.\.\/|assets\/|projects\/|\/|https?:\/\/)/i.test(trimmed) &&
    /\.(png|jpe?g|webp|gif|svg|avif)(\?.*)?$/i.test(trimmed)
  ) {
    return trimmed;
  }

  return "";
}

function extractAllImageSources(lines = [], contentPath = "") {
  const sources = [];
  for (const rawLine of lines) {
    const source = parseImageSourceFromLine(rawLine);
    if (source) {
      sources.push(resolveContentPath(source, contentPath));
    }
  }
  return sources;
}
