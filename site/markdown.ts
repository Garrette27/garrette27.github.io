import { html, Markup } from './html.ts'

const ITEM = /^(?:- |\d+\. )/
/** Real Markdown that is left out here. It would come out as a mess, so it is refused instead. */
const LEFT_OUT = /^(?:\||<|#|\s|---|===|\* |\+ )/

/**
 * Turns Markdown into markup. Everything here means the same in every other Markdown program, so the
 * posts never depend on this one: paragraphs, ## and ### headings, lists, quotes, code between ```,
 * pictures, and **bold**, *italic*, `code` and [links](https://...) inside a line. A backslash keeps
 * the next character as it is.
 *
 * Anything else throws an error that names the line, so nothing is published half understood.
 * `resolve` turns every address in the text into the one to put on the page.
 */
export function markdown(text: string, resolve: (address: string) => string): Markup {
  const lines = text.split(/\r?\n/)
  const blocks: Markup[] = []
  for (let first = 0; first < lines.length; first++) {
    if (lines[first].trim() === '') continue
    const fenced = lines[first].startsWith('```')
    let end = first + 1
    while (end < lines.length && (fenced ? lines[end].trimEnd() !== '```' : lines[end].trim() !== '')) end++
    const refuse = (offset: number, reason: string): never => { throw new Error(`line ${first + offset + 1}: ${reason}`) }
    if (fenced && end === lines.length) refuse(0, 'this code never ends. Close it with ```')
    blocks.push(fenced
      ? html`<pre tabindex="0"><code>${lines.slice(first + 1, end).join('\n')}</code></pre>\n`
      : html`${block(lines.slice(first, end), resolve, refuse)}\n`)
    first = end
  }
  return html`${blocks}`
}

type Refuse = (offset: number, reason: string) => never

/** One block: lines with no empty line between them. */
function block(lines: string[], resolve: (address: string) => string, refuse: Refuse): Markup {
  const write = (text: string) => inline(text, resolve, reason => refuse(0, reason))
  const [start] = lines

  const heading = /^(###?) (.+)$/.exec(start)
  if (heading) {
    if (lines.length > 1) refuse(1, 'leave an empty line after a heading')
    return heading[1] === '##' ? html`<h2>${write(heading[2])}</h2>` : html`<h3>${write(heading[2])}</h3>`
  }
  if (ITEM.test(start)) {
    const items: string[] = []
    lines.forEach((line, i) => {
      if (ITEM.test(line)) items.push(line.replace(ITEM, ''))
      else if (/^\s+[^\s-]/.test(line)) items[items.length - 1] += ` ${line.trim()}`
      else refuse(i, 'leave an empty line after a list. A list inside a list is not possible')
    })
    const list = items.map(item => html`<li>${write(item)}</li>`)
    return start.startsWith('- ') ? html`<ul>${list}</ul>` : html`<ol>${list}</ol>`
  }
  if (start.startsWith('> ')) {
    const said = lines.map((line, i) => (line.startsWith('> ') ? line.slice(2) : refuse(i, 'start every line of a quote with >')))
    return html`<blockquote><p>${write(said.join('\n'))}</p></blockquote>`
  }
  lines.forEach((line, i) => {
    if (LEFT_OUT.test(line)) refuse(i, `this blog does not know "${line.slice(0, 12)}"`)
    if (i > 0 && (ITEM.test(line) || line.startsWith('> '))) refuse(i, 'leave an empty line before a list or a quote')
  })
  return html`<p>${write(lines.join('\n'))}</p>`
}

/** What can stand inside a line, in the order it is looked for. */
const INSIDE = /\\([\\`*[\]])|`([^`]+)`|\*\*(?=\S)(.+?\*?)\*\*|\*(?=\S)([^*]+?)(?<=\S)\*|(!?)\[([^\]]*)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/gs

function inline(text: string, resolve: (address: string) => string, refuse: (reason: string) => never): Markup {
  const pieces: (Markup | string)[] = []
  let end = 0
  for (const match of text.matchAll(INSIDE)) {
    const [whole, kept, code, bold, italic, picture, words, address] = match
    const inner = (part: string) => inline(part, resolve, refuse)
    pieces.push(text.slice(end, match.index))
    end = match.index + whole.length
    if (kept) pieces.push(kept)
    else if (code) pieces.push(html`<code>${code}</code>`)
    else if (bold) pieces.push(html`<strong>${inner(bold)}</strong>`)
    else if (italic) pieces.push(html`<em>${inner(italic)}</em>`)
    else {
      if (/^(?!https?:|mailto:)[a-z]+:/i.test(address)) refuse(`"${address}" is not an address of a page`)
      if (picture && !words.trim()) refuse('say what is in the picture, between the [ ]')
      pieces.push(picture ? html`<img src="${resolve(address)}" alt="${words}">` : html`<a href="${resolve(address)}">${inner(words)}</a>`)
    }
  }
  return html`${pieces}${text.slice(end)}`
}
