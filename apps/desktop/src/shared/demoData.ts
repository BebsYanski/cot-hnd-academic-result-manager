import type { AppState, Course, CourseCategory, Department, MarkRow, SessionInfo, Student, WorkflowRecord } from './types'

/**
 * Fictional demonstration data only. Names, matricules, e-mails and marks are
 * invented for the prototype; structure follows the College of Technology HND
 * workbooks (CA / 30, Exam / 70, 8-point letter grade scale, weighted GPA).
 */
export const STORAGE_KEY = 'srm:v1'
export const DEMO_ACTOR = 'You (Academic Administrator)'
export const INSTITUTION = 'University of Buea — College of Technology'

export const DEPARTMENTS: Department[] = [
  { code: 'AMS', name: 'Automotive Maintenance and Services', shortName: 'Automotive', head: 'Dr. E. Nkwenti', levels: ['200', '300', '400'], programme: 'HND Automotive Maintenance and Services' },
  { code: 'BOW', name: 'Building and Works', shortName: 'Building', head: 'Dr. F. Ashu', levels: ['200', '300', '400'], programme: 'HND Building and Works' },
  { code: 'CSN', name: 'Computer Science and Network', shortName: 'Computer Science', head: 'Dr. M. Tabe', levels: ['200', '300', '400'], programme: 'HND Computer Science and Network' },
  { code: 'EPS', name: 'Electrical Power Systems', shortName: 'Power Systems', head: 'Prof. A. Fomba', levels: ['200', '300', '400'], programme: 'HND Electrical Power Systems' },
  { code: 'FSD', name: 'Fashion and Style Design', shortName: 'Fashion Design', head: 'Mrs. C. Eyong', levels: ['200', '300'], programme: 'HND Fashion and Style Design' },
  { code: 'SWE', name: 'Software Engineering', shortName: 'Software Eng.', head: 'Dr. P. Njie', levels: ['200', '300', '400'], programme: 'HND Software Engineering' },
  { code: 'TEL', name: 'Telecommunications', shortName: 'Telecoms', head: 'Dr. L. Mbah', levels: ['200', '300', '400'], programme: 'HND Telecommunications' },
]

export const COURSE_CATEGORIES: CourseCategory[] = ['Fundamental', 'Professional', 'Transversal']

export const COURSES: Course[] = [
  { code: 'CSN 301', title: 'Computer Networks I', credits: 4, category: 'Professional', dept: 'CSN', level: '300', semester: 'First', instructor: 'Dr. M. Tabe', caMax: 30, examMax: 70 },
  { code: 'CSN 303', title: 'Database Systems', credits: 4, category: 'Professional', dept: 'CSN', level: '300', semester: 'First', instructor: 'Mr. K. Ebai', caMax: 30, examMax: 70 },
  { code: 'CSN 305', title: 'Operating Systems', credits: 3, category: 'Professional', dept: 'CSN', level: '300', semester: 'First', instructor: 'Dr. R. Ngwa', caMax: 30, examMax: 70 },
  { code: 'CSN 307', title: 'Network Security Fundamentals', credits: 3, category: 'Professional', dept: 'CSN', level: '300', semester: 'First', instructor: 'Mrs. S. Ndi', caMax: 30, examMax: 70 },
  { code: 'CSN 309', title: 'Web Technologies', credits: 3, category: 'Fundamental', dept: 'CSN', level: '300', semester: 'First', instructor: 'Mr. T. Ayuk', caMax: 30, examMax: 70 },
  { code: 'GEN 301', title: 'Entrepreneurship and Enterprise Creation', credits: 2, category: 'Transversal', dept: 'CSN', level: '300', semester: 'First', instructor: 'Mrs. B. Fon', caMax: 30, examMax: 70 },
  { code: 'EPS 301', title: 'Power System Analysis', credits: 4, category: 'Professional', dept: 'EPS', level: '300', semester: 'First', instructor: 'Prof. A. Fomba', caMax: 30, examMax: 70 },
  { code: 'SWE 305', title: 'Software Testing', credits: 3, category: 'Professional', dept: 'SWE', level: '300', semester: 'First', instructor: 'Dr. P. Njie', caMax: 30, examMax: 70 },
]

