import { useEffect, useId, useRef, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { profile } from '../data/profile'
import { useFancyPointer } from '../hooks/useMediaQuery'
import ScrambleText from './ui/ScrambleText'

/*
 * Hero visual: a dotted globe (pinned on home) wrapped in glowing teal → amber
 * orbit rings, drifting specks and a coordinates callout. With a profile photo,
 * the portrait takes the globe's place inside the rings.
 *
 * Layers, back to front: back half of the rings → globe/portrait → front half of
 * the rings → callout → specks. Each layer shifts a different amount with the
 * pointer, which gives the scene depth.
 */

const DEG = Math.PI / 180
const { lat, lon, label } = profile.coordinates
const HOME = { lat: lat * DEG, lon: lon * DEG }
const VIEW_LAT = -5 * DEG // tilt so home sits a little above the equator line
const VIEW_LON = HOME.lon - 38 * DEG // face slightly west of home, so the pin sits right of center
const TILT = -16 // main ring tilt, degrees

const fmt = (v, pos, neg) => `${Math.abs(v).toFixed(1)}° ${v >= 0 ? pos : neg}`

// Light colors: teal key light from the upper left, warm amber rim light from the right
const TEAL = [45, 212, 191]
const AMBER = [245, 163, 59]
const L1 = [-0.72, 0.48, 0.5]
const L2 = [0.976, -0.212, -0.053]
const BUCKETS = Array.from({ length: 8 }, (_, i) => {
  const k = i / 7
  const c = TEAL.map((t, j) => Math.round(t + (AMBER[j] - t) * k))
  return `rgb(${c.join(',')})`
})

/** Dots on latitude rings over a unit sphere, with closeness to home precomputed. */
function buildPoints() {
  const points = []
  for (let la = -85; la <= 85; la += 5) {
    const ring = Math.max(1, Math.round(Math.cos(la * DEG) * 76))
    const offset = (la / 5) % 2 ? 180 / ring : 0
    for (let k = 0; k < ring; k++) {
      const a = la * DEG
      const o = ((k / ring) * 360 - 180 + offset) * DEG
      const cosD = Math.sin(a) * Math.sin(HOME.lat) + Math.cos(a) * Math.cos(HOME.lat) * Math.cos(o - HOME.lon)
      const dist = Math.acos(Math.min(1, Math.max(-1, cosD)))
      points.push({
        sinLat: Math.sin(a),
        cosLat: Math.cos(a),
        sinLon: Math.sin(o),
        cosLon: Math.cos(o),
        near: Math.max(0, 1 - dist / (15 * DEG)),
      })
    }
  }
  return points
}

/** Faint background stars at fixed, seeded positions (same sky on every visit). */
function buildStars(count = 120) {
  let seed = 7
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  return Array.from({ length: count }, () => ({
    x: rand(),
    y: rand(),
    size: 0.6 + rand() * 1.1,
    alpha: 0.12 + rand() * 0.45,
    speed: 0.0006 + rand() * 0.0016,
    phase: rand() * Math.PI * 2,
    warm: rand() < 0.18,
  }))
}

function project(sinLat, cosLat, lonP, lat0, lon0) {
  const dl = lonP - lon0
  const cosDl = Math.cos(dl)
  return {
    x: cosLat * Math.sin(dl),
    y: Math.cos(lat0) * sinLat - Math.sin(lat0) * cosLat * cosDl,
    z: Math.sin(lat0) * sinLat + Math.cos(lat0) * cosLat * cosDl,
  }
}

const SIN_V = Math.sin(VIEW_LAT)
const COS_V = Math.cos(VIEW_LAT)
const COLORS = [...BUCKETS, '#cfd8da'] // the last one is the neutral, unlit color
const ALPHA_LEVELS = 12

/** The parts that never move (halo, body, rim light), drawn once into two layers. */
function drawStaticLayers({ w, h, cx, cy, R }, dpr) {
  const layer = () => {
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    const c = canvas.getContext('2d')
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    return [canvas, c]
  }

  const [under, u] = layer()
  // Atmosphere
  const halo = u.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.5)
  halo.addColorStop(0, 'rgba(45,212,191,0.11)')
  halo.addColorStop(1, 'rgba(45,212,191,0)')
  u.fillStyle = halo
  u.beginPath()
  u.arc(cx, cy, R * 1.5, 0, Math.PI * 2)
  u.fill()
  // Body (opaque, so it hides the back half of the rings)
  const body = u.createRadialGradient(cx - R * 0.45, cy - R * 0.4, R * 0.05, cx, cy, R)
  body.addColorStop(0, '#123634')
  body.addColorStop(0.55, '#08141a')
  body.addColorStop(1, '#06090b')
  u.fillStyle = body
  u.beginPath()
  u.arc(cx, cy, R, 0, Math.PI * 2)
  u.fill()

  const [over, o] = layer()
  // Rim light: teal on the left limb, amber on the right
  o.globalAlpha = 0.85
  o.lineWidth = 1.3
  o.lineCap = 'round'
  o.shadowBlur = 22
  o.strokeStyle = o.shadowColor = 'rgba(45,212,191,0.75)'
  o.beginPath()
  o.arc(cx, cy, R, Math.PI * 0.62, Math.PI * 1.38)
  o.stroke()
  o.strokeStyle = o.shadowColor = 'rgba(245,163,59,0.7)'
  o.beginPath()
  o.arc(cx, cy, R, -Math.PI * 0.32, Math.PI * 0.3)
  o.stroke()

  return { under, over }
}

