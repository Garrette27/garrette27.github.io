import { timeCard, type Punch, type WorkDay } from '../rule/timecard.ts'

/** The things a visitor can switch on. Each one really happens to time clocks. */
export const TROUBLES = ['offline', 'twice', 'swapped', 'forgot', 'wiped'] as const
export type Trouble = (typeof TROUBLES)[number]

/** Every mix of trouble a visitor can switch on, from none of it to all of it. */
export function everyMix(): Set<Trouble>[] {
  return Array.from({ length: 2 ** TROUBLES.length }, (_, mix) => new Set(TROUBLES.filter((_, i) => mix & (1 << i))))
}

/** What Ana really did. She is made up, and so is her day. */
export const TRUE_DAY: readonly Punch[] = [
  { kind: 'in', at: '2026-03-02 08:00' },
  { kind: 'out', at: '2026-03-02 12:00' },
  { kind: 'in', at: '2026-03-02 13:00' },
  { kind: 'out', at: '2026-03-02 17:00' },
]
export const TRUE_MINUTES = 8 * 60

/** A punch as the HR system received it. `note` says why it did not come straight from the clock. */
export type Arrival = Punch & { note?: 'sent again' | 'added by HR' }

/** What one system received, in the order it received it, and the hours it came to. */
export type Outcome = { arrived: Arrival[]; minutes: number }

/**
 * Plays the same day, with the same trouble, through two time systems.
 *
 * `quick` sends each punch once and keeps only a running total. `lasting` sends each punch until it
 * arrives, keeps them all, and works the card out from them. Nothing here is random or staged: both
 * results come from running the code, so any mix of trouble can be tested.
 *
 * `corrected` adds the forgotten time-out as one more record, the way HR would after asking Ana.
 */
export function playDay(trouble: ReadonlySet<Trouble>, corrected = false): { quick: Outcome; lasting: Outcome & { day: WorkDay } } {
  const pressed = trouble.has('forgot') ? TRUE_DAY.slice(0, -1) : [...TRUE_DAY]

  const quickArrived = deliver(pressed, trouble, { resends: false })
  const quick = { arrived: quickArrived, minutes: trouble.has('wiped') ? 0 : runningTotal(quickArrived) }

  const lastingArrived = deliver(pressed, trouble, { resends: true })
  if (trouble.has('forgot') && corrected) lastingArrived.push({ ...TRUE_DAY.at(-1)!, note: 'added by HR' })
  const [day] = timeCard(lastingArrived) // the wiped total does not matter: it is worked out again
  return { quick, lasting: { arrived: lastingArrived, minutes: day.minutes, day } }
}

/** Carries punches from the clock to the HR system. The connection is down from 11:30 to 13:30. */
function deliver(pressed: readonly Punch[], trouble: ReadonlySet<Trouble>, clock: { resends: boolean }): Arrival[] {
  const duringOutage = (punch: Punch) => trouble.has('offline') && punch.at.slice(11) > '11:30' && punch.at.slice(11) < '13:30'
  const onTime = pressed.filter(punch => !duringOutage(punch))
  const late = clock.resends ? pressed.filter(duringOutage).map(punch => ({ ...punch, note: 'sent again' as const })) : []

  let arrivals: Arrival[] = [...onTime, ...late]
  if (trouble.has('swapped')) arrivals = arrivals.map((_, i) => arrivals[i ^ 1] ?? arrivals[i])
  if (trouble.has('twice')) arrivals = arrivals.flatMap(punch => [punch, punch])
  return arrivals
}

/** The version most of us write first: at every time-out, add the time since the last time-in. */
export function runningTotal(arrivals: readonly Punch[]): number {
  let total = 0
  let cameIn: number | null = null
  for (const punch of arrivals) {
    const [hour, minute] = punch.at.slice(11).split(':').map(Number)
    if (punch.kind === 'in') cameIn = hour * 60 + minute
    else if (cameIn !== null) total += hour * 60 + minute - cameIn
  }
  return total
}
