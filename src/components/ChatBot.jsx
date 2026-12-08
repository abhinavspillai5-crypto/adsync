import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useDemo } from '../demo/store.jsx'
import { CAMPAIGNS, CLIENTS, inr, num, person, project, client } from '../demo/data.js'

// Demo-only assistant. It answers from the in-memory sample data with simple keyword rules:
// no network call, no API key, nothing typed here or attached here leaves the browser.
const AGENCY = 'Adsync'

const FEATURES = [
  { ico: '✓', title: 'Tasks & deadlines', text: 'What is due today, what is overdue' },
  { ico: '◎', title: 'Approvals', text: 'What is waiting on a sign-off' },
  { ico: '₹', title: 'Budgets & clients', text: 'Spend, retainers, client health' },
  { ico: '↗', title: 'Campaign results', text: 'Reach, clicks and spend by channel' },
]
const SUGGESTIONS = ['What is due today?', 'Which projects are at risk?', 'Any approvals waiting?', 'How are campaigns doing?']

const has = (q, ...w) => w.some((x) => q.includes(x))
const pn = (id) => project(id)?.name || 'a project'

function answer(raw, demo) {
  const q = raw.toLowerCase()
  const open = demo.tasks.filter((t) => t.status !== 'Done')
  if (has(q, 'due today', 'today')) {
    const t = open.filter((x) => x.dueKey === 0)
    return t.length
      ? { text: `${t.length} task${t.length > 1 ? 's are' : ' is'} due today:`, rows: t.map((x) => [x.title, `${pn(x.project)} · ${x.priority}`]) }
      : { text: 'Nothing is due today. Here is what is next:', rows: open.slice(0, 3).map((x) => [x.title, x.due]) }
  }
  if (has(q, 'overdue', 'late')) return { text: 'There is nothing overdue in the sample data. Closest deadlines:', rows: open.slice(0, 3).map((x) => [x.title, x.due]) }
  if (has(q, 'task', 'todo', 'to do', 'work')) {
    return { text: `${open.length} open tasks, ${open.filter((x) => x.priority === 'High').length} marked high priority:`, rows: open.filter((x) => x.priority === 'High').map((x) => [x.title, `${pn(x.project)} · ${x.due}`]) }
  }
  if (has(q, 'approv', 'sign-off', 'review')) {
    const a = demo.approvals.filter((x) => !x.decision)
    return a.length
      ? { text: `${a.length} items are waiting for approval:`, rows: a.map((x) => [`${x.title} ${x.version}`, `${x.stage} · ${client(x.client)?.name}`]) }
      : { text: 'All approvals are decided. Nice and clear.' }
  }
  if (has(q, 'risk', 'delay', 'behind')) {
    const r = demo.projects.filter((p) => p.status === 'At risk')
    return { text: r.length ? 'These projects need attention:' : 'No project is at risk right now.', rows: r.map((p) => [p.name, `${p.progress}% done · due ${p.due} · ${inr(p.spent)} of ${inr(p.budget)} spent`]) }
  }
  if (has(q, 'campaign', 'reach', 'click', 'ads')) {
    const live = CAMPAIGNS.filter((c) => c.status === 'Live')
    return { text: `${live.length} campaigns are live:`, rows: live.map((c) => [`${c.name} · ${c.channel}`, `${num(c.reach)} reach · ${inr(c.spend)} of ${inr(c.budget)}`]) }
  }
  if (has(q, 'client', 'retainer', 'health')) {
    const c = [...CLIENTS].sort((a, b) => b.retainer - a.retainer).slice(0, 4)
    return { text: 'Top clients by monthly retainer:', rows: c.map((x) => [x.name, `${inr(x.retainer)} · ${x.health}`]) }
  }
  if (has(q, 'budget', 'spend', 'money', 'cost')) {
    const b = demo.projects.reduce((s, p) => s + p.budget, 0); const s = demo.projects.reduce((n, p) => n + p.spent, 0)
    return { text: `Across ${demo.projects.length} projects, ${inr(s)} of ${inr(b)} is spent (${Math.round((s / b) * 100)}%).` }
  }
  if (has(q, 'project', 'status')) return { text: `${demo.projects.length} projects in total:`, rows: demo.projects.slice(0, 4).map((p) => [p.name, `${p.status} · ${p.progress}%`]) }
  if (has(q, 'team', 'who', 'workload')) { const l = person('kabir'); return { text: `The team is ${l ? 'led day to day by ' + l.name : 'small and busy'}. Open Team in the sidebar for workload.` } }
  if (has(q, 'hi', 'hello', 'hey')) return { text: `Hi! Ask me about tasks, approvals, projects, clients or campaigns.` }
  return { text: 'I only know the sample agency data in this demo. Try asking about tasks, approvals, projects at risk, clients, budgets or campaigns.' }
}

