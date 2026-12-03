import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'

const root = new URL('../', import.meta.url)
const contentDir = new URL('content/', root)
const outputDir = new URL('dist/', root)
const siteName = 'yantao'
const githubProfile = 'https://github.com/RtimesC'
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char])
const dateFormat = new Intl.DateTimeFormat('en', {
  year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
})
const articleUrl = entry => `/articles/${entry.slug}/`
const dateLabel = date => dateFormat.format(new Date(date))
const icon = name => {
  const paths = {
    arrow: '<path d="M4 8h8m-3-3 3 3-3 3"/>',
    external: '<path d="M5 11 11 5M6 5h5v5"/>',
    back: '<path d="M12 8H4m3-3L4 8l3 3"/>',
  }
  return `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
}

const files = (await readdir(contentDir)).filter(name => name.endsWith('.json')).sort()
const entries = await Promise.all(files.map(async file =>
  JSON.parse(await readFile(new URL(file, contentDir), 'utf8'))))
const entryBySlug = new Map(entries.map(entry => [entry.slug, entry]))
for (const entry of entries) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug) ||
      !['project', 'note'].includes(entry.type) ||
      (entry.type === 'project' && !/^[a-z][a-z -]*$/i.test(entry.category ?? '')) ||
      ![entry.title, entry.summary, entry.topic].every(value => typeof value === 'string' && value.trim()) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(entry.date) ||
      Number.isNaN(Date.parse(entry.date)) ||
      !entry.sections.length || !Array.isArray(entry.sources) ||
      (entry.related && !entryBySlug.has(entry.related))) {
    throw new Error(`Invalid entry: ${entry.slug}`)
  }
  for (const source of entry.sources) {
    if (!source.label || new URL(source.url).protocol !== 'https:') {
      throw new Error(`Invalid source in ${entry.slug}`)
    }
  }
}
if (entries.length !== entryBySlug.size) throw new Error('Duplicate content slug')

function layout(title, description, body) {
  const pageTitle = title ? `${title} — ${siteName}` : 'yantao — Build. Share.'
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0b0b12">
  <meta name="description" content="${escape(description)}">
  <meta property="og:title" content="${escape(pageTitle)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:type" content="${title ? 'article' : 'website'}">
  <title>${escape(pageTitle)}</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/site.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="shell header-inner">
      <a href="/" class="brand" aria-label="Yantao home">yantao<span>.</span></a>
      <nav aria-label="Main navigation">
        <a href="/#work">Work</a>
        <a href="/#notes">Notes</a>
        <a href="/about/">About</a>
      </nav>
      <a class="header-github" href="${githubProfile}">GitHub ${icon('external')}</a>
    </div>
  </header>
  ${body}
  <footer class="site-footer">
    <div class="shell footer-inner">
      <a href="/" class="brand" aria-label="Yantao home">yantao<span>.</span></a>
      <a href="${githubProfile}">Find me on GitHub ${icon('external')}</a>
    </div>
  </footer>
  <script src="/site.js" type="module"></script>
</body>
</html>`
}

function projectArt(art) {
  switch (art) {
    case 'reasonnav':
      return '<div class="project-art art-reasonnav" aria-hidden="true"><img src="/reasonnav.webp" alt="" width="900" height="600" loading="lazy"></div>'
    case 'book':
      return '<div class="project-art art-book" aria-hidden="true"><div class="book-sheet"><span></span><span></span><span></span><span></span></div><div class="book-sheet"><span></span><span></span><span></span><span></span></div><div class="book-sheet"><span></span><span></span><span></span><span></span></div></div>'
    case 'navida':
      return '<div class="project-art art-navida" aria-hidden="true"><div class="nav-grid"></div><div class="nav-route"><i></i><i></i><i></i><i></i></div></div>'
    default:
      return '<div class="project-art art-default" aria-hidden="true"></div>'
  }
}

const projects = entries.filter(entry => entry.type === 'project')
const categories = [...new Set(projects.map(entry => entry.category))]
const notes = entries.filter(entry => entry.type === 'note')
  .sort((first, second) => second.date.localeCompare(first.date))

