/** Fictional demonstration data. Structure follows the College of Technology workbooks; no real student details. */

export const SESSION = { year: '2024/2025', semester: 'First Semester' }

export type Department = {
  code: string
  name: string
  levels: string[]
  students: number
  courses: number
  head: string
}

export const DEPARTMENTS: Department[] = [
  { code: 'AMS', name: 'Automotive Maintenance and Services', levels: ['200', '300', '400'], students: 64, courses: 18, head: 'Dr. E. Nkwenti' },
  { code: 'BOW', name: 'Building and Works', levels: ['200', '300', '400'], students: 52, courses: 16, head: 'Dr. F. Ashu' },
  { code: 'CSN', name: 'Computer Science and Network', levels: ['200', '300', '400'], students: 118, courses: 22, head: 'Dr. M. Tabe' },
  { code: 'EPS', name: 'Electrical Power Systems', levels: ['200', '300', '400'], students: 87, courses: 20, head: 'Prof. A. Fomba' },
  { code: 'FSD', name: 'Fashion and Style Design', levels: ['200', '300'], students: 31, courses: 12, head: 'Mrs. C. Eyong' },
  { code: 'SWE', name: 'Software Engineering', levels: ['200', '300', '400'], students: 96, courses: 21, head: 'Dr. P. Njie' },
  { code: 'TEL', name: 'Telecommunications', levels: ['200', '300', '400'], students: 58, courses: 17, head: 'Dr. L. Mbah' },
]

export type Course = {
  code: string
  title: string
  credits: number
  type: 'Core' | 'Elective' | 'General'
  dept: string
  level: string
  semester: 'First' | 'Second'
  instructor: string
  caMax: number
  examMax: number
  students: number
  entered: number
  status: EntryStatus
}

export type EntryStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Completed'
  | 'Needs Attention'
  | 'Submitted for Review'
  | 'Approved'

export const COURSES: Course[] = [
  { code: 'CSN 301', title: 'Computer Networks I', credits: 4, type: 'Core', dept: 'CSN', level: '300', semester: 'First', instructor: 'Dr. M. Tabe', caMax: 30, examMax: 70, students: 48, entered: 42, status: 'In Progress' },
  { code: 'CSN 303', title: 'Database Systems', credits: 4, type: 'Core', dept: 'CSN', level: '300', semester: 'First', instructor: 'Mr. K. Ebai', caMax: 30, examMax: 70, students: 48, entered: 48, status: 'Submitted for Review' },
  { code: 'CSN 305', title: 'Operating Systems', credits: 3, type: 'Core', dept: 'CSN', level: '300', semester: 'First', instructor: 'Dr. R. Ngwa', caMax: 30, examMax: 70, students: 48, entered: 48, status: 'Approved' },
  { code: 'CSN 307', title: 'Network Security Fundamentals', credits: 3, type: 'Core', dept: 'CSN', level: '300', semester: 'First', instructor: 'Mrs. S. Ndi', caMax: 30, examMax: 70, students: 48, entered: 45, status: 'Needs Attention' },
  { code: 'CSN 309', title: 'Web Technologies', credits: 3, type: 'Elective', dept: 'CSN', level: '300', semester: 'First', instructor: 'Mr. T. Ayuk', caMax: 30, examMax: 70, students: 31, entered: 0, status: 'Not Started' },
  { code: 'GEN 301', title: 'Entrepreneurship', credits: 2, type: 'General', dept: 'CSN', level: '300', semester: 'First', instructor: 'Mrs. B. Fon', caMax: 30, examMax: 70, students: 48, entered: 48, status: 'Completed' },
  { code: 'EPS 301', title: 'Power System Analysis', credits: 4, type: 'Core', dept: 'EPS', level: '300', semester: 'First', instructor: 'Prof. A. Fomba', caMax: 30, examMax: 70, students: 34, entered: 34, status: 'Approved' },
  { code: 'SWE 305', title: 'Software Testing', credits: 3, type: 'Core', dept: 'SWE', level: '300', semester: 'First', instructor: 'Dr. P. Njie', caMax: 30, examMax: 70, students: 39, entered: 20, status: 'In Progress' },
]

