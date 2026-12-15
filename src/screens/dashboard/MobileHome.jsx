import { useEffect, useState } from 'react'
import NavIcon from '../../components/NavIcon.jsx'
import { CAMPAIGNS } from '../../demo/data.js'
import { CAL_EVENTS, CAL_NOW, CAL_TODAY } from '../../demo/calendar-data.js'

// Phone layout of the dashboard home (Figma "claude b2b" › "mobile emapty" and "mobile working page").
// Shown only below 760px; the desktop dashboard is untouched. Two states:
//   empty    nothing added yet: zeros, "Add" buttons and a Getting started checklist
//   working  sample workspace (public demo) or the agency's own rows (signed in): KPI cards + Today's schedule

const D = (f) => `./assets/dash/${f}`

export function useIsMobile() {
  const q = '(max-width: 759px)'
  const [m, setM] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return m
}

const time = (min) => {
  const h = Math.floor(min / 60), m = min % 60
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}
const TONE = { meeting: 'blue', design: 'green', campaign: 'orange', deadline: 'orange', internal: 'blue' }
const BARS = [5, 9, 6, 10, 7, 12, 9, 14, 11, 16, 13, 19, 15, 22, 17, 26]

export function MobileChrome({ page, go, onMenu, onBell, bellDot, query, setQuery, results, runSearch }) {
  const [find, setFind] = useState(false)
  const tabs = [['', 'Home', 'nav-layout-dashboard'], ['clients', 'Clients', 'nav-users'], ['projects', 'Projects', 'nav-folder'], ['tasks', 'Task', 'nav-check-square']]
  return (
    <>
      <header className="m-head">
        <span className="m-logo" aria-hidden="true"><img src={D('logo.svg')} alt="" width="24" height="24" /></span>
        <span className="m-head__text"><strong>Adsync</strong><span>Creative Agency</span></span>
        <span className="m-head__space" />
        <button className="m-round" aria-label="Search" aria-expanded={find} onClick={() => setFind((v) => !v)}><img src={D('search.svg')} alt="" width="20" height="20" /></button>
        <button className="m-round" aria-label="Notifications" onClick={onBell}><img src={D('bell.svg')} alt="" width="20" height="20" />{bellDot && <span className="dash-dot" aria-hidden="true" />}</button>
        <button className="m-round" aria-label="Open menu" onClick={onMenu}><img src={D('filter.svg')} alt="" width="20" height="20" /></button>
      </header>
      {find && (
        <div className="m-find">
          <input autoFocus type="search" placeholder="Search clients, projects, tasks…" aria-label="Search clients, projects, tasks" value={query} onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) { setFind(false); runSearch(results[0]) } }} />
          {query.trim().length >= 2 && (
            <div className="m-find__list">
              {results.map((r) => <button key={r.kind + r.path} onClick={() => { setFind(false); runSearch(r) }}><small>{r.kind}</small><b>{r.label}</b></button>)}
              {!results.length && <p>No matches for “{query}”.</p>}
            </div>
          )}
        </div>
      )}
      <nav className="m-tabs" aria-label="Primary">
        {tabs.map(([slug, label, icon]) => (
          <button key={label} className={page === slug ? 'is-on' : ''} aria-current={page === slug ? 'page' : undefined} onClick={() => go(slug)}>
            <NavIcon name={icon} /><span>{label}</span>
          </button>
        ))}
      </nav>
    </>
  )
}

// A KPI card with the tab label on top and a black action pill at the bottom, like the Figma cards.
function Kpi({ icon, label, value, note, action, onAction, children }) {
  return (
    <div className="m-kpi">
      <div className="m-kpi__top"><span className="m-kpi__icon" aria-hidden="true">{icon}</span><span className="m-kpi__label">{label}</span></div>
      <div className="m-kpi__body">
        <b>{value}</b>
        {note && <p>{note}</p>}
        {children}
      </div>
      <button className="m-kpi__act" onClick={onAction}>{action}</button>
    </div>
  )
}
const PersonIcon = <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></svg>
const FolderIcon = <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round"><path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></svg>
const MegaIcon = <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"><path d="M3 11v3l11 5V6zM14 9a4 4 0 0 1 0 6M6 15l1 5h3" /></svg>

