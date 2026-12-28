// Validates data/questions/*.txt and writes src/data/{level}.json with verse text embedded.
// Verse text is the World English Bible (public domain), read from the SoundFaith bible repo.
// Override its location with BIBLE_DATA_DIR.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const bibleDir = process.env.BIBLE_DATA_DIR ?? resolve(root, '../bible/src/data')
const levels = ['easy', 'medium', 'hard']
const minPerLevel = 100

if (!existsSync(bibleDir)) {
  console.error(`Bible data not found at ${bibleDir}. Set BIBLE_DATA_DIR. (Committed src/data/*.json still builds.)`)
  process.exit(1)
}

const displayNames = { psalms: 'Psalm', daniel_greek: 'Daniel', esther_greek: 'Esther', song_of_solomon: 'Song of Songs' }
const books = new Map()
const loadBook = (id) => {
  if (!books.has(id)) {
    const file = join(bibleDir, `${id}.json`)
    books.set(id, existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null)
  }
  return books.get(id)
}

const hash = (text) => {
  let h = 2166136261
  for (const char of text) h = Math.imul(h ^ char.codePointAt(0), 16777619)
  return (h >>> 0).toString(36)
}

const stop = new Set('the a an of and to in on his her with for he him they them is was what which who whose god'.split(' '))
const words = (text) => text.toLowerCase().replace(/[’']s\b/g, '').match(/[a-z0-9]+/g) ?? []
const supports = (answer, verse) => {
  const significant = words(answer).filter((word) => !stop.has(word))
  const haystack = words(verse).join(' ')
  return significant.length === 0 || significant.some((word) => haystack.includes(word.slice(0, Math.max(4, word.length - 2))))
}

const errors = []
const review = []
const seen = new Map()
const ids = new Set()
const counts = {}

for (const level of levels) {
  const lines = readFileSync(join(root, 'data/questions', `${level}.txt`), 'utf8').split(/\r?\n/)
  const out = []
  lines.forEach((line, index) => {
    if (!line.trim() || line.startsWith('#')) return
    const where = `${level}.txt:${index + 1}`
    const parts = line.split('|').map((part) => part.trim())
    if (parts.length !== 6 || parts.some((part) => !part)) return errors.push(`${where} expected 6 non-empty fields`)
    const [q, ...rest] = parts
    const a = rest.slice(0, 4)
    const reference = rest[4]
    if (new Set(a.map((option) => option.toLowerCase())).size !== 4) errors.push(`${where} duplicate options`)

    const key = words(q).join(' ')
    if (seen.has(key)) errors.push(`${where} duplicates question at ${seen.get(key)}`)
    seen.set(key, where)

    const match = reference.match(/^([a-z0-9_]+) (\d+):(\d+)(?:-(\d+))?$/)
    if (!match) return errors.push(`${where} bad reference "${reference}"`)
    const [, bookId, chapter, start, end = start] = match
    const book = loadBook(bookId)
    if (!book) return errors.push(`${where} unknown book "${bookId}"`)
    const verses = book.verses.filter((v) => v.chapter === +chapter && v.verse >= +start && v.verse <= +end)
    if (verses.length !== +end - +start + 1) return errors.push(`${where} verses not found: ${reference}`)

    const text = verses.map((v) => v.text.trim()).join(' ')
    if (!supports(a[0], text)) review.push(`${where} "${a[0]}" not in ${reference}: ${text.slice(0, 160)}`)

    const id = `${level[0]}-${hash(q)}`
    if (ids.has(id)) errors.push(`${where} id collision`)
    ids.add(id)

    out.push({
      id,
      q,
      a,
      ref: `${displayNames[bookId] ?? book.name} ${chapter}:${start}${end === start ? '' : `–${end}`}`,
      book: bookId,
      chapter: +chapter,
      verse: text,
    })
  })
  if (out.length < minPerLevel) errors.push(`${level}: expected at least ${minPerLevel} questions, found ${out.length}`)
  counts[level] = out.length
  mkdirSync(join(root, 'src/data'), { recursive: true })
  writeFileSync(join(root, 'src/data', `${level}.json`), JSON.stringify(out))
  console.log(`${level}: ${out.length} questions`)
}
writeFileSync(join(root, 'src/data/counts.json'), JSON.stringify(counts))

if (review.length) console.log(`\nReview (${review.length}) – answer wording not found in cited verses:\n${review.join('\n')}`)
if (errors.length) {
  console.error(`\n${errors.length} error(s):\n${errors.join('\n')}`)
  process.exit(1)
}
console.log('\nAll questions valid.')