const BASE_NAMES: [number, string, number | null, number | null][] = [
  [1, 'Achu Brenda Mbi', 24, 51],
  [2, 'Agbor Kelvin Tanyi', 18, 39],
  [3, 'Akwa Desmond Neba', 27, 58],
  [4, 'Bate Lorraine Enow', 21, null],
  [5, 'Che Godwill Fru', 15, 22],
  [6, 'Dinga Rita Shu', 29, 62],
  [7, 'Ebai Marcel Arrey', 20, 44],
  [8, 'Ebob Gwendoline Ako', 34, 47],
  [9, 'Egbe Joseph Takang', 23, 49],
  [10, 'Enow Blessing Ayuk', null, null],
  [11, 'Fombe Collins Nde', 26, 55],
  [12, 'Fru Anita Bih', 19, 33],
  [13, 'Kang Leonel Mukete', 22, 46],
  [14, 'Lum Vanessa Ngwa', 28, 60],
  [15, 'Mbeng Arnold Tita', 17, null],
  [16, 'Mokom Ruth Nsoh', 25, 52],
  [17, 'Nchang Boris Fon', 12, 25],
  [18, 'Ndip Stella Ojong', 27, 57],
  [19, 'Ngole Franck Ewane', null, 41],
  [20, 'Nkeng Mercy Atem', 24, 53],
  [21, 'Njoh Divine Etta', 21, 48],
  [22, 'Ojong Prisca Ndep', 26, null],
  [23, 'Sama Herman Tebo', 20, 37],
  [24, 'Tanyi Esther Bessem', 28, 59],
]

const GENERATED_NAMES = [
  'Tata Ernest Akwo', 'Tebo Marie-Claire Eno', 'Tiku Gilbert Ndze', 'Wirba Joyce Kfuban', 'Yong Patrick Lukong',
  'Zama Flora Ngeh', 'Abang Rene Ekpo', 'Ambe Cynthia Tifuh', 'Asong Valery Ebot', 'Awah Nadine Mofor',
  'Bih Cletus Ndi', 'Bisong Ange Etah', 'Djeumo Paul Fokou', 'Ebanja Ruth Mesumbe', 'Elad Kingsley Mua',
  'Etta Linda Ayamba', 'Forchu Brice Tem', 'Kum Elvira Nyamsi', 'Lekunze Albert Nji', 'Mafany Hilda Ewule',
  'Mua Clovis Fonge', 'Neba Joan Akoni', 'Nfor Samuel Bame', 'Nkwain Yvette Bong',
]

export type RosterEntry = { sn: number; studentNumber: string; name: string }

/** The CSN Level 300 cohort: 48 fictional students. */
export const ROSTER: RosterEntry[] = [
  ...BASE_NAMES.map(([sn, name]) => ({ sn, studentNumber: `CT22A${String(100 + sn).padStart(4, '0')}`, name })),
  ...GENERATED_NAMES.map((name, i) => ({ sn: 25 + i, studentNumber: `CT22A${String(140 + i * 2).padStart(4, '0')}`, name })),
]

const ROSTER_BY_SN = new Map(ROSTER.map((r) => [r.sn, r]))

/** CSN 301 marksheet. 6 rows incomplete, 1 out-of-range mark (deliberate, to exercise validation). */
export const CSN_301_MARKSHEET: MarkRow[] = ROSTER.map((r) => {
  const base = BASE_NAMES.find(([sn]) => sn === r.sn)
  if (base) return { sn: r.sn, studentNumber: r.studentNumber, name: r.name, ca: base[2], exam: base[3] }
  const i = r.sn - 25
  return { sn: r.sn, studentNumber: r.studentNumber, name: r.name, ca: 14 + ((i * 7) % 16), exam: 28 + ((i * 11) % 40) }
})

function generatedMarksheet(seed: number, count: number, overrides: { sn: number; ca?: number | null; exam?: number | null }[] = []): MarkRow[] {
  return ROSTER.slice(0, count).map((r, i) => {
    const override = overrides.find((o) => o.sn === r.sn)
    const ca = override && 'ca' in override ? override.ca ?? null : 12 + ((i * 7 + seed * 5) % 18)
    const exam = override && 'exam' in override ? override.exam ?? null : 20 + ((i * 13 + seed * 11) % 49)
    return { sn: r.sn, studentNumber: r.studentNumber, name: r.name, ca, exam }
  })
}