function drawGlobe(ctx, { w, h, cx, cy, R, lon0, t, reduce, points, stars, layers, groups }) {
  ctx.clearRect(0, 0, w, h)

  // Twinkling stars far behind everything
  for (const star of stars) {
    const twinkle = reduce ? 0.8 : 0.55 + 0.45 * Math.sin(t * star.speed + star.phase)
    ctx.globalAlpha = star.alpha * twinkle
    ctx.fillStyle = star.warm ? '#f8d9a8' : '#dff7f3'
    ctx.fillRect(star.x * w, star.y * h, star.size, star.size)
  }
  ctx.globalAlpha = 1
  ctx.drawImage(layers.under, 0, 0, w, h)

  // Dots, lit by the two lights (brighter toward the rim, like the light in a portrait).
  // They're sorted into color × brightness groups so each group is drawn with a single fill.
  const sinL0 = Math.sin(lon0)
  const cosL0 = Math.cos(lon0)
  for (const g of groups) g.length = 0
  for (const p of points) {
    const cosDl = p.cosLon * cosL0 + p.sinLon * sinL0
    const z = SIN_V * p.sinLat + COS_V * p.cosLat * cosDl
    if (z < 0.02) continue
    const x = p.cosLat * (p.sinLon * cosL0 - p.cosLon * sinL0)
    const y = COS_V * p.sinLat - SIN_V * p.cosLat * cosDl
    const d1 = Math.max(0, x * L1[0] + y * L1[1] + z * L1[2])
    const rim = 1 - z
    const fresnel = rim * Math.sqrt(rim)
    const d2 = Math.max(0, x * L2[0] + y * L2[1] + z * L2[2]) * (0.55 + 0.9 * fresnel)
    const light = d1 * 0.9 + d2
    const alpha = Math.min(0.95, 0.09 + light * 1.05 + p.near * 0.6)
    const color = p.near > 0.05 ? 0 : light < 0.08 ? 8 : Math.min(7, Math.round((d2 / light) * 7))
    const level = Math.round((alpha / 0.95) * (ALPHA_LEVELS - 1))
    const size = 1.3 + z * 0.9 + p.near * 1.3
    groups[color * ALPHA_LEVELS + level].push(cx + x * R - size / 2, cy - y * R - size / 2, size)
  }
  for (let i = 0; i < groups.length; i++) {
    const g = groups[i]
    if (!g.length) continue
    ctx.globalAlpha = Math.max(0.04, ((i % ALPHA_LEVELS) / (ALPHA_LEVELS - 1)) * 0.95)
    ctx.fillStyle = COLORS[Math.floor(i / ALPHA_LEVELS)]
    ctx.beginPath()
    for (let k = 0; k < g.length; k += 3) ctx.rect(g[k], g[k + 1], g[k + 2], g[k + 2])
    ctx.fill()
  }
  ctx.globalAlpha = 1
  ctx.drawImage(layers.over, 0, 0, w, h)

  // Home pin with a pulse
  const hp = project(Math.sin(HOME.lat), Math.cos(HOME.lat), HOME.lon, VIEW_LAT, lon0)
  const px = cx + hp.x * R
  const py = cy - hp.y * R
  if (hp.z > 0.02) {
    const phase = reduce ? 0.45 : (t % 2200) / 2200
    ctx.strokeStyle = `rgba(45,212,191,${0.9 * (1 - phase)})`
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.arc(px, py, 4 + phase * 20, 0, Math.PI * 2)
    ctx.stroke()
    const glow = ctx.createRadialGradient(px, py, 0, px, py, 16)
    glow.addColorStop(0, 'rgba(45,212,191,0.65)')
    glow.addColorStop(1, 'rgba(45,212,191,0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(px, py, 16, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(px, py, 2.3, 0, Math.PI * 2)
    ctx.fill()
  }
  return { px, py, visible: hp.z > 0.02 }
}

/** Canvas globe. Calls onPin(x, y, visible) every frame so the callout can follow the pin. */
function Globe({ geo, ready, onPin }) {
  const readyRef = useRef(ready)
  readyRef.current = ready
  const startRef = useRef(null)
  useEffect(() => {
    if (ready) startRef.current?.()
  }, [ready])
  const canvasRef = useRef(null)
  const handleRef = useRef(null)
  const geoRef = useRef(geo)
  geoRef.current = geo
  const onPinRef = useRef(onPin)
  onPinRef.current = onPin
  const redrawRef = useRef(null)

  // Redraw right away when the size changes (matters when the loop isn't running)
  useEffect(() => {
    redrawRef.current?.()
  }, [geo.w, geo.h])

  useEffect(() => {
    const canvas = canvasRef.current
    const handle = handleRef.current
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const points = buildPoints()
    const stars = buildStars()
    let scrollY = window.scrollY
    let raf = 0
    let running = false
    let spin = 0 // extra rotation from dragging (radians); eases back home on release
    let velocity = 0
    let pointerX = null
    let lastSize = ''
    let layers = null
    const groups = Array.from({ length: COLORS.length * ALPHA_LEVELS }, () => [])
    // Touch devices draw at 30 fps (the motion is slow, so it looks the same and saves battery)
    const coarse = window.matchMedia('(pointer: coarse)').matches

    const frame = (t) => {
      const g = geoRef.current
      if (!g.w) return
      const size = `${g.w}x${g.h}x${g.R}x${g.cx}x${g.cy}`
      if (size !== lastSize) {
        lastSize = size
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        canvas.width = Math.round(g.w * dpr)
        canvas.height = Math.round(g.h * dpr)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        layers = drawStaticLayers(g, dpr)
      }
      const sway = reduce ? 0 : Math.sin(t * 0.00018) * 7 * DEG
      const pin = drawGlobe(ctx, { ...g, lon0: VIEW_LON + sway + spin, t, reduce, points, stars, layers, groups })
      onPinRef.current?.(pin.px, pin.py, pin.visible)
    }

    let last = 0
    const loop = (t) => {
      if (coarse && pointerX === null && last && t - last < 30) {
        raf = requestAnimationFrame(loop)
        return
      }
      const steps = last ? Math.min((t - last) / 16.7, 4) : 1 // frame-rate independent
      last = t
      // Scrolling gives the globe a little turn too
      const y = window.scrollY
      const scrolled = y - scrollY
      scrollY = y
      if (pointerX === null) {
        spin += velocity * steps + scrolled * 0.0024
        velocity *= 0.93 ** steps
        if (Math.abs(velocity) < 0.002) spin *= 0.97 ** steps // drift back to home
      }
      frame(t)
      raf = requestAnimationFrame(loop)
    }
    const start = () => {
      if (running || reduce || !readyRef.current || !visible) return
      running = true
      scrollY = window.scrollY // ignore scrolling that happened while off-screen
      raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      running = false
      last = 0
      cancelAnimationFrame(raf)
    }

    const onDown = (e) => {
      pointerX = e.clientX
      velocity = 0
      handle.setPointerCapture?.(e.pointerId)
    }
    const onMove = (e) => {
      if (pointerX === null) return
      const dx = e.clientX - pointerX
      pointerX = e.clientX
      velocity = -dx * 0.009
      spin += velocity
      if (!running) frame(performance.now())
    }
    const onUp = () => {
      pointerX = null
    }

    let visible = false
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else stop()
    })
    startRef.current = start
    io.observe(canvas)
    redrawRef.current = () => !running && frame(performance.now())
    handle.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    frame(performance.now())

    return () => {
      stop()
      io.disconnect()
      redrawRef.current = null
      handle.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [])

  const { cx, cy, R } = geo
  return (
    <motion.div
      className="absolute inset-0"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={ready ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
      transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformOrigin: `${cx}px ${cy}px` }}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Dotted globe with a pin on ${profile.location}`}
        className="pointer-events-none absolute inset-0 size-full"
      />
      {/* Grab area over the sphere only */}
      <div
        ref={handleRef}
        aria-hidden="true"
        data-cursor="drag"
        data-cursor-label="Spin"
        className="absolute cursor-grab touch-pan-y rounded-full active:cursor-grabbing"
        style={{ left: cx - R, top: cy - R, width: R * 2, height: R * 2 }}
      />
    </motion.div>
  )
}

/** Portrait inside the rings, graded teal/amber to sit in the scene. */
function Portrait({ geo, ready }) {
  const { cx, cy, R } = geo
  const width = R * 2.7
  const height = R * 3.3
  return (
    <motion.div
      className="absolute overflow-hidden"
      style={{
        left: cx - width / 2,
        top: cy - height * 0.52,
        width,
        height,
        WebkitMaskImage: 'radial-gradient(closest-side at 50% 46%, #000 58%, transparent 100%)',
        maskImage: 'radial-gradient(closest-side at 50% 46%, #000 58%, transparent 100%)',
      }}
      initial={{ opacity: 0, scale: 1.04 }}
      animate={ready ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.04 }}
      transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <img
        src={profile.photo}
        alt={`Portrait of ${profile.name}`}
        className="size-full object-cover object-top"
        style={{ filter: 'saturate(0.8) contrast(1.08) brightness(0.92)' }}
        draggable="false"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 mix-blend-soft-light"
        style={{ background: 'linear-gradient(100deg, rgb(45 212 191 / 0.75), transparent 48%, rgb(245 163 59 / 0.7))' }}
      />
    </motion.div>
  )
}

// Ellipse halves centered on (0, 0): the back half is the upper arc, the front half the lower one
const backArc = (rx, ry) => `M ${rx} 0 A ${rx} ${ry} 0 0 0 ${-rx} 0`
const frontArc = (rx, ry) => `M ${-rx} 0 A ${rx} ${ry} 0 0 0 ${rx} 0`

const RINGS = [
  { rx: 1.78, ry: 0.44, tilt: TILT, width: 1.6, main: true },
  { rx: 1.4, ry: 0.6, tilt: 21, width: 0.8 },
]

function Rings({ geo, half, ready, reduce }) {
  const id = `orbit${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const { cx, cy, R } = geo
  const front = half === 'front'
  return (
    <svg className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden="true">
      <defs>
        {RINGS.map((ring, i) => (
          <linearGradient
            key={i}
            id={`${id}-g${i}`}
            gradientUnits="userSpaceOnUse"
            x1={-ring.rx * R}
            y1="0"
            x2={ring.rx * R}
            y2="0"
          >
            <stop offset="0" stopColor="#2dd4bf" />
            <stop offset="0.5" stopColor={ring.main ? '#7ce8d6' : '#2dd4bf'} />
            <stop offset="1" stopColor={ring.main ? '#f5a33b' : '#2dd4bf'} stopOpacity={ring.main ? 1 : 0.15} />
          </linearGradient>
        ))}
        <filter id={`${id}-blur`} x="-10%" y="-60%" width="120%" height="220%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id={`${id}-soft`} x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      <g transform={`translate(${cx} ${cy})`}>
        {/* Faint outer rings (drawn once, behind everything) */}
        {!front && (
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: 2, delay: 0.6 }}>
            <circle
              r={R * 1.32}
              fill="none"
              stroke="rgb(255 255 255 / 0.09)"
              strokeWidth="1"
              strokeDasharray="2 7"
              className="orbit-spin"
            />
            <circle r={R * 1.62} fill="none" stroke="rgb(45 212 191 / 0.07)" strokeWidth="1" />
          </motion.g>
        )}

        {RINGS.map((ring, i) => {
          const rx = ring.rx * R * geo.ringScale
          const ry = ring.ry * R
          const d = front ? frontArc(rx, ry) : backArc(rx, ry)
          const stroke = `url(#${id}-g${i})`
          const draw = {
            initial: { pathLength: 0, opacity: 0 },
            animate: ready ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 },
            transition: { duration: 1.5, delay: (front ? 0.2 : 0.9) + i * 0.25, ease: [0.65, 0, 0.35, 1] },
          }
          return (
            <g key={i} transform={`rotate(${ring.tilt})`} opacity={front ? 1 : 0.4}>
              {ring.main && (
                <motion.path d={d} fill="none" stroke={stroke} strokeWidth={ring.width * 3.5} filter={`url(#${id}-blur)`} opacity="0.55" {...draw} />
              )}
              <motion.path d={d} fill="none" stroke={stroke} strokeWidth={ring.width} strokeLinecap="round" {...draw} />

              {/* Light traveling along the ring */}
              {ready && !reduce && (
                <g>
                  <animateMotion dur={`${ring.main ? 7 : 11}s`} begin={`${2 + i}s`} repeatCount="indefinite" path={d} />
                  <animate
                    attributeName="opacity"
                    values="0;1;1;0"
                    keyTimes="0;0.15;0.85;1"
                    dur={`${ring.main ? 7 : 11}s`}
                    begin={`${2 + i}s`}
                    repeatCount="indefinite"
                    fill="freeze"
                  />
                  <circle r={ring.main ? 7 : 5} fill={front ? '#5eead4' : '#f5a33b'} opacity="0.55" filter={`url(#${id}-soft)`} />
                  <circle r={ring.main ? 2.2 : 1.6} fill="#ffffff" />
                </g>
              )}

              {/* A couple of fixed "satellites" on the front of the main ring */}
              {front && ring.main && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: 0.8, delay: 1.6 }}>
                  {[0.83, 0.93].map((tt) => (
                    <circle key={tt} cx={-rx * Math.cos(tt * Math.PI * 0.5)} cy={ry * Math.sin(tt * Math.PI * 0.5)} r="3" fill="#2dd4bf" />
                  ))}
                </motion.g>
              )}
            </g>
          )
        })}
      </g>
    </svg>
  )
}

