const base =
  'group relative isolate inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full font-medium ' +
  'transition-[background-color,border-color,color,box-shadow,transform] duration-200 ' +
  'active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ' +
  'disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100 ' +
  'aria-disabled:cursor-not-allowed aria-disabled:opacity-40'

const variants = {
  primary:
    'bg-accent font-semibold text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_10px_30px_-12px_rgb(45_212_191/0.7)] ' +
    'hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_14px_40px_-10px_rgb(45_212_191/0.85)]',
  secondary: 'border border-white/12 bg-white/[0.02] text-fg hover:border-accent/50',
  ghost: 'text-muted hover:text-fg',
}

// Color of the circle that fills the button from the cursor's entry point
const fills = {
  primary: 'bg-white/35',
  secondary: 'bg-accent/[0.1]',
  ghost: 'bg-white/[0.06]',
}

const sizes = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-[15px]',
}

export function buttonClasses({ variant = 'primary', size = 'md', className = '' } = {}) {
  return `${base} ${variants[variant]} ${sizes[size]} ${className}`
}

// Remember where the pointer entered/left so the fill grows from (and shrinks toward) that point
function setFillOrigin(e) {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--fx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--fy', `${e.clientY - r.top}px`)
}

/**
 * Renders an <a> when `href` is given, otherwise a <button>.
 * Hover: a fill grows from the cursor and the label rolls up to a fresh copy.
 */
export default function Button({ href, variant = 'primary', size, className, children, ...rest }) {
  const classes = buttonClasses({ variant, size, className })
  const content = (
    <>
      <span aria-hidden="true" className={`btn-fill ${fills[variant]}`} />
      <span className="roll">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
    </>
  )

  if (href) {
    return (
      <a href={href} className={classes} onPointerEnter={setFillOrigin} onPointerLeave={setFillOrigin} {...rest}>
        {content}
      </a>
    )
  }
  return (
    <button type="button" className={classes} onPointerEnter={setFillOrigin} onPointerLeave={setFillOrigin} {...rest}>
      {content}
    </button>
  )
}
