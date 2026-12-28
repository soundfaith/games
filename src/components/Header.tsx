import { ChartColumn, Flame, Moon, Sun, Volume2, VolumeX } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import type { MouseEvent } from 'react'
import { StarMark } from './ui'

export type Theme = 'light' | 'dark'

type Props = {
  theme: Theme
  onToggleTheme: (event: MouseEvent) => void
  sound: boolean
  onToggleSound: () => void
  streak: number
}

export function Header({ theme, onToggleTheme, sound, onToggleSound, streak }: Props) {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 pt-[max(1.1rem,env(safe-area-inset-top))] pb-2 sm:px-8 sm:pt-7">
      <a href="#/" className="group flex items-center gap-2.5 rounded-xl" aria-label="SoundFaith Games home">
        <span className="grid size-10 place-items-center rounded-[13px] bg-linear-to-br from-[#285b59] to-[#102f37] text-gold-bright shadow-lg ring-1 shadow-[#102f37]/20 ring-white/10 transition duration-500 group-hover:rotate-90">
          <StarMark className="size-8" />
        </span>
        <span className="text-[1.1rem] font-extrabold tracking-[-0.045em] max-[379px]:sr-only">SoundFaith</span>
        <span className="hidden rounded-full border border-line px-2.5 py-0.5 text-[0.65rem] font-bold tracking-[0.18em] text-muted uppercase sm:inline">
          Games
        </span>
      </a>
      <nav className="flex items-center gap-0.5 sm:gap-1.5" aria-label="Main">
        <a
          href="#/journey"
          className="mr-1 flex h-10 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-sm font-extrabold transition hover:border-gold/50"
          aria-label={`${streak} day streak`}
        >
          <Flame className={`size-4 ${streak ? 'fill-gold-bright/60 text-gold' : 'text-muted'}`} />
          <span className="tabular-nums">{streak}</span>
        </a>
        <a href="#/journey" className="icon-btn" aria-label="Your journey" title="Your journey">
          <ChartColumn className="size-[1.15rem]" />
        </a>
        <button type="button" className="icon-btn" onClick={onToggleSound} aria-label="Sound" aria-pressed={sound} title={sound ? 'Sound on' : 'Sound off'}>
          {sound ? <Volume2 className="size-[1.15rem]" /> : <VolumeX className="size-[1.15rem]" />}
        </button>
        <button type="button" className="icon-btn" onClick={onToggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`} title="Theme">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              {theme === 'light' ? <Moon className="size-[1.15rem]" /> : <Sun className="size-[1.15rem]" />}
            </motion.span>
          </AnimatePresence>
        </button>
      </nav>
    </header>
  )
}
