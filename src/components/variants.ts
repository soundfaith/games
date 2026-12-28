import type { Variants } from 'motion/react'

export const rise: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.2, 0.75, 0.25, 1] } },
}