export type Student = {
  id: string
  name: string
  dept: string
  level: string
  email?: string
  phone?: string
  status: 'Enrolled' | 'Suspended' | 'Graduated' | 'Withdrawn'
  flag?: 'duplicate-number' | 'possible-duplicate'
}

export const STUDENTS: Student[] = [
  { id: 'CT22A0101', name: 'Achu Brenda Mbi', dept: 'CSN', level: '300', email: 'achu.brenda@ubstudent.cm', phone: '+237 6 77 41 20 18', status: 'Enrolled' },
  { id: 'CT22A0102', name: 'Agbor Kelvin Tanyi', dept: 'CSN', level: '300', email: 'agbor.kelvin@ubstudent.cm', status: 'Enrolled' },
  { id: 'CT22A0104', name: 'Akwa Desmond Neba', dept: 'CSN', level: '300', email: 'akwa.desmond@ubstudent.cm', phone: '+237 6 99 10 52 63', status: 'Enrolled' },
  { id: 'CT22A0107', name: 'Bate Lorraine Enow', dept: 'CSN', level: '300', phone: '+237 6 51 88 07 34', status: 'Enrolled' },
  { id: 'CT22A0109', name: 'Che Godwill Fru', dept: 'CSN', level: '300', email: 'che.godwill@ubstudent.cm', status: 'Enrolled', flag: 'duplicate-number' },
  { id: 'CT22A0109', name: 'Chia Precious Ndum', dept: 'EPS', level: '300', email: 'chia.precious@ubstudent.cm', status: 'Enrolled', flag: 'duplicate-number' },
  { id: 'CT22A0113', name: 'Ebot Clarisse Oben', dept: 'SWE', level: '300', email: 'ebot.clarisse@ubstudent.cm', phone: '+237 6 70 32 11 90', status: 'Enrolled' },
  { id: 'CT22A0116', name: 'Fon Emmanuel Njong', dept: 'EPS', level: '300', status: 'Suspended' },
  { id: 'CT22A0118', name: 'Mbah Ivan Tamfu', dept: 'TEL', level: '300', email: 'mbah.ivan@ubstudent.cm', status: 'Enrolled', flag: 'possible-duplicate' },
  { id: 'CT22A0181', name: 'Mbah Ivan Tamfu', dept: 'TEL', level: '300', status: 'Enrolled', flag: 'possible-duplicate' },
  { id: 'CT23A0042', name: 'Ngum Sandrine Akem', dept: 'AMS', level: '200', email: 'ngum.sandrine@ubstudent.cm', status: 'Enrolled' },
  { id: 'CT21A0217', name: 'Tabi Rodrigue Ojong', dept: 'BOW', level: '400', email: 'tabi.rodrigue@ubstudent.cm', phone: '+237 6 82 64 15 07', status: 'Enrolled' },
]

export type MarkRow = { sn: number; id: string; name: string; ca: number | null; exam: number | null }

