/** Markup that is safe to put on a page. Plain text becomes markup only through `html`. */
export class Markup {
  readonly text: string
  constructor(text: string) {
    this.text = text
  }
  toString(): string {
    return this.text
  }
}

export type Printable = Markup | string | number | false | null | undefined | readonly Printable[]

/**
 * Builds markup from a template. Every value is escaped unless it is markup already, so there is no
 * escaping to forget. Lists are joined. false, null and undefined print nothing.
 */
export function html(parts: TemplateStringsArray, ...values: Printable[]): Markup {
  return new Markup(parts.reduce((page, part, i) => page + print(values[i - 1]) + part))
}

function print(value: Printable): string {
  if (value instanceof Markup) return value.text
  if (Array.isArray(value)) return value.map(print).join('')
  if (value === false || value === null || value === undefined) return ''
  return String(value).replace(/[&<>"']/g, character => `&#${character.charCodeAt(0)};`)
}
