import { House } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { AnimatedNumber } from '../components/ui'
import { rise } from '../components/variants'
import counts from '../data/counts.json'
import { DAILY_COUNT, LEVELS, LEVEL_IDS, currentStreak, dayNumber, mastered, parseDateKey, shiftDate, totals } from '../game/logic'
import type { GameState } from '../game/types'

const WEEKS = 5

export function Journey({ state, today, onReset }: { state: GameState; today: string; onReset: () => void }) {
  const [confirming, setConfirming] = useState(false)
  const { answered, accuracy } = totals(state)
  const weekday = parseDateKey(today).getDay()
  const start = shiftDate(today, -weekday - 7 * (WEEKS - 1))
  const days = Array.from({ length: WEEKS * 7 }, (_, i) => shiftDate(start, i))
  const stats = [
    ['Day streak', currentStreak(state, today), ''],
    ['Best streak', state.bestDayStreak, ''],
    ['Points', state.points, ''],
    ['Accuracy', accuracy, '%'],
  ] as const

  return (
    <motion.div initial="hidden" animate="show" transition={{ staggerChildren: 0.08 }} className="mx-auto max-w-4xl pt-8 sm:pt-16">
      <motion.header variants={rise}>
        <a href="#/" className="btn btn-secondary mb-8 min-h-11 px-5 text-sm">
          <House className="size-4" /> Back to home
        </a>
        <p className="eyebrow">Your journey</p>
        <h1 className="font-display mt-4 text-4xl text-balance sm:text-6xl">
          Little by little, <em className="text-gold">day by day.</em>
        </h1>
        <p className="mt-4 text-muted">
          {answered.toLocaleString()} {answered === 1 ? 'question' : 'questions'} answered so far.
        </p>
      </motion.header>

      <motion.dl variants={rise} className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:grid-cols-4 sm:gap-4">
        {stats.map(([label, value, suffix]) => (
          <div key={label} className="card p-5 sm:p-6">
            <dt className="eyebrow">{label}</dt>
            <dd className="font-display mt-3 text-4xl">
              <AnimatedNumber value={value} />
              {suffix}
            </dd>
          </div>
        ))}
      </motion.dl>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <motion.section variants={rise} className="card p-6 sm:p-8">
          <h2 className="eyebrow">Daily quests</h2>
          <div className="mt-6 grid grid-cols-7 gap-2 text-center">
            {days.slice(0, 7).map((date) => (
              <span key={date} className="text-[0.65rem] font-bold text-muted" aria-hidden="true">
                {parseDateKey(date).toLocaleDateString(undefined, { weekday: 'narrow' })}
              </span>
            ))}
            {days.map((date) => {
              const record = state.history[date]
              const score = record?.results.filter(Boolean).length
              const tone = !record
                ? 'bg-line/50 text-muted'
                : score === DAILY_COUNT
                  ? 'bg-accent text-on-accent'
                  : score
                    ? 'bg-accent/35 text-ink'
                    : 'border border-accent text-ink'
              const label = `${parseDateKey(date).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}: ${record ? `${score} of ${DAILY_COUNT} correct` : 'no quest'}`
              return (
                <span
                  key={date}
                  role="img"
                  aria-label={label}
                  title={label}
                  className={`grid aspect-square place-items-center rounded-xl text-xs font-bold ${tone} ${date === today ? 'ring-2 ring-gold ring-offset-2 ring-offset-surface' : ''} ${dayNumber(date) > dayNumber(today) ? 'opacity-30' : ''}`}
                >
                  {parseDateKey(date).getDate()}
                </span>
              )
            })}
          </div>
        </motion.section>

        <motion.section variants={rise} className="card p-6 sm:p-8">
          <h2 className="eyebrow">Mastery</h2>
          <ul className="mt-6 flex flex-col gap-7">
            {LEVEL_IDS.map((id) => {
              const count = mastered(state, id)
              return (
                <li key={id}>
                  <p className="flex items-baseline justify-between">
                    <span className="font-display text-2xl">{LEVELS[id].name}</span>
                    <span className="text-sm font-bold text-muted tabular-nums">{count}/{counts[id]}</span>
                  </p>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-line">
                    <motion.div
                      className="h-full rounded-full bg-linear-to-r from-accent to-gold-bright"
                      initial={{ width: 0 }}
                      animate={{ width: `${(count / counts[id]) * 100}%` }}
                      transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
          <p className="mt-8 text-sm text-muted">A question is mastered once you answer it correctly.</p>
        </motion.section>
      </div>

      <motion.div variants={rise} className="mt-12 flex flex-col items-center gap-4 text-center">
        <a href="#/" className="btn btn-primary">
          Back to today
        </a>
        <p className="mt-4 text-sm text-muted">Your progress is saved on this device.</p>
        {confirming ? (
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm font-bold">
            <span>Erase streak, points and history?</span>
            <button
              type="button"
              className="text-bad underline underline-offset-4"
              onClick={() => {
                onReset()
                setConfirming(false)
              }}
            >
              Yes, reset
            </button>
            <button type="button" className="text-muted underline underline-offset-4" onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </div>
        ) : (
          <button type="button" className="text-sm font-semibold text-muted underline underline-offset-4 hover:text-ink" onClick={() => setConfirming(true)}>
            Reset progress
          </button>
        )}
      </motion.div>
    </motion.div>
  )
}
