import { describe } from '../rule/timecard.ts'
import { playDay, runningTotal, TRUE_MINUTES, type Arrival, type Trouble } from './clock.ts'
import { html, type Markup, type Printable } from './html.ts'

/** Both time cards for Ana's day, side by side. The build and the browser draw them with this. */
export function cards(trouble: ReadonlySet<Trouble>, corrected = false): Markup {
  const { quick, lasting } = playDay(trouble, corrected)
  const quickIsRight = quick.minutes === TRUE_MINUTES

  const quickRows = quick.arrived.map((punch, i) => row(punch, hours(runningTotal(quick.arrived.slice(0, i + 1)))))
  if (trouble.has('wiped')) quickRows.push(html`<li class="wiped"><span>Total wiped</span> <span>${hours(0)}</span></li>`)

  const lastingRows = lasting.arrived
    .toSorted((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0))
    .map((punch, i, all) => {
      const repeat = all[i - 1]?.at === punch.at && all[i - 1]?.kind === punch.kind
      return row(punch, repeat ? 'repeat' : punch.note, repeat)
    })

  return html`
    ${card('quick', 'The quick way', 'Sends a punch once. Keeps only the total.', quickRows, quick.minutes,
      quickIsRight ? 'right' : 'wrong',
      !quickIsRight ? 'It doesn’t know that it’s wrong.' : trouble.size ? 'Right, by accident.' : 'Right, as long as nothing goes wrong.')}
    ${card('lasting', 'The way that lasts', 'Sends a punch until it arrives. Keeps them all and adds them up.', lastingRows, lasting.minutes,
      lasting.day.noTimeOut ? 'ask' : lasting.minutes === TRUE_MINUTES ? 'right' : 'wrong',
      lasting.day.noTimeOut ? 'The time-out is missing. It won’t guess.'
        : corrected && trouble.has('forgot') ? 'Fixed by adding a punch, not by changing the total.'
          : 'Nothing was thrown away, so nothing is lost.')}
  `
}

/** The same result as one line of text, for screen readers and for reports of a wrong answer. */
export function summary(trouble: ReadonlySet<Trouble>, corrected = false): string {
  const { quick, lasting } = playDay(trouble, corrected)
  return `Ana worked ${hours(TRUE_MINUTES)}. The quick way says ${hours(quick.minutes)}. The way that lasts says ${describe(lasting.day)}.`
}

/** `ask` means a person has to answer. It is drawn as a button that adds the answer to the card. */
type Verdict = 'right' | 'wrong' | 'ask'

function card(name: string, title: string, how: string, rows: Markup[], minutes: number, verdict: Verdict, remark: string): Markup {
  return html`
    <article class="timecard ${name}">
      <h3>${title}</h3>
      <p class="how">${how}</p>
      <ol class="punches">${rows}</ol>
      <p class="total"><span class="label">Hours</span> <strong class="stamp">${hours(minutes)}</strong></p>
      ${verdict === 'ask'
        ? html`<button type="button" class="verdict ask">Ask Ana</button>`
        : html`<p class="verdict ${verdict}">${verdict}</p>`}
      <p class="remark">${remark}</p>
    </article>`
}

function row(punch: Arrival, beside: Printable, crossedOut = false): Markup {
  return html`<li${crossedOut && html` class="repeat"`}><span class="stamp">${punch.kind} ${punch.at.slice(11)}</span> <span>${beside}</span></li>`
}

const hours = (minutes: number) => describe({ minutes, noTimeIn: false, noTimeOut: false })