// Glowing specks around the scene (positions in globe radii from the center)
const SPECKS = [
  [-1.5, -0.98, 3.2, 'warm', 7, 0],
  [-1.08, 0.38, 3.6, 'warm', 9, 1.2],
  [0.92, -0.82, 3, 'warm', 8, 0.4],
  [1.38, 0.08, 4, 'warm', 10, 2],
  [-0.92, 0.98, 2.6, 'warm', 7.5, 0.8],
  [0.08, 0.86, 3, 'warm', 8.5, 1.6],
  [-1.66, -0.22, 2.2, 'teal', 9, 0.3],
  [1.62, -0.42, 2.2, 'teal', 7, 1.1],
  [0.58, -1.34, 2.2, 'teal', 11, 0.6],
  [-0.42, -1.28, 2.6, 'warm', 9.5, 2.4],
  [1.12, 0.98, 2.2, 'teal', 8, 1.9],
  [-1.28, 0.92, 2, 'teal', 10, 0.2],
  [1.86, 0.48, 2.4, 'warm', 12, 1.4],
  [-0.02, -1.62, 1.8, 'teal', 10.5, 2.8],
]

function Specks({ geo, ready }) {
  const { cx, cy, R } = geo
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: ready ? 1 : 0 }}
      transition={{ duration: 1.8, delay: 1.2 }}
    >
      {SPECKS.map(([x, y, s, tone, dur, delay], i) => (
        <span
          key={i}
          className="speck absolute rounded-full"
          style={{
            left: cx + x * R,
            top: cy + y * R,
            width: s,
            height: s,
            background: tone === 'warm' ? '#f5a33b' : '#5eead4',
            boxShadow: `0 0 ${s * 3}px ${tone === 'warm' ? 'rgb(245 163 59 / 0.8)' : 'rgb(45 212 191 / 0.8)'}`,
            '--dur': `${dur}s`,
            '--delay': `${-delay}s`,
            '--dx': `${(i % 2 ? 1 : -1) * (4 + (i % 4) * 2)}px`,
            '--dy': `${-10 - (i % 3) * 6}px`,
          }}
        />
      ))}
    </motion.div>
  )
}

