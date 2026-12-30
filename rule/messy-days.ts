// Prints random messy days with the TypeScript answers, for the other languages to be compared with.
import { randomDays, recompute } from './examples.ts'
import { timeCard } from './timecard.ts'

const [count = '5000', seed = '1974'] = process.argv.slice(2)
process.stdout.write(recompute(randomDays(Number(count), Number(seed)), all => all.map(timeCard)))
