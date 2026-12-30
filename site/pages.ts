import { cards, summary } from './cards.ts'
import { everyMix, playDay, TRUE_MINUTES, type Trouble } from './clock.ts'
import { education, frameworks, jobs, lessons, person, projects, SITE, skills, SOURCE, stillIn, timedOut, work } from './facts.ts'
import { html, Markup } from './html.ts'
import { workOut } from './own-day.ts'

/** What the build counted, so these numbers are never out of date. */
export type Measured = { examples: number; kilobytes: number }

/** One program in the rule folder, shown with its comments dimmed. */
export type Program = { language: string; file: string; source: string }

/** The home page. `programs` starts with the rule in plain words, then one program per language. */
export function home(programs: Program[], measured: Measured): string {
  const languages = programs.length - 1
  const mixes = everyMix()
  const right = (way: 'quick' | 'lasting') => mixes.filter(mix => playDay(mix)[way].minutes === TRUE_MINUTES).length
  const atStart = new Set<Trouble>(['twice']) // the page opens on a day that already went wrong

  return page({
    title: `${person.name}, software engineer in Quezon City`,
    description: 'Frameworks time out. Principles stay in. Break the time clock on this page and see which time card survives.',
    path: '',
    script: true,
    body: html`
<header class="top">
  <a class="brand" href="#top">Garrette Encomienda</a>
  <nav aria-label="On this page">
    <a href="#clock">The clock</a>
    <a href="#work">Work</a>
    <a href="#rule">The rule</a>
    <a href="cv/">CV</a>
    <a href="#contact">Contact</a>
  </nav>
</header>

<main id="main">
<section class="hero wrap" id="top">
  <div class="sheet">
    <p class="form-name"><span>Time card</span></p>
    <h1><span>Garrette Jayson</span> <span>Encomienda</span></h1>
    <dl class="fields">
      <div><dt>Position</dt><dd>${person.position}</dd></div>
      <div><dt>At</dt><dd>${jobs[0].where}</dd></div>
      <div><dt>Place</dt><dd>${person.place}</dd></div>
      <div><dt>Studies</dt><dd>${education[0].what}, ${education[0].when}</dd></div>
    </dl>
    <div class="say">
      <p class="lead">Frameworks time out. Principles stay in.</p>
      <p>I build web systems for ${jobs[0].where}: the company website and the link between the time clocks and the HR system. I also set up the release of a teammate’s order tool on AWS. I learn whatever framework the job uses. The rules of a business last longer than its tools, so I keep the two apart.</p>
      <p class="actions"><a class="button" href="#machine">Break the time clock</a> <a href="cv/">Read my CV</a></p>
    </div>
    <table class="jobs">
      <caption class="label">Where I have timed in</caption>
      <thead><tr><th scope="col">Work</th><th scope="col">In</th><th scope="col">Out</th></tr></thead>
      <tbody>${jobs.map(job => html`
        <tr>
          <th scope="row"><strong>${job.where}</strong> <span>${job.title}${job.clients && ` for ${job.clients}`}</span></th>
          <td><span class="stamp">${job.from}</span></td>
          <td>${job.to ? html`<span class="stamp">${job.to}</span>` : html`<span class="still">still in</span>`}</td>
        </tr>`)}
      </tbody>
    </table>
  </div>
</section>

<section class="clock" id="clock">
  <div class="wrap">
    <h2>Break the time clock</h2>
    <p class="intro">At work I connect time clocks to an HR system. Clocks lose the internet, repeat themselves and send things late. Switch on some trouble, and two systems go through the same day. One makes up hours. The other never does.</p>

    <div class="machine" id="machine">
      <div class="result">
        <p class="truth"><strong>What Ana really did on Monday:</strong> in 08:00, out 12:00, in 13:00, out 17:00. That is 8 hours. She is made up, and so is her day.</p>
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

<section class="work wrap" id="work">
  <h2>At Team Ridemax</h2>
  <p class="intro">What I have worked on so far. The lines marked “At work” above come from the time clock project.</p>
  ${work.map(item => html`
  <article>
    <div>
      <h3>${item.name}</h3>
      <p class="tools">${item.tools}</p>
      ${item.link && html`<p><a href="${item.link}">${item.link.replace('https://', '')}</a></p>`}
    </div>
    <div>
      <p>${item.what}</p>
      ${item.did.length > 0 && html`<ul>${item.did.map(line => html`<li>${line}</li>`)}</ul>`}
    </div>
  </article>`)}
</section>

<section class="one-rule" id="rule">
  <div class="wrap">
    <h2>One rule, ${inWords(languages)} languages</h2>
    <p class="intro">The rule that works out Ana’s card is written once, in plain words, with ${measured.examples} examples. All ${inWords(languages)} programs have to give exactly those answers. Then they get 5,000 random messy days and have to agree with each other. If one of them differs, this site is not published. The limits in the rule are mine, for this page.</p>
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

<section class="racks wrap" id="racks">
  <h2>Still in, and timed out</h2>
  <p class="intro">Beside a time clock hang two racks, and your card moves to OUT when you leave. The three cards still IN are all from May 1974, and a time clock that reports to HR needs every one of them to this day. I have worked with ${inWords(frameworks.length)} frameworks. The oldest is from 2004.</p>
  <div class="pair">
    <div class="rack">
      <h3>In</h3>
      <ul>${stillIn.map(card => html`
        <li><a href="${card.source}">${card.name}</a> <span class="stamp">${card.since}</span><p>${card.note}</p></li>`)}
      </ul>
    </div>
    <div class="rack out">
      <h3>Out</h3>
      <ul>${timedOut.map(card => html`
        <li><a href="${card.source}">${card.name}</a> <span class="stamp">${card.from} <i>to</i> ${card.to}</span></li>`)}
      </ul>
      <p>People built good things on these, and then had to move them. So I learn the framework for the job, and keep the rule outside it.</p>
    </div>
  </div>
</section>

<section class="earlier wrap" id="earlier">
  <h2>Before that</h2>
  <p class="intro">I have built a blog three times, with three sets of tools. Signing in and saving a post were the same problem each time. Only the tools were new.</p>
  <table>
    <thead><tr><th scope="col">Project</th><th scope="col">Built with</th><th scope="col">See it</th></tr></thead>
    <tbody>${projects.map(project => html`
      <tr>
        <th scope="row"><strong>${project.name}</strong> <span>${project.what}</span></th>
        <td>${project.tools}</td>
        <td>${project.demo && html`<a href="${project.demo}" aria-label="${project.name}, demo">Demo</a> `}${project.code && html`<a href="${project.code}" aria-label="${project.name}, code">Code</a>`}${!project.demo && !project.code && 'Private'}</td>
      </tr>`)}
    </tbody>
  </table>
</section>

<section class="this-page" id="this-page">
  <div class="wrap">
    <h2>Built to stay in</h2>
    <dl>
      <div><dt>Nothing to expire</dt><dd>Five of my eight older demos have stopped working, four of them because the free database or server behind them is gone. This page has neither. It is plain files, so any host can serve it.</dd></div>
      <div><dt>Nothing extra</dt><dd>No framework, no packages and no trackers in the page. All of it is ${measured.kilobytes} KB, and it reads fine with JavaScript switched off. Only the tools that build it will ever need updates.</dd></div>
      <div><dt>Nothing on trust</dt><dd>I work with AI coding agents, here and at my job. That is why the rule is written in plain words and checked in ${inWords(languages)} languages: the examples decide what is right, whoever types the code.</dd></div>
    </dl>
    <p><a href="${SOURCE}">Read the source</a></p>
  </div>
</section>

<section class="contact wrap" id="contact">
  <h2>Contact</h2>
  <p><a class="email" href="mailto:${person.email}">${person.email}</a></p>
  <p>${person.place}<span class="face" hidden>, where it is now <time class="now"></time></span>.</p>
  <p class="actions"><a href="${person.github}">GitHub</a> <a href="cv/">CV</a> <a href="cv/garrette-encomienda-cv.pdf">CV as PDF</a></p>
</section>
</main>`,
  })
}

