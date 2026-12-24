// Project registry = order/category/year/path. Markdown = all visible content.
async function fetchText(path) {
  const response = await fetch(path, { cache: "no-cache" });
  if (!response.ok) throw new Error(`Unable to load ${path} (${response.status})`);
  return response.text();
}

async function loadProjectRegistry() {
  return JSON.parse(await fetchText("projects/projects.json"));
}

function parseFrontmatter(markdown) {
  const metadata = { title: "", author: "", affiliation: "", venue: "", thumbnail: "", links: [] };
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return metadata;
  let inLinks = false;
  for (const raw of match[1].split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const link = inLinks && line.match(/^[-*]\s+([^:]+):\s*(.*)$/);
    if (link) { metadata.links.push({ label: link[1].trim(), url: link[2].trim() }); continue; }
    const field = line.match(/^([^:]+):\s*(.*)$/);
    if (!field) continue;
    const key = field[1].trim().toLowerCase();
    inLinks = key === "links";
    if (key in metadata && key !== "links") metadata[key] = field[2].trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  return metadata;
}

function stripFrontmatter(markdown) {
  return markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\s*\r?\n?/, "");
}

function parseMarkdownSections(markdown) {
  const sections = [];
  let current = null;
  let inCode = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (line.trim().startsWith("```")) inCode = !inCode;
    const heading = !inCode && line.match(/^##\s+(.+)$/);
    if (heading) {
      current = { title: heading[1].trim(), key: heading[1].trim().toLowerCase(), lines: [] };
      sections.push(current);
    } else if (current) current.lines.push(line);
  }
  return sections;
}

// The first `# ` heading (outside code blocks) is the subtitle under the detail page title.
function parseSubtitle(markdown) {
  let inCode = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (line.trim().startsWith("```")) inCode = !inCode;
    const heading = !inCode && line.match(/^#\s+(.+)$/);
    if (heading) return heading[1].trim();
  }
  return "";
}

// `\n` in `title:` breaks the line on the project card; everywhere else the title stays on one line.
// Hyphenated words such as "Wi-Fi" are kept whole on the card (U+2060 = no break here).
function titleVariants(title) {
  const lines = title.split("\\n").map(line => line.trim()).filter(Boolean);
  return {
    title: lines.join(" "),
    cardTitle: lines.join("\n").replace(/(\w)-(?=\w)/g, "$1\u2060-\u2060")
  };
}

async function loadProjectContent(entry) {
  const path = localizedContentPath(entry.content);
  const markdown = await fetchText(path);
  const metadata = parseFrontmatter(markdown);
  if (!metadata.title) throw new Error(`Missing title: ${path}`);
  const body = stripFrontmatter(markdown);
  const sections = parseMarkdownSections(body);
  const galleryLines = sections.filter(section => section.key === "show").flatMap(section => section.lines);
  const images = extractAllImageSources(galleryLines, path);
  // Works card image comes from `thumbnail:`; the `## Show` images belong to the detail page only.
  const thumbnail = metadata.thumbnail ? resolveContentPath(metadata.thumbnail, path) : images[0] || "";
  return { ...entry, ...metadata, ...titleVariants(metadata.title), subtitle: parseSubtitle(body), sections, images, thumbnail, contentPath: path };
}

// Shown on cards and the detail page: `period` ("2024-2025") when set, otherwise `year`.
function projectPeriod(project) {
  return project.period || project.year;
}

// Every year a project spans, for the Year filter: "2024-2025" → ["2024", "2025"].
function projectYears(project) {
  const range = String(project.period || "").match(/^(\d{4})\s*[-–]\s*(\d{4})$/);
  if (!range) return [project.year].filter(Boolean);
  const years = [];
  for (let year = Number(range[1]); year <= Number(range[2]); year += 1) years.push(String(year));
  return years;
}

function projectOrganization(project) {
  return /Korea Electronics? Technology Institute/i.test(project.affiliation)
    ? siteText("한국전자기술연구원(KETI)", "Korea Electronics Technology Institute (KETI)")
    : project.affiliation;
}
