/** A surface with a soft glow that follows the pointer on hover, and a border that lights up nearby. */
export default function Spotlight({ as: Tag = 'div', className = '', children, ...rest }) {
  const handleMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`)
  }

  return (
    <Tag onPointerMove={handleMove} className={`spotlight glow-card ${className}`} {...rest}>
      {children}
    </Tag>
  )
}
