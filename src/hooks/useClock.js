import { useEffect, useMemo, useState } from 'react'

/** Live local time for a timezone, e.g. "10:42 PM". */
export function useClock(timeZone = 'Asia/Manila') {
  const format = useMemo(
    () => new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit' }),
    [timeZone],
  )
  const [time, setTime] = useState(() => format.format(new Date()))
  useEffect(() => {
    const id = setInterval(() => setTime(format.format(new Date())), 10000)
    return () => clearInterval(id)
  }, [format])
  return time
}
