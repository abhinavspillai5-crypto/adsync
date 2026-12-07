import { useRef, useState } from 'react'
import OnboardingCard from '../components/OnboardingCard.jsx'
import { BackButton, Select, ToggleRow, asset } from '../components/ui.jsx'
import { ASSIGNMENT, DASH_VIEWS, DIGEST } from '../data.js'

function Section({ title, open, onToggle, children }) {
  const id = `acc-${title.replace(/\s+/g, '-').toLowerCase()}`
  // The chevron turns only after this section has opened or closed, never on page load.
  const last = useRef(open)
  const turned = useRef(false)
  if (last.current !== open) { last.current = open; turned.current = true }
  return (
    <>
      <button type="button" className="accordion" aria-expanded={open} aria-controls={id} onClick={onToggle}>
        <img key={String(open)} className={turned.current ? 'acc-chev' : undefined} alt="" src={asset(open ? 'icon-chevron-down' : 'icon-chevron-right')} width="18" height="18" />
        {title}
      </button>
      {open && <div className="acc-body" id={id}>{children}</div>}
    </>
  )
}

export default function StepPreferences({ data, set, onBack, onNext, onStartOver }) {
  const p = data.prefs
  const [open, setOpen] = useState('workflow')
  const update = (k) => (v) => set({ prefs: { ...p, [k]: v } })
  const toggle = (id) => setOpen((o) => (o === id ? '' : id))

  return (
    <OnboardingCard
      step={3} data={data} label="Preferences" onStartOver={onStartOver} panelTight
      title="Make ADSYNC work your way."
      sub="Choose how your agency manages everyday operations. Defaults are ready – tweak only what you need."
      panel={
        <>
          <Section title="Workflow preferences" open={open === 'workflow'} onToggle={() => toggle('workflow')}>
            <ToggleRow title="Project approval required" desc="Managers sign off before projects start" checked={p.projectApproval} onChange={update('projectApproval')} />
            <ToggleRow title="Client approval required" desc="Clients approve creative before launch" checked={p.clientApproval} onChange={update('clientApproval')} />
            <ToggleRow title="Creative review process" desc="Internal review round before client review" checked={p.creativeReview} onChange={update('creativeReview')} />
            <Select label="Task assignment *" value={p.assignment} onChange={update('assignment')} options={ASSIGNMENT} />
          </Section>
          <Section title="Notification preferences" open={open === 'notify'} onToggle={() => toggle('notify')}>
            <ToggleRow title="Overdue task alerts" desc="Notify owners and their manager when a task slips" checked={p.overdueAlerts} onChange={update('overdueAlerts')} />
            <ToggleRow title="Approval reminders" desc="Nudge reviewers when work waits more than 24 hours" checked={p.approvalReminders} onChange={update('approvalReminders')} />
            <Select label="Email digest" value={p.digest} onChange={update('digest')} options={DIGEST} />
          </Section>
          <Section title="Dashboard preferences" open={open === 'dash'} onToggle={() => toggle('dash')}>
            <Select label="Default home view" value={p.dashView} onChange={update('dashView')} options={DASH_VIEWS} />
            <ToggleRow title="Show team workload" desc="Capacity bars for each teammate on the dashboard" checked={p.showWorkload} onChange={update('showWorkload')} />
          </Section>
        </>
      }
      actions={
        <>
          <BackButton onClick={onBack} />
          <div className="actions__right">
            <button type="button" className="link-btn" onClick={onNext}>Skip for now</button>
            <button type="button" className="btn btn--primary" onClick={onNext}>Continue</button>
          </div>
        </>
      }
    />
  )
}
