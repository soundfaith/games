import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 128 128" aria-hidden="true" focusable="false">
      <path d="M36 64A28 28 0 0 1 92 64Z" fill="currentColor" />
      <rect x="24" y="72" width="80" height="6" rx="3" fill="currentColor" opacity="0.6" />
      <rect x="44" y="86" width="40" height="6" rx="3" fill="currentColor" opacity="0.6" />
    </svg>
  )
}

export function Backdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="orb -top-[20vh] -left-[15vw] size-[55vw] min-h-80 min-w-80 bg-accent/12 dark:bg-accent/10" />
      <div className="orb top-[30vh] -right-[20vw] size-[45vw] min-h-72 min-w-72 bg-gold-bright/20 [animation-delay:-8s] dark:bg-gold-bright/7" />
    </div>
  )
}

export function AnimatedNumber({ value, from }: { value: number; from?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const previous = useRef(from ?? value)
  const reduced = useReducedMotion()

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const start = previous.current
    previous.current = value
    if (reduced || start === value) {
      node.textContent = value.toLocaleString()
      return
    }
    const controls = animate(start, value, {
      duration: 0.9,
      ease: 'easeOut',
      onUpdate: (n) => (node.textContent = Math.round(n).toLocaleString()),
    })
    return () => {
      controls.stop()
      previous.current = start
    }
  }, [value, reduced])

  return <span ref={ref} className="tabular-nums">{(from ?? value).toLocaleString()}</span>
}

export function Countdown() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  const seconds = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000))
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
  return <span className="tabular-nums">{parts.map((p) => String(p).padStart(2, '0')).join(':')}</span>
}
