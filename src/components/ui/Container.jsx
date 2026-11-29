const widths = {
  default: 'max-w-6xl px-5 sm:px-8',
  // Edge-to-edge layouts (header, hero, featured work) with a generous gutter
  wide: 'max-w-[90rem] px-5 sm:px-8 lg:px-12',
}

export default function Container({ as: Tag = 'div', size = 'default', className = '', children, ...rest }) {
  return (
    <Tag className={`mx-auto w-full ${widths[size]} ${className}`} {...rest}>
      {children}
    </Tag>
  )
}
