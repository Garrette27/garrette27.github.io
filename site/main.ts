/** Brings the time clock to life. Everything it changes was already drawn by the build. */
import { cards, summary } from './cards.ts'
import { TROUBLES, type Trouble } from './clock.ts'
import { workOut } from './own-day.ts'

const find = <E extends HTMLElement>(id: string) => document.getElementById(id) as E

const switches = TROUBLES.map(trouble => document.querySelector<HTMLInputElement>(`#trouble input[name=${trouble}]`)!)
const newIssue = find<HTMLAnchorElement>('report').href
let corrected = false

function redraw(): void {
  const trouble = new Set<Trouble>(TROUBLES.filter((_, i) => switches[i].checked))
  corrected &&= trouble.has('forgot')

  find('cards').innerHTML = String(cards(trouble, corrected))
  find('summary').textContent = summary(trouble, corrected)
  for (const lesson of document.querySelectorAll<HTMLElement>('#lessons li')) {
    lesson.classList.toggle('on', trouble.has(lesson.dataset.trouble as Trouble))
  }

  const report = `What I switched on: ${[...trouble].join(', ') || 'nothing'}\nWhat the page said: ${summary(trouble, corrected)}\nWhat it should say, and why:\n`
  find<HTMLAnchorElement>('report').href = `${newIssue}?${new URLSearchParams({ title: 'A wrong answer on the time clock', body: report })}`
}

find('trouble').addEventListener('change', redraw)
find('break').addEventListener('click', () => switchAll(true))
find('fix').addEventListener('click', () => switchAll(false))
find('cards').addEventListener('click', event => {
  if (!(event.target as HTMLElement).closest('button.ask')) return
  corrected = true
  redraw()
  find('summary').focus({ preventScroll: true }) // the button is gone, so the focus needs a new place
})

function switchAll(on: boolean): void {
  for (const input of switches) input.checked = on
  corrected = false
  redraw()
}

const ownDay = find<HTMLTextAreaElement>('own-day')
ownDay.addEventListener('input', () => { find('own-card').textContent = workOut(ownDay.value) })
ownDay.closest<HTMLElement>('.own-day')!.hidden = false

function showTime(): void {
  const now = new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit' }).format(new Date())
  for (const clock of document.querySelectorAll<HTMLElement>('.now')) {
    clock.textContent = now
    clock.closest<HTMLElement>('.face')!.hidden = false
  }
}

redraw()
showTime()
setInterval(showTime, 5_000)
