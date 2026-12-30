import { describe, timeCard, type Punch } from '../rule/timecard.ts'

/**
 * Works out a day typed in by a visitor, one punch a line: "in 2026-03-02 08:00".
 * A line it cannot read is named in the answer. It is never skipped in silence.
 */
export function workOut(text: string): string {
  const punches: Punch[] = []
  for (const line of text.split('\n').map(line => line.trim()).filter(Boolean)) {
    const [, kind, date, time] = /^(in|out)\s+(\d{4}-\d\d-\d\d)\s+(\d\d:\d\d)$/i.exec(line) ?? []
    if (!kind || !exists(`${date}T${time}`)) return `I can’t read “${line}”. Write it like this: in 2026-03-02 08:00`
    punches.push({ kind: kind.toLowerCase() as Punch['kind'], at: `${date} ${time}` })
  }
  return timeCard(punches).map(day => `${day.date}  ${describe(day)}`).join('\n') || 'No punches yet.'
}

/** False for a time the calendar does not have, such as 30 February or 25:00. */
function exists(moment: string): boolean {
  const parsed = Date.parse(moment + 'Z')
  return !Number.isNaN(parsed) && new Date(parsed).toISOString().startsWith(moment)
}
