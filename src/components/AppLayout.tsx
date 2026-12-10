import { Outlet } from 'react-router'
import { SettingsProvider } from '../settings/SettingsContext'
import { SettingsMenu } from './SettingsMenu'

// Wraps every page so settings reach every game and the menu sits in one header.
export function AppLayout() {
  return (
    <SettingsProvider>
      <header>
        <SettingsMenu />
      </header>
      <Outlet />
    </SettingsProvider>
  )
}
