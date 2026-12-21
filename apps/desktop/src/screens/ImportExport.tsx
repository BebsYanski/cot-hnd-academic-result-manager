import React, { useMemo, useRef, useState } from 'react'
import * as XLSX from 'xlsx'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileUp,
  RotateCcw,
  ShieldAlert,
  Upload,
  X,
} from 'lucide-react'
import {
  checkMarkRanges,
  evaluateMark,
  findDuplicateStudentNumbers,
  normalizeStudentNumber,
  parseMarkCell,
  type Grade,
} from '@srm/core'
import { Badge, Button, Dialog, EmptyState, Hint, PageHeader, Panel, SelectField, TableWrap, Td, Th } from '../shared/ui'
import { courseViews } from '../shared/derive'
import { downloadText, timestampForFile, toCsv } from '../shared/files'
import { useStore } from '../shared/store'
import type { MarkRow } from '../shared/types'

type Step = 1 | 2 | 3 | 4
type MappingKey = 'studentNumber' | 'name' | 'ca' | 'exam'
type Mapping = Record<MappingKey, string>

type EntryAction = 'update' | 'unchanged' | 'blocked'

type Entry = {
  rowNo: number
  id: string
  name: string
  caRaw: string
  examRaw: string
  ca: number | null
  exam: number | null
  action: EntryAction
  issues: string[]
  changes: string[]
}

const EMPTY_MAPPING: Mapping = { studentNumber: '', name: '', ca: '', exam: '' }
const FIELD_LABELS: Record<MappingKey, string> = {
  studentNumber: 'Student number',
  name: 'Student name',
  ca: 'CA mark',
  exam: 'Exam mark',
}
const REQUIRED_FIELDS: MappingKey[] = ['studentNumber', 'ca', 'exam']

function colLabel(i: number): string {
  return i < 26 ? String.fromCharCode(65 + i) : `Col ${i + 1}`
}