export default function ChatBot() {
  const demo = useDemo()
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState([])
  const [typing, setTyping] = useState(false)
  const [text, setText] = useState('')
  const log = useRef(null)
  const input = useRef(null)
  const up = useRef(null)
  const cam = useRef(null)
  const timer = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (!open) return undefined
    input.current?.focus({ preventScroll: true })
    const k = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open])
  useLayoutEffect(() => { const el = log.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }) }, [msgs, typing])

  const ask = (q) => {
    const t = q.trim()
    if (!t || typing) return
    setMsgs((m) => [...m, { from: 'me', text: t }])
    setText('')
    setTyping(true)
    timer.current = setTimeout(() => { setMsgs((m) => [...m, { from: 'bot', ...answer(t, demo) }]); setTyping(false) }, 650)
  }
  const attach = (e, kind) => {
    const f = e.target.files?.[0]; e.target.value = ''
    if (!f) return
    setMsgs((m) => [...m, { from: 'me', text: `${kind}: ${f.name}` }, { from: 'bot', text: 'Got it. In this public demo the file stays on your device and is not uploaded or analysed. In the full product I would read the brief and create tasks from it.' }])
  }

  return (
    <div className="cb">
      {open && (
        <section className="cb-panel" role="dialog" aria-label={`${AGENCY} assistant`}>
          <header className="cb-head">
            <img src="/assets/chat-icon.svg" alt="" className="cb-head__logo" />
            <h2>{AGENCY}</h2>
            <button type="button" className="cb-x" aria-label="Close assistant" onClick={() => setOpen(false)}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
            </button>
          </header>
          <div className="cb-body" ref={log} aria-live="polite">
            {!msgs.length && (
              <div className="cb-intro">
                <img src="/assets/chat-icon.svg" alt="" className="cb-hero" />
                <p className="cb-hello">Hey! I’m the <b>{AGENCY} assistant</b> — your agency sidekick. Ask me anything about your work and I’ll find it.</p>
                <ul className="cb-feats">
                  {FEATURES.map((f) => (
                    <li key={f.title}><span aria-hidden="true">{f.ico}</span><b>{f.title}</b><small>{f.text}</small></li>
                  ))}
                </ul>
                <div className="cb-sugs">
                  {SUGGESTIONS.map((s) => <button key={s} type="button" onClick={() => ask(s)}>{s}</button>)}
                </div>
                <div className="cb-cards">
                  <button type="button" onClick={() => up.current?.click()}>Upload a brief<i aria-hidden="true">↑</i></button>
                  <button type="button" onClick={() => cam.current?.click()}>Take a photo<i aria-hidden="true">◉</i></button>
                </div>
                <p className="cb-demo">Demo assistant · answers come from sample data only</p>
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={`cb-msg cb-msg--${m.from}`}>
                <p>{m.text}</p>
                {m.rows && <ul>{m.rows.map(([a, b]) => <li key={a + b}><b>{a}</b><small>{b}</small></li>)}</ul>}
              </div>
            ))}
            {typing && <div className="cb-msg cb-msg--bot cb-typing" aria-label="Typing"><span /><span /><span /></div>}
          </div>
          <form className="cb-bar" onSubmit={(e) => { e.preventDefault(); ask(text) }}>
            <input ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message..." aria-label="Message" maxLength={200} />
            <button type="button" className="cb-round" aria-label="Attach a photo or file" onClick={() => up.current?.click()}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 4h-5L8 6H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3z" /><circle cx="12" cy="13" r="3.5" /></svg>
            </button>
            <button type="submit" className="cb-round cb-send" aria-label="Send" disabled={!text.trim() || typing}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4z" /><path d="M22 2 11 13" /></svg>
            </button>
          </form>
          <input ref={up} type="file" hidden accept="image/*,.pdf,.doc,.docx,.txt" onChange={(e) => attach(e, 'Brief')} />
          <input ref={cam} type="file" hidden accept="image/*" capture="environment" onChange={(e) => attach(e, 'Photo')} />
        </section>
      )}
      <button type="button" className={`cb-fab${open ? ' is-open' : ''}`} aria-label={open ? 'Close assistant' : `Open ${AGENCY} assistant`} aria-expanded={open} data-tip={open ? undefined : `Ask ${AGENCY}`} data-tip-side="top" onClick={() => setOpen((v) => !v)}>
        <img src="/assets/chat-icon.svg" alt="" />
      </button>
    </div>
  )
}
