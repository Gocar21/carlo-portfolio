import { useEffect, useRef } from 'react'

/** Subscribes to a window event; the handler can change without re-subscribing. */
export function useWindowEvent(name, handler) {
  const handlerRef = useRef(handler)
  useEffect(() => {
    handlerRef.current = handler
  })
  useEffect(() => {
    const listener = (event) => handlerRef.current(event)
    window.addEventListener(name, listener)
    return () => window.removeEventListener(name, listener)
  }, [name])
}
