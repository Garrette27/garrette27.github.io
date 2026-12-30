import assert from 'node:assert/strict'
import { test } from 'node:test'
import { everyMix, playDay, TRUE_MINUTES } from '../site/clock.ts'
import { workOut } from '../site/own-day.ts'

const name = (mix: Set<string>) => [...mix].join(' + ') || 'no trouble'

test('the way that lasts is right in every mix, once Ana has answered', () => {
  for (const mix of everyMix()) assert.equal(playDay(mix, true).lasting.minutes, TRUE_MINUTES, name(mix))
})

test('until she answers, it is right unless she forgot to time out, and then it asks', () => {
  for (const mix of everyMix()) {
    const { minutes, day } = playDay(mix).lasting
    assert.equal(day.noTimeOut, mix.has('forgot'), name(mix))
    assert.equal(minutes === TRUE_MINUTES, !mix.has('forgot'), name(mix))
  }
})

test('the quick way is right only when nothing goes wrong, and once by accident', () => {
  const right = everyMix().filter(mix => playDay(mix).quick.minutes === TRUE_MINUTES)
  assert.deepEqual(right.map(name), ['no trouble', 'twice + forgot'])
})

test('a visitor’s own day is worked out, and a line that cannot be read is named', () => {
  assert.equal(workOut('OUT 2026-03-02 12:00\n\n  in 2026-03-02 08:00 '), '2026-03-02  4h00')
  assert.match(workOut('in 2026-03-02 08:00\nin 2026-02-30 08:00'), /can’t read “in 2026-02-30 08:00”/)
  assert.match(workOut('good morning'), /can’t read “good morning”/)
  assert.equal(workOut(' \n '), 'No punches yet.')
})
