import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { privatePlaceIn, readPosts } from '../site/blog.ts'
import { markdown } from '../site/markdown.ts'
import { lostAddresses } from '../kept.ts'

const shown = (text: string) => markdown(text, address => address).text.trim()

test('every kind of writing comes out as the right markup', () => {
  const kinds: [string, string][] = [
    ['One line\nand the next.', '<p>One line\nand the next.</p>'],
    ['## Part\n\n### Smaller', '<h2>Part</h2>\n<h3>Smaller</h3>'],
    ['- one\n- two\n  goes on', '<ul><li>one</li><li>two goes on</li></ul>'],
    ['1. one\n2. two', '<ol><li>one</li><li>two</li></ol>'],
    ['> said\n> twice', '<blockquote><p>said\ntwice</p></blockquote>'],
    ['```\n**a** < b\n\n- c\n```', '<pre tabindex="0"><code>**a** &#60; b\n\n- c</code></pre>'],
    ['```\nspaces after the end\n```  ', '<pre tabindex="0"><code>spaces after the end</code></pre>'],
    ['![A red door](pictures/door.jpg)', '<p><img src="pictures/door.jpg" alt="A red door"></p>'],
    ['**bold *both*** and `a*b*c`', '<p><strong>bold <em>both</em></strong> and <code>a*b*c</code></p>'],
    ['[a **b**](https://x.ph/a_(b))', '<p><a href="https://x.ph/a_(b)">a <strong>b</strong></a></p>'],
    ['2 * 3 * 4 and \\*stars\\*', '<p>2 * 3 * 4 and *stars*</p>'],
    ['Niño & <b>“₱5”</b>', '<p>Niño &#38; &#60;b&#62;“₱5”&#60;/b&#62;</p>'],
  ]
  for (const [text, markup] of kinds) assert.equal(shown(text), markup)
})

test('writing the blog does not know stops the build and names the line', () => {
  const wrong: [string, RegExp][] = [
    ['fine\n\n| a | b |', /line 3/], ['#### deep', /line 1/], ['<div>x</div>', /line 1/], ['```\nno end', /line 1/],
    ['## Title\nright after', /line 2/], ['words\n- item', /line 2/], ['- item\nwords', /line 2/],
    ['[x](javascript:alert(1))', /line 1/], ['![](pictures/a.jpg)', /line 1/],
  ]
  for (const [text, message] of wrong) assert.throws(() => shown(text), message, text)
})

/** Reads a folder of posts that exists only for the length of one test. */
function postsFrom(files: Record<string, string>) {
  const folder = mkdtempSync(join(tmpdir(), 'blog-'))
  try {
    for (const [name, text] of Object.entries(files)) writeFileSync(join(folder, name), text)
    return readPosts(folder)
  } finally {
    rmSync(folder, { recursive: true })
  }
}

test('a post is one file, and everything else is worked out from it', () => {
  const posts = postsFrom({
    '2027-03-01-older.md': '# Older\n\nIt’s *short* & sweet.\n\nMore.',
    '2126-12-31-newer.md': '# Newer\n\nSee [the other](2027-03-01-older.md) and ![a door](pictures/door.jpg).',
  })
  assert.deepEqual(posts.map(({ title, date, path }) => ({ title, date, path })), [
    { title: 'Newer', date: '2126-12-31', path: 'blog/2126/newer/' },
    { title: 'Older', date: '2027-03-01', path: 'blog/2027/older/' },
  ])
  assert.equal(posts[1].summary, 'It’s short & sweet.')
  assert.match(posts[0].body.text, /href="\.\.\/\.\.\/2027\/older\/"/)
  assert.match(posts[0].body.text, /src="\.\.\/\.\.\/pictures\/door\.jpg"/)
})

test('a post saved by Notepad on Windows is read like any other', () => {
  const [post] = postsFrom({ '2027-01-02-notepad.md': '\uFEFF# From Notepad\r\n\r\nWords.\r\n' })
  assert.equal(post.title, 'From Notepad')
  assert.equal(post.summary, 'Words.')
})

test('a post that would get no address, or the address of another, stops the build', () => {
  const text = '# T\n\nWords.'
  assert.throws(() => postsFrom({ 'hello.md': text }), /hello\.md/)
  assert.throws(() => postsFrom({ '2027-02-30-no-such-day.md': text }), /2027-02-30/)
  assert.throws(() => postsFrom({ '2027-01-01-same.md': text, '2027-05-01-same.md': text }), /same address/)
  assert.throws(() => postsFrom({ '2027-01-01-untitled.md': 'Words.' }), /title/)
  assert.throws(() => postsFrom({ '2027-01-01-empty.md': '# Only a title' }), /paragraph/)
  assert.throws(() => postsFrom({ '2027-01-01-table.md': '# T\n\n| a |' }), /2027-01-01-table\.md.*line 3/)
})

test('a photo that says where it was taken is noticed', () => {
  assert.ok(privatePlaceIn(Buffer.from('\xff\xd8\xff\xe1..Exif\0\0...', 'latin1')))
  assert.ok(privatePlaceIn(Buffer.from('\x89PNG....eXIf...', 'latin1')))
  assert.ok(!privatePlaceIn(Buffer.from('\xff\xd8\xff\xe0..JFIF...', 'latin1')))
})

test('an address that was live and is gone is noticed, and a new one is not', () => {
  const site = 'https://example.ph/'
  const live = `${site}\n${site}blog/2027/a/\n${site}cv/me.pdf\n`
  assert.deepEqual(lostAddresses(live, site, ['index.html', 'blog/2027/b/index.html', 'cv/me.pdf']), [`${site}blog/2027/a/`])
  assert.deepEqual(lostAddresses(live, site, ['index.html', 'blog/2027/a/index.html', 'cv/me.pdf', 'new.html']), [])
})
