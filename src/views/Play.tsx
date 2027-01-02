import { Infinity as InfinityIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useRef, useState } from 'react'
import { feedback } from '../game/feedback'
import { DAILY_COUNT, LEVELS, LEVEL_IDS, dailyQuestions, isQuestComplete, nextPractice, pointsFor, recordAnswer, todaysQuest, unlockedLevels } from '../game/logic'
import type { UpdateGame } from '../game/store'
import type { GameState, Level, Question } from '../game/types'
import { QuestionView, TopBar } from './Quiz'
import { Summary } from './Summary'

type PlayProps = { state: GameState; update: UpdateGame; today: string; pool: Question[]; level: Level }

/** Holds the chosen option and records it exactly once. */
function useAnswering({ state, update, level }: PlayProps, question: Question | undefined, questDate?: string) {
  const [answer, setAnswer] = useState<{ choice: string; earned: number } | null>(null)
  const locked = useRef(false)

  const choose = useCallback(
    (choice: string) => {
      if (locked.current || !question) return
      locked.current = true
      const correct = choice === question.a[0]
      setAnswer({ choice, earned: correct ? pointsFor(level, state.combo + 1) : 0 })
      update((s) => recordAnswer(s, { question, choice, level, questDate }))
      feedback(correct ? 'correct' : 'wrong', state.sound)
    },
    [question, level, questDate, state.combo, state.sound, update],
  )

  const reset = useCallback(() => {
    locked.current = false
    setAnswer(null)
  }, [])

  return { answer, choose, reset }
}

export function DailyPlay(props: PlayProps & { onShare: (questDate: string) => void }) {
  const { state, today, pool, level, onShare } = props
  const [questDate] = useState(today)
  // Answered questions stay put, so a resumed quest survives a question-bank update.
  const [questions] = useState(() => {
    const answered = todaysQuest(state, questDate)?.answers.map((a) => a.id) ?? []
    const kept = answered.flatMap((id) => pool.find((q) => q.id === id) ?? [])
    const rest = dailyQuestions(pool, level, questDate).filter((q) => !answered.includes(q.id))
    return [...kept, ...rest].slice(0, DAILY_COUNT)
  })
  const [index, setIndex] = useState(() => todaysQuest(state, questDate)?.answers.length ?? 0)
  const [finished, setFinished] = useState(() => isQuestComplete(state, questDate))
  const [bonus, setBonus] = useState(false)
  const [celebrate, setCelebrate] = useState(false)
  const question = questions[index]
  const { answer, choose, reset } = useAnswering(props, question, questDate)
  const results = todaysQuest(state, questDate)?.answers.map((a) => a.correct) ?? []

  // Bonus questions continue in place after the quest, and never touch the streak.
  const advance = useCallback(
    (keepGoing: boolean) => {
      reset()
      if (index + 1 < DAILY_COUNT) return setIndex(index + 1)
      setCelebrate(true)
      setFinished(true)
      setBonus(keepGoing)
      feedback('complete', state.sound)
    },
    [index, reset, state.sound],
  )

  if (bonus) {
    return <PracticePlay {...props} bonus />
  }

  if (finished || !question) {
    return (
      <Summary
        state={state}
        today={today}
        questDate={questDate}
        pool={pool}
        celebrate={celebrate}
        onShare={() => onShare(questDate)}
        onKeepGoing={() => setBonus(true)}
      />
    )
  }

  const last = index + 1 === DAILY_COUNT
  return (
    <>
      <TopBar combo={state.combo} points={state.points} earned={answer?.earned ?? 0} earnedKey={question.id}>
        <div className="flex flex-col items-center gap-2">
          <p className="eyebrow">
            {index + 1} of {DAILY_COUNT}
          </p>
          <div className="flex gap-1.5" aria-hidden="true">
            {questions.map((q, i) => (
              <span key={q.id} className="h-1.5 w-9 overflow-hidden rounded-full bg-line sm:w-14">
                <motion.span
                  className={`block h-full rounded-full ${results[i] === undefined ? 'bg-accent' : results[i] ? 'bg-good' : 'bg-bad'}`}
                  initial={false}
                  animate={{ width: results[i] !== undefined ? '100%' : i === index ? '35%' : '0%' }}
                />
              </span>
            ))}
          </div>
        </div>
      </TopBar>
      <AnimatePresence mode="wait">
        <QuestionView
          key={question.id}
          question={question}
          level={level}
          salt={questDate}
          choice={answer?.choice ?? null}
          onChoose={choose}
          onNext={() => advance(false)}
          nextLabel={last ? 'See results' : 'Next question'}
          secondary={last ? { label: 'Keep going', onClick: () => advance(true) } : undefined}
        />
      </AnimatePresence>
    </>
  )
}

export function PracticePlay(props: PlayProps & { onSelectLevel?: (level: Level) => void; bonus?: boolean }) {
  const { state, today, pool, level, onSelectLevel, bonus = false } = props
  const unlocked = unlockedLevels(state)
  // Keeps today's unanswered quest questions (and recent ones) out of free play.
  const [recent] = useState(() => new Set(isQuestComplete(state, today) ? [] : dailyQuestions(pool, level, today).map((q) => q.id)))
  const [question, setQuestion] = useState(() => nextPractice(pool, state.seen, recent))
  const [round, setRound] = useState(1)
  const { answer, choose, reset } = useAnswering(props, question)

  const next = useCallback(() => {
    reset()
    recent.add(question.id)
    if (recent.size > 25) recent.delete(recent.values().next().value!)
    setQuestion(nextPractice(pool, state.seen, recent))
    setRound((r) => r + 1)
  }, [pool, state.seen, question, recent, reset])

  return (
    <>
      <TopBar combo={state.combo} points={state.points} earned={answer?.earned ?? 0} earnedKey={`${question.id}-${round}`}>
        <div className="flex flex-col items-center gap-1">
          <p className="eyebrow flex items-center gap-1.5 whitespace-nowrap">
            <InfinityIcon className="size-4" /> {bonus ? 'Bonus' : 'Free play'}
          </p>
          <p className="text-xs font-semibold whitespace-nowrap text-muted tabular-nums">{round - (answer ? 0 : 1)} answered</p>
        </div>
      </TopBar>
      {!bonus && (
        <div className="mt-5 flex justify-center gap-1.5 px-4" role="group" aria-label="Level">
          {LEVEL_IDS.map((id) => {
            const locked = !unlocked.includes(id)
            return (
              <button
                key={id}
                type="button"
                aria-pressed={id === level}
                disabled={locked}
                onClick={() => onSelectLevel?.(id)}
                className={`rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                  id === level ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted hover:text-ink'
                } disabled:cursor-not-allowed disabled:opacity-45`}
              >
                {LEVELS[id].name}
              </button>
            )
          })}
        </div>
      )}
      <AnimatePresence mode="wait">
        <QuestionView
          key={`${question.id}-${round}`}
          question={question}
          level={level}
          salt={`practice-${round}-${today}`}
          choice={answer?.choice ?? null}
          onChoose={choose}
          onNext={next}
          nextLabel="Next question"
        />
      </AnimatePresence>
    </>
  )
}
