import React, { useState } from 'react'

import Dashboard from '../iP9HksCiyDPscG8KTGDKUC.screen'
import MarkEntry from '../mqa2JVkL8YBAxjN3v1zhAk.screen'
import ResultsReview from '../iLwpUiw5AhDFVP5TNMhwBw.screen'
import TranscriptPreview from '../ayBV2NeBd4xBXxMbHxRaNM.screen'
import ExcelImport from '../kLB5MUDrNEWPrWkkLdZWBy.screen'
import AcademicSessions from '../xAJBhcaudfEpsp8Rm5x68c.screen'
import Students from '../uDQx9Aj8CXmR7W8o2htF8M.screen'
import Departments from '../g4WTHpnAjoMYsbYC5Njng7.screen'
import Courses from '../bm3QNosR5UpsvJ1HavFZ2A.screen'
import Reports from '../eErkk9XJAmg2xJQq8gB3Gp.screen'
import Communication from '../jyzfzjJU4dhpaqPefAHqHu.screen'
import SettingsBackup from '../xrouZ529cxAWGFuFz1wdkZ.screen'
import HelpCentre from '../jvo4L6UZWte4q3ywpKk7Ez.screen'

import type { NavKey } from '../shared/arm/Shell'

/** The size every frame draws at, unless one exports its own. */
export const viewport = 'web'

const SCREENS: Record<NavKey, string> = {
  dashboard: 'iP9HksCiyDPscG8KTGDKUC',
  marks: 'mqa2JVkL8YBAxjN3v1zhAk',
  results: 'iLwpUiw5AhDFVP5TNMhwBw',
  transcript: 'ayBV2NeBd4xBXxMbHxRaNM',
  import: 'kLB5MUDrNEWPrWkkLdZWBy',
  sessions: 'xAJBhcaudfEpsp8Rm5x68c',
  students: 'uDQx9Aj8CXmR7W8o2htF8M',
  departments: 'g4WTHpnAjoMYsbYC5Njng7',
  courses: 'bm3QNosR5UpsvJ1HavFZ2A',
  reports: 'eErkk9XJAmg2xJQq8gB3Gp',
  communication: 'jyzfzjJU4dhpaqPefAHqHu',
  settings: 'xrouZ529cxAWGFuFz1wdkZ',
  help: 'jvo4L6UZWte4q3ywpKk7Ez',
}

export const folders = [
  { id: 'cycle', name: 'Results cycle', screens: ['iP9HksCiyDPscG8KTGDKUC', 'mqa2JVkL8YBAxjN3v1zhAk', 'iLwpUiw5AhDFVP5TNMhwBw', 'ayBV2NeBd4xBXxMbHxRaNM', 'kLB5MUDrNEWPrWkkLdZWBy'] },
  { id: 'records', name: 'Records', screens: ['xAJBhcaudfEpsp8Rm5x68c', 'uDQx9Aj8CXmR7W8o2htF8M', 'g4WTHpnAjoMYsbYC5Njng7', 'bm3QNosR5UpsvJ1HavFZ2A'] },
  { id: 'outputs', name: 'Reporting & sharing', screens: ['eErkk9XJAmg2xJQq8gB3Gp', 'jyzfzjJU4dhpaqPefAHqHu'] },
  { id: 'system', name: 'System', screens: ['xrouZ529cxAWGFuFz1wdkZ', 'jvo4L6UZWte4q3ywpKk7Ez'] },
]

export const args = {
  firstTimeUser: false,
}

export const argTypes = {
  firstTimeUser: { control: 'boolean' },
}

type Props = Partial<typeof args> & { start?: string }

export default function AcademicResultsManager(props: Props) {
  const { firstTimeUser, start } = { ...args, ...props }
  const [screen, setScreen] = useState(() => start ?? SCREENS.dashboard)
  const go = (k: NavKey) => setScreen(SCREENS[k])
  const nav = { onNavigate: go }

  switch (screen) {
    case SCREENS.marks:
      return <MarkEntry {...nav} />
    case SCREENS.results:
      return <ResultsReview {...nav} />
    case SCREENS.transcript:
      return <TranscriptPreview {...nav} />
    case SCREENS.import:
      return <ExcelImport {...nav} />
    case SCREENS.sessions:
      return <AcademicSessions {...nav} />
    case SCREENS.students:
      return <Students {...nav} />
    case SCREENS.departments:
      return <Departments {...nav} />
    case SCREENS.courses:
      return <Courses {...nav} />
    case SCREENS.reports:
      return <Reports {...nav} />
    case SCREENS.communication:
      return <Communication {...nav} />
    case SCREENS.settings:
      return <SettingsBackup {...nav} />
    case SCREENS.help:
      return <HelpCentre {...nav} />
    default:
      return <Dashboard {...nav} state={firstTimeUser ? 'first-time' : 'default'} />
  }
}
