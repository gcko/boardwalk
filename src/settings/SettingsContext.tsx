import { createContext, useContext, useMemo } from 'react'
import type { ReactNode } from 'react'
import { usePersistentState } from '../hooks/usePersistentState'

type Settings = {
  sound: boolean
  reduceMotion: boolean
  setSound: (on: boolean) => void
  setReduceMotion: (on: boolean) => void
}

const SettingsContext = createContext<Settings | null>(null)

const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean'
const isBooleanOrUndefined = (value: unknown): value is boolean | undefined =>
  value === undefined || typeof value === 'boolean'

// jsdom and some older browsers have no matchMedia.
function deviceWantsLessMotion() {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [sound, setSound] = usePersistentState('boardwalk.sound', true, isBoolean)
  // Stays undefined until the player picks, so the device setting decides until then.
  const [chosenMotion, setReduceMotion] = usePersistentState<boolean | undefined>(
    'boardwalk.reduceMotion',
    undefined,
    isBooleanOrUndefined,
  )
  const reduceMotion = chosenMotion ?? deviceWantsLessMotion()

  const value = useMemo(
    () => ({ sound, reduceMotion, setSound, setReduceMotion }),
    [sound, reduceMotion, setSound, setReduceMotion],
  )

  return <SettingsContext value={value}>{children}</SettingsContext>
}

export function useSettings() {
  const settings = useContext(SettingsContext)
  if (!settings) throw new Error('useSettings must be used inside <SettingsProvider>')
  return settings
}
