/* Fictional demonstration data modelled on the College of Technology structure.
   No real student information is used. */

export const SESSIONS = [
  { year: '2024/2025', semester: 'First Semester', status: 'Active', students: 612, courses: 94, departments: 7, marksheets: '61 of 94', results: 'In progress', opened: '2 Oct 2024' },
  { year: '2023/2024', semester: 'Second Semester', status: 'Closed', students: 587, courses: 91, departments: 7, marksheets: '91 of 91', results: 'Published', opened: '4 Mar 2024' },
  { year: '2023/2024', semester: 'First Semester', status: 'Closed', students: 590, courses: 90, departments: 7, marksheets: '90 of 90', results: 'Published', opened: '2 Oct 2023' },
  { year: '2022/2023', semester: 'Second Semester', status: 'Archived', students: 541, courses: 86, departments: 6, marksheets: '86 of 86', results: 'Published', opened: '6 Mar 2023' },
  { year: '2022/2023', semester: 'First Semester', status: 'Archived', students: 548, courses: 85, departments: 6, marksheets: '85 of 85', results: 'Published', opened: '3 Oct 2022' },
]

export const DEPARTMENTS = [
  { code: 'AMS', name: 'Automotive Maintenance and Services', head: 'Dr. N. Ekane', levels: [200, 300, 400], students: 84, courses: 13, complete: 11 },
  { code: 'BOW', name: '', head: 'Dr. P. Ayuk', levels: [200, 300], students: 52, courses: 10, complete: 10 },
  { code: 'CSN', name: 'Computer Science and Network', head: 'Dr. F. Tabi', levels: [200, 300, 400], students: 128, courses: 16, complete: 9 },
  { code: 'EPS', name: 'Electrical Power Systems', head: 'Prof. M. Njoh', levels: [200, 300, 400], students: 116, courses: 15, complete: 12 },
  { code: 'FSD', name: '', head: 'Dr. L. Mbah', levels: [200, 300], students: 47, courses: 9, complete: 4 },
  { code: 'SWE', name: 'Software Engineering', head: 'Dr. C. Fon', levels: [200, 300, 400], students: 109, courses: 16, complete: 8 },
  { code: 'TEL', name: 'Telecommunications', head: 'Dr. A. Besong', levels: [200, 300, 400], students: 76, courses: 15, complete: 7 },
]

export const COURSES = [
  { code: 'CSN201', title: 'Data Structures and Algorithms', credits: 4, type: 'Core', dept: 'CSN', level: 200, sem: 'First', instructor: 'Dr. F. Tabi', ca: 30, exam: 70, status: 'In Progress', done: 13, total: 18 },
  { code: 'CSN203', title: 'Computer Networks I', credits: 4, type: 'Core', dept: 'CSN', level: 200, sem: 'First', instructor: 'Mr. E. Nkwain', ca: 30, exam: 70, status: 'Completed', done: 48, total: 48 },
  { code: 'CSN205', title: 'Digital Logic Design', credits: 3, type: 'Core', dept: 'CSN', level: 200, sem: 'First', instructor: 'Dr. R. Tanyi', ca: 30, exam: 70, status: 'Needs Attention', done: 44, total: 48 },
  { code: 'CSN207', title: 'Database Systems', credits: 3, type: 'Core', dept: 'CSN', level: 200, sem: 'First', instructor: 'Mrs. G. Asong', ca: 30, exam: 70, status: 'Submitted for Review', done: 48, total: 48 },
  { code: 'MAT201', title: 'Engineering Mathematics III', credits: 3, type: 'Required', dept: 'CSN', level: 200, sem: 'First', instructor: 'Dr. B. Ndi', ca: 30, exam: 70, status: 'Approved', done: 48, total: 48 },
  { code: 'CSN209', title: 'Operating Systems Fundamentals', credits: 3, type: 'Core', dept: 'CSN', level: 200, sem: 'First', instructor: 'Mr. K. Agbor', ca: 30, exam: 70, status: 'Not Started', done: 0, total: 48 },
  { code: 'GEN201', title: 'Technical Report Writing', credits: 2, type: 'General', dept: 'CSN', level: 200, sem: 'First', instructor: 'Mrs. J. Ewane', ca: 40, exam: 60, status: 'Completed', done: 48, total: 48 },
  { code: 'EPS201', title: 'Circuit Theory II', credits: 4, type: 'Core', dept: 'EPS', level: 200, sem: 'First', instructor: 'Prof. M. Njoh', ca: 30, exam: 70, status: 'Approved', done: 41, total: 41 },
  { code: 'AMS301', title: 'Engine Diagnostics and Repair', credits: 4, type: 'Core', dept: 'AMS', level: 300, sem: 'First', instructor: 'Dr. N. Ekane', ca: 30, exam: 70, status: 'In Progress', done: 19, total: 27 },
  { code: 'SWE305', title: 'Software Testing and Quality', credits: 3, type: 'Core', dept: 'SWE', level: 300, sem: 'First', instructor: 'Dr. C. Fon', ca: 30, exam: 70, status: 'Completed', done: 36, total: 36 },
  { code: 'TEL303', title: 'Antennas and Propagation', credits: 3, type: 'Core', dept: 'TEL', level: 300, sem: 'First', instructor: 'Dr. A. Besong', ca: 30, exam: 70, status: 'Needs Attention', done: 22, total: 25 },
]

