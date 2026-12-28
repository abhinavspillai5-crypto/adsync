import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Splash from './screens/Splash.jsx'
import Welcome from './screens/Welcome.jsx'
import StepAccount from './screens/StepAccount.jsx'
import StepWorkspace from './screens/StepWorkspace.jsx'
import StepPreferences from './screens/StepPreferences.jsx'
import StepTeam from './screens/StepTeam.jsx'
import StepReview from './screens/StepReview.jsx'
import Ready from './screens/Ready.jsx'
import Setup from './screens/Setup.jsx'
import Review from './screens/Review.jsx'
import PulseAnswer from './screens/PulseAnswer.jsx'
import ApproveLink from './screens/ApproveLink.jsx'
import Portal from './screens/Portal.jsx'
import ClientPortal from './screens/ClientPortal.jsx'
import Dashboard from './screens/Dashboard.jsx'
import ResetPassword from './screens/ResetPassword.jsx'
import Profile from './screens/Profile.jsx'
import About from './screens/About.jsx'
import { useFitToScreen } from './fit.js'
import { DEMO } from './demo/mode.js'
import { addSamples } from './demo/samples.js'
import Tooltip from './Tooltip.jsx'
import Ambient from './components/Ambient.jsx'
import { initialData, validateAccount } from './data.js'
import { accountFromUser, friendly, isSupabaseConfigured as cloud, loadSaved, peekReturn, portal, getSession, onAuthChange, saveOnboarding, signOut, takeReturn } from './lib/supabase.js'
import { HANDOFF_END, HANDOFF_EXIT, HANDOFF_IRIS, HANDOFF_SWAP, LEAVE_MS, motionAllowed, playEntrance, sceneOf } from './motion.js'

// The real path is short: welcome → account → workspace → team → dashboard. Preferences, review and ready are the longer
// design from release 1; nothing links to them now, but they still open from their own address.
// Routes live in the URL hash so any screen can be linked from the case study (#account, #team…)
const ORDER = ['welcome', 'account', 'workspace', 'preferences', 'team', 'review', 'setup', 'ready']
const KEY = 'adsync-onboarding-draft'

// The dashboard sits after the onboarding flow; it is not a step, so it is not in ORDER.
const DASH = 'dashboard'
// Standalone pages for clients (no onboarding, no dashboard shell): #client-review/<id>, #portal/<client>
const PUBLIC = ['client-review', 'portal', 'client-portal', 'pulse', 'about', 'approve', 'reset-password', 'profile']

function readHash() {
  const h = window.location.hash.slice(1)
  const first = h.split('/')[0]
  if (!DEMO && (first === 'portal' || first === 'client-review')) return 'client-portal' // demo previews of a client's view
  if (PUBLIC.includes(first)) return first
  if (h === DASH || h.startsWith(`${DASH}/`)) return DASH // #dashboard/clients/… are dashboard sub-pages
  return ORDER.includes(h) ? h : null
}
// Back from Google / Apple or an email link: Supabase puts ?code= (or ?error=) on the page URL.
const AUTH_RETURN = cloud && /[?&](code|error)=/.test(window.location.search)

