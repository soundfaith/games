import { ArrowRight, ArrowUpRight, Check, Flame, X } from 'lucide-react'
import { AnimatePresence, motion, useIsPresent } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatedNumber } from '../components/ui'
import { LEVELS, category, optionOrder, scriptureUrl } from '../game/logic'
import type { Level, Question } from '../game/types'

type TopBarProps = { children: ReactNode; combo: number; points: number; earned: number; earnedKey: string }

export function TopBar({ children, combo, points, earned, earnedKey }: TopBarProps) {
  return (
    <header className="mx-auto grid w-full max-w-3xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8 sm:pt-8">
      <a href="#/" className="icon-btn border-line bg-surface" aria-label="Close and go home">
        <X className="size-5" />
      </a>
      <div className="flex justify-center">{children}</div>
      <div className="flex items-center justify-end gap-2">
        <AnimatePresence>
          {combo > 1 && (
            <motion.span
              key={combo}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0, position: 'absolute' }}
              transition={{ type: 'spring', stiffness: 500, damping: 18 }}
              className="flex items-center gap-1 rounded-full bg-gold-bright/20 px-2.5 py-1 text-xs font-extrabold text-gold"
              aria-label={`${combo} correct in a row`}
            >
              <Flame className="size-3.5" />×{combo}
            </motion.span>
          )}
        </AnimatePresence>
        <div className="relative text-right">
          <p className="font-display text-xl leading-none">
            <AnimatedNumber value={points} />
          </p>
          <p className="text-[0.6rem] font-bold tracking-[0.16em] text-muted uppercase">Points</p>
          <AnimatePresence>
            {earned > 0 && (
              <motion.span
                key={earnedKey}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: [0, 1, 1, 0], y: 28 }}
                transition={{ duration: 1.6 }}
                className="pointer-events-none absolute top-full right-0 text-sm font-extrabold text-good"
              >
                +{earned}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}

type Props = {
  question: Question
  level: Level
  salt: string
  choice: string | null
  nextLabel: string
  /** An optional second action shown beside the primary one once answered. */
  secondary?: { label: string; onClick: () => void }
  onChoose: (choice: string) => void
  onNext: () => void
}

