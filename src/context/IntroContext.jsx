import { createContext, useCallback, useContext, useMemo, useState } from 'react'

/** Tracks whether the intro (preloader) has finished, so the hero can animate in after it. */
const IntroContext = createContext({ done: true, finish: () => {} })

export function IntroProvider({ children }) {
  const [done, setDone] = useState(false)
  const finish = useCallback(() => setDone(true), [])
  const value = useMemo(() => ({ done, finish }), [done, finish])
  return <IntroContext.Provider value={value}>{children}</IntroContext.Provider>
}

export const useIntro = () => useContext(IntroContext)
