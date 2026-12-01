import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { profile, contact, socials } from '../data/profile'
import { skillGroups } from '../data/skills'
import { projects } from '../data/projects'
import { useBugHunt } from '../context/BugHuntContext'
import { useAchievements } from '../context/AchievementsContext'
import { EVENTS, emit, scrollToSection } from '../lib/events'
import { useWindowEvent } from '../hooks/useWindowEvent'
import { sfx } from '../lib/sound'

/* ---------- output helpers ---------- */

let uid = 0
/** A line is a list of [text, tone] segments. */
const ln = (parts, tone = 'out') => ({ parts: typeof parts === 'string' ? [[parts, tone]] : parts })
const blank = () => ln(' ')

const toneClass = {
  out: 'text-muted',
  dim: 'text-dim',
  fg: 'text-fg',
  ok: 'text-ok',
  err: 'text-bug',
  accent: 'text-accent',
  warn: 'text-amber-200/80',
  str: 'text-emerald-300/85',
}

/* ---------- static content ---------- */

const SECTIONS = {
  home: 'home',
  top: 'home',
  about: 'about',
  skills: 'skills',
  projects: 'projects',
  qa: 'testing',
  testing: 'testing',
  playground: 'playground',
  lab: 'playground',
  journey: 'journey',
  experience: 'journey',
  contact: 'contact',
}

const testRun = () => [
  ln([['$ ', 'accent'], ['npm test', 'fg']]),
  ln([['✓ ', 'ok'], ['builds working software', 'out']]),
  ln([['✓ ', 'ok'], ['tests the edge cases', 'out']]),
  ln([['✓ ', 'ok'], ['keeps on learning', 'out']]),
  ln([['PASS ', 'ok'], ['3 passed, 0 failed', 'dim']]),
]

const help = () => [
  ln('Available commands:', 'fg'),
  ...[
    ['help', 'show this list'],
    ['whoami', 'who is Carlo?'],
    ['ls', 'list files'],
    ['cat <file>', 'read a file'],
    ['skills', 'tech I work with'],
    ['projects', 'list projects'],
    ['open <n>', 'open project n'],
    ['goto <section>', 'jump to a section'],
    ['npm test', 'run the test suite'],
    ['bugs', 'start the bug hunt'],
    ['play', 'play Bug Smasher'],
    ['debug', 'toggle debug mode'],
    ['achievements', 'your trophy case'],
    ['hire carlo', 'the best command'],
    ['clear', 'clear the screen'],
  ].map(([cmd, desc]) => ln([[`  ${cmd.padEnd(15)}`, 'accent'], [desc, 'dim']])),
]

const skillsOut = () =>
  skillGroups.map((g) => ln([[`${g.title}: `, 'accent'], [g.items.join(', '), 'out']]))

const projectsOut = () => [
  ...projects.map((p, i) =>
    ln([
      [`${i + 1}. `, 'dim'],
      [p.title, 'fg'],
      [`  ${p.status}`, p.isProposal ? 'warn' : 'dim'],
    ]),
  ),
  ln("Type 'open 1' to view a project.", 'dim'),
]

const contactOut = () => [
  ...(contact.email ? [ln([['email     ', 'accent'], [contact.email, 'fg']])] : []),
  ...socials.filter((s) => s.url).map((s) => ln([[s.label.toLowerCase().padEnd(10), 'accent'], [s.url, 'fg']])),
  ln("Run 'goto contact' to send a message.", 'dim'),
]

const FILES = {
  'about.md': () => [
    ln(`# ${profile.name}`, 'fg'),
    ln(`${profile.degree} student at ${profile.school}.`),
    ln('I enjoy programming, debugging, and making sure software works correctly.'),
    ln(`Interests: ${profile.focus.join(', ')}.`),
  ],
  'skills.json': skillsOut,
  'contact.txt': contactOut,
}

const COMPLETIONS = [
  'help',
  'whoami',
  'ls',
  'skills',
  'projects',
  'npm test',
  'bugs',
  'play',
  'debug',
  'achievements',
  'hire carlo',
  'clear',
  ...Object.keys(FILES).map((f) => `cat ${f}`),
  ...['about', 'skills', 'projects', 'qa', 'playground', 'journey', 'contact'].map((s) => `goto ${s}`),
  ...projects.map((_, i) => `open ${i + 1}`),
]

const QUICK = ['help', 'whoami', 'projects', 'achievements', 'play', 'debug', 'hire carlo']

/* ---------- component ---------- */

