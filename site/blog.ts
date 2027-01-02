/** The blog: a folder of text files. Nothing about a post is kept anywhere else. */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Markup } from './html.ts'
import { markdown } from './markdown.ts'

/** `date` is written 2027-01-02. `path` is the post's address inside the site, and never changes. */
export type Post = { title: string; date: string; path: string; summary: string; body: Markup }

const FILE = /^((\d{4})-\d\d-\d\d)-([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/

/**
 * Reads every post in `folder`, newest first. A post is a file named 2027-01-02-some-name.md that
 * starts with "# Its title". The date and the address come from the name, and the summary is the
 * first paragraph, so none of them can be forgotten or disagree with the text.
 *
 * Posts link to each other by file name and to pictures as pictures/name.jpg. Both also work when
 * the folder is read without this site. A post that cannot be published throws an error naming the file.
 */
export function readPosts(folder: string): Post[] {
  const names = readdirSync(folder).filter(name => name.endsWith('.md')).sort().reverse()
  const posts = names.map(name => {
    try {
      // Notepad can start a file with an invisible mark, which would hide the # of the title.
      return readPost(name, readFileSync(join(folder, name), 'utf8').replace(/^\uFEFF/, ''))
    } catch (error) {
      throw new Error(`blog/${name}: ${(error as Error).message}`)
    }
  })
  const taken = new Set<string>()
  for (const { path } of posts) {
    if (taken.has(path)) throw new Error(`Two posts have the same address, ${path}. Rename the one that is not published yet.`)
    taken.add(path)
  }
  return posts
}

function readPost(name: string, text: string): Post {
  const [, date] = FILE.exec(name) ?? []
  if (!date) throw new Error('name it like 2027-01-02-some-name.md, in small letters')
  if (!isRealDay(date)) throw new Error(`${date} is not a day`)
  const [, title] = /^# (.+)/.exec(text) ?? []
  if (!title) throw new Error('the first line must be the title, like "# My title"')

  const body = markdown(text.replace(/^.+/, ''), address =>
    FILE.test(address) ? `../../${addressOf(address)}` : address.replace(/^pictures\//, '../../pictures/'))
  const [, opening] = /<p>([^]*?)<\/p>/.exec(body.text) ?? []
  if (!opening) throw new Error('write at least one paragraph')
  return { title, date, path: `blog/${addressOf(name)}`, summary: withoutMarkup(opening), body }
}

/** 2027-01-02-some-name.md lives at 2027/some-name/. Changing this breaks every link to the blog. */
const addressOf = (name: string) => name.replace(FILE, '$2/$3/')

function isRealDay(date: string): boolean {
  const day = new Date(`${date}T00:00:00Z`)
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(date)
}

const withoutMarkup = (markup: string) =>
  markup.replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (_, code) => String.fromCharCode(code)).replace(/\s+/g, ' ')

/**
 * Does this picture carry hidden notes from the camera? Phones write the place where a photo was
 * taken into them, which can be a home address.
 */
export const privatePlaceIn = (picture: Buffer): boolean =>
  ['Exif\0\0', 'eXIf', 'EXIF', 'exif:GPS'].some(mark => picture.includes(mark, 0, 'latin1'))