/** CSN 301 marksheet. 6 of 48 rows incomplete, one out of range. */
export const MARKSHEET: MarkRow[] = [
  { sn: 1, id: 'CT22A0101', name: 'Achu Brenda Mbi', ca: 24, exam: 51 },
  { sn: 2, id: 'CT22A0102', name: 'Agbor Kelvin Tanyi', ca: 18, exam: 39 },
  { sn: 3, id: 'CT22A0104', name: 'Akwa Desmond Neba', ca: 27, exam: 58 },
  { sn: 4, id: 'CT22A0107', name: 'Bate Lorraine Enow', ca: 21, exam: null },
  { sn: 5, id: 'CT22A0109', name: 'Che Godwill Fru', ca: 15, exam: 22 },
  { sn: 6, id: 'CT22A0110', name: 'Dinga Rita Shu', ca: 29, exam: 62 },
  { sn: 7, id: 'CT22A0111', name: 'Ebai Marcel Arrey', ca: 20, exam: 44 },
  { sn: 8, id: 'CT22A0112', name: 'Ebob Gwendoline Ako', ca: 34, exam: 47 },
  { sn: 9, id: 'CT22A0114', name: 'Egbe Joseph Takang', ca: 23, exam: 49 },
  { sn: 10, id: 'CT22A0115', name: 'Enow Blessing Ayuk', ca: null, exam: null },
  { sn: 11, id: 'CT22A0117', name: 'Fombe Collins Nde', ca: 26, exam: 55 },
  { sn: 12, id: 'CT22A0119', name: 'Fru Anita Bih', ca: 19, exam: 33 },
  { sn: 13, id: 'CT22A0120', name: 'Kang Leonel Mukete', ca: 22, exam: 46 },
  { sn: 14, id: 'CT22A0122', name: 'Lum Vanessa Ngwa', ca: 28, exam: 60 },
  { sn: 15, id: 'CT22A0123', name: 'Mbeng Arnold Tita', ca: 17, exam: null },
  { sn: 16, id: 'CT22A0125', name: 'Mokom Ruth Nsoh', ca: 25, exam: 52 },
  { sn: 17, id: 'CT22A0126', name: 'Nchang Boris Fon', ca: 12, exam: 25 },
  { sn: 18, id: 'CT22A0128', name: 'Ndip Stella Ojong', ca: 27, exam: 57 },
  { sn: 19, id: 'CT22A0129', name: 'Ngole Franck Ewane', ca: null, exam: 41 },
  { sn: 20, id: 'CT22A0131', name: 'Nkeng Mercy Atem', ca: 24, exam: 53 },
  { sn: 21, id: 'CT22A0133', name: 'Njoh Divine Etta', ca: 21, exam: 48 },
  { sn: 22, id: 'CT22A0134', name: 'Ojong Prisca Ndep', ca: 26, exam: null },
  { sn: 23, id: 'CT22A0136', name: 'Sama Herman Tebo', ca: 20, exam: 37 },
  { sn: 24, id: 'CT22A0138', name: 'Tanyi Esther Bessem', ca: 28, exam: 59 },
  ...[
    'Tata Ernest Akwo', 'Tebo Marie-Claire Eno', 'Tiku Gilbert Ndze', 'Wirba Joyce Kfuban', 'Yong Patrick Lukong',
    'Zama Flora Ngeh', 'Abang Rene Ekpo', 'Ambe Cynthia Tifuh', 'Asong Valery Ebot', 'Awah Nadine Mofor',
    'Bih Cletus Ndi', 'Bisong Ange Etah', 'Djeumo Paul Fokou', 'Ebanja Ruth Mesumbe', 'Elad Kingsley Mua',
    'Etta Linda Ayamba', 'Forchu Brice Tem', 'Kum Elvira Nyamsi', 'Lekunze Albert Nji', 'Mafany Hilda Ewule',
    'Mua Clovis Fonge', 'Neba Joan Akoni', 'Nfor Samuel Bame', 'Nkwain Yvette Bong',
  ].map((name, i) => ({
    sn: 25 + i,
    id: `CT22A${String(140 + i * 2).padStart(4, '0')}`,
    name,
    ca: 14 + ((i * 7) % 16),
    exam: 28 + ((i * 11) % 40),
  })),
]

export const RECENT_ACTIVITY = [
  { who: 'You', what: 'saved marks for CSN 301 Computer Networks I', when: '2 minutes ago' },
  { who: 'You', what: 'submitted CSN 303 Database Systems for review', when: 'Today, 09:14' },
  { who: 'Dr. M. Tabe', what: 'approved CSN 305 Operating Systems', when: 'Yesterday, 16:40' },
  { who: 'You', what: 'imported 34 students into EPS Level 300', when: 'Mon 10 Feb, 11:02' },
]
