import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Splash from './screens/Splash.jsx'
import Welcome from './screens/Welcome.jsx'
import StepAccount from './screens/StepAccount.jsx'
import StepWorkspace from './screens/StepWorkspace.jsx'
import StepPreferences from './screens/StepPreferences.jsx'
import StepTeam from './screens/StepTeam.jsx'
import StepReview from './screens/StepReview.jsx'
import Ready from './screens/Ready.jsx'
import Dashboard from './screens/Dashboard.jsx'
import Ambient from './components/Ambient.jsx'
import { initialData } from './data.js'
import { HANDOFF_END, HANDOFF_EXIT, HANDOFF_IRIS, HANDOFF_SWAP, LEAVE_MS, motionAllowed, playEntrance, sceneOf } from './motion.js'

// Routes live in the URL hash so any screen can be linked from the case study (#account, #team…)
const ORDER = ['welcome', 'account', 'workspace', 'preferences', 'team', 'review', 'ready']
const KEY = 'adsync-onboarding-draft'

// The dashboard sits after the onboarding flow; it is not a step, so it is not in ORDER.
const DASH = 'dashboard'

function readHash() {
  const h = window.location.hash.slice(1)
  if (h === DASH || h.startsWith(`${DASH}/`)) return DASH // #dashboard/clients/… are dashboard sub-pages
  return ORDER.includes(h) ? h : null
}
function loadDraft() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return initialData()
    const saved = JSON.parse(raw)
    const base = initialData()
    // never restore passwords from storage
    return { ...base, ...saved, account: { ...base.account, ...saved.account, password: '', confirm: '' } }
  } catch {
    return initialData()
  }
}

