/**
 * A project's screenshot, or an illustrated preview when there isn't one yet
 * (set `image` on a project in src/data/projects.js). They are drawn in
 * each project's `accent` color.
 */

const bar = 'rounded-full bg-white/10'

function PosCover() {
  return (
    <div className="absolute inset-0 flex gap-3 p-5 sm:p-6">
      <div className="flex w-9 flex-col items-center gap-2.5 rounded-lg border border-line bg-white/[0.03] py-3">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-1.5 w-4 rounded-full ${i === 0 ? 'bg-accent/70' : 'bg-white/10'}`} />
        ))}
      </div>
      <div className="grid flex-1 grid-cols-3 content-start gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className={`flex aspect-[5/4] flex-col justify-end rounded-lg border p-2 ${
              i === 1 ? 'border-accent/40 bg-accent/10' : 'border-line bg-white/[0.03]'
            }`}
          >
            <span className={`h-1 w-3/4 ${bar}`} />
            <span className="mt-1.5 h-1 w-1/3 rounded-full bg-accent/50" />
          </div>
        ))}
      </div>
      <div className="flex w-[28%] flex-col rounded-lg border border-line bg-white/[0.04] p-3">
        <span className={`mb-3 h-1.5 w-1/2 ${bar}`} />
        {[70, 55, 80].map((w) => (
          <div key={w} className="mb-2 flex justify-between gap-2">
            <span className={`h-1 ${bar}`} style={{ width: `${w - 25}%` }} />
            <span className={`h-1 w-1/5 ${bar}`} />
          </div>
        ))}
        <div className="mt-auto border-t border-dashed border-white/10 pt-2.5">
          <div className="flex justify-between">
            <span className="h-1.5 w-1/3 rounded-full bg-white/20" />
            <span className="h-1.5 w-1/4 rounded-full bg-accent/70" />
          </div>
          <span className="mt-3 block h-5 rounded-md bg-accent/70" />
        </div>
      </div>
    </div>
  )
}

function LibraryCover() {
  const books = [62, 80, 54, 70, 88, 60, 74, 50, 84, 66, 58, 78]
  return (
    <div className="absolute inset-0 grid place-items-center p-6">
      <div className="relative h-[86%] aspect-[9/16] rounded-[1.1rem] border border-white/15 bg-black/40 p-2">
        <div className="flex h-full flex-col justify-center gap-3 overflow-hidden rounded-xl bg-white/[0.02] px-2">
          {[0, 1].map((row) => (
            <div key={row} className="flex items-end gap-[3px] border-b border-white/15 pb-0.5">
              {books.slice(row * 6, row * 6 + 6).map((h, i) => (
                <span
                  key={i}
                  className={`flex-1 rounded-[2px] ${row === 1 && i === 2 ? 'bg-accent/70' : 'bg-white/[0.12]'}`}
                  style={{ height: `${h * 0.4}px` }}
                />
              ))}
            </div>
          ))}
        </div>
        {/* AR reticle */}
        <div className="absolute top-[54%] left-[34%] size-9 rounded-md border-2 border-accent/80 shadow-[0_0_20px_color-mix(in_srgb,var(--color-accent)_50%,transparent)]" />
      </div>
      <div className="absolute right-[8%] bottom-[18%] hidden rounded-md border border-line bg-ink/80 px-2.5 py-1.5 font-mono text-[10px] text-muted sm:block">
        <span className="text-accent">●</span> available · shelf B2
      </div>
    </div>
  )
}

function BacCover() {
  const rows = [
    { w: 100, label: 'Awarded', tone: 'text-ok bg-ok/10' },
    { w: 66, label: 'Bidding', tone: 'text-accent bg-accent/10' },
    { w: 40, label: 'Review', tone: 'text-amber-300 bg-amber-300/10' },
    { w: 15, label: 'Pending', tone: 'text-muted bg-white/5' },
  ]
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-2.5 p-5 sm:p-7">
      {rows.map((r) => (
        <div key={r.label} className="flex items-center gap-3 rounded-lg border border-line bg-white/[0.03] px-3 py-2.5">
          <span className="size-2 shrink-0 rounded-full bg-white/20" />
          <div className="flex-1">
            <span className={`block h-1.5 w-2/5 ${bar}`} />
            <span className="mt-2 block h-1 overflow-hidden rounded-full bg-white/[0.06]">
              <span className="block h-full rounded-full bg-accent/60" style={{ width: `${r.w}%` }} />
            </span>
          </div>
          <span className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${r.tone}`}>{r.label}</span>
        </div>
      ))}
    </div>
  )
}

function MarinCover() {
  return (
    <div className="absolute inset-0 flex flex-col justify-center p-5 sm:p-7">
      <span className="mb-1.5 h-2 w-1/3 rounded-full bg-white/20" />
      <span className={`mb-5 h-1.5 w-1/2 ${bar}`} />
      <div className="grid grid-cols-3 gap-2.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`rounded-lg border p-3 ${i === 1 ? 'border-accent/50 bg-accent/10' : 'border-line bg-white/[0.03]'}`}
          >
            <span className={`mb-3 block size-6 rounded-full ${i === 1 ? 'bg-accent/60' : 'bg-white/10'}`} />
            <span className={`block h-1.5 w-4/5 ${bar}`} />
            <span className={`mt-1.5 block h-1 w-1/2 ${bar}`} />
          </div>
        ))}
      </div>
      <span className="mt-4 ml-auto h-6 w-24 rounded-md bg-accent/70" />
    </div>
  )
}

const covers = { pos: PosCover, library: LibraryCover, bac: BacCover, marin: MarinCover }

export default function ProjectCover({ project, className = '' }) {
  const Cover = covers[project.cover] ?? MarinCover
  return (
    <div
      className={`relative aspect-[16/10] overflow-hidden bg-surface-2 ${className}`}
      style={{ '--color-accent': project.accent }}
    >
      {project.image ? (
        <img
          src={project.image}
          alt={`${project.title}: ${project.imageCaption ?? 'screenshot'}`}
          loading="lazy"
          decoding="async"
          className="size-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <>
          <div aria-hidden="true" className="bg-dots absolute inset-0 opacity-50" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,color-mix(in_srgb,var(--color-accent)_14%,transparent),transparent_65%)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          >
            <Cover />
          </div>
          <span className="sr-only">Illustrated preview of {project.title}</span>
        </>
      )}
    </div>
  )
}
