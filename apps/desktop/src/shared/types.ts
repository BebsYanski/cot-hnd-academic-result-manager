export type NavKey =
  | 'dashboard'
  | 'sessions'
  | 'students'
  | 'departments'
  | 'courses'
  | 'mark-entry'
  | 'results'
  | 'reports'
  | 'import-export'
  | 'communication'
  | 'settings'
  | 'help'

export type Level = '200' | '300' | '400'
export type SemesterName = 'First Semester' | 'Second Semester'
export type CourseSemester = 'First' | 'Second'

export type EntryStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Completed'
  | 'Needs Attention'
  | 'Submitted for Review'
  | 'Approved'

export type CourseCategory = 'Fundamental' | 'Professional' | 'Transversal'

export type Department = {
  code: string
  name: string
  shortName: string
  head: string
  levels: Level[]
  programme: string
}

export type Course = {
  code: string
  title: string
  credits: number
  category: CourseCategory
  dept: string
  level: Level
  semester: CourseSemester
  instructor: string
  caMax: number
  examMax: number
}

export type StudentStatus = 'Enrolled' | 'Suspended' | 'Graduated' | 'Withdrawn'

export type Student = {
  id: string
  name: string
  dept: string
  level: Level
  email?: string
  phone?: string
  status: StudentStatus
  /** Flags imported from the legacy data-quality audit; shown, never auto-merged. */
  flag?: 'duplicate-number' | 'possible-duplicate'
}

/** One student row in a course marksheet. Blank marks are `null`, never 0. */
export type MarkRow = {
  sn: number
  studentNumber: string
  name: string
  ca: number | null
  exam: number | null
}

export type StampKind = 'submitted' | 'approved' | 'published'
export type WorkflowStamp = { by: string; at: string }

export type WorkflowRecord = {
  submitted: boolean
  approved: boolean
  published: boolean
  stamps: Partial<Record<StampKind, WorkflowStamp>>
}

export type ActivityEntry = {
  id: string
  who: string
  what: string
  at: string
}

export type SessionInfo = {
  year: string
  semester: SemesterName
  status: 'Archived' | 'Active' | 'Planning'
  students: number
  coursesOffered: number
  note: string
}

export type AppSettings = {
  autosave: boolean
  backupFolder: string
  institution: string
  currentUser: string
}

export type AppState = {
  schemaVersion: 1
  sessions: SessionInfo[]
  activeSession: { year: string; semester: SemesterName }
  departments: Department[]
  courses: Course[]
  students: Student[]
  marksheets: Record<string, MarkRow[]>
  workflow: Record<string, WorkflowRecord>
  activity: ActivityEntry[]
  settings: AppSettings
}

export type RouteParams = {
  courseCode?: string
  studentId?: string
  step?: number
}

export type ToastTone = 'info' | 'success' | 'warning' | 'danger'
export type Toast = { id: number; tone: ToastTone; title: string; body?: string }
