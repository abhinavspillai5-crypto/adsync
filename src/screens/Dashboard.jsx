import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import DashboardContent from './dashboard/Content.jsx'

// ADSYNC dashboard (Figma "dashboard working" › " dashbord home", 1246:2696).
// Sidebar and top bar are written by hand from the Figma values; the content frame
// (1246:2697) keeps each card's exact Figma geometry and is fitted to the space with
// CSS zoom (see styles/dashboard.css).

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
]

const FRAME_W = 1127

export const DASH_ENTER_MS = 1300 // staged entrance length (styles/dashboard.css)

export default function Dashboard({ name = 'Abhi', entering = false, onEntered, onNav }) {
  const [active, setActive] = useState('Dashboard')
  const [drawer, setDrawer] = useState(false)
  const mainRef = useRef(null)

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

  const pick = (label) => {
    setActive(label)
    setDrawer(false)
    if (label !== 'Dashboard') onNav?.(label)
  }

  return (
    <div
      className={`dash${drawer ? ' dash--drawer' : ''}${entering ? ' dash--enter' : ''}`}
      style={{ '--hero-glow': `url(${D('frame-2147265694.svg')})` }}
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
        <label className="dash-search">
          <img src={D('search.svg')} alt="" width="18" height="18" />
          <input type="search" placeholder="Search clients, projects, tasks…" aria-label="Search clients, projects, tasks" />
        </label>
        <button className="dash-icon-btn dash-filter" aria-label="Filters" onClick={() => onNav?.('Filters')}>
          <img src={D('filter.svg')} alt="" width="24" height="24" />
        </button>
        <span className="dash-topbar__space" />
        <div className="dash-theme" role="group" aria-label="Theme">
          <button className="is-on" aria-pressed="true" aria-label="Light">
            <img src={D('sun.svg')} alt="" width="24" height="24" />
          </button>
          <button aria-pressed="false" aria-label="Dark" onClick={() => onNav?.('Dark mode')}>
            <img src={D('moon.svg')} alt="" width="24" height="24" />
          </button>
        </div>
        <button className="dash-icon-btn dash-bell" aria-label="Notifications" onClick={() => onNav?.('Notifications')}>
          <img src={D('bell.svg')} alt="" width="24" height="24" />
        </button>
        <div className="dash-team" aria-label="6 more teammates">
          {['avatar-a', 'avatar-b', 'avatar-c'].map((a, i) => (
            <span key={a} className="dash-team__face" style={{ left: [3, 25, 50][i] }}>
              <img src={D(`${a}.png`)} alt="" width="36" height="36" />
            </span>
          ))}
          <b>6+</b>
        </div>
        <button className="dash-invite" onClick={() => onNav?.('Invite')}>
          <span className="dash-invite__icon"><img src={D('users-round-white.svg')} alt="" width="20" height="20" /></span>
          Invite
        </button>
      </div>

      <aside className="dash-side" aria-label="Main navigation">
        <p className="dash-crumb">Adsync &gt; <span>Dashborad</span></p>
        <p className="dash-hello">Welcome Back,<br />{name}</p>
        <img className="dash-divider" src={D('divider.svg')} alt="" />
        <h2 className="dash-heading">Menu</h2>
        <nav className="dash-nav">
          {MENU.map(([label, icon]) => (
            <button
              key={label}
              className={`dash-nav__item${active === label ? ' is-active' : ''}${label === 'Dashboard' ? ' dash-nav__item--main' : ''}`}
              aria-current={active === label ? 'page' : undefined}
              onClick={() => pick(label)}
            >
              <img src={D(`${icon}.svg`)} alt="" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <h2 className="dash-heading dash-heading--admin">Administration</h2>
        <nav className="dash-nav dash-nav--admin">
          {ADMIN.map(([label, icon]) => (
            <button key={label} className={`dash-nav__item${active === label ? ' is-active' : ''}`} onClick={() => pick(label)}>
              <img src={D(`${icon}.svg`)} alt="" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </aside>
      <button className="dash-scrim" aria-label="Close menu" tabIndex={drawer ? 0 : -1} onClick={() => setDrawer(false)} />

      <main className="dash-main" ref={mainRef}>
        <div className="dash-frame-wrap">
          <DashboardContent onNav={onNav} />
        </div>
      </main>
    </div>
  )
}
