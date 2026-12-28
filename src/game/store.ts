import { useCallback, useEffect, useState } from 'react'
import { initialState } from './logic'
import type { GameState, Level, Question } from './types'

const KEY = 'sfg.quest.v1'

function load(): GameState {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return saved && typeof saved === 'object' ? { ...initialState(), ...saved } : initialState()
  } catch {
    return initialState()
  }
}

export function useGameState() {
  const [state, setState] = useState(load)

  const update = useCallback((change: (state: GameState) => GameState) => {
    setState((current) => {
      const next = change(current)
      try {
        localStorage.setItem(KEY, JSON.stringify(next))
      } catch {
        // Private mode or full storage: keep playing without persistence.
      }
      return next
    })
  }, [])

  useEffect(() => {
    const sync = (event: StorageEvent) => event.key === KEY && setState(load())
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  return [state, update] as const
}

export type UpdateGame = ReturnType<typeof useGameState>[1]

const loaders: Record<Level, () => Promise<{ default: Question[] }>> = {
  easy: () => import('../data/easy.json'),
  medium: () => import('../data/medium.json'),
  hard: () => import('../data/hard.json'),
}

const cache = new Map<Level, Question[]>()

export function useQuestions(level: Level) {
  const [, setVersion] = useState(0)
  const [failed, setFailed] = useState<Level | null>(null)

  const fetchPool = useCallback(() => {
    loaders[level]()
      .then((module) => {
        cache.set(level, module.default)
        setVersion((v) => v + 1)
      })
      .catch(() => setFailed(level))
  }, [level])

  useEffect(() => {
    if (!cache.has(level)) fetchPool()
  }, [level, fetchPool])

  const retry = () => {
    setFailed(null)
    fetchPool()
  }

  return { pool: cache.get(level), error: failed === level, retry }
}
