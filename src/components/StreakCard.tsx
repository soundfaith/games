import { Check, Flame } from 'lucide-react'
import { motion } from 'motion/react'
import { currentStreak, parseDateKey, shiftDate } from '../game/logic'
import type { GameState } from '../game/types'
import { AnimatedNumber } from './ui'

export function StreakCard({ state, today }: { state: GameState; today: string }) {
  const streak = currentStreak(state, today)
  const week = Array.from({ length: 7 }, (_, i) => shiftDate(today, i - 6))

  return (
    <section
      className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-[#24595a] via-[#174444] to-[#0e2a32] p-7 text-[#f6f1e1] shadow-soft ring-1 ring-white/8 sm:p-9"
      aria-label="Your streak"
    >
      <div className="absolute -top-24 -right-20 size-64 rounded-full bg-gold-bright/20 blur-3xl" aria-hidden="true" />
      <p className="text-[0.7rem] font-bold tracking-[0.2em] text-[#f6f1e1]/60 uppercase">Daily streak</p>
      <div className="mt-4 flex items-end justify-between">
        <p className="flex items-baseline gap-3">
          <span className="font-display text-7xl leading-none">
            <AnimatedNumber value={streak} />
          </span>
          <span className="text-sm font-semibold text-[#f6f1e1]/70">{streak === 1 ? 'day' : 'days'}</span>
        </p>
        <motion.span
          animate={streak ? { scale: [1, 1.1, 1], rotate: [0, -4, 3, 0] } : {}}
          transition={{ duration: 2.4, repeat: Infinity }}
          className="grid size-14 place-items-center rounded-full bg-white/8"
        >
          <Flame className={`size-7 ${streak ? 'fill-[#e7c77f] text-[#ffe9b0]' : 'text-[#f6f1e1]/40'}`} />
        </motion.span>
      </div>

      <ol className="mt-8 grid grid-cols-7 gap-1.5">
        {week.map((date) => {
          const done = Boolean(state.history[date])
          return (
            <li key={date} className="flex flex-col items-center gap-2" aria-label={`${date}: ${done ? 'completed' : 'not completed'}`}>
              <span className="text-[0.65rem] font-bold text-[#f6f1e1]/50">{parseDateKey(date).toLocaleDateString(undefined, { weekday: 'narrow' })}</span>
              <span
                className={`grid aspect-square w-full max-w-9 place-items-center rounded-full ${
                  done ? 'bg-[#e7c77f] text-[#14302f]' : date === today ? 'border border-dashed border-[#e7c77f]/80' : 'bg-white/7'
                }`}
              >
                {done && <Check className="size-4" strokeWidth={3} />}
              </span>
            </li>
          )
        })}
      </ol>

      <dl className="mt-8 grid grid-cols-3 gap-3 border-t border-white/10 pt-6">
        {(
          [
            ['Points', state.points],
            ['Best streak', state.bestDayStreak],
            ['Best combo', state.bestCombo],
          ] as const
        ).map(([label, value]) => (
          <div key={label}>
            <dt className="text-[0.68rem] font-semibold text-[#f6f1e1]/55">{label}</dt>
            <dd className="font-display mt-1 text-2xl">
              <AnimatedNumber value={value} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