export type MarkRow = { id: string; name: string; ca: number | null; exam: number | null }

/** Students registered for CSN201 — fictional names and numbers */
export const CSN201_MARKS: MarkRow[] = [
  { id: 'CT23A0104', name: 'Abang Clarisse Mbi', ca: 24, exam: 51 },
  { id: 'CT23A0107', name: 'Achu Brandon Ngwa', ca: 19, exam: 38 },
  { id: 'CT23A0112', name: 'Akwo Desmond Tita', ca: 27, exam: 60 },
  { id: 'CT23A0118', name: 'Bate Lorraine Enow', ca: 22, exam: null },
  { id: 'CT23A0121', name: 'Che Valentine Fru', ca: 15, exam: 29 },
  { id: 'CT23A0126', name: 'Ebai Mirabel Ako', ca: 26, exam: 55 },
  { id: 'CT23A0130', name: 'Fombang Ivan Neba', ca: 21, exam: 47 },
  { id: 'CT23A0133', name: 'Kum Patience Ndum', ca: 34, exam: 49 },
  { id: 'CT23A0139', name: 'Lyonga Samuel Esua', ca: null, exam: null },
  { id: 'CT23A0142', name: 'Mbah Gilbert Tanjong', ca: 18, exam: 42 },
  { id: 'CT23A0147', name: 'Ndam Rosine Fokwa', ca: 28, exam: 63 },
  { id: 'CT23A0151', name: 'Nfor Emmanuel Wirba', ca: 20, exam: null },
  { id: 'CT23A0156', name: 'Ojong Bertha Agbor', ca: 25, exam: 52 },
  { id: 'CT23A0160', name: 'Tabe Kelvin Ashu', ca: 23, exam: 44 },
  { id: 'CT23A0163', name: 'Tangwa Precious Bih', ca: null, exam: 58 },
  { id: 'CT23A0168', name: 'Wanki Collins Shu', ca: 17, exam: 36 },
  { id: 'CT23A0171', name: 'Yuh Gladys Nsom', ca: 29, exam: 64 },
  { id: 'CT23A0175', name: 'Zama Franklin Toh', ca: 21, exam: 48 },
]

