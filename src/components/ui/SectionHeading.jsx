import Reveal from './Reveal'

/** Consistent section header: "// 01 — label", a title and an optional intro. */
export default function SectionHeading({ id, index, label, title, description, className = '' }) {
  return (
    <Reveal className={`mb-12 max-w-2xl md:mb-16 ${className}`}>
      <p className="mb-4 font-mono text-xs tracking-wide text-accent">
        <span className="text-dim">{`// ${index}`}</span> <span aria-hidden="true">—</span> {label}
      </p>
      <h2
        id={id}
        className="font-display text-3xl font-semibold tracking-tight text-balance text-fg sm:text-4xl md:text-[2.75rem] md:leading-[1.1]"
      >
        {title}
      </h2>
      {description && (
        <p className="mt-5 text-base leading-relaxed text-pretty text-muted sm:text-lg">{description}</p>
      )}
    </Reveal>
  )
}
