import React from 'react'
import { AppShell } from './shared/AppShell'
import { StoreProvider, useStore } from './shared/store'
import { Dashboard } from './screens/Dashboard'
import { AcademicSessions } from './screens/AcademicSessions'
import { Students } from './screens/Students'
import { Departments } from './screens/Departments'
import { Courses } from './screens/Courses'
import { MarkEntry } from './screens/MarkEntry'
import { ResultsReview } from './screens/ResultsReview'
import { Reports } from './screens/Reports'
import { ImportExport } from './screens/ImportExport'
import { Communication } from './screens/Communication'
import { SettingsBackup } from './screens/SettingsBackup'
import { Help } from './screens/Help'

function Router() {
  const { nav } = useStore()
  switch (nav) {
    case 'dashboard':
      return <Dashboard />
    case 'sessions':
      return <AcademicSessions />
    case 'students':
      return <Students />
    case 'departments':
      return <Departments />
    case 'courses':
      return <Courses />
    case 'mark-entry':
      return <MarkEntry />
    case 'results':
      return <ResultsReview />
    case 'reports':
      return <Reports />
    case 'import-export':
      return <ImportExport />
    case 'communication':
      return <Communication />
    case 'settings':
      return <SettingsBackup />
    case 'help':
      return <Help />
    default:
      return <Dashboard />
  }
}

export function App() {
  return (
    <StoreProvider>
      <AppShell>
        <Router />
      </AppShell>
    </StoreProvider>
  )
}
