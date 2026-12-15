import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import NavIcon from '../components/NavIcon.jsx'
import DashboardContent from './dashboard/Content.jsx'
import MobileHome, { MobileChrome, countCampaigns, useIsMobile } from './dashboard/MobileHome.jsx'
import { CAL_EVENTS } from '../demo/calendar-data.js'
import ChatBot from '../components/ChatBot.jsx'
import NotifyPanel, { attention } from './NotifyPanel.jsx'
import DemoPage, { Restricted, hasPage } from '../demo/Pages.jsx'
import { AD_PAGES, AD_SERVICES, ROLES, ROLE_KEYS, canPage as canPageRole, firstPage, roleFromJob } from '../demo/roles.js'
import { useRealData, viewMode, setViewMode } from '../demo/realData.js'
import { DemoProvider, useDemo } from '../demo/store.jsx'
import { CAMPAIGNS, HOME_CAMPAIGNS, CLIENTS, NOTIFICATIONS, PROJECTS, TEAM, TASKS, client } from '../demo/data.js'

// ADSYNC dashboard (Figma "dashboard working" › " dashbord home", 1246:2696).
// Sidebar and top bar are written by hand from the Figma values; the content frame
// (1246:2697) keeps each card's exact Figma geometry and is fitted to the space with
// CSS zoom (see styles/dashboard.css). In the public demo every sidebar item opens a
// page filled with sample data (src/demo); routes live in the hash: #dashboard/clients/lumen.

const D = (f) => `./assets/dash/${f}`

const MENU = [
  ['Dashboard', 'nav-layout-dashboard'],
  ['Clients', 'nav-users'],
  ['Projects', 'nav-folder'],
  ['Strategy', 'nav-target'],
  ['Tasks', 'nav-check-square'],
  ['Content Calendar', 'nav-calendar-days'],
  ['Approvals', 'nav-circle-check'],
  ['Publishing', 'nav-send'],
  ['Advertising', 'nav-megaphone'],
  ['Analytics', 'nav-chart-no-axes-combined'],
  ['Reports', 'nav-file-text'],
  ['Assets', 'nav-image'],
]
const ADMIN = [
  ['Team', 'nav-team'],
  ['Invoices', 'nav-invoices'],
  ['Settings', 'nav-settings'],
  ['My data', 'nav-database'],
]
const slug = (label) => (label === 'Dashboard' ? '' : label.toLowerCase().replace(/\s+/g, '-'))

const CAL_VIEW = { month: 'Month', week: 'Week', day: 'Day' }

const FRAME_W = 1127

export const DASH_ENTER_MS = 1500 // staged entrance length incl. the handoff offset (styles/dashboard.css)

const readSub = () => {
  const [, page = '', id = ''] = window.location.hash.slice(1).split('/')
  return { page: hasPage(page) ? page : '', id: decodeURIComponent(id) }
}

// What each link on the dashboard home opens
const HOME_LINKS = {
  'View projects': 'projects', 'View campaigns': 'advertising', 'View approvals': 'approvals', 'View reports': 'reports',
  'See more': 'advertising', 'Open board': 'tasks', 'Open gallery': 'assets', 'Review assets': 'approvals',
  'Active Projects': 'projects', 'Active Campaigns': 'advertising', 'Pending Approvals': 'approvals', 'Monthly revenue': 'invoices',
}
const FILTERS = {
  range: ['Last 7 days', 'Last 30 days', 'This quarter', 'This year'],
  client: ['All clients', ...CLIENTS.map((c) => c.name)],
  project: ['All projects', ...PROJECTS.map((p) => p.name)],
}

export default function Dashboard(props) {
  return (
    <DemoProvider initialRole={roleFromJob(props.jobRole)}>
      <DashboardShell {...props} />
    </DemoProvider>
  )
}