/** Coordinates label with a leader line that tracks the pin. */
function Callout({ geo, ready, lineRef, dotRef, labelRef, compact }) {
  const { cx, cy, R } = geo
  const nx = cx + (compact ? 0.8 : 0.98) * R
  const ny = cy - 0.96 * R
  return (
    <>
      <svg className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden="true">
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: 0.8, delay: 1.9 }}>
          <line ref={lineRef} x1={nx} y1={ny} x2={nx} y2={ny} stroke="rgb(45 212 191 / 0.7)" strokeWidth="1" />
          <line x1={nx + 4} y1={ny} x2={nx + 12} y2={ny} stroke="rgb(45 212 191 / 0.7)" strokeWidth="1" />
          <circle cx={nx} cy={ny} r="3.5" fill="#06090b" stroke="#2dd4bf" strokeWidth="1.2" />
          <circle ref={dotRef} cx={nx} cy={ny} r="2.6" fill="#2dd4bf" />
        </motion.g>
      </svg>
      <div
        ref={labelRef}
        className={`absolute font-mono leading-[1.7] tracking-[0.2em] uppercase transition-opacity duration-500 ${
          compact ? 'text-[9px]' : 'text-[10px]'
        }`}
        style={{ left: nx + 16, top: ny - 8 }}
      >
        <motion.div
          initial={{ opacity: 0, x: -6 }}
          animate={ready ? { opacity: 1, x: 0 } : { opacity: 0, x: -6 }}
          transition={{ duration: 0.8, delay: 2 }}
        >
          <p className="text-accent">
            <ScrambleText text={label} active={ready} duration={900} />
          </p>
          <p className="text-fg/75">
            <ScrambleText text={fmt(lat, 'N', 'S')} active={ready} duration={1100} />
          </p>
          <p className="text-fg/75">
            <ScrambleText text={fmt(lon, 'E', 'W')} active={ready} duration={1300} />
          </p>
        </motion.div>
      </div>
    </>
  )
}

