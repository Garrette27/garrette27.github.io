/** One press of the time clock. `at` is the clock's own time, for example "2026-03-02 08:00". */
export type Punch = { kind: 'in' | 'out'; at: string }

/** One line of the card. A missing partner is a question for a person, never a guess. */
export type WorkDay = { date: string; minutes: number; noTimeIn: boolean; noTimeOut: boolean }

const SAME_PRESS = 5
const LONGEST_SHIFT = 16 * 60
const LONGEST_BREAK = 6 * 60

/**
 * Turns raw punches into a time card: one entry per work day, oldest first.
 *
 * Give it every punch you have, in any order, with repeats. The same punches always give the same
 * card, so the card never has to be stored: throw it away and work it out again.
 * The rule is written in plain words in examples.txt.
 */
export function timeCard(punches: Iterable<Punch>): WorkDay[] {
  const card = new Map<string, WorkDay>()
  const day = (date: string): WorkDay => {
    if (!card.has(date)) card.set(date, { date, minutes: 0, noTimeIn: false, noTimeOut: false })
    return card.get(date)!
  }

  let started: { at: number; workDay: string } | null = null // a time-in still waiting for its time-out
  let ended: { at: number; workDay: string } | null = null // the time-out just before this punch

  for (const punch of asTheyHappened(punches)) {
    const at = minuteOf(punch.at)
    const today = punch.at.slice(0, 10)

    if (punch.kind === 'out' && started && at - started.at <= LONGEST_SHIFT) {
      day(started.workDay).minutes += at - started.at
      ended = { at, workDay: started.workDay }
      started = null
      continue
    }

    if (started) day(started.workDay).noTimeOut = true
    if (punch.kind === 'out') day(today).noTimeIn = true
    const sameDay: boolean = ended !== null && at - ended.at <= LONGEST_BREAK
    started = punch.kind === 'in' ? { at, workDay: sameDay ? ended!.workDay : today } : null
    ended = null
  }
  if (started) day(started.workDay).noTimeOut = true

  return [...card.values()].sort((a, b) => (a.date < b.date ? -1 : 1))
}

/** Sorted by the time on the punch, repeated presses dropped. In a tie the time-out comes first. */
function asTheyHappened(punches: Iterable<Punch>): Punch[] {
  const order = (punch: Punch) => punch.at + (punch.kind === 'out' ? ' 0' : ' 1')
  const sorted = [...punches].sort((a, b) => (order(a) < order(b) ? -1 : order(a) > order(b) ? 1 : 0))
  return sorted.filter((punch, i) => {
    const before = sorted[i - 1]
    return !before || before.kind !== punch.kind || minuteOf(punch.at) - minuteOf(before.at) > SAME_PRESS
  })
}

/** Clock time as a count of minutes, so two times can be subtracted across midnight. */
function minuteOf(at: string): number {
  return Date.parse(at.replace(' ', 'T') + 'Z') / 60_000
}

/** "4h00, no time-out": the words used in examples.txt and on the site. */
export function describe(day: Omit<WorkDay, 'date'>): string {
  const hours = `${Math.floor(day.minutes / 60)}h${String(day.minutes % 60).padStart(2, '0')}`
  return hours + (day.noTimeIn ? ', no time-in' : '') + (day.noTimeOut ? ', no time-out' : '')
}