const OWN_DAY = 'out 2026-03-02 17:00\nin 2026-03-02 08:00\nin 2026-03-02 13:00\nout 2026-03-02 12:00'

/** The CV, for paper first. The PDF is this page, printed by Chrome when the site is published. */
export function cv(): string {
  return page({
    title: `CV of ${person.name}`,
    description: `${person.position} in ${person.place}.`,
    path: 'cv/',
    body: html`
<nav class="cv-links" aria-label="CV"><a href="../">Back to the time card</a> <a href="garrette-encomienda-cv.pdf">Save as PDF</a></nav>
<main class="cv" id="main">
  <header>
    <h1>${person.name}</h1>
    <p>${person.position} · ${person.place}</p>
    <p><a href="mailto:${person.email}">${person.email}</a> · <a href="${person.github}">${bare(person.github)}</a> · <a href="${SITE}">${bare(SITE)}</a></p>
  </header>
  <p>I build web systems and keep them running: a company website and its editor, the link between time clocks and an HR system, and the release of an order tool on AWS. Before that I spent more than four years in technical and customer support, finding the cause of a problem before changing anything.</p>

  <h2>Experience</h2>
  ${jobs.map(job => html`
  <section>
    <h3><span>${job.where} · ${job.title}</span> <span class="when">${job.from} – ${job.to ?? 'now'}</span></h3>
    ${job.clients && html`<p>For ${job.clients}. ${job.did.join(' ')}</p>`}
    ${job.to === null && work.map(item => html`
    <h4>${item.name}</h4>
    <p>${item.what}${item.did.length === 0 && ` Tools: ${item.tools}`}</p>
    ${item.did.length > 0 && html`<ul>${item.did.map(line => html`<li>${line}</li>`)}<li>Tools: ${item.tools}</li></ul>`}`)}
  </section>`)}

  <h2>Earlier projects</h2>
  <ul class="projects">${projects.filter(project => !project.siteOnly).map(project => html`
    <li><strong>${project.name}</strong> · ${project.tools}${(project.demo ?? project.code) && html` · <a href="${project.demo ?? project.code}">${bare(project.demo ?? project.code ?? '')}</a>`}</li>`)}
  </ul>

  <h2>Skills</h2>
  <dl>${skills.map(group => html`<div><dt>${group.where}</dt><dd>${group.what}</dd></div>`)}</dl>

  <h2>Education</h2>
  <dl>${education.map(school => html`<div><dt>${school.what}</dt><dd>${school.where}, ${school.when}</dd></div>`)}</dl>
</main>`,
  })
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
    <p class="lead">Frameworks time out. Principles stay in.</p>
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
    <p>The page you asked for does not exist, or it has moved. <a href="/">Go to the time card</a></p>
  </div>
</main>`,
  })
}

type Page = { title: string; description: string; path: string; body: Markup; script?: boolean; root?: string }

/** The frame around every page. `root` leads from the page back to the top folder. */
function page({ title, description, path, body, script = false, root = '../'.repeat(path.split('/').length - 1) }: Page): string {
  return '<!doctype html>\n' + html`<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}social.png">
<meta name="twitter:card" content="summary_large_image">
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

const bare = (address: string) => address.replace('https://', '').replace(/\/$/, '')

const inWords = (count: number) => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][count] ?? String(count)
