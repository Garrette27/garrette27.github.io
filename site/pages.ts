import type { Post } from './blog.ts'
import { cards, summary } from './cards.ts'
import { everyMix, playDay, TRUE_MINUTES, type Trouble } from './clock.ts'
import { education, jobs, lessons, person, projects, SITE, skills, SOURCE, work } from './facts.ts'
import { html, Markup } from './html.ts'
import { workOut } from './own-day.ts'

/** One program in the rule folder, shown with its comments dimmed. */
export type Program = { language: string; file: string; source: string }

export const PDF = 'cv/garrette-encomienda-cv.pdf'

/** The first page: the CV, for screens and for paper. Chrome prints the PDF from it. */
export function cv(): string {
  return page({
    title: `${person.name}, ${person.position}`,
    description: `${person.position} in ${person.place}. Work, projects and skills on one page.`,
    path: '',
    body: html`
<main class="cv" id="main">
  <header>
    <h1>${person.name}</h1>
    <p>${person.position} · ${person.place}</p>
    <p><a href="mailto:${person.email}">${person.email}</a> · ${address(person.github)}<span class="on-paper"> · ${address(SITE)}</span><span class="on-screen"> · <a href="${PDF}" download>Download PDF</a> · <a href="blog/">Blog</a></span></p>
  </header>

  <div class="column">
    <h2>Experience</h2>
    ${jobs.map(job => html`
    <section>
      <h3><span>${job.where} · ${job.title}</span> <span class="when">${job.from} – ${job.to ?? 'now'}</span></h3>
      ${job.clients && html`<p>For ${job.clients}. ${job.did.join(' ')}</p>`}
      ${job.to === null && work.map(item => html`
      <h4>${item.name}${item.link && html` · ${address(item.link)}`}</h4>
      <p>${item.what} <span class="tools">${item.tools}</span></p>
      ${item.did.length > 0 && html`<ul>${item.did.map(line => html`<li>${line}</li>`)}</ul>`}`)}
    </section>`)}
  </div>

  <div class="column">
    <h2>Projects</h2>
    <ul class="projects">${projects.map(project => html`
      <li><strong>${project.name}.</strong> ${project.what} <span class="tools">${project.tools}.</span>
        ${project.demo && projectLink('Demo', project.demo, project.name)} ${project.code && projectLink('Code', project.code, project.name)}</li>`)}
    </ul>

    <h2>Skills</h2>
    <dl class="skills">${skills.map(group => html`<div><dt>${group.where}</dt><dd>${group.what}</dd></div>`)}</dl>

    <h2>Education</h2>
    <dl>${education.map(school => html`<div><dt>${school.what}</dt><dd>${school.where}, ${school.when}</dd></div>`)}</dl>
  </div>
</main>`,
  })
}

/**
 * The time clock, one of the projects on the CV. `programs` starts with the rule in plain words, then
 * one program per language. `examples` is how many examples the rule has.
 */
