import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { Header, type Theme } from './components/Header'
import { Backdrop, LogoMark } from './components/ui'
import { DAILY_COUNT, LEVELS, activeLevel, currentStreak, dateKey, initialState, parseDateKey, todaysQuest, unlockedLevels } from './game/logic'
import { useGameState, useQuestions } from './game/store'
import type { Level } from './game/types'
import { Home } from './views/Home'
import { Journey } from './views/Journey'
import { DailyPlay, PracticePlay } from './views/Play'

const THEME_KEY = 'sfg.theme'
const ROUTES = ['daily', 'practice', 'journey'] as const
type Route = (typeof ROUTES)[number] | 'home'

const readRoute = (): Route => ROUTES.find((r) => location.hash === `#/${r}`) ?? 'home'

function useRoute() {
  const [route, setRoute] = useState(readRoute)
  useEffect(() => {
    const onChange = () => {
      setRoute(readRoute())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

/** Stays current if the app is left open past midnight. */
function useToday() {
  const [today, setToday] = useState(() => dateKey())
  useEffect(() => {
    const tick = () => setToday(dateKey())
    const timer = setInterval(tick, 15_000)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])
  return today
}

function readStoredTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    return saved === 'light' || saved === 'dark' ? saved : null
  } catch {
    return null
  }
}

function paintTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#091214' : '#f7f5ef')
}

function useTheme() {
  // index.html sets the attribute before first paint.
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'))

  useEffect(() => {
    const system = window.matchMedia('(prefers-color-scheme: dark)')
    const follow = () => {
      if (readStoredTheme()) return
      const next = system.matches ? 'dark' : 'light'
      paintTheme(next)
      setTheme(next)
    }
    system.addEventListener('change', follow)
    return () => system.removeEventListener('change', follow)
  }, [])

  const toggle = (event: MouseEvent) => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem(THEME_KEY, next)
    } catch {
      // The choice still applies for this visit.
    }
    const apply = () => {
      paintTheme(next)
      flushSync(() => setTheme(next))
    }
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return apply()
    const box = event.currentTarget.getBoundingClientRect()
    document.documentElement.style.setProperty('--reveal-x', `${box.x + box.width / 2}px`)
    document.documentElement.style.setProperty('--reveal-y', `${box.y + box.height / 2}px`)
    document.startViewTransition(apply)
  }

  return [theme, toggle] as const
}

export default function App() {
  const [state, update] = useGameState()
  const route = useRoute()
  const today = useToday()
  const [theme, toggleTheme] = useTheme()
  const [toast, setToast] = useState('')
  const toastTimer = useRef(0)
  // An unfinished quest keeps its level even if free play switched levels.
  const quest = todaysQuest(state, today)
  const dailyLevel = quest?.level ?? activeLevel(state)
  const level = route === 'daily' ? dailyLevel : activeLevel(state)
  const { pool, error, retry } = useQuestions(level)
  const playing = route === 'daily' || route === 'practice'

  const notify = (message: string) => {
    window.clearTimeout(toastTimer.current)
    setToast(message)
    toastTimer.current = window.setTimeout(() => setToast(''), 2600)
  }

  const share = async (date: string) => {
    const record = state.history[date]
    if (!record) return
    const squares = record.results.map((right) => (right ? '🟩' : '🟥')).join('')
    const day = parseDateKey(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    const text = [
      `SoundFaith Daily Quest · ${day}`,
      `${LEVELS[record.level].name} ${squares} ${record.results.filter(Boolean).length}/${DAILY_COUNT}`,
      `🔥 ${currentStreak(state, today)} day streak`,
      'https://games.soundfaith.app',
    ].join('\n')
    try {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ text })
      } else {
        await navigator.clipboard.writeText(text)
        notify('Result copied. Share it with a friend.')
      }
    } catch (reason) {
      if ((reason as Error).name !== 'AbortError') notify('Sharing isn’t available in this browser.')
    }
  }

  const selectLevel = (next: Level) => update((s) => (unlockedLevels(s).includes(next) ? { ...s, level: next } : s))

  const playProps = pool && { state, update, today, pool, level }

  return (
    <MotionConfig reducedMotion="user">
      <Backdrop />
      <div className="flex min-h-dvh flex-col">
        {!playing && (
          <Header
            theme={theme}
            onToggleTheme={toggleTheme}
            sound={state.sound}
            onToggleSound={() => update((s) => ({ ...s, sound: !s.sound }))}
            streak={currentStreak(state, today)}
          />
        )}

        <motion.div key={route} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }} className="flex-1">
          {route === 'home' && (
            <main className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-8">
              <Home state={state} today={today} onSelectLevel={selectLevel} onShare={() => void share(today)} />
            </main>
          )}
          {route === 'journey' && (
            <main className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-8">
              <Journey state={state} today={today} onReset={() => update((s) => ({ ...initialState(), level: s.level, sound: s.sound }))} />
            </main>
          )}
          {playing &&
            (playProps ? (
              route === 'daily' ? (
                <DailyPlay key={level} {...playProps} onShare={(date) => void share(date)} />
              ) : (
                <PracticePlay key={level} {...playProps} onSelectLevel={selectLevel} />
              )
            ) : (
              <main className="grid min-h-dvh place-content-center justify-items-center gap-5 px-6 text-center">
                {error ? (
                  <>
                    <p className="text-muted">The questions couldn’t load. Check your connection.</p>
                    <button type="button" className="btn btn-primary" onClick={retry}>
                      Try again
                    </button>
                  </>
                ) : (
                  <>
                    <LogoMark className="size-16 animate-pulse text-gold-bright" />
                    <p className="sr-only" role="status">
                      Loading questions
                    </p>
                  </>
                )}
              </main>
            ))}
        </motion.div>

        {!playing && (
          <footer className="mx-auto w-full max-w-6xl px-4 pt-6 pb-[max(2rem,env(safe-area-inset-bottom))] text-center text-xs leading-relaxed text-muted sm:px-8">
            Scripture from the World English Bible (public domain) ·{' '}
            <a href="https://soundfaith.app" className="font-bold hover:text-ink hover:underline">
              soundfaith.app
            </a>
          </footer>
        )}
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex justify-center px-4" role="status">
        <AnimatePresence>
          {toast && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="rounded-full bg-ink px-5 py-3 text-sm font-bold text-paper shadow-soft"
            >
              {toast}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  )
}
