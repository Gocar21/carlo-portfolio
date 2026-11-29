import { useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { skillGroups } from '../data/skills'
import { projects } from '../data/projects'
import { journey } from '../data/journey'
import { profile } from '../data/profile'

/**
 * Interactive "constellation" of skills: center → categories → skills.
 * Hover or focus a node to see where that skill shows up in my projects
 * and learning journey (computed from src/data, nothing hard-coded).
 */

const W = 900
const H = 600
const CX = W / 2
const CY = 300
const R_CATEGORY = 165
const ROW_GAP = 26 // vertical spacing between skills in a column
const COL_OFFSET = 95 // horizontal distance from a category to its skill column

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9+#]/g, '')

/**
 * Categories sit on a circle around the center. Their skills are laid out as a
 * tidy column beside the category (or a row, for a category straight above or
 * below the center), so labels can never overlap.
 */
function buildLayout() {
  const n = skillGroups.length
  return skillGroups.map((group, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n
    const gx = CX + R_CATEGORY * Math.cos(angle)
    const gy = CY + R_CATEGORY * Math.sin(angle)
    const sin = Math.sin(angle)
    const k = group.items.length

    let skills
    if (Math.abs(sin) > 0.9) {
      // Row above (or below) the category
      const spacing = 105
      const y = gy + Math.sign(sin) * 70
      skills = group.items.map((name, j) => {
        const x = gx + (j - (k - 1) / 2) * spacing
        return { name, x, y, label: { x, y: sin < 0 ? y - 12 : y + 20, textAnchor: 'middle' } }
      })
    } else {
      // Column on the outer side of the category
      const dir = Math.cos(angle) > 0 ? 1 : -1
      const x = gx + dir * COL_OFFSET
      const centerY = gy + sin * 60
      skills = group.items.map((name, j) => {
        const y = centerY + (j - (k - 1) / 2) * ROW_GAP
        return { name, x, y, label: { x: x + dir * 10, y: y + 4, textAnchor: dir > 0 ? 'start' : 'end' } }
      })
    }
    return { ...group, angle, x: gx, y: gy, skills }
  })
}

function usageFor(skill) {
  const key = norm(skill)
  return {
    projects: projects.filter((p) => p.tech.some((t) => norm(t) === key)).map((p) => p.title),
    stages: journey.filter((s) => s.tags.some((t) => norm(t) === key)).map((s) => s.title),
  }
}

/** Category labels go on the side facing the center: above/below for top/bottom nodes, beside for side nodes. */
function categoryLabelProps(g) {
  const s = Math.sin(g.angle)
  if (s > 0.5) return { x: g.x, y: g.y - 16, textAnchor: 'middle' }
  if (s < -0.5) return { x: g.x, y: g.y + 26, textAnchor: 'middle' }
  return Math.cos(g.angle) > 0
    ? { x: g.x - 14, y: g.y + 5, textAnchor: 'end' }
    : { x: g.x + 14, y: g.y + 5, textAnchor: 'start' }
}

export default function SkillMap() {
  const layout = useMemo(buildLayout, [])
  const [active, setActive] = useState(null) // { group, skill? }
  const reduce = useReducedMotion()
  const litGroup = active ? layout.find((g) => g.id === active.group) : null

  const activeGroup = active?.group
  const activeSkill = active?.skill
  const usage = activeSkill ? usageFor(activeSkill) : null
  const isDim = (groupId, skill) => {
    if (!active) return false
    if (groupId !== activeGroup) return true
    return Boolean(activeSkill && skill && skill !== activeSkill)
  }

  const nodeProps = (group, skill) => ({
    tabIndex: 0,
    role: 'button',
    onMouseEnter: () => setActive({ group: group.id, skill }),
    onFocus: () => setActive({ group: group.id, skill }),
    onMouseLeave: () => setActive(null),
    onBlur: () => setActive(null),
    className: 'cursor-pointer outline-none',
  })

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-surface/40">
      <div aria-hidden="true" className="bg-dots absolute inset-0 opacity-40" />

      <svg viewBox={`0 0 ${W} ${H}`} className="relative block h-auto w-full" role="group" aria-label="Interactive skill map">
        <defs>
          <radialGradient id="center-glow">
            <stop offset="0%" stopColor="#4d8dff" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#4d8dff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Connections */}
        {layout.map((g, gi) => (
          <g key={`lines-${g.id}`}>
            <motion.line
              x1={CX}
              y1={CY}
              x2={g.x}
              y2={g.y}
              stroke={activeGroup === g.id ? '#4d8dff' : 'rgb(255 255 255 / 0.14)'}
              strokeWidth={activeGroup === g.id ? 1.5 : 1}
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: gi * 0.08 }}
            />
            {g.skills.map((s, si) => {
              const lit = activeGroup === g.id && (!activeSkill || activeSkill === s.name)
              return (
                <motion.line
                  key={s.name}
                  x1={g.x}
                  y1={g.y}
                  x2={s.x}
                  y2={s.y}
                  stroke={lit ? '#4d8dff' : 'rgb(255 255 255 / 0.08)'}
                  strokeWidth={lit ? 1.25 : 1}
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.5 + gi * 0.08 + si * 0.04 }}
                />
              )
            })}
          </g>
        ))}

        {/* Data packets travelling from the center out to each category (and to its skills on hover) */}
        {!reduce && (
          <g aria-hidden="true">
            {layout.map((g, gi) => {
              const dur = `${2.4 + gi * 0.35}s`
              const begin = `${gi * 0.45}s`
              return (
                <circle key={`packet-${g.id}`} r="2.6" fill="#4d8dff" opacity="0">
                  <animateMotion dur={dur} begin={begin} repeatCount="indefinite" path={`M${CX},${CY} L${g.x},${g.y}`} />
                  <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.8;1" dur={dur} begin={begin} repeatCount="indefinite" />
                </circle>
              )
            })}
            {litGroup?.skills.map((sk, si) => (
              <circle key={`packet-${litGroup.id}-${sk.name}`} r="2" fill="#9cc0ff" opacity="0">
                <animateMotion dur="1.1s" begin={`${si * 0.12}s`} repeatCount="indefinite" path={`M${litGroup.x},${litGroup.y} L${sk.x},${sk.y}`} />
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.2;0.8;1" dur="1.1s" begin={`${si * 0.12}s`} repeatCount="indefinite" />
              </circle>
            ))}
          </g>
        )}

        {/* Center */}
        <circle cx={CX} cy={CY} r="70" fill="url(#center-glow)" />
        <circle cx={CX} cy={CY} r="30" fill="#111113" stroke="rgb(77 141 255 / 0.6)" />
        <text x={CX} y={CY + 6} textAnchor="middle" className="fill-fg font-display text-[17px] font-bold">
          {profile.initials}
        </text>

        {/* Categories + skills */}
        {layout.map((g) => (
          <g key={g.id} style={{ transition: 'opacity .25s' }} opacity={isDim(g.id) ? 0.3 : 1}>
            <g {...nodeProps(g)} aria-label={`${g.title}: ${g.items.join(', ')}`}>
              <circle
                cx={g.x}
                cy={g.y}
                r="9"
                fill={g.highlight ? '#2a1616' : '#16161a'}
                stroke={activeGroup === g.id ? '#4d8dff' : g.highlight ? 'rgb(248 113 113 / 0.6)' : 'rgb(255 255 255 / 0.3)'}
                strokeWidth="1.5"
              />
              {/* Category label sits on the inner side so it never collides with its skills */}
              <text
                {...categoryLabelProps(g)}
                stroke="#0d0d10"
                strokeWidth="5"
                paintOrder="stroke"
                className="fill-fg font-display text-[13px] font-semibold"
              >
                {g.title}
              </text>
            </g>

            {g.skills.map((s) => {
              const dim = isDim(g.id, s.name)
              const on = activeSkill === s.name
              return (
                <g
                  key={s.name}
                  {...nodeProps(g, s.name)}
                  aria-label={s.name}
                  opacity={dim ? 0.35 : 1}
                  style={{ transition: 'opacity .25s' }}
                >
                  <circle cx={s.x} cy={s.y} r="14" fill="transparent" />
                  <circle
                    cx={s.x}
                    cy={s.y}
                    r={on ? 6 : 4}
                    fill={on ? '#4d8dff' : '#a1a1aa'}
                    style={{ transition: 'r .2s, fill .2s' }}
                  />
                  <text
                    {...s.label}
                    stroke="#0d0d10"
                    strokeWidth="4"
                    paintOrder="stroke"
                    className={`font-mono text-[12px] ${on ? 'fill-fg' : 'fill-muted'}`}
                  >
                    {s.name}
                  </text>
                </g>
              )
            })}
          </g>
        ))}
      </svg>

      {/* Info panel */}
      <div
        aria-live="polite"
        className="relative flex min-h-[4.5rem] flex-wrap items-center gap-x-6 gap-y-2 border-t border-line px-5 py-4 text-sm"
      >
        {activeSkill ? (
          <>
            <p className="font-display text-base font-semibold text-fg">{activeSkill}</p>
            <p className="text-muted">
              <span className="font-mono text-xs text-dim">used in </span>
              {usage.projects.length ? usage.projects.join(', ') : 'my learning & practice'}
            </p>
            {usage.stages.length > 0 && (
              <p className="text-muted">
                <span className="font-mono text-xs text-dim">learned during </span>
                {usage.stages.join(', ')}
              </p>
            )}
          </>
        ) : activeGroup ? (
          <p className="text-muted">
            <span className="text-fg">{layout.find((g) => g.id === activeGroup).title}</span> ·{' '}
            {layout.find((g) => g.id === activeGroup).items.length} skills. Hover one to see where I've used it.
          </p>
        ) : (
          <p className="font-mono text-xs text-dim">Hover or focus a skill to see where I've used it.</p>
        )}
      </div>
    </div>
  )
}
