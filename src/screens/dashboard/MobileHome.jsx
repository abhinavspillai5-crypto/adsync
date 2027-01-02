import { useEffect, useLayoutEffect, useState } from 'react'
import { CAL_NOW } from '../../demo/calendar-data.js'

// Phone dashboard, drawn from the Figma "claude b2b" page: "mobile emapty" (moblie dashborad, 1246:3144) and
// "mobile working page" (adsync, 1246:3318). Every size, position, colour and font size below is the Figma value
// on a 420-wide canvas; the whole canvas is scaled to the screen width with CSS zoom (--mz), like the desktop frame.
// Below 760px only. Wider screens keep the desktop dashboard.

const M = (f) => `./assets/mobile/${f}`
export const CANVAS_W = 420
const G_ICON = 'linear-gradient(246.11480276512432deg, rgb(255, 255, 255) -78.998%, rgb(110, 153, 255) -10.717%, rgb(250, 164, 255) 59.364%, rgb(255, 119, 0) 123.4%)'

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

// Scale = screen width / 420 (capped so a big phone or small tablet does not blow the design up). Set on <html> so the
// header, the page and the fixed tab bar all use the same number.
export function useMobileScale(active) {
  useLayoutEffect(() => {
    if (!active) return undefined
    // clientWidth, not innerWidth: a phone's innerWidth grows with anything too wide, and the page would then stay that wide
    const set = () => document.documentElement.style.setProperty('--mz', String(Math.min(document.documentElement.clientWidth / CANVAS_W, 1.4)))
    set()
    window.addEventListener('resize', set)
    window.visualViewport?.addEventListener('resize', set)
    return () => { window.removeEventListener('resize', set); window.visualViewport?.removeEventListener('resize', set); document.documentElement.style.removeProperty('--mz') }
  }, [active])
}

