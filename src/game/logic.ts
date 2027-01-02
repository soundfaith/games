import type { Answer, GameState, Level, Question, Seen } from './types'

export const DAILY_COUNT = 3

export const LEVELS: Record<Level, { name: string; tier: string; blurb: string; points: number }> = {
  easy: { name: 'Seeker', tier: 'Easy', blurb: 'Beloved stories', points: 10 },
  medium: { name: 'Disciple', tier: 'Medium', blurb: 'Deeper details', points: 20 },
  hard: { name: 'Scholar', tier: 'Hard', blurb: 'For the devoted', points: 30 },
}

export const LEVEL_IDS = Object.keys(LEVELS) as Level[]

/** Completed quests needed at a level before the next level unlocks. */
export const UNLOCK_AFTER = 7

export const completedAt = (state: GameState, level: Level): number =>
  Object.values(state.history).filter((record) => record.level === level).length

export function unlockedLevels(state: GameState): Level[] {
  const unlocked: Level[] = [LEVEL_IDS[0]]
  for (let i = 1; i < LEVEL_IDS.length; i++) {
    if (completedAt(state, LEVEL_IDS[i - 1]) < UNLOCK_AFTER) break
    unlocked.push(LEVEL_IDS[i])
  }
  return unlocked
}

/** The chosen level if it is unlocked, otherwise the highest unlocked level. */
export function activeLevel(state: GameState): Level {
  const unlocked = unlockedLevels(state)
  return unlocked.includes(state.level) ? state.level : unlocked[unlocked.length - 1]
}

export const initialState = (): GameState => ({
  level: 'easy',
  points: 0,
  combo: 0,
  bestCombo: 0,
  dayStreak: 0,
  bestDayStreak: 0,
  lastCompleted: null,
  daily: null,
  history: {},
  seen: {},
  sound: true,
})

/** Local calendar date as YYYY-MM-DD. */
export function dateKey(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function dayNumber(key: string): number {
  const [y, m, d] = key.split('-').map(Number)
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000)
}