export const STUDENTS = [
  { id: 'CT23A0104', name: 'Abang Clarisse Mbi', dept: 'CSN', level: 200, session: '2024/2025', phone: '+237 6 77 41 20 18', email: 'c.abang@students.ubuea.cm', status: 'Enrolled' },
  { id: 'CT23A0107', name: 'Achu Brandon Ngwa', dept: 'CSN', level: 200, session: '2024/2025', phone: '+237 6 70 12 88 03', email: 'b.achu@students.ubuea.cm', status: 'Enrolled' },
  { id: 'CT22A0311', name: 'Agbor Nadine Eyong', dept: 'EPS', level: 300, session: '2024/2025', phone: '+237 6 52 90 14 77', email: '', status: 'Enrolled' },
  { id: 'CT23A0112', name: 'Akwo Desmond Tita', dept: 'CSN', level: 200, session: '2024/2025', phone: '+237 6 81 33 07 92', email: 'd.akwo@students.ubuea.cm', status: 'Enrolled' },
  { id: 'CT21A0058', name: 'Asong Peter Ndifor', dept: 'AMS', level: 400, session: '2024/2025', phone: '', email: 'p.asong@students.ubuea.cm', status: 'Deferred' },
  { id: 'CT23A0118', name: 'Bate Lorraine Enow', dept: 'CSN', level: 200, session: '2024/2025', phone: '+237 6 99 05 61 40', email: 'l.bate@students.ubuea.cm', status: 'Enrolled' },
  { id: 'CT22A0420', name: 'Besong Ruth Arrey', dept: 'SWE', level: 300, session: '2024/2025', phone: '+237 6 74 18 22 65', email: 'r.besong@students.ubuea.cm', status: 'Enrolled' },
  { id: 'CT23A0121', name: 'Che Valentine Fru', dept: 'CSN', level: 200, session: '2024/2025', phone: '+237 6 50 77 31 09', email: '', status: 'Enrolled' },
  { id: 'CT22A0207', name: 'Ekema Joel Mokoko', dept: 'TEL', level: 300, session: '2024/2025', phone: '+237 6 77 60 44 12', email: 'j.ekema@students.ubuea.cm', status: 'Enrolled' },
  { id: 'CT22A0208', name: 'Ekema Joel Mokoko', dept: 'TEL', level: 300, session: '2024/2025', phone: '+237 6 77 60 44 12', email: 'j.ekema@students.ubuea.cm', status: 'Possible duplicate' },
  { id: 'CT21A0133', name: 'Fon Marvel Ngum', dept: 'BOW', level: 300, session: '2024/2025', phone: '+237 6 93 28 50 71', email: 'm.fon@students.ubuea.cm', status: 'Enrolled' },
  { id: 'CT23A0142', name: 'Mbah Gilbert Tanjong', dept: 'CSN', level: 200, session: '2024/2025', phone: '+237 6 71 09 16 84', email: 'g.mbah@students.ubuea.cm', status: 'Enrolled' },
  { id: 'CT22A0515', name: 'Nkeng Sandrine Atem', dept: 'FSD', level: 300, session: '2024/2025', phone: '', email: '', status: 'Suspended' },
  { id: 'CT23A0147', name: 'Ndam Rosine Fokwa', dept: 'CSN', level: 200, session: '2024/2025', phone: '+237 6 55 42 70 36', email: 'r.ndam@students.ubuea.cm', status: 'Enrolled' },
  { id: 'CT21A0270', name: 'Tanyi Hubert Oben', dept: 'EPS', level: 400, session: '2024/2025', phone: '+237 6 78 81 03 29', email: 'h.tanyi@students.ubuea.cm', status: 'Enrolled' },
]

/** University of Buea style grading scale (editable in Settings) */
export const GRADE_SCALE = [
  { grade: 'A', min: 80, max: 100, point: 4.0, remark: 'Excellent' },
  { grade: 'B+', min: 70, max: 79, point: 3.5, remark: 'Very good' },
  { grade: 'B', min: 60, max: 69, point: 3.0, remark: 'Good' },
  { grade: 'C+', min: 55, max: 59, point: 2.5, remark: 'Fairly good' },
  { grade: 'C', min: 50, max: 54, point: 2.0, remark: 'Pass' },
  { grade: 'D+', min: 45, max: 49, point: 1.5, remark: 'Conditional pass' },
  { grade: 'D', min: 40, max: 44, point: 1.0, remark: 'Conditional pass' },
  { grade: 'F', min: 0, max: 39, point: 0, remark: 'Fail' },
]

export function gradeFor(total: number) {
  return GRADE_SCALE.find((g) => total >= g.min && total <= g.max) ?? GRADE_SCALE[GRADE_SCALE.length - 1]
}

/** One student's semester result, used by Results and the Transcript */
export const RESULT_SAMPLE = {
  student: { id: 'CT23A0147', name: 'Ndam Rosine Fokwa', dept: 'CSN', deptName: 'Computer Science and Network', level: 200, dob: '14 May 2004', gender: 'Female' },
  rows: [
    { code: 'CSN201', title: 'Data Structures and Algorithms', credits: 4, ca: 28, exam: 63 },
    { code: 'CSN203', title: 'Computer Networks I', credits: 4, ca: 25, exam: 54 },
    { code: 'CSN205', title: 'Digital Logic Design', credits: 3, ca: 22, exam: 49 },
    { code: 'CSN207', title: 'Database Systems', credits: 3, ca: 27, exam: 58 },
    { code: 'MAT201', title: 'Engineering Mathematics III', credits: 3, ca: 19, exam: 41 },
    { code: 'CSN209', title: 'Operating Systems Fundamentals', credits: 3, ca: 24, exam: 50 },
    { code: 'GEN201', title: 'Technical Report Writing', credits: 2, ca: 33, exam: 44 },
  ],
}

export function gpaOf(rows: { credits: number; ca: number; exam: number }[]) {
  const credits = rows.reduce((s, r) => s + r.credits, 0)
  const points = rows.reduce((s, r) => s + r.credits * gradeFor(r.ca + r.exam).point, 0)
  return { credits, points, gpa: credits ? points / credits : 0 }
}
