import { useCallback, useRef, useState } from 'react'
import type { SetStateAction } from 'react'

// Storage can be missing, blocked or full (private browsing, strict settings),
// so every access is wrapped and the hook keeps working in memory.
function readStored<T>(key: string, initial: T, isValid?: (value: unknown) => value is T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return initial
    const parsed: unknown = JSON.parse(raw)
    if (isValid && !isValid(parsed)) return initial
    return parsed as T
  } catch {
    return initial
  }
}

function writeStored(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Not saved, but the value still lives in memory for this visit.
  }
}

export function usePersistentState<T>(
  key: string,
  initial: T,
  isValid?: (value: unknown) => value is T,
) {
  const [value, setValue] = useState<T>(() => readStored(key, initial, isValid))
  // Only this setter changes the value, so the ref always holds the latest one.
  // Resolving here, outside React's updater, keeps the storage write out of
  // render, so it happens exactly once per change.
  const latest = useRef(value)

  // Only written when the player chooses, never on mount, so a missing key
  // still means "nothing chosen yet". The key is expected to stay the same.
  const setAndSave = useCallback(
    (next: SetStateAction<T>) => {
      const resolved = next instanceof Function ? next(latest.current) : next
      latest.current = resolved
      setValue(resolved)
      writeStored(key, resolved)
    },
    [key],
  )

  return [value, setAndSave] as const
}