export default function MobileHome({ name, empty, counts, steps, projects, adsOn, go, onAddClient, onExplore, onOpenFilters, filters }) {
  if (empty) {
    const done = steps.filter((s) => s.done).length
    return (
      <div className="m-home">
        <section className="m-card m-welcome">
          <h1>Welcome To ADSYNC ,<br />{name}</h1>
          <div className="m-welcome__acts">
            <button className="m-pill m-pill--dark" onClick={onAddClient}>ADD Client <span aria-hidden="true">+</span></button>
            <button className="m-pill m-pill--light" onClick={onExplore}>Explore the Workspace</button>
          </div>
        </section>
        <div className="m-kpis">
          <Kpi icon={PersonIcon} label="Active Clients" value={counts.clients} note="Clients you add will appear here." action="Add Client +" onAction={onAddClient} />
          <Kpi icon={FolderIcon} label="Active Projects" value={counts.projects} note="Projects move through the pipeline" action="Add Project +" onAction={() => go('projects/new')} />
        </div>
        <section className="m-card m-start" aria-labelledby="m-start-t">
          <div className="m-start__head"><h2 id="m-start-t">Getting started</h2><span>{done} of {steps.length} done</span></div>
          <div className="m-bar" role="progressbar" aria-valuemin="0" aria-valuemax={steps.length} aria-valuenow={done} aria-label="Getting started progress"><i style={{ width: `${Math.max(8, (done / steps.length) * 100)}%` }} /></div>
          <ul>
            {steps.map((s) => (
              <li key={s.label}>
                <button className={s.done ? 'is-done' : ''} onClick={s.run}>
                  <span className="m-check" aria-hidden="true">{s.done ? '✓' : ''}</span>{s.label}
                  <span className="sr-only">{s.done ? ' (done)' : ''}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    )
  }
  return (
    <div className="m-home">
      <section className="m-hello">
        <h1>Welcome Back, {name}</h1>
        <p>Let’s make something amazing today.</p>
        <div className="m-filters">
          <button className="m-pill m-pill--light" onClick={onOpenFilters}>{filters.range} <span aria-hidden="true">⌄</span></button>
          <button className="m-pill m-pill--light" onClick={onOpenFilters}>{filters.client} <span aria-hidden="true">⌄</span></button>
          <button className="m-pill m-pill--dark" onClick={() => go('projects/new')}>New Project <span aria-hidden="true">+</span></button>
        </div>
      </section>
      <div className="m-more"><button onClick={() => go(adsOn ? 'advertising' : 'projects')}>See more →</button></div>
      <div className="m-kpis">
        <Kpi icon={FolderIcon} label="Active Projects" value={projects.active} note={`${projects.onTrack} on track, ${projects.atRisk} at risk`} action="View projects" onAction={() => go('projects')}>
          <div className="m-meter" aria-hidden="true"><i style={{ width: `${projects.active ? Math.round((projects.onTrack / projects.active) * 100) : 0}%` }} /></div>
        </Kpi>
        {adsOn ? (
          <Kpi icon={MegaIcon} label="Active Campaigns" value={projects.campaigns} note={<><span className="m-up">+10.4%</span> vs. previous month</>} action="View campaigns" onAction={() => go('advertising')}>
            <div className="m-bars" aria-hidden="true">{BARS.map((h, i) => <i key={i} style={{ height: h }} />)}</div>
          </Kpi>
        ) : (
          <Kpi icon={MegaIcon} label="Awaiting sign-off" value={projects.signoff} note="Projects waiting on a client" action="View projects" onAction={() => go('projects')} />
        )}
      </div>
      <Schedule go={go} />
    </div>
  )
}

function Schedule({ go }) {
  const [tab, setTab] = useState('all')
  const all = CAL_EVENTS.filter((e) => e.date === CAL_TODAY).sort((a, b) => a.start - b.start)
  const list = all.filter((e) => (tab === 'mine' ? e.people.includes('AB') : tab === 'clients' ? e.client !== 'Internal' : true))
  const nowAt = list.findIndex((e) => e.start > CAL_NOW)
  const rows = list.flatMap((e, i) => (i === nowAt ? [{ now: true }, e] : [e]))
  if (nowAt < 0 && list.length) rows.push({ now: true })
  return (
    <section className="m-sched" aria-labelledby="m-sched-t">
      <div className="m-sched__head"><h2 id="m-sched-t">Today’s schedule</h2><button onClick={() => go('content-calendar/day')}>View all →</button></div>
      <div className="m-card m-sched__card">
        <div className="m-sched__top">
          <div className="m-tabs2" role="group" aria-label="Filter schedule">
            {[['all', `All · ${all.length}`], ['mine', 'My events'], ['clients', 'Clients']].map(([k, l]) => <button key={k} className={tab === k ? 'is-on' : ''} aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}
          </div>
          <span className="m-day">Wednesday</span>
        </div>
        <ul>
          {rows.map((r, i) => r.now
            ? <li key="now" className="m-now"><b>NOW {time(CAL_NOW).replace(' AM', '').replace(' PM', '')}</b><hr /></li>
            : (
              <li key={r.id}>
                <button className={`m-ev m-ev--${TONE[r.cat] || 'blue'}`} onClick={() => go('content-calendar/day')}>
                  <span className="m-ev__t">{r.title}</span>
                  <small>{time(r.start)} – {time(r.end)} · {r.client}</small>
                  <span className="m-ev__go" aria-hidden="true">↗</span>
                </button>
              </li>
            ))}
          {!rows.length && <li className="m-empty">Nothing here today.</li>}
        </ul>
      </div>
    </section>
  )
}

export const countCampaigns = () => CAMPAIGNS.filter((c) => c.status === 'Live').length
