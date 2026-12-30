import { describe, type Punch, type WorkDay } from './timecard.ts'

/**
 * Reads text like examples.txt and returns it with every "=" line worked out again.
 * `answer` gets the punches of all examples at once and returns one card per example.
 * If the rule is right, what comes out is exactly what went in.
 */
export function recompute(text: string, answer: (examples: Punch[][]) => WorkDay[][]): string {
  const blocks = text.trimEnd().split('\n\n').map(block => block.split('\n'))
  const cards = answer(blocks.map(punchesIn))
  return blocks.map((lines, i) => [
    ...lines.filter(line => !line.startsWith('=')),
    ...cards[i].map(day => `= ${day.date} ${describe(day)}`),
  ].join('\n')).join('\n\n') + '\n'
}

function punchesIn(lines: string[]): Punch[] {
  return lines.filter(line => /^(in|out) /.test(line)).map(line => {
    const [kind, date, time] = line.split(/ +/)
    return { kind: kind as Punch['kind'], at: `${date} ${time}` }
  })
}

/**
 * Text like examples.txt, but with messy days nobody thought of: repeats, gaps, wrong order, nights.
 * The same seed always gives the same days, so a failure can be repeated.
 */
export function randomDays(count: number, seed: number): string {
  // A small, fixed number generator (mulberry32). Math.random() cannot be repeated.
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const pick = (below: number) => Math.floor(random() * below)

  const blocks = Array.from({ length: count }, (_, i) => {
    let minute = Date.UTC(2026, pick(24), 1 + pick(28), pick(24), pick(60)) / 60_000
    const punches: Punch[] = []
    for (let left = 1 + pick(8); left > 0; left--) {
      const punch: Punch = { kind: pick(2) ? 'in' : 'out', at: new Date(minute * 60_000).toISOString().slice(0, 16).replace('T', ' ') }
      punches.push(punch)
      if (pick(4) === 0) punches.push(punch)
      // Mostly gaps close to the limits in the rule, because that is where programs disagree.
      minute += [pick(8), 355 + pick(10), 955 + pick(10), pick(600), pick(1800)][pick(5)]
    }
    for (let last = punches.length - 1; last > 0; last--) {
      const other = pick(last + 1)
      ;[punches[last], punches[other]] = [punches[other], punches[last]]
    }
    return [`# Random day ${i + 1}`, ...punches.map(punch => `${punch.kind.padEnd(3)} ${punch.at}`)].join('\n')
  })
  return blocks.join('\n\n') + '\n'
}