function emptyMarksheet(count: number): MarkRow[] {
  return ROSTER.slice(0, count).map((r) => ({ sn: r.sn, studentNumber: r.studentNumber, name: r.name, ca: null, exam: null }))
}

export const MARKSHEETS: Record<string, MarkRow[]> = {
  'CSN 301': CSN_301_MARKSHEET,
  'CSN 303': generatedMarksheet(2, 48),
  'CSN 305': generatedMarksheet(3, 48),
  'CSN 307': generatedMarksheet(4, 48, [
    { sn: 4, exam: null },
    { sn: 8, ca: 34 },
    { sn: 11, exam: null },
    { sn: 17, ca: null },
    { sn: 23, exam: null },
  ]),
  'CSN 309': emptyMarksheet(24),
  'GEN 301': generatedMarksheet(6, 48),
  'EPS 301': generatedMarksheet(7, 34),
  'SWE 305': generatedMarksheet(8, 39).map((r, i) => (i < 20 ? r : { ...r, ca: null, exam: null })),
}

export const WORKFLOW: Record<string, WorkflowRecord> = {
  'CSN 303': {
    submitted: true,
    approved: false,
    published: false,
    stamps: { submitted: { by: DEMO_ACTOR, at: '2026-02-10T09:14:00.000Z' } },
  },
  'CSN 305': {
    submitted: true,
    approved: true,
    published: true,
    stamps: {
      submitted: { by: DEMO_ACTOR, at: '2026-02-06T08:05:00.000Z' },
      approved: { by: 'Dr. M. Tabe (Head of Department, CSN)', at: '2026-02-06T15:20:00.000Z' },
      published: { by: DEMO_ACTOR, at: '2026-02-07T10:02:00.000Z' },
    },
  },
  'GEN 301': {
    submitted: true,
    approved: true,
    published: true,
    stamps: {
      submitted: { by: DEMO_ACTOR, at: '2026-02-04T11:30:00.000Z' },
      approved: { by: 'Dr. M. Tabe (Head of Department, CSN)', at: '2026-02-05T09:45:00.000Z' },
      published: { by: DEMO_ACTOR, at: '2026-02-05T12:10:00.000Z' },
    },
  },
  'EPS 301': {
    submitted: true,
    approved: true,
    published: false,
    stamps: {
      submitted: { by: DEMO_ACTOR, at: '2026-02-09T13:40:00.000Z' },
      approved: { by: 'Prof. A. Fomba (Head of Department, EPS)', at: '2026-02-10T08:15:00.000Z' },
    },
  },
}

const FLAGGED_EXTRAS: Student[] = [
  { id: 'CT22A0109', name: 'Chia Precious Ndum', dept: 'EPS', level: '300', email: 'chia.precious@ubstudent.cm', status: 'Enrolled', flag: 'duplicate-number' },
  { id: 'CT22A0118', name: 'Mbah Ivan Tamfu', dept: 'TEL', level: '300', email: 'mbah.ivan@ubstudent.cm', status: 'Enrolled', flag: 'possible-duplicate' },
  { id: 'CT22A0181', name: 'Mbah Ivan Tamfu', dept: 'TEL', level: '300', status: 'Enrolled', flag: 'possible-duplicate' },
  { id: 'CT22A0116', name: 'Fon Emmanuel Njong', dept: 'EPS', level: '300', status: 'Suspended' },
  { id: 'CT23A0042', name: 'Ngum Sandrine Akem', dept: 'AMS', level: '200', email: 'ngum.sandrine@ubstudent.cm', status: 'Enrolled' },
  { id: 'CT21A0217', name: 'Tabi Rodrigue Ojong', dept: 'BOW', level: '400', email: 'tabi.rodrigue@ubstudent.cm', phone: '+237 6 82 64 15 07', status: 'Enrolled' },
]

