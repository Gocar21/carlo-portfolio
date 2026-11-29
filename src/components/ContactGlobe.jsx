import { useEffect, useRef } from 'react'

const DEG = Math.PI / 180
// Polangui, Albay (Bicol region, Philippines)
const HOME = { lat: 13.3 * DEG, lon: 123.5 * DEG }
const GLOW_RADIUS = 22 * DEG // dots within this distance of home light up

/** Dots on latitude rings, with how close each one is to home precomputed. */
function buildPoints() {
  const points = []
  for (let lat = -84; lat <= 84; lat += 6) {
    const ring = Math.max(1, Math.round(Math.cos(lat * DEG) * 64))
    const offset = (lat / 6) % 2 ? 180 / ring : 0 // stagger alternate rings
    for (let k = 0; k < ring; k++) {
      const p = { lat: lat * DEG, lon: ((k / ring) * 360 - 180 + offset) * DEG }
      const cosD =
        Math.sin(p.lat) * Math.sin(HOME.lat) + Math.cos(p.lat) * Math.cos(HOME.lat) * Math.cos(p.lon - HOME.lon)
      p.near = Math.max(0, 1 - Math.acos(Math.min(1, Math.max(-1, cosD))) / GLOW_RADIUS)
      points.push(p)
    }
  }
  return points
}

/**
 * Dotted globe (canvas, no libraries) centered on Bicol. It sways gently,
 * can be dragged to spin, and pauses when off-screen. Still for reduced motion.
 */
export default function ContactGlobe() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const points = buildPoints()
    let width = 0
    let height = 0
    let raf = 0
    let running = false
    let drag = 0 // extra rotation from dragging (radians)
    let velocity = 0
    let pointerX = null

    const project = (lat, lon, lon0, lat0) => {
      const dl = lon - lon0
      const cosLat = Math.cos(lat)
      return {
        x: cosLat * Math.sin(dl),
        y: Math.cos(lat0) * Math.sin(lat) - Math.sin(lat0) * cosLat * Math.cos(dl),
        z: Math.sin(lat0) * Math.sin(lat) + Math.cos(lat0) * cosLat * Math.cos(dl),
      }
    }

    const draw = (t) => {
      ctx.clearRect(0, 0, width, height)
      const R = Math.min(width, height) * 0.42
      const cx = width / 2
      const cy = height / 2
      const sway = reduce ? 0 : Math.sin(t * 0.00022) * 0.55
      const lon0 = HOME.lon + sway + drag
      const lat0 = 12 * DEG

      // Atmosphere + body
      const halo = ctx.createRadialGradient(cx, cy, R * 0.85, cx, cy, R * 1.28)
      halo.addColorStop(0, 'rgba(77,141,255,0.16)')
      halo.addColorStop(1, 'rgba(77,141,255,0)')
      ctx.fillStyle = halo
      ctx.fillRect(0, 0, width, height)
      const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R)
      body.addColorStop(0, 'rgba(36,52,92,0.55)')
      body.addColorStop(1, 'rgba(10,10,14,0.85)')
      ctx.fillStyle = body
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, Math.PI * 2)
      ctx.fill()

      // Dots: dim on the far side, brighter toward the viewer, blue near home
      for (const p of points) {
        const { x, y, z } = project(p.lat, p.lon, lon0, lat0)
        if (z < -0.05) continue
        const sx = cx + x * R
        const sy = cy - y * R
        if (p.near > 0 && z > 0) {
          const s = 1.4 + p.near * 1.8
          ctx.fillStyle = `rgba(110,165,255,${0.35 + p.near * 0.6 * z})`
          ctx.fillRect(sx - s / 2, sy - s / 2, s, s)
        } else {
          const s = 1.1 + Math.max(0, z) * 0.5
          ctx.fillStyle = `rgba(237,237,237,${z > 0 ? 0.08 + z * 0.32 : 0.04})`
          ctx.fillRect(sx - s / 2, sy - s / 2, s, s)
        }
      }

      // Home pin with a pulsing ring and label
      const h = project(HOME.lat, HOME.lon, lon0, lat0)
      if (h.z > 0) {
        const px = cx + h.x * R
        const py = cy - h.y * R
        const phase = reduce ? 0.35 : (t % 1800) / 1800
        ctx.strokeStyle = `rgba(77,141,255,${0.8 * (1 - phase)})`
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.arc(px, py, 4 + phase * 16, 0, Math.PI * 2)
        ctx.stroke()
        ctx.fillStyle = '#4d8dff'
        ctx.beginPath()
        ctx.arc(px, py, 3.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.arc(px, py, 1.4, 0, Math.PI * 2)
        ctx.fill()
        ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace'
        ctx.fillStyle = 'rgba(237,237,237,0.9)'
        ctx.fillText('Bicol, PH', px + 10, py - 8)
      }
    }

    const loop = (t) => {
      if (pointerX === null) {
        drag += velocity
        velocity *= 0.94 // gentle inertia after a fling
      }
      draw(t)
      raf = requestAnimationFrame(loop)
    }
    const start = () => {
      if (running || reduce) return
      running = true
      raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (!running) draw(performance.now())
    }

    // Drag to spin
    const onDown = (e) => {
      pointerX = e.clientX
      velocity = 0
      canvas.setPointerCapture?.(e.pointerId)
    }
    const onMove = (e) => {
      if (pointerX === null) return
      const dx = e.clientX - pointerX
      pointerX = e.clientX
      velocity = -dx * 0.008
      drag += velocity
      if (!running) draw(performance.now())
    }
    const onUp = () => {
      pointerX = null
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()))
    io.observe(canvas)
    canvas.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)

    return () => {
      stop()
      resizeObserver.disconnect()
      io.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Dotted globe with a pin on Bicol, Philippines"
      data-cursor="drag"
      data-cursor-label="Spin"
      className="size-full cursor-grab touch-pan-y active:cursor-grabbing"
    />
  )
}
