/**
 * Asks every outside address the site links to whether it is still there. Run it after a build.
 * GitHub runs it every Monday and sends an email when one is gone.
 *
 * It notices a missing page, a server error and a domain that is gone. It cannot notice a demo that
 * still opens but has lost the database behind it, so open the demos yourself now and then.
 */
import { globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const dist = join(import.meta.dirname, 'dist')
const pages = globSync('**/*.html', { cwd: dist }).map(path => readFileSync(join(dist, path), 'utf8')).join('\n')
const addresses = new Set([...pages.matchAll(/<a [^>]*href="(https:[^"#]+)/g)].map(match => match[1]))

/** Answers that mean "I do not talk to robots", not "this page is gone". */
const SHY = [401, 403, 405, 429, 999]

async function problemWith(address: string): Promise<string | null> {
  for (let attempt = 1; ; attempt++) {
    const problem = await fetch(address, { signal: AbortSignal.timeout(30_000) })
      .then(answer => (answer.ok || SHY.includes(answer.status) ? null : `answered ${answer.status}`))
      .catch(error => `did not answer: ${error.cause?.code ?? error.name}`)
    if (!problem || attempt === 3) return problem
    await new Promise(resolve => setTimeout(resolve, 5_000))
  }
}

const answers = await Promise.all([...addresses].map(async address => ({ address, problem: await problemWith(address) })))
const broken = answers.filter(answer => answer.problem)
for (const { address, problem } of broken) console.error(`${address} ${problem}`)
console.log(`${addresses.size - broken.length} of ${addresses.size} links work`)
process.exitCode = broken.length ? 1 : 0
