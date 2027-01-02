import BrandArt from '../components/BrandArt.jsx'
import { atRisk, blocker, firstName, fromRow, holdUps, lateDays, shiftDue, slipDays, unlockedBy, waiters } from './chain.js'
import TaskDetail from './TaskDetail.jsx'
import RealTaskDetail from './RealTaskDetail.jsx'
import BrandLookEditor from '../components/BrandLookEditor.jsx'
import { autoLook, presetLook, lookOf } from '../components/BrandArt.jsx'
import { ASSET_POSTER, CAMPAIGN_POSTER } from '../components/Poster.jsx'
import CoverArt, { CoverThumb } from '../components/CoverArt.jsx'
import AssetPreview from './AssetPreview.jsx'
import MyData, { SECTIONS as REAL_SECTIONS, KEY as REAL_KEY, Form as AddForm } from './MyData.jsx'
import { useRealData } from './realData.js'
import { SampleNewTask, RealNewTask } from './NewTask.jsx'
import { friendly, getSession, myCard, portal } from '../lib/supabase.js'
import { isValidElement, useCallback, useEffect, useRef, useState } from 'react'
import {
  ASSETS, CAMPAIGNS, CLIENTS, INVOICES as ALL_INVOICES, PROJECTS, PUBLISHING, REPORTS as ALL_REPORTS, REVENUE, SCHEDULE, STRATEGY, TEAM, TODAY, WORKLOAD,
  byId, client, inr, num, person, project,
} from './data.js'
import Calendar from './Calendar.jsx'
import { CompareCampaigns } from './PerfCharts.jsx'
import { AgencyMeetings, MeetingForm, MeetingList } from './MeetingParts.jsx'
import { useMeetings, whenText } from './meetings.js'
import { AgencyExtras, ExtraList } from './ExtraParts.jsx'
import { extras, money, totals, useExtras } from './extras.js'
import { clientHealth, healthInputFromRows } from './health.js'
import { BLOCKERS, MIN_ANSWERS as pulseMin, MOODS, pulse, summary as pulseSummary, useAnswered, usePulse } from './pulse.js'
import { ProfitCard, ProfitChip, profitWatch } from './ProfitParts.jsx'
import { projectProfit } from './profit.js'
import { HealthCard, HealthDial } from './HealthParts.jsx'
import { Thread, Timeline } from './ApprovalParts.jsx'
import ProofRoom from './ProofRoom.jsx'
import RealProof from './RealProof.jsx'
import { addSamples, removeSamples } from './samples.js'
import TeamList from '../components/TeamList.jsx'
import SendDesign from './SendDesign.jsx'
import TeamTaskDetail from './TeamTaskDetail.jsx'
import { DecisionLine, DecisionTrail, ReopenBox, ShareLinkBox } from './ApprovalDecision.jsx'
import Requests from './Requests.jsx'
import { CampaignRow as MyCampaigns, StatCard, Workload } from './Board.jsx'
import { OwnTop, Schedule as PhoneSchedule, TaskDeck as PhoneDeck, useIsMobile } from '../screens/dashboard/MobileHome.jsx'
import { tally, usePins } from './pins.js'
import SendDialog from './SendDialog.jsx'
import { invoiceCsv, invoicePdf, reportCsv, reportPdf, reportsCsv } from './exporters.js'
import { useDemo } from './store.jsx'
import { Flash, MiddleText } from '../components/Flash.jsx'
import { ACTIONS, ACTION_LABELS, CAPACITY, CLIENT_ROLE_CLIENT, capToDate, MAX_ENTRY_HOURS, PAGE_ACCESS, canPage, ROLES, ROLE_KEYS, WEEK, fmtH, hoursOf, utilOf } from './roles.js'
import { CampaignDetailPage, Metric, NewProjectPage } from './ProjectPages.jsx'

// Release-2 screens for the public demo. They reuse the dashboard's own vocabulary:
// white 18–24px cards on the soft #f7f7f7 panel, black filter pills, blue links,
// the brand gradient for progress, and the status colours from the Figma frame.

const D = (f) => `./assets/dash/${f}`
const face = (id) => {
  const p = person(id)
  return p ? D(`${p.avatar}.png`) : D('avatar-b.png')
}

// ---------- building blocks ----------
export function Page({ title, sub, actions, children, back }) {
  return (
    <section className="dp" aria-labelledby="step-title">
      {back && <button className="dp-back" onClick={back.go}>← {back.label}</button>}
      <header className="dp-head">
        <div>
          <h1 id="step-title" tabIndex={-1}>{title}</h1>
          {sub && <p>{sub}</p>}
        </div>
        {actions && <div className="dp-head__actions">{actions}</div>}
      </header>
      {children}
    </section>
  )
}
export const Card = ({ title, link, children, className = '' }) => (
  <div className={`dp-card ${className}`}>
    {(title || link) && (
      <div className="dp-card__head">
        {title && <h2>{title}</h2>}
        {link && <button className="dp-link" onClick={link.go}>{link.label} <span aria-hidden="true">→</span></button>}
      </div>
    )}
    {children}
  </div>
)
const TONE = {
  Late: 'red', Healthy: 'green', Watch: 'orange',
  Live: 'green', Approved: 'green', Paid: 'green', Done: 'green', Sent: 'green', 'On track': 'green', Completed: 'green', Scheduled: 'blue',
  'In review': 'orange', 'Client review': 'orange', 'Internal review': 'violet', 'In progress': 'blue', Planning: 'violet', Draft: 'grey',
  'To do': 'grey', Due: 'blue', 'Waiting approval': 'orange', 'Waiting for you': 'orange', 'Waiting on client': 'orange', 'Needs attention': 'orange', 'At risk': 'red', Overdue: 'red',
  'Changes requested': 'red', Requested: 'orange', Confirmed: 'green', Declined: 'red', High: 'red', Medium: 'orange', Low: 'grey',
}
export const Badge = ({ children }) => <span className={`dp-badge dp-badge--${TONE[children] || 'grey'}`}>{children}</span>
const Faces = ({ ids, max = 4 }) => (
  <span className="dp-faces">
    {ids.slice(0, max).map((id) => <img key={id} src={face(id)} alt={person(id)?.name || ''} title={person(id)?.name} />)}
    {ids.length > max && <b>+{ids.length - max}</b>}
  </span>
)
const Bar = ({ value, tone }) => (
  <span className={`dp-bar${tone ? ` dp-bar--${tone}` : ''}`} role="meter" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
    <i style={{ width: `${Math.min(100, value)}%` }} />
  </span>
)
// KPI card: the same Figma card as the dashboard home (tab, gradient icon tile, big number,
// progress bar) so every page's figures look like the home screen's.
const KPI_ICON = [
  [/risk/i, 'icon-alert.svg'],
  [/overdue|outstanding|hours|late|draft|review/i, 'icon-clock.svg'],
  [/roas|strateg|goal/i, 'icon-target.svg'],
  [/nps|satisf/i, 'icon-star.svg'],
  [/collected|paid|on-time|delivery|progress|utili[sz]ation|tasks?\b|approval|approved|decision|sent\b/i, 'icon-check.svg'],
  [/budget|spend|revenue|retainer|invoice|cost/i, 'icon-budget.svg'],
  [/campaign|reach|click|conversion|analytics|report/i, 'icon-chart.svg'],
  [/project|asset/i, 'icon-folder.svg'],
  [/due|date|end|schedule/i, 'icon-cal.svg'],
]
const kpiIcon = (label) => (KPI_ICON.find(([re]) => re.test(label)) || [, 'icon-owner.svg'])[1]
const Stat = ({ label, value, note, tone: wanted, meter }) => {
  const tone = /^₹?0(\s|$)/.test(String(value)) ? undefined : wanted // red and green only when there is something to say
  const bar = isValidElement(note) ? note.props : meter != null ? { value: meter, tone: tone === 'red' ? 'red' : undefined } : null
  return (
    <Metric icon={kpiIcon(label)} label={label} value={value} note={bar && meter == null ? null : note} tone={tone}>
      {bar && (
        <span className="pg-track" role="meter" aria-label={label} aria-valuenow={bar.value} aria-valuemin={0} aria-valuemax={100}>
          <i style={{ width: `${Math.min(100, bar.value)}%`, ...(bar.tone === 'red' ? { background: '#e5484d' } : null) }} />
        </span>
      )}
    </Metric>
  )
}
export function Tabs({ value, options, onChange, label }) {
  return (
    <div className="dp-tabs" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o} role="tab" aria-selected={value === o} className={value === o ? 'is-on' : ''} onClick={() => onChange(o)}>{o}</button>
      ))}
    </div>
  )
}
function Select({ value, options, onChange, label }) {
  return (
    <label className="dp-select">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  )
}
export const Empty = ({ children }) => <p className="dp-empty">{children}</p>
const Locked = ({ children = 'Disabled in the public demo' }) => <span className="dp-locked">🔒 {children}</span>

// Filters shared with the dashboard's hero pills
function useClientFilter() {
  const { filters, setFilter } = useDemo()
  const names = ['All clients', ...CLIENTS.map((c) => c.name)]
  const match = (clientId) => filters.client === 'All clients' || client(clientId)?.name === filters.client
  const control = <Select label="Client" value={filters.client} options={names} onChange={(v) => setFilter('client', v)} />
  return { match, control }
}

// ---------- Clients ----------
// Shared bits for the pages that show a signed-in agency's real data.
function PendingPage({ title }) { return <Page title={title}><Card><p className="dp-muted">Loading your workspace…</p></Card></Page> }
// "+ New …" button and its panel; a saved row is added straight into the page.
function useAdd(section, real, label) {
  const [open, setOpen] = useState(false)
  const { rows, append } = real
  const sec = REAL_SECTIONS[section]
  const parents = sec.needsProject ? rows.projects : rows.clients
  const need = (sec.needsClient || sec.needsProject) && !parents.length
  const button = <button className="dp-pill dp-pill--light" aria-expanded={open} onClick={() => setOpen((v) => !v)}>{open ? 'Close' : label}</button>
  const panel = open && (
    <div className="nt-form">
      {need
        ? <p className="dp-muted">{sec.needsProject ? 'Add a project first, then you can add tasks to it.' : 'Add a client first (Clients page), then come back.'}</p>
        : <AddForm key={section} sec={sec} clients={rows.clients} parents={parents} onAdd={async (row) => { append(REAL_KEY[section], await portal.add(sec.table, row)); setOpen(false) }} />}
    </div>
  )
  return { button, panel }
}
// A status dropdown that saves straight to the row.
function RealStatus({ real, table, keyName, row, options, field = 'status', label }) {
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const change = async (v) => {
    setBusy(true); setErr('')
    try { real.replace(keyName, await portal.change(table, row.id, { [field]: v })) } catch (e) { setErr(friendly(e).text) } finally { setBusy(false) }
  }
  return (
    <span className="rs-wrap">
      <select className="md-status" aria-label={label} value={row[field]} disabled={busy} onChange={(e) => change(e.target.value)}>
        {[...new Set([row[field], ...options])].map((o) => <option key={o}>{o}</option>)}
      </select>
      {err && <small className="md-err" role="alert">{err}</small>}
    </span>
  )
}
const shortName = (n) => (n.length <= 18 ? n : n.slice(0, 19).replace(/\s+\S*$/, '').slice(0, 18)) // whole words
function RealClients({ rows, go, real }) {
  const tools = real.workspace?.preferences?.more === true
  const add = useAdd('Clients', real, 'New client +')
  const [q, setQ] = useState('')
  const list = rows.clients.filter((c) => `${c.name} ${c.industry || ''}`.toLowerCase().includes(q.toLowerCase()))
  const owed = (id) => rows.invoices.filter((i) => i.client_id === id && i.status !== 'Paid').reduce((n, i) => n + Number(i.amount_inr || 0), 0)
  const [xr, setXr] = useState([])
  useEffect(() => { portal.loadExtras().then(setXr) }, [])
  const hin = healthInputFromRows(rows, xr)
  const hs = Object.fromEntries(rows.clients.map((c) => [c.id, clientHealth(c.id, hin)]))
  const [open, setOpen] = useState('')
  const [lookFor, setLookFor] = useState('')
  const [lookBusy, setLookBusy] = useState(false)
  const [lookErr, setLookErr] = useState('')
  const saveLook = async (c, l) => {
    setLookBusy(true); setLookErr('')
    try {
      real.replace('clients', await portal.change('portal_clients', c.id, { brand_a: l.a, brand_b: l.b, brand_pattern: l.pattern, brand_mark: l.mark, brand_label: l.name }))
      setLookFor('')
    } catch (e) { setLookErr(friendly(e).text) } finally { setLookBusy(false) }
  }
  const watch = list.filter((c) => hs[c.id].score < 75).sort((a, b) => hs[a.id].score - hs[b.id].score)
  return (
    <Page title="Clients" sub={`${rows.clients.length} ${rows.clients.length === 1 ? "client" : "clients"}`}
      actions={<>{add.button}<input className="dp-search" type="search" placeholder="Filter clients…" aria-label="Filter clients" value={q} onChange={(e) => setQ(e.target.value)} /></>}>
      {add.panel}
      {tools && watch.length > 0 && (
        <Card title="Needs attention first">
          <div className="hl-watch">
            {watch.map((c) => (
              <button key={c.id} type="button" aria-expanded={open === c.id} onClick={() => setOpen(open === c.id ? '' : c.id)}>
                <HealthDial score={hs[c.id].score} size={44} />
                <span><b>{c.name}</b><small>{hs[c.id].reasons[0]?.text}</small></span>
              </button>
            ))}
          </div>
        </Card>
      )}
      {open && hs[open] && <Card title={`Client health · ${rows.clients.find((c) => c.id === open)?.name || ''}`}><HealthCard h={hs[open]} /></Card>}
      {lookFor && rows.clients.find((c) => c.id === lookFor) && (() => {
        const c = rows.clients.find((x) => x.id === lookFor)
        return (
          <Card title={`Brand look · ${c.name}`}>
            {lookErr && <p className="md-err" role="alert">{lookErr}</p>}
            <BrandLookEditor key={c.id} initial={lookOf(c) || autoLook(c.name)} defaultName={c.name} busy={lookBusy} onSave={(l) => saveLook(c, l)} onClose={() => setLookFor('')} />
          </Card>
        )
      })()}
      <div className="dp-grid dp-grid--3">
        {list.map((c) => (
          <div key={c.id} className="dp-card dp-clientcard">
            <span className="dp-clientcover"><BrandArt brand={c.brand || 'monsoon'} look={lookOf(c)} name={lookOf(c) ? undefined : shortName(c.name)} /></span>
            <span className="dp-client">
              <span className="dp-mono" style={{ background: '#8f8bf6' }}>{c.name[0]}</span>
              <span><b>{c.name}</b><small>{c.industry || 'No industry set'}</small></span>
              {c.is_sample && <Badge>Sample</Badge>}
            </span>
            {tools && <span className="dp-row"><span>Campaigns</span><b>{rows.campaigns.filter((x) => x.client_id === c.id).length}</b></span>}
            <span className="dp-row"><span>Awaiting approval</span><b>{rows.approvals.filter((x) => x.client_id === c.id && !x.decision).length}</b></span>
            {tools && <span className="dp-row"><span>Unpaid invoices</span><b>{inr(owed(c.id))}</b></span>}
            <button type="button" className="dp-row hl-row" aria-expanded={lookFor === c.id} onClick={() => { setLookFor(lookFor === c.id ? '' : c.id); setLookErr('') }}><span>Brand look</span><span className="dp-link">{lookOf(c) ? 'Edit colours' : 'Set colours'}</span></button>
            {tools && <button type="button" className="dp-row hl-row" aria-expanded={open === c.id} onClick={() => setOpen(open === c.id ? '' : c.id)}><span>Health</span><span className="hl-mini"><HealthDial score={hs[c.id].score} size={34} /><Badge>{hs[c.id].band.key}</Badge></span></button>}
          </div>
        ))}
        {!list.length && <Empty>{rows.clients.length ? `No clients match “${q}”.` : 'No clients yet. Press “New client +” to add your first one.'}</Empty>}
      </div>
      <p className="dp-note">Deleting is in <button className="dp-inline" onClick={() => go('my-data')}>My data</button>.{tools && <> Invite the client to their <a className="dp-inline" href="#client-portal">client portal</a>.</>}</p>
    </Page>
  )
}
function Clients({ go }) {
  const real = useRealData()
  const { role } = useDemo()
  if (real.loading) return <PendingPage title="Clients" />
  if (real.rows && role !== 'client') return <RealClients rows={real.rows} real={real} go={go} />
  return <SampleClients go={go} />
}
function SampleClients({ go }) {
  const { projects, tasks, approvals } = useDemo()
  const xs = useExtras()
  const hs = Object.fromEntries(CLIENTS.map((c) => [c.id, clientHealth(c.id, { tasks, approvals, projects, invoices: ALL_INVOICES, extras: xs })]))
  const watch = CLIENTS.filter((c) => hs[c.id].score < 75).sort((a, b) => hs[a.id].score - hs[b.id].score)
  const [q, setQ] = useState('')
  const list = CLIENTS.filter((c) => `${c.name} ${c.industry} ${c.city}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <Page title="Clients" sub={`${CLIENTS.length} active clients · sample data`}
      actions={<input className="dp-search" type="search" placeholder="Filter clients…" aria-label="Filter clients" value={q} onChange={(e) => setQ(e.target.value)} />}>
      {watch.length > 0 && (
        <Card title="Needs attention first">
          <div className="hl-watch">
            {watch.map((c) => (
              <button key={c.id} type="button" onClick={() => go(`clients/${c.id}`)}>
                <HealthDial score={hs[c.id].score} size={44} />
                <span><b>{c.name}</b><small>{hs[c.id].reasons[0]?.text}</small></span>
              </button>
            ))}
          </div>
        </Card>
      )}
      <div className="dp-grid dp-grid--3">
        {list.map((c) => {
          const ps = projects.filter((p) => p.client === c.id && p.status !== 'Completed')
          return (
            <button key={c.id} className="dp-card dp-card--click dp-clientcard" onClick={() => go(`clients/${c.id}`)}>
              <span className="dp-clientcover"><CoverThumb id={`client-${c.id}`} fallback={<BrandArt brand={c.id} />} /></span>
              <span className="dp-client">
                <span className="dp-mono" style={{ background: c.color }}>{c.name[0]}</span>
                <span><b>{c.name}</b><small>{c.industry} · {c.city}</small></span>
              </span>
              <span className="dp-row"><span>Active projects</span><b>{ps.length}</b></span>
              <span className="dp-row"><span>Monthly retainer</span><b>{inr(c.retainer)}</b></span>
              <span className="dp-row"><span>Health</span><span className="hl-mini"><HealthDial score={hs[c.id].score} size={34} /><Badge>{hs[c.id].band.key}</Badge></span></span>
            </button>
          )
        })}
        {!list.length && <Empty>No clients match “{q}”.</Empty>}
      </div>
    </Page>
  )
}
function ClientDetail({ id, go, notify }) {
  const { projects, tasks, approvals, can, brandLooks, setBrandLook, clearBrandLook, saveEvent, addTask } = useDemo()
  const xs = useExtras()
  const [editLook, setEditLook] = useState(false)
  const c = client(id)
  if (!c) return <NotFound go={go} />
  const ps = projects.filter((p) => p.client === c.id)
  const cs = CAMPAIGNS.filter((x) => x.client === c.id)
  const inv = ALL_INVOICES.filter((i) => i.client === c.id)
  const open = tasks.filter((t) => project(t.project)?.client === c.id && t.status !== 'Done')
  return (
    <Page title={c.name} sub={`${c.industry} · ${c.city} · client since ${c.since}`} back={{ label: 'Clients', go: () => go('clients') }}
      actions={<><Badge>{clientHealth(c.id, { tasks, approvals, projects, invoices: ALL_INVOICES, extras: xs }).band.key}</Badge><a className="dp-pill dp-pill--light" href={`#portal/${c.id}`} target="_blank" rel="noreferrer">Preview client portal ↗</a></>}>
      <div className="pg-cover pg-cover--client"><CoverArt id={`client-${c.id}`} wide fallback={<BrandArt brand={c.id} />} label={`${c.name} brand cover`} /></div>
      {can('editCover') && (
        <div className="bl-bar">
          <button type="button" className="dp-pill dp-pill--light" aria-expanded={editLook} onClick={() => setEditLook((v) => !v)}>{editLook ? 'Close brand look' : 'Customise brand look'}</button>
          <small className="dp-muted">Colours, pattern and mark used on this client’s cards. Demo only, resets on reload.</small>
        </div>
      )}
      {editLook && can('editCover') && (
        <BrandLookEditor key={c.id} initial={brandLooks[c.id] || presetLook(c.id)} defaultName={c.name}
          onSave={(l) => { setBrandLook(c.id, l); setEditLook(false) }}
          onReset={brandLooks[c.id] ? () => { clearBrandLook(c.id); setEditLook(false) } : undefined}
          onClose={() => setEditLook(false)} />
      )}
      <div className="dp-grid dp-grid--4">
        <Stat label="Projects" value={ps.length} note={`${ps.filter((p) => p.status !== 'Completed').length} active`} />
        <Stat label="Campaigns" value={cs.length} note={`${cs.filter((x) => x.status === 'Live').length} live`} tone="green" />
        <Stat label="Retainer" value={inr(c.retainer)} note="per month" />
        <Stat label="Open tasks" value={open.length} note={`${open.filter((t) => t.priority === 'High').length} high priority`} tone="red" />
      </div>
      <div className="dp-grid dp-grid--2-1">
        <Card title="Projects">
          {ps.map((p) => <ProjectRow key={p.id} p={p} go={go} />)}
        </Card>
        <Card title="Contact">
          <div className="dp-kv"><span>Name</span><b>{c.contact}</b></div>
          <div className="dp-kv"><span>Role</span><b>{c.role}</b></div>
          <div className="dp-kv"><span>Email</span><b><MiddleText text={c.email} keep={10} /></b></div>
          <div className="dp-kv"><span>Account lead</span><b>{person(c.owner).name}</b></div>
          <p className="dp-note">Contact details are fictional demo data.</p>
        </Card>
      </div>
      <Card title="Client health"><HealthCard h={clientHealth(c.id, { tasks, approvals, projects, invoices: ALL_INVOICES, extras: xs })} /></Card>
      <Card title="Meetings" link={{ label: 'All meetings', go: () => go('meetings') }}>
        <AgencyMeetings clientId={c.id} canSchedule={can('scheduleMeeting')} saveEvent={saveEvent} notify={notify} />
        <p className="dp-note">Clients ask for a meeting from their own portal; you confirm it here and it lands on the calendar. <a className="dp-link" href={`#portal/${c.id}`} target="_blank" rel="noreferrer">Open this client’s portal ↗</a></p>
      </Card>
      <Card title="Extra work" link={{ label: 'All extras', go: () => go('extras') }}>
        <AgencyExtras clientId={c.id} canQuote={can('quoteExtra')} addTask={addTask} notify={notify} />
        <p className="dp-note">Quote anything outside the agreed scope before starting. The client approves it in their portal.</p>
      </Card>
      <div className="dp-grid dp-grid--2">
        <Card title="Campaigns">
          {cs.length ? cs.map((x) => <CampaignRow key={x.id} c={x} go={go} />) : <Empty>No campaigns yet.</Empty>}
        </Card>
        <Card title="Invoices" link={{ label: 'Finance', go: () => go('invoices') }}>
          {inv.map((i) => (
            <div key={i.id} className="dp-line"><b>{i.id}</b><span>{i.issued}</span><span>{inr(i.amount)}</span><Badge>{i.status}</Badge></div>
          ))}
        </Card>
      </div>
    </Page>
  )
}

