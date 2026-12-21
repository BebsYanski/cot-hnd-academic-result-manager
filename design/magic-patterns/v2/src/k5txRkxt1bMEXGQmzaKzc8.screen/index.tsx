import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, ArrowRight, ArrowLeft, PlayCircle, Phone, Mail, ChevronDown, GraduationCap } from 'lucide-react'
import { AppShell, type NavKey } from '../shared/arm/AppShell'
import { Button, Panel } from '../shared/arm/ui'

type Props = Partial<typeof args> & { onNavigate?: (key: NavKey) => void; onFinish?: () => void }

export default function HelpOnboarding(props: Props) {
  const { state, welcomeStep, onNavigate, onFinish } = { ...args, ...props }
  const [mode, setMode] = useState(state)
  const [step, setStep] = useState(welcomeStep - 1)
  const [faq, setFaq] = useState<number | null>(0)
  const [query, setQuery] = useState('')
  useEffect(() => setMode(state), [state])
  useEffect(() => setStep(Math.max(0, Math.min(WELCOME.length - 1, welcomeStep - 1))), [welcomeStep])

  if (mode === 'welcome') {
    const s = WELCOME[step]
    const last = step === WELCOME.length - 1
    return (
      <div className="flex h-screen w-full flex-col overflow-y-auto bg-canvas">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-line bg-surface px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-nav text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <p className="font-semibold">Academic Results Manager</p>
          <button onClick={() => (onFinish ? onFinish() : setMode('help-centre'))} className="ml-auto text-sm font-medium text-muted hover:text-ink">
            Skip introduction
          </button>
        </header>
        <div className="flex flex-1 items-center justify-center p-4 md:p-8">
          <div className="grid w-full max-w-[1040px] grid-cols-1 overflow-hidden rounded-2xl border border-line bg-surface md:grid-cols-2">
            <div className="relative aspect-[4/3] bg-sunken md:aspect-auto">
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={s.img}
                  src={s.img}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                />
              </AnimatePresence>
            </div>
            <div className="flex flex-col p-7 md:p-10">
              <p className="text-sm font-medium text-primary">{step === 0 ? 'Welcome, Mr. Megoze' : `Step ${step} of ${WELCOME.length - 1}`}</p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-[28px] md:leading-tight">{s.title}</h1>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{s.body}</p>
              <ul className="mt-5 flex flex-col gap-2.5">
                {s.points.map((p) => (
                  <li key={p} className="flex gap-2.5 text-sm text-ink-soft">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex items-center gap-3 pt-8">
                <div className="flex gap-1.5" aria-label={`Page ${step + 1} of ${WELCOME.length}`}>
                  {WELCOME.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setStep(i)}
                      aria-label={`Go to page ${i + 1}`}
                      className={`h-2 rounded-full transition-[width,background-color] duration-200 ${i === step ? 'w-6 bg-primary' : 'w-2 bg-line-strong'}`}
                    />
                  ))}
                </div>
                <div className="ml-auto flex gap-2">
                  {step > 0 && (
                    <Button icon={<ArrowLeft className="h-4 w-4" />} onClick={() => setStep(step - 1)}>
                      Back
                    </Button>
                  )}
                  <Button variant="primary" onClick={() => (last ? (onFinish ? onFinish() : setMode('help-centre')) : setStep(step + 1))}>
                    {last ? 'Go to My Dashboard' : step === 0 ? 'Show Me How It Works' : 'Next'} <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const guides = GUIDES.filter((g) => !query || `${g.title} ${g.steps.join(' ')}`.toLowerCase().includes(query.toLowerCase()))

  return (
    <AppShell active="help" onNavigate={onNavigate}>
      <div className="mx-auto flex max-w-[1160px] flex-col gap-8 p-4 md:p-8">
        <div className="flex flex-col items-start gap-4 rounded-2xl bg-nav p-7 text-white md:p-10">
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">What do you need help with?</h1>
          <div className="relative w-full max-w-xl">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Try "paste marks" or "transcript"'
              className="h-12 w-full rounded-lg border-0 bg-white pl-12 pr-4 text-[15px] text-ink placeholder:text-muted"
            />
          </div>
          <button onClick={() => { setStep(0); setMode('welcome') }} className="flex items-center gap-2 text-sm font-medium text-white/90 hover:text-white">
            <PlayCircle className="h-4 w-4" /> Replay the introduction
          </button>
        </div>

        <section>
          <h2 className="text-lg font-semibold">Step-by-step guides</h2>
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {guides.map((g) => (
              <Panel key={g.title} className="grid grid-rows-[auto_1fr] overflow-hidden">
                <img src={g.img} alt="" className="aspect-[16/9] w-full object-cover" />
                <div className="flex flex-col p-5">
                  <h3 className="font-semibold">{g.title}</h3>
                  <ol className="mt-3 flex flex-col gap-2 text-sm text-ink-soft">
                    {g.steps.map((st, i) => (
                      <li key={st} className="flex gap-2.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[11px] font-semibold text-primary">{i + 1}</span>
                        {st}
                      </li>
                    ))}
                  </ol>
                  <div className="mt-auto pt-5">
                    <Button size="sm" variant="primary" onClick={() => onNavigate?.(g.go)}>
                      Show Me Where <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Panel>
            ))}
            {guides.length === 0 && (
              <p className="col-span-full rounded-xl border border-dashed border-line-strong p-10 text-center text-sm text-muted">
                No guides match "{query}". Try a simpler word, or contact support below.
              </p>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <section>
            <h2 className="text-lg font-semibold">Common questions</h2>
            <Panel className="mt-4 divide-y divide-line">
              {FAQ.map((f, i) => (
                <div key={f.q}>
                  <button onClick={() => setFaq(faq === i ? null : i)} aria-expanded={faq === i} className="flex w-full items-center gap-3 px-5 py-4 text-left">
                    <span className="min-w-0 flex-1 text-sm font-medium">{f.q}</span>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-muted transition-transform duration-200 ${faq === i ? 'rotate-180' : ''}`} />
                  </button>
                  {faq === i && <p className="px-5 pb-4 text-sm leading-relaxed text-ink-soft">{f.a}</p>}
                </div>
              ))}
            </Panel>
          </section>
          <section>
            <h2 className="text-lg font-semibold">Still stuck?</h2>
            <Panel className="mt-4 flex flex-col gap-4 p-5">
              <p className="text-sm text-ink-soft">The College ICT office can help with anything in this app.</p>
              <p className="flex items-center gap-2.5 text-sm"><Phone className="h-4 w-4 text-muted" /> +237 6 33 32 21 34 · Mon–Fri, 8:00–16:00</p>
              <p className="flex items-center gap-2.5 text-sm"><Mail className="h-4 w-4 text-muted" /> ict.cot@ubuea.cm</p>
            </Panel>
          </section>
        </div>
      </div>
    </AppShell>
  )
}

export const args = {
  state: 'help-centre',
  welcomeStep: 1,
}

export const argTypes = {
  state: { control: 'radio', options: ['welcome', 'help-centre'] },
  welcomeStep: { control: 'range', min: 1, max: 5 },
}

const IMG = {
  session: 'https://cdn.magicpatterns.com/patterns/generated-images/7d987ee0-30de-4e03-9859-de7f8f761156.jpg',
  marks: 'https://cdn.magicpatterns.com/patterns/generated-images/f6d85df2-1b08-4bad-a2a5-f45159a60999.jpg',
  transcript: 'https://cdn.magicpatterns.com/patterns/generated-images/4b81602d-b8a3-4b1c-8d65-166a5e5cf3e7.jpg',
  backup: 'https://cdn.magicpatterns.com/patterns/generated-images/304c2aa9-94bd-4ae3-8059-579983470620.jpg',
}

const WELCOME = [
  {
    img: IMG.session,
    title: 'Your results, in one safe place',
    body: 'This app replaces the separate Excel workbooks you use today. It walks you through each semester, one step at a time.',
    points: ['Everything you type is saved automatically.', 'Your data is backed up every hour.', 'Help is always one click away, top right.'],
  },
  {
    img: IMG.session,
    title: 'Start by selecting an academic session',
    body: 'Every student, course and mark belongs to a session, like "2024/2025 · First Semester". The one you are working in is always shown at the top of the screen.',
    points: ['Reuse last year\u2019s departments and courses in one click.', 'Old marks are never copied or changed.'],
  },
  {
    img: IMG.marks,
    title: 'Select a course to enter marks',
    body: 'Choose a department and a course, and you\u2019ll see its students in a table that works like Excel. Type the CA and exam marks — totals and grades fill in by themselves.',
    points: ['Press Enter to move to the next student.', 'Paste a column straight from Excel.', 'Wrong or missing marks are highlighted for you.'],
  },
  {
    img: IMG.transcript,
    title: 'Check, approve, then produce transcripts',
    body: 'Check that all students have complete marks before submitting. Once the head of department approves, you can print transcripts and reports.',
    points: ['Drafts are always clearly marked DRAFT.', 'Nothing is published without your confirmation.'],
  },
  {
    img: IMG.backup,
    title: 'You\u2019re ready to begin',
    body: 'Your dashboard will always show what to do next. If you\u2019re unsure, open Help & Support from the menu.',
    points: ['Most recent edits can be undone.', 'You\u2019ll be asked before anything important changes.'],
  },
]

const GUIDES: { title: string; img: string; steps: string[]; go: NavKey }[] = [
  { title: 'Set up a new semester', img: IMG.session, steps: ['Open Academic Sessions.', 'Click "Start a New Academic Session".', 'Choose to reuse last semester\u2019s courses.'], go: 'sessions' },
  { title: 'Enter or paste course marks', img: IMG.marks, steps: ['Open Mark Entry and choose a course.', 'Type marks, or paste a column from Excel.', 'Fix anything highlighted, then submit for review.'], go: 'marks' },
  { title: 'Print transcripts', img: IMG.transcript, steps: ['Open Results & Transcripts.', 'Choose a department and level.', 'Click "Generate All Transcripts".'], go: 'results' },
  { title: 'Back up and restore your data', img: IMG.backup, steps: ['Open Settings › Data backup.', 'Click "Create Backup Now" any time.', 'Restore an earlier copy if something goes wrong.'], go: 'settings' },
]

const FAQ = [
  { q: 'I typed a wrong mark. How do I fix it?', a: 'Click the cell and type the correct mark — it saves straight away. If you changed many marks by mistake, click Undo above the table to step back through your recent changes.' },
  { q: 'Why can\u2019t I click "Submit for Review"?', a: 'Every student must have both a CA and an exam mark, and none can be above the course maximum. The message beside the button tells you exactly what is still missing.' },
  { q: 'Will importing an Excel file replace my marks?', a: 'No. The app shows every change before it happens, and always asks before replacing a mark that already exists.' },
  { q: 'What does DRAFT on a transcript mean?', a: 'The results have not yet been approved by the head of department. Draft transcripts are for checking only and should not be given to students.' },
]
