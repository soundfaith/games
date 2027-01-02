import { ArrowRight, Infinity as InfinityIcon, Share2 } from 'lucide-react'
import { motion } from 'motion/react'
import { LevelPicker } from '../components/LevelPicker'
import { StreakCard } from '../components/StreakCard'
import { Countdown } from '../components/ui'
import { rise } from '../components/variants'
import { DAILY_COUNT, LEVELS, activeLevel, currentStreak, isQuestComplete, parseDateKey, todaysQuest } from '../game/logic'
import type { GameState, Level } from '../game/types'

type Props = {
  state: GameState
  today: string
  onSelectLevel: (level: Level) => void
  onShare: () => void
}

export function Home({ state, today, onSelectLevel, onShare }: Props) {
  const quest = todaysQuest(state, today)
  const done = isQuestComplete(state, today)
  const answered = done ? DAILY_COUNT : (quest?.answers.length ?? 0)
  const lockedTo = !done && answered > 0 ? quest?.level : undefined
  const level = lockedTo ?? activeLevel(state)
  const results = state.history[today]?.results ?? quest?.answers.map((a) => a.correct) ?? []
  const streak = currentStreak(state, today)
  const firstVisit = Object.keys(state.history).length === 0 && !done && answered === 0
  return (
    <motion.div
      initial="hidden"
      animate="show"
      transition={{ staggerChildren: 0.08 }}
      className="grid gap-12 pt-8 sm:pt-14 lg:grid-cols-[1.3fr_1fr] lg:items-start lg:gap-20 lg:pt-20"
    >
      <div className="flex flex-col gap-10 sm:gap-12">
        <motion.section variants={rise}>
          <p className="eyebrow">{parseDateKey(today).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          <h1 className="font-display mt-5 text-[2.75rem] leading-[1.05] tracking-tight text-balance sm:text-6xl lg:text-7xl">
            {done ? (
              <>
                Well done. <em className="text-gold">Rest in the Word.</em>
              </>
            ) : firstVisit ? (
              <>
                How well do you <em className="text-gold">know the Word?</em>
              </>
            ) : (
              <>
                Three questions. <em className="text-gold">One quiet moment.</em>
              </>
            )}
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-muted sm:text-lg">
            {done ? (
              <>
                A new quest arrives in <strong className="font-bold text-ink"><Countdown /></strong>. Keep answering for as long as you like.
              </>
            ) : firstVisit ? (
              <>Three short questions a day, from easy to deep. See the Scripture behind each answer and build your streak one day at a time.</>
            ) : streak > 0 ? (
              <>Answer today’s quest to grow your {streak}-day streak.</>
            ) : (
              <>Answer today’s three questions to start a new streak.</>
            )}
          </p>
        </motion.section>

        <motion.div variants={rise}>
          <LevelPicker state={state} selected={level} lockedTo={lockedTo} onSelect={onSelectLevel} />
          {lockedTo && <p className="mt-3 text-sm text-muted">Today’s quest is set to {LEVELS[lockedTo].name}. You can switch levels once it’s done.</p>}
        </motion.div>

        <motion.div variants={rise} className="flex flex-col gap-5">
          <div className="flex items-center gap-3" aria-label={`${answered} of ${DAILY_COUNT} answered today`} role="img">
            {Array.from({ length: DAILY_COUNT }, (_, i) => (
              <span
                key={i}
                className={`h-1.5 w-12 rounded-full ${results[i] === undefined ? 'bg-line' : results[i] ? 'bg-good' : 'bg-bad'}`}
              />
            ))}
            <span className="ml-1 text-xs font-bold text-muted">
              {answered}/{DAILY_COUNT} today
            </span>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {done ? (
              <>
                <a href="#/practice" className="btn btn-primary">
                  <InfinityIcon className="size-5" /> Keep going
                </a>
                <a href="#/daily" className="btn btn-secondary">
                  Review today
                </a>
                <button type="button" className="btn btn-secondary" onClick={onShare}>
                  <Share2 className="size-4" /> Share
                </button>
              </>
            ) : (
              <a href="#/daily" className="btn btn-primary group relative overflow-hidden sm:px-10">
                <span className="shimmer absolute inset-0" aria-hidden="true" />
                <span className="relative">{answered ? 'Resume today’s quest' : firstVisit ? 'Start your first quest' : 'Begin today’s quest'}</span>
                <ArrowRight className="relative size-5 transition group-hover:translate-x-1" />
              </a>
            )}
          </div>
        </motion.div>
      </div>

      <motion.div variants={rise} className="lg:pt-4">
        <StreakCard state={state} today={today} />
      </motion.div>
    </motion.div>
  )
}
