import React, { useEffect, useState } from 'react'

import Dashboard from '../kiZhdKdHHfHJscEKT5buuc.screen'
import MarkEntry from '../dfFxSV38pfuFdu4EYVFi77.screen'
import ResultsReview from '../esFCGam7VoeVmdkibgm1qS.screen'
import TranscriptPreview from '../gTFpvRNonuCBs5Te8KXXpC.screen'
import ExcelImport from '../p5THKnj9x5e14qjZ5dh223.screen'
import Reports from '../odKArWArWNdDQgkpWnGzHn.screen'
import AcademicSessions from '../jLkKiH3MhiwuYgpd4sd8DJ.screen'
import Students from '../gRkpQEPNVUkFa2o7jvec9E.screen'
import Departments from '../qabKhJH2GJwTR4tBCgNhTx.screen'
import Courses from '../v2icp2n7rKY2GDjY1oscfD.screen'
import Communication from '../rYZ77xZUzeCZioKkZ5s8ye.screen'
import SettingsBackup from '../cqGf9j3HhgyUW32V53E24n.screen'
import HelpOnboarding from '../k5txRkxt1bMEXGQmzaKzc8.screen'
import type { NavKey } from '../shared/arm/AppShell'

/** The size every frame draws at, unless one exports its own. */
export const viewport = 'web'

const IDS = {
  dashboard: 'kiZhdKdHHfHJscEKT5buuc',
  marks: 'dfFxSV38pfuFdu4EYVFi77',
  results: 'esFCGam7VoeVmdkibgm1qS',
  transcript: 'gTFpvRNonuCBs5Te8KXXpC',
  import: 'p5THKnj9x5e14qjZ5dh223',
  reports: 'odKArWArWNdDQgkpWnGzHn',
  sessions: 'jLkKiH3MhiwuYgpd4sd8DJ',
  students: 'gRkpQEPNVUkFa2o7jvec9E',
  departments: 'qabKhJH2GJwTR4tBCgNhTx',
  courses: 'v2icp2n7rKY2GDjY1oscfD',
  communication: 'rYZ77xZUzeCZioKkZ5s8ye',
  settings: 'cqGf9j3HhgyUW32V53E24n',
  help: 'k5txRkxt1bMEXGQmzaKzc8',
} as const

export const folders = [
  { id: 'results-work', name: 'Results work', screens: [IDS.dashboard, IDS.marks, IDS.results, IDS.transcript, IDS.reports] },
  { id: 'records', name: 'Academic records', screens: [IDS.sessions, IDS.students, IDS.departments, IDS.courses] },
  { id: 'tools', name: 'Tools', screens: [IDS.import, IDS.communication, IDS.settings, IDS.help] },
]

export const args = {
  firstVisit: false,
}

export const argTypes = {
  firstVisit: { control: 'boolean' },
}

type Props = Partial<typeof args> & { start?: string }

export default function AcademicResultsManager(props: Props) {
  const { firstVisit, start } = { ...args, ...props }
  const [screen, setScreen] = useState<string>(() => start ?? (firstVisit ? IDS.help : IDS.dashboard))

  useEffect(() => {
    if (start) setScreen(start)
  }, [start])

  const go = (key: NavKey | 'transcript') => setScreen(IDS[key])
  const nav = { onNavigate: (k: NavKey) => go(k) }

  switch (screen) {
    case IDS.marks:
      return <MarkEntry {...nav} />
    case IDS.results:
      return <ResultsReview {...nav} onOpenTranscript={() => go('transcript')} />
    case IDS.transcript:
      return <TranscriptPreview {...nav} onBack={() => go('results')} />
    case IDS.import:
      return <ExcelImport {...nav} />
    case IDS.reports:
      return <Reports {...nav} />
    case IDS.sessions:
      return <AcademicSessions {...nav} />
    case IDS.students:
      return <Students {...nav} />
    case IDS.departments:
      return <Departments {...nav} />
    case IDS.courses:
      return <Courses {...nav} />
    case IDS.communication:
      return <Communication {...nav} />
    case IDS.settings:
      return <SettingsBackup {...nav} />
    case IDS.help:
      return <HelpOnboarding {...nav} state={firstVisit ? 'welcome' : 'help-centre'} onFinish={() => go('dashboard')} />
    default:
      return <Dashboard {...nav} />
  }
}