export function QuestionView({ question, level, salt, choice, nextLabel, secondary, onChoose, onNext }: Props) {
  const options = useMemo(() => optionOrder(question, salt), [question, salt])
  const present = useIsPresent()
  const heading = useRef<HTMLHeadingElement>(null)
  const nextButton = useRef<HTMLButtonElement>(null)
  const feedbackPanel = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)
  const answered = choice !== null
  const correct = choice === question.a[0]
  const long = question.verse.length > 280

  useEffect(() => {
    window.scrollTo({ top: 0 })
    heading.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (!answered) return
    nextButton.current?.focus({ preventScroll: true })
    const timer = setTimeout(() => feedbackPanel.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 350)
    return () => clearTimeout(timer)
  }, [answered])

  useEffect(() => {
    if (!present) return
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
      if (answered) {
        if (event.key === 'Enter' && event.target === document.body) onNext()
        return
      }
      const key = event.key.toLowerCase()
      const index = '1234'.indexOf(key) >= 0 ? '1234'.indexOf(key) : 'abcd'.indexOf(key)
      if (key.length === 1 && index >= 0) onChoose(options[index])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [present, answered, options, onChoose, onNext])

  return (
    <motion.main
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.3, ease: [0.2, 0.75, 0.25, 1] }}
      className={`mx-auto w-full max-w-3xl px-4 pt-10 sm:px-8 sm:pt-16 ${answered ? 'pb-36 sm:pb-20' : 'pb-16'}`}
    >
      <p className="eyebrow text-center">
        {category(question.book)} · {LEVELS[level].name}
      </p>
      <h1 ref={heading} tabIndex={-1} className="font-display mx-auto mt-5 max-w-2xl text-center text-[1.85rem] leading-tight text-balance sm:text-[2.6rem]">
        {question.q}
      </h1>

      <div className="mt-9 grid gap-3 sm:mt-14 sm:grid-cols-2 sm:gap-4">
        {options.map((option, index) => {
          const isAnswer = answered && option === question.a[0]
          const isMiss = answered && option === choice && !correct
          const tone = isAnswer
            ? 'border-good bg-good/10'
            : isMiss
              ? 'border-bad bg-bad/10'
              : answered
                ? 'border-line opacity-45'
                : 'border-line hover:border-accent/60 hover:bg-accent/5 sm:hover:-translate-y-1'
          const badge = isAnswer ? 'border-good bg-good text-paper' : isMiss ? 'border-bad bg-bad text-paper' : 'border-line text-muted'
          return (
            <motion.div
              key={option}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0, x: isMiss ? [0, -9, 8, -5, 3, 0] : 0, scale: isAnswer ? [1, 1.03, 1] : 1 }}
              transition={{ duration: 0.45, delay: answered ? 0 : 0.12 + index * 0.06 }}
              className="flex"
            >
              <button
                type="button"
                onClick={() => present && !answered && onChoose(option)}
                aria-disabled={answered}
                className={`flex min-h-[4.5rem] w-full items-center gap-4 rounded-2xl border bg-surface px-4 py-3.5 text-left shadow-soft transition duration-300 sm:min-h-24 sm:rounded-3xl sm:px-5 ${tone} ${answered ? 'cursor-default' : 'active:scale-[0.98]'}`}
              >
                <span className={`grid size-9 shrink-0 place-items-center rounded-full border text-xs font-extrabold transition-colors ${badge}`} aria-hidden="true">
                  {isAnswer ? <Check className="size-4" strokeWidth={3} /> : isMiss ? <X className="size-4" strokeWidth={3} /> : 'ABCD'[index]}
                </span>
                <span className="text-base leading-snug font-semibold sm:text-[1.05rem]">{option}</span>
                {isAnswer && <span className="sr-only">(correct answer)</span>}
                {isMiss && <span className="sr-only">(your answer, incorrect)</span>}
              </button>
            </motion.div>
          )
        })}
      </div>

      <div aria-live="polite">
        {answered && (
          <motion.div
            ref={feedbackPanel}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.5 }}
            className="card mt-8 scroll-mb-32 p-6 sm:mt-10 sm:p-9"
          >
            <p className={`font-display text-2xl ${correct ? 'text-good' : 'text-bad'}`}>{correct ? 'That’s right.' : 'Not quite.'}</p>
            {!correct && (
              <p className="mt-1 text-sm text-muted">
                The answer is <strong className="font-bold text-ink">{question.a[0]}</strong>.
              </p>
            )}
            <blockquote className="mt-5 border-l-2 border-gold-bright pl-5">
              <p className={`font-display text-lg leading-relaxed italic sm:text-xl ${long && !expanded ? 'line-clamp-4' : ''}`}>{question.verse}</p>
              {long && (
                <button type="button" className="mt-2 text-xs font-bold text-muted underline underline-offset-4" onClick={() => setExpanded(!expanded)}>
                  {expanded ? 'Show less' : 'Show full passage'}
                </button>
              )}
              <footer className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <cite className="text-sm font-bold text-gold not-italic">{question.ref}</cite>
                <a href={scriptureUrl(question)} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-sm font-bold text-accent hover:underline">
                  Read in SoundFaith <ArrowUpRight className="size-4" />
                </a>
              </footer>
            </blockquote>
          </motion.div>
        )}
      </div>

      {answered && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="fixed inset-x-0 bottom-0 z-10 bg-linear-to-t from-paper via-paper/95 to-transparent px-4 pt-8 pb-[max(1rem,env(safe-area-inset-bottom))] sm:static sm:mt-8 sm:flex sm:justify-end sm:bg-none sm:p-0"
        >
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row-reverse">
            <button ref={nextButton} type="button" className="btn btn-primary w-full sm:w-auto sm:px-10" onClick={() => present && onNext()}>
              {nextLabel} <ArrowRight className="size-5" />
            </button>
            {secondary && (
              <button type="button" className="btn btn-secondary w-full sm:w-auto" onClick={() => present && secondary.onClick()}>
                {secondary.label}
              </button>
            )}
          </div>
        </motion.div>
      )}
    </motion.main>
  )
}
