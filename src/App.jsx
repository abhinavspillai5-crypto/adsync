import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Splash from './screens/Splash.jsx'
import Welcome from './screens/Welcome.jsx'
import StepAccount from './screens/StepAccount.jsx'
import StepWorkspace from './screens/StepWorkspace.jsx'
import StepPreferences from './screens/StepPreferences.jsx'
import StepTeam from './screens/StepTeam.jsx'
import StepReview from './screens/StepReview.jsx'
import Ready from './screens/Ready.jsx'
import Ambient from './components/Ambient.jsx'
import { initialData } from './data.js'
import { LEAVE_MS, motionAllowed, playEntrance, sceneOf } from './motion.js'

// Routes live in the URL hash so any screen can be linked from the case study (#account, #team…)
const ORDER = ['welcome', 'account', 'workspace', 'preferences', 'team', 'review', 'ready']
const KEY = 'adsync-onboarding-draft'

function readHash() {
  const h = window.location.hash.slice(1)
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

  const swap = useCallback((r) => {
    routeRef.current = r
    setRoute(r)
    if (r !== 'splash' && window.location.hash !== `#${r}`) window.location.hash = r
    window.scrollTo({ top: 0 })
  }, [])

  // Same navigation as before; when motion is allowed the current content
  // fades out first (data-phase on <body>), then the next step mounts.
  const go = useCallback((r) => {
    const from = routeRef.current
    const body = document.body
    body.dataset.dir = ORDER.indexOf(r) >= ORDER.indexOf(from) ? '1' : '-1'
    sceneSwap.current = from !== 'splash' && sceneOf(from) !== sceneOf(r)
    clearTimeout(leaveTimer.current)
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

  // Before paint: clear the leave state and stagger the new screen in.
  useLayoutEffect(() => {
    delete document.body.dataset.phase
    delete document.body.dataset.scene
    if (route === 'splash') return
    playEntrance(document.getElementById('root'), { wholeScene: sceneSwap.current })
    sceneSwap.current = false
  }, [route])

  // Move focus to each screen's heading so screen readers announce the new step
  useEffect(() => {
    if (route === 'splash') return
    requestAnimationFrame(() => document.getElementById('step-title')?.focus({ preventScroll: true }))
    document.title = route === 'welcome' ? 'ADSYNC Onboarding' : `ADSYNC · ${route[0].toUpperCase()}${route.slice(1)}`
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
    case 'welcome': screen = <Welcome onStart={() => go('account')} onSignIn={() => toast('Sign in arrives with the dashboard in release 2')} />; break
    case 'account': screen = <StepAccount {...common} onBack={() => back('account')} onNext={() => next('account')} />; break
    case 'workspace': screen = <StepWorkspace {...common} onBack={() => back('workspace')} onNext={() => next('workspace')} />; break
    case 'preferences': screen = <StepPreferences {...common} onBack={() => back('preferences')} onNext={() => next('preferences')} />; break
    case 'team': screen = <StepTeam {...common} onBack={() => back('team')} onNext={() => next('team')} />; break
    case 'review': screen = <StepReview {...common} go={go} onBack={() => back('review')} onLaunch={() => go('ready')} />; break
    default: screen = <Ready {...common} onNextRelease={(what) => toast(`${what} opens in release 2 · Agency Operations Dashboard`)} />
  }

  return (
    <>
      {route !== 'splash' && <Ambient />}
      {screen}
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
