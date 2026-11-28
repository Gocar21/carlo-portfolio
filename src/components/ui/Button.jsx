const base =
  'group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium ' +
  'transition-[background-color,border-color,color,box-shadow,transform] duration-200 ' +
  'active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ' +
  'disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100 ' +
  'aria-disabled:cursor-not-allowed aria-disabled:opacity-40'

const variants = {
  primary:
    'bg-accent text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_10px_30px_-12px_rgb(77_141_255/0.7)] ' +
    'hover:bg-accent-hover hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_14px_36px_-10px_rgb(77_141_255/0.8)]',
  secondary:
    'border border-line bg-white/[0.03] text-fg hover:border-white/20 hover:bg-white/[0.07]',
  ghost: 'text-muted hover:bg-white/[0.05] hover:text-fg',
}

const sizes = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-[15px]',
}

export function buttonClasses({ variant = 'primary', size = 'md', className = '' } = {}) {
  return `${base} ${variants[variant]} ${sizes[size]} ${className}`
}

/** Renders an <a> when `href` is given, otherwise a <button>. */
export default function Button({ href, variant, size, className, children, ...rest }) {
  const classes = buttonClasses({ variant, size, className })
  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    )
  }
  return (
    <button type="button" className={classes} {...rest}>
      {children}
    </button>
  )
}