export function clock(programs: Program[], examples: number): string {
  const languages = programs.length - 1
  const mixes = everyMix()
  const right = (way: 'quick' | 'lasting') => mixes.filter(mix => playDay(mix)[way].minutes === TRUE_MINUTES).length
  const atStart = new Set<Trouble>(['twice']) // the page opens on a day that already went wrong

  return page({
    title: `Break the time clock, by ${person.name}`,
    description: 'Switch on some trouble and see which time card survives.',
    path: 'clock/',
    script: true,
    body: html`
<header class="top"><a href="../">Back to the CV of ${person.name}</a></header>

<main id="main">
<section class="clock" id="clock">
  <div class="wrap">
    <h1>Break the time clock</h1>
    <p class="intro">At work I connect time clocks to an HR system. Clocks lose the internet, repeat themselves and send things late. Switch on some trouble, and two systems go through the same day. One makes up hours. The other never does.</p>

    <div class="machine" id="machine">
      <div class="result">
        <p class="truth"><strong>What Ana really did on Monday:</strong> in 08:00, out 12:00, in 13:00, out 17:00. That is 8 hours. She is made up, and so is her day.</p>
        <h2 class="unseen">The two time cards</h2>
        <div class="cards" id="cards">${cards(atStart)}</div>
        <p class="unseen" id="summary" role="status" tabindex="-1">${summary(atStart)}</p>
      </div>
      <form class="panel" id="trouble" autocomplete="off">
        <p class="face" hidden><span>Quezon City</span> <time class="now"></time></p>
        <fieldset>
          <legend>What goes wrong</legend>
          ${lessons.map(lesson => html`
          <label class="switch"><input type="checkbox" name="${lesson.trouble}"${atStart.has(lesson.trouble) && html` checked`}> <span>${lesson.happens}</span></label>`)}
        </fieldset>
        <p class="buttons"><button type="button" id="break">Break it all</button> <button type="button" id="fix">Fix it all</button></p>
        <noscript><p>The switches need JavaScript. Without it, the cards show what happens when every punch is sent twice.</p></noscript>
      </form>
    </div>

    <p class="tested"><strong>I test all ${mixes.length} mixes.</strong> The quick way gets ${right('quick')} right, one of them by accident. The way that lasts gets ${right('lasting')} right on its own. In the other ${mixes.length - right('lasting')} Ana forgot to time out, so it asks her, and then it is right too. <a id="report" href="${SOURCE}/issues/new">Found a wrong answer?</a> It becomes a new example that every program below has to pass, so each mistake makes the rule stronger. The word for that is antifragile.</p>

    <h3 class="lessons-title" id="lessons-title">What each trouble teaches</h3>
    <ul class="lessons" id="lessons" aria-labelledby="lessons-title">${lessons.map(lesson => html`
      <li data-trouble="${lesson.trouble}"${atStart.has(lesson.trouble) && html` class="on"`}>
        <p class="happens">${lesson.happens}</p>
        <p class="rule"><strong>${lesson.rule}</strong> <span>In the books: ${lesson.term}</span></p>
        <p class="at-work"><span class="label">At work</span> ${lesson.atWork}</p>
      </li>`)}
    </ul>
  </div>
</section>

<section class="one-rule" id="rule">
  <div class="wrap">
    <h2>One rule, ${inWords(languages)} languages</h2>
    <p class="intro">The rule that works out Ana’s card is written once, in plain words, with ${examples} examples. All ${inWords(languages)} programs have to give exactly those answers. Then they get 5,000 random messy days and have to agree with each other. If one of them differs, this site is not published. The limits in the rule are mine, for this page.</p>
    <div class="viewer">
      <div class="tabs" role="radiogroup" aria-label="Show the rule in">${programs.map((program, i) => html`
        <label><input type="radio" name="program"${i === 0 && html` checked`}> <span>${program.language}</span></label>`)}
      </div>
      ${programs.map(program => html`
      <figure>
        <pre tabindex="0" aria-label="${program.file}"><code>${dimComments(program)}</code></pre>
        <figcaption><a href="${SOURCE}/blob/main/rule/${program.file}">${program.file}</a>, ${program.source.trimEnd().split('\n').length} lines</figcaption>
      </figure>`)}
    </div>
    <div class="own-day" hidden>
      <div>
        <label for="own-day">Try a day of your own, in any order</label>
        <textarea id="own-day" rows="6" spellcheck="false" autocomplete="off">${OWN_DAY}</textarea>
      </div>
      <div>
        <p class="label" id="own-card-title">The card</p>
        <output id="own-card" for="own-day" aria-labelledby="own-card-title">${workOut(OWN_DAY)}</output>
      </div>
    </div>
  </div>
</section>
</main>`,
  })
}

const OWN_DAY = 'out 2026-03-02 17:00\nin 2026-03-02 08:00\nin 2026-03-02 13:00\nout 2026-03-02 12:00'

/** The rack at the top of the blog has a slot for each of its first hundred years. */
const FIRST_YEAR = 2027
const SLOTS = 100

/** The list of posts, newest first, under the year they were written in. */
export function blog(posts: Post[]): string {
  const years = Map.groupBy(posts, post => Number(post.date.slice(0, 4)))
  const rack = Array.from({ length: SLOTS }, (_, i) => FIRST_YEAR + i)
  const used = rack.filter(year => years.has(year)).length
  return page({
    title: `Blog of ${person.name}`,
    description: 'Notes on building software, kept in plain text.',
    path: 'blog/',
    body: html`
<header class="top"><a href="../">Back to the CV of ${person.name}</a></header>
<main class="wrap blog" id="main">
  <div class="sheet">
    <h1>Blog</h1>
    <div class="rack" role="img" aria-label="A rack with a slot for each year from ${FIRST_YEAR} to ${FIRST_YEAR + SLOTS - 1}. ${used} of ${SLOTS} ${used === 1 ? 'has' : 'have'} a card in it.">${rack.map(year => html`<i${years.has(year) && html` class="card"`}></i>`)}</div>
    <p class="span" aria-hidden="true"><span>${FIRST_YEAR}</span> <span class="label">A slot for each year</span> <span>${FIRST_YEAR + SLOTS - 1}</span></p>
    ${[...years].map(([year, written]) => html`
    <section>
      <h2 class="stamp">${year}</h2>
      <ul>${written.map(post => html`
        <li><h3><a href="../${post.path}">${post.title}</a></h3>
          <p>${post.summary}</p>
          <p class="label">${day(post.date)}</p></li>`)}
      </ul>
    </section>`)}
    <p>To hear about new posts, put <a href="feed.xml">the feed</a> in a feed reader.</p>
  </div>
</main>`,
  })
}

/** One post. `older` and `newer` are its neighbours, where there are any. */
export function post({ title, date, path, summary, body }: Post, older?: Post, newer?: Post): string {
  return page({
    title,
    description: summary,
    path,
    body: html`
<header class="top"><a href="../../">All posts</a></header>
<main class="wrap blog" id="main">
  <article class="sheet">
    <h1>${title}</h1>
    <p class="label">${person.name}, ${day(date)}</p>
    <div class="text">
${body}</div>
    ${(older || newer) && html`<nav aria-label="Other posts">
      ${older && html`<p>Older: <a href="../../../${older.path}">${older.title}</a></p>`}
      ${newer && html`<p>Newer: <a href="../../../${newer.path}">${newer.title}</a></p>`}
    </nav>`}
  </article>
</main>`,
  })
}

