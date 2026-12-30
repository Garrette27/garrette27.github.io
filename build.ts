/**
 * Builds the site into dist/: plain files that any web host can serve.
 * Run it with `npm run build`. It needs Node and nothing else, and it empties dist/ first. The PDF of
 * the CV and the picture for shared links are printed from the result by print.sh.
 */
import { cpSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { dirname, join } from 'node:path'
import { cv, home, missing, social, type Program } from './site/pages.ts'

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

// The page states its own size, so it is drawn once to be weighed and once more to be kept.
const loaded = [...SCRIPTS.map(script => `${script}.js`), 'style.css', 'fonts/archivo.woff2', 'fonts/handjet.woff2']
  .reduce((bytes, file) => bytes + statSync(join(OUT, file)).size, 0)
const draw = (kilobytes: number) => home(programs, { examples, kilobytes })
write('index.html', draw(Math.round((loaded + Buffer.byteLength(draw(100))) / 1000)))
write('cv/index.html', cv())
write('404.html', missing())
write('social.html', social())

function write(path: string, text: string): void {
  mkdirSync(dirname(join(OUT, path)), { recursive: true })
  writeFileSync(join(OUT, path), text)
}