// First step still to do. The team step is last (it saves the workspace) and optional, so the agency step comes up first.
function firstIncomplete(d) {
  if (Object.keys(validateAccount(d.account)).length) return 'account'
  return 'workspace'
}
// Saved rows win over the local draft wherever they hold a value.
function mergeSaved(d, saved) {
  if (!saved) return d
  return {
    ...d,
    account: { ...d.account, name: saved.account.name || d.account.name, role: saved.account.role || d.account.role },
    workspace: saved.workspace ? { ...d.workspace, ...saved.workspace } : d.workspace,
    prefs: saved.prefs ? { ...d.prefs, ...saved.prefs } : d.prefs,
    team: saved.invites ? { invites: saved.invites } : d.team,
  }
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
  const [route, setRoute] = useState(() => readHash() ?? (AUTH_RETURN ? (ORDER.includes(peekReturn()) || PUBLIC.includes(peekReturn()) ? peekReturn() : 'account') : 'splash'))
  const [data, setData] = useState(loadDraft)
  const [confirmReset, setConfirmReset] = useState(false)
  const [toastMsg, setToastMsg] = useState('')
  const toastTimer = useRef()
  const [session, setSession] = useState(null) // Supabase session; always null when cloud is off
  const [authMode, setAuthMode] = useState('signup') // Account step: create an account or sign in
  const [checked, setChecked] = useState(!cloud) // we know whether someone is signed in
  const wanted = useRef('') // the page someone asked for before we sent them to sign in
  const sampling = useRef(null) // the samples being added while Setup shows
  const dataRef = useRef(data)
  dataRef.current = data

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

  // Onboarding never scrolls the page: the card is scaled to fit the window
  useFitToScreen(ORDER.includes(route), route)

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
  // Real accounts open straight on Today, so the menu and the page share one load. The demo keeps its home page.
  const openWork = useCallback(() => {
    if (cloud) window.history.pushState(null, '', wanted.current || '#dashboard/today')
    wanted.current = ''
    go(DASH)
  }, [go])
  // A real Supabase session: fill the account from it. With route 'auto', also load what this
  // user saved before and go to the dashboard (launched) or the first step still to do.
  const applySession = useCallback(async (s, { route: dest } = {}) => {
    setSession(s)
    const u = accountFromUser(s.user)
    const d0 = dataRef.current
    let d = {
      ...d0,
      account: { ...d0.account, email: u.email, name: d0.account.name.trim() || u.name, role: d0.account.role || u.role, provider: u.provider, password: '', confirm: '' },
    }
    let launched = false
    if (dest) {
      try {
        const saved = await loadSaved()
        d = mergeSaved(d, saved)
        launched = Boolean(saved?.launched)
        // Invited to an agency: open their work, not the set-up for an agency of their own.
        if (!launched) launched = await portal.claim().then(() => portal.myTeams()).then((t) => t.length > 0).catch(() => false)
      } catch (e) {
        toast(`Signed in, but your saved setup didn’t load: ${friendly(e).text}`)
      }
    }
    setData(d)
    if (dest && launched) openWork()
    else if (dest) go(dest === 'next' ? 'workspace' : firstIncomplete(d))
  }, [go, openWork, toast])

  useEffect(() => {
    if (!cloud) return undefined
    const url = new URL(window.location.href)
    const oauthError = url.searchParams.get('error_description') || url.searchParams.get('error')
    getSession().then((s) => {
      const returning = takeReturn()
      if (AUTH_RETURN) window.history.replaceState(null, '', `${url.pathname}${window.location.hash || (PUBLIC.includes(returning) ? `#${returning}` : '')}`)
      if (oauthError) toast(`Sign-in didn’t complete: ${oauthError}`)
      // A portal sign-in must not be pulled into the agency onboarding flow
      if (s && (PUBLIC.includes(returning) || PUBLIC.includes(routeRef.current))) setSession(s)
      else if (s) applySession(s, { route: AUTH_RETURN || returning ? 'auto' : undefined })
      else {
        // No session: the draft must not look signed in.
        setData((d) => (d.account.provider ? { ...d, account: { ...d.account, provider: null } } : d))
        if (AUTH_RETURN && !oauthError) toast('Email confirmed. Sign in to continue.')
        if (AUTH_RETURN && !oauthError) setAuthMode('signin')
      }
    }).catch((e) => toast(friendly(e).text)).finally(() => setChecked(true))
    return onAuthChange((event, s) => {
      if (event === 'SIGNED_OUT') {
        setSession(null)
        setData((d) => ({ ...d, account: { ...d.account, provider: null } }))
      } else if (s) setSession(s)
    })
  }, [applySession, toast])

  // The workspace needs an account: ask for it, then open the page that was asked for.
  useEffect(() => {
    if (DEMO || route !== DASH || session || !checked) return
    wanted.current = window.location.hash
    setAuthMode('signin')
    go('account')
  }, [route, session, checked, go])

  const onSignedIn = (s, opts = {}) => applySession(s, { route: opts.next ? 'next' : 'auto' })
  const signInEntry = () => {
    if (DEMO) { go(DASH); return } // demo: Sign In opens the sample dashboard
    if (session) { applySession(session, { route: 'auto' }); return }
    setAuthMode('signin')
    go('account')
  }
  // Launch writes the workspace to Supabase first; Ready only shows once that has succeeded.
  // `invites`: the list from the team step, in case the state hasn't caught up with the last one typed.
  const launch = async (invites) => {
    if (cloud) {
      if (!session) {
        const e = new Error('Sign in to save your workspace.')
        e.action = 'signin'
        throw e
      }
      const d = invites ? { ...dataRef.current, team: { invites } } : dataRef.current
      const saved = await loadSaved()
      // Saving again from an old link must never drop what is already there: the save replaces the invite list.
      const old = saved?.invites || []
      await saveOnboarding(!saved ? d : {
        ...d,
        workspace: { ...d.workspace, website: d.workspace.website || saved.workspace?.website || '', size: d.workspace.size || saved.workspace?.size || '', services: d.workspace.services.length ? d.workspace.services : saved.workspace?.services || [] },
        prefs: { ...d.prefs, ...(typeof saved.prefs?.ads === 'boolean' ? { ads: saved.prefs.ads } : {}) }, // set in Settings
        team: { invites: [...old, ...d.team.invites.filter((i) => !old.some((o) => o.email === i.email.trim().toLowerCase()))] },
      })
      // A new workspace starts with samples. If they can't be added it opens empty, with a button to add them.
      sampling.current = saved?.launched ? null : addSamples().catch(() => {})
    }
  }

  const next = (from) => go(ORDER[ORDER.indexOf(from) + 1])
  const back = (from) => go(ORDER[ORDER.indexOf(from) - 1])
  const startOver = () => setConfirmReset(true)
  const reset = () => {
    if (cloud) signOut()
    setAuthMode('signup')
    setData(initialData())
    try { localStorage.removeItem(KEY) } catch { /* ignore */ }
    setConfirmReset(false)
    go('welcome')
  }
  // Log out from the profile page: forget this person's draft, then show the right sign-in.
  const signedOut = (agency) => {
    setSession(null)
    setData(initialData())
    setAuthMode('signin')
    go(agency ? 'account' : 'client-portal')
  }
  const common = { data, set, onStartOver: startOver, toast }

  let screen
  switch (route) {
    case 'splash': screen = <Splash onDone={() => go('welcome')} />; break
    case 'welcome': screen = <Welcome onStart={() => { setAuthMode('signup'); go('account') }} onSignIn={signInEntry} />; break
    case 'account': screen = <StepAccount {...common} cloud={cloud} session={session} mode={authMode} setMode={setAuthMode} onSignedIn={onSignedIn} onBack={() => back('account')} onNext={() => next('account')} />; break
    case 'workspace': screen = <StepWorkspace {...common} onBack={() => back('workspace')} onNext={() => go('team')} />; break
    case 'preferences': screen = <StepPreferences {...common} onBack={() => back('preferences')} onNext={() => next('preferences')} />; break
    case 'team': screen = <StepTeam {...common} onBack={() => go('workspace')} onLaunch={launch} onDone={() => go('setup')} onSignIn={() => { setAuthMode('signin'); go('account') }} />; break
    case 'review': screen = <StepReview {...common} go={go} onBack={() => back('review')} onLaunch={async () => { await launch(); go('setup') }} onSignIn={() => { setAuthMode('signin'); go('account') }} />; break
    case DASH:
      if (!DEMO && !session) { screen = <p className="gate" role="status">Opening your workspace…</p>; break }
      screen = (
        <Dashboard
          name={data.account.name.trim().split(/\s+/)[0] || 'Abhi'}
          services={data.workspace.services}
          jobRole={data.account.role}
          entering={dashEntering}
          onEntered={() => setDashEntering(false)}
          onNav={(what, raw) => toast(raw ? what : `${what} opens in release 2 · Agency Operations Dashboard`)}
        />
      )
      break
    case 'client-review': screen = <Review />; break
    case 'pulse': screen = <PulseAnswer />; break
    case 'approve': screen = <ApproveLink />; break
    case 'portal': screen = <Portal />; break
    case 'client-portal': screen = <ClientPortal returned={AUTH_RETURN} />; break
    case 'profile': screen = <Profile onSaved={(a) => setData((d) => ({ ...d, account: { ...d.account, ...a } }))} onSignedOut={signedOut} />; break
    case 'reset-password': screen = <ResetPassword onSignIn={(from) => { if (from === 'account') setAuthMode('signin'); go(from) }} />; break
    case 'about': screen = <About />; break
    case 'setup': screen = <Setup onStartOver={startOver} wait={sampling.current} onDone={() => { wanted.current = ''; openWork() }} />; break
    default: screen = <Ready {...common} cloud={cloud} launching={handoff} onDashboard={enterDashboard} onNextRelease={(what) => toast(`${what} opens in release 2 · Agency Operations Dashboard`)} />
  }

  return (
    <>
      {route !== 'splash' && route !== DASH && !PUBLIC.includes(route) && <Ambient />}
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
            <p id="reset-desc">This clears everything you’ve entered{session ? ', signs you out on this device' : ''} and takes you back to the welcome screen.{session ? ' Anything you already launched stays saved to your account.' : ''}</p>
            <div className="dialog__actions">
              <button type="button" className="btn btn--back btn--small" autoFocus onClick={() => setConfirmReset(false)}>Keep going</button>
              <button type="button" className="btn btn--pill" onClick={reset}>Start over</button>
            </div>
          </div>
        </div>
      )}
      {toastMsg && <div className="toast" role="status">{toastMsg}</div>}
      <Tooltip />
    </>
  )
}
