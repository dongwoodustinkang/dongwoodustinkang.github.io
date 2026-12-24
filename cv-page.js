// CV viewer: draws every page of SITE_CONFIG.cv as a card, so replacing the PDF file updates this page too.
const PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.624/legacy/build/";
const pagesEl = document.getElementById("cv-pages");
const countEl = document.getElementById("cv-count");
const shareEl = document.getElementById("cv-share");
const toastEl = document.getElementById("cv-toast");

// Back returns to the page the visitor came from; opened directly, the link goes Home.
document.getElementById("cv-back").addEventListener("click", event => {
  const fromHere = document.referrer && new URL(document.referrer).origin === location.origin;
  if (!fromHere || history.length < 2 || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  history.back();
});

async function drawPages() {
  const pdfjs = await import(`${PDFJS}pdf.min.mjs`);
  pdfjs.GlobalWorkerOptions.workerSrc = `${PDFJS}pdf.worker.min.mjs`;
  const pdf = await pdfjs.getDocument(SITE_CONFIG.cv).promise;
  const pages = await Promise.all(Array.from({ length: pdf.numPages }, (_, index) => pdf.getPage(index + 1)));
  // Twice the screen's sharpness, so the small print stays crisp when pinched larger.
  const targetWidth = Math.min(2200, pagesEl.clientWidth * Math.max(window.devicePixelRatio || 1, 1) * 2);
  const sheets = pages.map(page => {
    const { width, height } = page.getViewport({ scale: 1 });
    const sheet = document.createElement("div");
    sheet.className = "cv-sheet";
    sheet.style.aspectRatio = `${width} / ${height}`;
    return sheet;
  });
  pagesEl.replaceChildren(...sheets);
  trackCurrentPage(sheets);
  for (const [index, page] of pages.entries()) {
    const viewport = page.getViewport({ scale: targetWidth / page.getViewport({ scale: 1 }).width });
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", siteText(`이력서 ${index + 1}쪽`, `CV page ${index + 1}`));
    await page.render({ canvas, viewport }).promise;
    sheets[index].append(canvas);
  }
}

// The counter shows the page that fills most of the screen; at the very bottom, always the last one.
function trackCurrentPage(sheets) {
  let queued = false;
  const update = () => {
    queued = false;
    const visible = sheets.map(sheet => {
      const { top, bottom } = sheet.getBoundingClientRect();
      return Math.min(bottom, innerHeight) - Math.max(top, 0);
    });
    const atEnd = scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    const current = atEnd ? sheets.length : visible.indexOf(Math.max(...visible)) + 1;
    countEl.textContent = `${current}/${sheets.length}`;
    countEl.setAttribute("aria-label", siteText(`전체 ${sheets.length}쪽 중 ${current}쪽`, `Page ${current} of ${sheets.length}`));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  countEl.hidden = false;
  update();
  applyLiquidGlass(countEl, { bezel: 18, shift: 22 });
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
}

let toastTimer;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2200);
}

// The device's own share sheet where there is one; elsewhere the link is copied.
shareEl.addEventListener("click", async () => {
  const url = location.origin + location.pathname;
  if (navigator.share) {
    try {
      await navigator.share({ title: document.title, url });
      return;
    } catch (error) {
      if (error.name === "AbortError") return; // closed without sharing
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    showToast(siteText("링크를 복사했습니다", "Link copied"));
  } catch (_) {
    showToast(siteText("링크를 복사하지 못했습니다", "Couldn't copy the link"));
  }
});

applyLiquidGlass(shareEl, { bezel: 20, shift: 24 });
// A shared link to this page, opened on a desktop, goes straight to the PDF (see opensCvPdf in shared.js).
if (opensCvPdf) location.replace(SITE_CONFIG.cv);
else drawPages().catch(error => {
  console.error("CV could not be drawn", error);
  const message = document.createElement("p");
  message.className = "cv-error";
  const link = document.createElement("a");
  link.href = SITE_CONFIG.cv;
  link.textContent = siteText("PDF로 열기", "Open the PDF");
  message.append(siteText("이력서를 표시하지 못했습니다. ", "The CV could not be displayed. "), link);
  pagesEl.replaceChildren(message);
}).finally(() => pagesEl.setAttribute("aria-busy", "false"));
