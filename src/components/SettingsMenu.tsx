import { useSettings } from '../settings/SettingsContext'

export function SettingsMenu() {
  const { sound, reduceMotion, setSound, setReduceMotion } = useSettings()

  return (
    <details>
      <summary>Settings</summary>
      <label>
        <input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} />
        Sound
      </label>
      <label>
        <input
          type="checkbox"
          checked={reduceMotion}
          onChange={(e) => setReduceMotion(e.target.checked)}
        />
        Less motion
      </label>
    </details>
  )
}