export function shiftDate(key: string, days: number): string {
  return new Date((dayNumber(key) + days) * 86_400_000).toISOString().slice(0, 10)
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function hashString(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return h >>> 0
}

export function seededRandom(seed: string): () => number {
  let a = hashString(seed)
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/**
 * The same three questions for everyone on a given date and level. A level's pool is
 * reshuffled each cycle, so nothing repeats until the whole pool has been used.
 */
export function dailyQuestions(pool: Question[], level: Level, date: string): Question[] {
  const perCycle = Math.floor(pool.length / DAILY_COUNT)
  const day = dayNumber(date)
  const cycle = Math.floor(day / perCycle)
  const start = (day % perCycle) * DAILY_COUNT
  return shuffle(pool, seededRandom(`${level}:${cycle}`)).slice(start, start + DAILY_COUNT)
}

export const optionOrder = (question: Question, salt: string): string[] =>
  shuffle(question.a, seededRandom(`${question.id}:${salt}`))

/** Free play: unseen questions first, then missed ones, then the least recently seen. */
export function nextPractice(
  pool: Question[],
  seen: Record<string, Seen>,
  exclude: ReadonlySet<string>,
  random: () => number = Math.random,
): Question {
  const available = pool.filter((q) => !exclude.has(q.id))
  const candidates = available.length ? available : pool
  const unseen = candidates.filter((q) => !seen[q.id])
  const missed = candidates.filter((q) => seen[q.id] && !seen[q.id].last)
  let group = unseen.length ? unseen : missed
  if (!group.length) {
    group = [...candidates].sort((a, b) => seen[a.id].at - seen[b.id].at).slice(0, 10)
  }
  return group[Math.floor(random() * group.length)]
}

/** A streak survives until the end of the day after the last completed quest. */
export function currentStreak(state: GameState, today: string): number {
  const last = state.lastCompleted
  return last && dayNumber(today) - dayNumber(last) <= 1 ? state.dayStreak : 0
}

export const comboMultiplier = (combo: number): number => 1 + Math.min(Math.max(combo - 1, 0), 10) / 10

export const pointsFor = (level: Level, combo: number): number => Math.round(LEVELS[level].points * comboMultiplier(combo))

export function todaysQuest(state: GameState, today: string) {
  return state.daily?.date === today ? state.daily : null
}

export const isQuestComplete = (state: GameState, today: string): boolean =>
  Boolean(state.history[today]) || (todaysQuest(state, today)?.answers.length ?? 0) >= DAILY_COUNT

type AnswerInput = {
  question: Question
  choice: string
  level: Level
  /** Set for daily quest answers: the date the quest belongs to. */
  questDate?: string
  now?: number
}

export function recordAnswer(state: GameState, { question, choice, level, questDate, now = Date.now() }: AnswerInput): GameState {
  const quest = questDate ? (state.daily?.date === questDate ? state.daily : { date: questDate, level, answers: [] as Answer[] }) : null
  // Guards against double taps and a second tab recording the same daily answer.
  if (quest && (state.history[quest.date] || quest.answers.some((a) => a.id === question.id))) return state

  const correct = choice === question.a[0]
  const combo = correct ? state.combo + 1 : 0
  const previous = state.seen[question.id]
  const next: GameState = {
    ...state,
    combo,
    bestCombo: Math.max(state.bestCombo, combo),
    points: state.points + (correct ? pointsFor(level, combo) : 0),
    seen: {
      ...state.seen,
      [question.id]: {
        right: (previous?.right ?? 0) + (correct ? 1 : 0),
        wrong: (previous?.wrong ?? 0) + (correct ? 0 : 1),
        last: correct,
        at: now,
      },
    },
  }
  if (!quest) return next

  const answers = [...quest.answers, { id: question.id, choice, correct }]
  next.daily = { ...quest, answers }
  if (answers.length < DAILY_COUNT) return next

  const last = state.lastCompleted
  const dayStreak = last && dayNumber(quest.date) - dayNumber(last) === 1 ? state.dayStreak + 1 : 1
  next.dayStreak = dayStreak
  next.bestDayStreak = Math.max(state.bestDayStreak, dayStreak)
  next.lastCompleted = quest.date
  next.history = { ...state.history, [quest.date]: { level: quest.level, results: answers.map((a) => a.correct) } }
  return next
}

export function totals(state: GameState) {
  let right = 0
  let wrong = 0
  for (const s of Object.values(state.seen)) {
    right += s.right
    wrong += s.wrong
  }
  const answered = right + wrong
  return { answered, accuracy: answered ? Math.round((right / answered) * 100) : 0 }
}

/** Distinct questions answered correctly at least once in a level (ids are prefixed by level). */
export const mastered = (state: GameState, level: Level): number =>
  Object.entries(state.seen).filter(([id, s]) => id.startsWith(`${level[0]}-`) && s.right > 0).length

const BOOK_GROUPS: [string, string[]][] = [
  ['The Law', ['genesis', 'exodus', 'leviticus', 'numbers', 'deuteronomy']],
  ['History', ['joshua', 'judges', 'ruth', '1_samuel', '2_samuel', '1_kings', '2_kings', '1_chronicles', '2_chronicles', 'ezra', 'nehemiah', 'tobit', 'judith', 'esther', 'esther_greek', '1_maccabees', '2_maccabees']],
  ['Wisdom', ['job', 'psalms', 'proverbs', 'ecclesiastes', 'song_of_solomon', 'wisdom', 'sirach']],
  ['Prophets', ['isaiah', 'jeremiah', 'lamentations', 'baruch', 'ezekiel', 'daniel', 'daniel_greek', 'hosea', 'joel', 'amos', 'obadiah', 'jonah', 'micah', 'nahum', 'habakkuk', 'zephaniah', 'haggai', 'zechariah', 'malachi']],
  ['Gospels', ['matthew', 'mark', 'luke', 'john']],
  ['Acts', ['acts']],
  ['Revelation', ['revelation']],
]

export function category(book: string): string {
  return BOOK_GROUPS.find(([, books]) => books.includes(book))?.[0] ?? 'Letters'
}

export const scriptureUrl = (question: Question): string =>
  `https://soundfaith.app/#/read?book=${encodeURIComponent(question.book)}&chapter=${question.chapter}`