function DashboardShell({ name = 'Abhi', entering = false, onEntered, onNav, services }) {
  const demo = useDemo()
  const real = useRealData()
  // Advertising pages are shown only if the agency runs advertising. Seeded once from the services picked in onboarding
  // (no services chosen, e.g. someone who skipped onboarding, keeps everything on); the owner can change it in Settings.
  useEffect(() => { if (services?.length) demo.seedAds(services.some((s) => AD_SERVICES.includes(s))) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  // A signed-in agency with real data is the owner of that data, whatever job role they picked.
  const isReal = !!real.rows
  useEffect(() => { if (isReal) demo.setRole('owner') }, [isReal]) // eslint-disable-line react-hooks/exhaustive-deps
  const canPage = (r, page) => canPageRole(r, page) && (demo.modules.ads || !AD_PAGES.includes(page || 'dashboard'))
  const [sub, setSub] = useState(readSub)
  const [drawer, setDrawer] = useState(false)
  const [collapsed, setCollapsed] = useState(() => { try { return localStorage.getItem('adsync-nav') === 'min' } catch { return false } })
  const toggleNav = () => setCollapsed((v) => { const n = !v; try { localStorage.setItem('adsync-nav', n ? 'min' : 'full') } catch { /* private mode */ } return n })
  const [menu, setMenu] = useState(null) // { key, rect } for the hero filter pills
  const [panel, setPanel] = useState(null) // 'bell' | 'invite' | 'new'
  const [query, setQuery] = useState('')
  const [read, setRead] = useState(false) // bell: everything marked as read
  const [dark, setDark] = useState(() => { try { return localStorage.getItem('adsync-theme') === 'dark' } catch { return false } })
  const [searchOpen, setSearchOpen] = useState(false)
  const isMobile = useIsMobile()
  // Phone home: starts empty (nothing added yet); "Explore the Workspace" loads the sample workspace. In memory only.
  const [mClients, setMClients] = useState([])
  const [explored, setExplored] = useState(false)
  const [invited, setInvited] = useState(false)
  const [addingClient, setAddingClient] = useState(false)
  const mainRef = useRef(null)
  const notify = useCallback((msg) => onNav?.(msg, true), [onNav])
  // Dark mode lives on <html> (see styles/dark.css) and only while the dashboard is open.
  useEffect(() => {
    const root = document.documentElement
    if (dark) root.dataset.theme = 'dark'; else delete root.dataset.theme
    try { localStorage.setItem('adsync-theme', dark ? 'dark' : 'light') } catch { /* private mode */ }
    return () => { delete root.dataset.theme }
  }, [dark])

  // Fit the fixed-geometry frame to the space it has. Set before paint, so nothing jumps.
  useLayoutEffect(() => {
    const el = mainRef.current
    if (!el) return
    const fit = () => {
      const cs = getComputedStyle(el)
      const w = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      el.style.setProperty('--main-w', String(Math.round(w)))
      el.style.setProperty('--frame-z', String(w / FRAME_W))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // The entrance classes come off once it has played, so nothing replays or lingers.
  useEffect(() => {
    if (!entering) return
    const t = setTimeout(() => onEntered?.(), DASH_ENTER_MS)
    return () => clearTimeout(t)
  }, [entering, onEntered])

  // Sub-pages live in the hash so they can be shared and the back button works
  useEffect(() => {
    const on = () => setSub(readSub())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const go = useCallback((path) => {
    setDrawer(false); setMenu(null); setPanel(null); setSearchOpen(false)
    const next = `#dashboard${path ? `/${path}` : ''}`
    if (window.location.hash !== next) window.location.hash = next
  }, [])
  const first = useRef(true)
  const lastPage = useRef(sub.page)
  useEffect(() => {
    const samePage = lastPage.current === sub.page && sub.page === 'content-calendar'
    lastPage.current = sub.page
    if (first.current || samePage) { first.current = false; return }
    window.scrollTo({ top: 0 })
    requestAnimationFrame(() => document.getElementById('step-title')?.focus({ preventScroll: true }))
  }, [sub.page, sub.id])

  // Close popovers on Escape
  useEffect(() => {
    const on = (e) => { if (e.key === 'Escape') { setMenu(null); setPanel(null); setSearchOpen(false); setDrawer(false) } }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])

  // Role-based view (demo): hide what the role can't open, and move off a page it can't see.
  const role = demo.role
  const pageKey = sub.page || 'dashboard'
  const allowedHere = canPage(role, pageKey)
  const roleName = ROLES[role].person ? (TEAM.find((p) => p.id === ROLES[role].person)?.name.split(' ')[0] || name) : 'there'
  const menuOk = ([label]) => canPage(role, slug(label) || 'dashboard')
  // Jacob's law: people expect the shortcuts they know from other apps: "/" or Ctrl/⌘+K focuses search.
  useEffect(() => {
    const k = (e) => {
      const t = e.target, typing = t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))
      if ((e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        const el = document.getElementById('dash-search-input')
        if (el) { e.preventDefault(); el.focus() }
      }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])
  const changeRole = (r) => {
    demo.setRole(r)
    if (!canPage(r, pageKey)) go(firstPage(r) === 'dashboard' ? '' : firstPage(r))
    notify(`Viewing as ${ROLES[r].label}`)
  }
  const active = MENU.concat(ADMIN).find(([label]) => slug(label) === sub.page)?.[0] || 'Dashboard'

  // Clicks inside the Figma content frame
  const onHome = (label, el) => {
    if (el?.closest('.dz-pill')) {
      if (label === 'New Project') { go('projects/new'); return }
      const key = label === demo.filters.range ? 'range' : label === demo.filters.client ? 'client' : 'project'
      const r = el.getBoundingClientRect()
      setMenu((m) => (m?.key === key ? null : { key, top: r.bottom + window.scrollY + 6, left: r.left + window.scrollX }))
      return
    }
    if (el?.closest('.dz--h-schedule')) return go('content-calendar/day')
    if (el?.closest('.dz--h-workload')) return go('team')
    if (el?.closest('.dz--schedule')) return go('content-calendar/day')
    if (el?.closest('.dz--campaigns')) {
      const i = [...el.closest('.dz--campaigns').querySelectorAll('.dz-card')].indexOf(el.closest('.dz-card'))
      return go(`advertising/${HOME_CAMPAIGNS[Math.max(0, i)]}`)
    }
    if (el?.closest('.dz--assets')) return go('assets')
    if (el?.closest('.dz-tasks')) {
      const t = TASKS.find((x) => x.title === label)
      return go(t ? `tasks/${t.id}` : 'tasks')
    }
    const kpi = el?.closest('.dz-kpi')
    if (kpi && !HOME_LINKS[label]) {
      const title = [...kpi.querySelectorAll('p')].map((p) => p.textContent.trim()).find((s) => HOME_LINKS[s])
      return go(HOME_LINKS[title] || 'projects')
    }
    return go(HOME_LINKS[label] || 'projects')
  }

  // Global search across the sample data
  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q.length < 2) return []
    const hit = (s) => s.toLowerCase().includes(q)
    return [
      ...CLIENTS.filter((c) => hit(`${c.name} ${c.industry}`)).map((c) => ({ kind: 'Client', label: c.name, path: `clients/${c.id}` })),
      ...demo.projects.filter((p) => hit(p.name)).map((p) => ({ kind: 'Project', label: p.name, sub: client(p.client)?.name, path: `projects/${p.id}` })),
      ...CAMPAIGNS.filter((c) => hit(`${c.name} ${c.channel}`)).map((c) => ({ kind: 'Campaign', label: `${c.name} · ${c.channel}`, path: `advertising/${c.id}` })),
      ...demo.tasks.filter((t) => hit(t.title)).map((t) => ({ kind: 'Task', label: t.title, path: `tasks/${t.id}` })),
      ...TEAM.filter((p) => hit(`${p.name} ${p.role}`)).map((p) => ({ kind: 'Team', label: p.name, sub: p.role, path: `team/${p.id}` })),
    ].slice(0, 8)
  }, [query, demo.projects, demo.tasks])
  const runSearch = (r) => { setQuery(''); go(r.path) }

  // Phone home data. A signed-in agency sees its own rows (empty until it has a client or project); the public demo starts
  // empty and only shows the sample workspace after "Explore the Workspace".
  const reloadReal = real.reload
  useEffect(() => { if (isMobile && !sub.page && isReal) reloadReal() }, [isMobile, sub.page]) // eslint-disable-line react-hooks/exhaustive-deps
  const myProjects = demo.projects.filter((p) => p.demo)
  const mCounts = isReal ? { clients: real.rows.clients.length, projects: real.rows.projects.length } : { clients: mClients.length, projects: myProjects.length }
  const mEmpty = isReal ? !mCounts.clients && !mCounts.projects : !explored
  const mSteps = [
    { label: 'Add your first client', done: mCounts.clients > 0, run: () => (isReal ? go('clients') : setAddingClient(true)) },
    { label: 'Create your first advertising project', done: mCounts.projects > 0, run: () => go('projects/new') },
    { label: 'Invite your team', done: invited, run: () => setPanel('invite') },
    { label: 'Add your first task', done: isReal ? real.rows.tasks.length > 0 : demo.tasks.some((t) => t.demo), run: () => go('tasks') },
    { label: 'Plan your first event', done: demo.events.length > CAL_EVENTS.length, run: () => go('content-calendar/day') },
    { label: 'Explore the workspace', done: explored, run: () => setExplored(true) },
  ]
  const pool = isReal ? real.rows.projects : demo.projects
  const atRisk = pool.filter((p) => p.status === 'At risk').length
  const live = pool.filter((p) => p.status !== 'Completed').length
  const mProjects = {
    active: live, atRisk, onTrack: live - atRisk,
    campaigns: isReal ? real.rows.campaigns.length : countCampaigns(),
    signoff: pool.filter((p) => p.status === 'Ready for sign-off').length,
  }
  const addClient = (n) => { setMClients((c) => [...c, n]); setAddingClient(false); notify('Client added (demo, in memory only)') }

  return (
    <div
      className={`dash${drawer ? ' dash--drawer' : ''}${collapsed ? ' dash--min' : ''}${entering && !sub.page ? ' dash--enter' : ''}`}
      style={{ '--hero-glow': `url(${new URL(D('frame-2147265694.svg'), document.baseURI).href})` }}
    >
      <header className="dash-brand">
        <button className="dash-burger" aria-label="Open menu" aria-expanded={drawer} onClick={() => setDrawer((v) => !v)}>
          <span /><span /><span />
        </button>
        <span className="dash-logo" aria-hidden="true">
          <img src={D('logo.svg')} alt="" width="24" height="24" />
        </span>
        <span className="dash-brand__text">
          <strong>Adsync</strong>
          <span>Creative Agency</span>
        </span>
      </header>

      <div className="dash-topbar">
        <div className="dash-search-wrap">
          <label className="dash-search">
            <img src={D('search.svg')} alt="" width="18" height="18" />
            <input
              id="dash-search-input" type="search" placeholder="Search clients, projects, tasks…  ( / )" aria-label="Search clients, projects, tasks"
              value={query} role="combobox" aria-expanded={searchOpen && results.length > 0} aria-controls="dash-results"
              onChange={(e) => { setQuery(e.target.value); setSearchOpen(true) }}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
              onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) runSearch(results[0]) }}
            />
          </label>
          {searchOpen && query.trim().length >= 2 && (
            <div className="dash-pop dash-results" id="dash-results" role="listbox">
              {results.map((r) => (
                <button key={r.kind + r.path} role="option" aria-selected="false" onMouseDown={(e) => e.preventDefault()} onClick={() => runSearch(r)}>
                  <span className="dash-results__kind">{r.kind}</span><b>{r.label}</b>{r.sub && <small>{r.sub}</small>}
                </button>
              ))}
              {!results.length && <p className="dash-pop__empty">No matches for “{query}” in the demo data.</p>}
            </div>
          )}
        </div>
        <button className="dash-icon-btn dash-filter" aria-label="Filters" aria-expanded={menu?.key === 'client'} onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          setMenu((m) => (m ? null : { key: 'client', top: r.bottom + window.scrollY + 6, left: r.left + window.scrollX }))
        }}>
          <img src={D('filter.svg')} alt="" width="24" height="24" />
        </button>
        <span className="dash-topbar__space" />
        <div className="dash-theme" role="group" aria-label="Theme">
          <button className={dark ? '' : 'is-on'} aria-pressed={!dark} aria-label="Light" onClick={() => setDark(false)}>
            <img src={D('sun.svg')} alt="" width="24" height="24" />
          </button>
          <button className={dark ? 'is-on' : ''} aria-pressed={dark} aria-label="Dark" onClick={() => setDark(true)}>
            <img src={D('moon.svg')} alt="" width="24" height="24" />
          </button>
        </div>
        <div className="dash-bell-wrap">
          <button className="dash-icon-btn dash-bell" aria-label={read ? 'Notifications' : `Notifications, ${attention(demo).approvals.length + attention(demo).overdue.length} need attention`} aria-expanded={panel === 'bell'} onClick={() => setPanel((p) => (p === 'bell' ? null : 'bell'))}>
            <img src={D('bell.svg')} alt="" width="24" height="24" />
            {!read && <span className="dash-dot" aria-hidden="true" />}
          </button>
          {panel === 'bell' && <NotifyPanel demo={demo} go={go} read={read} onRead={() => setRead(true)} onClose={() => setPanel(null)} />}
        </div>
        <button className="dash-team" aria-label="Team: 6 more teammates" data-tip="Team · 6 more teammates" onClick={() => go('team')}>
          {['avatar-a', 'avatar-b', 'avatar-c'].map((a, i) => (
            <span key={a} className="dash-team__face" style={{ left: [3, 25, 50][i] }}>
              <img src={D(`${a}.png`)} alt="" width="36" height="36" />
            </span>
          ))}
          <b>6+</b>
        </button>
        <button className="dash-invite" onClick={() => setPanel('invite')}>
          <span className="dash-invite__icon"><img src={D('users-round-white.svg')} alt="" width="20" height="20" /></span>
          Invite
        </button>
      </div>

      <aside className="dash-side" aria-label="Main navigation">
        <button type="button" className="dash-collapse" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!collapsed} data-tip-side="right" onClick={toggleNav}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M8.5 3 4.5 7l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <p className="dash-crumb">
          Adsync &gt; {sub.page === 'content-calendar'
            ? <>{active} &gt; <span key={sub.id || 'month'} className="dash-crumb__view">{CAL_VIEW[sub.id] || 'Month'}</span></>
            : <span>{sub.page ? active : 'Dashboard'}</span>}
        </p>
        <p className="dash-hello">Welcome Back,<br />{role === 'owner' ? name : roleName}</p>
        <img className="dash-divider" src={D('divider.svg')} alt="" />
        <h2 className="dash-heading">Menu</h2>
        <nav className="dash-nav">
          {MENU.filter(menuOk).map(([label, icon]) => (
            <button
              key={label}
              className={`dash-nav__item${active === label ? ' is-active dash-nav__item--main' : ''}`}
              aria-current={active === label ? 'page' : undefined}
              data-tip={collapsed ? label : undefined} data-tip-side="right"
              onClick={() => go(slug(label))}
            >
              <NavIcon name={icon} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        {ADMIN.some(menuOk) && <h2 className="dash-heading dash-heading--admin">Administration</h2>}
        <nav className="dash-nav dash-nav--admin">
          {ADMIN.filter(menuOk).map(([label, icon]) => (
            <button key={label} className={`dash-nav__item${active === label ? ' is-active dash-nav__item--main' : ''}`} aria-current={active === label ? 'page' : undefined} data-tip={collapsed ? label : undefined} data-tip-side="right" onClick={() => go(slug(label))}>
              <NavIcon name={icon} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="dash-demo">
          <b>Public demo</b>
          <span>Sample data only. Changes reset when you reload.</span>
          <label className="dash-role">View as
            <select value={role} onChange={(e) => changeRole(e.target.value)} aria-describedby="dash-role-note">
              {ROLE_KEYS.map((k) => <option key={k} value={k}>{ROLES[k].label}</option>)}
            </select>
          </label>
          <small id="dash-role-note">Demo switch: it changes the view, it isn’t a login.</small>
          {real.available && (
            <button onClick={() => setViewMode(viewMode() === 'sample' ? 'real' : 'sample')}>
              {viewMode() === 'sample' ? 'Show my real data' : 'Show sample demo'}
            </button>
          )}
          <button onClick={() => { demo.reset(); notify('Demo data reset') }}>Reset demo</button>
        </div>
      </aside>
      <ChatBot />
      {isMobile && <MobileChrome page={sub.page} go={go} onMenu={() => setDrawer((v) => !v)} onBell={() => setPanel((p) => (p === 'bell' ? null : 'bell'))} bellDot={!read} query={query} setQuery={setQuery} results={results} runSearch={runSearch} />}
      {isMobile && panel === 'bell' && <NotifyPanel demo={demo} go={go} read={read} onRead={() => setRead(true)} onClose={() => setPanel(null)} />}
      <button className="dash-scrim" aria-label="Close menu" tabIndex={drawer ? 0 : -1} onClick={() => setDrawer(false)} />

      <main className="dash-main" ref={mainRef}>
        {!allowedHere ? (
          <Restricted go={go} role={role} page={sub.page} hidden={canPageRole(role, pageKey) && AD_PAGES.includes(pageKey) && !demo.modules.ads} />
        ) : sub.page ? (
          <DemoPage key={sub.page === 'content-calendar' ? sub.page : `${sub.page}/${sub.id}`} page={sub.page} id={sub.id} go={go} notify={notify} openNew={() => go('projects/new')} />
        ) : isMobile ? (
          <MobileHome
            name={role === 'owner' ? name : roleName} empty={mEmpty} counts={mCounts} steps={mSteps} projects={mProjects} adsOn={demo.modules.ads} go={go}
            onAddClient={() => (isReal ? go('clients') : setAddingClient(true))} onExplore={() => setExplored(true)} filters={demo.filters}
            onOpenFilters={(e) => { const r = e.currentTarget.getBoundingClientRect(); setMenu((m) => (m ? null : { key: 'client', top: r.bottom + window.scrollY + 6, left: Math.max(12, r.left + window.scrollX) })) }}
          />
        ) : (
          <div className="dash-frame-wrap">
            <DashboardContent onNav={onHome} notify={notify} filters={demo.filters} adsOn={demo.modules.ads} />
          </div>
        )}
      </main>

      {menu && (
        <>
          <button className="dash-pop-scrim" aria-label="Close menu" onClick={() => setMenu(null)} />
          <div className="dash-pop dash-menu" role="menu" style={{ top: menu.top, left: menu.left }}>
            {FILTERS[menu.key].map((o) => (
              <button key={o} role="menuitemradio" aria-checked={demo.filters[menu.key] === o} className={demo.filters[menu.key] === o ? 'is-on' : ''}
                onClick={() => { demo.setFilter(menu.key, o); setMenu(null) }}>
                {o}
              </button>
            ))}
          </div>
        </>
      )}
      {panel === 'invite' && <Invite onClose={() => setPanel(null)} notify={notify} onSent={() => setInvited(true)} />}
      {addingClient && <AddClient onClose={() => setAddingClient(false)} onAdd={addClient} />}
    </div>
  )
}

function Invite({ onClose, notify, onSent }) {
  const [email, setEmail] = useState('')
  const send = (e) => {
    e.preventDefault()
    onSent?.()
    onClose()
    notify('Demo: no invitation was sent. Real invites are turned off in the public demo')
  }
  return (
    <div className="scrim" onClick={onClose}>
      <form className="dialog dp-dialog" role="dialog" aria-modal="true" aria-labelledby="inv-title" onClick={(e) => e.stopPropagation()} onSubmit={send}>
        <h2 id="inv-title">Invite a teammate</h2>
        <p>In the public demo nothing is emailed: this only shows the flow.</p>
        <label className="dp-field"><span>Work email</span><input autoFocus type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@agency.com" /></label>
        <div className="dialog__actions">
          <button type="button" className="btn btn--back btn--small" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn--pill">Send invite</button>
        </div>
      </form>
    </div>
  )
}

function AddClient({ onClose, onAdd }) {
  const [n, setN] = useState('')
  const ok = n.trim().length >= 2 && n.trim().length <= 60
  return (
    <div className="scrim" onClick={onClose}>
      <form className="dialog dp-dialog" role="dialog" aria-modal="true" aria-labelledby="ac-title" onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); if (ok) onAdd(n.trim()) }}>
        <h2 id="ac-title">Add a client</h2>
        <p>Demo only: the client is kept in memory and disappears when you reload.</p>
        <label className="dp-field"><span>Client name</span><input autoFocus maxLength={60} value={n} onChange={(e) => setN(e.target.value)} placeholder="e.g. Lumen Skincare" /></label>
        <div className="dialog__actions">
          <button type="button" className="btn btn--back btn--small" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn--pill" disabled={!ok}>Add client</button>
        </div>
      </form>
    </div>
  )
}
