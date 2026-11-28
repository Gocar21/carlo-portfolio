import { useEffect, useRef } from 'react'

const GAP = 28 // distance between dots
const RADIUS = 170 // pointer influence radius
const BASE_ALPHA = 0.13

/**
 * Interactive dot field behind the hero. Dots breathe in a slow wave and
 * part around the pointer, glowing blue. Pauses when off-screen or the tab
 * is hidden; renders a still frame for reduced motion.
 */
export default function HeroField() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let dots = []
    let raf = 0
    let running = false
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 }

    const draw = (t) => {
      ctx.clearRect(0, 0, width, height)
      mouse.x += (mouse.tx - mouse.x) * 0.12
      mouse.y += (mouse.ty - mouse.y) * 0.12

      const lit = []
      ctx.fillStyle = `rgba(237,237,237,${BASE_ALPHA})`
      for (const d of dots) {
        const wave = reduce ? 0 : Math.sin(t * 0.0008 + d.x * 0.012 + d.y * 0.008) * 1.4
        const px = d.x
        const py = d.y + wave
        const dx = px - mouse.x
        const dy = py - mouse.y
        const dist = Math.hypot(dx, dy)
        if (dist < RADIUS) {
          lit.push({ px, py, dx, dy, dist })
        } else {
          ctx.fillRect(px - 0.6, py - 0.6, 1.2, 1.2)
        }
      }
      for (const { px, py, dx, dy, dist } of lit) {
        const f = 1 - dist / RADIUS
        const push = f * f * 16
        const x = px + (dx / (dist || 1)) * push
        const y = py + (dy / (dist || 1)) * push
        const size = 1.2 + f * 1.8
        ctx.fillStyle = `rgba(${Math.round(237 - f * 160)},${Math.round(237 - f * 96)},255,${BASE_ALPHA + f * 0.75})`
        ctx.fillRect(x - size / 2, y - size / 2, size, size)
      }
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      dots = []
      for (let y = GAP / 2; y < height; y += GAP) {
        for (let x = GAP / 2; x < width; x += GAP) dots.push({ x, y })
      }
      if (!running) draw(performance.now())
    }

    const loop = (t) => {
      draw(t)
      raf = requestAnimationFrame(loop)
    }
    const start = () => {
      if (running || reduce || document.hidden) return
      running = true
      raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }

    const onPointerMove = (e) => {
      if (e.pointerType !== 'mouse') return
      const rect = canvas.getBoundingClientRect()
      mouse.tx = e.clientX - rect.left
      mouse.ty = e.clientY - rect.top
      if (mouse.x < -5000) {
        mouse.x = mouse.tx
        mouse.y = mouse.ty
      }
    }
    const onPointerLeave = () => {
      mouse.tx = -9999
      mouse.ty = -9999
    }
    const onVisibility = () => (document.hidden ? stop() : start())

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()))
    io.observe(canvas)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', onPointerLeave)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      stop()
      resizeObserver.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('mouseleave', onPointerLeave)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 size-full [mask-image:radial-gradient(ellipse_85%_75%_at_50%_40%,black_35%,transparent_80%)]"
    />
  )
}
