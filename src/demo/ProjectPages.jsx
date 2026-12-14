import { useState } from 'react'
import Poster, { CAMPAIGN_POSTER } from '../components/Poster.jsx'
import { CAMPAIGNS, CLIENTS, TODAY, byId, client, inr, num, person, project } from './data.js'
import { useDemo } from './store.jsx'
import { CampaignPerformance } from './PerfCharts.jsx'

// Figma "pages" section: "Empty / New project" (1246:12384) and "Campaign detail" (1246:12539).
// Both sit in the dashboard's main column, inside the same gradient-edged panel as the other
// demo pages. Content comes from the demo data; nothing is sent anywhere.

const A = (f) => `./assets/pages/${f}`

// Hero card shared by both frames: title + sub on the left, actions on the right, with the
// Figma header glow behind the translucent card.
function Hero({ title, sub, children }) {
  return (
    <header className="pg-hero">
      <img className="pg-hero__glow" src={A('header-glow.svg')} alt="" width="1125" height="187" />
      <div className="pg-hero__text">
        <h1 id="step-title" tabIndex={-1}>{title}</h1>
        <p>{sub}</p>
      </div>
      <div className="pg-hero__actions">{children}</div>
    </header>
  )
}

// ---------- Empty / New project ----------
const STEPS = [
  ['Add your first client', 'clients'],
  ['Create your first advertising project', null],
  ['Invite your team', 'team'],
  ['Set up approval workflows', 'approvals'],
  ['Connect publishing or advertising channels', 'publishing'],
]