// The Iconly arrow as Figma draws it: a 24/18px box, the glyph inset inside it and turned -90deg.
function Arrow({ size, src, inset = [-6.67, -8.3, -6.66, -8.3], turn = 0 }) {
  const w = size * (1 - 0.1771 - 0.1979), h = size * (1 - 0.2376 - 0.2604)
  const [t, r, b, l] = inset
  return (
    <span style={{ position: 'relative', display: 'block', width: size, height: size, flex: 'none', transform: turn ? `rotate(${turn}deg)` : undefined }}>
      <span style={{ position: 'absolute', left: size * 0.1979, top: size * 0.2376, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ position: 'relative', flex: 'none', width: h, height: w, transform: 'rotate(-90deg)' }}>
          <img alt="" src={src} style={{ position: 'absolute', maxWidth: 'none', left: `${l}%`, top: `${t}%`, width: `${100 - l - r}%`, height: `${100 - t - b}%` }} />
        </span>
      </span>
    </span>
  )
}
const img = (src, style) => <img alt="" src={src} style={style} />
const stretch = (l, t, w, h) => ({ position: 'absolute', maxWidth: 'none', left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%` })

/* ---------- header (status bar left out: the phone draws its own) ---------- */
function Circle({ src, label, onClick, bg, dot }) {
  return (
    <button className="mx-circle" aria-label={label} onClick={onClick}>
      <i className="mx-circle__tint" style={{ backgroundImage: G_ICON }} />
      <span className="mx-circle__disc" style={{ background: bg }}><img alt="" src={src} width="24" height="24" />{dot && <b className="mx-dot" aria-hidden="true" />}</span>
    </button>
  )
}
export function MobileHeader({ brand: [org, line] = ['Adsync', 'Creative Agency'], variant, onMenu, onSearch, onBell, bellDot, me }) {
  const empty = variant === 'empty'
  const bg = empty ? '#e8e8e812' : '#ffffff8c'
  return (
    <header className="mx-head">
      {empty ? (
        <span className="mx-brand">
          <span className="mx-brand__logo" style={{ backgroundImage: 'linear-gradient(246.11480276512432deg, rgb(255, 255, 255) -78.998%, rgb(110, 153, 255) -10.717%, rgb(250, 164, 255) 59.364%, rgb(255, 119, 0) 123.4%)' }}><img alt="" src={M('logo-group.svg')} width="24" height="24" /></span>
          <b style={{ left: 60, top: 5 }}>{org}</b><span style={{ left: 60, top: 27 }}>{line}</span>
        </span>
      ) : (
        <span className="mx-brand mx-brand--w">
          <Circle src={M('filter.svg')} label="Open menu" onClick={onMenu} bg="#ffffff8c" />
          <b style={{ left: 55, top: 2 }}>{org}</b><span style={{ left: 55, top: 24 }}>{line}</span>
        </span>
      )}
      <span className="mx-head__icons">
        <Circle src={M('search.svg')} label="Search" onClick={onSearch} bg={empty ? bg : '#ffffff8a'} />
        {onBell && <Circle src={M('bell.svg')} label="Notifications" onClick={onBell} bg={bg} dot={bellDot} />}
        {empty && <Circle src={M('filter.svg')} label="Open menu" onClick={onMenu} bg={bg} />}
        {me && <a className="dash-me" href="#profile" aria-label="Your profile">{me}</a>}
      </span>
    </header>
  )
}

/* ---------- bottom navigation: one glass pill that glides to the open tab ---------- */
export const TABS = [['', 'Home', 'nav-house.svg'], ['clients', 'Clients', 'nav-clients.svg'], ['projects', 'Projects', 'nav-projects.svg'], ['tasks', 'Task', 'nav-task.svg']]
// A teammate's three pages (src/screens/Dashboard.jsx, TEAM_PAGES)
const OWN_TABS = [['today', 'Dashboard', 'nav-house.svg'], ['clients', 'Clients', 'nav-clients.svg'], ['tasks', 'Tasks', 'nav-task.svg'], ['approvals', 'Approvals', 'nav-projects.svg']]
const TEAM_TABS = [['today', 'Dashboard', 'nav-house.svg'], ['tasks', 'Tasks', 'nav-task.svg'], ['approvals', 'Approvals', 'nav-projects.svg']]
export const tabIndex = (page) => TABS.findIndex(([s]) => s === page)
export function MobileNav({ page, go, tabs: set }) {
  const tabs = { team: TEAM_TABS, own: OWN_TABS }[set] || TABS
  const at = tabs.findIndex(([s]) => s === page) // -1 on pages that are not a tab (the pill rests on Home's slot but fades out)
  return (
    <nav className="mx-nav" aria-label="Primary">
      <div className={`mx-nav__pill${set === 'team' ? ' mx-nav__pill--3' : ''}`}>
        <span className="mx-nav__glass" style={{ '--i': Math.max(at, 0), opacity: at < 0 ? 0 : 1 }}>
          <i className="mx-nav__bloom" style={{ backgroundImage: 'linear-gradient(233.86790233369192deg, rgb(255, 255, 255) -78.998%, rgb(110, 153, 255) -10.717%, rgb(250, 164, 255) 59.364%, rgb(255, 119, 0) 123.4%)' }} />
        </span>
        {tabs.map(([slug, label, icon], i) => (
          <button key={label} className={`mx-nav__item${at === i ? ' is-on' : ''}`} aria-current={at === i ? 'page' : undefined} onClick={() => go(slug)}>
            <img alt="" src={M(icon)} width="24" height="24" /><span>{label}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}

/* ---------- KPI cards ---------- */
const TAB = { vector: M('tab.svg') }
function CardBase({ children, left = 8, wide = false }) {
  return (
    <div className="mx-card">
      <i className="mx-card__glow" style={wide ? { left: 8, top: 37, width: 192, height: 92 } : { left: 7.69, top: 60, width: 170, height: 76.154 }} />
      <span className="mx-card__shape" style={{ left }}>{img(M('card.svg'), stretch(-0.53, -0.67, 101.06, 101.34))}</span>
      <span className="mx-card__tab" style={{ left: wide ? 61.85 : 53.85 }}>{img(TAB.vector, stretch(-0.64, -1.76, 101, 103.52))}</span>
      {children}
    </div>
  )
}
const Tile = ({ icon, size = 18.462, left = 15.69 }) => (
  <span className="mx-card__tile" style={{ left, backgroundImage: G_ICON }}><img alt="" src={M(icon)} width={size} height={size} /></span>
)
const Title = ({ children, left, top = 7.69 }) => <p className="mx-card__title" style={{ left, top }}>{children}</p>
const Num = ({ children, left = 17, top = 47 }) => <p className="mx-card__num" style={{ left, top }}>{children}</p>
const Pill = ({ children, onClick, dark, left = 111, top = 123, w = 89 }) => (
  <button className={`mx-card__btn${dark ? ' is-dark' : ''}`} style={{ left, top, width: w }} onClick={onClick}>{children}</button>
)

// 16 bars of the sparkline: [x, y, height, asset]
const BARS_A = [[111.31, 93, 9, 34], [159.31, 72, 30, 39], [164.31, 77, 25, 44], [169.31, 60, 42, 45], [174.31, 88, 14, 46], [179.31, 74, 28, 47], [184.31, 66, 36, 48], [189.31, 67, 35, 49], [116.31, 84, 18, 35], [154.31, 77, 25, 44], [121.31, 77, 25, 36], [149.31, 74, 28, 47], [126.31, 87, 15, 37], [144.31, 87, 15, 42], [131.31, 91, 11, 38], [139.31, 91, 11, 43]]
const BARS_B = [[111.69, 93, 9, 40], [156.69, 72, 30, 41], [161.69, 77, 25, 50], [166.69, 60, 42, 51], [171.69, 88, 14, 52], [176.69, 74, 28, 53], [181.69, 66, 36, 54], [186.69, 67, 35, 55], [116.69, 84, 18, 56], [151.69, 77, 25, 50], [121.69, 77, 25, 57], [146.69, 74, 28, 53], [126.69, 87, 15, 58], [141.69, 87, 15, 59], [131.69, 91, 11, 60], [136.69, 91, 11, 61]]
const Bars = ({ bars }) => bars.map(([x, y, h, a], i) => <img key={i} alt="" src={M(`bar-${a}.svg`)} style={{ position: 'absolute', left: x, top: y, width: 3, height: h }} />)

/* ---------- empty home (moblie dashborad) ---------- */
export function EmptyHome({ name, counts, steps, onAddClient, onAddProject, onExplore, onGo }) {
  const done = steps.filter((s) => s.done).length
  const rows = steps.length
  const tall = Math.max(489.215, 153 + rows * 64 + 22) // the design's card is 489.2 tall for five rows; a sixth row grows it
  return (
    <div className="mx-canvas mx-canvas--empty" style={{ height: 494 + tall + 150 }}>
      <i className="mx-glow" style={{ left: 0, top: 77, width: 420, height: 337, filter: 'blur(152px)', backgroundImage: 'linear-gradient(-4.705622779016267deg, rgba(255, 255, 255, 0.55) -35.57%, rgba(110, 153, 255, 0.55) -18.862%, rgba(250, 164, 255, 0.55) 74.729%, rgba(255, 119, 0, 0.55) 125.78%)' }} />
      <span className="mx-abs" style={{ left: 16, top: 139, width: 388, height: 158 }}>{img(M('welcome-card.svg'), { position: 'absolute', inset: 0, width: '100%', height: '100%', maxWidth: 'none' })}</span>
      <h1 className="mx-welcome" style={{ left: 29, top: 165 }}>Welcome To ADSYNC ,<br />{name}</h1>
      <div className="mx-abs mx-row" style={{ left: 24, top: 262, gap: 12 }}>
        <button className="mx-btn mx-btn--dark" onClick={onAddClient}><span style={{ width: 65 }}>ADD  Client</span><img alt="" src={M('plus.svg')} width="16" height="16" /></button>
        <button className="mx-btn mx-btn--light" onClick={onExplore}>Explore the Workspace</button>
      </div>

      <div className="mx-kpis" style={{ top: 323, paddingLeft: 13 }}>
        <CardBase>
          <Tile icon="user.svg" left={7.69} size={18.462} />
          <Title left={84.62}>Active Clients</Title>
          <Num left={13.08} top={51.79}>{counts.clients}</Num>
          <p className="mx-card__p" style={{ left: 7.69, top: 93.08, width: 171 }}>Clients you add will appear here.</p>
          <button className="mx-card__btn is-dark" style={{ left: 103, top: 124, width: 85 }} onClick={onAddClient}>Add Client <img alt="" src={M('plus-sm.svg')} width="8" height="8" /></button>
        </CardBase>
        <CardBase>
          <Tile icon="folder.svg" left={8} />
          <Title left={84.62}>Active Projects</Title>
          <Num left={13.08} top={51.79}>{counts.projects}</Num>
          <p className="mx-card__p" style={{ left: 8, top: 96.66, width: 171 }}>Projects more through the pipeline</p>
          <button className="mx-card__btn is-dark" style={{ left: 103, top: 123, width: 89 }} onClick={onAddProject}>Add Project <img alt="" src={M('plus-sm.svg')} width="8" height="8" /></button>
        </CardBase>
        <div className="mx-card mx-card--camp">
          <span className="mx-card__shape" style={{ left: 0 }}>{img(M('card-camp.svg'), stretch(-0.5, -0.63, 101, 101.26))}</span>
          <Tile icon="megaphone.svg" left={7.69} />
          <span className="mx-card__tab" style={{ left: 53.85 }}>{img(M('tab-camp.svg'), stretch(-0.6, -1.66, 100.94, 103.32))}<p className="mx-card__title" style={{ left: 20.77, top: 6.92 }}>Active Campaigns</p></span>
          <Num left={13.08} top={51.79}><span style={{ color: '#fff' }}>0</span></Num>
          <p className="mx-card__p is-faint" style={{ left: 7.69, top: 96.66, width: 171 }}>Campaigns go live after approval.</p>
        </div>
      </div>

      <i className="mx-glow" style={{ left: 58.68, top: 543.67, width: 313.6, height: tall - 82.8, filter: 'blur(38.492px)', borderRadius: 18.203, backgroundImage: 'linear-gradient(251.13518695494446deg, rgb(255, 255, 255) -78.998%, rgb(110, 153, 255) -10.717%, rgb(250, 164, 255) 59.364%, rgb(255, 119, 0) 123.4%)' }} />
      <section className="mx-start" style={{ left: 16, top: 494, width: 392, height: tall }} aria-labelledby="mx-start-t">
        <h2 id="mx-start-t" style={{ left: 19.52, top: 34.73 }}>Getting started</h2>
        <span className="mx-start__count" style={{ left: 308.95, top: 37.71 }}>{done} of {rows} done</span>
        <div className="mx-track" role="progressbar" aria-valuemin="0" aria-valuemax={rows} aria-valuenow={done} aria-label="Getting started progress" style={{ left: 17, top: 91.2 }}><i style={{ width: Math.max(56.126, (done / rows) * 357), backgroundImage: 'linear-gradient(210.10554173996695deg, rgb(255, 255, 255) -78.998%, rgb(110, 153, 255) -10.717%, rgb(250, 164, 255) 59.364%, rgb(255, 119, 0) 123.4%)' }} /></div>
        {steps.map((s, i) => (
          <button key={s.label} className={`mx-step${s.done ? ' is-done' : ''}`} style={{ left: 17, top: 153 + i * 64 }} onClick={s.run}>
            <span className="mx-step__dot" aria-hidden="true">{s.done ? '✓' : ''}</span>{s.label}<span className="sr-only">{s.done ? ' (done)' : ''}</span>
          </button>
        ))}
      </section>
    </div>
  )
}

/* ---------- working home (adsync) ---------- */
// Cards are built from CardBase (glow, outline, tab) with the content on top.
function KpiCard({ icon, iconSize, title, titleLeft, titleTop = 7, num, children }) {
  return (
    <CardBase wide>
      <Tile icon={icon} size={iconSize} left={15.69} />
      <Title left={titleLeft} top={titleTop}>{title}</Title>
      <Num>{num}</Num>
      {children}
    </CardBase>
  )
}
const Sub = ({ left, top, w, children, orange }) => <p className="mx-card__sub" style={{ left, top, width: w, color: orange ? '#ff8500' : undefined }}>{children}</p>
const Delta = ({ ok, left, top }) => <p className="mx-card__sub is-wrap" style={{ left, top, width: 85 }}><span style={{ color: ok ? '#158961' : '#bc0000' }}>+10.4%</span> vs.<br />previous month</p>

const hhmm = (min) => { const h = Math.floor(min / 60), m = min % 60; return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')}` }
const ampm = (min) => (min < 720 ? 'AM' : 'PM')
const range = (a, b) => (ampm(a) === ampm(b) ? `${hhmm(a)} – ${hhmm(b)} ${ampm(b)}` : `${hhmm(a)} ${ampm(a)} – ${hhmm(b)} ${ampm(b)}`)
const HOURS = [['8:00 AM', 62], ['9:00 AM', 62], ['10:00 AM', 67], ['11:00 AM', 66], ['12:00 PM', 66], ['1:00 PM', 60], ['2:00 PM', 61], ['3:00 PM', 62]]
const EV_TONE = { meeting: 'blue', design: 'green', campaign: 'orange', deadline: 'orange', internal: 'green' }
const EV_ASSET = { blue: ['ellipse-blue.svg', 'ev-arrow-3.svg'], green: ['ellipse-green.svg', 'ev-arrow-1.svg'], orange: ['ellipse-orange.svg', 'ev-arrow-2.svg'] }

export function Schedule({ events, onOpen, day = 'Wednesday', now = CAL_NOW, live = false }) {
  const [tab, setTab] = useState('all')
  const list = events.filter((e) => (tab === 'mine' ? e.people.includes('AB') : tab === 'clients' ? e.client !== 'Internal' : true))
  const nowY = (now - 480) / 60 * 39 - 3 // where the orange line sits
  const showNow = !live || (now >= 480 && now <= 900)
  return (
    <div className="mx-sched">
      <div className="mx-sched__tabs" role="group" aria-label="Filter schedule">
        {(live ? [['all', `All · ${events.length}`]] : [['all', `All · ${events.length}`], ['mine', 'My events'], ['clients', 'Clients']]).map(([k, l]) => <button key={k} className={tab === k ? 'is-on' : ''} aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}
        <i style={{ width: live ? 190 : 55 }} /><b>{day}</b>
      </div>
      <div className="mx-sched__tl">
        {HOURS.map(([l, x], i) => <span key={l}><em style={{ top: i * 39 }}>{l}</em><u style={{ top: i * 39 + 7, left: x }} /></span>)}
        {list.map((e) => {
          const tone = EV_TONE[e.cat] || 'blue'
          const y = (e.start - 480) / 60 * 39 + 7 - 17
          if (y < -10 || y > 250) return null
          return (
            <button key={e.id} className={`mx-ev mx-ev--${tone}`} style={{ left: e.left || 87, top: y }} onClick={onOpen}>
              <span className="mx-ev__txt"><b>{e.title}</b><small>{range(e.start, e.end)}{e.start <= now + 30 && e.start > now ? ` · starts in ${e.start - now} min` : ''}</small></span>
              <span className="mx-ev__go"><img alt="" src={M(EV_ASSET[tone][0])} width="40" height="40" /><span className="mx-ev__arrow"><Arrow size={24} src={M(EV_ASSET[tone][1])} inset={[-5, -6.22, -5, -6.23]} turn={-45} /></span></span>
            </button>
          )
        })}
        {live && !list.length && <p className="mx-sched__none">Nothing planned for today.</p>}
        {showNow && <img alt="" src={M('now-line.svg')} style={{ position: 'absolute', left: 57.02, top: live ? nowY : 138, width: 306.983, height: 8 }} />}
        {showNow && <span className="mx-now" style={{ left: 10, top: live ? nowY - 6 : 132 }}><b>NOW</b><b>{hhmm(now)}</b></span>}
      </div>
      <div className="mx-sched__foot"><span>{events.filter((e) => e.start < now).length} completed</span><i /><span>{events.filter((e) => e.start >= now).length} upcoming</span></div>
    </div>
  )
}

// The four tasks are a fanned stack (each card overlaps the one above by 40px). Tapping one pulls it forward and shows
// "Get more info", like the prototype's two variants.
const TASK_STYLE = [
  { bg: '#fff', chipBg: '#ffb2b2', chipFg: '#bc0000', chip: 'Monsoon Launch', chipPad: 10 },
  { bg: '#fff', chipBg: '#e8effe', chipFg: '#2563eb', chip: 'Lumen · Reporting', chipPad: 7 },
  { bg: '#ffeedc', chipBg: '#fff', chipFg: '#ff7700', chip: 'Festive Teaser', chipPad: 18 },
  { bg: '#fff', chipBg: '#fcc6ff', chipFg: '#c800d2', chip: 'Monsoon Launch', chipPad: 6 },
]
const TOPS = { none: [0, 86, 170, 244], 0: [0, 130, 186, 244], 1: [0, 62, 194, 244] }
export function TaskDeck({ tasks, people, onOpen }) {
  const [open, setOpen] = useState(null)
  const tops = TOPS[open ?? 'none'] || TOPS.none
  return (
    <div className="mx-deck">
      {tasks.slice(0, 4).map((t, i) => {
        const st = TASK_STYLE[i]
        const faces = (t.people || []).slice(0, i === 0 ? 4 : 2).map((id) => people(id)).filter(Boolean)
        const z = open === i ? 9 : i + 1
        return (
          <article key={t.id} className={`mx-task${open === i ? ' is-open' : ''}`} style={{ top: tops[i], zIndex: z, background: st.bg }}>
            <button className="mx-task__hit" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} aria-label={t.title} />
            <p className="mx-task__t" style={{ fontSize: i === 2 ? 18 : 16 }}>{t.title}</p>
            <span className="mx-task__chip" style={{ background: st.chipBg, color: st.chipFg, paddingLeft: t.live ? 10 : st.chipPad }}>{t.live ? t.chip : st.chip}</span>
            <p className="mx-task__d">{t.live ? <span style={{ color: t.late ? 'red' : undefined }}>{t.due}</span> : i === 0 ? <><span style={{ color: 'red' }}>Due today</span>{' · 11 Nov 2026'}</> : t.due}</p>
            <span className="mx-task__faces">{faces.map((f, k) => <img key={k} alt="" src={f} />)}{i === 0 && !t.live && <b>+4</b>}</span>
            {open === i && <button className="mx-task__more" onClick={() => onOpen(t)}>Get more info</button>}
          </article>
        )
      })}
    </div>
  )
}

export function WorkingHome({ name, kpis, events, tasks, people, go, onFilters, filters }) {
  return (
    <div className="mx-canvas mx-canvas--work" style={{ height: 1342 + 132 }}>
      <i className="mx-glow" style={{ left: 0, top: 0, width: 420, height: 448, filter: 'blur(145.05px)', backgroundImage: 'linear-gradient(-6.2448027330949deg, rgb(255, 255, 255) -35.57%, rgb(110, 153, 255) -18.862%, rgb(250, 164, 255) 74.729%, rgb(255, 119, 0) 125.78%)' }} />
      <i className="mx-glow" style={{ left: 0, top: 468, width: 420, height: 943, opacity: 0.9, filter: 'blur(24.031px)', borderRadius: 14.339, backgroundImage: 'linear-gradient(99.2079823871059deg, rgba(255, 138, 99, 0.35) 8.4861%, rgba(245, 123, 214, 0.35) 54.151%, rgba(169, 140, 255, 0.35) 91.514%)' }} />
      <h1 className="mx-hello" style={{ left: 16, top: 155, width: 236 }}>Welcome, {name}</h1>
      <p className="mx-hello__sub" style={{ left: 16, top: 183 }}>Let’s make something amazing today.</p>
      <div className="mx-abs mx-row" style={{ left: 16, top: 229, gap: 4 }}>
        <button className="mx-pill" onClick={onFilters}>{filters.range}<img alt="" src={M('arrow-down.svg')} width="16" height="16" style={{ padding: '5.67px 3.33px' }} /></button>
        <button className="mx-pill" onClick={onFilters}>{filters.client}<img alt="" src={M('arrow-down.svg')} width="16" height="16" style={{ padding: '5.67px 3.33px' }} /></button>
        <button className="mx-pill is-dark" onClick={() => go('projects/new')}>New Project<img alt="" src={M('plus.svg')} width="16" height="16" /></button>
      </div>
      <button className="mx-more" style={{ left: 326, top: 283 }} onClick={() => go('advertising')}>See more <Arrow size={18} src={M('arrow-right.svg')} /></button>

      <div className="mx-kpis" style={{ top: 306, padding: '6px 4px' }}>
        <KpiCard icon="folder.svg" title="Active Projects" titleLeft={92.62} num={kpis.projects}>
          <Sub left={16} top={92} w="auto">{kpis.projectsSub}</Sub>
          <span className="mx-card__meter" style={{ left: 16, top: 101, width: 173 }}><i style={{ width: `${kpis.onTrackPct}%`, backgroundImage: 'linear-gradient(187.9115168599604deg, rgb(255, 255, 255) -78.998%, rgb(110, 153, 255) -10.717%, rgb(250, 164, 255) 59.364%, rgb(255, 119, 0) 123.4%)' }} /></span>
          <Pill onClick={() => go('projects')}>View projects</Pill>
        </KpiCard>
        <KpiCard icon="megaphone.svg" title="Active Campaigns" titleLeft={83.69} num={kpis.campaigns}>
          <Bars bars={BARS_A} />
          <Delta left={16.69} top={98} />
          <Pill onClick={() => go('advertising')}>View campaigns</Pill>
        </KpiCard>
        <KpiCard icon="check-square.svg" iconSize={18} title="Pending Approvals" titleLeft={80.38} num={kpis.approvals}>
          <Sub left={104.38} top={53} orange><span style={{ marginRight: 4 }}>•</span>Need attention</Sub>
          <Sub left={17.38} top={102}>{kpis.approvalsSub}</Sub>
          <Pill onClick={() => go('approvals')}>View approvals</Pill>
        </KpiCard>
        <KpiCard icon="wallet.svg" iconSize={18} title="Monthly revenue" titleLeft={89.08} num={kpis.revenue}>
          <Bars bars={BARS_B} />
          <Delta ok left={17.08} top={98} />
          <Pill onClick={() => go('invoices')}>View reports</Pill>
        </KpiCard>
      </div>

      <div className="mx-sec" style={{ top: 481, left: 17, width: 386 }}>
        <h2>Today’s schedule</h2><i style={{ width: 157 }} /><button onClick={() => go('content-calendar/day')}>View all<img alt="" src={M('link-arrow.svg')} width="14" height="14" /></button>
      </div>
      <div className="mx-abs" style={{ left: 15, top: 519, width: 390 }}><Schedule events={events} onOpen={() => go('content-calendar/day')} /></div>
      <div className="mx-sec mx-sec--tasks" style={{ top: 927, left: 16, width: 388 }}>
        <h2>Tasks</h2><i /><button onClick={() => go('tasks')}>Open board<img alt="" src={M('link-arrow.svg')} width="14" height="14" /></button>
      </div>
      <div className="mx-abs" style={{ left: 12, top: 972, width: 396, height: 370 }}><TaskDeck tasks={tasks} people={people} onOpen={(t) => go(`tasks/${t.id}`)} /></div>
    </div>
  )
}

const TITLE_LEFT = { 'Active Projects': 92.6, Campaigns: 100, 'Pending Approvals': 80.4, 'Paid revenue': 92 }
export function OwnTop({ name, cards, onLink, onSend, onMore }) {
  return (
    <div className="mx-canvas mx-canvas--work mx-canvas--own" style={{ height: 478 }}>
      <i className="mx-glow" style={{ left: 0, top: 0, width: 420, height: 448, filter: 'blur(145.05px)', backgroundImage: 'linear-gradient(-6.2448027330949deg, rgb(255, 255, 255) -35.57%, rgb(110, 153, 255) -18.862%, rgb(250, 164, 255) 74.729%, rgb(255, 119, 0) 125.78%)' }} />
      <h1 className="mx-hello" style={{ left: 16, top: 155, width: 360 }}>Welcome Back, {name}</h1>
      <p className="mx-hello__sub" style={{ left: 16, top: 183 }}>Let’s make something amazing today.</p>
      <div className="mx-abs mx-row" style={{ left: 16, top: 229, gap: 6 }}>
        {onLink && <button className="mx-pill" onClick={onLink}>Get request link</button>}
        <button className="mx-pill is-dark" onClick={onSend}>Send a design<img alt="" src={M('plus.svg')} width="16" height="16" /></button>
      </div>
      {onMore && <button className="mx-more" style={{ left: 326, top: 283 }} onClick={onMore}>See more <Arrow size={18} src={M('arrow-right.svg')} /></button>}
      <div className="mx-kpis" style={{ top: 306, padding: '6px 4px' }}>
        {cards.map((c) => (
          <KpiCard key={c.title} icon={c.icon} iconSize={c.iconSize} title={c.title} titleLeft={TITLE_LEFT[c.title]} num={c.value}>
            <Sub left={16} top={96} w="auto">{c.sub}</Sub>
            {c.link && <Pill onClick={c.open}>{c.link}</Pill>}
          </KpiCard>
        ))}
      </div>
    </div>
  )
}

// The schedule drawn in Figma (Client call, Team standup, Campaign launch) for the sample workspace.
export const SAMPLE_EVENTS = [
  { id: 's1', title: 'Client call', cat: 'meeting', start: 540, end: 585, client: 'Lumen Skincare', people: ['AB'], left: 69 },
  { id: 's2', title: 'Team standup', cat: 'internal', start: 720, end: 755, client: 'Internal', people: ['AB'], left: 105 },
  { id: 's3', title: 'Campaign launch', cat: 'campaign', start: 840, end: 885, client: 'Saffron Kitchen', people: ['AB'], left: 130 },
]
export const todayEvents = () => SAMPLE_EVENTS
