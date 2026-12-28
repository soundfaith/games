// Small synthesized chimes and haptics, so there are no audio files to download.
let context: AudioContext | null = null

function tone(frequency: number, start: number, duration: number, volume: number) {
  if (!context) return
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  const at = context.currentTime + start
  oscillator.type = 'sine'
  oscillator.frequency.value = frequency
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration)
  oscillator.connect(gain).connect(context.destination)
  oscillator.start(at)
  oscillator.stop(at + duration + 0.05)
}

const sounds = {
  correct: () => {
    tone(659.25, 0, 0.5, 0.08)
    tone(987.77, 0.09, 0.8, 0.07)
  },
  wrong: () => {
    tone(246.94, 0, 0.35, 0.08)
    tone(196, 0.12, 0.5, 0.07)
  },
  complete: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.12, 1.1, 0.06)),
}

const vibrations = { correct: 14, wrong: [24, 40, 24], complete: [20, 50, 20, 50, 40] }

export function feedback(kind: keyof typeof sounds, sound: boolean) {
  navigator.vibrate?.(vibrations[kind])
  if (!sound) return
  try {
    context ??= new AudioContext()
    void context.resume()
    sounds[kind]()
  } catch {
    // Audio is decoration only.
  }
}