// ---------- Meetings ----------
// Agency: every client's requests and meetings. Client (demo role): their own brand, with a form to ask for one.
// Real client requests (supabase/meetings.sql). The database lets only the owner confirm or decline.
const isoToday = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD on the viewer's own calendar
function RealMeetings({ rows, notify }) {
  const [list, setList] = useState(null)
  const [msg, setMsg] = useState('')
  const load = useCallback(() => portal.loadMeetings().then((r) => { setList(r); setMsg('') }).catch((e) => setMsg(friendly(e).text)), [])
  useEffect(() => { load() }, [load])
  const names = Object.fromEntries(rows.clients.map((c) => [c.id, c.name]))
  const all = (list || []).filter((m) => names[m.client_id]).map((m) => ({ id: m.id, client: m.client_id, title: m.title, kind: m.kind, date: m.meet_on, time: m.meet_at, note: m.note, status: m.status, by: m.requested_by }))
  const today = isoToday()
  const waiting = all.filter((m) => m.status === 'Requested' && m.date >= today)
  const next = all.filter((m) => m.status === 'Confirmed' && m.date >= today)
  const past = all.filter((m) => !waiting.includes(m) && !next.includes(m)).reverse()
  const decide = async (m, status) => {
    setMsg('')
    try { await portal.change('portal_meetings', m.id, { status }); await load(); notify?.(`${status}. Tell ${names[m.client]}: ADSYNC doesn’t email them.`) } catch (e) { setMsg(friendly(e).text) }
  }
  return (
    <Page title="Meetings" sub={list ? `${waiting.length} waiting for you · ${next.length} coming up` : 'Requests from clients, and what is coming up'}>
      {msg && <p className="md-err" role="alert">{msg}</p>}
      {!list && !msg && <Card><p className="dp-muted">Loading meetings…</p></Card>}
      {list && (
        <>
          <Card title="Waiting for you"><MeetingList items={waiting} showClient names={names} onDecide={decide} empty="No requests waiting. Clients ask under “Meet with us” in their portal." /></Card>
          <Card title="Coming up"><MeetingList items={next} showClient names={names} empty="No confirmed meetings yet." /></Card>
          {past.length > 0 && <Card title="Past and declined"><MeetingList items={past} showClient names={names} /></Card>}
        </>
      )}
      <p className="dp-note">Clients see your answer in their portal. ADSYNC doesn’t email them or make call links yet.</p>
    </Page>
  )
}
function MeetingsPage(props) {
  const real = useRealData()
  const { role } = useDemo()
  if (real.loading) return <PendingPage title="Meetings" />
  if (real.rows && role !== 'client') return <RealMeetings rows={real.rows} notify={props.notify} />
  return <SampleMeetings {...props} />
}
function SampleMeetings({ notify }) {
  const { role, can, saveEvent } = useDemo()
  const mine = useMeetings(role === 'client' ? CLIENT_ROLE_CLIENT : undefined)
  const brand = client(CLIENT_ROLE_CLIENT)
  if (role === 'client') {
    return (
      <Page title="Meetings" sub={`Ask ${'the agency'} for a call or a visit · ${brand.name}`}>
        <div className="dp-grid dp-grid--2-1">
          <Card title="Your meetings"><MeetingList items={mine} empty="No meetings yet. Ask for one on the right." /></Card>
          <Card title="Request a meeting"><MeetingForm clientId={CLIENT_ROLE_CLIENT} mode="request" notify={notify} />
            <p className="dp-note">Your agency confirms a time, then it appears here.</p></Card>
        </div>
      </Page>
    )
  }
  const waiting = mine.filter((m) => m.status === 'Requested').length
  return (
    <Page title="Meetings" sub={`${waiting} waiting for you · ${mine.length} in total · sample data`}>
      <Card title="Requests and meetings"><AgencyMeetings canSchedule={can('scheduleMeeting')} saveEvent={saveEvent} notify={notify} /></Card>
    </Page>
  )
}

// ---------- Extra work (scope-creep guard) ----------
// Agency: quote anything outside the agreed scope and see what is waiting or approved. Client (demo role): approve or decline.
function SampleExtras({ notify }) {
  const { role, can, addTask } = useDemo()
  const all = useExtras(role === 'client' ? CLIENT_ROLE_CLIENT : undefined)
  const t = totals(all)
  if (role === 'client') {
    return (
      <Page title="Extra work" sub={`Quotes for work outside the agreed scope · ${client(CLIENT_ROLE_CLIENT).name}`}>
        <Card title="Quotes from your agency">
          <ExtraList items={all} onDecide={(x, s) => { if (extras.decide(x.id, s)) notify?.(`${s === 'Approved' ? 'Approved' : 'Declined'} (demo)`) }} empty="Nothing to approve. Your agency will quote any extra work here before starting it." />
          <p className="dp-note">Work only starts after you approve. Nothing is billed without your approval.</p>
        </Card>
      </Page>
    )
  }
  return (
    <Page title="Extra work" sub={`${money(t.waiting)} waiting for approval · ${money(t.approved)} approved · sample data`}>
      <div className="dp-grid dp-grid--3">
        <Stat label="Waiting for approval" value={money(t.waiting)} note={`${all.filter((x) => x.status === 'Quoted').length} quotes`} />
        <Stat label="Approved" value={money(t.approved)} note="Not yet invoiced" tone="green" />
        <Stat label="Quotes in total" value={t.count} note="Across all clients" />
      </div>
      <Card title="Extra-work quotes"><AgencyExtras canQuote={can('quoteExtra')} addTask={addTask} notify={notify} /></Card>
      <p className="dp-note">To quote new work, open a client and use “Quote extra work”. Approved quotes can be added to the task board in one click.</p>
    </Page>
  )
}

