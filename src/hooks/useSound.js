import { useSyncExternalStore } from 'react'
import { isSoundOn, subscribeSound } from '../lib/sound'

/** True when the visitor has turned sound effects on. */
export const useSoundOn = () => useSyncExternalStore(subscribeSound, isSoundOn, () => false)