function slugEmail(name: string): string {
  return `${name.toLowerCase().split(/\s+/).slice(0, 2).join('.')}@ubstudent.cm`
}

export const STUDENTS: Student[] = [
  ...ROSTER.map((r, i): Student => {
    const flagged = r.sn === 9 ? 'duplicate-number' : r.sn === 18 ? 'possible-duplicate' : undefined
    return {
      id: r.studentNumber,
      name: r.name,
      dept: 'CSN',
      level: '300',
      email: slugEmail(r.name),
      phone: i % 3 === 0 ? `+237 6 ${70 + (i % 20)} ${String(10 + i).padStart(2, '0')} ${String(30 + ((i * 7) % 60)).padStart(2, '0')}` : undefined,
      status: 'Enrolled',
      ...(flagged ? { flag: flagged } : {}),
    }
  }),
  ...FLAGGED_EXTRAS,
]

export const SESSIONS: SessionInfo[] = [
  { year: '2022/2023', semester: 'First Semester', status: 'Archived', students: 942, coursesOffered: 64, note: 'Archived. Imported from legacy workbooks.' },
  { year: '2023/2024', semester: 'First Semester', status: 'Archived', students: 1028, coursesOffered: 71, note: 'Archived. Imported from legacy workbooks.' },
  { year: '2024/2025', semester: 'Second Semester', status: 'Archived', students: 1186, coursesOffered: 78, note: 'Archived. Marks and transcripts locked.' },
  { year: '2025/2026', semester: 'First Semester', status: 'Active', students: 54, coursesOffered: 8, note: 'Current marking period. Results in progress.' },
  { year: '2025/2026', semester: 'Second Semester', status: 'Planning', students: 0, coursesOffered: 0, note: 'Opens after First Semester results are published.' },
]

export const RECENT_ACTIVITY_SEED = [
  { who: 'You', what: 'imported 34 students into EPS Level 300', at: '2026-02-10T11:02:00.000Z' },
  { who: 'Dr. M. Tabe', what: 'approved EPS 301 Power System Analysis', at: '2026-02-10T08:15:00.000Z' },
  { who: 'You', what: 'submitted CSN 303 Database Systems for review', at: '2026-02-10T09:14:00.000Z' },
  { who: 'You', what: 'saved marks for CSN 301 Computer Networks I', at: '2026-02-12T16:40:00.000Z' },
]

export function createInitialState(): AppState {
  return {
    schemaVersion: 1,
    sessions: SESSIONS.map((s) => ({ ...s })),
    activeSession: { year: '2025/2026', semester: 'First Semester' },
    departments: DEPARTMENTS.map((d) => ({ ...d, levels: [...d.levels] })),
    courses: COURSES.map((c) => ({ ...c })),
    students: STUDENTS.map((s) => ({ ...s })),
    marksheets: Object.fromEntries(Object.entries(MARKSHEETS).map(([k, v]) => [k, v.map((r) => ({ ...r }))])),
    workflow: Object.fromEntries(
      Object.entries(WORKFLOW).map(([k, v]) => [k, { ...v, stamps: { ...v.stamps } }]),
    ),
    activity: RECENT_ACTIVITY_SEED.map((a, i) => ({ ...a, id: `seed-${i}` })),
    settings: {
      autosave: true,
      backupFolder: 'D:\\UB_COT_Backups\\2025_2026',
      institution: INSTITUTION,
      currentUser: DEMO_ACTOR,
    },
  }
}

/** Basic shape check before accepting a backup file or persisted state. */
export function isAppState(value: unknown): value is AppState {
  if (!value || typeof value !== 'object') return false
  const v = value as Partial<AppState>
  return (
    v.schemaVersion === 1 &&
    Array.isArray(v.courses) &&
    Array.isArray(v.students) &&
    Array.isArray(v.sessions) &&
    Array.isArray(v.departments) &&
    Array.isArray(v.activity) &&
    !!v.marksheets &&
    typeof v.marksheets === 'object' &&
    !!v.workflow &&
    typeof v.workflow === 'object' &&
    !!v.activeSession &&
    !!v.settings &&
    typeof v.settings === 'object'
  )
}

export { ROSTER_BY_SN }
