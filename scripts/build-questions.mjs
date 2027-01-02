// Validates data/questions/{level}/*.txt and writes src/data/{level}.json with verse text embedded.
// Verse text is the World English Bible (public domain), read from the SoundFaith bible repo.
// Override its location with BIBLE_DATA_DIR.
//
//   node scripts/build-questions.mjs                     validate everything and write JSON
//   node scripts/build-questions.mjs --check <file...>   report problems in these files only
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const bibleDir = process.env.BIBLE_DATA_DIR ?? resolve(root, '../bible/src/data')
const sourceDir = join(root, 'data/questions')
const levels = ['easy', 'medium', 'hard']
/** Questions each level must have. Each level's pool cycles once all of it has been used. */
const minPerLevel = { easy: 500, medium: 300, hard: 200 }

const checkOnly = process.argv[2] === '--check'
const checked = new Set(process.argv.slice(3).map((file) => resolve(file)))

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
  return h >>> 0
}

const stop = new Set(
  'the a an of and or to in on at by his her its their with for from he him she they them it is was were be been what which who whom whose that this god lord you your i me my'.split(' '),
)
const words = (text) => text.toLowerCase().replace(/[’']s\b/g, '').match(/[\p{L}\p{N}]+/gu) ?? []
const significant = (text) => words(text).filter((word) => !stop.has(word))
const stem = (word) => word.slice(0, Math.max(4, word.length - 2))
const supports = (answer, verse) => {
  const needed = significant(answer)
  const haystack = words(verse).join(' ')
  return needed.length === 0 || needed.some((word) => haystack.includes(stem(word)))
}
const similarity = (a, b) => {
  const shared = [...a].filter((word) => b.has(word)).length
  return shared / (a.size + b.size - shared || 1)
}

const errors = []
const warnings = []
const questions = []
const byText = new Map()
const byAnswer = new Map()

for (const level of levels) {
  const dir = join(sourceDir, level)
  const files = readdirSync(dir).filter((file) => file.endsWith('.txt')).sort()
  // The original set comes first so later duplicates are reported against it.
  files.sort((a, b) => (a === 'core.txt' ? -1 : b === 'core.txt' ? 1 : 0))
  for (const file of files) {
    const path = join(dir, file)
    const report = !checkOnly || checked.has(path)
    const lines = readFileSync(path, 'utf8').split(/\r?\n/)
    lines.forEach((line, index) => {
      if (!line.trim() || line.startsWith('#')) return
      const where = `${level}/${basename(file)}:${index + 1}`
      const error = (message) => report && errors.push(`${where} ${message}`)
      const warn = (message) => report && warnings.push(`${where} ${message}`)

      const parts = line.split('|').map((part) => part.trim())
      if (parts.length !== 6 || parts.some((part) => !part)) return error('expected 6 non-empty fields')
      const [q, ...rest] = parts
      const a = rest.slice(0, 4)
      const reference = rest[4]
      if (new Set(a.map((option) => words(option).join(' '))).size !== 4) error('duplicate options')
      if (q.length > 160) error(`question is ${q.length} characters (max 160)`)
      if (a.some((option) => option.length > 70)) error('an option is over 70 characters')

      const match = reference.match(/^([a-z0-9_]+) (\d+):(\d+)(?:-(\d+))?$/)
      if (!match) return error(`bad reference "${reference}"`)
      const [, bookId, chapter, start, end = start] = match
      const book = loadBook(bookId)
      if (!book) return error(`unknown book "${bookId}"`)
      const verses = book.verses.filter((v) => v.chapter === +chapter && v.verse >= +start && v.verse <= +end)
      if (+end < +start || verses.length !== +end - +start + 1) return error(`verses not found: ${reference}`)
      if (verses.length > 6) error(`cites ${verses.length} verses (max 6)`)
      const text = verses.map((v) => v.text.trim()).join(' ')

      const key = words(q).join(' ')
      const answer = words(a[0]).join(' ')
      if (byText.has(key)) return error(`duplicates the question at ${byText.get(key)}`)
      byText.set(key, where)

      // Same answer with much the same wording, or from the same verses, is the same question.
      const tokens = new Set(significant(q))
      const passage = `${bookId} ${chapter}:${start}`
      const twins = byAnswer.get(answer) ?? []
      const twin = twins.find((other) => {
        const overlap = similarity(tokens, other.tokens)
        return overlap >= 0.7 || (other.passage === passage && overlap >= 0.25)
      })
      if (twin) error(`repeats ${twin.where}: "${twin.q}"`)
      byAnswer.set(answer, [...twins, { q, tokens, passage, where }])

      if (!supports(a[0], text)) warn(`answer "${a[0]}" not worded in ${reference}: ${text.slice(0, 200)}`)
      const asked = words(q).join(' ')
      const needed = significant(a[0])
      if (needed.length && needed.every((word) => ` ${asked} `.includes(` ${word} `))) error(`question gives away the answer "${a[0]}"`)

      const id = `${level[0]}-${hash(q).toString(36)}`
      questions.push({
        level,
        report,
        longest: a.slice(1).every((option) => a[0].length > option.length),
        data: {
          id,
          q,
          a,
          ref: `${displayNames[bookId] ?? book.name} ${chapter}:${start}${end === start ? '' : `–${end}`}`,
          book: bookId,
          chapter: +chapter,
          verse: text,
        },
      })
    })
  }
}

const ids = new Set()
for (const { data } of questions) {
  if (ids.has(data.id)) errors.push(`id collision on "${data.q}"`)
  ids.add(data.id)
}

/**
 * The array order is the order of the daily quests: day 1 takes the first three, and so on.
 * It's a fixed shuffle, rearranged so one day doesn't draw twice from the same book.
 */
function yearlyOrder(items) {
  const queue = [...items].sort((a, b) => hash(`year:${a.id}`) - hash(`year:${b.id}`))
  const ordered = []
  while (queue.length) {
    const day = ordered.slice(ordered.length - (ordered.length % 3))
    const next = queue.findIndex((item) => day.every((other) => other.book !== item.book && other.a[0] !== item.a[0]))
    ordered.push(...queue.splice(Math.max(next, 0), 1))
  }
  return ordered
}

const report = questions.filter((item) => item.report)
const longest = report.filter((item) => item.longest).length
console.log(`${report.length} questions read. Correct answer is the longest option in ${Math.round((100 * longest) / (report.length || 1))}% (aim for 35% or less).`)
if (warnings.length) console.log(`\nReview (${warnings.length}):\n${warnings.join('\n')}`)

if (!checkOnly) {
  const counts = {}
  const pools = {}
  for (const level of levels) {
    const pool = (pools[level] = questions.filter((item) => item.level === level).map((item) => item.data))
    counts[level] = pool.length
    if (pool.length < minPerLevel[level]) errors.push(`${level}: expected at least ${minPerLevel[level]} questions, found ${pool.length}`)
    console.log(`${level}: ${pool.length} questions`)
  }
  if (errors.length === 0) {
    mkdirSync(join(root, 'src/data'), { recursive: true })
    for (const level of levels) writeFileSync(join(root, 'src/data', `${level}.json`), JSON.stringify(yearlyOrder(pools[level])))
    writeFileSync(join(root, 'src/data/counts.json'), JSON.stringify(counts))
  }
}

if (errors.length) {
  console.error(`\n${errors.length} error(s):\n${errors.join('\n')}`)
  process.exit(1)
}
console.log('\nNo errors.')
