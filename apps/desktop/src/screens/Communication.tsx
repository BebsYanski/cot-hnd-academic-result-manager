import React, { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  Globe,
  Lock,
  Mail,
  MessageCircle,
  RotateCw,
  Send,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react'
import { Badge, Button, Hint, PageHeader, Panel, SelectField, TableWrap, Td, Th } from '../shared/ui'
import { courseViews, transcriptFor } from '../shared/derive'
import { useStore } from '../shared/store'

type Channel = 'email' | 'whatsapp' | 'portal'

const CHANNELS: { key: Channel; label: string; icon: React.ReactNode; blurb: string; bullets: string[] }[] = [
  {
    key: 'email',
    label: 'E-mail',
    icon: <Mail className="h-4 w-4" />,
    blurb: 'Send result notifications and transcript notices to students’ institutional e-mail addresses.',
    bullets: ['Send from the Academic Administrator mailbox', 'Personalised with name, course and session', 'Delivery receipts recorded in history'],
  },
  {
    key: 'whatsapp',
    label: 'WhatsApp',
    icon: <MessageCircle className="h-4 w-4" />,
    blurb: 'Reach students on the phone number held in the register with short result alerts.',
    bullets: ['Uses the phone number on the student record', 'Short template with no marks in the message body', 'Failed numbers flagged for follow-up'],
  },
  {
    key: 'portal',
    label: 'Student Portal',
    icon: <Globe className="h-4 w-4" />,
    blurb: 'Publish approved results and downloadable transcripts to a student-facing portal.',
    bullets: ['Students sign in with their student number', 'Only approved & published results are visible', 'Transcript downloads watermarked until publication'],
  },
]

type DeliveryRow = {
  id: string
  channel: 'Email' | 'WhatsApp'
  group: string
  preview: string
  status: 'Delivered' | 'Failed'
  when: string
  count: number
  reason?: string
}

const DELIVERY_HISTORY: DeliveryRow[] = [
  { id: 'MSG-2026-0148', channel: 'Email', group: 'CSN 305 · Level 300', preview: 'Your Operating Systems result has been published.', status: 'Delivered', when: '07 Feb 2026, 10:15', count: 48 },
  { id: 'MSG-2026-0147', channel: 'WhatsApp', group: 'CSN 305 · Level 300', preview: 'Result ready: CSN 305. Check the portal.', status: 'Delivered', when: '07 Feb 2026, 10:16', count: 46 },
  { id: 'MSG-2026-0146', channel: 'Email', group: 'GEN 301 · Level 300', preview: 'Your Entrepreneurship result has been published.', status: 'Delivered', when: '05 Feb 2026, 12:30', count: 48 },
  { id: 'MSG-2026-0145', channel: 'WhatsApp', group: 'GEN 301 · Level 300', preview: 'Result ready: GEN 301. Check the portal.', status: 'Delivered', when: '05 Feb 2026, 12:31', count: 47 },
  { id: 'MSG-2026-0144', channel: 'Email', group: 'CSN 305 · Level 300', preview: 'Your Operating Systems result has been published.', status: 'Delivered', when: '07 Feb 2026, 10:15', count: 46 },
  { id: 'MSG-2026-0143', channel: 'WhatsApp', group: 'GEN 301 · Level 300', preview: 'Result ready: GEN 301. Check the portal.', status: 'Delivered', when: '05 Feb 2026, 12:31', count: 45 },
  { id: 'MSG-2026-0142', channel: 'WhatsApp', group: 'CSN 305 · Level 300', preview: 'Result ready: CSN 305. Check the portal.', status: 'Failed', when: '07 Feb 2026, 10:16', count: 2, reason: 'Phone number missing or not on WhatsApp' },
]

const TEMPLATES = [
  { name: 'Result published', subject: 'Your {course} result is now available', body: 'Dear {first name}, your result for {course code} — {course title} ({session}) has been approved and published. Sign in to the student portal to view your transcript.' },
  { name: 'Transcript ready', subject: 'Your HND transcript is ready', body: 'Dear {first name}, your transcript for {session} is ready. You can download a PDF copy from the student portal or collect it at the College of Technology academic office.' },
  { name: 'Missing marks reminder', subject: 'Action needed: marks pending for {course code}', body: 'Dear {first name}, some marks for {course code} are not yet available. Please contact your course instructor. No result can be published until every mark is complete and valid.' },
]

export function Communication() {
  const { state, go, notify } = useStore()
  const [channel, setChannel] = useState<Channel>('email')
  const [template, setTemplate] = useState(TEMPLATES[0]!.name)

  const stats = useMemo(() => {
    const views = courseViews(state)
    const publishedCourses = views.filter((v) => v.wf.published)
    let allPublished = 0
    let somePublished = 0
    for (const s of state.students) {
      const t = transcriptFor(state, s)
      if (t.lines.length === 0) continue
      if (t.allPublished) allPublished += 1
      if (t.publishedCount > 0) somePublished += 1
    }
    return { publishedCourses: publishedCourses.length, allPublished, somePublished, total: state.students.length }
  }, [state])

  const activeChannel = CHANNELS.find((c) => c.key === channel)!
  const activeTemplate = TEMPLATES.find((t) => t.name === template)!

  return (
    <div className="space-y-6">
      <PageHeader
        title="Communication"
        description="Notify students when approved results and transcripts are published. Channels are designed and ready for a future release."
        actions={<Badge tone="warning">Coming soon</Badge>}
      />

      <Hint tone="info">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <span>
            <strong>Only approved results can be sent.</strong> A message is never queued for a course until its results are approved and published. Composing and sending are not enabled in this prototype — the screens below show the planned workflow and fictional delivery history.
          </span>
          <Lock className="h-4 w-4 shrink-0" />
        </div>
      </Hint>

      {/* Eligibility */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="flex items-center gap-2 text-[13px] font-medium text-muted"><ShieldCheck className="h-4 w-4 text-success" /> Published results</div>
          <p className="tnum mt-1.5 font-display text-[30px] font-semibold leading-9 text-ink">{stats.publishedCourses} <span className="text-lg font-medium text-muted">courses</span></p>
          <p className="mt-1 text-[13px] text-ink-soft">Only these courses are eligible for result notifications.</p>
          <button type="button" className="mt-3 text-[13px] font-semibold text-primary underline-offset-2 hover:underline" onClick={() => go('results')}>
            Open Results & Transcripts →
          </button>
        </div>
        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="flex items-center gap-2 text-[13px] font-medium text-muted"><Users className="h-4 w-4 text-primary" /> Students eligible for a transcript notice</div>
          <p className="tnum mt-1.5 font-display text-[30px] font-semibold leading-9 text-ink">{stats.allPublished} <span className="text-lg font-medium text-muted">of {stats.total}</span></p>
          <p className="mt-1 text-[13px] text-ink-soft">Every course on their transcript is approved and published.</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="flex items-center gap-2 text-[13px] font-medium text-muted"><Clock className="h-4 w-4 text-warning" /> Partially published</div>
          <p className="tnum mt-1.5 font-display text-[30px] font-semibold leading-9 text-ink">{stats.somePublished - stats.allPublished} <span className="text-lg font-medium text-muted">students</span></p>
          <p className="mt-1 text-[13px] text-ink-soft">They have at least one published result, but not all. Hold transcript notices until everything is published.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        {/* Channel composer */}
        <Panel
          title="Message composer"
          description="Choose a channel and a template to preview the planned experience."
          actions={<Badge tone="warning">Coming soon</Badge>}
        >
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Communication channels">
            {CHANNELS.map((c) => (
              <button
                key={c.key}
                type="button"
                role="tab"
                aria-selected={channel === c.key}
                onClick={() => setChannel(c.key)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
                  channel === c.key ? 'border-navy bg-navy text-white' : 'border-line bg-surface text-ink-soft hover:bg-sunken'
                }`}
              >
                {c.icon}
                {c.label}
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-line bg-sunken p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-[17px] font-semibold text-ink">{activeChannel.label}</p>
                <p className="mt-0.5 text-[13px] leading-5 text-ink-soft">{activeChannel.blurb}</p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface text-navy ring-1 ring-line">{activeChannel.icon}</span>
            </div>
            <ul className="mt-3 space-y-1.5 text-[13px] text-ink-soft">
              {activeChannel.bullets.map((b) => (
                <li key={b} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" /> {b}</li>
              ))}
            </ul>
          </div>

          <div className="mt-4 space-y-3">
            <SelectField label="Template" value={template} onChange={setTemplate} options={TEMPLATES.map((t) => t.name)} disabled />
            <div className="rounded-xl border border-line bg-surface">
              <div className="border-b border-line px-4 py-3">
                <p className="text-xs text-muted">Subject preview</p>
                <p className="mt-0.5 text-sm font-semibold text-ink">{activeTemplate.subject}</p>
              </div>
              <div className="px-4 py-3">
                <p className="text-xs text-muted">Message preview</p>
                <p className="mt-1 text-sm leading-6 text-ink-soft">{activeTemplate.body}</p>
              </div>
            </div>
            <Hint tone="warning">
              Sending is disabled in this prototype. Before enabling it, each message will require an explicit confirmation showing the recipient count and that only approved results are included.
            </Hint>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="primary"
                disabled
                icon={<Send className="h-4 w-4" />}
                title="Coming soon — sending is not enabled in this prototype"
              >
                Compose &amp; send
              </Button>
              <span className="text-xs text-muted">Available in a future release.</span>
            </div>
          </div>
        </Panel>

        {/* Templates */}
        <Panel title="Notification templates" description="Approved wording for each message type. Placeholders are filled from the student register and published results.">
          <ul className="space-y-3">
            {TEMPLATES.map((t) => (
              <li key={t.name} className="rounded-xl border border-line bg-sunken p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-2 text-sm font-semibold text-ink"><Bell className="h-4 w-4 text-primary" /> {t.name}</p>
                  <Badge tone="neutral" dot={false}>Preview</Badge>
                </div>
                <p className="mt-2 text-[13px] font-medium text-ink">{t.subject}</p>
                <p className="mt-1 text-[13px] leading-5 text-ink-soft">{t.body}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {/* Delivery history */}
      <Panel
        padded={false}
        title="Delivery history"
        description="Fictional sample history showing how every message and its delivery status will be recorded."
        actions={<Badge tone="neutral">Sample data</Badge>}
      >
        <TableWrap className="rounded-none border-0">
          <table className="w-full min-w-[980px] border-collapse">
            <thead>
              <tr>
                <Th>Reference</Th>
                <Th>Channel</Th>
                <Th>Recipients</Th>
                <Th>Message preview</Th>
                <Th>Status</Th>
                <Th>Sent</Th>
                <Th align="right">Action</Th>
              </tr>
            </thead>
            <tbody>
              {DELIVERY_HISTORY.map((row) => (
                <tr key={row.id} className={row.status === 'Failed' ? 'bg-danger-soft/20' : 'hover:bg-sunken/60'}>
                  <Td><span className="font-mono text-[12.5px] font-medium">{row.id}</span></Td>
                  <Td className="text-[13px]">
                    <span className="inline-flex items-center gap-1.5">
                      {row.channel === 'Email' ? <Mail className="h-3.5 w-3.5 text-muted" /> : <MessageCircle className="h-3.5 w-3.5 text-muted" />}
                      {row.channel}
                    </span>
                  </Td>
                  <Td className="text-[13px]">
                    <span className="block">{row.group}</span>
                    <span className="text-xs text-muted">{row.count} recipient{row.count === 1 ? '' : 's'}</span>
                  </Td>
                  <Td className="max-w-[300px] text-[13px] text-ink-soft">
                    {row.preview}
                    {'reason' in row && row.reason && <span className="mt-0.5 block text-xs text-danger-dark">{row.reason}</span>}
                  </Td>
                  <Td>
                    {row.status === 'Delivered' ? (
                      <Badge tone="success"><CheckCircle2 className="h-3 w-3" /> Delivered</Badge>
                    ) : (
                      <Badge tone="danger"><XCircle className="h-3 w-3" /> Failed</Badge>
                    )}
                  </Td>
                  <Td className="tnum whitespace-nowrap text-[13px] text-ink-soft">{row.when}</Td>
                  <Td align="right">
                    {row.status === 'Failed' ? (
                      <Button size="sm" disabled icon={<RotateCw className="h-3.5 w-3.5" />} title="Coming soon — retry is not enabled in this prototype">
                        Retry
                      </Button>
                    ) : (
                      <span className="text-xs text-muted">—</span>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs text-muted">
          <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" /> 278 messages delivered · 2 failed in this fictional sample.</span>
          <button type="button" className="font-medium text-primary underline-offset-2 hover:underline" onClick={() => notify('info', 'Coming soon', 'Delivery history and retries will be available when a messaging channel is connected.')}>
            Why is sending disabled?
          </button>
        </div>
      </Panel>

      <Hint tone="neutral">
        <AlertTriangle className="mr-1 inline h-3.5 w-3.5" /> Privacy note: marks are never included in message bodies. Notifications only tell the student that a result is available and direct them to a secure channel.
      </Hint>
    </div>
  )
}