// Real data: the signed-in agency quotes extra work, sees what the client decided, and turns approved quotes into tasks.
function RealExtras({ real }) {
  const { rows, append } = real
  const [list, setList] = useState([])
  const [open, setOpen] = useState(false)
  const [f, setF] = useState(() => ({ client: rows.clients[0]?.id || '', project: '', title: '', detail: '', hours: '4', rate: (() => { try { return localStorage.getItem('adsync.rate') || '2500' } catch { return '2500' } })() }))
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState('')
  const load = () => portal.loadExtras().then(setList)
  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const projects = rows.projects.filter((p) => p.client_id === f.client && p.status !== 'Completed')
  const pid = projects.some((p) => p.id === f.project) ? f.project : projects[0]?.id || ''
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))
  const amount = Math.round((Number(f.hours) || 0) * (Number(f.rate) || 0))
  const mine = list.filter((x) => rows.clients.some((c) => c.id === x.client_id))
  const t = { waiting: mine.filter((x) => x.status === 'Quoted').reduce((a, x) => a + Number(x.amount), 0), approved: mine.filter((x) => x.status === 'Approved').reduce((a, x) => a + Number(x.amount), 0) }
  const cname = (id) => rows.clients.find((c) => c.id === id)?.name || 'Client'
  const pname = (id) => rows.projects.find((p) => p.id === id)?.name || 'Project'
  const send = async (e) => {
    e.preventDefault()
    if (!pid) return setErr('Add a project for this client first, on the Projects page.')
    if (f.title.trim().length < 2) return setErr('Give the extra work a short title.')
    const h = Number(f.hours), r = Number(f.rate)
    if (!(h >= 0.5 && h <= 200)) return setErr('Estimate between 0.5 and 200 hours.')
    if (!(r >= 500 && r <= 20000)) return setErr('The hourly rate should be between ₹500 and ₹20,000.')
    setBusy('new'); setErr('')
    try {
      await portal.add('portal_extras', { client_id: f.client, project_id: pid, title: f.title.trim().slice(0, 80), detail: f.detail.trim().slice(0, 300), hours: Math.round(h * 2) / 2, rate: Math.round(r) })
      try { localStorage.setItem('adsync.rate', String(Math.round(r))) } catch { /* ignore */ }
      setF((x) => ({ ...x, title: '', detail: '' })); setOpen(false); await load()
    } catch (x) { setErr(friendly(x).text) } finally { setBusy('') }
  }
  const withdraw = async (x) => { setBusy(x.id); setErr(''); try { await portal.change('portal_extras', x.id, { status: 'Withdrawn' }); await load() } catch (e) { setErr(friendly(e).text) } finally { setBusy('') } }
  const toTask = async (x) => {
    setBusy(x.id); setErr('')
    try { const task = await portal.add('portal_tasks', { project_id: x.project_id, title: `Extra: ${x.title}`.slice(0, 160) }); append('tasks', task); await portal.change('portal_extras', x.id, { task_id: task.id }); await load() } catch (e) { setErr(friendly(e).text) } finally { setBusy('') }
  }
  return (
    <Page title="Extra work" sub={`${money(t.waiting)} waiting for approval · ${money(t.approved)} approved`}
      actions={<button className="dp-pill dp-pill--light" aria-expanded={open} onClick={() => setOpen((v) => !v)}>{open ? 'Close' : 'Quote extra work +'}</button>}>
      {open && (
        <form className="mt-form dp-card" onSubmit={send} noValidate aria-label="Quote extra work">
          <div className="mt-row">
            <label className="dp-field"><span>Client</span><select value={f.client} onChange={(e) => setF((x) => ({ ...x, client: e.target.value, project: '' }))}>{rows.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
            <label className="dp-field"><span>Project</span><select value={pid} onChange={set('project')}>{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          </div>
          <label className="dp-field"><span>What extra did they ask for?</span><input value={f.title} maxLength={80} onChange={set('title')} placeholder="e.g. Three extra 15-second cut-downs" /></label>
          <label className="dp-field"><span>Details <small>(optional)</small></span><textarea rows={2} maxLength={300} value={f.detail} onChange={set('detail')} /></label>
          <div className="mt-row">
            <label className="dp-field"><span>Hours</span><input type="number" min="0.5" max="200" step="0.5" value={f.hours} onChange={set('hours')} /></label>
            <label className="dp-field"><span>Rate per hour (₹)</span><input type="number" min="500" max="20000" step="100" value={f.rate} onChange={set('rate')} /></label>
          </div>
          <p className="ex-sum" aria-live="polite"><b>{money(amount)}</b></p>
          <button type="submit" className="dp-pill" disabled={busy === 'new'}>{busy === 'new' ? 'Sending…' : 'Send quote to client'}</button>
        </form>
      )}
      {err && <p className="md-err" role="alert">{err}</p>}
      <Card title="Extra-work quotes">
        {mine.map((x) => (
          <div key={x.id} className="mt-item ex-item">
            <span className="mt-when"><b>{money(x.amount)}</b><small>{x.hours} h × {money(x.rate)}</small></span>
            <span className="mt-main"><b>{x.title}</b><small>{cname(x.client_id)} · {pname(x.project_id)}{x.detail ? ` · ${x.detail}` : ''}</small></span>
            <Badge>{x.status === 'Quoted' ? 'Waiting for approval' : x.status}</Badge>
            {(x.status === 'Quoted' || (x.status === 'Approved' && !x.task_id)) && (
              <span className="mt-acts">
                {x.status === 'Quoted' && <button type="button" className="dp-pill dp-pill--light" disabled={busy === x.id} onClick={() => withdraw(x)}>Withdraw</button>}
                {x.status === 'Approved' && <button type="button" className="dp-pill" disabled={busy === x.id} onClick={() => toTask(x)}>Add as a task</button>}
              </span>
            )}
          </div>
        ))}
        {!mine.length && <p className="dp-empty">No quotes yet. When a client asks for something new, quote it before starting.</p>}
      </Card>
    </Page>
  )
}
function ExtrasPage(props) {
  const real = useRealData()
  const { role } = useDemo()
  if (real.loading) return <PendingPage title="Extra work" />
  if (real.rows && role !== 'client') return <RealExtras real={real} />
  return <SampleExtras {...props} />
}

// ---------- Projects ----------
// "2 of 5 tasks done", counted from the live task list so it follows changes made on the board.
const taskLabel = (ts) => (ts.length ? `${ts.filter((t) => t.status === 'Done').length} of ${ts.length} task${ts.length === 1 ? '' : 's'} done` : 'No tasks yet')
function ProjectRow({ p, go }) {
  const { tasks, can } = useDemo()
  const xs = useExtras()
  const ts = tasks.filter((t) => t.project === p.id)
  return (
    <button className="dp-line dp-line--click" onClick={() => go(`projects/${p.id}`)}>
      <span className="dp-line__main"><b>{p.name}</b><small>{client(p.client).name} · due {p.due}</small></span>
      <span className="dp-line__bar"><Bar value={p.progress} /><small>{p.progress}% · {taskLabel(ts)}</small></span>
      {can('seeProfit') && <ProfitChip pr={projectProfit(p, xs)} />}
      <Badge>{p.status}</Badge>
    </button>
  )
}
const STATUSES = ['All', 'Live', 'In progress', 'In review', 'Planning', 'At risk', 'Ready for sign-off', 'Completed']
function RealProjects({ rows, go, real }) {
  const add = useAdd('Projects', real, 'New project +')
  const [sending, setSending] = useState('')
  const [soErr, setSoErr] = useState('')
  // Mark the project Ready for sign-off and create the final-delivery approval linked to it.
  const sendSignOff = async (p) => {
    setSending(p.id); setSoErr('')
    try {
      const saved = await portal.change('portal_projects', p.id, { status: 'Ready for sign-off' })
      real.replace('projects', saved)
      real.append('approvals', await portal.add('portal_approvals', { client_id: p.client_id, project_id: p.id, title: `Final delivery: ${p.name}`.slice(0, 160), kind: 'Project sign-off', version: 'Final', stage: 'Client review', requested_on: new Date().toISOString().slice(0, 10), note: 'Everything for this project is delivered. Please confirm you are happy to close it.' }))
    } catch (e) { setSoErr(friendly(e).text) } finally { setSending('') }
  }
  const [tab, setTab] = useState('All')
  const [costs, setCosts] = useState({})
  const [xr, setXr] = useState([])
  const [editing, setEditing] = useState('')
  const [draft, setDraft] = useState('')
  useEffect(() => { portal.loadCosts().then((r) => setCosts(Object.fromEntries(r.map((x) => [x.project_id, Number(x.spent_inr)])))); portal.loadExtras().then(setXr) }, [])
  const saveCost = async (p) => {
    const v = Math.round(Number(draft))
    if (!Number.isFinite(v) || v < 0 || v > 100000000) return setSoErr('Enter what the project has cost so far, as a number of rupees (0 or more).')
    setSoErr('')
    try { await portal.setCost(p.id, v); setCosts((c) => ({ ...c, [p.id]: v })); setEditing('') } catch (e) { setSoErr(friendly(e).text) }
  }
  // Same forecast as the demo. Progress here is the share of tasks marked Done; with no tasks it is unknown, so it counts as too early.
  const prof = (p) => {
    const n = rows.tasks.filter((t) => t.project_id === p.id).length
    const pct = n ? Math.round((rows.tasks.filter((t) => t.project_id === p.id && t.status === 'Done').length / n) * 100) : 0
    return projectProfit({ id: p.id, budget: Number(p.budget_inr || 0), spent: costs[p.id] || 0, progress: pct, status: p.status }, xr.map((x) => ({ project: x.project_id, status: x.status, amount: Number(x.amount) })))
  }
  const name = (id) => rows.clients.find((c) => c.id === id)?.name || 'Client'
  const tasksOf = (id) => rows.tasks.filter((t) => t.project_id === id)
  const doneOf = (id) => tasksOf(id).filter((t) => t.status === 'Done').length
  const all = rows.projects
  const list = all.filter((p) => tab === 'All' || p.status === tab)
  const active = all.filter((p) => p.status !== 'Completed')
  const risk = all.filter((p) => p.status === 'At risk').length
  const doneT = rows.tasks.filter((t) => t.status === 'Done').length
  const donePct = rows.tasks.length ? Math.round((doneT / rows.tasks.length) * 100) : 0
  return (
    <Page title="Projects" sub={`${active.length} active · ${risk} at risk`} actions={add.button}>
      {add.panel}
      {soErr && <p className="md-err" role="alert">{soErr}</p>}
      <div className="dp-grid dp-grid--4">
        <Stat label="Active projects" value={active.length} note={`${all.length} projects in total`} />
        <Stat label="At risk" value={risk} note={`${risk} of ${active.length} active projects`} tone="red" meter={active.length ? Math.round((risk / active.length) * 100) : 0} />
        <Stat label="Tasks done" value={`${doneT} of ${rows.tasks.length}`} note={`${donePct}% of all tasks complete`} tone="green" meter={donePct} />
        <Stat label="Open tasks" value={rows.tasks.length - doneT} note="Not yet marked Done" meter={rows.tasks.length ? 100 - donePct : 0} />
      </div>
      {(() => {
        const w = active.filter((p) => costs[p.id] !== undefined && Number(p.budget_inr) > 0).map((p) => ({ p, pr: prof(p) })).filter((x) => !x.pr.early && x.pr.margin < 25).sort((a, b) => a.pr.profit - b.pr.profit)
        return w.length > 0 && (
          <Card title="Profit watch">
            <div className="pf-watch">
              {w.map(({ p, pr }) => (
                <div key={p.id} className="pf-line"><span><b>{p.name}</b><small>{name(p.client_id)} · forecast {pr.profit < 0 ? `loss of ${inr(-pr.profit)}` : `profit ${inr(pr.profit)}`}</small></span><ProfitChip pr={pr} /></div>
              ))}
            </div>
          </Card>
        )
      })()}
      <Tabs label="Project status" value={tab} options={['All', ...new Set(all.map((p) => p.status))]} onChange={setTab} />
      <Card>
        {list.map((p) => {
          const n = tasksOf(p.id).length
          const pct = n ? Math.round((doneOf(p.id) / n) * 100) : 0
          return (
            <div key={p.id} className="dp-line">
              <span className="dp-line__main"><b>{p.name}</b><small>{name(p.client_id)}{p.due_on ? ` · due ${dayText(p.due_on)}` : ''}{p.budget_inr ? ` · ${inr(Number(p.budget_inr))} budget` : ''}</small></span>
              <span className="dp-line__bar"><Bar value={pct} /><small>{n ? `${doneOf(p.id)} of ${n} tasks done` : 'No tasks yet'}</small></span>
              <RealStatus real={real} table="portal_projects" keyName="projects" row={p} options={REAL_SECTIONS.Projects.fields[1].options} label={`Status of ${p.name}`} />
              {p.status !== 'Completed' && p.status !== 'Ready for sign-off' && <button type="button" className="dp-link" disabled={sending === p.id} onClick={() => sendSignOff(p)}>{sending === p.id ? 'Sending…' : 'Send for sign-off'}</button>}
              <span className="pf-cost">
                {editing === p.id ? (
                  <form onSubmit={(e) => { e.preventDefault(); saveCost(p) }}>
                    <input type="number" min="0" step="1000" inputMode="numeric" aria-label={`Spent so far on ${p.name}, in rupees`} value={draft} autoFocus onChange={(e) => setDraft(e.target.value)} />
                    <button type="submit" className="dp-link">Save</button>
                    <button type="button" className="dp-link" onClick={() => setEditing('')}>Cancel</button>
                  </form>
                ) : (
                  <>
                    {costs[p.id] !== undefined && Number(p.budget_inr) > 0 && <ProfitChip pr={prof(p)} />}
                    <button type="button" className="dp-link" onClick={() => { setEditing(p.id); setDraft(String(costs[p.id] ?? '')) }}>{costs[p.id] !== undefined ? `Spent ${inr(costs[p.id])}` : 'Add spent so far'}</button>
                  </>
                )}
              </span>
            </div>
          )
        })}
        {!list.length && <Empty>{all.length ? 'No projects match.' : 'No projects yet. Press “New project +” to add one.'}</Empty>}
      </Card>
      <p className="dp-note">Delete projects, and add tasks, in <button className="dp-inline" onClick={() => go('my-data')}>My data</button>.</p>
    </Page>
  )
}
function Projects(props) {
  const real = useRealData()
  const { role } = useDemo()
  if (real.loading) return <PendingPage title="Projects" />
  if (real.rows && role !== 'client') return <RealProjects rows={real.rows} real={real} go={props.go} />
  return <SampleProjects {...props} />
}
function SampleProjects({ go, openNew }) {
  const { projects, tasks, can } = useDemo()
  const [tab, setTab] = useState('All')
  const { match, control } = useClientFilter()
  const list = projects.filter((p) => (tab === 'All' || p.status === tab) && match(p.client))
  const activeP = projects.filter((p) => p.status !== 'Completed')
  const riskP = projects.filter((p) => p.status === 'At risk').length
  const doneT = tasks.filter((t) => t.status === 'Done').length
  const donePct = tasks.length ? Math.round((doneT / tasks.length) * 100) : 0
  const xs = useExtras()
  const pw = can('seeProfit') ? profitWatch(projects, xs) : []
  return (
    <Page title="Projects" sub={`${projects.filter((p) => p.status !== 'Completed').length} active · ${projects.filter((p) => p.status === 'At risk').length} at risk`}
      actions={<>{control}{can('newProject') && <button className="dp-pill dp-pill--light" onClick={openNew}>New Project +</button>}</>}>
      <div className="dp-grid dp-grid--4">
        <Stat label="Active projects" value={activeP.length} note={`${projects.length} projects in total`} />
        <Stat label="At risk" value={riskP} note={`${riskP} of ${activeP.length} active projects`} tone="red" meter={activeP.length ? Math.round((riskP / activeP.length) * 100) : 0} />
        <Stat label="Tasks done" value={`${doneT} of ${tasks.length}`} note={`${donePct}% of all tasks complete`} tone="green" meter={donePct} />
        <Stat label="Open tasks" value={tasks.length - doneT} note={`${tasks.filter((t) => t.status !== 'Done' && t.priority === 'High').length} high priority`} meter={100 - donePct} />
      </div>
      {pw.length > 0 && (
        <Card title="Profit watch">
          <div className="pf-watch">
            {pw.map(({ p, pr }) => (
              <button key={p.id} type="button" onClick={() => go(`projects/${p.id}`)}>
                <span><b>{p.name}</b><small>{client(p.client).name} · forecast {pr.profit < 0 ? `loss of ${money(-pr.profit)}` : `profit ${money(pr.profit)}`}</small></span>
                <ProfitChip pr={pr} />
              </button>
            ))}
          </div>
        </Card>
      )}
      <Tabs label="Project status" value={tab} options={STATUSES} onChange={setTab} />
      <Card>
        {list.map((p) => <ProjectRow key={p.id} p={p} go={go} />)}
        {!list.length && <Empty>No projects match these filters.</Empty>}
      </Card>
    </Page>
  )
}
// A project's chains as numbered steps: done, current ("up"), or waiting. Steps are ordered by who waits on whom.
function ChainView({ tasks, go }) {
  const heads = tasks.filter((t) => !t.after && tasks.some((x) => x.after === t.id))
  if (!heads.length) return null
  const walk = (t) => { const n = tasks.find((x) => x.after === t.id); return n ? [t, ...walk(n)] : [t] }
  return heads.map((h) => {
    const steps = walk(h)
    const cur = steps.find((t) => t.status !== 'Done')
    const done = steps.filter((t) => t.status === 'Done').length
    const last = steps[steps.length - 1]
    return (
      <Card key={h.id} title={`${h.chain || 'Task chain'} · ${done} of ${steps.length} done`}>
        <ol className="ch-steps">
          {steps.map((t, i) => {
            const state = t.status === 'Done' ? 'done' : t === cur ? (t.dueKey < 0 ? 'late' : 'up') : 'wait'
            const slip = slipDays(cur || {})
            const moved = slip && state === 'wait' ? shiftDue(t.due, slip) : null
            return (
              <li key={t.id} className={`ch-step is-${state}${t.client ? ' is-client' : ''}`}>
                <span className="ch-dot" aria-hidden="true">{state === 'done' ? '✓' : i + 1}</span>
                <b>{t.title}</b>
                <small>{t.client ? 'Client · ' : ''}{firstName(t)} · {moved ? <><s>{t.due.replace(/ 20\d\d$/, '')}</s> {moved.replace(/ 20\d\d$/, '')}</> : t.due.replace(/ 20\d\d$/, '')}</small>
                <em>{state === 'done' ? 'Done' : state === 'late' && t.client ? `${lateDays(t)} ${lateDays(t) === 1 ? 'day' : 'days'} waiting on the client` : state === 'late' ? `${lateDays(t)} ${lateDays(t) === 1 ? 'day' : 'days'} past its date` : state === 'up' ? 'Up now' : `Waiting on ${firstName(steps[i - 1])}`}</em>
              </li>
            )
          })}
        </ol>
        {cur && <p className="ch-foot">{cur.client && cur.dueKey < 0 ? `${firstName(cur)} has not replied for ${lateDays(cur)} ${lateDays(cur) === 1 ? 'day' : 'days'}. ${steps.length - steps.indexOf(cur) - 1} later ${steps.length - steps.indexOf(cur) - 1 === 1 ? 'step is' : 'steps are'} waiting, so the last step moves from ${last.due.replace(/ 20\d\d$/, '')} to ${shiftDue(last.due, slipDays(cur)).replace(/ 20\d\d$/, '')} unless they reply today.` : cur.dueKey < 0 ? `${steps.length - steps.indexOf(cur) - 1} later ${steps.length - steps.indexOf(cur) - 1 === 1 ? 'step is' : 'steps are'} waiting on “${cur.title}”. The last step is due ${last.due.replace(/ 20\d\d$/, '')}.` : `Next up: ${firstName(cur)} on “${cur.title}”.`}</p>}
      </Card>
    )
  })
}
// Every task of this project that has a team: the people as steps, so each team task reads as a chain too.
function TeamChains({ tasks }) {
  const list = tasks.filter((t) => t.people.length > 1 && !t.client)
  if (!list.length) return null
  return (
    <Card title="Team hand-overs">
      {list.map((t) => {
        const done = t.doneBy || []
        const cur = t.relay ? t.people.find((x) => !done.includes(x)) : null
        return (
          <div key={t.id} className="th-row">
            <b>{t.title}</b>
            <ol className="th-steps">
              {t.people.map((pid) => {
                const st = !t.relay ? 'all' : done.includes(pid) ? 'done' : pid === cur ? 'up' : 'wait'
                return <li key={pid} className={`th-step is-${st}`} title={person(pid)?.name}><span>{st === 'done' ? '✓' : person(pid)?.name.split(' ')[0].slice(0, 1)}</span>{person(pid)?.name.split(' ')[0]}</li>
              })}
            </ol>
            <small>{!t.relay ? 'Everyone at once' : cur ? `${person(cur)?.name.split(' ')[0]} is up · ${done.length} of ${t.people.length} done` : 'Everyone has finished'}</small>
          </div>
        )
      })}
    </Card>
  )
}
function ProjectDetail({ id, go, notify }) {
  const { projects, tasks, setTaskStatus, can, requestSignOff, approvals } = useDemo()
  const xs = useExtras()
  const p = byId(projects, id)
  if (!p) return <NotFound go={go} />
  const ts = tasks.filter((t) => t.project === p.id)
  const cs = CAMPAIGNS.filter((c) => c.project === p.id)
  return (
    <Page title={p.name} sub={`${client(p.client).name} · ${p.start} – ${p.due}`} back={{ label: 'Projects', go: () => go('projects') }}
      actions={<><Badge>{p.status}</Badge>{can('newProject') && p.status !== 'Completed' && p.status !== 'Ready for sign-off' && (
        <button className="dp-pill" onClick={() => { if (requestSignOff(p.id)) notify?.('Sent to the client for final sign-off (demo)') }}>Send for client sign-off</button>)}</>}>
      {p.status === 'Ready for sign-off' && (
        <div className="so-banner"><b>Waiting for the client’s sign-off.</b> They will see “Final delivery: {p.name}” in their Approvals. When they approve, this project closes.
          {approvals.some((a) => a.id === `a-final-${p.id}`) && <button className="dp-inline" onClick={() => go(`approvals/a-final-${p.id}`)}>Open the approval →</button>}</div>
      )}
      {p.status === 'Completed' && <div className="so-banner so-banner--done"><b>Delivered and signed off.</b> The client confirmed this project is complete.</div>}
      <div className="dp-grid dp-grid--4">
        <Stat label="Progress" value={`${p.progress}%`} note={<Bar value={p.progress} />} />
        <Stat label="Budget" value={inr(p.budget)} note={`${inr(p.spent)} spent`} />
        <Stat label="Tasks open" value={ts.filter((t) => t.status !== 'Done').length} note={taskLabel(ts)} meter={ts.length ? Math.round((ts.filter((t) => t.status === 'Done').length / ts.length) * 100) : 0} />
        <Stat label="Lead" value={person(p.lead).name.split(' ')[0]} note={person(p.lead).role} />
      </div>
      {can('seeProfit') && <Card title="Profit"><ProfitCard p={p} extras={xs} /></Card>}
      <ChainView tasks={ts} go={go} />
      <TeamChains tasks={ts} />
      <div className="dp-grid dp-grid--2-1">
        <Card title="Tasks" link={{ label: 'Open board', go: () => go('tasks') }}>
          {ts.length ? ts.map((t) => <TaskLine key={t.id} t={t} onDone={() => setTaskStatus(t.id, t.status === 'Done' ? 'To do' : 'Done')} />) : <Empty>{p.demo ? 'New demo project: no tasks yet.' : 'No tasks.'}</Empty>}
        </Card>
        <Card title="Team">
          {p.team.map((pid) => (
            <button key={pid} className="dp-person dp-line--click" onClick={() => go(`team/${pid}`)}>
              <img src={face(pid)} alt="" /><span><b>{person(pid).name}</b><small>{person(pid).role}</small></span>
            </button>
          ))}
        </Card>
      </div>
      {!!cs.length && <Card title="Campaigns">{cs.map((c) => <CampaignRow key={c.id} c={c} go={go} />)}</Card>}
    </Page>
  )
}

// ---------- Campaigns (Advertising) ----------
function CampaignRow({ c, go }) {
  return (
    <button className="dp-line dp-line--click" onClick={() => go(`advertising/${c.id}`)}>
      <span className="dp-thumb dp-thumb--poster">{CAMPAIGN_POSTER[c.id] ? <CoverThumb id={c.id} poster={CAMPAIGN_POSTER[c.id]} /> : <BrandArt brand={c.client} />}</span>
      <span className="dp-line__main"><b>{c.name}</b><small>{c.channel} · {c.start} – {c.end}</small></span>
      <span className="dp-line__bar"><Bar value={Math.round((c.spend / c.budget) * 100)} /><small>{inr(c.spend)} of {inr(c.budget)}</small></span>
      <Badge>{c.status}</Badge>
    </button>
  )
}
function RealAdvertising({ rows, go, real }) {
  const add = useAdd('Campaigns', real, 'New campaign +')
  const [tab, setTab] = useState('All')
  const name = (id) => rows.clients.find((c) => c.id === id)?.name || 'Client'
  const all = rows.campaigns
  const list = all.filter((c) => tab === 'All' || c.status === tab)
  const sum = (k) => all.reduce((n, c) => n + Number(c[k] || 0), 0)
  const live = all.filter((c) => c.status === 'Live').length
  const tabs = ['All', ...new Set(all.map((c) => c.status))]
  return (
    <Page title="Advertising" sub="Campaigns across every client" actions={add.button}>
      {add.panel}
      <div className="dp-grid dp-grid--4">
        <Stat label="Live campaigns" value={live} note={`${live} of ${all.length} campaigns are live`} tone="green" meter={all.length ? Math.round((live / all.length) * 100) : 0} />
        <Stat label="Total spend" value={inr(sum('spend'))} note="Across all campaigns" />
        <Stat label="Reach" value={num(sum('reach'))} note={`${num(sum('clicks'))} clicks`} />
        <Stat label="Conversions" value={num(sum('conversions'))} note={sum('clicks') ? `${((sum('conversions') / sum('clicks')) * 100).toFixed(1)}% of clicks` : 'No clicks yet'} tone="green" />
      </div>
      <Tabs label="Campaign status" value={tab} options={tabs} onChange={setTab} />
      <Card>
        {list.map((c) => (
          <div key={c.id} className="dp-line">
            <span className="dp-thumb dp-thumb--poster"><BrandArt brand={rows.clients.find((x) => x.id === c.client_id)?.brand || 'monsoon'} look={lookOf(rows.clients.find((x) => x.id === c.client_id))} /></span>
            <span className="dp-line__main"><b>{c.name}</b><small>{name(c.client_id)} · {c.channel || 'No channel'}{c.starts_on ? ` · ${c.starts_on}${c.ends_on ? ` – ${c.ends_on}` : ''}` : ''}</small></span>
            <span className="dp-line__bar"><small>{inr(c.spend)} spent · {num(c.reach)} reach</small></span>
            <RealStatus real={real} table="portal_campaigns" keyName="campaigns" row={c} options={REAL_SECTIONS.Campaigns.fields[2].options} label={`Status of ${c.name}`} />
          </div>
        ))}
        {!list.length && <Empty>No campaigns here yet. Press “New campaign +” to add one.</Empty>}
      </Card>
      <p className="dp-note">Deleting is in <button className="dp-inline" onClick={() => go('my-data')}>My data</button>.</p>
    </Page>
  )
}
function Advertising(props) {
  const real = useRealData()
  const { role } = useDemo()
  if (real.loading) return <PendingPage title="Advertising" />
  if (real.rows && role !== 'client') return <RealAdvertising rows={real.rows} real={real} go={props.go} />
  return <SampleAdvertising {...props} />
}
function SampleAdvertising({ go }) {
  const [tab, setTab] = useState('All')
  const { match, control } = useClientFilter()
  const list = CAMPAIGNS.filter((c) => (tab === 'All' || c.status === tab) && match(c.client))
  const live = CAMPAIGNS.filter((c) => c.status === 'Live')
  const spend = CAMPAIGNS.reduce((s, c) => s + c.spend, 0)
  const atRisk = CAMPAIGNS.filter((c) => c.status === 'At risk').length
  return (
    <Page title="Advertising" sub="Campaigns across every client and channel" actions={control}>
      <div className="dp-grid dp-grid--4">
        <Stat label="Live campaigns" value={live.length} note={`${live.length} of ${CAMPAIGNS.length} campaigns are live`} tone="green" meter={Math.round((live.length / CAMPAIGNS.length) * 100)} />
        <Stat label="Spend this month" value={inr(spend)} note="74% of plan used" meter={74} />
        <Stat label="Avg. ROAS" value="3.2×" note="3.2× of a 4× target" tone="green" meter={80} />
        <Stat label="At risk" value={atRisk} note={`${atRisk} of ${CAMPAIGNS.length} campaigns over 85% of budget`} tone="red" meter={Math.round((atRisk / CAMPAIGNS.length) * 100)} />
      </div>
      <Tabs label="Campaign status" value={tab} options={['All', 'Live', 'In review', 'Scheduled', 'At risk']} onChange={setTab} />
      <Card>
        {list.map((c) => <CampaignRow key={c.id} c={c} go={go} />)}
        {!list.length && <Empty>No campaigns match these filters.</Empty>}
      </Card>
      <CompareCampaigns />
    </Page>
  )
}

// ---------- Tasks ----------
const COLS = ['To do', 'In progress', 'In review', 'Done']
function TaskLine({ t, onDone }) {
  return (
    <div className="dp-line">
      <label className="dp-check">
        <input type="checkbox" checked={t.status === 'Done'} onChange={onDone} />
        <span className={t.status === 'Done' ? 'is-done' : ''}><b>{t.title}</b><small className={t.dueKey === 0 ? 'is-red' : ''}>{t.due}</small></span>
      </label>
      <Faces ids={t.people} max={3} />
      <Badge>{t.status}</Badge>
    </div>
  )
}
function TimeForm({ task, onDone }) {
  const { role, logTime, can } = useDemo()
  const me = ROLES[role].person
  const others = can('logTimeForOthers')
  const crew = others ? task.people : task.people.filter((id) => id === me)
  const [who, setWho] = useState(crew[0] || me)
  const [hours, setHours] = useState('')
  const [day, setDay] = useState(WEEK[WEEK.length - 1])
  const [note, setNote] = useState('')
  const [err, setErr] = useState('')
  const submit = (e) => {
    e.preventDefault()
    const h = Number(hours)
    if (!Number.isFinite(h) || h <= 0 || h > MAX_ENTRY_HOURS) { setErr(`Enter hours between 0.25 and ${MAX_ENTRY_HOURS}.`); return }
    if (!logTime(task.id, who, h, day, note)) { setErr('Your role can’t log that entry.'); return }
    onDone(`${fmtH(Math.round(h * 4) / 4)} logged on ${task.title}`)
  }
  return (
    <form className="tt-form" onSubmit={submit} aria-label={`Log time on ${task.title}`}>
      {!crew.length && <small className="is-red">You’re not assigned to this task, so you can’t log time on it.</small>}
      {crew.length > 0 && (<>
        <label>Who<select value={who} onChange={(e) => setWho(e.target.value)} disabled={!others}>{crew.map((id) => <option key={id} value={id}>{person(id).name}</option>)}</select></label>
        <label>Hours<input type="number" inputMode="decimal" min="0.25" max={MAX_ENTRY_HOURS} step="0.25" required value={hours} onChange={(e) => { setHours(e.target.value); setErr('') }} /></label>
        <label>Day<select value={day} onChange={(e) => setDay(e.target.value)}>{WEEK.map((d) => <option key={d}>{d}</option>)}</select></label>
        <label className="tt-note">Note<input maxLength={80} value={note} onChange={(e) => setNote(e.target.value)} placeholder="optional" /></label>
        <button type="submit" className="dp-pill">Log</button>
        {err && <small className="is-red" role="alert">{err}</small>}
      </>)}
    </form>
  )
}
function RealTasks({ real, go }) {
  const { rows, replace, append, reload, team } = real
  const [openId, setOpenId] = useState(null)
  const [steps, setSteps] = useState([])
  const loadSteps = () => portal.loadSteps().then(setSteps)
  useEffect(() => { loadSteps() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const refresh = async () => { await reload(); await loadSteps() }
  const [adding, setAdding] = useState(false)
  const [drag, setDrag] = useState(null)
  const [over, setOver] = useState(null)
  const [note, setNote] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState('')
  const projectOf = (id) => rows.projects.find((p) => p.id === id)
  const isMe = (n) => Boolean(team?.names.includes(normName(n)))
  const onIt = (t) => { const ss = steps.filter((x) => x.task_id === t.id); return (ss.length ? ss.map((x) => x.person) : String(t.assignee || '').split(',')).some(isMe) }
  const canMove = (t) => !team || (onIt(t) && !t.client_step && !t.relay) // the database checks this too; a relay moves when each person finishes their step
  const [whose, setWhose] = useState('Mine')
  const list = team && whose === 'Mine' ? rows.tasks.filter(onIt) : rows.tasks
  const today = new Date().toISOString().slice(0, 10)
  const chain = rows.tasks.map((r) => fromRow(r, today, rows.clients.find((c) => c.id === projectOf(r.project_id)?.client_id)?.name || 'The client'))
  const chainOf = (id) => chain.find((c) => c.id === id)
  const setStatus = async (t, status) => {
    if (!status || status === t.status || busy) return
    const b = blocker(chain, chainOf(t.id))
    if (t.relay && status === 'Done' && steps.some((x) => x.task_id === t.id && !x.done_at)) { setNote(`${t.title} closes when everyone has finished their step`); setErr('Open the task and mark each person’s step done. It closes by itself after the last one.'); return }
    if (b && status !== 'To do') { setNote(`${t.title} is waiting on ${b.title} (${firstName(b)})`); setErr(`Waiting on ${firstName(b)}: finish “${b.title}” first.`); return }
    setBusy(t.id); setErr('')
    try {
      if (team) { await portal.teamTask(t.id, status); replace('tasks', { ...t, status }) } else replace('tasks', await portal.change('portal_tasks', t.id, { status }))
      const next = status === 'Done' ? unlockedBy(chain, chainOf(t.id)) : []
      setNote(next.length ? `${t.title} is done. ${next.map((n) => `${firstName(n)} is up: ${n.title}`).join('; ')}` : `${t.title} moved to ${status}`) } catch (e) { setErr(friendly(e).text) } finally { setBusy('') }
  }
  const move = (t, dir) => setStatus(t, COLS[Math.max(0, Math.min(COLS.length - 1, COLS.indexOf(t.status) + dir))])
  const drop = (col) => { const t = list.find((x) => x.id === drag); setDrag(null); setOver(null); if (t) setStatus(t, col) }
  return (
    <Page title="Tasks" sub={`${list.filter((t) => t.status !== 'Done').length} open · ${list.filter((t) => t.status !== 'Done' && t.due_on && t.due_on < today).length} overdue${team ? ` · ${team.name}` : ''}`}
      actions={team ? null : <button className="dp-pill dp-pill--light" aria-expanded={adding} onClick={() => setAdding((v) => !v)}>{adding ? 'Close' : 'New task +'}</button>}>
      {adding && <RealNewTask projects={rows.projects} clients={rows.clients} onProject={(p) => append('projects', p)} tasks={rows.tasks} onSaved={(r) => { append('tasks', r); setNote(`Task ${r.title} created`) }} onClose={() => setAdding(false)} />}
      {err && <p className="md-err" role="alert">{err}</p>}
      {team ? <Tabs label="Whose tasks" value={whose} options={['Mine', 'Everyone']} onChange={setWhose} /> : <HoldUps tasks={chain} go={go} />}
      {openId && list.find((x) => x.id === openId) && (() => { const t = list.find((x) => x.id === openId); const pr = projectOf(t.project_id); if (team) return <TeamTaskDetail task={t} project={pr} client={rows.clients.find((c) => c.id === pr?.client_id)} steps={steps} isMe={isMe} mine={onIt(t)} blockedBy={blocker(chain, chainOf(t.id))} onChanged={refresh} onClose={() => setOpenId(null)} />; return <RealTaskDetail task={t} project={pr} client={rows.clients.find((c) => c.id === pr?.client_id)} campaigns={rows.campaigns.filter((c) => c.client_id === pr?.client_id)} steps={steps} onChanged={refresh} onClose={() => setOpenId(null)} /> })()}
      <div className="dp-board">
        {COLS.map((col) => (
          <div key={col} className={`dp-col${over === col && drag ? ' is-over' : ''}`} data-col={col}
            onDragOver={(e) => { if (drag) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; if (over !== col) setOver(col) } }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver((o) => (o === col ? null : o)) }}
            onDrop={(e) => { e.preventDefault(); drop(col) }}>
            <h2>{col} <span>{list.filter((t) => t.status === col).length}</span></h2>
            {list.filter((t) => t.status === col).map((t) => (
              <div key={t.id} className={`dp-task${blocker(chain, chainOf(t.id)) ? ' is-blocked' : ''}${drag === t.id ? ' is-dragging' : ''}`} draggable={canMove(t) && !blocker(chain, chainOf(t.id))}
                onDragStart={(e) => { setDrag(t.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', t.id) }}
                onDragEnd={() => { setDrag(null); setOver(null) }}>
                <button type="button" className="td-open dp-clamp" title="Open task details" onClick={() => setOpenId(t.id)}>{t.title}</button>
                <small>{projectOf(t.project_id)?.name || 'Project'}</small>
                {t.relay && (() => { const ss = steps.filter((x) => x.task_id === t.id); const n = ss.filter((x) => x.done_at).length; const up = ss.find((x) => !x.done_at); return ss.length ? <><span className="ch-tag ch-tag--up">{up ? `Step ${n + 1} of ${ss.length} · ${up.person.split(' ')[0]} is up` : 'All steps done'}</span><div className="ch-mini" aria-hidden="true"><span style={{ width: `${Math.round((n / ss.length) * 100)}%` }} /></div></> : null })()}
                <ChainTag tasks={chain} t={chainOf(t.id)} />
                <small className={t.status !== 'Done' && t.due_on && t.due_on < today ? 'is-red' : ''}>{t.due_on ? `Due ${dayText(t.due_on)}` : 'No due date'}{t.assignee ? ` · ${t.assignee}` : ''}</small>
                <span className="dp-task__foot">
                  <span className="dp-task__moves">
                    <button disabled={!canMove(t) || busy === t.id || col === COLS[0]} onClick={() => move(t, -1)} aria-label={`Move ${t.title} back to ${COLS[Math.max(0, COLS.indexOf(col) - 1)]}`}>‹</button>
                    <button disabled={!canMove(t) || busy === t.id || col === COLS[3]} onClick={() => move(t, 1)} aria-label={`Move ${t.title} on to ${COLS[Math.min(3, COLS.indexOf(col) + 1)]}`}>›</button>
                  </span>
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
      {!list.length && <Empty>{team ? 'No tasks here yet. Your agency adds them.' : 'No tasks yet. Press “New task +” to add one.'}</Empty>}
      {team ? <p className="dp-muted dp-hint">You can move your own tasks. Your agency adds and assigns them.</p> : <p className="dp-muted dp-hint">Drag a card to another column, or use the ‹ › buttons. Changes save to your account.</p>}
      <span className="sr-only" role="status" aria-live="polite">{note}</span>
    </Page>
  )
}
function Tasks(props) {
  const real = useRealData()
  const { role } = useDemo()
  if (real.loading) return <PendingPage title="Tasks" />
  if (real.rows && role !== 'client') return <RealTasks real={real} go={props.go} />
  return <SampleTasks {...props} />
}
// Shown on a task that is part of a chain: who it waits on, or who waits on it. Neutral wording, no blame.
function ChainTag({ tasks, t }) {
  const b = blocker(tasks, t)
  const w = waiters(tasks, t)
  if (t.client && !b && t.status !== 'Done') return <span className="ch-tag ch-tag--client">{firstName(t)}’s turn{slipDays(t) ? ` · ${slipDays(t)} ${slipDays(t) === 1 ? 'day' : 'days'} lost` : ''}</span>
  if (b) return <span className={`ch-tag ch-tag--wait${atRisk(tasks, t) ? ' is-risk' : ''}`}>Waiting on {firstName(b)}{atRisk(tasks, t) ? ' · at risk' : ''}</span>
  if (t.status !== 'Done' && w.length) return <span className="ch-tag ch-tag--up">{w.length} {w.length === 1 ? 'person is' : 'people are'} waiting on you</span>
  if (t.after && t.status !== 'Done') return <span className="ch-tag ch-tag--up">You’re up</span>
  return null
}
// One calm line for the owner: which unfinished task is holding the others up, and what that puts at risk.
function HoldUps({ tasks, go }) {
  const hs = holdUps(tasks)
  if (!hs.length) return null
  return (
    <div className="ch-bar" role="status">
      {hs.map(({ task: t, waiting, late }) => {
        const end = [...waiting].sort((a, b) => b.dueKey - a.dueKey)[0]
        return (
          <p key={t.id} className={late ? 'is-late' : ''}>
            {t.client ? (
              <>
                <b>{firstName(t)} {late ? `is ${lateDays(t)} ${lateDays(t) === 1 ? 'day' : 'days'} late` : 'is up next'} on “{t.title}”.</b> {waiting.length} {waiting.length === 1 ? 'step is' : 'steps are'} waiting on them.
                {late ? ` If their reply comes today, the last step moves from ${end.due.replace(/ 20\d\d$/, '')} to ${shiftDue(end.due, slipDays(t)).replace(/ 20\d\d$/, '')}. ` : ' '}
              </>
            ) : (
              <>
                <b>{waiting.length} {waiting.length === 1 ? 'task is' : 'tasks are'} waiting on “{t.title}”</b> ({firstName(t)}{late ? `, ${lateDays(t)} ${lateDays(t) === 1 ? 'day' : 'days'} past its date` : `, due ${t.due.replace(/ 20\d\d$/, '')}`}).
                {late ? ` Everything after it, up to “${end.title}” on ${end.due.replace(/^\w+, /, '').replace(/ 20\d\d$/, '')}, can’t start until it is done. ` : ' '}
              </>
            )}
            <button type="button" className="dp-inline" onClick={() => go(`projects/${t.project}`)}>Open project</button>
          </p>
        )
      })}
    </div>
  )
}
function SampleTasks({ go, focus, notify }) {
  const { tasks, setTaskStatus, can, time, role, last, projects, addTask } = useDemo()
  const [adding, setAdding] = useState(false)
  const [openId, setOpenId] = useState(null) // task whose detail is open
  const [camp, setCamp] = useState('All campaigns')
  const canMove = can('moveTask')
  const [logFor, setLogFor] = useState(null) // task id whose time form is open
  const { match, control } = useClientFilter()
  const [mine, setMine] = useState('All tasks')
  const list = tasks.filter((t) => match(project(t.project)?.client) && (camp === 'All campaigns' || CAMPAIGNS.find((c) => c.id === t.campaign)?.name === camp) && (mine === 'All tasks' || t.people.includes('abhi')))
  const [drag, setDrag] = useState(null) // task id being dragged
  const [over, setOver] = useState(null) // column it is hovering
  const [note, setNote] = useState('') // announced to screen readers
  const drop = (col) => {
    const t = tasks.find((x) => x.id === drag)
    setDrag(null); setOver(null)
    if (canMove && t && t.status !== col) change(t, col)
  }
  // Moves a task, unless it still waits on an earlier one. Finishing a task tells the next person they are up.
  const change = (t, col) => {
    const b = blocker(tasks, t)
    if (t.relay && col === 'Done' && (t.doneBy || []).length < t.people.length) { setNote(`${t.title} closes when everyone has finished their step`); notify?.('Open the task to mark each person’s step done'); return }
    if (b && col !== 'To do') { setNote(`${t.title} is waiting on ${b.title} (${firstName(b)})`); notify?.(`Waiting on ${firstName(b)}: ${b.title}`); return }
    setTaskStatus(t.id, col)
    const next = col === 'Done' ? unlockedBy(tasks, t) : []
    setNote(next.length ? `${t.title} is done. ${next.map((n) => `${firstName(n)} is up: ${n.title}`).join('; ')}` : `${t.title} moved to ${col}`)
    if (next.length) notify?.(`${firstName(next[0])} is up: ${next[0].title}`)
  }
  const move = (t, dir) => canMove && change(t, COLS[Math.max(0, Math.min(COLS.length - 1, COLS.indexOf(t.status) + dir))])
  return (
    <Page title="Tasks" sub={`${tasks.filter((t) => t.status !== 'Done').length} open · ${tasks.filter((t) => t.dueKey === 0 && t.status !== 'Done').length} due today`}
      actions={<>{control}<Select label="Campaign" value={camp} options={['All campaigns', ...new Set(tasks.map((t) => CAMPAIGNS.find((c) => c.id === t.campaign)?.name).filter(Boolean))]} onChange={setCamp} /><Select label="Whose tasks" value={mine} options={['All tasks', 'My tasks']} onChange={setMine} />{can('newTask') && <button className="dp-pill dp-pill--light" aria-expanded={adding} onClick={() => setAdding((v) => !v)}>{adding ? 'Close' : 'New task +'}</button>}</>}>
      {adding && <SampleNewTask projects={projects.filter((p) => p.status !== 'Completed')} addTask={addTask} onClose={() => setAdding(false)} onAdded={(m) => { setNote(m); notify?.(m) }} />}
      <HoldUps tasks={tasks} go={go} />
      {openId && <TaskDetail id={openId} onClose={() => setOpenId(null)} notify={notify} go={go} />}
      <div className="dp-board">
        {COLS.map((col) => (
          <div key={col} className={`dp-col${over === col && drag ? ' is-over' : ''}`} data-col={col}
            onDragOver={(e) => { if (drag) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; if (over !== col) setOver(col) } }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver((o) => (o === col ? null : o)) }}
            onDrop={(e) => { e.preventDefault(); drop(col) }}>
            <h2>{col} <Flash value={list.filter((t) => t.status === col).length}>{list.filter((t) => t.status === col).length}</Flash></h2>
            {list.filter((t) => t.status === col).map((t) => (
              <div key={t.id} className={`dp-task${blocker(tasks, t) ? ' is-blocked' : ''}${last?.id === t.id ? ' chg-card' : ''}${focus === t.id ? ' is-focus' : ''}${drag === t.id ? ' is-dragging' : ''}`} draggable={canMove && !blocker(tasks, t)}
                onDragStart={(e) => { setDrag(t.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', t.id) }}
                onDragEnd={() => { setDrag(null); setOver(null) }}>
                <button type="button" className="td-open dp-clamp" title="Open task details" onClick={() => setOpenId(t.id)}>{t.title}</button>
                <button className="dp-inline" onClick={() => go(`projects/${t.project}`)}>{project(t.project).name}</button>
                {t.campaign && <small className="td-camp">{CAMPAIGNS.find((c) => c.id === t.campaign)?.name} campaign</small>}
                {t.relay && <><span className="ch-tag ch-tag--up">{(t.doneBy || []).length >= t.people.length ? 'All steps done' : `Step ${(t.doneBy || []).length + 1} of ${t.people.length} · ${person(t.people.find((x) => !(t.doneBy || []).includes(x)))?.name.split(' ')[0]} is up`}</span><div className="ch-mini" aria-hidden="true"><span style={{ width: `${Math.round(((t.doneBy || []).length / t.people.length) * 100)}%` }} /></div></>}
                <ChainTag tasks={tasks} t={t} />
                <small className={t.dueKey === 0 ? 'is-red' : t.dueKey < 0 ? 'is-muted' : ''}>{t.due}</small>
                <span className="dp-task__foot">
                  <Faces ids={t.people} max={3} />
                  <Badge>{t.priority}</Badge>
                  <span className="dp-task__moves">
                    <button disabled={!canMove || col === COLS[0]} onClick={() => move(t, -1)} aria-label={`Move ${t.title} back to ${COLS[Math.max(0, COLS.indexOf(col) - 1)]}`} data-tip={`Back to ${COLS[Math.max(0, COLS.indexOf(col) - 1)]}`}>‹</button>
                    <button disabled={!canMove || col === COLS[3]} onClick={() => move(t, 1)} aria-label={`Move ${t.title} on to ${COLS[Math.min(3, COLS.indexOf(col) + 1)]}`} data-tip={`Move to ${COLS[Math.min(3, COLS.indexOf(col) + 1)]}`}>›</button>
                  </span>
                </span>
                <span className="tt-row">
                  <span className="tt-total">⏱ <Flash value={hoursOf(time, (x) => x.task === t.id)}>{fmtH(hoursOf(time, (x) => x.task === t.id))}</Flash> logged</span>
                  {can('logTime') && <button type="button" className="dp-inline" aria-expanded={logFor === t.id} onClick={() => setLogFor(logFor === t.id ? null : t.id)}>{logFor === t.id ? 'Close' : 'Log time'}</button>}
                </span>
                {logFor === t.id && <TimeForm task={t} onDone={(msg) => { setLogFor(null); setNote(msg) }} />}
              </div>
            ))}
            {drag && over === col && tasks.find((x) => x.id === drag)?.status !== col && <div className="dp-drop" aria-hidden="true">Drop here</div>}
          </div>
        ))}
      </div>
      <p className="dp-muted dp-hint">{canMove ? 'Drag a card to another column, or use the ‹ › buttons.' : `Your role (${ROLES[role].label}) can’t move tasks.`}</p>
      <span className="sr-only" role="status" aria-live="polite">{note}</span>
    </Page>
  )
}

// ---------- Approvals ----------
// The asset each approval is about, so the list can show what is being reviewed.
const APPROVAL_ASSET = { a1: 'as1', a2: 'as2', a3: 'as3', a4: 'as4', a5: 'as5' }
let approvalsOpenOn = 'Waiting' // Today sets this, so “Send a new version” lands on the tab that has the item
function RealApprovals({ real, go }) {
  const { rows, replace } = real
  const [tab, setTab] = useState(approvalsOpenOn)
  useEffect(() => { approvalsOpenOn = 'Waiting' }, [])
  const [msg, setMsg] = useState('')
  const [pinRows, setPinRows] = useState([])
  const loadPins = () => portal.loadPins().then(setPinRows)
  useEffect(() => { loadPins() }, [])
  const name = (id) => rows.clients.find((c) => c.id === id)?.name || 'Client'
  const list = rows.approvals.filter((a) => (tab === 'Waiting' ? !a.decision : !!a.decision))
  // The client decides in their portal (supabase/approvals.sql); the agency can only start the next round.
  const [evs, setEvs] = useState([])
  const loadEvs = () => portal.loadApprovalEvents().then(setEvs)
  const [files, setFiles] = useState(null) // null until they have loaded
  const loadFiles = () => portal.loadFiles().then(setFiles)
  useEffect(() => { loadEvs(); loadFiles() }, [])
  const reload = async () => {
    try { const r = await portal.load(); r.approvals.forEach((x) => replace('approvals', x)) } catch (e) { setMsg(friendly(e).text) }
    try { const p = await portal.loadProjects(); p.projects.forEach((x) => replace('projects', x)) } catch { /* project list refreshes on next visit */ }
    await Promise.all([loadEvs(), loadFiles()])
  }
  return (
    <Page title="Approvals" sub={`${rows.approvals.filter((a) => !a.decision).length} waiting · ${real.team ? real.team.name : 'what clients are deciding on'}`} actions={<button type="button" className="dp-pill" onClick={() => go('send')}>Send a design +</button>}>
      <Tabs label="Approval state" value={tab} options={['Waiting', 'Decided']} onChange={setTab} />
      {msg && <p className="md-err" role="alert">{msg}</p>}
      <div className="dp-grid dp-grid--2">
        {list.map((a) => (
          <div key={a.id} className="dp-card">
            <div className="dp-card__head"><h2>{a.title}</h2><Badge>{a.decision || (a.stage === 'Client review' ? 'Waiting on client' : a.stage)}</Badge></div>
            <p className="dp-muted">{[a.kind, a.version, name(a.client_id), a.requested_on && `requested ${dayText(a.requested_on)}`].filter(Boolean).join(' · ')}</p>
            {a.note && <p>{a.note}</p>}
            {!a.decision && pinRows.some((p) => p.approval_id === a.id && p.kind === 'must' && p.status === 'Open') && <p className="pr-warn" role="note"><b>Must-change feedback is still open.</b> Mark each fixed once you have changed it.</p>}
            <RealProof approval={a} pins={pinRows} role="Team" onChanged={loadPins} files={files} onFiles={loadFiles} />
            <DecisionLine approval={a} events={evs} />
            <DecisionTrail events={evs.filter((e) => e.approval_id === a.id)} />
            <div className="dp-actions">
              {a.decision
                ? <ReopenBox approval={a} needsFile={files === null || files.some((x) => x.approval_id === a.id)} onDone={async (problem) => { await reload(); setMsg(problem || ''); setTab('Waiting') }} />
                : <p className="dp-muted ad-wait">{a.stage === 'Client review' ? `Waiting on ${name(a.client_id)} to decide.${real.workspace?.preferences?.more ? ' They can use their portal or a review link.' : ' Send them the review link.'}` : 'Send this to client review so they can decide.'}</p>}
            </div>
            {!a.decision && a.stage === 'Client review' && <ShareLinkBox approval={a} />}
          </div>
        ))}
        {!list.length && <Empty>{tab === 'Waiting' ? 'All caught up. Nothing waiting for approval.' : 'No decisions yet.'}</Empty>}
      </div>
      {!real.team && <p className="dp-note">Deleting is in <button className="dp-inline" onClick={() => go('my-data')}>My data</button>.</p>}
    </Page>
  )
}
// One screen for the main job: client, design, link (SendDesign.jsx).
function SendPage({ go }) {
  const real = useRealData()
  const [n, setN] = useState(0) // a fresh form for "Send another design"
  if (real.loading) return <PendingPage title="Send a design" />
  return (
    <Page title="Send a design" sub="Choose the client, add the design, send the link.">
      {real.rows
        ? <SendDesign key={n} clients={real.rows.clients} canAddClient={!real.team} onDone={() => go('approvals')} onAnother={async () => { await real.reload(); setN(n + 1) }} />
        : <Card><p className="dp-muted">This is the sample demo, so nothing can be sent from here. Create a free account to send a real design.</p><div className="dp-actions"><a className="dp-pill" href="./#welcome">Create an account</a></div></Card>}
    </Page>
  )
}
function Approvals({ go }) {
  const real = useRealData()
  const { role: r0 } = useDemo()
  if (real.loading) return <PendingPage title="Approvals" />
  if (real.rows && r0 !== 'client') return <RealApprovals real={real} go={go} />
  return <SampleApprovals go={go} />
}
function SampleApprovals({ go }) {
  const { approvals: all, decide, can, role } = useDemo()
  const approvals = role === 'client' ? all.filter((a) => a.client === CLIENT_ROLE_CLIENT) : all
  const canDecide = can('decide')
  const [tab, setTab] = useState('Waiting')
  const list = approvals.filter((a) => (tab === 'Waiting' ? !a.decision : !!a.decision))
  return (
    <Page title="Approvals" sub={`${approvals.filter((a) => !a.decision).length} waiting · decisions here are demo-only and reset on reload`}>
      <Tabs label="Approval state" value={tab} options={['Waiting', 'Decided']} onChange={setTab} />
      <div className="dp-grid dp-grid--2">
        {list.map((a) => (
          // The whole card opens the review; buttons inside it still do their own thing.
          <div key={a.id} className="dp-card dp-appr dp-appr--open" onClick={(e) => { if (!e.target.closest('button, a, input, select, textarea, label')) go(`approvals/${a.id}`) }}>
            <span className="dp-appr__thumb"><CoverThumb id={APPROVAL_ASSET[a.id]} poster={ASSET_POSTER[APPROVAL_ASSET[a.id]]} label={`${a.title} preview`} /></span>
            <div className="dp-appr__body">
            <div className="dp-card__head"><h2>{a.title}</h2><Badge>{a.decision || a.stage}</Badge></div>
            <p className="dp-muted">{a.kind} · {a.version} · {client(a.client).name} · requested {a.requested} by {person(a.from).name}</p>
            <p>{a.note}</p>
            <div className="dp-actions">
              {a.decision ? (
                canDecide && <button className="dp-pill dp-pill--light" onClick={() => decide(a.id, null)}>Undo</button>
              ) : canDecide ? (
                <>
                  <button className="dp-pill" onClick={() => decide(a.id, 'Approved')}>Approve</button>
                  <button className="dp-pill dp-pill--light" onClick={() => decide(a.id, 'Changes requested')}>Request changes</button>
                </>
              ) : (
                <small className="dp-muted">Your role can’t approve</small>
              )}
              <button className="dp-link" onClick={() => go(`approvals/${a.id}`)}>Open review →</button>
            </div>
            </div>
          </div>
        ))}
        {!list.length && <Empty>{tab === 'Waiting' ? 'All caught up. Nothing waiting for approval.' : 'No decisions yet.'}</Empty>}
      </div>
    </Page>
  )
}


function ApprovalDetail({ id, go, notify }) {
  const { approvals, decide, addComment, can, role } = useDemo()
  const a = approvals.find((x) => x.id === id && (role !== 'client' || x.client === CLIENT_ROLE_CLIENT))
  const [copied, setCopied] = useState(false)
  const openMust = tally(usePins(id)).must
  if (!a) return <NotFound go={go} />
  const link = `${window.location.origin}${window.location.pathname}${window.location.search}#client-review/${a.id}`
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { notify('Copy isn’t available here. Select the link and copy it.') }
  }
  return (
    <Page title={a.title} sub={`${a.kind} · ${a.version} · ${client(a.client).name} · requested ${a.requested} by ${person(a.from).name}`}
      back={{ label: 'Approvals', go: () => go('approvals') }}
      actions={<Badge>{a.decision || a.stage}</Badge>}>
      <div className="dp-grid dp-grid--2-1">
        <div className="dp-card">
          <ProofRoom a={a} role="Team" who="Abhi Nair" />
          <p>{a.note}</p>
          {openMust > 0 && !a.decision && <p className="pr-warn" role="note"><b>{openMust} must-change {openMust === 1 ? 'pin is' : 'pins are'} still open.</b> The client asked for these before they can approve. Mark each fixed once you have changed it.</p>}
          <div className="dp-actions">
            {a.decision ? (
              can('decide') && <button className="dp-pill dp-pill--light" onClick={() => decide(a.id, null)}>Undo decision</button>
            ) : can('decide') ? (
              <>
                <button className="dp-pill" onClick={() => decide(a.id, 'Approved')}>Approve</button>
                <button className="dp-pill dp-pill--light" onClick={() => decide(a.id, 'Changes requested')}>Request changes</button>
              </>
            ) : <small className="dp-muted">Your role can’t approve</small>}
            <button className="dp-link" onClick={() => go(`projects/${a.project}`)}>View project →</button>
          </div>
          <Thread a={a} who="Abhi Nair" role="Team" onAdd={(text) => addComment(a.id, text)} />
        </div>
        <div className="dp-stack">
          <Card title="Status"><Timeline a={a} /></Card>
          <Card title="Client review link">
            <p className="dp-muted">Send this to the client. They see the asset, can comment, and can approve or ask for changes. No sign-in needed in the demo.</p>
            <input className="ap-link" readOnly value={link} aria-label="Client review link" onFocus={(e) => e.target.select()} />
            <div className="dp-actions">
              <button className="dp-pill" onClick={copy}>{copied ? 'Copied ✓' : 'Copy link'}</button>
              <a className="dp-link" href={`#client-review/${a.id}`} target="_blank" rel="noreferrer">Preview as client ↗</a>
            </div>
            <Locked>Emailing the link is off in the demo. Decisions made on it aren’t saved.</Locked>
          </Card>
        </div>
      </div>
    </Page>
  )
}

// ---------- Team ----------
// Hours come from the time log (Tasks → ⏱), so utilisation = logged hours this week ÷ weekly capacity.
const useHours = () => {
  const { time, role } = useDemo()
  const me = ROLES[role].person
  const logged = (id) => hoursOf(time, (x) => x.person === id)
  return { time, me, logged, util: (id) => utilOf(logged(id), capToDate(id)) }
}
function Team({ go }) {
  const { can } = useDemo()
  const { me, logged, util } = useHours()
  const [q, setQ] = useState('')
  const all = can('viewAllHours')
  const list = TEAM.filter((p) => `${p.name} ${p.role}`.toLowerCase().includes(q.toLowerCase()))
  const cap = TEAM.reduce((s, p) => s + capToDate(p.id), 0)
  const done = TEAM.reduce((s, p) => s + logged(p.id), 0)
  const groups = [...new Set(TEAM.map((p) => p.team))].map((g) => {
    const m = TEAM.filter((p) => p.team === g)
    return { team: g, value: utilOf(m.reduce((s, p) => s + logged(p.id), 0), m.reduce((s, p) => s + capToDate(p.id), 0)) }
  })
  const busiest = [...TEAM].sort((a, b) => util(b.id) - util(a.id))[0]
  const freest = [...TEAM].sort((a, b) => util(a.id) - util(b.id))[0]
  const shown = (id) => all || id === me
  return (
    <Page title="Team" sub={all ? `${TEAM.length} people · ${fmtH(done)} logged of ${fmtH(cap)} capacity so far this week · utilisation ${utilOf(done, cap)}%` : 'Your own hours this week. Managers see everyone’s.'}
      actions={<input className="dp-search" type="search" placeholder="Filter people…" aria-label="Filter people" value={q} onChange={(e) => setQ(e.target.value)} />}>
      <div className="dp-grid dp-grid--2-1">
        <Card title="Members · hours this week">
          {list.map((p) => (
            <button key={p.id} className="dp-line dp-line--click" onClick={() => go(`team/${p.id}`)}>
              <span className="dp-person"><img src={face(p.id)} alt="" /><span><b>{p.name}</b><small>{p.role}{shown(p.id) ? ` · ${fmtH(logged(p.id))} of ${fmtH(capToDate(p.id))}` : ''}</small></span></span>
              {shown(p.id)
                ? <span className="dp-line__bar"><Bar value={Math.min(util(p.id), 100)} tone={util(p.id) > 90 ? 'red' : undefined} /><small>{util(p.id)}%</small></span>
                : <small className="dp-muted">Hours hidden</small>}
            </button>
          ))}
          {!list.length && <Empty>No one matches “{q}”.</Empty>}
        </Card>
        <Card title="Utilisation by team">
          {all ? groups.map((w) => (
            <div key={w.team} className="dp-kv dp-kv--bar"><span>{w.team}</span><Bar value={Math.min(w.value, 100)} tone={w.value > 90 ? 'red' : undefined} /><b>{w.value}%</b></div>
          )) : <p className="dp-muted">Team-wide utilisation is visible to owners and managers.</p>}
          {all && <p className="dp-callout">{busiest.name} is at {util(busiest.id)}% of capacity; {freest.name} has the most room ({fmtH(Math.max(0, capToDate(freest.id) - logged(freest.id)))} free so far). Check assignments before adding work.</p>}
        </Card>
      </div>
    </Page>
  )
}
function Member({ id, go }) {
  const { tasks, projects, can, removeTime } = useDemo()
  const { me, time, logged, util } = useHours()
  const p = person(id)
  if (!p) return <NotFound go={go} />
  const allowed = can('viewAllHours') || p.id === me
  const ts = tasks.filter((t) => t.people.includes(p.id))
  const ps = projects.filter((x) => x.team.includes(p.id))
  const mine = time.filter((x) => x.person === p.id)
  return (
    <Page title={p.name} sub={`${p.role} · ${p.team}`} back={{ label: 'Team', go: () => go('team') }}
      actions={<img className="dp-hero-face" src={face(p.id)} alt="" />}>
      <div className="dp-grid dp-grid--3">
        <Stat label="Utilisation" value={allowed ? `${util(p.id)}%` : '—'} note={allowed ? <Bar value={Math.min(util(p.id), 100)} tone={util(p.id) > 90 ? 'red' : undefined} /> : 'Hidden for your role'} />
        <Stat label="Hours this week" value={allowed ? `${fmtH(logged(p.id))} / ${fmtH(capToDate(p.id))}` : '—'} note={allowed ? `Weekly capacity ${CAPACITY[p.id]}h` : undefined} />
        <Stat label="Open tasks" value={ts.filter((t) => t.status !== 'Done').length} />
      </div>
      <div className="dp-grid dp-grid--2">
        <Card title="Tasks">{ts.map((t) => (
          <div key={t.id} className="dp-line"><span className="dp-line__main"><b>{t.title}</b><small>{t.due}{allowed ? ` · ${fmtH(hoursOf(time, (x) => x.task === t.id && x.person === p.id))} logged` : ''}</small></span><Badge>{t.status}</Badge></div>
        ))}</Card>
        <Card title="Projects">{ps.map((x) => <ProjectRow key={x.id} p={x} go={go} />)}</Card>
      </div>
      {allowed && (
        <Card title="Time log">
          {[...mine].reverse().map((x) => (
            <div key={x.id} className="dp-line">
              <span className="dp-line__main"><b>{fmtH(x.hours)} · {tasks.find((t) => t.id === x.task)?.title}</b><small>{x.day}{x.note ? ` · ${x.note}` : ''}</small></span>
              {(can('logTimeForOthers') || p.id === me) && can('logTime') && <button className="dp-inline" onClick={() => removeTime(x.id)} aria-label={`Remove ${fmtH(x.hours)} entry`}>Remove</button>}
            </div>
          ))}
          {!mine.length && <Empty>No hours logged this week.</Empty>}
        </Card>
      )}
    </Page>
  )
}

// ---------- Calendar (Month / Week / Day) lives in ./Calendar.jsx ----------
const CalendarPage = ({ focus, go, notify }) => <Calendar view={focus} go={go} notify={notify} />

// The visual each scheduled post uses (an asset or campaign cover), and a simple glyph for its channel.
const POST_ART = {
  q1: ['as1', ASSET_POSTER.as1], q2: ['as4', ASSET_POSTER.as4], q3: ['as6', ASSET_POSTER.as6],
  q4: ['c-northwind', CAMPAIGN_POSTER['c-northwind']], q5: ['c-monsoon-yt', CAMPAIGN_POSTER['c-monsoon-yt']],
}
function ChannelGlyph({ channel }) {
  const c = channel.toLowerCase()
  const kind = c.includes('youtube') ? 'yt' : c.includes('facebook') ? 'fb' : 'ig'
  return (
    <span className={`dp-chan dp-chan--${kind}`} title={channel} aria-hidden="true">
      {kind === 'ig' && <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#fff" strokeWidth="2"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="1" fill="#fff" stroke="none" /></svg>}
      {kind === 'fb' && <svg viewBox="0 0 24 24" width="14" height="14" fill="#fff"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21z" /></svg>}
      {kind === 'yt' && <svg viewBox="0 0 24 24" width="14" height="14" fill="#fff"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z" /></svg>}
    </span>
  )
}
function Publishing() {
  const { match, control } = useClientFilter()
  const list = PUBLISHING.filter((q) => match(q.client))
  return (
    <Page title="Publishing" sub="Scheduled posts across channels" actions={control}>
      <Card>
        {list.map((q) => {
          const [artId, poster] = POST_ART[q.id] || []
          return (
            <div key={q.id} className="dp-line">
              <span className="dp-post">
                <span className="dp-post__thumb">{poster ? <CoverThumb id={artId} poster={poster} label={`${q.title} preview`} /> : <BrandArt brand={q.client} />}</span>
                <ChannelGlyph channel={q.channel} />
              </span>
              <span className="dp-line__main"><b>{q.title}</b><small>{client(q.client).name} · {q.channel}</small></span>
              <span className="dp-muted">{q.when}</span>
              <Badge>{q.status}</Badge>
            </div>
          )
        })}
        {!list.length && <Empty>Nothing scheduled for this client.</Empty>}
        <p className="dp-note">Publishing to real social accounts is turned off in the demo.</p>
      </Card>
    </Page>
  )
}

// ---------- Strategy ----------
function RealStrategy({ rows, go, real }) {
  const add = useAdd('Strategy', real, 'New strategy +')
  const all = rows.strategies
  const count = (st) => all.filter((s) => s.status === st).length
  const pct = (k) => (all.length ? Math.round((k / all.length) * 100) : 0)
  const name = (id) => rows.clients.find((c) => c.id === id)?.name || 'Client'
  return (
    <Page title="Strategy" sub="Positioning and goals for each client" actions={add.button}>
      {add.panel}
      <div className="dp-grid dp-grid--4">
        <Stat label="Strategies" value={all.length} note={`Across ${new Set(all.map((s) => s.client_id)).size === 1 ? "1 client" : `${new Set(all.map((s) => s.client_id)).size} clients`}`} />
        <Stat label="Approved" value={count('Approved')} note={`${count('Approved')} of ${all.length} signed off`} tone="green" meter={pct(count('Approved'))} />
        <Stat label="In review" value={count('In review')} note="With the client for feedback" meter={pct(count('In review'))} />
        <Stat label="Drafts" value={count('Draft')} note="Still being written" meter={pct(count('Draft'))} />
      </div>
      <div className="dp-grid dp-grid--3">
        {all.map((s) => {
          const live = rows.campaigns.filter((x) => x.client_id === s.client_id)
          const channels = [...new Set(live.map((x) => x.channel).filter(Boolean))]
          return (
            <div key={s.id} className="dp-card dp-strat">
              <span className="dp-card__head"><h2>{s.title}</h2><RealStatus real={real} table="portal_strategies" keyName="strategies" row={s} options={REAL_SECTIONS.Strategy.fields[3].options} label={`Status of ${s.title}`} /></span>
              <span className="dp-muted">{name(s.client_id)}{s.pillar ? ` · ${s.pillar}` : ''}</span>
              {s.goal && <span className="dp-big">{s.goal}</span>}
              {s.progress != null
                ? <span className="dp-strat__prog"><small>Progress to goal</small><Bar value={s.progress} /><b>{s.progress}%</b></span>
                : s.review_on && <span className="dp-strat__prog"><small>Review {s.review_on}</small></span>}
              <span className="dp-strat__foot"><small>{live.length ? `${live.length} campaign${live.length === 1 ? '' : 's'}${channels.length ? ` · ${channels.join(', ')}` : ''}` : 'No campaigns yet'}</small></span>
            </div>
          )
        })}
        {!all.length && <Empty>No strategies yet. Press “New strategy +” to add one.</Empty>}
      </div>
      <p className="dp-note">Deleting is in <button className="dp-inline" onClick={() => go('my-data')}>My data</button>.</p>
    </Page>
  )
}
function Strategy(props) {
  const real = useRealData()
  const { role } = useDemo()
  if (real.loading) return <PendingPage title="Strategy" />
  if (real.rows && role !== 'client') return <RealStrategy rows={real.rows} real={real} go={props.go} />
  return <SampleStrategy {...props} />
}
function SampleStrategy({ go }) {
  const n = STRATEGY.length
  const count = (st) => STRATEGY.filter((s) => s.status === st).length
  const pct = (k) => Math.round((k / n) * 100)
  return (
    <Page title="Strategy" sub="Positioning and goals for each client">
      <div className="dp-grid dp-grid--4">
        <Stat label="Strategies" value={n} note={`One for each of ${new Set(STRATEGY.map((s) => s.client)).size} clients`} />
        <Stat label="Approved" value={count('Approved')} note={`${count('Approved')} of ${n} signed off`} tone="green" meter={pct(count('Approved'))} />
        <Stat label="In review" value={count('In review')} note="With the client for feedback" meter={pct(count('In review'))} />
        <Stat label="Drafts" value={count('Draft')} note="Still being written" meter={pct(count('Draft'))} />
      </div>
      <div className="dp-grid dp-grid--3">
        {STRATEGY.map((s) => {
          const c = client(s.client)
          const live = CAMPAIGNS.filter((x) => x.client === s.client)
          const channels = [...new Set(live.map((x) => x.channel.replace(/^Instagram Reels$/, 'Reels')))]
          const owner = TEAM.find((t) => t.id === c.owner)
          return (
            <button key={s.id} className="dp-card dp-card--click dp-strat" onClick={() => go(`clients/${s.client}`)}>
              <span className="dp-card__head"><h2>{s.title}</h2><Badge>{s.status}</Badge></span>
              <span className="dp-muted">{c.name} · {s.pillar}</span>
              <span className="dp-big">{s.goal}</span>
              {s.progress != null
                ? <span className="dp-strat__prog"><small>Progress to goal</small><Bar value={s.progress} /><b>{s.progress}%</b></span>
                : <span className="dp-strat__prog"><small>{s.status === 'In review' ? `Client feedback due ${s.review}` : `Draft due for review ${s.review}`}</small></span>}
              <span className="dp-strat__foot">
                <small>{live.length ? `${live.length} campaign${live.length === 1 ? '' : 's'} · ${channels.join(', ')}` : 'No campaigns yet'}</small>
                {owner && <small>Owner: {owner.name}</small>}
              </span>
            </button>
          )
        })}
      </div>
    </Page>
  )
}

// ---------- Analytics / reports ----------
function Analytics({ go }) {
  const activeP = PROJECTS.filter((p) => p.status !== 'Completed')
  const riskP = activeP.filter((p) => p.status === 'At risk').length
  const max = Math.max(...REVENUE.map((r) => r.value))
  // One plain-language takeaway, worked out from the same sample data as the cards below.
  const cur = REVENUE[REVENUE.length - 1], prev = REVENUE[REVENUE.length - 2]
  const growth = Math.round(((cur.value - prev.value) / prev.value) * 100)
  const scored = CAMPAIGNS.filter((c) => c.roas)
  const best = [...scored].sort((a, b) => b.roas - a.roas)[0]
  const worst = [...scored].sort((a, b) => a.roas - b.roas)[0]
  return (
    <Page title="Analytics" sub="Agency performance · last 6 months">
      <p className="dp-insight" role="note">
        <span className="dp-insight__tag">Insight</span>
        <span>Revenue grew {growth}% in {cur.month} to ₹{cur.value}L. <b>{best.name}</b> ({best.channel}) returns the most at {best.roas}× ROAS, while <b>{worst.name}</b> ({worst.channel}) is lowest at {worst.roas}×{worst.spend / worst.budget > 0.85 ? ' and has used most of its budget' : ''}.</span>
      </p>
      <div className="dp-grid dp-grid--4">
        <Stat label="Monthly revenue" value="₹15L" note="83% of the ₹18L target" tone="green" meter={83} />
        <Stat label="Active projects" value={activeP.length} note={`${activeP.length - riskP} of ${activeP.length} on track, ${riskP} at risk`} meter={Math.round(((activeP.length - riskP) / activeP.length) * 100)} />
        <Stat label="On-time delivery" value="91%" note="+4 pts this quarter" tone="green" meter={91} />
        <Stat label="Client NPS" value="62" note="Score out of 100 · sample of 6 clients" meter={62} />
      </div>
      <div className="dp-grid dp-grid--2">
        <Card title="Revenue (₹ lakh)">
          <div className="dp-chart">
            {REVENUE.map((r) => (
              <span key={r.month}><i style={{ height: `${(r.value / max) * 100}%` }} title={`₹${r.value}L`} /><small>{r.month}</small></span>
            ))}
          </div>
        </Card>
        <Card title="Top campaigns by ROAS" link={{ label: 'Advertising', go: () => go('advertising') }}>
          {[...CAMPAIGNS].filter((c) => c.roas).sort((a, b) => b.roas - a.roas).slice(0, 5).map((c) => (
            <button key={c.id} className="dp-kv dp-kv--bar dp-line--click" onClick={() => go(`advertising/${c.id}`)}>
              <span>{c.name} · {c.channel}</span><Bar value={(c.roas / 5.5) * 100} /><b>{c.roas}×</b>
            </button>
          ))}
        </Card>
      </div>
    </Page>
  )
}
function RealDeliveryReports({ rows, go }) {
  const stats = rows.clients.map((c) => {
    const ps = rows.projects.filter((p) => p.client_id === c.id)
    const pids = new Set(ps.map((p) => p.id))
    const ts = rows.tasks.filter((t) => pids.has(t.project_id))
    const ap = rows.approvals.filter((a) => a.client_id === c.id)
    const inv = rows.invoices.filter((i) => i.client_id === c.id)
    const sum = (list, st) => list.filter((i) => i.status === st).reduce((n, i) => n + Number(i.amount_inr || 0), 0)
    return { c, projects: ps.length, done: ps.filter((p) => p.status === 'Completed').length, tasks: ts.length, tasksDone: ts.filter((t) => t.status === 'Done').length, decided: ap.filter((a) => a.decision).length, approvals: ap.length, paid: sum(inv, 'Paid'), unpaid: sum(inv, 'Due') + sum(inv, 'Overdue') }
  })
  const tot = (k) => stats.reduce((n, r) => n + r[k], 0)
  return (
    <Page title="Reports" sub="Delivery per client, from your projects, tasks, approvals and invoices">
      <div className="dp-grid dp-grid--4">
        <Stat label="Projects delivered" value={`${tot('done')} of ${tot('projects')}`} note="Marked Completed" tone="green" meter={tot('projects') ? Math.round((tot('done') / tot('projects')) * 100) : 0} />
        <Stat label="Tasks done" value={`${tot('tasksDone')} of ${tot('tasks')}`} note="Across all projects" meter={tot('tasks') ? Math.round((tot('tasksDone') / tot('tasks')) * 100) : 0} />
        <Stat label="Approvals decided" value={`${tot('decided')} of ${tot('approvals')}`} note="Client and internal sign-offs" meter={tot('approvals') ? Math.round((tot('decided') / tot('approvals')) * 100) : 0} />
        <Stat label="Collected" value={inr(tot('paid'))} note={`${inr(tot('unpaid'))} still unpaid`} tone="green" />
      </div>
      <Card>
        {stats.map((r) => (
          <div key={r.c.id} className="dp-line">
            <span className="dp-line__main"><b>{r.c.name}</b><small>{r.projects ? `${r.done} of ${r.projects} projects delivered · ${r.tasksDone} of ${r.tasks} tasks done` : 'No projects yet'}</small></span>
            <span className="dp-line__sum"><small>{r.approvals ? `${r.decided} of ${r.approvals} approvals decided` : 'No approvals'} · {inr(r.paid)} paid{r.unpaid ? ` · ${inr(r.unpaid)} unpaid` : ''}</small></span>
          </div>
        ))}
        {!stats.length && <Empty>Add a client and a project to see delivery reports.</Empty>}
      </Card>
      <p className="dp-note">Figures come from your own data. Running ads? Switch the Advertising tools on in <button className="dp-inline" onClick={() => go('settings')}>Settings</button> to get campaign reports.</p>
    </Page>
  )
}
function RealReports({ rows, go }) {
  const stats = rows.clients.map((c) => {
    const cs = rows.campaigns.filter((x) => x.client_id === c.id)
    const sum = (k) => cs.reduce((n, x) => n + Number(x[k] || 0), 0)
    const spend = sum('spend'), reach = sum('reach'), clicks = sum('clicks'), conv = sum('conversions')
    return { c, n: cs.length, spend, reach, clicks, conv, ctr: reach ? (clicks / reach) * 100 : 0, cpa: conv ? spend / conv : 0 }
  })
  const withData = stats.filter((r) => r.n)
  const total = (k) => stats.reduce((n, r) => n + r[k], 0)
  const csv = () => {
    const q = (v) => `"${String(v).replace(/"/g, '""')}"`
    const head = ['Client', 'Campaigns', 'Spend (INR)', 'Reach', 'Clicks', 'Conversions', 'CTR %', 'Cost per conversion (INR)']
    const body = stats.map((r) => [r.c.name, r.n, r.spend, r.reach, r.clicks, r.conv, r.ctr.toFixed(2), r.cpa ? r.cpa.toFixed(0) : ''])
    const blob = new Blob([[head, ...body].map((l) => l.map(q).join(',')).join('\n')], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'client-performance.csv'; a.click(); URL.revokeObjectURL(a.href)
  }
  return (
    <Page title="Reports" sub="Performance per client, calculated from your real campaigns">
      <div className="dp-grid dp-grid--4">
        <Stat label="Clients covered" value={withData.length} note={`of ${stats.length} clients have campaigns`} meter={stats.length ? Math.round((withData.length / stats.length) * 100) : 0} />
        <Stat label="Total spend" value={inr(total('spend'))} note={`${num(total('clicks'))} clicks`} />
        <Stat label="Reach" value={num(total('reach'))} note="Across all campaigns" />
        <Stat label="Conversions" value={num(total('conv'))} note={total('conv') ? `${inr(Math.round(total('spend') / total('conv')))} per conversion` : 'No conversions yet'} tone="green" />
      </div>
      <Card>
        {stats.map((r) => (
          <div key={r.c.id} className="dp-line">
            <span className="dp-line__main"><b>{r.c.name}</b><small>{r.n ? `${r.n} ${r.n === 1 ? 'campaign' : 'campaigns'} · ${inr(r.spend)} spent · ${num(r.reach)} reach` : 'No campaigns yet'}</small></span>
            <span className="dp-line__bar"><small>{r.n ? `${num(r.clicks)} clicks · ${r.ctr.toFixed(1)}% CTR · ${num(r.conv)} conversions${r.cpa ? ` · ${inr(Math.round(r.cpa))} each` : ''}` : '—'}</small></span>
          </div>
        ))}
        {!stats.length && <Empty>Add a client and campaigns in My data to see reports.</Empty>}
      </Card>
      <p className="dp-note">Figures come from the campaigns in <button className="dp-inline" onClick={() => go('my-data')}>My data</button>. <button className="dp-inline" onClick={csv}>Download (CSV)</button></p>
    </Page>
  )
}
function Reports(props) {
  const real = useRealData()
  const { role, modules } = useDemo()
  if (real.loading) return <PendingPage title="Reports" />
  if (real.rows && role !== 'client') return modules.ads ? <RealReports rows={real.rows} go={props.go} /> : <RealDeliveryReports rows={real.rows} go={props.go} />
  return <SampleReports {...props} />
}
function SampleDeliveryReports({ go }) {
  const { role, projects, tasks, approvals } = useDemo()
  const list = CLIENTS.filter((c) => role !== 'client' || c.id === CLIENT_ROLE_CLIENT)
  const stats = list.map((c) => {
    const ps = projects.filter((p) => p.client === c.id)
    const ids = new Set(ps.map((p) => p.id))
    const ts = tasks.filter((t) => ids.has(t.project))
    const ap = approvals.filter((x) => x.client === c.id)
    const inv = ALL_INVOICES.filter((i) => i.client === c.id)
    const sum = (st) => inv.filter((i) => i.status === st).reduce((n, i) => n + i.amount, 0)
    return { c, projects: ps.length, done: ps.filter((p) => p.status === 'Completed').length, tasks: ts.length, tasksDone: ts.filter((t) => t.status === 'Done').length, decided: ap.filter((x) => x.decision).length, approvals: ap.length, paid: sum('Paid'), unpaid: sum('Due') + sum('Overdue') }
  })
  const tot = (k) => stats.reduce((n, r) => n + r[k], 0)
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0)
  return (
    <Page title="Reports" sub="Delivery per client, from projects, tasks, approvals and invoices">
      <div className="dp-grid dp-grid--4">
        <Stat label="Projects delivered" value={`${tot('done')} of ${tot('projects')}`} note="Marked Completed" tone="green" meter={pct(tot('done'), tot('projects'))} />
        <Stat label="Tasks done" value={`${tot('tasksDone')} of ${tot('tasks')}`} note="Across all projects" meter={pct(tot('tasksDone'), tot('tasks'))} />
        <Stat label="Approvals decided" value={`${tot('decided')} of ${tot('approvals')}`} note="Client and internal sign-offs" meter={pct(tot('decided'), tot('approvals'))} />
        <Stat label="Collected" value={inr(tot('paid'))} note={`${inr(tot('unpaid'))} still unpaid`} tone="green" />
      </div>
      <Card>
        {stats.map((r) => (
          <button key={r.c.id} className="dp-line dp-line--click" onClick={() => go(`clients/${r.c.id}`)}>
            <span className="dp-line__main"><b>{r.c.name}</b><small>{r.projects ? `${r.done} of ${r.projects} projects delivered · ${r.tasksDone} of ${r.tasks} tasks done` : 'No projects yet'}</small></span>
            <span className="dp-line__sum"><small>{r.approvals ? `${r.decided} of ${r.approvals} approvals decided` : 'No approvals'} · {inr(r.paid)} paid{r.unpaid ? ` · ${inr(r.unpaid)} unpaid` : ''}</small></span>
          </button>
        ))}
        {!stats.length && <Empty>No clients to report on.</Empty>}
      </Card>
      <p className="dp-note">Sample figures. Running ads? Switch the Advertising tools on in <button className="dp-inline" onClick={() => go('settings')}>Settings</button> to get campaign reports.</p>
    </Page>
  )
}
function SampleReports({ go, notify }) {
  const { role, can, modules } = useDemo()
  if (!modules.ads) return <SampleDeliveryReports go={go} />
  const REPORTS = ALL_REPORTS.filter((r) => role !== 'client' || r.client === CLIENT_ROLE_CLIENT)
  const sent = REPORTS.filter((r) => r.status === 'Sent').length
  const drafts = REPORTS.filter((r) => r.status === 'Draft').length
  const pct = (n) => (REPORTS.length ? Math.round((n / REPORTS.length) * 100) : 0)
  return (
    <Page title="Reports" sub="Client reports built from campaign data">
      <div className="dp-grid dp-grid--4">
        <Stat label="Total reports" value={REPORTS.length} note={`${new Set(REPORTS.map((r) => r.client)).size} clients covered`} />
        <Stat label="Sent to clients" value={sent} note={`${sent} of ${REPORTS.length} delivered`} tone="green" meter={pct(sent)} />
        <Stat label="Drafts to finish" value={drafts} note={drafts ? 'Review, then send to the client' : 'All caught up'} meter={pct(drafts)} />
        <Stat label="Latest update" value={REPORTS[0]?.updated || '—'} note={REPORTS[0] ? REPORTS[0].title : 'No reports yet'} />
      </div>
      <Card>
        {REPORTS.map((r) => (
          <button key={r.id} className="dp-line dp-line--click" onClick={() => go(`reports/${r.id}`)}>
            <span className="dp-line__main"><b>{r.title}</b><small>{r.period} · updated {r.updated}</small></span>
            <Badge>{r.status}</Badge>
          </button>
        ))}
      </Card>
      {can('exportFinance') && <p className="dp-note">Exports are generated in your browser from sample data. <button className="dp-inline" onClick={reportsCsv}>Download list (CSV)</button></p>}
    </Page>
  )
}
function ReportDetail({ id, go, notify }) {
  const [send, setSend] = useState(null)
  const { role, can, modules } = useDemo()
  if (!modules.ads) {
    return (
      <Page title="Campaign reports are switched off" sub="Advertising tools are turned off for this workspace." back={{ label: 'Reports', go: () => go('reports') }}>
        <Card><Empty>Campaign reports need the Advertising tools. The owner can switch them on in Settings.</Empty></Card>
      </Page>
    )
  }
  const r = byId(ALL_REPORTS, id)
  if (!r || (role === 'client' && r.client !== CLIENT_ROLE_CLIENT)) return <NotFound go={go} />
  const cs = CAMPAIGNS.filter((c) => c.client === r.client)
  const spend = cs.reduce((s, c) => s + c.spend, 0)
  const conv = cs.reduce((s, c) => s + c.conversions, 0)
  const budget = cs.reduce((s, c) => s + c.budget, 0)
  const withRoas = cs.filter((c) => c.roas)
  const roasAvg = withRoas.length ? Math.round((withRoas.reduce((s, c) => s + c.roas, 0) / withRoas.length) * 10) / 10 : 0
  return (
    <Page title={r.title} sub={`${client(r.client).name} · ${r.period}`} back={{ label: 'Reports', go: () => go('reports') }}
      actions={<><Badge>{r.status}</Badge>
        <button className="dp-pill dp-pill--light" onClick={() => reportPdf(r)}>Download PDF</button>
        {can('exportFinance') && <button className="dp-pill dp-pill--light" onClick={() => reportCsv(r)}>Download CSV</button>}
        {can('sendToClient') && <button className="dp-pill" onClick={() => setSend(true)}>Send to client</button>}</>}>
      {send && <SendDialog to={client(r.client).email} name={client(r.client).contact} subject={`${r.title} (${r.period})`} attachment={`${r.id}-${r.client}.pdf`} onClose={() => setSend(false)} onSent={() => notify(`Demo: nothing was sent. A live workspace would email ${client(r.client).email}`)} />}
      <div className="dp-grid dp-grid--4">
        <Stat label="Spend" value={inr(spend)} note={`${budget ? Math.round((spend / budget) * 100) : 0}% of ${inr(budget)} budget`} meter={budget ? Math.round((spend / budget) * 100) : 0} />
        <Stat label="Conversions" value={num(conv)} note={`From ${cs.length} campaign${cs.length === 1 ? '' : 's'}`} />
        <Stat label="Cost per conversion" value={conv ? inr(Math.round(spend / conv)) : '—'} note={conv ? 'Spend ÷ conversions' : 'No conversions yet'} />
        <Stat label="Average ROAS" value={roasAvg ? `${roasAvg}×` : '—'} note={roasAvg ? `${roasAvg}× of a 4× target` : 'Not started'} tone={roasAvg && roasAvg < 2 ? 'red' : undefined} meter={Math.min(100, Math.round((roasAvg / 4) * 100))} />
      </div>
      <Card title="Campaigns in this report">{cs.map((c) => <CampaignRow key={c.id} c={c} go={go} />)}</Card>
    </Page>
  )
}

// ---------- Assets ----------
function Assets({ go }) {
  const [tab, setTab] = useState('All')
  const [open, setOpen] = useState(null)
  const opener = useRef(null)
  const { match, control } = useClientFilter()
  const { approvals } = useDemo()
  const list = ASSETS.filter((a) => (tab === 'All' || a.status === tab) && match(a.client))
  const show = (a, el) => { opener.current = el; setOpen(a.id) }
  const cur = ASSETS.find((a) => a.id === open)
  const reviewId = cur && Object.keys(APPROVAL_ASSET).find((k) => APPROVAL_ASSET[k] === cur.id && approvals.some((x) => x.id === k))
  const close = useCallback(() => setOpen(null), [])
  return (
    <Page title="Assets" sub="Creative files across clients" actions={control}>
      <Tabs label="Asset status" value={tab} options={['All', 'Approved', 'Client review', 'In review', 'Draft']} onChange={setTab} />
      <div className="dp-grid dp-grid--3">
        {list.map((a) => (
          <div key={a.id} className="dp-card dp-asset dp-asset--click" onClick={(e) => show(a, e.currentTarget.querySelector('.dp-asset__open'))}>
            <span className="dp-asset__art">{ASSET_POSTER[a.id] ? <CoverArt id={a.id} poster={ASSET_POSTER[a.id]} label={`${a.title} cover`} /> : null}</span>
            <button type="button" className="dp-asset__open dp-clamp" title={a.title} aria-haspopup="dialog" onClick={(e) => { e.stopPropagation(); show(a, e.currentTarget) }}><b>{a.title}</b></button>
            <small>{a.kind} - {a.version} - {a.date}</small>
            <Badge>{a.status}</Badge>
          </div>
        ))}
        {!list.length && <Empty>No assets match these filters.</Empty>}
      </div>
      {cur && (
        <AssetPreview title={cur.title} meta={`${cur.kind} · ${cur.version} · ${cur.date}`} status={<Badge>{cur.status}</Badge>} client={client(cur.client).name}
          cover={<CoverArt id={cur.id} poster={ASSET_POSTER[cur.id]} label={`${cur.title} cover`} />} returnTo={opener} onClose={close}
          actions={reviewId && <button type="button" className="dp-pill" onClick={() => { close(); go(`approvals/${reviewId}`) }}>Open review</button>} />
      )}
    </Page>
  )
}

// ---------- Finance ----------
function RealInvoices({ rows, go, real }) {
  const add = useAdd('Invoices', real, 'New invoice +')
  const [tab, setTab] = useState('All')
  const name = (id) => rows.clients.find((c) => c.id === id)?.name || 'Client'
  const all = rows.invoices
  const list = all.filter((i) => tab === 'All' || i.status === tab)
  const total = (st) => all.filter((i) => i.status === st).reduce((n, i) => n + Number(i.amount_inr || 0), 0)
  const billed = all.reduce((n, i) => n + Number(i.amount_inr || 0), 0) || 1
  const pct = (st) => Math.round((total(st) / billed) * 100)
  return (
    <Page title="Invoices" sub="Finance overview" actions={add.button}>
      {add.panel}
      <div className="dp-grid dp-grid--4">
        <Stat label="Outstanding" value={inr(total('Due'))} note={`${pct('Due')}% of billed`} meter={pct('Due')} />
        <Stat label="Overdue" value={inr(total('Overdue'))} note={`${pct('Overdue')}% of billed`} tone="red" meter={pct('Overdue')} />
        <Stat label="Collected" value={inr(total('Paid'))} note={`${pct('Paid')}% of billed`} tone="green" meter={pct('Paid')} />
        <Stat label="Unpaid" value={`${all.filter((x) => x.status !== 'Paid').length} of ${all.length}`} note="Invoices still to be paid" meter={all.length ? Math.round((all.filter((x) => x.status !== 'Paid').length / all.length) * 100) : 0} />
      </div>
      <Tabs label="Invoice status" value={tab} options={['All', 'Due', 'Overdue', 'Paid']} onChange={setTab} />
      <Card>
        {list.map((i) => (
          <div key={i.id} className="dp-line">
            <span className="dp-line__main"><b>{i.number}</b><small>{i.issued_on ? `Issued ${dayText(i.issued_on)}` : 'No issue date'}{i.due_on ? ` · due ${dayText(i.due_on)}` : ''}</small></span>
            <span>{name(i.client_id)}</span>
            <b>{inr(i.amount_inr)}</b>
            <RealStatus real={real} table="portal_invoices" keyName="invoices" row={i} options={['Due', 'Overdue', 'Paid']} label={`Status of ${i.number}`} />
          </div>
        ))}
        {!list.length && <Empty>No invoices here yet. Press “New invoice +” to add one.</Empty>}
      </Card>
      <p className="dp-note">Deleting is in <button className="dp-inline" onClick={() => go('my-data')}>My data</button>.</p>
    </Page>
  )
}
function Invoices(props) {
  const real = useRealData()
  const { role } = useDemo()
  if (real.loading) return <PendingPage title="Invoices" />
  if (real.rows && role !== 'client') return <RealInvoices rows={real.rows} real={real} go={props.go} />
  return <SampleInvoices {...props} />
}
function SampleInvoices({ go, notify }) {
  const [tab, setTab] = useState('All')
  const [send, setSend] = useState(null)
  const { role, can } = useDemo()
  const isClient = role === 'client'
  const INVOICES = ALL_INVOICES.filter((i) => !isClient || i.client === CLIENT_ROLE_CLIENT)
  const list = INVOICES.filter((i) => tab === 'All' || i.status === tab)
  const total = (s) => INVOICES.filter((i) => i.status === s).reduce((n, i) => n + i.amount, 0)
  const billed = INVOICES.reduce((n, i) => n + i.amount, 0) || 1
  const pct = (s) => Math.round((total(s) / billed) * 100)
  return (
    <Page title="Invoices" sub="Finance overview · sample figures"
      actions={can('exportFinance') && <button className="dp-pill dp-pill--light" onClick={() => invoiceCsv(list, `invoices-${tab.toLowerCase()}.csv`)}>Export CSV</button>}>
      {send && <SendDialog to={client(send.client).email} name={client(send.client).contact} subject={`Invoice ${send.id} from Adsync`} attachment={`${send.id}.pdf`} onClose={() => setSend(null)} onSent={() => notify(`Demo: nothing was sent. A live workspace would email ${client(send.client).email}`)} />}
      <div className="dp-grid dp-grid--4">
        {!isClient && <Stat label="Monthly revenue" value="₹15L" note="83% of the ₹18L target" tone="green" meter={83} />}
        <Stat label="Outstanding" value={inr(total('Due'))} note={`${pct('Due')}% of billed · due 15 Nov`} meter={pct('Due')} />
        <Stat label="Overdue" value={inr(total('Overdue'))} note={`${pct('Overdue')}% of billed · Kite Finance`} tone="red" meter={pct('Overdue')} />
        <Stat label="Collected (Oct)" value={inr(total('Paid'))} note={`${pct('Paid')}% of billed`} tone="green" meter={pct('Paid')} />
      </div>
      <Tabs label="Invoice status" value={tab} options={['All', 'Due', 'Overdue', 'Paid']} onChange={setTab} />
      <Card>
        {list.map((i) => (
          <div key={i.id} className="dp-line">
            <span className="dp-line__main"><b>{i.id}</b><small>Issued {i.issued} · due {i.due}</small></span>
            {isClient ? <span>{client(i.client).name}</span> : <button className="dp-inline" onClick={() => go(`clients/${i.client}`)}>{client(i.client).name}</button>}
            <b>{inr(i.amount)}</b>
            <Badge>{i.status}</Badge>
            <span className="dp-line__tools">
              <button className="dp-inline" onClick={() => invoicePdf(i)} aria-label={`Download ${i.id} as PDF`}>PDF</button>
              {can('sendToClient') && <button className="dp-inline" onClick={() => setSend(i)} aria-label={`Send ${i.id} to ${client(i.client).name}`}>Send</button>}
            </span>
          </div>
        ))}
        {can('sendToClient') && <div className="dp-actions">
          <button className="dp-pill dp-pill--light" onClick={() => notify('Payment reminders are turned off in the public demo')}>Send reminders</button>
          <Locked>Payments and payouts are disabled in the demo</Locked>
        </div>}
      </Card>
    </Page>
  )
}

// ---------- Settings (administration stays locked) ----------
// Both parts save to the workspace row, then tell the menu (src/screens/Dashboard.jsx).
function WorkspaceSettings({ workspace }) {
  const { modules } = useDemo()
  const [saved, setSaved] = useState(workspace.name || '')
  const [tools, setTools] = useState(workspace.preferences?.more === true)
  const [name, setName] = useState(workspace.name || '')
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState({}) // { where, ok?, err? }
  const save = async (where, patch, ok) => {
    setBusy(where); setMsg({})
    try {
      const w = await portal.saveWorkspace(workspace.id, patch)
      setSaved(w.name)
      setTools(w.preferences?.more === true)
      if (where === 'name') setName(w.name)
      window.dispatchEvent(new CustomEvent('adsync:workspace', { detail: w }))
      setMsg({ where, ok })
    } catch (e) { setMsg({ where, err: `Not saved. ${friendly(e).text}` }) } finally { setBusy('') }
  }
  const submit = (e) => {
    e.preventDefault()
    const n = name.trim().replace(/\s+/g, ' ')
    if (n.length < 2) return setMsg({ where: 'name', err: 'Write your agency’s name.' })
    save('name', { name: n }, 'Saved. It shows at the top of your workspace and on your clients’ review links.')
  }
  const note = (where) => msg.where === where && (msg.err ? <p className="md-err" role="alert">{msg.err}</p> : <p className="dp-muted" role="status">{msg.ok}</p>)
  return (
    <>
      <Card title="Agency name">
        <form className="st-name" onSubmit={submit} noValidate>
          <input aria-label="Agency name" value={name} maxLength={120} autoComplete="organization" disabled={busy === 'name'} onChange={(e) => { setName(e.target.value); setMsg({}) }} />
          <button type="submit" className="dp-pill" disabled={busy === 'name' || name.trim() === saved}>{busy === 'name' ? 'Saving…' : 'Save name'}</button>
        </form>
        {note('name')}
      </Card>
      <Card title="More tools">
        <p className="dp-muted">Projects, meetings, invoices, extra work, reports, strategy, advertising, the client portal and the team check-in. Switch them on when you need them. Nothing is deleted.</p>
        <label className="st-switch"><input type="checkbox" role="switch" checked={tools} disabled={busy === 'more'} onChange={(e) => save('more', { prefs: { more: e.target.checked } }, 'Saved.')} /><span>{tools ? 'On: more tools are in the menu' : 'Off: the menu stays simple'}</span></label>
        {note('more')}
      </Card>
      {tools && <Card title="Advertising">
        <p className="dp-muted">Switch this off if your agency doesn’t run ad campaigns. Nothing is deleted.</p>
        <label className="st-switch"><input type="checkbox" role="switch" checked={modules.ads} disabled={busy === 'ads'} onChange={(e) => save('ads', { prefs: { ads: e.target.checked } }, 'Saved.')} /><span>{modules.ads ? 'On: Advertising is in the menu' : 'Off: Advertising is hidden'}</span></label>
        {note('ads')}
      </Card>}
      {tools && <Card title="Team check-in"><p className="dp-muted">Ask your team one short question a week. <a className="dp-inline" href="#dashboard/pulse">Open Pulse</a></p></Card>}
    </>
  )
}
function Settings({ go }) {
  const { modules, setAds, can } = useDemo()
  const real = useRealData()
  if (real.loading) return <PendingPage title="Settings" />
  if (real.rows) {
    return (
      <Page title="Settings" sub="Your workspace">
        {real.workspace && <WorkspaceSettings workspace={real.workspace} />}
        {real.workspace && !real.team && <Card title="Your team"><p className="dp-muted">A role is someone’s title; it doesn’t change what they can do.</p><TeamList /><div className="dp-actions"><button type="button" className="dp-pill dp-pill--light" onClick={() => window.dispatchEvent(new Event('adsync:invite'))}>Invite someone</button></div></Card>}
        <Card title="Edit or delete your data"><p className="dp-muted">Clients, projects, invoices and everything else you saved. <button type="button" className="dp-inline" onClick={() => go('my-data')}>Open My data</button></p></Card>
        <Card title="Your profile"><p className="dp-muted">Change your name or photo, or log out, on <a className="dp-inline" href="#profile">your profile</a>.</p></Card>
      </Page>
    )
  }
  return (
    <Page title="Settings" sub="Workspace administration">
      <div className="dp-grid dp-grid--2">
        <Card title="Workspace">
          <div className="dp-kv"><span>Name</span><b>Adsync Creative Agency</b></div>
          <div className="dp-kv"><span>Region</span><b>India · Asia/Kolkata · INR</b></div>
          <div className="dp-kv"><span>Plan</span><b>Demo</b></div>
        </Card>
        <Card title="Advertising tools">
          <p className="dp-muted">Advertising, Analytics and Publishing are for agencies that run ad campaigns or post to social channels. Switch them off if your agency doesn’t; the other pages stay.</p>
          <label className="st-switch">
            <input type="checkbox" role="switch" checked={modules.ads} disabled={!can('setModules')} onChange={(e) => setAds(e.target.checked)} />
            <span>{modules.ads ? 'On: showing Advertising, Analytics and Publishing' : 'Off: those pages are hidden'}</span>
          </label>
          {!can('setModules') && <small className="dp-muted">Only the Owner can change this.</small>}
        </Card>
        <Card title="Administration">
          <p className="dp-muted">Billing, roles, integrations, data export and deletion are protected. In the public demo they’re read-only.</p>
          <div className="dp-actions">
            <button className="dp-pill dp-pill--light" disabled>Edit roles</button>
            <button className="dp-pill dp-pill--light" disabled>Delete workspace</button>
          </div>
          <Locked />
        </Card>
      </div>
      <Card title="Roles and what they can do">
        <div className="rl-wrap"><table className="rl">
          <thead><tr><th scope="col">Action</th>{ROLE_KEYS.map((k) => <th scope="col" key={k}>{ROLES[k].label}</th>)}</tr></thead>
          <tbody>
            {Object.keys(ACTIONS).map((a) => (
              <tr key={a}><th scope="row">{ACTION_LABELS[a]}</th>{ROLE_KEYS.map((k) => <td key={k}>{ACTIONS[a].includes(k) ? <span aria-label="Allowed">✓</span> : <span className="rl-no" aria-label="Not allowed">–</span>}</td>)}</tr>
            ))}
          </tbody>
        </table></div>
        <p className="dp-muted">Use “View as” in the sidebar to try each role. In this demo it only switches the view; it isn’t a login. In a live workspace, access is enforced on the server.</p>
      </Card>
    </Page>
  )
}

export function Restricted({ go, role, page, hidden }) {
  const to = PAGE_ACCESS[role][0]
  if (hidden) return (
    <Page title="Switched off" sub="Advertising tools are turned off for this workspace.">
      <Card><p>Advertising, Analytics and Publishing are hidden because this agency doesn’t run ad campaigns. The Owner can turn them back on in Settings.</p><button className="dp-pill" onClick={() => go(canPage(role, 'settings') ? 'settings' : to === 'dashboard' ? '' : to)}>{canPage(role, 'settings') ? 'Open Settings' : 'Go to a page you can open'}</button></Card>
    </Page>
  )
  return (
    <Page title="Access restricted" sub={`The ${ROLES[role].label} role can’t open ${page ? 'this page' : 'the dashboard home'}.`}>
      <Card><p>{ROLES[role].blurb}</p><button className="dp-pill" onClick={() => go(to === 'dashboard' ? '' : to)}>Go to a page you can open</button></Card>
    </Page>
  )
}

function NotFound({ go }) {
  return (
    <Page title="Not found" sub="That item isn’t in the demo data." back={{ label: 'Dashboard', go: () => go('') }} />
  )
}

// Figma "Campaign detail" (src/demo/ProjectPages.jsx), with the demo's not-found page as fallback
const CampaignDetail = ({ id, go, notify }) => <CampaignDetailPage id={id} go={go} notify={notify} notFound={<NotFound go={go} />} />

// ---------- Dashboard (address: today): everyone's first page. A teammate sees only their own work and clients. ----------
// One calm list for the signed-in person: what is genuinely theirs to do now, who is waiting on them, and what they are
// waiting for. Everything is derived from the task list, so there is nothing extra to keep in sync (demo data).
// Real data: the same page for the signed-in agency. People on real tasks are free-text names, so "me" is the name
// you pick (we guess it from your profile or email and remember your choice on this device).
const normName = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ')
const dayText = (d) => new Date(`${d}T00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
const clock = (t) => { const [h, m] = t.split(':'); return `${h % 12 || 12}:${m} ${h < 12 ? 'am' : 'pm'}` } // '16:00' is 4:00 pm
function RealToday({ real, go }) {
  const linkRef = useRef(null)
  const phone = useIsMobile()
  const { rows, reload, team, replace } = real // team: set when a teammate, not the owner, is looking
  const tools = real.workspace?.preferences?.more === true // Settings → More tools
  const [steps, setSteps] = useState([])
  const [mts, setMts] = useState(null) // null until loaded, so we never say “all caught up” too early
  const [extras, setExtras] = useState(null)
  const [pins, setPins] = useState(null)
  const [events, setEvents] = useState([])
  const [fullName, setFullName] = useState('')
  const [account, setAccount] = useState(null)
  const [picked, setPicked] = useState(() => { try { return localStorage.getItem('adsync.me') || '' } catch { return '' } })
  const [openId, setOpenId] = useState(null)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [note, setNote] = useState('')
  const load = () => Promise.all([
    portal.loadSteps().then(setSteps),
    portal.loadExtras().then(setExtras),
    Promise.all([portal.loadApprovalEvents(), portal.loadPins()]).then(([e, p]) => { setEvents(e); setPins(p) }), // together: old rounds’ notes must not flash up
    portal.loadMeetings().then(setMts).catch((e) => { setMts((v) => v || []); setErr(`Meetings didn’t load. ${friendly(e).text}`) }),
  ])
  useEffect(() => { load(); getSession().then((s) => setAccount(s?.user || null)); myCard().then((c) => setFullName(c.name)).catch(() => {}) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const today = isoToday()
  const peopleOf = (t) => {
    const ss = steps.filter((x) => x.task_id === t.id).sort((a, b) => a.position - b.position)
    return ss.length ? ss.map((x) => x.person) : String(t.assignee || '').split(',').map((x) => x.trim()).filter(Boolean)
  }
  const names = [...new Set([...steps.map((x) => x.person), ...rows.tasks.flatMap((t) => String(t.assignee || '').split(',').map((x) => x.trim()))].filter(Boolean))].sort()
  const full = fullName
  const mail = (account?.email || '').split('@')[0]
  const guess = names.find((n) => normName(n) === normName(full)) || names.find((n) => full && normName(n.split(' ')[0]) === normName(full.split(' ')[0])) || names.find((n) => mail && normName(n.replace(/\s+/g, '.')) === normName(mail)) || ''
  const me = picked || guess
  const isMe = (n) => (team ? team.names.includes(normName(n)) : me && normName(n) === normName(me))
  const choose = (v) => { setPicked(v); try { localStorage.setItem('adsync.me', v) } catch { /* ignore */ } }
  const clientName = (t) => rows.clients.find((c) => c.id === rows.projects.find((p) => p.id === t.project_id)?.client_id)?.name || 'The client'
  const chain = rows.tasks.map((r) => fromRow(r, today, clientName(r)))
  const open = rows.tasks.filter((t) => t.status !== 'Done' && !t.client_step)
  const info = (t) => {
    const ps = peopleOf(t)
    const ss = steps.filter((x) => x.task_id === t.id).sort((a, b) => a.position - b.position)
    const cur = t.relay && ss.length ? ss.find((x) => !x.done_at) : null
    return { ps, ss, cur }
  }
  const involved = open.filter((t) => peopleOf(t).some(isMe))
  const blocked = (t) => blocker(chain, chain.find((c) => c.id === t.id))
  const mine = involved.filter((t) => { const { cur } = info(t); return !blocked(t) && (cur ? isMe(cur.person) : true) }).sort((a, b) => (a.due_on || '9999').localeCompare(b.due_on || '9999'))
  const others = involved.filter((t) => !mine.includes(t))
  const reviews = team ? [] : rows.approvals.filter((a) => a.stage === 'Internal review' && !a.decision) // the owner checks these
  const ids = new Set(rows.clients.map((c) => c.id))
  const upcoming = (mts || []).filter((m) => ids.has(m.client_id) && m.status === 'Confirmed' && m.meet_on >= today)
  const lateOf = (t) => (t.due_on && t.due_on < today ? Math.round((Date.parse(today) - Date.parse(t.due_on)) / 86400000) : 0)
  const late = mine.filter((t) => lateOf(t) > 0).length
  const loaded = mts && extras && pins
  const dateLine = new Date(`${today}T00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })
  const cname = (id) => rows.clients.find((c) => c.id === id)?.name || 'Client'
  // Things only the agency can move forward, across every client.
  const asked = (mts || []).filter((m) => ids.has(m.client_id) && m.status === 'Requested' && m.requested_by === 'client' && m.meet_on >= today)
  const changes = rows.approvals.filter((a) => a.decision === 'Changes requested')
  const toPlan = (extras || []).filter((x) => ids.has(x.client_id) && x.status === 'Approved' && !x.task_id)
  // The client’s turn: shown so the owner knows whom to remind, never counted as the owner’s work.
  // A client can leave notes and close the page without pressing Request changes. Open notes from this round mean they replied.
  const notesOn = (a) => {
    const round = events.filter((e) => e.approval_id === a.id && e.action === 'Reopened').reduce((m, e) => Math.max(m, Date.parse(e.created_at)), 0)
    return (pins || []).filter((p) => p.approval_id === a.id && p.role === 'Client' && p.status === 'Open' && Date.parse(p.created_at) > round)
  }
  const undecided = rows.approvals.filter((a) => a.stage === 'Client review' && !a.decision)
  const noted = undecided.map((a) => ({ a, notes: notesOn(a) })).filter((x) => x.notes.length)
  const withClient = undecided.filter((a) => !noted.some((x) => x.a.id === a.id))
  const quoted = (extras || []).filter((x) => ids.has(x.client_id) && x.status === 'Quoted')
  const ago = (d) => { const n = d ? Math.round((Date.parse(today) - Date.parse(new Date(d).toLocaleDateString('en-CA'))) / 86400000) : 0; return n > 0 ? `${n} day${n === 1 ? '' : 's'}` : 'since today' }
  const needs = asked.length + changes.length + noted.length + toPlan.length + reviews.length
  const count = mine.length + needs
  const act = async (id, run, done) => { setBusy(id); setErr(''); setNote(''); try { await run(); await Promise.all([reload(), load()]); setNote(done) } catch (e) { setErr(friendly(e).text) } finally { setBusy('') } }
  const answer = (m, status) => act(m.id, () => portal.change('portal_meetings', m.id, { status }), `Meeting ${status.toLowerCase()}. Tell ${cname(m.client_id)}: ADSYNC doesn’t email them.`)
  const plan = (x) => act(x.id, async () => {
    const task = await portal.add('portal_tasks', { project_id: x.project_id, title: `Extra: ${x.title}`.slice(0, 160) })
    await portal.change('portal_extras', x.id, { task_id: task.id })
  }, `Added to Tasks: ${x.title}. Open Tasks to choose who does it.`)
  const toApprovals = (tab) => { approvalsOpenOn = tab; go('approvals') }
  const row = (id, kind, title, sub, actions) => (
    <div key={id} className="td-item td-need"><span className="td-main"><em className="td-kind">{kind}</em><b>{title}</b><small>{sub}</small></span><span className="td-acts">{actions}</span></div>
  )
  const waitText = (t) => {
    const { ps } = info(t)
    const after = t.relay ? ps.slice(ps.findIndex(isMe) + 1).map((n) => n.split(' ')[0]) : []
    const w = waiters(chain, chain.find((c) => c.id === t.id)).length
    return [after.length ? `${after.join(', ')} ${after.length === 1 ? 'is' : 'are'} next in line` : '', w ? `${w} other task${w === 1 ? '' : 's'} waiting on this` : ''].filter(Boolean).join(' · ')
  }
  const waitingFor = (t) => { const b = blocked(t); if (b) return `Waiting for “${b.title}”`; const { cur } = info(t); return cur ? `Waiting for ${cur.person.split(' ')[0]}` : 'Open' }
  const finish = async (t) => {
    const { cur } = info(t); setBusy(t.id); setErr(''); setNote('')
    try {
      if (team) await (cur ? portal.teamStep(cur.id, true) : portal.teamTask(t.id, 'Done'))
      else if (cur) await portal.change('portal_task_steps', cur.id, { done_at: new Date().toISOString() })
      else await portal.change('portal_tasks', t.id, { status: 'Done' })
      await reload(); load(); setNote(`Done: ${t.title}`)
    } catch (e) { setErr(friendly(e).text) } finally { setBusy('') }
  }
  // Clients: everyone for the owner, only the ones they have work with for a teammate.
  const openFor = (c, list) => list.filter((t) => rows.projects.find((p) => p.id === t.project_id)?.client_id === c.id).length
  const clients = rows.clients.map((c) => ({ c, tasks: openFor(c, team ? involved : open), out: undecided.filter((a) => a.client_id === c.id).length }))
    .filter((x) => !team || rows.tasks.some((t) => peopleOf(t).some(isMe) && rows.projects.find((p) => p.id === t.project_id)?.client_id === x.c.id))
    .sort((a, b) => b.out + b.tasks - a.out - a.tasks)
  // Schedule: confirmed meetings and my own tasks, by day. A late task stays under Your tasks.
  const near = new Set(clients.map((x) => x.c.id))
  const soon = [
    ...upcoming.filter((m) => near.has(m.client_id)).map((m) => ({ id: m.id, day: m.meet_on, at: m.meet_at, title: m.title, sub: `${m.kind} · ${cname(m.client_id)}` })),
    ...involved.filter((t) => t.due_on >= today).map((t) => ({ id: t.id, day: t.due_on, at: '', title: t.title, sub: `Task due · ${clientName(t)}`, open: () => setOpenId(t.id) })),
  ].sort((a, b) => a.day.localeCompare(b.day) || (a.at || '24').localeCompare(b.at || '24'))
  const todays = soon.filter((x) => x.day === today)
  const next = soon.filter((x) => x.day > today).slice(0, 3)
  const slot = (x, when) => {
    const body = <><span className="hm-when">{when}</span><span className="hm-what"><b>{x.title}</b><small>{x.sub}</small></span></>
    return x.open ? <button key={x.id} type="button" className="td-item hm-slot" onClick={x.open}>{body}</button> : <div key={x.id} className="td-item hm-slot">{body}</div>
  }
  // The samples a new workspace starts with (samples.js)
  const trial = team ? [] : rows.clients.filter((c) => c.is_sample)
  const samples = async (job) => {
    setBusy('samples'); setErr('')
    try { await job(); await reload(); await load() } catch (e) { setErr(friendly(e).text) } finally { setBusy('') }
  }
  const clearSamples = () => {
    if (window.confirm(`Remove ${trial.map((c) => c.name).join(', ')}? This deletes everything inside, including anything you added there yourself. It can’t be undone.`)) samples(() => removeSamples(rows.clients, rows.approvals))
  }
  const t0 = openId && rows.tasks.find((x) => x.id === openId)
  const pr0 = t0 && rows.projects.find((p) => p.id === t0.project_id)
  const fresh = !rows.clients.length && !team
  const summary = count ? `${count} thing${count === 1 ? '' : 's'} need${count === 1 ? 's' : ''} you` : 'Nothing needs you right now'
  const active = rows.projects.filter((p) => p.status !== 'Completed')
  const atRisk = active.filter((p) => p.status === 'At risk').length
  const live = rows.campaigns.filter((c) => c.status === 'Live').length
  const open_ = rows.approvals.filter((a) => !a.decision)
  const atClient = open_.filter((a) => a.stage === 'Client review').length
  const sum = (paid) => rows.invoices.filter((x) => (x.status === 'Paid') === paid).reduce((n, x) => n + Number(x.amount_inr), 0)
  const cards = [
    { title: 'Active Projects', icon: 'folder.svg', value: active.length, sub: active.length ? `${active.length - atRisk} on track, ${atRisk} at risk` : 'None yet', link: team ? null : 'View projects', open: () => go('projects') },
    { title: 'Campaigns', icon: 'megaphone.svg', value: live, sub: `live of ${rows.campaigns.length}`, link: team ? null : 'View campaigns', open: () => go('advertising') },
    { title: 'Pending Approvals', icon: 'check-square.svg', iconSize: 18, value: open_.length, sub: `${atClient} with clients · ${open_.length - atClient} team`, link: 'View approvals', open: () => go('approvals') },
    ...(team ? [] : [{ title: 'Paid revenue', icon: 'wallet.svg', iconSize: 18, value: money(sum(true)), sub: `${money(sum(false))} to collect`, link: 'View invoices', open: () => go('invoices') }]),
  ]
  // The phone design's timeline and task stack, on the same rows
  const clockNow = new Date()
  const minutes = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m }
  const phoneEvents = (mts || []).filter((m) => ids.has(m.client_id) && m.status === 'Confirmed' && m.meet_on === today && m.meet_at)
    .map((m) => ({ id: m.id, title: m.title, cat: 'meeting', start: minutes(m.meet_at), end: minutes(m.meet_at) + 30, client: cname(m.client_id), people: [] }))
  const deck = mine.map((t) => ({ id: t.id, live: true, title: t.title, chip: rows.projects.find((p) => p.id === t.project_id)?.name || '', late: lateOf(t) > 0, due: lateOf(t) ? `${lateOf(t)} day${lateOf(t) === 1 ? '' : 's'} late` : t.due_on ? `Due ${dayText(t.due_on)}` : 'No date' }))
  return (
    <div className={phone ? 'rm' : undefined}>
    {phone && <OwnTop name={(fullName || 'there').split(' ')[0]} cards={cards} onLink={team ? null : () => linkRef.current?.()} onSend={() => go('send')} onMore={team ? null : () => go('advertising')} />}
    <Page title="Agency Workspace" sub={[dateLine, team?.name, loaded && summary].filter(Boolean).join(' · ')}
      actions={<>
        {!team && <button type="button" className="dp-pill dp-pill--light" onClick={() => linkRef.current?.()}>Get request link</button>}
        <button type="button" className="dp-pill rb-send" onClick={() => go('send')}>Send a design +</button>
      </>}
    >
      {err && <p className="md-err" role="alert">{err}</p>}
      {note && <p className="dp-note" role="status">{note}</p>}
      {!loaded ? <Card><p className="dp-muted" role="status">Loading your day…</p></Card> : (
        <>
          {trial.length > 0 && (
            <div className="td-try" role="note">
              <span><b>{trial.map((c) => c.name).join(', ')} {trial.length === 1 ? 'is a sample' : 'are samples'}</b><small>Try anything, it all works. Open the poster, get its link and approve it on your phone.</small></span>
              <span className="sl-acts">
                <button type="button" className="dp-pill" onClick={() => go('approvals')}>Try the sample poster</button>
                <button type="button" className="dp-pill dp-pill--light" disabled={busy === 'samples'} onClick={clearSamples}>{busy === 'samples' ? 'Removing…' : 'Remove samples'}</button>
              </span>
            </div>
          )}
          {fresh && (
            <Card title="Start here">
              <p className="dp-muted">Send your client the request link, or send them a design to approve. Everything they answer shows up on this dashboard.</p>
              <div className="dp-actions"><button type="button" className="dp-pill" onClick={() => go('send')}>Send your first design</button><button type="button" className="dp-pill dp-pill--light" disabled={busy === 'samples'} onClick={() => samples(addSamples)}>{busy === 'samples' ? 'Adding…' : 'Add samples to try'}</button></div>
            </Card>
          )}
          {!phone && <div className="rb-stats">
            <StatCard shape="vector-3" icon="folder-simple.svg" title="Active Projects" value={active.length} sub={active.length ? `${active.length - atRisk} on track, ${atRisk} at risk` : 'None yet'} link={team ? null : 'View projects'} onOpen={() => go('projects')} />
            <StatCard icon="megaphone.svg" title="Campaigns" value={live} sub={`live of ${rows.campaigns.length}`} link={team ? null : 'View campaigns'} onOpen={() => go('advertising')} />
            <StatCard icon="check-square-offset.svg" title="Pending Approvals" value={open_.length} sub={`${atClient} with clients · ${open_.length - atClient} with your team`} link="View approvals" onOpen={() => go('approvals')} />
            {!team && <StatCard icon="wallet.svg" title="Paid revenue" value={money(sum(true))} sub={`${money(sum(false))} still to collect`} link="View invoices" onOpen={() => go('invoices')} />}
          </div>}
          <Requests rows={rows} team={team} names={names} go={go} linkRef={linkRef} onChanged={async () => { const r = await portal.load(); r.clients.forEach((x) => replace('clients', x)); await reload(); await load() }} />
          <MyCampaigns campaigns={rows.campaigns} clients={rows.clients} onOpen={team ? null : () => go('advertising')} />
          <div className="hm">
            <div className="hm-col">
              {needs > 0 && (
                <Card title={`From your clients · ${needs}`} className="hm-needs">
                  {asked.map((m) => row(m.id, 'Meeting request', m.title, `${cname(m.client_id)} · ${dayText(m.meet_on)}, ${m.meet_at} · ${m.kind}${m.note ? ` · “${m.note}”` : ''}`, <>
                    <button type="button" className="dp-pill" disabled={busy === m.id} onClick={() => answer(m, 'Confirmed')}>Confirm</button>
                    <button type="button" className="dp-pill dp-pill--light" disabled={busy === m.id} onClick={() => answer(m, 'Declined')}>Decline</button>
                  </>))}
                  {changes.map((a) => row(a.id, 'Changes requested', `${a.title} · ${a.version}`, `${cname(a.client_id)}${a.decision_note ? ` · “${a.decision_note}”` : ''}`, <button type="button" className="dp-pill dp-pill--light" onClick={() => toApprovals('Decided')}>Open design</button>))}
                  {noted.map(({ a, notes }) => row(a.id, `Client left ${notes.length === 1 ? 'a note' : `${notes.length} notes`}`, `${a.title} · ${a.version}`, `${cname(a.client_id)} · “${notes[notes.length - 1].body}” · no decision sent yet`, <button type="button" className="dp-pill dp-pill--light" onClick={() => toApprovals('Waiting')}>Open design</button>))}
                  {toPlan.map((x) => row(x.id, 'Extra work approved', `${x.title} · ${money(x.amount)}`, `${cname(x.client_id)} said yes. Plan it so it gets done.`, <button type="button" className="dp-pill dp-pill--light" disabled={busy === x.id} onClick={() => plan(x)}>Add as a task</button>))}
                  {reviews.map((a) => row(a.id, 'Check before client', `${a.title} · ${a.version}`, cname(a.client_id), <button type="button" className="dp-pill dp-pill--light" onClick={() => toApprovals('Waiting')}>Open design</button>))}
                </Card>
              )}
              {phone && mine.length > 0 ? (
                <section className="rm-tasks">
                  <div className="rb-head"><h2>Tasks</h2><button type="button" onClick={() => go('tasks')}>Open board →</button></div>
                  <div className="rm-deck" style={{ height: [0, 126, 212, 296, 370][Math.min(deck.length, 4)] }}><PhoneDeck tasks={deck} people={() => null} onOpen={(t) => setOpenId(t.id)} /></div>
                </section>
              ) : (
              <Card title={me || team ? `Your tasks · ${mine.length}` : 'Your tasks'} link={{ label: 'All tasks', go: () => go('tasks') }} className="hm-tasks">
                {!team && names.length > 0 && (names.length > 1 || !me) && <label className="hm-pick"><span>Show tasks for</span><select value={me || ''} onChange={(e) => choose(e.target.value)}><option value="">Choose your name…</option>{names.map((n) => <option key={n} value={n}>{n}</option>)}</select></label>}
                {mine.slice(0, 5).map((t) => (
                  <div key={t.id} className="td-item">
                    <button type="button" className="td-main" onClick={() => setOpenId(t.id)}>
                      <b>{t.title}</b>
                      <small>{rows.projects.find((p) => p.id === t.project_id)?.name} · {lateOf(t) ? `${lateOf(t)} day${lateOf(t) === 1 ? '' : 's'} late` : t.due_on ? `due ${dayText(t.due_on)}` : 'no date'}{waitText(t) ? ` · ${waitText(t)}` : ''}</small>
                    </button>
                    {lateOf(t) > 0 && <Badge>Late</Badge>}
                    <button type="button" className="dp-pill dp-pill--light" disabled={busy === t.id} onClick={() => finish(t)}>{info(t).cur ? 'My part is done' : 'Mark done'}</button>
                  </div>
                ))}
                {mine.length > 5 && <button type="button" className="td-item hm-more" onClick={() => go('tasks')}>{mine.length - 5} more in Tasks</button>}
                {!mine.length && <Empty>{team ? 'No tasks are waiting on you. When your agency gives you one, it shows up here.' : me ? 'No tasks are waiting on you.' : names.length ? 'Choose your name at the top to see your tasks.' : 'Put your name on a task and it will show up here.'}</Empty>}
              </Card>
              )}
              {!team && withClient.length + quoted.length > 0 && (
                <Card title={`Waiting on clients · ${withClient.length + quoted.length}`}>
                  {withClient.slice(0, 5).map((a) => row(a.id, 'Approval', `${a.title} · ${a.version}`, `${cname(a.client_id)} · waiting ${ago(a.requested_on || a.created_at)}`, <button type="button" className="dp-pill dp-pill--light" onClick={() => toApprovals('Waiting')}>Open</button>))}
                  {withClient.length > 5 && <button type="button" className="td-item hm-more" onClick={() => toApprovals('Waiting')}>{withClient.length - 5} more in Approvals</button>}
                {quoted.map((x) => row(x.id, 'Extra-work quote', `${x.title} · ${money(x.amount)}`, `${cname(x.client_id)} · waiting ${ago(x.created_at)}`, <button type="button" className="dp-pill dp-pill--light" onClick={() => go('extras')}>Open</button>))}
                  <p className="dp-muted td-hint">ADSYNC doesn’t remind clients yet. Send them a message if it has been a while.</p>
                </Card>
              )}
              {others.length > 0 && (
                <Card title={`Waiting on your team · ${others.length}`}>
                  {others.map((t) => <button key={t.id} type="button" className="td-item td-main" onClick={() => setOpenId(t.id)}><b>{t.title}</b><small>{rows.projects.find((p) => p.id === t.project_id)?.name} · {waitingFor(t)}</small></button>)}
                </Card>
              )}
            </div>
            <div className="hm-col">
              {phone ? (
                <section className="rm-day">
                  <div className="rb-head"><h2>Today’s schedule</h2>{!team && tools && <button type="button" onClick={() => go('meetings')}>View all →</button>}</div>
                  <PhoneSchedule live events={phoneEvents} day={clockNow.toLocaleDateString('en-IN', { weekday: 'long' })} now={clockNow.getHours() * 60 + clockNow.getMinutes()} onOpen={() => go('meetings')} />
                  {next.length > 0 && <div className="dp-card rm-next"><h3 className="hm-next">Coming up</h3>{next.map((x) => slot(x, <>{dayText(x.day)}{x.at && <i>{clock(x.at)}</i>}</>))}</div>}
                </section>
              ) : (
              <Card title="Today’s schedule" link={team || !tools ? null : { label: 'Meetings', go: () => go('meetings') }} className="hm-day">
                {todays.map((x) => slot(x, x.at ? clock(x.at) : 'Today'))}
                {!todays.length && <Empty>Nothing planned for today.</Empty>}
                {next.length > 0 && <h3 className="hm-next">Coming up</h3>}
                {next.map((x) => slot(x, <>{dayText(x.day)}{x.at && <i>{clock(x.at)}</i>}</>))}
              </Card>
              )}
              <Workload tasks={rows.tasks} />
              <Card title={team ? 'Your clients' : 'Clients'} link={team ? null : { label: 'All clients', go: () => go('clients') }}>
                {clients.slice(0, 5).map(({ c, tasks, out }) => (
                  <div key={c.id} className="td-item">
                    <span className="dp-mono" aria-hidden="true">{c.name[0]}</span>
                    <span className="hm-what"><b>{c.name}</b><small>{[tasks && `${tasks} open task${tasks === 1 ? '' : 's'}`, out && `${out} waiting for their answer`].filter(Boolean).join(' · ') || 'Nothing open'}</small></span>
                  </div>
                ))}
                {!clients.length && <Empty>The clients you work on show up here.</Empty>}
              </Card>
            </div>
          </div>
        </>
      )}
      {t0 && team && <TeamTaskDetail task={t0} project={pr0} client={rows.clients.find((c) => c.id === pr0?.client_id)} steps={steps} isMe={isMe} mine={peopleOf(t0).some(isMe)} blockedBy={blocked(t0)} onChanged={async () => { await reload(); load() }} onClose={() => setOpenId(null)} />}
      {t0 && !team && <RealTaskDetail task={t0} project={pr0} client={rows.clients.find((c) => c.id === pr0?.client_id)} campaigns={rows.campaigns.filter((c) => c.client_id === pr0?.client_id)} steps={steps} onChanged={async () => { await reload(); load() }} onClose={() => setOpenId(null)} />}
    </Page>
    </div>
  )
}
function TodayPage(props) {
  const real = useRealData()
  if (real.loading) return <PendingPage title="Dashboard" />
  if (real.rows) return <RealToday real={real} go={props.go} />
  return <SampleToday {...props} />
}
function SampleToday({ go, notify }) {
  const { tasks, approvals, role, can, finishStep, setTaskStatus } = useDemo()
  const meetings = useMeetings()
  const [openId, setOpenId] = useState(null)
  const me = ROLES[role]?.person
  const open = tasks.filter((t) => t.status !== 'Done' && !t.client)
  const turnOf = (t) => (t.relay ? t.people.find((p) => !(t.doneBy || []).includes(p)) : null)
  const involved = open.filter((t) => t.people.includes(me))
  const mine = involved.filter((t) => !blocker(tasks, t) && (t.relay ? turnOf(t) === me : true)).sort((a, b) => a.dueKey - b.dueKey)
  const others = involved.filter((t) => !mine.includes(t))
  const reviews = can('sendToClient') ? approvals.filter((a) => a.stage === 'Internal review' && !a.decision) : []
  const nowIso = '2026-11-11'
  const mts = can('scheduleMeeting') ? meetings.filter((m) => m.status === 'Confirmed' && m.date >= nowIso).slice(0, 3) : []
  const late = mine.filter((t) => t.dueKey < 0).length
  const count = mine.length + reviews.length
  const whoWaits = (t) => {
    const after = t.relay ? t.people.slice(t.people.indexOf(me) + 1) : []
    const chain = waiters(tasks, t).length
    const names = after.map((id) => person(id).name.split(' ')[0])
    return [names.length ? `${names.join(', ')} ${names.length === 1 ? 'is' : 'are'} next in line` : '', chain ? `${chain} other task${chain === 1 ? '' : 's'} waiting on this` : ''].filter(Boolean).join(' · ')
  }
  const waitingFor = (t) => { const b = blocker(tasks, t); if (b) return `Waiting for “${b.title}”`; const c = turnOf(t); return c ? `Waiting for ${person(c).name.split(' ')[0]}` : 'Open' }
  const done = (t) => { if (t.relay ? finishStep(t.id, me) : (setTaskStatus(t.id, 'Done'), true)) notify?.(`Done: ${t.title} (demo)`) }
  return (
    <Page title="Today for me" sub={`${person(me)?.name.split(' ')[0] || 'You'} · ${TODAY}`}>
      <div className="td-hero" role="status">
        <b>{count ? `${count} thing${count === 1 ? '' : 's'} need${count === 1 ? 's' : ''} you today` : 'You are all caught up'}</b>
        <small>{late ? `${late} ${late === 1 ? 'is' : 'are'} already past the date. Start there.` : count ? 'Nothing is late. Take them in order.' : 'Nothing is waiting on you right now.'}</small>
      </div>
      <Card title={`Your turn · ${mine.length}`}>
        {mine.map((t) => (
          <div key={t.id} className="td-item">
            <button type="button" className="td-main" onClick={() => setOpenId(t.id)}>
              <b>{t.title}</b>
              <small>{project(t.project)?.name} · {t.dueKey < 0 ? `${-t.dueKey} day${t.dueKey === -1 ? '' : 's'} late` : t.due}{whoWaits(t) ? ` · ${whoWaits(t)}` : ''}</small>
            </button>
            {t.dueKey < 0 && <Badge>Late</Badge>}
            {can('moveTask') && <button type="button" className="dp-pill" onClick={() => done(t)}>{t.relay ? 'My part is done' : 'Mark done'}</button>}
          </div>
        ))}
        {!mine.length && <Empty>Nothing is waiting on you.</Empty>}
      </Card>
      {reviews.length > 0 && (
        <Card title={`Reviews · ${reviews.length}`} link={{ label: 'All approvals', go: () => go('approvals') }}>
          {reviews.map((a) => <button key={a.id} type="button" className="td-item td-main" onClick={() => go(`approvals/${a.id}`)}><b>{a.title}</b><small>{client(a.client)?.name} · internal review, asked {a.requested}</small></button>)}
        </Card>
      )}
      {mts.length > 0 && (
        <Card title="Meetings coming up" link={{ label: 'All meetings', go: () => go('meetings') }}>
          {mts.map((m) => <div key={m.id} className="td-item"><span className="td-main"><b>{m.title}</b><small>{client(m.client)?.name} · {whenText(m)}</small></span></div>)}
        </Card>
      )}
      {others.length > 0 && (
        <Card title={`Waiting on others · ${others.length}`}>
          {others.map((t) => <button key={t.id} type="button" className="td-item td-main" onClick={() => setOpenId(t.id)}><b>{t.title}</b><small>{project(t.project)?.name} · {waitingFor(t)}</small></button>)}
        </Card>
      )}
      {openId && <TaskDetail id={openId} onClose={() => setOpenId(null)} notify={notify} go={go} />}
    </Page>
  )
}

// ---------- Agency pulse ----------
function PulseResults({ sum, teamSize }) {
  const now = sum[sum.length - 1], prev = sum[sum.length - 2]
  const trend = now.hidden || prev.hidden ? null : Math.round((now.avg - prev.avg) * 10) / 10
  const max = 5
  return (
        now.hidden ? (
          <Card title="This week"><p className="dp-muted">{now.n} of {pulseMin} answers so far. Results appear once {pulseMin} people have answered, so nobody can be picked out.</p></Card>
        ) : (
          <>
            <div className="dp-grid dp-grid--3">
              <Stat label="Team mood" value={`${now.avg} / 5`} note={trend === null ? 'No comparison yet' : trend === 0 ? 'Same as last week' : `${trend > 0 ? '▲' : '▼'} ${Math.abs(trend)} vs last week`} tone={now.avg >= 3.5 ? 'green' : now.avg >= 3 ? undefined : 'red'} meter={Math.round((now.avg / 5) * 100)} />
              <Stat label="Answers" value={teamSize ? `${now.n} of ${teamSize}` : now.n} note={teamSize ? `${Math.round((now.n / teamSize) * 100)}% of the team` : 'this week'} meter={teamSize ? Math.round((now.n / teamSize) * 100) : undefined} />
              <Stat label="Biggest blocker" value={now.top[0]?.[0] || 'None named'} note={now.top[0] ? `${now.top[0][1]} of ${now.n} people` : ''} tone="red" />
            </div>
            <Card title="Mood over the weeks">
              <div className="pu-bars" role="img" aria-label={`Average mood: ${sum.filter((s) => !s.hidden).map((s) => `${s.label} ${s.avg}`).join(', ')}`}>
                {sum.map((s) => (
                  <div key={s.label} className="pu-bar">
                    <span className="pu-col"><i style={{ height: s.hidden ? 0 : `${(s.avg / max) * 100}%` }} className={s.hidden ? '' : s.avg >= 3.5 ? 'is-good' : s.avg >= 3 ? 'is-mid' : 'is-low'} /></span>
                    <b>{s.hidden ? '·' : s.avg}</b><small>{s.label}</small>
                  </div>
                ))}
              </div>
            </Card>
            <div className="dp-grid dp-grid--2">
              <Card title="What got in the way this week">
                {now.top.length ? now.top.map(([b, c]) => (
                  <div key={b} className="pu-row"><span>{b}</span><span className="pu-meter"><i style={{ width: `${(c / now.n) * 100}%` }} /></span><b>{c}</b></div>
                )) : <Empty>Nobody named a blocker. Good week.</Empty>}
                {prev && !prev.hidden && now.top[0] && <p className="dp-note">Last week the top blocker was “{prev.top[0]?.[0] || 'none'}”.</p>}
              </Card>
              <Card title="Notes from the team">
                {now.notes.length ? now.notes.map((n, i) => <p key={i} className="pu-quote">“{n.text}” <small>{n.name ? `· ${n.name}` : '· anonymous'}</small></p>) : <Empty>No notes this week.</Empty>}
              </Card>
            </div>
          </>
        )
  )
}
function RealPulse() {
  const [link, setLink] = useState('')
  const [sum, setSum] = useState(null)
  const [err, setErr] = useState('')
  const [copied, setCopied] = useState(false)
  const [sure, setSure] = useState(false)
  const load = () => { portal.pulseSummary().then((r) => setSum(r.map((w, i) => ({ label: i === r.length - 1 ? 'This week' : new Date(`${w.week}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }), n: w.n, hidden: w.hidden, avg: w.avg === undefined ? undefined : Number(w.avg), top: w.top || [], notes: w.notes || [] })))).catch((e) => setErr(friendly(e).text)) }
  useEffect(() => { portal.pulseLink().then(setLink).catch((e) => setErr(friendly(e).text)); load() }, [])
  const url = link ? `${window.location.origin}${window.location.pathname}#pulse/${link}` : ''
  const copy = async () => { try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { setErr('Copy isn’t available here. Select the link and copy it.') } }
  const rotate = async () => { try { setLink(await portal.rotatePulseLink()); setSure(false); setErr('') } catch (e) { setErr(friendly(e).text) } }
  return (
    <Page title="Agency pulse" sub="A 20-second weekly check-in for your team. Answers are anonymous unless the person shares their name.">
      {err && <p className="md-err" role="alert">{err}</p>}
      <Card title="Team check-in link">
        <p className="dp-muted">Send this link to your team each week. They answer without an account. Anyone with the link can answer, so share it only with your team, and make a new one if it leaks.</p>
        {url ? <input className="ap-link" readOnly value={url} aria-label="Team check-in link" onFocus={(e) => e.target.select()} /> : <p className="dp-muted">Making your link…</p>}
        <div className="dp-actions">
          <button type="button" className="dp-pill" disabled={!url} onClick={copy}>{copied ? 'Copied ✓' : 'Copy link'}</button>
          {sure
            ? <><button type="button" className="dp-pill dp-pill--light" onClick={rotate}>Yes, make a new link</button><button type="button" className="dp-link" onClick={() => setSure(false)}>Cancel</button></>
            : <button type="button" className="dp-link" onClick={() => setSure(true)}>Make a new link</button>}
        </div>
        <p className="dp-note">A new link stops the old one working. Nothing is emailed: you send the link yourself.</p>
      </Card>
      {sum ? <PulseResults sum={sum} teamSize={0} /> : !err && <Card><p className="dp-muted">Loading…</p></Card>}
      <p className="dp-note">You see group totals only, and only once 3 people have answered that week. Individual answers are not visible to anyone, including you.</p>
    </Page>
  )
}
function PulsePage(props) {
  const real = useRealData()
  if (real.loading) return <PendingPage title="Agency pulse" />
  if (real.rows) return <RealPulse />
  return <SamplePulse {...props} />
}
function SamplePulse() {
  const { role, can } = useDemo()
  const me = ROLES[role]?.person
  const answered = useAnswered(me)
  const all = usePulse()
  const [score, setScore] = useState(0)
  const [blockers, setBlockers] = useState([])
  const [note, setNote] = useState('')
  const [share, setShare] = useState(false)
  const [err, setErr] = useState('')
  const sum = pulseSummary(all)
  const now = sum[sum.length - 1], prev = sum[sum.length - 2]
  const trend = now.hidden || prev.hidden ? null : Math.round((now.avg - prev.avg) * 10) / 10
  const toggle = (b) => setBlockers((l) => (l.includes(b) ? l.filter((x) => x !== b) : l.length < 3 ? [...l, b] : l))
  const send = (e) => {
    e.preventDefault()
    const m = pulse.submit(me, { score, blockers, note, share, name: person(me)?.name.split(' ')[0] })
    setErr(m)
  }
  const show = can('seePulse')
  const max = 5
  return (
    <Page title="Agency pulse" sub="A 20-second weekly check-in. Answers are anonymous unless you choose to share your name.">
      {me && (
        <Card title="Your week">
          {answered ? (
            <div className="pu-thanks" role="status"><b>Thanks for checking in.</b><span>Your answer is saved for this week.{show ? '' : ' The owner only ever sees a group summary.'}</span></div>
          ) : (
            <form className="pu-form" onSubmit={send} noValidate>
              <fieldset>
                <legend>How was your week?</legend>
                <div className="pu-moods">
                  {MOODS.map(([n, label]) => <button key={n} type="button" className="pu-mood" aria-pressed={score === n} onClick={() => { setScore(n); setErr('') }}><b>{n}</b><span>{label}</span></button>)}
                </div>
              </fieldset>
              <fieldset>
                <legend>What got in the way? <small>(pick up to 3, optional)</small></legend>
                <div className="pu-chips">
                  {BLOCKERS.map((b) => <button key={b} type="button" className="chip chip--pill" aria-pressed={blockers.includes(b)} onClick={() => toggle(b)}>{b}</button>)}
                </div>
              </fieldset>
              <label className="pu-note">Anything to add? <small>(optional)</small><textarea rows={2} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} /></label>
              <label className="pu-share"><input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} /> Share my name with my answer <small>(off = anonymous)</small></label>
              {err && <p className="rv-err" role="alert">{err}</p>}
              <button type="submit" className="dp-pill">Send my check-in</button>
            </form>
          )}
        </Card>
      )}
      {show ? <PulseResults sum={sum} teamSize={TEAM.length} /> : (
        <p className="dp-note">Only the owner and managers see the group summary. Nobody sees individual answers unless the person chose to share their name.</p>
      )}
    </Page>
  )
}

// ---------- router ----------
const PAGES = {
  pulse: [PulsePage],
  today: [TodayPage], send: [SendPage],
  clients: [Clients, ClientDetail], projects: [Projects, ProjectDetail], strategy: [Strategy], tasks: [Tasks],
  'content-calendar': [CalendarPage], approvals: [Approvals, ApprovalDetail], publishing: [Publishing], advertising: [Advertising, CampaignDetail],
  meetings: [MeetingsPage], extras: [ExtrasPage], analytics: [Analytics], reports: [Reports, ReportDetail], assets: [Assets], team: [Team, Member], invoices: [Invoices], settings: [Settings], 'my-data': [MyData],
}
export const hasPage = (page) => !!PAGES[page]

export default function DemoPage({ page, id, go, notify, openNew }) {
  const [List, Detail] = PAGES[page] || []
  if (!List) return <NotFound go={go} />
  if (page === 'projects' && id === 'new') return <NewProjectPage go={go} />
  if (id && Detail) return <Detail id={id} go={go} notify={notify} />
  return <List go={go} notify={notify} openNew={openNew} focus={id} />
}
