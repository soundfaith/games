export type Level = 'easy' | 'medium' | 'hard'

export type Question = {
  id: string
  q: string
  /** The first option is the correct one; the UI shuffles before display. */
  a: string[]
  ref: string
  book: string
  chapter: number
  verse: string
}

export type Answer = { id: string; choice: string; correct: boolean }

export type DailyQuest = { date: string; level: Level; answers: Answer[] }

export type Seen = { right: number; wrong: number; last: boolean; at: number }

export type GameState = {
  level: Level
  points: number
  combo: number
  bestCombo: number
  dayStreak: number
  bestDayStreak: number
  lastCompleted: string | null
  daily: DailyQuest | null
  /** Completed daily quests keyed by local date. */
  history: Record<string, { level: Level; results: boolean[] }>
  seen: Record<string, Seen>
  sound: boolean
}