export default function Terminal({ ready = true, className = '', logClassName = 'h-52 sm:h-56' }) {
  const reduceMotion = useReducedMotion()
  const bugHunt = useBugHunt()
  const { unlock, count: achievementCount, total: achievementTotal } = useAchievements()
  const commandCount = useRef(0)
  const [lines, setLines] = useState([])
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(true)
  const history = useRef([])
  const historyIndex = useRef(-1)
  const timers = useRef([])
  const bodyRef = useRef(null)
  const inputRef = useRef(null)

  const push = useCallback((newLines) => {
    setLines((prev) => [...prev, ...newLines.map((l) => ({ ...l, id: ++uid }))].slice(-200))
  }, [])

  /** Prints lines one by one (instantly for reduced motion). */
  const printSequence = useCallback(
    (seq, delay = 260, startDelay = 0) => {
      if (reduceMotion) {
        push(seq)
        setBusy(false)
        return
      }
      setBusy(true)
      seq.forEach((line, i) => {
        timers.current.push(setTimeout(() => push([line]), startDelay + i * delay))
      })
      timers.current.push(setTimeout(() => setBusy(false), startDelay + seq.length * delay))
    },
    [push, reduceMotion],
  )

  // Boot sequence (waits for the intro to finish)
  useEffect(() => {
    if (!ready) return
    printSequence(
      [
        ...testRun(),
        blank(),
        ln([["Hi! I'm an interactive terminal. Type ", 'dim'], ['help', 'accent'], [' to explore.', 'dim']]),
      ],
      300,
      900,
    )
    const pending = timers.current
    return () => {
      pending.forEach(clearTimeout)
      timers.current = []
      setLines([])
    }
  }, [printSequence, ready])

  // Keep the newest output in view (scroll the box only, never the page)
  useEffect(() => {
    const el = bodyRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  useWindowEvent(EVENTS.focusTerminal, () => inputRef.current?.focus({ preventScroll: true }))

  const execute = (raw) => {
    const input = raw.trim()
    const [cmdRaw = '', ...args] = input.split(/\s+/)
    const cmd = cmdRaw.toLowerCase()
    const arg = args.join(' ').toLowerCase()

    switch (cmd) {
      case '':
        return []
      case 'help':
      case '?':
        return help()
      case 'whoami':
        return [ln(profile.name, 'fg'), ln(profile.role), ln(`${profile.school} · ${profile.location}`, 'dim')]
      case 'ls':
        if (arg.startsWith('projects')) return projects.map((p) => ln(`${p.id}/`, 'accent'))
        return [
          ln([
            ['about.md   ', 'fg'],
            ['skills.json   ', 'fg'],
            ['contact.txt   ', 'fg'],
            ['projects/', 'accent'],
          ]),
        ]
      case 'cat': {
        if (!arg) return [ln('usage: cat <file>   (try: cat about.md)', 'dim')]
        if (arg.startsWith('projects')) return [ln(`cat: ${arg}: is a directory. Try 'projects'.`, 'err')]
        const file = FILES[arg]
        return file ? file() : [ln(`cat: ${arg}: no such file. Try 'ls'.`, 'err')]
      }
      case 'skills':
        return skillsOut()
      case 'projects':
        return projectsOut()
      case 'open': {
        const n = Number.parseInt(arg, 10)
        const project = projects[n - 1] ?? (arg && projects.find((p) => p.title.toLowerCase().includes(arg)))
        if (!project) return [ln(`open: no project '${arg}'. Try 'projects'.`, 'err')]
        emit(EVENTS.openProject, project.id)
        return [ln(`Opening ${project.title}…`, 'ok')]
      }
      case 'goto':
      case 'cd': {
        const target = SECTIONS[arg.replace(/^[#/.~]+/, '')]
        if (!target) return [ln(`${cmd}: unknown section '${arg}'. Try: about, skills, projects, qa, playground, journey, contact`, 'err')]
        scrollToSection(target)
        return [ln(`→ ${target}`, 'ok')]
      }
      case 'contact':
        return contactOut()
      case 'npm':
        if (arg === 'test' || arg === 'run test') {
          printSequence(testRun().slice(1))
          return []
        }
        return [ln(`npm: '${arg || '(nothing)'}' is not supported here. Try 'npm test'.`, 'err')]
      case 'bugs':
        if (bugHunt.complete) return [ln(`All ${bugHunt.total} bugs squashed. Nice work, tester!`, 'ok')]
        bugHunt.start()
        return [
          ln([['Bug hunt: ', 'accent'], [`${bugHunt.found.length}/${bugHunt.total} found`, 'fg']]),
          ln('Tiny bugs are hidden around this page. Find and click them!', 'dim'),
        ]
      case 'play':
      case 'game':
        emit(EVENTS.openGame)
        return [ln('Launching Bug Smasher… good luck, tester.', 'ok')]
      case 'debug':
        emit(EVENTS.toggleDebug)
        return [ln('Toggled debug mode. (Psst: the Konami code works too.)', 'ok')]
      case 'hire':
        if (arg === 'carlo' || arg === 'me') {
          unlock('good-taste')
          timers.current.push(setTimeout(() => scrollToSection('contact'), 700))
          return [ln('✓ Excellent decision.', 'ok'), ln('Taking you to the contact form…', 'dim')]
        }
        return [ln("hire: who? Try 'hire carlo'.", 'err')]
      case 'achievements':
      case 'trophies':
        emit(EVENTS.openAchievements)
        return [ln([['Trophy case: ', 'accent'], [`${achievementCount}/${achievementTotal} unlocked`, 'fg']])]
      case 'sudo':
        return [ln('Permission denied. Nice try, though. This incident will be reported to QA.', 'err')]
      case 'date':
        return [ln(new Date().toString())]
      case 'echo':
        return [ln(args.join(' ') || ' ')]
      case 'exit':
        return [ln("There's no exit, but you can always scroll down.", 'dim')]
      default:
        sfx.error()
        return [ln(`command not found: ${cmdRaw}. Type 'help' for a list.`, 'err')]
    }
  }

  // If someone starts typing while the boot animation is still printing, skip the rest of it
  const skipAnimation = () => {
    if (!busy) return
    timers.current.forEach(clearTimeout)
    timers.current = []
    setBusy(false)
  }

  const run = (raw) => {
    skipAnimation()
    const input = raw.trim()
    if (input.toLowerCase() === 'clear') {
      setLines([])
      return
    }
    push([ln([['➜ ', 'ok'], ['~ ', 'accent'], [input, 'fg']])])
    if (input) {
      history.current = [input, ...history.current].slice(0, 50)
      push(execute(input))
      commandCount.current += 1
      if (commandCount.current >= 5) unlock('root')
    }
    historyIndex.current = -1
  }

  const handleKeyDown = (e) => {
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) sfx.key()
    if (e.key === 'Enter') {
      e.preventDefault()
      run(value)
      setValue('')
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const next = Math.min(historyIndex.current + 1, history.current.length - 1)
      if (next >= 0) {
        historyIndex.current = next
        setValue(history.current[next])
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const next = historyIndex.current - 1
      historyIndex.current = Math.max(next, -1)
      setValue(next >= 0 ? history.current[next] : '')
    } else if (e.key === 'Tab' && value.trim()) {
      // Only hijack Tab when there is something to complete, so keyboard navigation still works
      const match = COMPLETIONS.find((c) => c.startsWith(value.toLowerCase()) && c !== value.toLowerCase())
      if (match) {
        e.preventDefault()
        setValue(match)
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      setLines([])
    }
  }

  const focusInput = () => {
    if (window.getSelection()?.toString()) return // let people copy text
    inputRef.current?.focus({ preventScroll: true })
  }

  return (
    <div
      className={`glow-card flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b1013]/95 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.9)] backdrop-blur-md ${className}`}
    >
      <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-[#ff5f57]/70" />
        <span className="size-2.5 rounded-full bg-[#febc2e]/70" />
        <span className="size-2.5 rounded-full bg-[#28c840]/70" />
        <span className="ml-2 font-mono text-[11px] text-dim">carlo — zsh</span>
        <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/10 px-2 py-0.5 font-mono text-[10px] text-accent">
          <span className="size-1.5 animate-pulse rounded-full bg-accent" />
          interactive
        </span>
      </div>

      {/* Clicking anywhere in the body focuses the input (keyboard users tab to it directly) */}
      <div onClick={focusInput} className="flex-1 cursor-text px-4 pt-3.5 pb-3 font-mono text-[11.5px] leading-[1.75] sm:text-xs">
        <div ref={bodyRef} data-lenis-prevent role="log" aria-live="polite" aria-label="Terminal output" className={`scrollbar-none overflow-y-auto ${logClassName}`}>
          {lines.map((line) => (
            <div key={line.id} className="break-words whitespace-pre-wrap">
              {line.parts.map(([text, tone], i) => (
                <span key={i} className={toneClass[tone] ?? toneClass.out}>
                  {text}
                </span>
              ))}
            </div>
          ))}
        </div>

        <label className="-mx-2 mt-1 flex items-center gap-2 rounded-md px-2 py-0.5 ring-accent/50 has-[:focus-visible]:bg-white/[0.03] has-[:focus-visible]:ring-1">
          <span className="shrink-0 select-none">
            <span className="text-ok">➜</span> <span className="text-accent">~</span>
          </span>
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Type a terminal command, for example help"
            placeholder={busy ? '' : "type 'help'…"}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
            className="min-w-0 flex-1 bg-transparent text-[16px] text-fg caret-accent outline-none placeholder:text-dim/70 sm:text-xs"
          />
        </label>
      </div>

      <div className="scrollbar-none flex gap-1.5 overflow-x-auto border-t border-line px-3 py-2.5">
        {QUICK.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => run(cmd)}
            className="shrink-0 rounded-md border border-line bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-muted transition-colors hover:border-accent/40 hover:text-fg disabled:opacity-40"
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  )
}
