import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { randomDays, recompute } from '../rule/examples.ts'
import { timeCard, type Punch, type WorkDay } from '../rule/timecard.ts'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')
const examples = read('../rule/examples.txt')

const inTypeScript = (all: Punch[][]): WorkDay[][] => all.map(punches => timeCard(punches))

const inSql = (all: Punch[][]): WorkDay[][] => {
  const db = new DatabaseSync(':memory:')
  db.exec('create table punch (person integer, kind text, at integer); begin')
  const insert = db.prepare('insert into punch values (?, ?, unixepoch(?) / 60)')
  all.forEach((punches, person) => punches.forEach(punch => insert.run(person, punch.kind, punch.at)))
  const cards: WorkDay[][] = all.map(() => [])
  for (const row of db.prepare(read('../rule/timecard.sql')).all()) {
    cards[Number(row.person)].push({
      date: String(row.work_day), minutes: Number(row.minutes), noTimeIn: row.no_time_in === 1, noTimeOut: row.no_time_out === 1,
    })
  }
  return cards
}

test('TypeScript prints every example back unchanged', () => {
  assert.equal(recompute(examples, inTypeScript), examples)
})

test('SQL prints every example back unchanged', () => {
  assert.equal(recompute(examples, inSql), examples)
})

test('SQL and TypeScript agree on 5,000 messy days', () => {
  const days = randomDays(5000, 1974)
  assert.equal(recompute(days, inSql), recompute(days, inTypeScript))
})

test('the order punches arrive in, and repeats, never change a card', () => {
  const days = randomDays(500, 7)
  const again = (all: Punch[][]) => all.map(punches => timeCard([...punches, ...punches].reverse()))
  assert.equal(recompute(days, again), recompute(days, inTypeScript))
})
