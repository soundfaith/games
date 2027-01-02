import confetti from 'canvas-confetti'
import { ArrowUpRight, Check, Flame, House, Infinity as InfinityIcon, Share2, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect } from 'react'
import { AnimatedNumber, Countdown, LogoMark } from '../components/ui'
import { rise } from '../components/variants'
import { DAILY_COUNT, LEVELS, currentStreak, scriptureUrl } from '../game/logic'
import type { GameState, Question } from '../game/types'

const MESSAGES = [
  ['Every seeker finds.', 'Matthew 7:8'],
  ['A lamp to your feet.', 'Psalm 119:105'],
  ['Faithful in little, faithful in much.', 'Luke 16:10'],
  ['Well done, good and faithful servant.', 'Matthew 25:21'],
]

type Props = {
  state: GameState
  today: string
  questDate: string
  pool: Question[]
  celebrate: boolean
  onShare: () => void
  onKeepGoing: () => void
}

export function Summary({ state, today, questDate, pool, celebrate, onShare, onKeepGoing }: Props) {
  const record = state.history[questDate]
  const results = record?.results ?? []
  const score = results.filter(Boolean).length
  const streak = currentStreak(state, today)
  const [message, reference] = MESSAGES[Math.min(score, MESSAGES.length - 1)]
  const answers = state.daily?.date === questDate ? state.daily.answers : []
  const review = answers.flatMap((answer) => {
    const question = pool.find((q) => q.id === answer.id)
    return question ? [{ ...answer, question }] : []
  })

  useEffect(() => {
    window.scrollTo({ top: 0 })
    if (!celebrate) return
    const perfect = score === DAILY_COUNT
    const timer = setTimeout(() => {
      void confetti({
        particleCount: perfect ? 180 : 70,
        spread: perfect ? 100 : 65,
        startVelocity: 42,
        origin: { y: 0.35 },
        colors: ['#e7c77f', '#bd8f4e', '#2f7a72', '#fff0bd'],
        disableForReducedMotion: true,
      })
    }, 350)
    return () => {
      clearTimeout(timer)
      confetti.reset()
    }
  }, [celebrate, score])

  return (
    <motion.main
      initial="hidden"
      animate="show"
      transition={{ staggerChildren: 0.1 }}
      className="mx-auto flex w-full max-w-xl flex-col items-center px-4 pt-8 pb-16 text-center sm:px-8 sm:pt-14"
    >
      <motion.div variants={rise} className="relative grid size-32 place-items-center">
        <div
          className="rays absolute -inset-8 rounded-full bg-[repeating-conic-gradient(var(--gold-bright)_0deg_5deg,transparent_5deg_20deg)] opacity-25 [mask-image:radial-gradient(closest-side,black_40%,transparent)]"
          aria-hidden="true"
        />
        <motion.span
          initial={{ scale: 0, rotate: -120 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 180, damping: 14, delay: 0.15 }}
          className="relative grid size-24 place-items-center rounded-[2rem] bg-linear-to-br from-[#2a6260] to-[#102f37] text-gold-bright shadow-soft"
        >
          <LogoMark className="size-20" />
        </motion.span>
      </motion.div>

      <motion.p variants={rise} className="eyebrow mt-10">
        Quest complete{record ? ` · ${LEVELS[record.level].name}` : ''}
      </motion.p>
      <motion.h1 variants={rise} className="font-display mt-4 text-4xl leading-tight text-balance sm:text-5xl">
        {message}
      </motion.h1>
      <motion.p variants={rise} className="mt-3 text-sm text-muted">
        {reference} · {score} of {DAILY_COUNT} correct
      </motion.p>

      <motion.ol variants={rise} className="mt-8 flex gap-3" aria-label="Results">
        {results.map((right, i) => (
          <motion.li
            key={i}
            initial={{ rotateY: 90 }}
            animate={{ rotateY: 0 }}
            transition={{ delay: 0.6 + i * 0.18, duration: 0.4 }}
            className={`grid size-14 place-items-center rounded-2xl text-paper ${right ? 'bg-good' : 'bg-bad'}`}
            aria-label={`Question ${i + 1}: ${right ? 'correct' : 'incorrect'}`}
          >
            {right ? <Check className="size-6" strokeWidth={3} /> : <X className="size-6" strokeWidth={3} />}
          </motion.li>
        ))}
      </motion.ol>

      <motion.div variants={rise} className="card mt-10 grid w-full grid-cols-2 divide-x divide-line py-6">
        <div>
          <p className="font-display flex items-center justify-center gap-2 text-4xl">
            <Flame className="size-7 fill-gold-bright/60 text-gold" />
            <AnimatedNumber value={streak} from={celebrate ? Math.max(streak - 1, 0) : undefined} />
          </p>
          <p className="eyebrow mt-2">Day streak</p>
        </div>
        <div>
          <p className="font-display text-4xl">
            <AnimatedNumber value={state.points} />
          </p>
          <p className="eyebrow mt-2">Total points</p>
        </div>
      </motion.div>

      <motion.div variants={rise} className="mt-8 flex w-full flex-col gap-3 sm:flex-row">
        <button type="button" className="btn btn-primary flex-1" onClick={onKeepGoing}>
          <InfinityIcon className="size-5" /> Keep going
        </button>
        <button type="button" className="btn btn-secondary flex-1" onClick={onShare}>
          <Share2 className="size-4" /> Share result
        </button>
      </motion.div>
      <motion.a variants={rise} href="#/" className="btn btn-secondary mt-3 w-full sm:w-auto sm:min-w-64">
        <House className="size-5" /> Back to home
      </motion.a>
      <motion.p variants={rise} className="mt-6 text-sm text-muted">
        Next quest in <strong className="font-bold text-ink"><Countdown /></strong>
      </motion.p>

      {review.length > 0 && (
        <motion.section variants={rise} className="mt-16 w-full text-left" aria-label="Today’s answers">
          <h2 className="eyebrow mb-4">Reflect on today</h2>
          <ul className="flex flex-col gap-3">
            {review.map(({ question, correct }) => (
              <li key={question.id} className="card p-5 sm:p-6">
                <p className="text-sm text-muted">{question.q}</p>
                <p className={`font-display mt-1.5 text-xl ${correct ? 'text-good' : 'text-bad'}`}>{question.a[0]}</p>
                <a href={scriptureUrl(question)} target="_blank" rel="noopener" className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-accent hover:underline">
                  {question.ref} <ArrowUpRight className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </motion.section>
      )}
    </motion.main>
  )
}