export function NewProjectPage({ go }) {
  const { projects, addProject, filters } = useDemo()
  const preset = CLIENTS.find((c) => c.name === filters.client)?.id || CLIENTS[0].id
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [cl, setCl] = useState(preset)
  const created = projects.some((p) => p.demo)
  const done = [false, created, false, false, false]

  const create = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    const id = `p-demo-${Date.now()}`
    addProject({ id, name: name.trim(), client: cl, status: 'Planning', due: '15 Dec 2026', start: '11 Nov 2026', progress: 0, budget: 100000, spent: 0, lead: 'abhi', team: ['abhi'] })
    go(`projects/${id}`)
  }

  return (
    <section className="dp pg" aria-labelledby="step-title">
      <Hero title="New project" sub="Start something new for a client.">
        <button type="button" className="pg-btn pg-btn--white" onClick={() => go('')}>Back to dashboard</button>
      </Hero>

      <div className="pg-empty">
        <span className="pg-empty__icon"><img src={A('icon-folder.svg')} alt="" width="28" height="28" /></span>
        <h2>{projects.length ? 'Start a new project' : 'No projects yet'}</h2>
        <p>Create your first project to add tasks, assets and campaigns.</p>
        {open ? (
          <form className="pg-form" onSubmit={create}>
            <label className="dp-field"><span>Project name</span>
              <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Diwali Gift Guide" maxLength={60} />
            </label>
            <label className="dp-field"><span>Client</span>
              <select value={cl} onChange={(e) => setCl(e.target.value)}>{CLIENTS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            </label>
            <small>Demo only: the project stays in this browser tab and disappears on reload.</small>
            <div className="pg-form__actions">
              <button type="button" className="pg-btn pg-btn--white" onClick={() => setOpen(false)}>Cancel</button>
              <button type="submit" className="pg-btn pg-btn--dark" disabled={!name.trim()}>
                Create project <img src={A('icon-plus.svg')} alt="" width="16" height="16" />
              </button>
            </div>
          </form>
        ) : (
          <button type="button" className="pg-btn pg-btn--dark pg-btn--big" onClick={() => setOpen(true)}>
            Create project <img src={A('icon-plus.svg')} alt="" width="16" height="16" />
          </button>
        )}
      </div>

      <div className="pg-card pg-steps">
        <h2>Getting started · {done.filter(Boolean).length} of {STEPS.length} done</h2>
        <ul>
          {STEPS.map(([label, path], i) => (
            <li key={label} className={done[i] ? 'is-done' : ''}>
              <button type="button" onClick={() => (path ? go(path) : setOpen(true))}>
                <img src={A('icon-ok.svg')} alt="" width="18" height="18" />
                <span>{label}</span>
                {done[i] && <span className="sr-only">(done)</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// ---------- Campaign detail ----------
// Reach chart bars from the Figma frame: [asset, height, mirrored]
const BARS = [
  ['b2095', 21.428], ['542cb', 42.856], ['a34a3', 59.522], ['21bf5', 35.713], ['6f177', 26.19],
  ['4a321', 26.19, 1], ['43d5d', 35.713, 1], ['ef0f1', 66.665, 1], ['9fa63', 59.522, 1], ['326c5', 71.426, 1],
  ['9fa63', 59.522, 1], ['39815', 99.997, 1], ['b6f02', 33.332, 1], ['ef0f1', 66.665, 1], ['2202f', 85.712, 1], ['c730d', 83.331, 1],
]

export function Metric({ icon, label, value, note, big, tone, children }) {
  return (
    <div className="pg-kpi">
      <img className="pg-kpi__card" src={A('kpi-card.svg')} alt="" width="252.482" height="199.628" />
      <img className="pg-kpi__tab" src={A('kpi-tab.svg')} alt="" width="183.67" height="38.7" />
      <span className="pg-kpi__icon"><img src={A(icon)} alt="" width="24" height="24" /></span>
      <h3 className={big ? 'is-big' : ''}>{label}</h3>
      <strong>{value}</strong>
      {children}
      {note && <small className={tone ? `is-${tone}` : ''}>{note}</small>}
    </div>
  )
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
function daysLeft(end) {
  const [d, m] = end.split(' ')
  const [td, tm, ty] = TODAY.replace(/^\w+, /, '').split(' ') // 'Wed, 11 Nov 2026'; parsed by hand for Safari
  const today = new Date(Number(ty), MONTHS.indexOf(tm), Number(td))
  const at = new Date(Number(ty), MONTHS.indexOf(m), Number(d))
  return Math.round((at - today) / 86400000)
}
const shortName = (id) => {
  const p = person(id)
  if (!p) return '—'
  const [first, last] = p.name.split(' ')
  return id === 'abhi' ? first : `${first} ${last?.[0] || ''}`.trim()
}
const shortDue = (due) => (due.startsWith('Today') ? 'Today' : due.startsWith('Tomorrow') ? 'Tomorrow' : due.replace(/^\w+, /, '').replace(/ \d{4}$/, ''))
function taskState(t) {
  if (t.status === 'Done') return ['Done', 'green']
  if (t.status === 'In review') return ['In review', 'orange']
  if (t.dueKey === 0) return ['Due today', 'red']
  return ['On track', 'green']
}

export function CampaignDetailPage({ id, go, notify, notFound }) {
  const { tasks, approvals } = useDemo()
  const c = byId(CAMPAIGNS, id)
  if (!c) return notFound
  const p = project(c.project)
  const owner = person(p?.lead)
  const used = Math.min(100, Math.round((c.spend / c.budget) * 100))
  const left = daysLeft(c.end)
  const pending = approvals.filter((a) => a.project === c.project && !a.decision)
  const approval = pending.some((a) => a.stage === 'Client review') ? 'Client approval required'
    : pending.length ? 'Internal review pending' : 'No approvals pending'
  const rows = tasks.filter((t) => t.project === c.project)
  const off = (what) => notify(`${what} is turned off in the public demo`)

  return (
    <section className="dp pg" aria-labelledby="step-title">
      <Hero title={c.name} sub={`${c.channel} · ${c.status.toLowerCase()} · ${c.progress}% complete`}>
        <button type="button" className="pg-btn pg-btn--outline" onClick={() => off('Sharing access')}>
          <img src={A('icon-share.svg')} alt="" width="16" height="16" />Share access
        </button>
        <button type="button" className="pg-btn pg-btn--dark" onClick={() => off('Editing campaigns')}>
          <img src={A('icon-edit.svg')} alt="" width="16" height="16" />Edit campaign
        </button>
      </Hero>

      {CAMPAIGN_POSTER[c.id] && <div className="pg-cover"><Poster ratio="wide" className="poster--wide" {...CAMPAIGN_POSTER[c.id]} label={`${c.name} campaign cover`} /><Poster className="poster--card" {...CAMPAIGN_POSTER[c.id]} label="" /></div>}

      <div className="pg-kpis">
        <Metric icon="icon-chart.svg" label="Reach" big value={c.reach ? num(c.reach) : '—'} note={c.clicks ? `${num(c.clicks)} clicks` : 'Not started'}>
          <span className="pg-chart" aria-hidden="true">
            {BARS.map(([b, h, flip], i) => (
              <img key={i} src={A(`bar-${b}.svg`)} alt="" width="4.969" height={h} className={flip ? 'is-flip' : ''} />
            ))}
          </span>
        </Metric>
        <Metric icon="icon-budget.svg" label="Budget used" value={inr(c.spend)}>
          <small className="pg-kpi__of">of {inr(c.budget)}</small>
          <span className="pg-track" role="meter" aria-label="Budget used" aria-valuenow={used} aria-valuemin={0} aria-valuemax={100}>
            <i style={{ width: `${used}%` }} />
          </span>
        </Metric>
        <Metric icon="icon-owner.svg" label="Owner" value={owner ? owner.name.split(' ')[0] : '—'} note={owner?.role || 'Unassigned'} />
        <Metric icon="icon-cal.svg" label="Ending date" value={c.end} note={left > 0 ? `${left} day${left === 1 ? '' : 's'} left` : left === 0 ? 'Ends today' : 'Ended'} />
      </div>

      <div className="pg-section"><h2>Performance</h2></div>
      <CampaignPerformance c={c} />

      <div className="pg-section"><h2>Details</h2></div>
      <dl className="pg-card pg-details">
        <div><dt>Client</dt><dd>{client(c.client)?.name}</dd></div>
        <div><dt>Channel</dt><dd>{c.channel}</dd></div>
        <div><dt>Next step</dt><dd>{c.next} · {c.nextDue}</dd></div>
        <div><dt>Approval</dt><dd>{approval}</dd></div>
      </dl>

      <div className="pg-section">
        <h2>Campaign tasks</h2>
        <button type="button" className="pg-link" onClick={() => go('tasks')}>Open board →</button>
      </div>
      <div className="pg-card pg-table" role="table" aria-label="Campaign tasks">
        <div className="pg-table__row pg-table__head" role="row">
          <span role="columnheader">Task</span><span role="columnheader">Owner</span><span role="columnheader">Due</span><span role="columnheader">Status</span>
        </div>
        {rows.map((t) => {
          const [label, tone] = taskState(t)
          return (
            <button type="button" key={t.id} className="pg-table__row" role="row" onClick={() => go(`tasks/${t.id}`)}>
              <span role="cell">{t.title}</span>
              <span role="cell">{shortName(t.people[0])}</span>
              <span role="cell">{shortDue(t.due)}</span>
              <span role="cell"><em className={`pg-status pg-status--${tone}`}>{label}</em></span>
            </button>
          )
        })}
        {!rows.length && <p className="pg-table__empty">No tasks for this campaign yet.</p>}
      </div>
    </section>
  )
}
