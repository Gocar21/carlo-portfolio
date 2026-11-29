/**
 * Tiny synthesized sound kit (no audio files). Off by default; visitors opt in
 * with the speaker button in the header. The choice is remembered.
 */
const STORAGE_KEY = 'carlo-portfolio:sound'

let enabled = false
try {
  enabled = localStorage.getItem(STORAGE_KEY) === 'on'
} catch {
  // storage unavailable
}

let ctx = null
const listeners = new Set()

function audio() {
  if (typeof window === 'undefined') return null
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return null
  if (!ctx) ctx = new AudioCtx()
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}

export const isSoundOn = () => enabled

export function subscribeSound(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function setSound(on) {
  enabled = on
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off')
  } catch {
    // ignore
  }
  if (on) audio() // called from a click, so the browser allows audio
  listeners.forEach((listener) => listener())
}

function tone({ freq, to, type = 'sine', duration = 0.08, volume = 0.04, delay = 0 }) {
  if (!enabled) return
  const c = audio()
  if (!c || c.state !== 'running') return
  const t = c.currentTime + delay
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + duration)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(gain).connect(c.destination)
  osc.start(t)
  osc.stop(t + duration + 0.03)
}

export const sfx = {
  hover: () => tone({ freq: 1900, duration: 0.035, volume: 0.012 }),
  click: () => tone({ freq: 640, to: 380, type: 'triangle', duration: 0.07, volume: 0.05 }),
  pop: () => tone({ freq: 420, to: 80, type: 'square', duration: 0.1, volume: 0.028 }),
  whoosh: () => tone({ freq: 180, to: 760, duration: 0.22, volume: 0.03 }),
  key: () => tone({ freq: 2200 + Math.random() * 500, type: 'square', duration: 0.018, volume: 0.008 }),
  error: () => tone({ freq: 190, to: 110, type: 'sawtooth', duration: 0.16, volume: 0.022 }),
  chime: () => {
    tone({ freq: 784, duration: 0.25, volume: 0.035 })
    tone({ freq: 1175, duration: 0.4, volume: 0.03, delay: 0.09 })
    tone({ freq: 1568, duration: 0.5, volume: 0.02, delay: 0.18 })
  },
}