const home = layout('', 'Projects and notes by Yantao on robotics, software, and the joy of making things.', `
  <main id="main">
    <section class="hero">
      <div class="shell hero-inner">
        <div class="hero-copy">
          <h1>Build.<br><em>Share.</em></h1>
          <div class="hero-actions">
            <a class="button hero-link" href="#work">Explore work ${icon('arrow')}</a>
          </div>
        </div>
        <div class="hero-art" aria-hidden="true">
          <canvas id="hero-particles"></canvas>
        </div>
      </div>
    </section>
    <section id="work" class="shell section" aria-labelledby="work-title">
      <div class="section-heading" data-reveal>
        <h2 id="work-title">Selected work<span>.</span></h2>
        ${categories.length > 1 ? `<div class="work-filters" role="group" aria-label="Filter projects" hidden>
          <button type="button" data-filter="" aria-pressed="true">All</button>
          ${categories.map(category => `<button type="button" data-filter="${escape(category)}" aria-pressed="false">${escape(category)}</button>`).join('')}
        </div>` : ''}
      </div>
      <p class="visually-hidden" id="project-status" role="status"></p>
      <div class="projects">
        ${projects.map(entry => `
          <article class="project-card" data-category="${escape(entry.category)}" data-reveal>
            <a href="${articleUrl(entry)}">
              ${projectArt(entry.art)}
              <div class="card-body">
                <p class="entry-topic">${escape(entry.topic)}</p>
                <h3>${escape(entry.title)}</h3>
                <p>${escape(entry.summary)}</p>
                <span class="card-arrow">${icon('arrow')}</span>
              </div>
            </a>
          </article>`).join('')}
      </div>
    </section>
    <section id="notes" class="shell section notes-section" aria-labelledby="notes-title">
      <div class="section-heading" data-reveal>
        <h2 id="notes-title">Notes<span>.</span></h2>
        <p>Ideas, experiments, and things worth remembering.</p>
      </div>
      <div class="notes">
        ${notes.map(entry => `
          <article class="note" data-reveal>
            <a href="${articleUrl(entry)}">
              <div class="note-meta">
                <p class="entry-topic">${escape(entry.topic)}</p>
                <time datetime="${entry.date}">${dateLabel(entry.date)}</time>
              </div>
              <div>
                <h3>${escape(entry.title)}</h3>
                <p>${escape(entry.summary)}</p>
              </div>
              <span class="note-arrow">${icon('arrow')}</span>
            </a>
          </article>`).join('')}
      </div>
    </section>
    <section class="shell section about-section" data-reveal aria-labelledby="about-title">
      <div>
        <h2 id="about-title">A little about me<span>.</span></h2>
        <p>I study mechatronics and like building things at the intersection of robots and software.</p>
      </div>
      <a class="button button-outline" href="/about/">About me ${icon('arrow')}</a>
    </section>
  </main>`)

function article(entry) {
  const project = entry.type === 'project'
  const related = entryBySlug.get(entry.related)
  const back = `/#${project ? 'work' : 'notes'}`
  return layout(entry.title, entry.summary, `
  <main id="main" class="shell reading-shell">
    <a class="back-link" href="${back}">${icon('back')} ${project ? 'Selected work' : 'Notes'}</a>
    <article class="reading">
      <header class="reading-header">
        <div class="reading-meta">
          <span class="entry-topic">${escape(entry.topic)}</span>
          <time datetime="${entry.date}">${dateLabel(entry.date)}</time>
        </div>
        <h1>${escape(entry.title)}</h1>
        <p>${escape(entry.summary)}</p>
      </header>
      ${project ? projectArt(entry.art) : ''}
      ${entry.art === 'reasonnav' ? '<p class="art-credit">Concept illustration</p>' : ''}
      <div class="reading-body">
        ${entry.sections.map(section => `
          <section>
            <h2>${escape(section.title)}</h2>
            ${section.paragraphs.map(paragraph => `<p>${escape(paragraph)}</p>`).join('')}
          </section>`).join('')}
        ${entry.sources.length ? `
          <section class="sources">
            <h2>Sources</h2>
            <ul>
              ${entry.sources.map(source => `<li><a href="${escape(source.url)}">${escape(source.label)} ${icon('external')}</a></li>`).join('')}
            </ul>
          </section>` : ''}
        ${related ? `<p><a href="${articleUrl(related)}">Explore ${escape(related.title)} ${icon('arrow')}</a></p>` : ''}
      </div>
    </article>
  </main>`)
}

const about = layout('About', 'About Yantao and this personal developer journal.', `
  <main id="main" class="shell reading-shell">
    <a class="back-link" href="/">${icon('back')} Home</a>
    <article class="reading">
      <header class="reading-header">
        <h1>Hi, I’m Yantao<span>.</span></h1>
        <p>I’m a mechatronics student at Xi’an Jiaotong-Liverpool University. I’m curious about how robots see, interpret instructions, and decide where to go next.</p>
      </header>
      <div class="reading-body">
        <section>
          <h2>Why I keep this journal</h2>
          <p>I want to become a capable developer by doing useful, interesting things. This is where I share the work, the thinking behind it, and the little moments that make building fun.</p>
        </section>
        <section>
          <h2>How it grows</h2>
          <p>Codex helps build and maintain this site and turn project material into entries. I review and edit the site myself as it evolves.</p>
        </section>
        <p><a href="${githubProfile}">Find my projects on GitHub ${icon('external')}</a></p>
      </div>
    </article>
  </main>`)

const notFound = layout('Page not found', 'This page could not be found.', `
  <main id="main" class="shell reading-shell">
    <article class="reading">
      <header class="reading-header"><h1>Page not found<span>.</span></h1></header>
      <a class="button button-primary" href="/">Back to the journal ${icon('arrow')}</a>
    </article>
  </main>`)

async function writePage(path, html) {
  const target = new URL(path, outputDir)
  await mkdir(new URL('.', target), { recursive: true })
  await writeFile(target, html)
}

await rm(outputDir, { recursive: true, force: true })
await mkdir(outputDir, { recursive: true })
await cp(new URL('public/', root), outputDir, { recursive: true })
await Promise.all([
  writePage('index.html', home),
  writePage('about/index.html', about),
  writePage('404.html', notFound),
  ...entries.map(entry => writePage(`articles/${entry.slug}/index.html`, article(entry))),
])
console.log(`Built ${entries.length + 3} pages in dist/.`)
