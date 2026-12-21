import React, { useEffect, useState } from 'react'
import { Mail, MessageCircle, Globe, Send, CheckCircle2, AlertTriangle, XCircle, RotateCw, ShieldCheck, User, Users } from 'lucide-react'
import { AppShell, type NavKey } from '../shared/arm/AppShell'
import { Button, Badge, PageHeader, Panel, SelectField, Hint } from '../shared/arm/ui'
import { Dialog } from '../shared/arm/Dialog'

type Props = Partial<typeof args> & { onNavigate?: (key: NavKey) => void }

export default function Communication(props: Props) {
  const { tab: initialTab, confirmOpen, onNavigate } = { ...args, ...props }
  const [tab, setTab] = useState(initialTab)
  const [channel, setChannel] = useState('email')
  const [who, setWho] = useState('group')
  const [confirm, setConfirm] = useState(confirmOpen)
  useEffect(() => setTab(initialTab), [initialTab])
  useEffect(() => setConfirm(confirmOpen), [confirmOpen])

  return (
    <AppShell active="communication" onNavigate={onNavigate}>
      <div className="mx-auto flex max-w-[1240px] flex-col gap-6 p-4 md:p-8">
        <PageHeader title="Communication" description="Send approved results to students and keep a record of every delivery." />

        <div className="flex gap-1 border-b border-line" role="tablist">
          {[
            { k: 'send', l: 'Send results' },
            { k: 'history', l: 'Delivery history' },
          ].map((t) => (
            <button
              key={t.k}
              role="tab"
              aria-selected={tab === t.k}
              onClick={() => setTab(t.k)}
              className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition-colors duration-150 ${tab === t.k ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-ink'}`}
            >
              {t.l}
              {t.k === 'history' && <span className="ml-2 rounded-full bg-danger-soft px-1.5 text-[11px] font-semibold text-danger">2 failed</span>}
            </button>
          ))}
        </div>

        {tab === 'send' ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="flex flex-col gap-6">
              {/* Channel */}
              <Panel className="p-6">
                <h2 className="font-semibold">1. How should results be sent?</h2>
                <div className="mt-4 flex flex-col gap-2">
                  {CHANNELS.map((c) => {
                    const Icon = c.icon
                    const on = channel === c.k
                    return (
                      <label
                        key={c.k}
                        className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${c.soon ? 'cursor-not-allowed bg-sunken' : 'cursor-pointer'} ${on ? 'border-primary bg-primary-soft ring-1 ring-primary' : 'border-line'}`}
                      >
                        <input type="radio" name="channel" className="sr-only" disabled={c.soon} checked={on} onChange={() => setChannel(c.k)} />
                        <Icon className={`h-5 w-5 shrink-0 ${c.soon ? 'text-muted' : 'text-primary'}`} />
                        <span className="min-w-0 flex-1">
                          <span className={`block text-sm font-medium ${c.soon ? 'text-muted' : 'text-ink'}`}>{c.label}</span>
                          <span className="block text-[13px] text-muted">{c.body}</span>
                        </span>
                        {c.soon && <Badge>Coming soon</Badge>}
                      </label>
                    )
                  })}
                </div>
              </Panel>

              {/* Recipients */}
              <Panel className="p-6">
                <h2 className="font-semibold">2. Who should receive them?</h2>
                <div className="mt-4 flex gap-2">
                  {[
                    { k: 'group', l: 'A group of students', i: Users },
                    { k: 'one', l: 'One student', i: User },
                  ].map((o) => (
                    <button
                      key={o.k}
                      onClick={() => setWho(o.k)}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium ${who === o.k ? 'border-primary bg-primary-soft text-primary' : 'border-line text-ink-soft hover:bg-sunken'}`}
                    >
                      <o.i className="h-4 w-4" /> {o.l}
                    </button>
                  ))}
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <SelectField label="Department" value="CSN – Computer Science and Network" options={['CSN – Computer Science and Network', 'EPS – Electrical Power Systems']} />
                  <SelectField label="Level" value="Level 300" options={['Level 200', 'Level 300', 'Level 400']} />
                </div>

                <ul className="mt-5 flex flex-col gap-2.5 text-sm">
                  <li className="flex items-start gap-2.5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <span className="text-ink-soft"><span className="font-medium text-ink">Results approved</span> by Dr. M. Tabe on 14 Feb 2025</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <span className="text-ink-soft"><span className="font-medium text-ink">44 of 48 students</span> have a verified email address</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                    <span className="text-ink-soft">
                      <span className="font-medium text-ink">4 students will be skipped</span> — no email on record.{' '}
                      <button onClick={() => onNavigate?.('students')} className="font-medium text-primary underline">Add their emails</button>
                    </span>
                  </li>
                </ul>
              </Panel>
            </div>

            {/* Preview */}
            <Panel className="flex flex-col self-start">
              <div className="flex items-center justify-between border-b border-line px-6 py-4">
                <h2 className="font-semibold">3. Check the message</h2>
                <span className="text-[13px] text-muted">Preview for Achu Brenda Mbi</span>
              </div>
              <div className="flex flex-col gap-4 p-6">
                <dl className="grid grid-cols-[64px_minmax(0,1fr)] gap-y-1.5 text-sm">
                  <dt className="text-muted">To</dt><dd>achu.brenda@ubstudent.cm</dd>
                  <dt className="text-muted">Subject</dt><dd className="font-medium">Your First Semester 2024/2025 results</dd>
                </dl>
                <div className="rounded-lg border border-line bg-sunken p-5 text-sm leading-relaxed text-ink-soft">
                  <p>Dear Achu Brenda Mbi,</p>
                  <p className="mt-3">Your approved results for the First Semester of the 2024/2025 academic session are attached.</p>
                  <div className="mt-4 rounded-md border border-line bg-surface p-4">
                    <div className="flex justify-between"><span className="text-muted">Student number</span><span className="font-medium tabular">CT22A0101</span></div>
                    <div className="mt-1 flex justify-between"><span className="text-muted">Department</span><span className="font-medium">CSN · Level 300</span></div>
                    <div className="mt-1 flex justify-between"><span className="text-muted">Semester GPA</span><span className="font-semibold tabular">2.94</span></div>
                  </div>
                  <p className="mt-4">If anything looks wrong, please contact the College of Technology results office within 14 days.</p>
                  <p className="mt-3">College of Technology, University of Buea</p>
                  <p className="mt-3 text-[13px] text-muted">Attachment: Transcript_CT22A0101.pdf</p>
                </div>
                <Button variant="primary" size="lg" icon={<Send className="h-4 w-4" />} onClick={() => setConfirm(true)}>
                  {who === 'group' ? 'Send to 44 Students' : 'Send to This Student'}
                </Button>
              </div>
            </Panel>
          </div>
        ) : (
          <Panel className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-sm">
                <thead className="bg-sunken text-left text-[13px] text-ink-soft">
                  <tr className="border-b border-line">
                    <th className="px-5 py-3 font-medium">Sent</th>
                    <th className="px-3 py-3 font-medium">Results</th>
                    <th className="px-3 py-3 font-medium">Channel</th>
                    <th className="px-3 py-3 font-medium">Sent by</th>
                    <th className="px-3 py-3 font-medium">Delivered</th>
                    <th className="px-5 py-3 text-right font-medium"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {HISTORY.map((h) => (
                    <tr key={h.when + h.what} className="border-b border-line last:border-0">
                      <td className="px-5 py-3.5 text-ink-soft">{h.when}</td>
                      <td className="px-3 py-3.5 font-medium">{h.what}</td>
                      <td className="px-3 py-3.5 text-ink-soft">{h.channel}</td>
                      <td className="px-3 py-3.5 text-ink-soft">{h.by}</td>
                      <td className="px-3 py-3.5">
                        {h.failed ? (
                          <span className="flex items-center gap-1.5 text-danger"><XCircle className="h-4 w-4" /> {h.ok} delivered · {h.failed} failed</span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-success"><CheckCircle2 className="h-4 w-4" /> All {h.ok} delivered</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {h.failed ? <Button size="sm" icon={<RotateCw className="h-3.5 w-3.5" />}>Retry {h.failed} Failed</Button> : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-line p-4">
              <Hint tone="warning">2 emails to EPS students bounced: the addresses do not exist. Correct them in Students, then retry.</Hint>
            </div>
          </Panel>
        )}
      </div>

      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Send results to 44 students?"
        description="Each student receives only their own results. This can't be recalled once sent."
        footer={
          <>
            <Button onClick={() => setConfirm(false)}>Cancel</Button>
            <Button variant="primary" icon={<Send className="h-4 w-4" />} onClick={() => { setConfirm(false); setTab('history') }}>Yes, Send 44 Emails</Button>
          </>
        }
      >
        <dl className="grid grid-cols-2 gap-3 rounded-lg bg-sunken p-4 text-sm">
          <div><dt className="text-muted">Results</dt><dd className="font-semibold">CSN · Level 300</dd></div>
          <div><dt className="text-muted">Channel</dt><dd className="font-semibold">Email + PDF</dd></div>
          <div><dt className="text-muted">Recipients</dt><dd className="font-semibold tabular">44 students</dd></div>
          <div><dt className="text-muted">Skipped</dt><dd className="font-semibold tabular text-warning">4 (no email)</dd></div>
        </dl>
      </Dialog>
    </AppShell>
  )
}

export const args = {
  tab: 'send',
  confirmOpen: false,
}

export const argTypes = {
  tab: { control: 'radio', options: ['send', 'history'] },
  confirmOpen: { control: 'boolean' },
}

const CHANNELS = [
  { k: 'email', icon: Mail, label: 'Email with PDF transcript', body: 'Each student receives their own result by email.', soon: false },
  { k: 'portal', icon: Globe, label: 'Publish to student portal', body: 'Students sign in to view and download results.', soon: true },
  { k: 'whatsapp', icon: MessageCircle, label: 'WhatsApp notification', body: 'A short message telling students results are ready.', soon: true },
]

const HISTORY = [
  { when: 'Sat 15 Feb, 10:12', what: 'EPS · Level 300', channel: 'Email', by: 'J. Megoze', ok: 32, failed: 2 },
  { when: 'Sat 15 Feb, 09:48', what: 'FSD · Level 200', channel: 'Email', by: 'J. Megoze', ok: 16, failed: 0 },
  { when: 'Mon 3 Jun 2024, 14:30', what: 'All departments · 2023/24 Second', channel: 'Email', by: 'J. Megoze', ok: 455, failed: 0 },
]
