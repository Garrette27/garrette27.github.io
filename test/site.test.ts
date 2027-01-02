// Checks the finished files in dist/.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, globSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { education, jobs, person, projects } from '../site/facts.ts'
import { html } from '../site/html.ts'

const dist = join(import.meta.dirname, '../dist')
if (!existsSync(dist)) throw new Error('There is nothing to check yet. Run this first: npm run build')
const pages = globSync('**/*.html', { cwd: dist }).map(path => ({ path, text: readFileSync(join(dist, path), 'utf8') }))
/** Printed by Chrome after the build, by print.sh. */
const PRINTED = ['cv/garrette-encomienda-cv.pdf', 'social.png']

test('there are pages to check', () => assert.ok(pages.length >= 7))

test('text is escaped, markup is not', () => {
  assert.equal(String(html`<p>${'<b> & "quotes"'}${html`<i>${1}</i>`}${[false, null, 'x']}</p>`), '<p>&#60;b&#62; &#38; &#34;quotes&#34;<i>1</i>x</p>')
})

test('no phone number and no age on any page', () => {
  for (const { path, text } of pages) {
    const words = text.replace(/<[^>]+>/g, ' ')
    assert.doesNotMatch(words, /(\+?63|\b0)[\s-]?9\d{2}[\s-]?\d{3}[\s-]?\d{4}/, path)
    assert.doesNotMatch(words, /\bage\b|years old/i, path)
  }
})

test('pages load nothing from other sites', () => {
  for (const { path, text } of pages) {
    const loaded = [...text.matchAll(/<(?:script|img|link rel="(?:stylesheet|preload|icon)")[^>]*? (?:src|href)="([^"]+)"/g)].map(match => match[1])
    assert.ok(loaded.length > 0, path)
    for (const address of loaded) assert.doesNotMatch(address, /^(https?:)?\/\//, path)
    assert.match(text, /Content-Security-Policy" content="default-src &#39;none&#39;|Content-Security-Policy" content="default-src 'none'/, path)
    assert.doesNotMatch(text, / style="| on\w+="/, `${path}: the security policy blocks inline styles and handlers`)
  }
  assert.doesNotMatch(readFileSync(join(dist, 'style.css'), 'utf8'), /url\(['"]?(https?:)?\/\/|@import/)
})

test('every link inside the site leads somewhere', () => {
  for (const { path, text } of pages) {
    for (const [, link] of text.matchAll(/ (?:href|src)="([^"]+)"/g)) {
      if (/^(https:|mailto:)/.test(link)) continue
      const [address, anchor] = link.split('#')
      const target = address === '' ? path : address.startsWith('/') ? address.slice(1) : join(dirname(path), address)
      const file = target === '' || target === '.' || target.endsWith('/') ? join(target, 'index.html') : target
      assert.ok(existsSync(join(dist, file)) || PRINTED.includes(file), `${path} links to ${link}`)
      if (anchor) assert.match(readFileSync(join(dist, file), 'utf8'), new RegExp(` id="${anchor}"`), `${path} links to ${link}`)
    }
  }
})

test('the list of addresses names files that exist', () => {
  const site = 'https://garrette27.github.io/'
  const addresses = readFileSync(join(dist, 'sitemap.txt'), 'utf8').trim().split('\n')
  for (const address of addresses) {
    assert.ok(address.startsWith(site), address)
    const path = address.slice(site.length)
    const file = path === '' || path.endsWith('/') ? `${path}index.html` : path
    assert.ok(existsSync(join(dist, file)) || PRINTED.includes(file), address)
  }
  for (const { path } of pages.filter(({ path }) => path.startsWith('blog/'))) assert.ok(addresses.includes(site + path.replace('index.html', '')), path)
})

test('every page has a language, a title, a description and one main heading', () => {
  for (const { path, text } of pages) {
    assert.match(text, /<html lang="en">/, path)
    assert.match(text, /<title>[^<]{10,}<\/title>/, path)
    assert.match(text, /<meta name="description" content="[^"]{10,}">/, path)
    assert.equal(text.match(/<h1/g)?.length, 1, path)
  }
})

const pdf = join(dist, PRINTED[0])
test('the PDF of the CV is one page', { skip: !existsSync(pdf) && !process.env.CI && 'needs npm run pdf' }, () => {
  const sheets = readFileSync(pdf, 'latin1').match(/\/Type\s*\/Page\b/g)?.length
  assert.equal(sheets, 1, 'The CV no longer fits on one page. Shorten something in site/facts.ts')
})

// Software that screens CVs reads the text inside the PDF, which can come out in another order than it looks.
const canRead = existsSync(pdf) && spawnSync('pdftotext', ['-v']).status === 0
test('the PDF of the CV reads from top to bottom', { skip: !canRead && !process.env.CI && 'needs npm run pdf and pdftotext' }, () => {
  const text = execFileSync('pdftotext', ['-raw', pdf, '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ')
  // The words come from facts.ts, so changing the CV never means changing this test.
  const order = [person.name, person.position, 'Experience', ...jobs.map(job => job.where), 'Projects', projects[0].name, 'Skills', 'Education', education[0].where]
  let from = 0
  for (const part of order) {
    const at = text.indexOf(part, from)
    assert.notEqual(at, -1, `"${part}" is missing, broken up or in the wrong place. This is what the PDF says:\n${text}`)
    from = at + part.length
  }
})
