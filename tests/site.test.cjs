// No packages required: run `node --test tests/site.test.cjs` from the repository root.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const context = vm.createContext({
  URL,
  window: { location: { href: 'http://localhost/project-detail.html' } },
  siteText: (ko, en) => ko,
});
for (const file of ['site-config.js', 'markdown.js', 'project-data.js']) {
  vm.runInContext(read(file), context, { filename: file });
}
const config = vm.runInContext('SITE_CONFIG', context);
const registry = JSON.parse(read('projects/projects.json'));

function localAssetExists(url, contentPath = '') {
  if (!url || /^(?:mailto:|data:|#)/.test(url)) return;
  const resolved = new URL(context.resolveContentPath(url, contentPath), 'http://localhost/');
  if (resolved.origin !== 'http://localhost') return;
  const localPath = decodeURIComponent(resolved.pathname).replace(/^\//, '');
  assert.ok(fs.existsSync(path.join(root, localPath)), `Missing local asset: ${url} (${contentPath})`);
}

test('registry has unique URLs, valid categories, explicit years, and both translations', () => {
  const slugs = new Set();
  for (const project of registry) {
    assert.match(project.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(!slugs.has(project.slug), `Duplicate slug: ${project.slug}`);
    slugs.add(project.slug);
    assert.ok(config.categories.some(category => category.value === project.category));
    assert.match(project.year, /^\d{4}$/);
    if (project.period) {
      assert.match(project.period, /^\d{4}-\d{4}$/);
      assert.ok(context.projectYears(project).includes(project.year), `year must fall inside period: ${project.slug}`);
    }
    assert.match(project.content, /^projects\/.+\.md$/);
    for (const file of [project.content, project.content.replace(/\.md$/, '.en.md')]) {
      const markdown = read(file);
      const metadata = context.parseFrontmatter(markdown);
      assert.ok(metadata.title, `Missing title: ${file}`);
      assert.ok(metadata.affiliation, `Missing affiliation: ${file}`);
      localAssetExists(metadata.thumbnail, file);
      const sections = context.parseMarkdownSections(context.stripFrontmatter(markdown));
      const show = sections.filter(section => section.key === 'show').flatMap(section => section.lines);
      for (const image of context.extractAllImageSources(show, file)) localAssetExists(image, file);
      metadata.links.forEach(link => { assert.ok(link.label); localAssetExists(link.url, file); });
      for (const section of sections.filter(section => section.key !== 'show')) {
        const html = context.markdownLinesToHtml(section.lines, file);
        assert.ok(html || !section.lines.some(line => line.trim()), `Missing content: ${file}/${section.title}`);
        for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) localAssetExists(match[1], file);
      }
    }
  }
});

test('page dependencies and CV exist; HTML IDs are unique', () => {
  for (const file of ['index.html', 'projects.html', 'project-detail.html']) {
    const html = read(file);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(ids.length, new Set(ids).size, `Duplicate ID in ${file}`);
    for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) localAssetExists(match[1]);
    assert.equal((html.match(/id="site-navigation"/g) || []).length, 1);
  }
  localAssetExists(config.cv);
});

test('the CV viewer has its files, and the menu and Home button open it', () => {
  const html = read('cv.html');
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) localAssetExists(match[1]);
  for (const [, id] of read('cv-page.js').matchAll(/getElementById\("([^"]+)"\)/g)) assert.ok((html + read('shared.js')).includes(`id="${id}"`), `Missing #${id}`);
  assert.equal(config.navigation.find(item => item.key === 'cv').href, 'cv.html');
  assert.ok(read('index.html').includes('href="cv.html"'));
});

test('Markdown section parser keeps code-fenced headings inside code', () => {
  const sections = context.parseMarkdownSections('## Example\n```md\n## A code sample\n```\n## Result\nDone');
  assert.equal(sections.length, 2);
  assert.ok(sections[0].lines.includes('## A code sample'));
  assert.equal(sections[1].title, 'Result');
});

test('rendering preserves code, tables, math, links, and videos', () => {
  const source = '#### Heading\n**Bold** and [Paper](https://example.com)\n\n| A | B |\n| - | - |\n| 1 | 2 |\n\n```swift\nlet value = "<tag>"\n```\n\n$$\nx^2\n$$\n<iframe src="https://www.youtube.com/embed/example"></iframe>';
  const html = context.markdownLinesToHtml(source.split('\n'));
  for (const expected of ['<h4', '<strong>Bold</strong>', 'href="https://example.com"', '<table', '<th>A</th>', '&lt;tag&gt;', 'language-swift', 'project-code-copy', 'project-math-block', 'project-md-iframe-wrap']) assert.ok(html.includes(expected), expected);
});

test('perf compare and step lines become a slider and a process diagram', () => {
  const html = context.markdownLinesToHtml(['```perf', 'tab: A', 'compare: assets/a.png | assets/b.png | Raw | Clean', 'caption: **Raw** → **Clean**', 'tab: B', 'step: One | x', 'step: Two | y', '```']);
  assert.ok(html.includes('class="perf-compare-before" src="assets/a.png"') && html.includes('<div class="perf-compare-after"><img src="assets/b.png"'));
  assert.ok(html.includes('role="slider"') && html.includes('perf-caption') && html.includes('<strong>Raw</strong>'));
  assert.equal((html.match(/class="perf-step"/g) || []).length, 2);
});

test('a showcase fence becomes a figure with a pill toggle', () => {
  const html = context.markdownLinesToHtml(['```showcase', 'tab: One', 'image: assets/a.svg | Alt A', 'caption: Cap', 'text: Some **bold**', 'tab: Two', 'image: assets/b.svg | Alt B', '```']);
  assert.equal((html.match(/class="showcase-tab"/g) || []).length, 2);
  assert.ok(html.includes('src="assets/a.svg" alt="Alt A"') && html.includes('<figcaption>Cap</figcaption>') && html.includes('<strong>bold</strong>'));
  assert.ok(/showcase-figure" id="[^"]+-1" aria-hidden="true"/.test(html));
});

test('a carousel fence becomes cards with video, image and demo media', () => {
  const html = context.markdownLinesToHtml(['```carousel', 'item: Clip', 'video: assets/a.mp4 | assets/a.jpg', 'text: Some **bold**', 'item: Photo', 'image: assets/b.jpg | Alt B', 'item: Model', 'demo: assets/demos/c.html | Model C', '```']);
  assert.equal((html.match(/class="media-card /g) || []).length, 3);
  assert.ok(html.includes('<source src="assets/a.mp4" type="video/mp4" />') && html.includes('poster="assets/a.jpg"'));
  assert.ok(html.includes('<img src="assets/b.jpg" alt="Alt B"') && html.includes('<iframe src="assets/demos/c.html" title="Model C"'));
  assert.ok(html.includes('<strong>Clip.</strong> Some <strong>bold</strong>'));
});

test('a stats fence becomes big numbers; a carousel card can be narrow', () => {
  const html = context.markdownLinesToHtml(['```stats', 'stat: Average | 31 | tools', '```', '```carousel', 'item: Photo', 'size: narrow', 'image: assets/b.jpg', '```']);
  assert.ok(html.includes('<ul class="project-md-stats"><li><span class="stats-label">Average</span> <strong class="stats-value">31</strong> <span class="stats-label">tools</span></li></ul>'));
  assert.ok(html.includes('class="media-card is-image is-narrow"'));
});

test('a survey fence becomes chart cards, a finding and quotes', () => {
  const html = context.markdownLinesToHtml(['```survey', 'chart: Why | note | bar', 'axis: 0 20 40', 'bar: Share | 30', 'bar: Chat | 10', 'finding: Found', 'title: **40.8%** copied', 'figure: 40.8% | Memo', 'quote: Too many results.', '```']);
  assert.ok(html.includes('survey-chart is-bar') && html.includes('--size:75%;background:#ff6126') && html.includes('--size:25%;background:#e2e3e8'));
  assert.ok(html.includes('<p class="survey-title"><strong>40.8%</strong> copied</p>') && html.includes('<strong>40.8%</strong> <span>Memo</span>'));
  assert.ok(html.includes('\u201cToo many results.\u201d</blockquote>'));
});

test('a cards fence becomes text, fact and reference cards', () => {
  const html = context.markdownLinesToHtml(['```cards', 'card: ONE | Title', 'text: Some **bold**', 'card: | Facts', 'fact: TAM | $5.6B', 'link: Paper | https://example.com/a | arXiv', 'link: Post | | AWS', '```']);
  assert.ok(html.includes('<p class="md-card-label">ONE</p><p class="md-card-title">Title</p><p>Some <strong>bold</strong></p>'));
  assert.ok(html.includes('<dt>TAM</dt><dd>$5.6B</dd>'));
  assert.ok(html.includes('<a href="https://example.com/a" target="_blank" rel="noreferrer">Paper</a> <span>arXiv</span>') && html.includes('<li>Post <span>AWS</span></li>'));
});

test('a demo fence leaves a named box for its script', () => {
  assert.equal(context.markdownLinesToHtml(['```demo', 'name: goget', '```']), '<div class="project-demo" data-demo="goget"></div>');
});

test('a quote fence becomes a quote card with a caption', () => {
  const html = context.markdownLinesToHtml(['```quote', 'text: We chose **TinyCNN**.', 'by: Team decision', '```']);
  assert.ok(html.includes('<figure class="project-md-quote"><blockquote><p>\u201cWe chose <strong>TinyCNN</strong>.\u201d</p></blockquote><figcaption>Team decision</figcaption></figure>'));
});

test('mobile lines give phones a narrower figure, and wide tables get column labels', () => {
  const show = context.markdownLinesToHtml(['```showcase', 'tab: A', 'image: assets/a.svg | Alt', 'mobile: assets/a-mobile.svg', '```']);
  assert.ok(show.includes('<picture><source media="(max-width: 700px)" srcset="assets/a-mobile.svg" /><img src="assets/a.svg" alt="Alt"'));
  const table = context.markdownLinesToHtml(['| Name | A | B | C |', '| --- | --- | --- | --- |', '| x | 1 | 2 | 3 |']);
  assert.ok(table.includes('project-md-table-wrap is-wide') && table.includes('<td data-label="B">2</td>'));
});

test('a links fence becomes a dark panel of grouped links', () => {
  const html = context.markdownLinesToHtml(['```links', 'year: 2025', 'group: Papers', 'item: Paper A | https://example.org/a | Venue', 'group: Patent', 'item: Patent B | | 10-1', '```']);
  assert.ok(html.includes('<span class="links-year">2025</span>') && html.includes('<h3>Papers</h3>'));
  assert.ok(html.includes('href="https://example.org/a" target="_blank" rel="noreferrer">Paper A'));
  assert.ok(html.includes('<span class="links-title">Patent B</span><span class="links-note">10-1</span>'));
});

test('table separator colons set column alignment', () => {
  const html = context.markdownLinesToHtml(['| A | B | C |', '| --- | ---: | :---: |', '| x | 1 | y |']);
  assert.ok(html.includes('<th>A</th>') && html.includes('<th class="is-right">B</th>') && html.includes('<td class="is-center" data-label="C">y</td>'));
});

test('a perf fence becomes a tabbed bar chart instead of a code block', () => {
  const html = context.markdownLinesToHtml(['```perf', 'tab: A', 'title: T', 'bar: Four | 96.67 | best', 'bar: Goal | 80.00 | target', 'summary: up **+23.73%p**', 'tab: B', 'image: assets/x.png | alt', '```']);
  assert.ok(!html.includes('project-code-block'));
  assert.equal((html.match(/role="tab"/g) || []).length, 2);
  assert.ok(html.includes('perf-bar is-best') && html.includes('--value: 96.67%') && html.includes('96.67%</span>'));
  assert.ok(html.includes('perf-bar is-target') && html.includes('<strong>+23.73%p</strong>'));
  assert.ok(html.includes('src="assets/x.png"') && /role="tabpanel"[^>]*hidden/.test(html));
});

test('body images between paragraphs become figures with optional captions', () => {
  const html = context.markdownLinesToHtml(['Before', '', '![Result <chart>](assets/images/a.png)', '', 'assets/images/b.png', '', 'After']);
  assert.ok(html.includes('alt="Result &lt;chart&gt;"'));
  assert.ok(html.includes('<figcaption class="project-md-caption">Result &lt;chart&gt;</figcaption>'));
  assert.equal((html.match(/<figure/g) || []).length, 2);
  assert.equal((html.match(/<figcaption/g) || []).length, 1);
});

test('body images accept an optional width', () => {
  const html = context.markdownLinesToHtml(['![Chart](assets/images/a.png){width=60%}', '', 'assets/images/b.png {width=400px}']);
  assert.ok(html.includes('style="width:60%" src="assets/images/a.png"'));
  assert.ok(html.includes('<figcaption class="project-md-caption">Chart</figcaption>'));
  assert.ok(html.includes('style="width:400px" src="assets/images/b.png"'));
});

test('numbered lines become ordered lists; a year-led sentence stays a paragraph', () => {
  const html = context.markdownLinesToHtml(['Intro', '1. One', '2. **Two**', '- Dot', 'After', '', '3. Three', '', '2017. A year']);
  assert.ok(html.includes('<p>Intro</p><ol><li>One</li><li><strong>Two</strong></li></ol><ul><li>Dot</li></ul><p>After</p>'));
  assert.ok(html.includes('<ol start="3"><li>Three</li></ol>'));
  assert.ok(html.includes('<p>2017. A year</p>'));
});

test('consecutive > lines become one callout with inline formatting', () => {
  const html = context.markdownLinesToHtml(['- Item', '> **First** <b>', '>', '>Second', 'After', '', '> Third', '>']);
  assert.ok(html.includes('<ul><li>Item</li></ul><blockquote class="project-md-callout"><p><strong>First</strong> &lt;b&gt;</p><p>Second</p></blockquote><p>After</p>'));
  assert.ok(html.endsWith('<blockquote class="project-md-callout"><p>Third</p></blockquote>'));
  assert.equal(context.markdownLinesToHtml(['>']), '');
  assert.ok(context.markdownLinesToHtml(['```', '> code', '```']).includes('&gt; code'));
});

test('a line with only <br> adds a spacer; blank lines and <br> in code do not', () => {
  const spacer = '<div class="project-md-spacer" aria-hidden="true"></div>';
  assert.equal(context.markdownLinesToHtml(['A', '<br>', '<br/>', 'B']), `<p>A</p>${spacer}${spacer}<p>B</p>`);
  assert.equal(context.markdownLinesToHtml(['A', '', '', 'B']), '<p>A</p><p>B</p>');
  assert.ok(!context.markdownLinesToHtml(['```', '<br>', '```']).includes('project-md-spacer'));
});

test('\\n in a title breaks the line on the card only', () => {
  const { title, cardTitle } = context.titleVariants('First line.\\nWi-Fi system ');
  assert.equal(title, 'First line. Wi-Fi system');
  assert.equal(cardTitle, 'First line.\nWi\u2060-\u2060Fi system');
});

test('subtitle is the first Head 1 outside code blocks', () => {
  assert.equal(context.parseSubtitle('```md\n# Code\n```\n## Show\n# First\n# Second'), 'First');
  assert.equal(context.parseSubtitle('## Overview\n#### Not a subtitle'), '');
});

test('gallery and inline images resolve relative to Markdown, not the page', () => {
  assert.equal(context.resolveContentPath('assets/images/example.png', 'projects/sample.md'), 'assets/images/example.png');
  assert.equal(context.resolveContentPath('../assets/images/example.png', 'projects/sample.md'), 'http://localhost/assets/images/example.png');
  assert.equal(context.parseImageSourceFromLine('![Figure](../assets/images/example.png)'), '../assets/images/example.png');
});

