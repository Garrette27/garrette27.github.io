/**
 * Stops a publish that would break an address someone may have saved. It asks the live site for its
 * list of addresses, sitemap.txt, and looks for every one of them in dist/. Run it after a build and
 * after print.sh.
 *
 * To take a post down, replace its text with a sentence that says so. To move a page, leave a page at
 * the old address that sends people on, like moved() in site/pages.ts.
 */
import { globSync } from 'node:fs'
import { join } from 'node:path'
import { SITE } from './site/facts.ts'

/** The addresses in `live`, one per line, that have no file among `files`. */
export function lostAddresses(live: string, site: string, files: string[]): string[] {
  const kept = new Set(files)
  return live.split('\n').filter(address => address.startsWith(site)).filter(address => {
    const path = address.slice(site.length)
    return !kept.has(path === '' || path.endsWith('/') ? `${path}index.html` : path)
  })
}

if (import.meta.main) {
  const answer = await fetch(`${SITE}sitemap.txt`, { signal: AbortSignal.timeout(30_000) })
  if (answer.status === 404) {
    console.log(`${SITE} has no list of addresses yet, so there is nothing to keep`)
  } else if (!answer.ok) {
    throw new Error(`${SITE} answered ${answer.status}. Without its list of addresses nothing can be compared, so try again later.`)
  } else {
    const live = await answer.text()
    const lost = lostAddresses(live, SITE, globSync('**/*.*', { cwd: join(import.meta.dirname, 'dist') }))
    for (const address of lost) console.error(`${address} is live now and would be gone`)
    console.log(lost.length ? 'Not safe to publish' : `all ${live.trim().split('\n').length} live addresses are kept`)
    process.exitCode = lost.length ? 1 : 0
  }
}
