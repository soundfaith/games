import { Lock } from 'lucide-react'
import { motion } from 'motion/react'
import counts from '../data/counts.json'
import { LEVELS, LEVEL_IDS, UNLOCK_AFTER, completedAt, mastered, unlockedLevels } from '../game/logic'
import type { GameState, Level } from '../game/types'

type Props = { state: GameState; selected: Level; lockedTo?: Level; onSelect: (level: Level) => void }

export function LevelPicker({ state, selected, lockedTo, onSelect }: Props) {
  const unlocked = unlockedLevels(state)
  return (
    <fieldset>
      <legend className="eyebrow mb-4">Choose your level</legend>
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        {LEVEL_IDS.map((id, index) => {
          const { name, tier, blurb } = LEVELS[id]
          const active = id === selected
          const locked = !unlocked.includes(id)
          const count = mastered(state, id)
          const previous = LEVEL_IDS[index - 1]
          const remaining = previous ? UNLOCK_AFTER - completedAt(state, previous) : 0
          return (
            <label
              key={id}
              className={`relative rounded-2xl border bg-surface/70 p-3.5 transition duration-300 has-focus-visible:outline-2 has-focus-visible:outline-accent sm:rounded-3xl sm:p-5 ${
                active ? 'border-transparent' : 'border-line'
              } ${locked ? 'cursor-not-allowed opacity-60' : lockedTo && !active ? 'opacity-45' : 'cursor-pointer hover:-translate-y-1 hover:border-accent/40'}`}
            >
              <input
                type="radio"
                name="level"
                className="sr-only"
                checked={active}
                disabled={locked || (Boolean(lockedTo) && !active)}
                onChange={() => onSelect(id)}
              />
              {active && (
                <motion.span
                  layoutId="level-ring"
                  className="absolute -inset-px rounded-[inherit] border-2 border-accent bg-accent/7"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative flex flex-col">
                <span className="flex gap-1" aria-hidden="true">
                  {LEVEL_IDS.map((_, dot) => (
                    <span key={dot} className={`h-1.5 w-1.5 rounded-full ${dot <= index ? 'bg-gold' : 'bg-line'}`} />
                  ))}
                </span>
                <span className="font-display mt-3 text-xl leading-tight sm:text-2xl">{name}</span>
                <span className="mt-0.5 text-[0.72rem] font-bold text-accent sm:text-xs">{tier}</span>
                <span className="mt-2 hidden text-sm text-muted sm:block">{blurb}</span>
                <span className="mt-4 block h-1 overflow-hidden rounded-full bg-line">
                  <motion.span
                    className="block h-full rounded-full bg-accent"
                    initial={{ width: 0 }}
                    animate={{ width: `${(count / counts[id]) * 100}%` }}
                    transition={{ duration: 0.9, ease: 'easeOut', delay: 0.2 }}
                  />
                </span>
                {locked ? (
                  <span className="mt-1.5 flex items-center gap-1 text-[0.65rem] font-semibold text-muted">
                    <Lock className="size-3 shrink-0" aria-hidden="true" />
                    {remaining} to unlock
                    <span className="sr-only">
                      {' '}
                      {LEVELS[previous].name} quests
                    </span>
                  </span>
                ) : (
                  <span className="mt-1.5 text-[0.65rem] font-semibold text-muted tabular-nums">
                    {count}/{counts[id]}
                    <span className="max-sm:sr-only"> mastered</span>
                  </span>
                )}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