/** Every post in full, for feed readers. It is in the Atom format, a standard since 2005. */
export function feed(posts: Post[]): string {
  const at = (date: string) => `${date}T00:00:00Z`
  return '<?xml version="1.0" encoding="utf-8"?>\n' + html`<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">
  <title>Blog of ${person.name}</title>
  <id>${SITE}blog/</id>
  <link href="${SITE}blog/"/>
  <link rel="self" href="${SITE}blog/feed.xml"/>
  <updated>${at(posts[0].date)}</updated>
  <author><name>${person.name}</name></author>${posts.map(post => html`
  <entry>
    <title>${post.title}</title>
    <id>${SITE}${post.path}</id>
    <link href="${SITE}${post.path}"/>
    <published>${at(post.date)}</published>
    <updated>${at(post.date)}</updated>
    <content type="html" xml:base="${SITE}${post.path}">${String(post.body)}</content>
  </entry>`)}
</feed>
`
}

/** 2027-01-02 as a person writes it: 2 January 2027. */
function day(date: string): Markup {
  const words = new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' })
  return html`<time datetime="${date}">${words}</time>`
}

/** The picture that appears beside a shared link: 1200 by 630, photographed by print.sh. */
export function social(): string {
  return page({
    title: person.name,
    description: 'The picture shown beside links to this site.',
    path: 'social.html',
    body: html`
<main class="social" id="main">
  <div class="sheet">
    <h1><span>Garrette Jayson</span> <span>Encomienda</span></h1>
    <p class="stamps"><span class="stamp">In</span> <span>${person.position}, ${person.place}</span></p>
  </div>
</main>`,
  })
}

/** Shown by GitHub Pages for any address that does not exist. */
export function missing(): string {
  return page({
    title: 'No card in this slot',
    description: 'This page does not exist.',
    path: '404.html',
    root: '/',
    body: html`
<main class="wrap missing" id="main">
  <div class="sheet">
    <h1>No card in this slot</h1>
    <p>The page you asked for does not exist, or it has moved. <a href="/">Go to the CV</a></p>
  </div>
</main>`,
  })
}

/** Sends visitors of the CV's first address, /cv/, on to the page it has now. */
export function moved(): string {
  return page({
    title: `${person.name}, ${person.position}`,
    description: 'The CV is now the first page of this site.',
    path: 'cv/',
    goTo: '../',
    body: html`
<main class="wrap missing" id="main">
  <div class="sheet">
    <h1>The CV has moved</h1>
    <p><a href="../">Go to the CV</a></p>
  </div>
</main>`,
  })
}

type Page = { title: string; description: string; path: string; body: Markup; script?: boolean; root?: string; goTo?: string }

/** The frame around every page. `root` leads from the page back to the top folder. `goTo` opens another page at once. */
function page({ title, description, path, body, script = false, goTo, root = '../'.repeat(path.split('/').length - 1) }: Page): string {
  return '<!doctype html>\n' + html`<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">${goTo && html`
<meta http-equiv="refresh" content="0; url=${goTo}">`}
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}social.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" href="${root}blog/feed.xml" type="application/atom+xml" title="Blog">
<link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
<link rel="preload" href="${root}fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}style.css">
${script && html`<script type="module" src="${root}site/main.js"></script>`}
</head>
<body>
<a class="skip" href="#main">Skip to the content</a>
${body}
</body>
</html>
`
}

/** Comments in grey, so the code stands out. Knows the comment marks of the languages in rule/. */
function dimComments({ file, source }: Program): Markup[] {
  const marks = file.endsWith('.sql') ? /(?<=^|\s)--.*/gm
    : /\.(py|txt)$/.test(file) ? /"""[^]*?"""|(?<=^|\s)#.*/gm
      : /\/\*\*[^]*?\*\/|(?<=^|\s)\/\/.*/gm
  const pieces: Markup[] = []
  let end = 0
  for (const { 0: comment, index } of source.trimEnd().matchAll(marks)) {
    pieces.push(html`${source.slice(end, index)}<i>${comment}</i>`)
    end = index + comment.length
  }
  return [...pieces, html`${source.trimEnd().slice(end)}`]
}

const withoutHttps = (url: string) => url.replace('https://', '').replace(/\/$/, '')

/** A link that shows its own address, so that it also works on paper. */
const address = (url: string) => html`<a href="${url}">${withoutHttps(url)}</a>`

/** One word on screen. Paper also gets the address, and screen readers the name of the project. */
const projectLink = (word: string, url: string, project: string) =>
  html`<a href="${url}">${word}<span class="unseen on-screen"> of ${project}</span><span class="on-paper">: ${withoutHttps(url)}</span></a>`

const inWords = (count: number) => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][count] ?? String(count)