function guessMapping(columns: string[]): Mapping {
  const find = (patterns: RegExp[]): string => {
    const idx = columns.findIndex((c) => patterns.some((p) => p.test(c)))
    return idx >= 0 ? String(idx) : ''
  }
  return {
    studentNumber: find([/st[_\s-]?no/i, /student.?num/i, /matric/i, /student.?id/i, /^id$/i]),
    name: find([/name/i]),
    ca: find([/\bca\b/i, /continuous/i, /ca\s*\//i, /assessment/i]),
    exam: find([/exam/i, /\bex\b/i, /examination/i]),
  }
}

function looksLikeHeader(row: string[]): boolean {
  const hasText = row.some((c) => c !== '' && !/^-?\d+(\.\d+)?$/.test(c))
  const joined = row.join(' | ')
  return hasText && /st[_\s-]?no|student|matric|name|\bca\b|exam/i.test(joined)
}

function normaliseMatrix(aoa: unknown[][]): string[][] {
  return aoa
    .map((r) => (Array.isArray(r) ? r.map((c) => (c === null || c === undefined ? '' : String(c).trim())) : []))
    .filter((r) => r.some((c) => c !== ''))
}

export function ImportExport() {
  const { state, params, go, setMarks, notify } = useStore()
  const views = useMemo(() => courseViews(state), [state])
  const editable = useMemo(() => views.filter((v) => !v.locked), [views])

  const initialCode = useMemo(() => {
    if (params.courseCode && editable.some((v) => v.course.code === params.courseCode)) return params.courseCode
    if (editable.some((v) => v.course.code === 'CSN 301')) return 'CSN 301'
    return editable[0]?.course.code ?? ''
  }, [params.courseCode, editable])

  const [step, setStep] = useState<Step>(1)
  const [courseCode, setCourseCode] = useState(initialCode)
  const [fileName, setFileName] = useState('')
  const [columns, setColumns] = useState<string[]>([])
  const [dataRows, setDataRows] = useState<string[][]>([])
  const [mapping, setMapping] = useState<Mapping>(EMPTY_MAPPING)
  const [parseError, setParseError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [result, setResult] = useState<{ updated: number; unchanged: number; skipped: number; total: number; cleared: number; course: string; file: string } | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const view = views.find((v) => v.course.code === courseCode)
  const course = view?.course
  const marksheet: MarkRow[] = view?.marksheet ?? []

  /* ------------------------------ file loading ----------------------------- */

  const resetWizard = (nextCourse?: string) => {
    setStep(1)
    setFileName('')
    setColumns([])
    setDataRows([])
    setMapping(EMPTY_MAPPING)
    setParseError('')
    setResult(null)
    if (nextCourse !== undefined) setCourseCode(nextCourse)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const ingestRows = (aoa: unknown[][], name: string) => {
    const rows = normaliseMatrix(aoa)
    if (rows.length === 0) {
      setParseError('The file is empty. Use a sheet with a header row such as ST_NO, NAME, CA, EXAM.')
      return
    }
    const header = looksLikeHeader(rows[0] ?? [])
    const labels = header
      ? (rows[0] ?? []).map((c, i) => c || `Column ${colLabel(i)}`)
      : (rows[0] ?? []).map((_, i) => `Column ${colLabel(i)}`)
    const body = header ? rows.slice(1) : rows
    if (body.length === 0) {
      setParseError('The file only contains a header row. Add at least one student row.')
      return
    }
    // Pad rows so every row has one cell per column.
    const padded = body.map((r) => labels.map((_, i) => r[i] ?? ''))
    setColumns(labels)
    setDataRows(padded)
    setMapping(guessMapping(labels))
    setFileName(name)
    setParseError('')
    setStep(2)
  }

  const handleFile = async (file: File) => {
    setParseError('')
    const lower = file.name.toLowerCase()
    if (!/\.(xlsx|xls|csv)$/.test(lower)) {
      setParseError(`“${file.name}” is not a supported file. Choose an Excel workbook (.xlsx, .xls) or a CSV file.`)
      return
    }
    try {
      const buffer = await file.arrayBuffer()
      const workbook = XLSX.read(new Uint8Array(buffer), { type: 'array' })
      const first = workbook.SheetNames[0]
      const sheet = first ? workbook.Sheets[first] : undefined
      if (!sheet) {
        setParseError('The workbook has no sheets.')
        return
      }
      const aoa = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: true, defval: '', blankrows: false })
      ingestRows(aoa, file.name)
    } catch {
      setParseError(`Could not read “${file.name}”. Make sure it is a valid Excel or CSV file and try again.`)
    }
  }

  const loadSample = () => {
    const r = marksheet
    if (r.length < 12) {
      notify('warning', 'Not enough rows for the sample', 'Choose a course with at least 12 registered students.')
      return
    }
    const sample: (string | number)[][] = [
      ['ST_NO', 'NAME', 'CA', 'EXAM'],
      [r[0]!.studentNumber, r[0]!.name, 25, 55],
      [r[1]!.studentNumber, r[1]!.name, r[1]!.ca ?? 18, r[1]!.exam ?? 39],
      [r[2]!.studentNumber, r[2]!.name, 34, 58],
      [r[3]!.studentNumber, r[3]!.name, 21, 75],
      [r[4]!.studentNumber, r[4]!.name, 'absent', 22],
      [r[5]!.studentNumber, r[5]!.name, 22, ''],
      [r[0]!.studentNumber, r[0]!.name, 25, 55],
      ['CT99A9999', 'Unknown Transfer Student', 20, 40],
      [r[10]!.studentNumber, r[10]!.name, 20, 50],
    ]
    ingestRows(sample, 'sample-marks-with-mistakes.csv')
  }

  /* ------------------------------ validation ------------------------------- */

  const entries = useMemo<Entry[]>(() => {
    if (!course) return []
    const cell = (cells: string[], key: MappingKey): string => {
      const idx = mapping[key]
      if (idx === '') return ''
      return cells[Number(idx)] ?? ''
    }
    const raw = dataRows.map((cells, i) => {
      const id = normalizeStudentNumber(cell(cells, 'studentNumber'))
      const nameCell = cell(cells, 'name').trim()
      const existing = marksheet.find((r) => r.studentNumber === id)
      const caRaw = cell(cells, 'ca').trim()
      const examRaw = cell(cells, 'exam').trim()
      const caParsed = parseMarkCell(caRaw)
      const examParsed = parseMarkCell(examRaw)
      return {
        rowNo: i + 2,
        id,
        name: existing?.name ?? (nameCell || 'Unknown student'),
        nameCell,
        caRaw,
        examRaw,
        ca: caParsed.ok ? caParsed.value : null,
        exam: examParsed.ok ? examParsed.value : null,
        caOk: caParsed.ok,
        examOk: examParsed.ok,
        existing,
      }
    })

    const dupIds = new Set(
      findDuplicateStudentNumbers(raw.filter((r) => r.id !== '').map((r) => ({ studentNumber: r.id }))).map((g) => g.studentNumber),
    )

    return raw.map((r) => {
      const issues: string[] = []
      const changes: string[] = []
      let action: EntryAction = 'unchanged'

      if (!r.id) issues.push('Missing student number')
      if (r.id && dupIds.has(r.id)) issues.push('Duplicate student number inside this file')
      if (r.id && !r.existing) issues.push('Student number is not registered for this course')
      if (!r.caOk) issues.push(`CA “${r.caRaw}” is not a number`)
      if (!r.examOk) issues.push(`Exam “${r.examRaw}” is not a number`)
      if (r.caOk && r.ca !== null) {
        const range = checkMarkRanges(r.ca, null, course.caMax, course.examMax)
        if (range.caInvalid) issues.push(r.ca < 0 ? 'CA cannot be negative' : `CA above maximum ${course.caMax}`)
      }
      if (r.examOk && r.exam !== null) {
        const range = checkMarkRanges(null, r.exam, course.caMax, course.examMax)
        if (range.examInvalid) issues.push(r.exam < 0 ? 'Exam cannot be negative' : `Exam above maximum ${course.examMax}`)
      }

      if (issues.length > 0) {
        action = 'blocked'
      } else if (r.existing) {
        if (r.existing.ca !== r.ca) changes.push(r.ca === null ? 'Clear CA (becomes missing)' : r.existing.ca === null ? `Set CA to ${r.ca}` : `CA ${r.existing.ca} → ${r.ca}`)
        if (r.existing.exam !== r.exam) changes.push(r.exam === null ? 'Clear exam (becomes missing)' : r.existing.exam === null ? `Set exam to ${r.exam}` : `Exam ${r.existing.exam} → ${r.exam}`)
        action = changes.length > 0 ? 'update' : 'unchanged'
      }

      return {
        rowNo: r.rowNo,
        id: r.id || '—',
        name: r.name,
        caRaw: r.caRaw,
        examRaw: r.examRaw,
        ca: r.ca,
        exam: r.exam,
        action,
        issues,
        changes,
      }
    })
  }, [dataRows, mapping, marksheet, course])

  const summary = useMemo(() => {
    let updates = 0
    let unchanged = 0
    let blocked = 0
    let cleared = 0
    for (const e of entries) {
      if (e.action === 'update') {
        updates += 1
        const existing = marksheet.find((r) => r.studentNumber === e.id)
        if (existing) {
          if (existing.ca !== null && e.ca === null) cleared += 1
          if (existing.exam !== null && e.exam === null) cleared += 1
        }
      } else if (e.action === 'unchanged') unchanged += 1
      else blocked += 1
    }
    return { total: entries.length, updates, unchanged, blocked, cleared }
  }, [entries, marksheet])

  const mappingErrors = REQUIRED_FIELDS.filter((k) => mapping[k] === '').map((k) => FIELD_LABELS[k])
  const duplicateMappings = useMemo(() => {
    const used = Object.entries(mapping).filter(([, v]) => v !== '')
    const counts = new Map<string, number>()
    for (const [, v] of used) counts.set(v, (counts.get(v) ?? 0) + 1)
    return used.filter(([, v]) => (counts.get(v) ?? 0) > 1).map(([k]) => FIELD_LABELS[k as MappingKey])
  }, [mapping])

  /* -------------------------------- actions -------------------------------- */

  const applyImport = () => {
    if (!course || !view) return
    const next = marksheet.map((r) => ({ ...r }))
    let updated = 0
    let cleared = 0
    for (const e of entries) {
      if (e.action !== 'update') continue
      const idx = next.findIndex((r) => r.studentNumber === e.id)
      if (idx < 0) continue
      const row = next[idx]!
      if (row.ca !== null && e.ca === null) cleared += 1
      if (row.exam !== null && e.exam === null) cleared += 1
      next[idx] = { ...row, ca: e.ca, exam: e.exam }
      updated += 1
    }
    if (updated === 0) {
      setConfirmOpen(false)
      notify('info', 'Nothing to import', 'No rows would change the marksheet.')
      return
    }
    setMarks(course.code, next, `imported ${updated} student row${updated === 1 ? '' : 's'} from ${fileName} into ${course.code}`)
    setResult({ updated, unchanged: summary.unchanged, skipped: summary.blocked, total: summary.total, cleared, course: course.code, file: fileName })
    setConfirmOpen(false)
    setStep(4)
    notify('success', 'Marks imported', `${updated} row${updated === 1 ? '' : 's'} updated in ${course.code}. Blocked rows were skipped. You can undo this import from the top bar.`)
  }

  /* -------------------------------- exports -------------------------------- */

  const exportMarksheet = () => {
    const target = view ?? views[0]
    if (!target) return
    const rows = target.marksheet.map((r) => {
      const ev = evaluateMark({ ca: r.ca, exam: r.exam })
      const complete = ev.status === 'complete'
      return [
        r.sn,
        r.studentNumber,
        r.name,
        r.ca ?? '',
        r.exam ?? '',
        complete && ev.total !== null ? ev.total : '',
        complete && ev.grade ? ev.grade : '',
        complete && ev.points !== null ? ev.points.toFixed(1) : '',
        complete ? 'Complete' : ev.label,
      ]
    })
    const csv = toCsv([
      ['Course', target.course.code, target.course.title],
      ['Department', target.course.dept, 'Level', target.course.level],
      ['Session', `${state.activeSession.semester} ${state.activeSession.year}`],
      ['Stage', target.stage, 'Status', target.status],
      [],
      ['S/N', 'ST_NO', 'NAME', `CA /${target.course.caMax}`, `EXAM /${target.course.examMax}`, 'TOTAL /100', 'GRADE', 'POINTS', 'STATUS'],
      ...rows,
    ])
    const name = `${target.course.code.replace(/\s+/g, '-')}-marksheet-${timestampForFile()}.csv`
    downloadText(name, csv, 'text/csv;charset=utf-8')
    notify('success', 'Marksheet exported', `${name} was downloaded (${rows.length} rows).`)
  }

  const exportTemplate = () => {
    const target = view ?? views[0]
    if (!target) return
    const csv = toCsv([
      ['ST_NO', 'NAME', 'CA', 'EXAM'],
      ...target.marksheet.map((r) => [r.studentNumber, r.name, '', '']),
    ])
    const name = `import-template-${target.course.code.replace(/\s+/g, '-')}.csv`
    downloadText(name, csv, 'text/csv;charset=utf-8')
    notify('success', 'Template downloaded', `${name} lists ${target.marksheet.length} registered students with blank CA and Exam columns.`)
  }

  /* --------------------------------- render -------------------------------- */

  const steps: { n: Step; label: string }[] = [
    { n: 1, label: 'Choose file' },
    { n: 2, label: 'Match columns' },
    { n: 3, label: 'Check & confirm' },
    { n: 4, label: 'Done' },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Import & Export"
        description="Bring marks in from Excel through a guided wizard. Nothing is written to a marksheet until you review the validation results and confirm."
      />

      {editable.length === 0 ? (
        <EmptyState icon={<ShieldAlert className="h-5 w-5" />} title="All marksheets are locked">
          Every course is submitted, approved or published, so no marks can be imported right now. You can still export marksheets below.
          <div className="mt-4">
            <Button variant="primary" size="sm" onClick={() => go('results')}>Open Results & Transcripts</Button>
          </div>
        </EmptyState>
      ) : (
        <>
          {/* Stepper */}
          <ol className="no-print grid grid-cols-2 gap-2 md:grid-cols-4">
            {steps.map((s) => {
              const stateCls = step === s.n ? 'border-primary bg-primary text-white' : step > s.n ? 'border-success-line bg-success-soft text-success-dark' : 'border-line bg-surface text-muted'
              return (
                <li key={s.n} className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 ${step === s.n ? 'border-primary bg-primary-soft/50' : 'border-line bg-surface'}`}>
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${stateCls}`}>
                    {step > s.n ? <CheckCircle2 className="h-4 w-4" /> : s.n}
                  </span>
                  <span className={`text-[13px] font-semibold ${step === s.n ? 'text-primary-dark' : step > s.n ? 'text-ink-soft' : 'text-muted'}`}>{s.label}</span>
                </li>
              )
            })}
          </ol>

          {/* STEP 1 */}
          {step === 1 && (
            <Panel title="Step 1 · Choose the marksheet and file" description="Select the course that should receive the marks, then upload the Excel or CSV file.">
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
                <div className="space-y-4">
                  <SelectField
                    label="Import into course"
                    value={courseCode}
                    onChange={(v) => {
                      setCourseCode(v)
                      resetWizard(v)
                    }}
                    options={editable.map((v) => ({ value: v.course.code, label: `${v.course.code} — ${v.course.title} (${v.counts.complete}/${v.counts.registered} entered)` }))}
                    hint="Only marksheets that are not yet submitted can receive imports."
                  />
                  {view && (
                    <div className="rounded-lg border border-line bg-sunken p-4 text-[13px] leading-6 text-ink-soft">
                      <p className="font-semibold text-ink">{view.course.code} · {view.course.title}</p>
                      <p>{view.course.dept} · Level {view.course.level} · {view.course.credits} credits</p>
                      <p className="mt-1">
                        CA maximum <strong>{view.course.caMax}</strong> · Exam maximum <strong>{view.course.examMax}</strong>
                      </p>
                      <p className="mt-1 text-muted">{view.counts.registered} students registered · {view.counts.missing + view.counts.invalid} rows need attention today</p>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div
                    onDragOver={(e) => {
                      e.preventDefault()
                      setDragging(true)
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault()
                      setDragging(false)
                      const file = e.dataTransfer.files[0]
                      if (file) void handleFile(file)
                    }}
                    className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                      dragging ? 'border-primary bg-primary-soft/40' : 'border-line-strong bg-sunken'
                    }`}
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
                      <FileUp className="h-6 w-6" />
                    </span>
                    <p className="mt-3 font-display text-lg font-semibold text-ink">Drop your Excel file here</p>
                    <p className="mt-1 max-w-md text-[13px] leading-5 text-ink-soft">
                      Accepts <span className="font-mono">.xlsx</span>, <span className="font-mono">.xls</span> and <span className="font-mono">.csv</span>. The first sheet is read; columns are matched on the next step.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      <Button variant="primary" icon={<Upload className="h-4 w-4" />} onClick={() => fileInputRef.current?.click()}>
                        Browse for a file
                      </Button>
                      <Button icon={<FileSpreadsheet className="h-4 w-4" />} onClick={loadSample}>
                        Try a sample file (with mistakes)
                      </Button>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) void handleFile(file)
                      }}
                    />
                  </div>
                  {parseError && (
                    <div className="flex items-start gap-2 rounded-lg border border-danger-line bg-danger-soft px-3.5 py-3 text-sm text-danger-dark" role="alert">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{parseError}</span>
                    </div>
                  )}
                  <Hint tone="neutral">
                    Expected columns: <strong>ST_NO</strong> (student number), <strong>NAME</strong>, <strong>CA</strong> and <strong>EXAM</strong>. A header row is detected automatically; if your file has none, you can pick columns manually in Step 2.
                  </Hint>
                </div>
              </div>
            </Panel>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <Panel
              title="Step 2 · Match your columns"
              description={`${fileName} · ${dataRows.length} data row${dataRows.length === 1 ? '' : 's'} · ${columns.length} column${columns.length === 1 ? '' : 's'}. Tell us which column holds each piece of information.`}
              actions={
                <Button size="sm" icon={<RotateCcw className="h-3.5 w-3.5" />} onClick={() => { setStep(1); setColumns([]); setDataRows([]); setFileName(''); setMapping(EMPTY_MAPPING) }}>
                  Choose another file
                </Button>
              }
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {(Object.keys(FIELD_LABELS) as MappingKey[]).map((key) => (
                  <SelectField
                    key={key}
                    label={`${FIELD_LABELS[key]}${REQUIRED_FIELDS.includes(key) ? ' *' : ' (optional)'}`}
                    value={mapping[key]}
                    onChange={(v) => setMapping((m) => ({ ...m, [key]: v }))}
                    options={[{ value: '', label: '— Not mapped —' }, ...columns.map((c, i) => ({ value: String(i), label: `${colLabel(i)} · ${c}` }))]}
                    hint={key === 'name' ? 'If left unmapped, names come from the course register.' : undefined}
                  />
                ))}
              </div>

              <div className="mt-4 space-y-2">
                {mappingErrors.length > 0 && (
                  <Hint tone="warning">
                    Map the required column{mappingErrors.length === 1 ? '' : 's'}: <strong>{mappingErrors.join(', ')}</strong>.
                  </Hint>
                )}
                {duplicateMappings.length > 0 && (
                  <Hint tone="danger">
                    The same column is mapped to more than one field: <strong>{duplicateMappings.join(', ')}</strong>. Each field needs its own column.
                  </Hint>
                )}
                <Hint tone="info">
                  Preview of the first 4 rows with your current mapping:
                </Hint>
              </div>

              {dataRows.length > 0 && (
                <TableWrap className="mt-3">
                  <table className="w-full min-w-[720px] border-collapse">
                    <thead>
                      <tr>
                        <Th>Row</Th>
                        {(Object.keys(FIELD_LABELS) as MappingKey[]).map((key) => (
                          <Th key={key}>
                            {FIELD_LABELS[key]}
                            {mapping[key] !== '' && <span className="ml-1.5 font-mono font-normal normal-case text-muted">({colLabel(Number(mapping[key]))})</span>}
                          </Th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {dataRows.slice(0, 4).map((cells, i) => (
                        <tr key={i}>
                          <Td className="tnum text-muted">{i + 1}</Td>
                          {(Object.keys(FIELD_LABELS) as MappingKey[]).map((key) => (
                            <Td key={key} className="font-mono text-[13px]">{mapping[key] === '' ? <span className="font-sans text-muted">—</span> : cells[Number(mapping[key])] || <span className="text-muted">(blank)</span>}</Td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </TableWrap>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                <Button icon={<ArrowLeft className="h-4 w-4" />} onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button
                  variant="primary"
                  icon={<ArrowRight className="h-4 w-4" />}
                  disabled={mappingErrors.length > 0 || duplicateMappings.length > 0}
                  onClick={() => setStep(3)}
                >
                  Check {dataRows.length} row{dataRows.length === 1 ? '' : 's'}
                </Button>
              </div>
            </Panel>
          )}

          {/* STEP 3 */}
          {step === 3 && course && (
            <>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <Tile label="Rows in file" value={summary.total} sub={fileName} />
                <Tile label="Will update" value={summary.updates} sub="Existing rows to overwrite" tone="info" />
                <Tile label="Unchanged" value={summary.unchanged} sub="Already match the marksheet" tone="neutral" />
                <Tile label="Blocked & skipped" value={summary.blocked} sub="Invalid or duplicate rows" tone={summary.blocked > 0 ? 'danger' : 'neutral'} />
              </div>

              <Hint tone={summary.updates === 0 ? 'warning' : summary.cleared > 0 ? 'warning' : 'info'}>
                {summary.updates === 0 ? (
                  <span>No row would change the marksheet for <strong>{course.code}</strong>. Nothing can be imported.</span>
                ) : (
                  <span>
                    <strong>{summary.updates} row{summary.updates === 1 ? '' : 's'} will update {course.code}</strong> and overwrite existing marks
                    {summary.cleared > 0 ? `, including clearing ${summary.cleared} existing mark${summary.cleared === 1 ? '' : 's'} to blank (missing)` : ''}.{' '}
                    {summary.blocked > 0 ? `${summary.blocked} blocked row${summary.blocked === 1 ? ' is' : 's are'} skipped and never imported. ` : ''}
                    You will be asked to confirm, and the import can be undone afterwards.
                  </span>
                )}
              </Hint>

              <Panel padded={false} title="Validation preview" description="Rows are checked against the course register, the CA / exam maximums and duplicate student numbers.">
                <TableWrap className="rounded-none border-0">
                  <table className="w-full min-w-[1060px] border-collapse">
                    <thead>
                      <tr>
                        <Th align="right">Row</Th>
                        <Th>Student no.</Th>
                        <Th>Student name</Th>
                        <Th align="center">CA / {course.caMax}</Th>
                        <Th align="center">Exam / {course.examMax}</Th>
                        <Th>Action</Th>
                        <Th>Details</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {entries.map((e) => {
                        const existing = marksheet.find((r) => r.studentNumber === e.id)
                        const caInvalid = e.issues.some((i) => /CA/i.test(i))
                        const examInvalid = e.issues.some((i) => /Exam/i.test(i))
                        return (
                          <tr key={e.rowNo} className={e.action === 'blocked' ? 'bg-danger-soft/25' : e.action === 'update' ? 'bg-primary-soft/15' : ''}>
                            <Td align="right" className="tnum text-muted">{e.rowNo}</Td>
                            <Td><span className="font-mono text-[13px] font-medium">{e.id}</span></Td>
                            <Td className="text-[13px]">{e.name}</Td>
                            <Td align="center" className="tnum text-[13px]">
                              <CellPreview raw={e.caRaw} old={existing?.ca ?? null} invalid={caInvalid} />
                            </Td>
                            <Td align="center" className="tnum text-[13px]">
                              <CellPreview raw={e.examRaw} old={existing?.exam ?? null} invalid={examInvalid} />
                            </Td>
                            <Td>
                              {e.action === 'update' && <Badge tone="info">Will update</Badge>}
                              {e.action === 'unchanged' && <Badge tone="neutral">Unchanged</Badge>}
                              {e.action === 'blocked' && <Badge tone="danger">Blocked · skipped</Badge>}
                            </Td>
                            <Td className="max-w-[340px] text-[12.5px] leading-5">
                              {e.action === 'blocked' ? (
                                <ul className="space-y-0.5 text-danger-dark">
                                  {e.issues.map((issue) => (
                                    <li key={issue} className="flex gap-1.5"><X className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {issue}</li>
                                  ))}
                                </ul>
                              ) : e.action === 'update' ? (
                                <span className="text-ink-soft">{e.changes.join(' · ')}</span>
                              ) : (
                                <span className="text-muted">Matches the marksheet — no change.</span>
                              )}
                            </Td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </TableWrap>
              </Panel>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <Button icon={<ArrowLeft className="h-4 w-4" />} onClick={() => setStep(2)}>
                  Back to column mapping
                </Button>
                <Button variant="primary" icon={<Download className="h-4 w-4" />} disabled={summary.updates === 0} onClick={() => setConfirmOpen(true)}>
                  Import {summary.updates} row{summary.updates === 1 ? '' : 's'} into {course.code}…
                </Button>
              </div>
            </>
          )}

          {/* STEP 4 */}
          {step === 4 && result && (
            <Panel>
              <div className="flex flex-col items-center py-4 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success">
                  <CheckCircle2 className="h-7 w-7" />
                </span>
                <h2 className="mt-3 font-display text-2xl font-semibold text-ink">Import complete</h2>
                <p className="mt-1 max-w-xl text-sm leading-6 text-ink-soft">
                  <strong>{result.updated}</strong> row{result.updated === 1 ? '' : 's'} updated in <strong>{result.course}</strong> from {result.file}.
                  {result.cleared > 0 ? ` ${result.cleared} previously entered mark${result.cleared === 1 ? ' was' : 's were'} cleared to blank (missing).` : ''}{' '}
                  {result.skipped > 0 ? `${result.skipped} blocked row${result.skipped === 1 ? ' was' : 's were'} skipped.` : ''} {result.unchanged} unchanged row{result.unchanged === 1 ? '' : 's'}.
                </p>
                <div className="mt-5 grid w-full max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
                  <Tile label="Rows in file" value={result.total} sub="" />
                  <Tile label="Updated" value={result.updated} sub="Marks written" tone="success" />
                  <Tile label="Skipped" value={result.skipped} sub="Invalid or duplicate" tone={result.skipped > 0 ? 'danger' : 'neutral'} />
                  <Tile label="Unchanged" value={result.unchanged} sub="Already matched" tone="neutral" />
                </div>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  <Button variant="primary" icon={<ArrowRight className="h-4 w-4" />} onClick={() => go('mark-entry', { courseCode: result.course })}>
                    Open {result.course} in Mark Entry
                  </Button>
                  <Button onClick={() => go('results', { courseCode: result.course })}>Go to Results & Transcripts</Button>
                  <Button variant="ghost" icon={<RotateCcw className="h-4 w-4" />} onClick={() => resetWizard()}>
                    Import another file
                  </Button>
                </div>
                <p className="mt-4 text-xs text-muted">
                  Changed your mind? Click <strong>Undo</strong> in the top bar to restore the marksheet as it was before this import.
                </p>
              </div>
            </Panel>
          )}
        </>
      )}

      {/* EXPORT */}
      <Panel
        title="Export & templates"
        description="Download the current marksheet for checking or archiving, or get a pre-filled template for collecting marks."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col rounded-xl border border-line bg-sunken p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary"><Download className="h-4 w-4" /></span>
              <div>
                <p className="text-sm font-semibold text-ink">Marksheet CSV{view ? ` — ${view.course.code}` : ''}</p>
                <p className="text-xs text-muted">{view ? `${view.course.title} · ${view.marksheet.length} rows` : 'No course selected'}</p>
              </div>
            </div>
            <p className="mt-2 flex-1 text-[13px] leading-5 text-ink-soft">
              Exports the marksheet with CA, exam, auto-calculated total, grade, grade points and validation status. Blank or invalid marks are exported as blank — never as zero.
            </p>
            <div className="mt-3">
              <Button size="sm" icon={<Download className="h-3.5 w-3.5" />} onClick={exportMarksheet}>
                Download marksheet CSV
              </Button>
            </div>
          </div>

          <div className="flex flex-col rounded-xl border border-line bg-sunken p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-success-soft text-success-dark"><FileSpreadsheet className="h-4 w-4" /></span>
              <div>
                <p className="text-sm font-semibold text-ink">Import template{view ? ` — ${view.course.code}` : ''}</p>
                <p className="text-xs text-muted">Columns: ST_NO, NAME, CA, EXAM</p>
              </div>
            </div>
            <p className="mt-2 flex-1 text-[13px] leading-5 text-ink-soft">
              A CSV listing every registered student with blank CA and Exam columns. Fill it in Excel and bring it back through the wizard above.
            </p>
            <div className="mt-3">
              <Button size="sm" icon={<FileSpreadsheet className="h-3.5 w-3.5" />} onClick={exportTemplate}>
                Download import template
              </Button>
            </div>
          </div>
        </div>
      </Panel>

      {/* Confirm dialog */}
      <Dialog
        open={confirmOpen}
        title={course ? `Import ${summary.updates} row${summary.updates === 1 ? '' : 's'} into ${course.code}?` : 'Import marks?'}
        description={course ? `${course.title} · from ${fileName}` : undefined}
        onClose={() => setConfirmOpen(false)}
        tone="warning"
        footer={
          <>
            <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={applyImport}>
              Overwrite marks and import
            </Button>
          </>
        }
      >
        <ul className="space-y-2 text-sm leading-6 text-ink-soft">
          <li className="flex gap-2"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" /> <span><strong>{summary.updates}</strong> existing student row{summary.updates === 1 ? '' : 's'} will be updated with the marks from the file.</span></li>
          {summary.cleared > 0 && (
            <li className="flex gap-2"><AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-warning" /> <span><strong>{summary.cleared}</strong> previously entered mark{summary.cleared === 1 ? ' will' : 's will'} be cleared to blank (missing), not zero.</span></li>
          )}
          {summary.unchanged > 0 && (
            <li className="flex gap-2"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-muted" /> <span>{summary.unchanged} unchanged row{summary.unchanged === 1 ? '' : 's'} will be left untouched.</span></li>
          )}
          {summary.blocked > 0 && (
            <li className="flex gap-2"><ShieldAlert className="mt-1 h-4 w-4 shrink-0 text-danger" /> <span><strong>{summary.blocked}</strong> blocked row{summary.blocked === 1 ? '' : 's'} (invalid, duplicate or unregistered) will be skipped and not imported.</span></li>
          )}
          <li className="flex gap-2"><RotateCcw className="mt-1 h-4 w-4 shrink-0 text-muted" /> <span>This import is recorded in Recent activity and can be undone from the top bar.</span></li>
        </ul>
      </Dialog>
    </div>
  )
}

function CellPreview({ raw, old, invalid }: { raw: string; old: number | null; invalid: boolean }) {
  const next = parseMarkCell(raw)
  const nextLabel = !next.ok ? raw || '(blank)' : next.value === null ? 'blank' : String(next.value)
  const oldLabel = old === null ? 'blank' : String(old)
  const changed = next.ok && next.value !== old
  return (
    <span className={invalid ? 'font-medium text-danger-dark' : ''}>
      {invalid ? (
        <span>{raw || '(blank)'}</span>
      ) : changed ? (
        <span>
          <span className="text-muted line-through">{oldLabel}</span>
          <span className="mx-1 text-muted">→</span>
          <span className="font-semibold text-ink">{nextLabel}</span>
        </span>
      ) : (
        <span>{nextLabel}</span>
      )}
    </span>
  )
}

function Tile({ label, value, sub, tone = 'neutral' }: { label: string; value: number; sub?: string; tone?: 'neutral' | 'info' | 'success' | 'danger' }) {
  const valueTone = tone === 'info' ? 'text-primary-dark' : tone === 'success' ? 'text-success-dark' : tone === 'danger' ? 'text-danger-dark' : 'text-ink'
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <p className="text-[13px] font-medium text-muted">{label}</p>
      <p className={`tnum mt-1 font-display text-[28px] font-semibold leading-8 ${valueTone}`}>{value}</p>
      {sub && <p className="mt-0.5 truncate text-xs text-muted" title={sub}>{sub}</p>}
    </div>
  )
}

void (null as unknown as Grade)
