import { describe, expect, it } from 'vitest'
import easy from '../data/easy.json'
import { currentStreak, dailyQuestions, initialState, nextPractice, recordAnswer, shiftDate } from './logic'
import type { GameState, Question } from './types'

const pool = easy as Question[]

function playQuest(state: GameState, date: string, correct = true) {
  return dailyQuestions(pool, 'easy', date).reduce(
    (s, question) => recordAnswer(s, { question, choice: question.a[correct ? 0 : 1], level: 'easy', questDate: date }),
    state,
  )
}

describe('daily questions', () => {
  it('are stable for a date and do not repeat within a cycle', () => {
    expect(dailyQuestions(pool, 'easy', '2026-03-01')).toEqual(dailyQuestions(pool, 'easy', '2026-03-01'))
    // Align to the start of a 33-day cycle.
    let start = '2026-03-01'
    while ((Date.parse(start) / 86_400_000) % 33 !== 0) start = shiftDate(start, 1)
    const ids = Array.from({ length: 33 }, (_, i) => dailyQuestions(pool, 'easy', shiftDate(start, i))).flat().map((q) => q.id)
    expect(new Set(ids).size).toBe(99)
  })
})

describe('streaks', () => {
  it('grows on consecutive days across month ends and resets after a gap', () => {
    let state = playQuest(initialState(), '2026-01-31')
    state = playQuest(state, '2026-02-01', false)
    expect(state.dayStreak).toBe(2)
    expect(currentStreak(state, '2026-02-02')).toBe(2)
    expect(currentStreak(state, '2026-02-03')).toBe(0)
    state = playQuest(state, '2026-02-05')
    expect(state.dayStreak).toBe(1)
    expect(state.bestDayStreak).toBe(2)
  })

  it('counts a quest once even if its answers are replayed', () => {
    const once = playQuest(initialState(), '2026-02-01')
    expect(playQuest(once, '2026-02-01')).toBe(once)
  })
})

describe('scoring', () => {
  it('multiplies points by the answer combo and resets it on a miss', () => {
    const answer = (s: GameState, i: number, right = true) =>
      recordAnswer(s, { question: pool[i], choice: pool[i].a[right ? 0 : 1], level: 'easy' })
    let state = answer(answer(initialState(), 0), 1)
    expect(state.points).toBe(10 + 11)
    state = answer(state, 2, false)
    expect(state).toMatchObject({ combo: 0, bestCombo: 2, points: 21 })
    expect(state.lastCompleted).toBeNull()
  })
})

describe('free play', () => {
  it('serves unseen questions before missed ones', () => {
    const seen = Object.fromEntries(pool.slice(1).map((q) => [q.id, { right: 0, wrong: 1, last: false, at: 1 }]))
    expect(nextPractice(pool, seen, new Set()).id).toBe(pool[0].id)
  })
})