/**
 * layout="side": fills an absolutely positioned box beside the hero text (desktop).
 * layout="stacked": a block below the text (phones and tablets).
 */
export default function HeroOrbit({ ready = true, scrollProgress, layout = 'side', className = '' }) {
  const boxRef = useRef(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const reduce = useReducedMotion()
  const fancy = useFancyPointer()
  const lineRef = useRef(null)
  const dotRef = useRef(null)
  const labelRef = useRef(null)

  useEffect(() => {
    const el = boxRef.current
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize((s) => (Math.abs(s.w - width) < 1 && Math.abs(s.h - height) < 1 ? s : { w: width, h: height }))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Pointer parallax: each layer moves by its own depth
  const mx = useSpring(0, { stiffness: 60, damping: 18 })
  const my = useSpring(0, { stiffness: 60, damping: 18 })
  useEffect(() => {
    if (!fancy) return
    const onMove = (e) => {
      mx.set((e.clientX / window.innerWidth) * 2 - 1)
      my.set((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [fancy, mx, my])
  const depth = (k) => ({
    x: useTransform(mx, (v) => v * 14 * k),
    y: useTransform(my, (v) => v * 10 * k),
  })
  /* eslint-disable react-hooks/rules-of-hooks -- fixed number of calls */
  const near = depth(0.45)
  const mid = depth(1)
  const far = depth(1.7)
  /* eslint-enable react-hooks/rules-of-hooks */

  // Scrolling away turns the rings a little
  const fallback = useMotionValue(0)
  const ringRotate = useTransform(scrollProgress ?? fallback, [0, 1], [0, reduce ? 0 : 12])

  const { w, h } = size
  const compact = layout === 'stacked'
  const R = compact ? Math.min(w * 0.3, h * 0.31) : Math.min(w * 0.29, h * 0.3)
  const geo = {
    w,
    h,
    R,
    cx: w * (compact ? 0.5 : 0.54),
    cy: h * (compact ? 0.53 : 0.5),
    ringScale: !compact && w < 700 ? 0.88 : 1, // narrower rings when the text sits close by
  }
  const photo = Boolean(profile.photo)

  // Keep the leader line pointed at the pin (globe) or at a spot on the ring (portrait)
  const onPin = (px, py, visible) => {
    const line = lineRef.current
    const dot = dotRef.current
    if (!line || !dot) return
    line.setAttribute('x2', px)
    line.setAttribute('y2', py)
    line.style.opacity = visible ? '1' : '0'
    dot.style.opacity = visible ? '0' : '1'
    if (labelRef.current) labelRef.current.style.opacity = visible ? '' : '0.45'
  }
  useEffect(() => {
    if (!photo || !w) return
    const t = 0.3 * Math.PI
    const rx = RINGS[0].rx * R * geo.ringScale
    const ry = RINGS[0].ry * R
    const a = TILT * DEG
    const lx = rx * Math.cos(t)
    const ly = ry * Math.sin(t)
    onPin(geo.cx + lx * Math.cos(a) - ly * Math.sin(a), geo.cy + lx * Math.sin(a) + ly * Math.cos(a), true)
  })

  const ringLayer = { ...mid, rotate: ringRotate, transformOrigin: `${geo.cx}px ${geo.cy}px` }

  return (
    <div ref={boxRef} data-pause-offscreen className={`select-none ${className}`}>
      {w > 0 && (
        <>
          <motion.div className="absolute inset-0" style={ringLayer}>
            <Rings geo={geo} half="back" ready={ready} reduce={reduce} />
          </motion.div>
          <motion.div className="absolute inset-0" style={near}>
            {photo ? <Portrait geo={geo} ready={ready} /> : <Globe geo={geo} ready={ready} onPin={onPin} />}
          </motion.div>
          <motion.div className="pointer-events-none absolute inset-0" style={ringLayer}>
            <Rings geo={geo} half="front" ready={ready} reduce={reduce} />
          </motion.div>
          <motion.div className="pointer-events-none absolute inset-0" style={near}>
            <Callout geo={geo} ready={ready} compact={compact} lineRef={lineRef} dotRef={dotRef} labelRef={labelRef} />
          </motion.div>
          <motion.div className="pointer-events-none absolute inset-0" style={far}>
            <Specks geo={geo} ready={ready} />
          </motion.div>
        </>
      )}
    </div>
  )
}
