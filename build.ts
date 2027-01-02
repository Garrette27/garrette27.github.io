/**
 * Builds the site into dist/: plain files that any web host can serve.
 * Run it with `npm run build`. It needs Node and nothing else, and it empties dist/ first. The PDF of
 * the CV and the picture for shared links are printed from the result by print.sh.
 */
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { dirname, join } from 'node:path'
import { privatePlaceIn, readPosts } from './site/blog.ts'
import { SITE } from './site/facts.ts'
import { blog, clock, cv, feed, missing, moved, PDF, post, social, type Program } from './site/pages.ts'

const OUT = join(import.meta.dirname, 'dist')
const here = (path: string) => join(import.meta.dirname, path)
const read = (path: string) => readFileSync(here(path), 'utf8')

/** The TypeScript the browser runs. The types are removed and the rest stays as it was written. */
const SCRIPTS = ['rule/timecard', 'site/cards', 'site/clock', 'site/html', 'site/main', 'site/own-day']
const FILES = ['style.css', 'favicon.svg', 'fonts']
const PROGRAMS = {
  'In plain words': 'examples.txt', TypeScript: 'timecard.ts', SQL: 'timecard.sql', Java: 'Timecard.java',
  'C#': 'timecard.cs', Python: 'timecard.py', PHP: 'timecard.php',
}

rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT)
for (const file of FILES) cpSync(here(`site/${file}`), join(OUT, file), { recursive: true })
for (const script of SCRIPTS) {
  write(`${script}.js`, stripTypeScriptTypes(read(`${script}.ts`)).replace(/from '(.+)\.ts'/g, "from '$1.js'"))
}

const programs: Program[] = Object.entries(PROGRAMS).map(([language, file]) => ({ language, file, source: read(`rule/${file}`) }))
const examples = programs[0].source.match(/^# .+\n(?=in|out)/gm)!.length

const posts = readPosts(here('blog'))
posts.forEach((each, i) => write(`${each.path}index.html`, post(each, posts[i + 1], posts[i - 1])))
write('blog/index.html', blog(posts))
write('blog/feed.xml', feed(posts))
for (const name of readdirSync(here('blog/pictures')).filter(name => /\.(jpe?g|png|webp)$/.test(name))) {
  const picture = readFileSync(here(`blog/pictures/${name}`))
  if (privatePlaceIn(picture)) throw new Error(`blog/pictures/${name} has hidden notes from the camera, maybe where it was taken. README.md says how to remove them.`)
  write(`blog/pictures/${name}`, picture)
}

write('index.html', cv())
write('clock/index.html', clock(programs, examples))
write('cv/index.html', moved())
write('404.html', missing())
write('social.html', social())

// The addresses people may save. Search engines read this list, and kept.ts never lets one of them go.
const addresses = ['', PDF, 'clock/', 'cv/', 'blog/', 'blog/feed.xml', ...posts.map(each => each.path)]
write('sitemap.txt', addresses.map(path => `${SITE}${path}\n`).join(''))
write('robots.txt', `Sitemap: ${SITE}sitemap.txt\n`)

function write(path: string, text: string | Buffer): void {
  mkdirSync(dirname(join(OUT, path)), { recursive: true })
  writeFileSync(join(OUT, path), text)
}