export default function App() {
  const [route, setRoute] = useState(() => readHash() ?? 'splash')
  const [data, setData] = useState(loadDraft)
  const [confirmReset, setConfirmReset] = useState(false)
  const [toastMsg, setToastMsg] = useState('')
  const toastTimer = useRef()

  const routeRef = useRef(route)
  const leaveTimer = useRef()
  const sceneSwap = useRef(false)

  // Ready → dashboard handoff: press (0–300ms), exit (300ms→), an iris opens from the button
  // (HANDOFF_IRIS), the dashboard mounts under it (HANDOFF_SWAP), the iris dissolves and the
  // dashboard's staged entrance plays (HANDOFF_END removes the overlay).
  const [handoff, setHandoff] = useState(null)
  const [iris, setIris] = useState(null) // { x, y, r }: the button centre and the radius that covers the screen
  const handoffBusy = useRef(false)
  const handoffTimers = useRef([])
  const [dashEntering, setDashEntering] = useState(() => readHash() === DASH && motionAllowed())

  const swap = useCallback((r) => {
    routeRef.current = r
    setRoute(r)
    if (r !== 'splash' && readHash() !== r) window.location.hash = r
    window.scrollTo({ top: 0 })
  }, [])

  // Same navigation as before; when motion is allowed the current content
  // fades out first (data-phase on <body>), then the next step mounts.
  const go = useCallback((r) => {
    const from = routeRef.current
    const body = document.body
    const idx = (x) => (x === DASH ? ORDER.length : ORDER.indexOf(x))
    body.dataset.dir = idx(r) >= idx(from) ? '1' : '-1'
    sceneSwap.current = from !== 'splash' && sceneOf(from) !== sceneOf(r)
    clearTimeout(leaveTimer.current)
    if (r === DASH) setDashEntering(motionAllowed())
    if (from === 'splash' || r === from || !motionAllowed()) { swap(r); return }
    body.dataset.phase = 'leave'
    body.dataset.scene = sceneSwap.current ? 'swap' : ''
    leaveTimer.current = setTimeout(() => swap(r), LEAVE_MS)
  }, [swap])

  useEffect(() => {
    const on = () => { const h = readHash(); if (h && h !== routeRef.current) go(h) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [go])

  const enterDashboard = useCallback((e) => {
    if (handoffBusy.current || routeRef.current !== 'ready') return // one handoff at a time
    if (!motionAllowed()) { swap(DASH); return }
    handoffBusy.current = true
    const btn = e?.currentTarget ?? document.querySelector('.btn-go')
    const box = btn?.getBoundingClientRect()
    const vw = window.innerWidth
    const vh = window.innerHeight
    const x = box ? box.left + box.width / 2 : vw / 2
    const y = box ? box.top + box.height / 2 : vh / 2
    setIris({ x, y, r: Math.ceil(Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y))) + 40 })
    const at = (ms, fn) => handoffTimers.current.push(setTimeout(fn, ms))
    setHandoff('press')
    at(HANDOFF_EXIT, () => setHandoff('exit'))
    at(HANDOFF_IRIS, () => setHandoff('iris'))
    at(HANDOFF_SWAP, () => { setDashEntering(true); swap(DASH); setHandoff('reveal') })
    at(HANDOFF_END, () => { setHandoff(null); handoffBusy.current = false })
  }, [swap])
  useEffect(() => () => handoffTimers.current.forEach(clearTimeout), [])

  // The Ready screen's exit is styled from <body data-handoff>.
  useLayoutEffect(() => {
    if (handoff) document.body.dataset.handoff = handoff
    else delete document.body.dataset.handoff
  }, [handoff])

  // Before paint: clear the leave state and stagger the new screen in.
  useLayoutEffect(() => {
    delete document.body.dataset.phase
    delete document.body.dataset.scene
    if (route === 'splash' || route === DASH) return
    playEntrance(document.getElementById('root'), { wholeScene: sceneSwap.current })
    sceneSwap.current = false
  }, [route])

  // Move focus to each screen's heading so screen readers announce the new step
  useEffect(() => {
    if (route === 'splash') return
    requestAnimationFrame(() => document.getElementById('step-title')?.focus({ preventScroll: true }))
    document.title = route === 'welcome' ? 'ADSYNC Onboarding' : `ADSYNC · ${route[0].toUpperCase()}${route.slice(1)}`
    if (route === DASH) document.title = 'ADSYNC · Agency Workspace'
  }, [route])

  useEffect(() => {
    try {
      const { account, ...rest } = data
      localStorage.setItem(KEY, JSON.stringify({ ...rest, account: { ...account, password: '', confirm: '' } }))
    } catch { /* storage unavailable: the flow still works, it just won't survive a reload */ }
  }, [data])

  const set = useCallback((patch) => setData((d) => ({ ...d, ...patch })), [])
  const toast = useCallback((msg) => {
    setToastMsg(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToastMsg(''), 3200)
  }, [])
  const next = (from) => go(ORDER[ORDER.indexOf(from) + 1])
  const back = (from) => go(ORDER[ORDER.indexOf(from) - 1])
  const startOver = () => setConfirmReset(true)
  const reset = () => {
    setData(initialData())
    try { localStorage.removeItem(KEY) } catch { /* ignore */ }
    setConfirmReset(false)
    go('welcome')
  }
  const common = { data, set, onStartOver: startOver, toast }

  let screen
  switch (route) {
    case 'splash': screen = <Splash onDone={() => go('welcome')} />; break
    case 'welcome': screen = <Welcome onStart={() => go('account')} onSignIn={() => go(DASH)} />; break
    case 'account': screen = <StepAccount {...common} onBack={() => back('account')} onNext={() => next('account')} />; break
    case 'workspace': screen = <StepWorkspace {...common} onBack={() => back('workspace')} onNext={() => next('workspace')} />; break
    case 'preferences': screen = <StepPreferences {...common} onBack={() => back('preferences')} onNext={() => next('preferences')} />; break
    case 'team': screen = <StepTeam {...common} onBack={() => back('team')} onNext={() => next('team')} />; break
    case 'review': screen = <StepReview {...common} go={go} onBack={() => back('review')} onLaunch={() => go('ready')} />; break
    case DASH:
      screen = (
        <Dashboard
          name={data.account.name.trim().split(/\s+/)[0] || 'Abhi'}
          entering={dashEntering}
          onEntered={() => setDashEntering(false)}
          onNav={(what, raw) => toast(raw ? what : `${what} opens in release 2 · Agency Operations Dashboard`)}
        />
      )
      break
    default: screen = <Ready {...common} launching={handoff} onDashboard={enterDashboard} onNextRelease={(what) => toast(`${what} opens in release 2 · Agency Operations Dashboard`)} />
  }

  return (
    <>
      {route !== 'splash' && route !== DASH && <Ambient />}
      {screen}
      {(handoff === 'iris' || handoff === 'reveal') && iris && (
        <div
          className={`handoff handoff--${handoff}`} aria-hidden="true"
          style={{ '--ix': `${iris.x}px`, '--iy': `${iris.y}px`, '--ir': `${iris.r}px` }}
        >
          <span className="handoff__glass" />
          <span className="handoff__ring" />
        </div>
      )}
      {confirmReset && (
        <div className="scrim" onClick={() => setConfirmReset(false)} onKeyDown={(e) => e.key === 'Escape' && setConfirmReset(false)}>
          <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="reset-title" aria-describedby="reset-desc" onClick={(e) => e.stopPropagation()}>
            <h2 id="reset-title">Start over?</h2>
            <p id="reset-desc">This clears everything you’ve entered and takes you back to the welcome screen.</p>
            <div className="dialog__actions">
              <button type="button" className="btn btn--back btn--small" autoFocus onClick={() => setConfirmReset(false)}>Keep going</button>
              <button type="button" className="btn btn--pill" onClick={reset}>Start over</button>
            </div>
          </div>
        </div>
      )}
      {toastMsg && <div className="toast" role="status">{toastMsg}</div>}
    </>
  )
}
